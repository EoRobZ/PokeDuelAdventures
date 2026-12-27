
from __future__ import annotations
import base64, copy, hashlib, json, re, secrets, shutil, struct, threading, uuid, os, subprocess
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import unquote, urlparse
from urllib.request import urlopen

from core.campaign_link import inspect_campaign_install, write_campaign_link_manifest

RUNTIME_SCRIPTS = [
    "world-textures.js", "external-art-data.js", "external-art.js",
    "extra-art-data.js", "extra-art.js", "natural-grass-data.js", "natural-grass.js",
    "firered-rom.js", "firered-library.js", "rom-art.js", "geography-art24.js",
    "heartgold251-data.js", "heartgold251.js", "world-art.js", "geography24.js",
    "chapter20.js",
    # Map Builder 4.2 is the live source of truth for maps 0 and 1 in the game.
    # Load it before campaign overrides so the editor sees the same runtime state.
    "map-builder42.js", "mapas-ativos42.js", "map-runtime42.js",
    "mapas-personalizados43.js", "map-runtime43.js",
    "mapas-worldcreator44.js", "map-runtime44.js",
    "mapas-ordem45.js", "map-runtime45.js", "mapas-interiores45.js",
    "campaign-map-overrides.js",
]
TERRAIN_TYPES = {"plain","grass","tree","rock","water","path","paving","fence","sand",
                 "bridge","earth","gravel","mineral","shorepath","house"}

def _safe_json(value: Any) -> str:
    return (json.dumps(value, ensure_ascii=False, separators=(",", ":"))
            .replace("</", "<\\/").replace("\u2028", "\\u2028").replace("\u2029", "\\u2029"))


VISUAL_EDITOR_SERVER_VERSION = "2.9.23"
_VISUAL_EDITOR_PORT_LOCK = threading.Lock()
_VISUAL_EDITOR_PORT_START = 49152
_VISUAL_EDITOR_PORT_COUNT = 12000


def _visual_editor_port_key(game_root: Path) -> str:
    """Stable registry key for one Pokémon Laços installation."""
    identity = os.path.normcase(str(Path(game_root).resolve())).casefold()
    return hashlib.sha256(identity.encode("utf-8")).hexdigest()[:24]


def _visual_editor_port_registry(app_root: Path) -> Path:
    return Path(app_root).resolve() / ".world_creator_state" / "visual_editor_ports.json"


def _read_visual_editor_port(app_root: Path, game_root: Path) -> int | None:
    path = _visual_editor_port_registry(app_root)
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        value = data.get("ports", {}).get(_visual_editor_port_key(game_root))
        return int(value) if isinstance(value, int) and _VISUAL_EDITOR_PORT_START <= value < _VISUAL_EDITOR_PORT_START + _VISUAL_EDITOR_PORT_COUNT else None
    except Exception:
        return None


def _write_visual_editor_port(app_root: Path, game_root: Path, port: int) -> None:
    path = _visual_editor_port_registry(app_root)
    with _VISUAL_EDITOR_PORT_LOCK:
        try:
            data = json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {}
            if not isinstance(data, dict): data = {}
        except Exception:
            data = {}
        ports = data.get("ports")
        if not isinstance(ports, dict): ports = {}
        ports[_visual_editor_port_key(game_root)] = int(port)
        data = {"format": 1, "ports": ports}
        path.parent.mkdir(parents=True, exist_ok=True)
        temp = path.with_suffix(".json.tmp")
        temp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
        temp.replace(path)


def _visual_editor_port_candidates(app_root: Path, game_root: Path):
    preferred = _read_visual_editor_port(app_root, game_root)
    seed_material = (os.path.normcase(str(Path(app_root).resolve())).casefold()
                     + "\0" + os.path.normcase(str(Path(game_root).resolve())).casefold())
    seed = int(hashlib.sha256(seed_material.encode("utf-8")).hexdigest()[:8], 16) % _VISUAL_EDITOR_PORT_COUNT
    start = _VISUAL_EDITOR_PORT_START + seed
    yielded = set()
    if preferred is not None:
        yielded.add(preferred)
        yield preferred
        start = preferred + 1
    for offset in range(min(_VISUAL_EDITOR_PORT_COUNT, 2048)):
        port = _VISUAL_EDITOR_PORT_START + ((start - _VISUAL_EDITOR_PORT_START + offset) % _VISUAL_EDITOR_PORT_COUNT)
        if port not in yielded:
            yielded.add(port)
            yield port


def _existing_visual_editor_identity(port: int) -> dict | None:
    url = f"http://127.0.0.1:{int(port)}/__world_creator_identity__"
    try:
        with urlopen(url, timeout=0.45) as response:
            data = json.loads(response.read().decode("utf-8"))
        return data if isinstance(data, dict) else None
    except Exception:
        return None


def _existing_visual_editor_matches(port: int, app_root: Path, game_root: Path) -> bool:
    data = _existing_visual_editor_identity(port)
    return bool(data and data.get("server_version") == VISUAL_EDITOR_SERVER_VERSION
                and Path(data.get("app_root", "")).resolve() == Path(app_root).resolve()
                and Path(data.get("game_root", "")).resolve() == Path(game_root).resolve())


class _ExistingVisualEditorServer:
    """No-op handle for a matching server already owned by another Creator process."""
    def __init__(self, port: int):
        self.server_address = ("127.0.0.1", int(port))
    def shutdown(self):
        return None
    def server_close(self):
        return None

def _read_overrides(path: Path) -> dict:
    if not path.is_file(): return {}
    raw = path.read_text(encoding="utf-8-sig", errors="replace")
    first = raw.splitlines()[0] if raw.splitlines() else ""
    match = re.search(r"globalThis\.LACOS_CAMPAIGN_MAP_OVERRIDES\s*=\s*(\{.*\})\s*;", first)
    if not match: raise ValueError("O cabeçalho de campaign-map-overrides.js não pôde ser lido com segurança.")
    data = json.loads(match.group(1))
    if not isinstance(data, dict): raise ValueError("O registro de alterações da campanha não é um objeto JSON.")
    return data

def _safe_sprite_ref(value: Any) -> str:
    value = str(value or "")
    if not value:
        return ""
    if not re.fullmatch(r"assets/custom-map-assets/[A-Za-z0-9_-]{8,80}\.png", value):
        raise ValueError("Referência de sprite personalizado inválida.")
    return value


def _normalise_people(items: Any, width: int, height: int) -> list[dict]:
    if not isinstance(items, list) or len(items) > 240:
        raise ValueError("Lista de personagens inválida ou acima de 240 elementos.")
    allowed = {"x","y","name","kind","actor","color","text","key","id","lv","team","gender",
               "asset_id","asset_name","asset_category","asset_rom","asset_platform","sprite_ref","sprite_w","sprite_h","sprite_count"}
    out=[]
    for item in items:
        if not isinstance(item,dict): raise ValueError("Há um personagem com dados inválidos.")
        x,y,actor=item.get("x"),item.get("y"),item.get("actor")
        if not isinstance(x,int) or not isinstance(y,int) or not (0<=x<width and 0<=y<height):
            raise ValueError("Um personagem está fora dos limites do mapa.")
        if not isinstance(actor,int) or not (0<=actor<=65535): raise ValueError("Identificador de sprite inválido.")
        row={k:copy.deepcopy(v) for k,v in item.items() if k in allowed}
        row["x"],row["y"],row["actor"]=x,y,actor
        row["name"]=str(row.get("name") or "Personagem")[:48]
        row["kind"]=str(row.get("kind") or "talk")[:24]
        row["color"]=str(row.get("color") or "#e4c18d")[:24]
        if "text" in row: row["text"]=str(row["text"])[:300]
        row["sprite_ref"]=_safe_sprite_ref(row.get("sprite_ref"))
        for dim in ("sprite_w","sprite_h"):
            if dim in row and (not isinstance(row[dim],int) or not 1<=row[dim]<=128):
                raise ValueError("Dimensões do sprite de personagem inválidas.")
        if "sprite_count" in row and (not isinstance(row["sprite_count"],int) or not 1<=row["sprite_count"]<=9):
            raise ValueError("Quantidade de quadros do sprite inválida.")
        if row.get("asset_id") and not re.fullmatch(r"[a-f0-9]{24}",str(row["asset_id"])):
            raise ValueError("Identificador de asset inválido.")
        out.append(row)
    return out


def _normalise_buildings(items: Any, map_index: int, width: int, height: int) -> list[dict]:
    if not isinstance(items,list) or len(items)>120: raise ValueError("Lista de construções inválida ou acima de 120 elementos.")
    allowed={"x","y","id","name","service","art","box","asset_id","asset_name","asset_category","asset_rom","asset_platform",
             "sprite_ref","sprite_w","sprite_h"};out=[]
    for item in items:
        if not isinstance(item,dict): raise ValueError("Há uma construção com dados inválidos.")
        row={k:copy.deepcopy(v) for k,v in item.items() if k in allowed}
        box=row.get("box")
        if not isinstance(box,list) or len(box)!=4 or not all(isinstance(v,int) for v in box):
            raise ValueError("Uma construção possui dimensões inválidas.")
        box_x,box_y,w,h=box
        if w<1 or h<1 or box_x<0 or box_y<0 or box_x+w>width or box_y+h>height:
            raise ValueError("Uma construção está fora dos limites do mapa.")
        # x/y are the gameplay interaction tile (usually the doorway), while
        # box[0:2] is only the visual footprint. They must never be conflated.
        entry_x=row.get("x",box_x)
        entry_y=row.get("y",box_y)
        if type(entry_x) is not int or type(entry_y) is not int or not (0<=entry_x<width and 0<=entry_y<height):
            raise ValueError("O ponto de entrada/interação da construção está fora do mapa.")
        row["x"],row["y"],row["box"]=entry_x,entry_y,[box_x,box_y,w,h]
        row["id"]=str(row.get("id") or f"custom-{map_index}-{len(out)+1}")[:48]
        row["name"]=str(row.get("name") or "Construção")[:64]
        row["service"]=str(row.get("service") or "Interagir")[:80]
        art=str(row.get("art") or "home")
        if not re.fullmatch(r"[A-Za-z0-9_-]{1,64}",art): raise ValueError("Identificador visual de construção inválido.")
        row["art"]=art
        row["sprite_ref"]=_safe_sprite_ref(row.get("sprite_ref"))
        for dim in ("sprite_w","sprite_h"):
            if dim in row and (not isinstance(row[dim],int) or not 1<=row[dim]<=512):
                raise ValueError("Dimensões da construção inválidas.")
        if row.get("asset_id") and not re.fullmatch(r"[a-f0-9]{24}",str(row["asset_id"])):
            raise ValueError("Identificador de asset inválido.")
        out.append(row)
    return out


def _normalise_custom_tiles(items: Any, width: int, height: int) -> list[dict]:
    if not isinstance(items,list) or len(items)>500:
        raise ValueError("Lista de objetos/tiles personalizados inválida ou acima de 500 elementos.")
    allowed={"x","y","id","name","asset_id","asset_name","asset_category","asset_rom","asset_platform","sprite_ref","w_px","h_px","offset_y"}
    out=[]
    for item in items:
        if not isinstance(item,dict): raise ValueError("Há um objeto personalizado com dados inválidos.")
        row={k:copy.deepcopy(v) for k,v in item.items() if k in allowed}
        x,y=row.get("x"),row.get("y")
        if not isinstance(x,int) or not isinstance(y,int) or not (0<=x<width and 0<=y<height):
            raise ValueError("Um objeto personalizado está fora dos limites do mapa.")
        for dim in ("w_px","h_px"):
            if not isinstance(row.get(dim),int) or not 8<=row[dim]<=256:
                raise ValueError("Dimensões de objeto personalizado inválidas.")
        if "offset_y" in row and (not isinstance(row["offset_y"],int) or not -128<=row["offset_y"]<=128):
            raise ValueError("Deslocamento vertical do objeto inválido.")
        row["x"],row["y"]=x,y
        row["id"]=str(row.get("id") or f"asset-{len(out)+1}")[:48]
        row["name"]=str(row.get("name") or "Objeto")[:64]
        row["sprite_ref"]=_safe_sprite_ref(row.get("sprite_ref"))
        if row.get("asset_id") and not re.fullmatch(r"[a-f0-9]{24}",str(row["asset_id"])):
            raise ValueError("Identificador de asset inválido.")
        out.append(row)
    return out


def _png_dimensions(data: bytes) -> tuple[int,int] | None:
    if len(data)>=24 and data.startswith(b"\x89PNG\r\n\x1a\n"):
        return struct.unpack(">II",data[16:24])
    if len(data)>=10 and data[:6] in {b"GIF87a",b"GIF89a"}:
        return int.from_bytes(data[6:8],"little"),int.from_bytes(data[8:10],"little")
    return None


def _scan_asset_vault(app_root: Path, max_assets: int = 12000) -> list[dict]:
    vault=Path(app_root)/"POKEMON_ASSET_VAULT"
    if not vault.is_dir(): return []
    try:
        from core.asset_library import classify_asset, IMAGE_EXTS
        from core.asset_vault import _quality_for_asset, _source_engine_for
    except Exception:
        classify_asset=lambda p: "Imagens não classificadas"
        _quality_for_asset=lambda category, rel: "reference_only"
        _source_engine_for=lambda rel, meta: "Importação local"
        IMAGE_EXTS={".png",".jpg",".jpeg",".gif",".webp",".bmp"}
    records=[]
    rom_roots=[]
    for platform in ("GBA","NDS","GB","GBC","LOCAL"):
        parent=vault/platform
        if parent.is_dir(): rom_roots.extend(p for p in parent.iterdir() if p.is_dir())
    for rom_dir in sorted(rom_roots,key=lambda p:(p.parent.name.casefold(),p.name.casefold())):
        metadata={}
        for candidate in (rom_dir/"manifest.json",rom_dir/"00_ROM_INFO"/"rom_info.json"):
            if candidate.is_file():
                try:
                    data=json.loads(candidate.read_text(encoding="utf-8-sig"))
                    if isinstance(data,dict): metadata.update(data)
                except Exception: pass
        rom_name=str(metadata.get("display_name") or metadata.get("displayName") or metadata.get("title") or metadata.get("base_game") or rom_dir.name)[:100]
        rom_sha=str(metadata.get("sha256") or metadata.get("rom_sha256") or metadata.get("romSha256") or rom_dir.name)
        asset_labels=metadata.get("asset_labels") if isinstance(metadata.get("asset_labels"),dict) else {}
        for path in sorted(rom_dir.rglob("*")):
            if not path.is_file() or path.suffix.lower() not in IMAGE_EXTS: continue
            if path.name.lower() in {"asset_library.html","preview_gallery.html","engine_gallery.html"}: continue
            try:
                rel=path.relative_to(rom_dir).as_posix();stat=path.stat()
                if stat.st_size<=0 or stat.st_size>20*1024*1024: continue
                with path.open("rb") as handle: raw=handle.read(24)
            except OSError: continue
            dims=_png_dimensions(raw)
            if dims is None:
                try:
                    from core.asset_picker import read_image_dimensions
                    dims=read_image_dimensions(path)
                except Exception: dims=(0,0)
            joined=rel.casefold().replace("\\","/")
            category=classify_asset(Path(rel))
            if category=="Imagens não classificadas":
                if any(k in joined for k in ("building","house","pokecenter","pokemon_center","pokemart","gym","laboratory")):
                    category="Construções"
                elif any(k in joined for k in ("tile","metatile","tileset")):
                    category="Tilesets e terrenos"
            asset_id=hashlib.sha256(f"{rom_sha}|{rel}".encode("utf-8")).hexdigest()[:24]
            source_engine=_source_engine_for(Path(rel),metadata)
            display_name=str(asset_labels.get(rel) or asset_labels.get(path.stem) or path.stem)[:100]
            records.append({"id":asset_id,"name":path.stem[:100],"display_name":display_name,"file_name":path.name,
                "category":category,"rom_name":rom_name,"platform":rom_dir.parent.name,"rom_folder":rom_dir.name,
                "relative_path":rel,"width":int(dims[0]),"height":int(dims[1]),
                "size_bytes":stat.st_size,"source_engine":source_engine,
                "quality":_quality_for_asset(category,Path(rel)),"url":"/vault/"+asset_id})
            if len(records)>=max_assets: return records
    records.sort(key=lambda x:(x["category"].casefold(),x["rom_name"].casefold(),x["name"].casefold()))
    return records


def _persist_asset_data(game_root: Path, app_root: Path, asset_data: Any) -> dict[str,str]:
    if not isinstance(asset_data,dict) or len(asset_data)>200:
        raise ValueError("Dados da biblioteca de assets inválidos ou acima de 200 imagens.")
    valid_ids={item["id"] for item in _scan_asset_vault(app_root)}
    refs={}
    target_dir=game_root/"assets"/"custom-map-assets"
    for asset_id,data_url in asset_data.items():
        if not re.fullmatch(r"[a-f0-9]{24}",str(asset_id)) or asset_id not in valid_ids:
            raise ValueError("Um asset enviado não pertence à biblioteca local indexada.")
        if not isinstance(data_url,str) or not data_url.startswith("data:image/png;base64,") or len(data_url)>5_500_000:
            raise ValueError("Imagem de asset inválida ou acima do limite permitido.")
        try: raw=base64.b64decode(data_url.split(",",1)[1],validate=True)
        except Exception as exc: raise ValueError("Não foi possível decodificar uma imagem da biblioteca.") from exc
        dims=_png_dimensions(raw)
        if not raw.startswith(b"\x89PNG\r\n\x1a\n") or not dims or not (1<=dims[0]<=1024 and 1<=dims[1]<=1024) or len(raw)>4*1024*1024:
            raise ValueError("A imagem precisa ser PNG válido de até 1024×1024 e 4 MB.")
        digest=hashlib.sha256(raw).hexdigest()[:24]
        filename=f"{asset_id}_{digest}.png"
        target=target_dir/filename
        if not target.exists():
            target_dir.mkdir(parents=True,exist_ok=True)
            tmp=target.with_suffix(".png.tmp");tmp.write_bytes(raw);tmp.replace(target)
        refs[asset_id]=f"assets/custom-map-assets/{filename}"
    return refs

def _override_script(overrides: dict) -> str:
    payload=_safe_json(overrides)
    return f'''globalThis.LACOS_CAMPAIGN_MAP_OVERRIDES = {payload};
(function(){{
 if(typeof Chapter20==="undefined")return;
 const data=globalThis.LACOS_CAMPAIGN_MAP_OVERRIDES||{{}};
 const baseLayout=Chapter20.layout;
 for(const [key,o] of Object.entries(data)){{
  const index=Number(key);
  if(Number.isInteger(index)&&o&&Array.isArray(o.terrain)&&o.terrain.length&&Array.isArray(o.terrain[0])&&typeof Geography24!=="undefined"&&Array.isArray(Geography24.sizes))Geography24.sizes[index]=[o.terrain[0].length,o.terrain.length];
 }}
 Chapter20.layout=function(m){{const o=data[String(m)];if(o&&Array.isArray(o.terrain))return o.terrain.map(r=>r.slice());return baseLayout.apply(this,arguments);}};
 for(const [key,o] of Object.entries(data)){{
  const index=Number(key);if(!Number.isInteger(index)||index<0||index>=Chapter20.names.length)continue;
  if(Array.isArray(o.people))Chapter20.people[index]=o.people.map(p=>({{...p}}));
  if(Array.isArray(o.buildings)){{
   const keep=Chapter20.buildings.filter(b=>b.map!==index);
   const add=o.buildings.map(b=>({{...b,map:index,box:Array.isArray(b.box)?b.box.slice():b.box}}));
   Chapter20.buildings.splice(0,Chapter20.buildings.length,...keep,...add);
  }}
 }}
 const dexes=new Set();
 for(const o of Object.values(data))for(const p of (o.people||[])){{const actor=Number(p.actor);if(Number.isInteger(actor)&&actor>=1001&&actor<=1151)dexes.add(actor-1000);}}
 const customImages=globalThis.LACOS_CUSTOM_ASSET_IMAGES={{}};
 const editorBase=globalThis.LACOS_EDITOR_BASE||"";
 const loadImage=src=>new Promise((resolve,reject)=>{{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error("Não foi possível carregar asset: "+src));im.src=editorBase+src;}});
 const ready=typeof RomArt14!=="undefined"&&RomArt14.ready?RomArt14.ready:Promise.resolve();
 globalThis.LACOS_MAP_SPRITES_READY=Promise.resolve(ready).then(async()=>{{
  if(typeof RomArt14!=="undefined"){{
   for(const dex of dexes){{
    const frames=RomArt14.monsters[String(dex)];if(!Array.isArray(frames)||!frames.length)continue;
    const sheet=document.createElement("canvas");sheet.width=128;sheet.height=32;const cx=sheet.getContext("2d");cx.imageSmoothingEnabled=false;
    for(let i=0;i<Math.min(4,frames.length);i++){{const im=new Image();im.src=frames[i];await im.decode();cx.drawImage(im,0,0,64,64,i*32,0,32,32);}}
    RomArt14.characters[1000+dex]={{w:32,h:32,count:4,image:sheet}};
   }}
   for(const o of Object.values(data)){{
    for(const p of (o.people||[])){{if(!p.sprite_ref||!Number.isInteger(Number(p.actor)))continue;try{{const im=await loadImage(p.sprite_ref);RomArt14.characters[p.actor]={{w:Number(p.sprite_w)||16,h:Number(p.sprite_h)||32,count:Number(p.sprite_count)||1,image:im}};}}catch(e){{console.warn(e.message);}}}}
    for(const b of (o.buildings||[])){{if(!b.sprite_ref||!b.art)continue;try{{RomArt14.buildings[b.art]=await loadImage(b.sprite_ref);}}catch(e){{console.warn(e.message);}}}}
    for(const t of (o.customTiles||[])){{if(!t.sprite_ref||!t.asset_id)continue;try{{customImages[t.asset_id]=await loadImage(t.sprite_ref);}}catch(e){{console.warn(e.message);}}}}
   }}
  }}
  return true;
 }});
 if(typeof RomArt14!=="undefined")RomArt14.ready=globalThis.LACOS_MAP_SPRITES_READY;
 if(typeof WorldArt!=="undefined"&&!globalThis.LACOS_EDITOR_MODE){{
  const basePaint=WorldArt.paint;
  WorldArt.paint=function(target,a,m){{
   basePaint.apply(this,arguments);
   const o=data[String(m)];if(!o||!Array.isArray(o.customTiles))return;
   target.save();target.imageSmoothingEnabled=false;
   for(const t of o.customTiles){{const im=customImages[t.asset_id];if(!im)continue;const w=Number(t.w_px)||32,h=Number(t.h_px)||32,x=t.x*32+(32-w)/2,y=t.y*32+32-h+(Number(t.offset_y)||0);target.drawImage(im,x,y,w,h);}}
   target.restore();
  }};
 }}
}})();
'''



def _bust_script_cache(html: str, filename: str, version: str) -> str:
    pattern = re.compile(
        r'(<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*' + re.escape(filename)
        + r')(?:\?[^"\']*)?(["\'][^>]*>\s*</script>)',
        re.IGNORECASE,
    )
    return pattern.sub(lambda match: match.group(1) + "?v=" + version + match.group(2), html)

def _ensure_campaign_override_after_runtime(html: str, version: str = "2.7.2") -> str:
    """Place campaign overrides after Map Builder runtimes so they remain authoritative."""
    marker = "<!-- LACOS_CAMPAIGN_OVERRIDES -->"
    tag = f'<script src="campaign-map-overrides.js?v={version}"></script>'
    override_re = re.compile(
        r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*campaign-map-overrides\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>',
        re.IGNORECASE,
    )
    html = override_re.sub("", html)
    html = html.replace(marker, "")
    anchors = ("map-runtime45.js", "map-runtime44.js", "map-runtime43.js", "map-runtime42.js", "chapter20.js")
    anchor_match = None
    for filename in anchors:
        pattern = re.compile(
            r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*'
            + re.escape(filename)
            + r'(?:\?[^"\']*)?["\'][^>]*>\s*</script>',
            re.IGNORECASE,
        )
        anchor_match = pattern.search(html)
        if anchor_match:
            break
    if not anchor_match:
        raise ValueError("Não encontrei chapter20.js/map-runtime42.js no index.html para posicionar os overrides.")
    position = anchor_match.end()
    tail = html[position:].lstrip("\r\n")
    return html[:position].rstrip("\r\n") + "\n" + marker + "\n" + tag + "\n" + tail


def _read_custom_maps43(path: Path) -> list[dict]:
    if not path.is_file():
        return []
    raw = path.read_text(encoding="utf-8-sig", errors="replace")
    match = re.search(r"globalThis\.LACOS_MAPAS_PERSONALIZADOS43\s*=\s*", raw)
    if not match:
        raise ValueError("O arquivo mapas-personalizados43.js não contém a lista esperada.")
    payload, _ = json.JSONDecoder().raw_decode(raw[match.end():].lstrip())
    if not isinstance(payload, list):
        raise ValueError("A biblioteca de mapas personalizados está inválida.")
    return payload


def _write_custom_maps43(path: Path, maps: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    content = "globalThis.LACOS_MAPAS_PERSONALIZADOS43 = " + _safe_json(maps) + ";\n"
    temp = path.with_suffix(path.suffix + ".tmp")
    temp.write_text(content, encoding="utf-8")
    temp.replace(path)



def _read_worldcreator_maps44(path: Path) -> list[dict]:
    if not path.is_file():
        return []
    raw = path.read_text(encoding="utf-8-sig", errors="replace")
    match = re.search(r"globalThis\.LACOS_MAPAS_WORLDCREATOR44\s*=\s*", raw)
    if not match:
        raise ValueError("O arquivo mapas-worldcreator44.js não contém a lista esperada.")
    payload, _ = json.JSONDecoder().raw_decode(raw[match.end():].lstrip())
    if not isinstance(payload, list):
        raise ValueError("A biblioteca World Creator 4.4 está inválida.")
    return payload


def _write_worldcreator_maps44(path: Path, maps: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    content = "globalThis.LACOS_MAPAS_WORLDCREATOR44 = " + _safe_json(maps) + ";\n"
    temp = path.with_suffix(path.suffix + ".tmp")
    temp.write_text(content, encoding="utf-8")
    temp.replace(path)

def _generated_map_terrain(width: int, height: int, theme: str,
                           entry_side: str, exit_side: str,
                           entry_p: int, exit_p: int, seed: int) -> list[list[str]]:
    if not (10 <= width <= 120 and 10 <= height <= 120):
        raise ValueError("O mapa precisa ter entre 10 e 120 tiles em cada dimensão.")
    if entry_side not in {"N", "S", "E", "W"} or exit_side not in {"N", "S", "E", "W"}:
        raise ValueError("Lados de conexão inválidos.")
    limit_a = height if entry_side in {"E", "W"} else width
    limit_b = height if exit_side in {"E", "W"} else width
    if not (1 <= entry_p < limit_a - 1 and 1 <= exit_p < limit_b - 1):
        raise ValueError("As saídas precisam ficar afastadas dos cantos.")
    themes = {
        "forest": ("grass", "tree", .17), "meadow": ("grass", "tree", .08),
        "coast": ("sand", "water", .14), "city": ("paving", "fence", .09),
        "cave": ("rock", "mineral", .18), "volcano": ("earth", "rock", .16),
        "plain": ("plain", "grass", .04),
    }
    floor, obstacle, density = themes.get(theme, themes["forest"])
    terrain = [[floor for _ in range(width)] for _ in range(height)]
    # Natural border, leaving the selected exits open.
    for x in range(width):
        terrain[0][x] = obstacle
        terrain[height - 1][x] = obstacle
    for y in range(height):
        terrain[y][0] = obstacle
        terrain[y][width - 1] = obstacle
    if entry_side == "W": entry = (0, entry_p)
    elif entry_side == "E": entry = (width - 1, entry_p)
    elif entry_side == "N": entry = (entry_p, 0)
    else: entry = (entry_p, height - 1)
    if exit_side == "W": exitp = (0, exit_p)
    elif exit_side == "E": exitp = (width - 1, exit_p)
    elif exit_side == "N": exitp = (exit_p, 0)
    else: exitp = (exit_p, height - 1)
    # Draw a two-tile passable corridor from one portal to the other.
    x, y = entry
    ex, ey = exitp
    path_cells = set()
    def carve(cx: int, cy: int):
        for dy in (0, 1):
            for dx in (0, 1):
                if 0 <= cx + dx < width and 0 <= cy + dy < height:
                    path_cells.add((cx + dx, cy + dy))
    carve(x, y)
    while x != ex:
        x += 1 if ex > x else -1
        carve(x, y)
    while y != ey:
        y += 1 if ey > y else -1
        carve(x, y)
    # Deterministic natural variation, never obstructing the route.
    state = seed & 0xFFFFFFFF
    def rnd():
        nonlocal state
        state = (1664525 * state + 1013904223) & 0xFFFFFFFF
        return state / 4294967296
    for cy in range(1, height - 1):
        for cx in range(1, width - 1):
            if (cx, cy) in path_cells:
                continue
            if rnd() < density:
                terrain[cy][cx] = obstacle
    for cx, cy in path_cells:
        terrain[cy][cx] = "path"
    # Keep the portal mouths traversable.
    terrain[entry[1]][entry[0]] = "path"
    terrain[exitp[1]][exitp[0]] = "path"
    return terrain


def _ensure_map_runtime43_tags(html: str) -> str:
    """Ensure the custom-map library and runtime are loaded after Map Builder 4.2."""
    marker = re.search(
        r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*map-runtime42\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>',
        html, re.IGNORECASE,
    )
    if not marker:
        raise ValueError("Não encontrei map-runtime42.js para posicionar a biblioteca de mapas novos.")
    tail = html[marker.end():]
    if not re.search(r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*mapas-personalizados43\.js', tail, re.IGNORECASE):
        html = html[:marker.end()] + '\n<script src="mapas-personalizados43.js?v=2.8.4"></script>' + html[marker.end():]
    marker = re.search(
        r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*mapas-personalizados43\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>',
        html, re.IGNORECASE,
    )
    if not marker:
        raise ValueError("Não foi possível incluir mapas-personalizados43.js.")
    tail = html[marker.end():]
    if not re.search(r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*map-runtime43\.js', tail, re.IGNORECASE):
        html = html[:marker.end()] + '\n<script src="map-runtime43.js?v=2.8.4"></script>' + html[marker.end():]
    return html




_WC_ENCOUNTER_PRESETS = {
    "forest": {
        "habitatTile": "grass", "levels": [2, 5],
        "common": [16, 19, 10, 13], "uncommon": [21], "rare": [29, 32],
    },
    "coast": {
        "habitatTile": "sand", "levels": [5, 8],
        "common": [72, 98, 116], "uncommon": [86, 118], "rare": [120],
    },
    "cave": {
        "habitatTile": "mineral", "levels": [8, 12],
        "common": [74, 41, 27], "uncommon": [50, 66], "rare": [95],
    },
    "volcano": {
        "habitatTile": "earth", "levels": [10, 15],
        "common": [74, 27, 56], "uncommon": [66, 95], "rare": [126],
    },
    "mixed": {
        "habitatTile": "grass", "levels": [4, 8],
        "common": [16, 19, 10, 13], "uncommon": [21, 43, 46], "rare": [29, 32, 48],
    },
}
_WC_THEME_PRESET = {
    "forest": "forest", "meadow": "forest", "plain": "forest",
    "coast": "coast", "cave": "cave", "volcano": "volcano", "city": "mixed",
}
_WC_ENCOUNTER_TILES = {"grass", "sand", "mineral", "earth", "gravel"}


def _normalise_worldcreator_encounters(payload: dict | None, theme: str,
                                       terrain: list[list[str]]) -> dict:
    raw = payload if isinstance(payload, dict) else {}
    preset_name = str(raw.get("preset") or _WC_THEME_PRESET.get(theme, "forest"))
    if preset_name not in _WC_ENCOUNTER_PRESETS:
        raise ValueError("Grupo de Pokémon selvagens inválido.")
    preset = _WC_ENCOUNTER_PRESETS[preset_name]
    enabled = raw.get("enabled", True)
    if not isinstance(enabled, bool):
        raise ValueError("A opção de encontros Pokémon precisa ser ativada ou desativada.")
    habitat_tile = str(raw.get("habitatTile") or preset["habitatTile"])
    if habitat_tile not in _WC_ENCOUNTER_TILES:
        raise ValueError("Escolha um terreno válido para os encontros Pokémon.")
    minimum = int(raw.get("minLevel", preset["levels"][0]))
    maximum = int(raw.get("maxLevel", preset["levels"][1]))
    if not (1 <= minimum <= maximum <= 100):
        raise ValueError("A faixa de níveis dos Pokémon precisa estar entre 1 e 100.")
    return {
        "enabled": enabled,
        "preset": preset_name,
        "habitatTiles": [habitat_tile],
        "common": list(preset["common"]),
        "uncommon": list(preset["uncommon"]),
        "rare": list(preset["rare"]),
        "levels": [minimum, maximum],
    }


def _default_worldcreator_encounters_for_existing_map(record: dict) -> dict:
    """Give older custom maps a sensible encounter profile without editing their terrain."""
    terrain = record.get("terrain") or []
    present = {tile for row in terrain for tile in row}
    theme = "forest"
    if "grass" in present:
        theme = "forest"
    elif "sand" in present:
        theme = "coast"
    elif "mineral" in present or "gravel" in present:
        theme = "cave"
    elif "earth" in present:
        theme = "volcano"
    else:
        return {"enabled": False, "preset": "forest", "habitatTiles": ["grass"],
                "common": [16, 19, 10, 13], "uncommon": [21], "rare": [29, 32],
                "levels": [2, 5]}
    return _normalise_worldcreator_encounters({"enabled": True}, theme, terrain)


def _ensure_encounter_habitat_tiles(terrain: list[list[str]], habitat_tile: str,
                                   minimum_cells: int = 14) -> list[list[str]]:
    """Create a small walkable habitat patch without overwriting paths, portals or obstacles."""
    if not terrain or not terrain[0]:
        return terrain
    h, w = len(terrain), len(terrain[0])
    current = sum(tile == habitat_tile for row in terrain for tile in row)
    if current >= minimum_cells:
        return terrain
    blocked = {"tree", "rock", "water", "fence", "house"}
    candidates = []
    cx, cy = (w - 1) / 2, (h - 1) / 2
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            tile = terrain[y][x]
            if tile == "path" or tile in blocked or tile == habitat_tile:
                continue
            # Keep a little variation while favoring a compact patch near the map center.
            candidates.append(((x - cx) ** 2 + (y - cy) ** 2, y, x))
    candidates.sort()
    for _, y, x in candidates[:max(0, minimum_cells - current)]:
        terrain[y][x] = habitat_tile
    return terrain


def _patch_wild_map_encounter_habitats(source: str) -> str:
    """Let the visible-wild-Pokémon spawner enumerate habitats supplied by World Creator maps."""
    marker = "LACOS_WORLD_CREATOR_ENCOUNTER_HABITATS44"
    if marker in source:
        return source
    old = "const habitats=Object.keys(encounterAreas[S.map]||{});"
    new = (
        "const habitats=(globalThis.LacosWorldCreatorRuntime44&&"
        "typeof globalThis.LacosWorldCreatorRuntime44.getEncounterHabitats==='function')"
        "?globalThis.LacosWorldCreatorRuntime44.getEncounterHabitats(S.map)"
        ":Object.keys(encounterAreas[S.map]||{});"
        "/* " + marker + " */"
    )
    if old not in source:
        raise ValueError("Não encontrei o ponto de integração dos encontros em wild-map.js.")
    return source.replace(old, new, 1)

def _worldcreator_runtime44_script() -> str:
    return r"""'use strict';
(()=>{
 try{
  const pack=Array.isArray(globalThis.LACOS_MAPAS_WORLDCREATOR44)?globalThis.LACOS_MAPAS_WORLDCREATOR44:[];
  if(!pack.length){globalThis.LacosWorldCreatorRuntime44={registered:0,baseCount:Chapter20.names.length};return;}
  const tileTypes=new Set(['plain','grass','tree','rock','water','path','paving','fence','sand','bridge','earth','gravel','mineral','shorepath','house']);
  const allowedKinds=new Set(['talk','heal','shop']);
  const clone=v=>JSON.parse(JSON.stringify(v));
  const opposite={W:'E',E:'W',N:'S',S:'N'};
  const baseCount=Chapter20.names.length;
  const basePortals=Geography24.portals.bind(Geography24);
  const baseTransition=Geography24.transition.bind(Geography24);
  const baseLayout=Chapter20.layout.bind(Chapter20);
  const baseHint=typeof Geography24.hint==='function'?Geography24.hint.bind(Geography24):()=>'';
  const baseHabitat=typeof Geography24.habitat==='function'?Geography24.habitat.bind(Geography24):()=>false;
  const baseEncounterArea=typeof globalThis.encounterArea==='function'?globalThis.encounterArea.bind(globalThis):()=>null;
  const sizes=Geography24.sizes;
  const validSide=s=>['W','E','N','S'].includes(s);
  const point=(m,x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<m.w&&y<m.h;
  const edge=(m,side,p,inset=0)=>side==='W'?[inset,p]:side==='E'?[m.w-1-inset,p]:side==='N'?[p,inset]:[p,m.h-1-inset];
  const habitatTiles=new Set(['grass','sand','mineral','earth','gravel']);
  const reservedSpecies=new Set([144,145,146,149,150,151]);
  const encounterPresets={
   forest:{habitatTile:'grass',levels:[2,5],common:[16,19,10,13],uncommon:[21],rare:[29,32]},
   coast:{habitatTile:'sand',levels:[5,8],common:[72,98,116],uncommon:[86,118],rare:[120]},
   cave:{habitatTile:'mineral',levels:[8,12],common:[74,41,27],uncommon:[50,66],rare:[95]},
   volcano:{habitatTile:'earth',levels:[10,15],common:[74,27,56],uncommon:[66,95],rare:[126]},
   mixed:{habitatTile:'grass',levels:[4,8],common:[16,19,10,13],uncommon:[21,43,46],rare:[29,32,48]}
  };
  const inferEncounters=m=>{
   const tiles=new Set(m.terrain.flat());
   const key=tiles.has('grass')?'forest':tiles.has('sand')?'coast':tiles.has('mineral')||tiles.has('gravel')?'cave':tiles.has('earth')?'volcano':null;
   if(!key)return {enabled:false,preset:'forest',habitatTiles:['grass'],common:[16,19,10,13],uncommon:[21],rare:[29,32],levels:[2,5]};
   return {enabled:true,preset:key,habitatTiles:[encounterPresets[key].habitatTile],common:encounterPresets[key].common.slice(),uncommon:encounterPresets[key].uncommon.slice(),rare:encounterPresets[key].rare.slice(),levels:encounterPresets[key].levels.slice()};
  };
  const normalizeEncounters=m=>{
   const raw=m.encounters&&typeof m.encounters==='object'?m.encounters:inferEncounters(m);
   const preset=encounterPresets[raw.preset]||encounterPresets.forest;
   const tiles=Array.isArray(raw.habitatTiles)?raw.habitatTiles:[raw.habitatTile||preset.habitatTile];
   const levels=Array.isArray(raw.levels)?raw.levels:preset.levels;
   const validList=(v)=>Array.isArray(v)&&v.length<=151&&v.every(n=>Number.isInteger(n)&&n>=1&&n<=151&&!reservedSpecies.has(n));
   if(typeof raw.enabled!=='boolean'||!tiles.length||tiles.some(t=>!habitatTiles.has(t))||!Array.isArray(levels)||levels.length!==2||!Number.isInteger(levels[0])||!Number.isInteger(levels[1])||levels[0]<1||levels[1]>100||levels[0]>levels[1]||!validList(raw.common||preset.common)||!validList(raw.uncommon||preset.uncommon)||!validList(raw.rare||preset.rare)||(raw.enabled&&!(raw.common||preset.common).length))throw Error('Configuração de encontros Pokémon inválida em '+m.name+'.');
   return {enabled:raw.enabled,preset:raw.preset||'forest',habitatTiles:tiles.slice(),common:(raw.common||preset.common).slice(),uncommon:(raw.uncommon||preset.uncommon).slice(),rare:(raw.rare||preset.rare).slice(),levels:levels.slice()};
  };
  if(pack.length>100)throw Error('Quantidade de mapas World Creator 4.4 inválida.');
  const maps=pack.map((m,i)=>{
   if(!m||typeof m!=='object'||typeof m.name!=='string'||!m.name.trim()||!Number.isInteger(m.w)||!Number.isInteger(m.h)||m.w<10||m.h<10||m.w>120||m.h>120||!Array.isArray(m.terrain)||m.terrain.length!==m.h||m.terrain.some(r=>!Array.isArray(r)||r.length!==m.w||r.some(t=>!tileTypes.has(t)))||!Array.isArray(m.people)||!Array.isArray(m.buildings)||!m.insertBetween)throw Error('Estrutura inválida no mapa World Creator '+(i+1)+'.');
   if(m.people.length>100||m.buildings.length>80)throw Error('Excesso de NPCs ou construções no mapa '+m.name+'.');
   for(const n of m.people){if(!point(m,n.x,n.y)||typeof n.name!=='string'||!n.name.trim()||!Number.isInteger(n.actor)||n.actor<0||!allowedKinds.has(n.kind))throw Error('NPC inválido em '+m.name+'.');}
   for(const b of m.buildings){if(!point(m,b.x,b.y)||!Array.isArray(b.box)||b.box.length!==4||b.box.some(v=>!Number.isInteger(v))||b.box[2]<1||b.box[3]<1||!point(m,b.box[0],b.box[1])||!point(m,b.box[0]+b.box[2]-1,b.box[1]+b.box[3]-1)||(!['heal','shop','gym','home'].includes(b.art)&&!(typeof b.art==='string'&&b.art.startsWith('custom_')&&typeof b.sprite_ref==='string')))throw Error('Construção inválida em '+m.name+'.');}
   const item=clone(m);item.encounters=normalizeEncounters(item);return item;
  });
  const customByIndex=new Map();
  maps.forEach((m,i)=>{const index=baseCount+i;customByIndex.set(index,m);});
  maps.forEach((m,i)=>{const index=baseCount+i;Chapter20.names.push(m.name);Chapter20.people.push(clone(m.people));sizes.push([m.w,m.h]);for(const b of m.buildings)Chapter20.buildings.push({...clone(b),map:index});});
  const overrides=new Map();
  const getPortals=m=>clone(overrides.get(m)||basePortals(m));
  for(let i=0;i<maps.length;i++){
   const m=maps[i],link=m.insertBetween,index=baseCount+i;
   if(!Number.isInteger(link.from)||!Number.isInteger(link.to)||link.from===link.to||link.from<0||link.to<0||link.from>=index||link.to>=index)throw Error('Conexão inválida em '+m.name+'.');
   const fromList=getPortals(link.from),toList=getPortals(link.to);
   const fromPortal=fromList.find(p=>p.map===link.to)||(validSide(link.fromSide)&&Number.isInteger(link.fromP)?{side:link.fromSide,p:link.fromP,map:link.to}:null),toPortal=toList.find(p=>p.map===link.from)||(validSide(link.toSide)&&Number.isInteger(link.toP)?{side:link.toSide,p:link.toP,map:link.from}:null);
   if(!fromPortal||!toPortal)throw Error('Os destinos escolhidos não estão conectados nem possuem coordenadas de saída válidas: '+m.name+'.');
   const entrySide=link.entrySide||opposite[fromPortal.side],exitSide=link.exitSide||opposite[toPortal.side];
   const entryLimit=['W','E'].includes(entrySide)?m.h:m.w,exitLimit=['W','E'].includes(exitSide)?m.h:m.w;
   const entryP=Number.isInteger(link.entryP)?link.entryP:Math.floor(entryLimit/2),exitP=Number.isInteger(link.exitP)?link.exitP:Math.floor(exitLimit/2);
   if(!validSide(entrySide)||!validSide(exitSide)||entryP<1||entryP>=entryLimit-1||exitP<1||exitP>=exitLimit-1)throw Error('Saída inválida em '+m.name+'.');
   const gate=fromPortal.requiredGate||null;
   const entryTarget=edge(m,entrySide,entryP,1),exitTarget=edge(m,exitSide,exitP,1);
   const fromTarget=Geography24.edge(link.from,fromPortal.side,fromPortal.p,1),toTarget=Geography24.edge(link.to,toPortal.side,toPortal.p,1);
   const replacePortal=(list,portal,target,replacement)=>{const out=list.slice(),at=out.findIndex(p=>p.map===target);const next={...portal,...replacement};if(at>=0)out[at]=next;else out.push(next);return out;};
   overrides.set(link.from,replacePortal(fromList,fromPortal,link.to,{...fromPortal,map:index,target:entryTarget,requiredGate:gate||undefined}));
   overrides.set(link.to,replacePortal(toList,toPortal,link.from,{...toPortal,map:index,target:exitTarget}));
   overrides.set(index,[{side:entrySide,p:entryP,map:link.from,target:fromTarget,requiredGate:gate||undefined},{side:exitSide,p:exitP,map:link.to,target:toTarget,requiredGate:gate||undefined}]);
  }
  Geography24.portals=m=>clone(overrides.get(m)||basePortals(m));
  Geography24.transition=(m,x,y)=>{for(const p of Geography24.portals(m)){const [ex,ey]=Geography24.edge(m,p.side,p.p);const hit=(p.side==='W'||p.side==='E')?x===ex&&Math.abs(y-ey)<=1:y===ey&&Math.abs(x-ex)<=1;if(hit)return{map:p.map,x:p.target[0],y:p.target[1],requiredGate:p.requiredGate||null};}return null;};
  Chapter20.transition=(m,x,y)=>Geography24.transition(m,x,y);
  Chapter20.layout=m=>{const custom=customByIndex.get(m);return custom?custom.terrain.map(r=>r.slice()):baseLayout(m);};
  Geography24.hint=m=>customByIndex.has(m)?'Mapa World Creator · '+Chapter20.names[m]:baseHint(m);
  Geography24.habitat=(m,t)=>{const custom=customByIndex.get(m);return custom?!!custom.encounters?.enabled&&custom.encounters.habitatTiles.includes(t):baseHabitat(m,t);};
  const customEncounterArea=(map,habitat)=>{const custom=customByIndex.get(Number(map));if(!custom)return baseEncounterArea(map,habitat);if(!custom.encounters?.enabled||habitat!==custom.name)return null;return {common:custom.encounters.common.slice(),uncommon:custom.encounters.uncommon.slice(),rare:custom.encounters.rare.slice(),levels:custom.encounters.levels.slice()};};
  globalThis.encounterArea=customEncounterArea;
  const getEncounterHabitats=index=>{const custom=customByIndex.get(Number(index));return custom&&custom.encounters?.enabled?[custom.name]:[];};
  globalThis.LacosWorldCreatorRuntime44={registered:maps.length,baseCount,mapIds:maps.map((m,i)=>({id:m.id,index:baseCount+i,name:m.name,encounters:!!m.encounters?.enabled,levels:m.encounters?.levels||null})),getMap:index=>customByIndex.get(index)||null,getEncounterHabitats,encounterArea:customEncounterArea};
  console.info('Pokémon Laços World Creator Map Runtime 4.4: '+maps.length+' mapa(s) registrado(s).');
 }catch(e){
  console.error('World Creator Map Runtime 4.4: mapas novos não foram carregados.',e);
  globalThis.LacosWorldCreatorRuntime44={registered:0,error:String(e)};
 }
})();"""

def create_custom_campaign_map(game_root: Path, payload: dict) -> dict:
    game_root = Path(game_root).resolve()
    if not isinstance(payload, dict):
        raise ValueError("Dados do novo mapa inválidos.")
    maps_path = game_root / "mapas-worldcreator44.js"
    runtime_path = game_root / "map-runtime44.js"
    runtime45_path = game_root / "map-runtime45.js"
    catalog_path = Path(__file__).resolve().parents[1] / "assets" / "lacos" / "campaign-map-catalog.json"
    catalog = json.loads(catalog_path.read_text(encoding="utf-8-sig"))
    base_count = len(catalog.get("maps", []))
    runtime_base_count = int(payload.get("runtimeBaseCount") or base_count)
    if not base_count <= runtime_base_count <= 120:
        raise ValueError("Contagem de mapas ativos no editor inválida.")
    maps = _read_worldcreator_maps44(maps_path) if maps_path.exists() else []
    name = str(payload.get("name") or "").strip()[:80]
    if not name:
        raise ValueError("Informe um nome para o novo mapa.")
    width, height = int(payload.get("width", 32)), int(payload.get("height", 24))
    link = payload.get("insertBetween") or {}
    from_map, to_map = link.get("from"), link.get("to")
    if not isinstance(from_map, int) or not isinstance(to_map, int) or from_map == to_map:
        raise ValueError("Escolha uma conexão válida entre dois mapas existentes.")
    new_index = runtime_base_count + len(maps)
    if from_map < 0 or to_map < 0 or from_map >= new_index or to_map >= new_index:
        raise ValueError("A conexão escolhida aponta para um mapa inexistente.")
    entry_side, exit_side = link.get("entrySide"), link.get("exitSide")
    entry_p, exit_p = int(link.get("entryP", height // 2)), int(link.get("exitP", width // 2))
    from_side, to_side = link.get("fromSide"), link.get("toSide")
    from_p = int(link.get("fromP", 0)) if link.get("fromP") is not None else None
    to_p = int(link.get("toP", 0)) if link.get("toP") is not None else None
    if from_side not in {"N","S","E","W"} or to_side not in {"N","S","E","W"} or from_p is None or to_p is None:
        raise ValueError("A conexão precisa informar as duas saídas reais dos mapas vizinhos.")
    theme = str(payload.get("theme") or "forest")
    terrain = _generated_map_terrain(width, height, theme, entry_side, exit_side, entry_p, exit_p,
                                     int(payload.get("seed") or 20261227))
    encounter_settings = _normalise_worldcreator_encounters(payload.get("encounters"), theme, terrain)
    if encounter_settings["enabled"]:
        _ensure_encounter_habitat_tiles(terrain, encounter_settings["habitatTiles"][0])
    map_id = "wc_" + uuid.uuid4().hex[:14]
    record = {
        "id": map_id, "name": name, "w": width, "h": height, "terrain": terrain,
        "people": [], "buildings": [], "encounters": encounter_settings,
        "insertBetween": {
            "from": from_map, "to": to_map, "entrySide": entry_side, "exitSide": exit_side,
            "entryP": entry_p, "exitP": exit_p, "fromSide": from_side, "fromP": from_p,
            "toSide": to_side, "toP": to_p,
        },
    }
    maps.append(record)
    route_order_path = game_root / "mapas-ordem45.js"
    old_route_order = route_order_path.read_bytes() if route_order_path.exists() else None
    route_config = _read_route_config45(route_order_path)
    if isinstance(route_config.get("order"), list):
        route_order = route_config["order"][:]
        if from_map not in route_order or to_map not in route_order:
            raise ValueError("A ordem da campanha não contém os mapas escolhidos. Recarregue o editor.")
        a,b=route_order.index(from_map),route_order.index(to_map)
        if abs(a-b)!=1:
            raise ValueError("Os mapas escolhidos não são vizinhos na ordem atual da campanha.")
        insert_at=max(a,b)
        route_order.insert(insert_at,new_index)
        sides=route_config.setdefault("sides",{})
        if a<b:
            sides.setdefault(str(from_map),{})["out"]={"side":from_side,"p":from_p}
            sides.setdefault(str(to_map),{})["in"]={"side":to_side,"p":to_p}
            sides[str(new_index)]={"in":{"side":entry_side,"p":entry_p},"out":{"side":exit_side,"p":exit_p}}
        else:
            sides.setdefault(str(to_map),{})["out"]={"side":to_side,"p":to_p}
            sides.setdefault(str(from_map),{})["in"]={"side":from_side,"p":from_p}
            sides[str(new_index)]={"in":{"side":exit_side,"p":exit_p},"out":{"side":entry_side,"p":entry_p}}
        route_config["order"]=route_order
    index_html = game_root / "index.html"
    if not index_html.is_file():
        raise FileNotFoundError("index.html não encontrado na pasta do Pokémon Laços.")
    old_index = index_html.read_bytes()
    old_maps = maps_path.read_bytes() if maps_path.exists() else None
    old_runtime = runtime_path.read_bytes() if runtime_path.exists() else None
    old_runtime45 = runtime45_path.read_bytes() if runtime45_path.exists() else None
    runtime43_path = game_root / "map-runtime43.js"
    old_runtime43 = runtime43_path.read_bytes() if runtime43_path.exists() else None
    old_override_path = game_root / "campaign-map-overrides.js"
    old_override = old_override_path.read_bytes() if old_override_path.exists() else b""
    wild_map_path = game_root / "wild-map.js"
    if not wild_map_path.is_file():
        raise FileNotFoundError("wild-map.js não encontrado; não é possível habilitar Pokémon visíveis nos mapas novos.")
    old_wild_map = wild_map_path.read_bytes()
    wild_map_js = _patch_wild_map_encounter_habitats(old_wild_map.decode("utf-8-sig", errors="replace"))
    maps_js = "globalThis.LACOS_MAPAS_WORLDCREATOR44 = " + _safe_json(maps) + ";\n"
    runtime44_js = _worldcreator_runtime44_script()
    runtime43_js = _patch_map_runtime43_atomic_text(old_runtime43.decode("utf-8-sig", errors="replace")) if old_runtime43 is not None else ""
    legacy_js = (game_root / "mapas-personalizados43.js").read_bytes() if (game_root / "mapas-personalizados43.js").exists() else b""
    html = old_index.decode("utf-8-sig")
    html = _ensure_map_runtime43_tags(html)
    # Load the isolated World Creator 4.4 library after the legacy 4.3 runtime.
    marker = re.search(r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*map-runtime43\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>', html, re.IGNORECASE)
    if not marker:
        raise ValueError("Não encontrei map-runtime43.js para incluir o runtime World Creator 4.4.")
    tail = html[marker.end():]
    if not re.search(r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*mapas-worldcreator44\.js', tail, re.IGNORECASE):
        html = html[:marker.end()] + '\n<script src="mapas-worldcreator44.js?v=2.8.4"></script>' + html[marker.end():]
    marker = re.search(r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*mapas-worldcreator44\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>', html, re.IGNORECASE)
    tail = html[marker.end():]
    if not re.search(r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*map-runtime44\.js', tail, re.IGNORECASE):
        html = html[:marker.end()] + '\n<script src="map-runtime44.js?v=2.8.4"></script>' + html[marker.end():]
    html = _ensure_worldcreator45_tags(html)
    html = _bust_script_cache(html, "mapas-personalizados43.js", hashlib.sha256(legacy_js).hexdigest()[:12] or "0")
    if runtime43_js:
        html = _bust_script_cache(html, "map-runtime43.js", hashlib.sha256(runtime43_js.encode("utf-8")).hexdigest()[:12])
    html = _bust_script_cache(html, "mapas-worldcreator44.js", hashlib.sha256(maps_js.encode("utf-8")).hexdigest()[:12])
    html = _bust_script_cache(html, "map-runtime44.js", hashlib.sha256(runtime44_js.encode("utf-8")).hexdigest()[:12])
    route_js="globalThis.LACOS_WORLD_CREATOR_ROUTE_ORDER45 = "+_safe_json(route_config)+";\n"
    html = _bust_script_cache(html, "mapas-ordem45.js", hashlib.sha256(route_js.encode()).hexdigest()[:12])
    html = _bust_script_cache(html, "map-runtime45.js", hashlib.sha256(_worldcreator_runtime45_script().encode()).hexdigest()[:12])
    html = _bust_script_cache(html, "wild-map.js", hashlib.sha256(wild_map_js.encode("utf-8")).hexdigest()[:12])
    override_version = hashlib.sha256(old_override).hexdigest()[:12] if old_override else "0"
    html = _ensure_campaign_override_after_runtime(html, override_version)
    html = _bust_script_cache(html, "campaign-map-overrides.js", override_version)
    stamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    backups = []
    try:
        for path, old_data in ((maps_path, old_maps), (runtime_path, old_runtime),
                               (index_html, old_index), (runtime43_path, old_runtime43),
                               (wild_map_path, old_wild_map), (route_order_path, old_route_order),
                               (runtime45_path, old_runtime45)):
            if old_data is not None:
                backup = path.with_name(path.name + f".backup-{stamp}")
                shutil.copy2(path, backup)
                backups.append(backup.name)
        _write_worldcreator_maps44(maps_path, maps)
        runtime_path.write_text(runtime44_js, encoding="utf-8")
        (game_root/"map-runtime45.js").write_text(_worldcreator_runtime45_script(),encoding="utf-8")
        _write_route_config45(route_order_path,route_config)
        wild_map_path.write_text(wild_map_js, encoding="utf-8")
        if old_runtime43 is not None:
            runtime43_path.write_text(runtime43_js, encoding="utf-8")
        temp = index_html.with_suffix(".html.tmp")
        temp.write_text(html, encoding="utf-8")
        temp.replace(index_html)
    except Exception:
        if old_maps is None: maps_path.unlink(missing_ok=True)
        else: maps_path.write_bytes(old_maps)
        if old_runtime is None: runtime_path.unlink(missing_ok=True)
        else: runtime_path.write_bytes(old_runtime)
        if old_runtime43 is not None: runtime43_path.write_bytes(old_runtime43)
        if old_runtime45 is None: runtime45_path.unlink(missing_ok=True)
        else: runtime45_path.write_bytes(old_runtime45)
        if old_route_order is None: route_order_path.unlink(missing_ok=True)
        else: route_order_path.write_bytes(old_route_order)
        wild_map_path.write_bytes(old_wild_map)
        index_html.write_bytes(old_index)
        raise
    return {"ok": True, "id": map_id, "index": new_index, "name": name,
            "message": f"Mapa '{name}' criado e conectado entre os mapas {from_map + 1} e {to_map + 1}.",
            "backups": backups}

def _save_atlas_crop(app_root: Path, asset_lookup: dict, payload: dict) -> dict:
    asset_id = str(payload.get("asset_id") or "")
    record = asset_lookup.get(asset_id)
    if not record:
        raise ValueError("O atlas selecionado não pertence ao Asset Vault.")
    category = str(payload.get("category") or "Construções")
    folders = {
        "Construções": "buildings", "Objetos e decoração": "objects",
        "Personagens de cenário": "overworld", "Tilesets e terrenos": "tilesets",
        "Pokémon": "pokemon",
    }
    folder = folders.get(category)
    if not folder:
        raise ValueError("Categoria de recorte não reconhecida.")
    name = re.sub(r"[^A-Za-z0-9_-]+", "_", str(payload.get("name") or "asset").strip()).strip("_")[:48] or "asset"
    data_url = payload.get("png")
    if not isinstance(data_url, str) or not data_url.startswith("data:image/png;base64,") or len(data_url) > 8_000_000:
        raise ValueError("Imagem recortada inválida ou acima do limite permitido.")
    raw = base64.b64decode(data_url.split(",", 1)[1], validate=True)
    if not raw.startswith(b"\x89PNG\r\n\x1a\n") or len(raw) > 5_000_000:
        raise ValueError("O recorte precisa ser um PNG válido de até 5 MB.")
    vault = Path(app_root).resolve() / "POKEMON_ASSET_VAULT"
    rom_dir = (vault / record["platform"] / record["rom_folder"]).resolve()
    try:
        rom_dir.relative_to(vault.resolve())
    except ValueError:
        raise ValueError("Origem do recorte fora do Asset Vault.")
    target_dir = rom_dir / "graphics" / folder / "world_creator_crops"
    target_dir.mkdir(parents=True, exist_ok=True)
    digest = hashlib.sha256(raw).hexdigest()
    target = target_dir / f"{name}_{digest[:8]}.png"
    if not target.exists():
        target.write_bytes(raw)
    from core.asset_vault import index_rom_visual_assets
    index_rom_visual_assets(vault, rom_dir, source_id=record.get("rom_sha256") or None,
                            platform=record["platform"])
    return {"ok": True, "name": name, "relative_path": target.relative_to(rom_dir).as_posix(),
            "message": f"Recorte '{name}' salvo em {category}."}

def apply_campaign_changes(game_root: Path, app_root: Path, payload: dict) -> dict:
    game_root = Path(game_root).resolve()
    app_root = Path(app_root).resolve()
    if not isinstance(payload, dict):
        raise ValueError("Dados de edição inválidos.")
    index = payload.get("index")
    if not isinstance(index, int) or index < 0 or index > 118:
        raise ValueError("Índice de mapa inválido.")

    catalog_path = app_root / "assets" / "lacos" / "campaign-map-catalog.json"
    if not catalog_path.is_file():
        raise FileNotFoundError("Catálogo do World Creator não encontrado.")
    catalog = json.loads(catalog_path.read_text(encoding="utf-8-sig"))
    base_count = len(catalog.get("maps", []))
    runtime_base_count = payload.get("runtimeBaseCount", base_count)
    if not isinstance(runtime_base_count, int) or not base_count <= runtime_base_count <= 120:
        raise ValueError("Contagem de mapas ativos no editor inválida.")

    legacy_path = game_root / "mapas-personalizados43.js"
    legacy_maps = _read_custom_maps43(legacy_path)
    legacy_count = runtime_base_count - base_count
    if legacy_count > len(legacy_maps):
        raise ValueError("A biblioteca 4.3 mudou desde que o editor foi aberto. Recarregue o editor.")
    worldcreator_path = game_root / "mapas-worldcreator44.js"
    worldcreator_maps = _read_worldcreator_maps44(worldcreator_path)
    worldcreator_index = index - runtime_base_count

    if index >= runtime_base_count:
        if worldcreator_index >= len(worldcreator_maps):
            raise ValueError("O mapa selecionado não existe mais na biblioteca World Creator.")
        map_kind = "worldcreator"
        record = worldcreator_maps[worldcreator_index]
        old_width, old_height = int(record["w"]), int(record["h"])
    elif index >= base_count:
        legacy_index = index - base_count
        map_kind = "legacy"
        record = legacy_maps[legacy_index]
        old_width, old_height = int(record["w"]), int(record["h"])
    else:
        map_kind = "campaign"
        record = catalog["maps"][index]
        old_width, old_height = int(record["width"]), int(record["height"])

    compatibility = inspect_campaign_install(game_root, expected_map_count=base_count)
    if not compatibility.get("ok"):
        raise ValueError(compatibility.get("summary") or "A instalação do Pokémon Laços não é compatível com esta versão do Creator.")

    terrain = payload.get("terrain")
    if not isinstance(terrain, list) or not terrain or not all(isinstance(row, list) for row in terrain):
        raise ValueError("O terreno precisa ser uma matriz válida.")
    height, width = len(terrain), len(terrain[0])
    if not (10 <= width <= 120 and 10 <= height <= 120):
        raise ValueError("O mapa precisa ter entre 10 e 120 tiles em cada dimensão.")
    if width < old_width or height < old_height:
        raise ValueError("Esta versão permite aumentar o mapa preservando o conteúdo; reduzir dimensões ainda não está habilitado.")
    if any(len(row) != width for row in terrain):
        raise ValueError("Todas as linhas precisam ter a mesma largura.")
    if any(tile not in TERRAIN_TYPES for row in terrain for tile in row):
        raise ValueError("Tipo de terreno não reconhecido.")
    # If the east/south edge moves, extend each live exit corridor to the new border.
    portal_data = payload.get("portals", [])
    if isinstance(portal_data, list):
        for portal in portal_data:
            if not isinstance(portal, dict):
                continue
            side, p = portal.get("side"), portal.get("p")
            if not isinstance(p, int):
                continue
            if side == "E" and width > old_width and 0 <= p < height:
                for x in range(max(0, old_width - 1), width):
                    terrain[p][x] = "path"
            elif side == "S" and height > old_height and 0 <= p < width:
                for y in range(max(0, old_height - 1), height):
                    terrain[y][p] = "path"

    people = _normalise_people(payload.get("people", []), width, height)
    if map_kind in {"legacy", "worldcreator"} and any(person.get("kind") not in {"talk", "heal", "shop"} for person in people):
        raise ValueError("Mapas personalizados aceitam atualmente NPCs de conversa, cura ou loja.")
    buildings = _normalise_buildings(payload.get("buildings", []), index, width, height)
    custom_tiles = _normalise_custom_tiles(payload.get("customTiles", []), width, height)
    asset_refs = _persist_asset_data(game_root, app_root, payload.get("assetData", {}))
    for collection in (people, buildings, custom_tiles):
        for item in collection:
            asset_id = item.get("asset_id")
            if asset_id and not item.get("sprite_ref"):
                item["sprite_ref"] = asset_refs.get(asset_id, "")
            if item.get("asset_id") and not item.get("sprite_ref"):
                raise ValueError("Um asset importado ainda não foi preparado para gravação. Atualize o acervo e tente novamente.")
            ref = item.get("sprite_ref")
            if ref:
                target = (game_root / ref).resolve()
                try:
                    target.relative_to(game_root)
                except ValueError:
                    raise ValueError("Referência de sprite fora da pasta do jogo.")
                if not target.is_file():
                    raise FileNotFoundError(f"Asset personalizado ausente: {ref}")

    name = str(payload.get("name") or record.get("name") or "Mapa")[:80]
    override_path = game_root / "campaign-map-overrides.js"
    overrides = _read_overrides(override_path)
    overrides[str(index)] = {
        "name": name, "terrain": terrain, "people": people,
        "buildings": buildings, "customTiles": custom_tiles,
    }
    script = _override_script(overrides).encode("utf-8")
    index_path = game_root / "index.html"
    if not index_path.is_file():
        raise FileNotFoundError("index.html não encontrado na pasta do Pokémon Laços.")
    old_index = index_path.read_bytes()
    old_override = override_path.read_bytes() if override_path.exists() else None
    old_legacy = legacy_path.read_bytes() if legacy_path.exists() else None
    old_worldcreator = worldcreator_path.read_bytes() if worldcreator_path.exists() else None
    runtime43_path = game_root / "map-runtime43.js"
    old_runtime43 = runtime43_path.read_bytes() if runtime43_path.exists() else None
    catalog_backup = catalog_path.read_bytes()
    html = old_index.decode("utf-8-sig")
    html = _ensure_map_runtime43_tags(html)

    if map_kind == "legacy":
        record.update({"name": name, "w": width, "h": height, "terrain": terrain,
                       "people": people, "buildings": buildings})
    elif map_kind == "worldcreator":
        record.update({"name": name, "w": width, "h": height, "terrain": terrain,
                       "people": people, "buildings": buildings})
    else:
        code_by_name = {value: key for key, value in catalog["terrainCodes"].items()}
        record["name"] = name
        record["width"], record["height"] = width, height
        record["terrainRows"] = ["".join(code_by_name[tile] for tile in row) for row in terrain]
        record["people"] = people
        record["buildings"] = [{**building, "map": index} for building in buildings]
        record["customTiles"] = custom_tiles

    if map_kind == "legacy":
        legacy_js = "globalThis.LACOS_MAPAS_PERSONALIZADOS43 = " + _safe_json(legacy_maps) + ";\n"
        html = _bust_script_cache(html, "mapas-personalizados43.js", hashlib.sha256(legacy_js.encode("utf-8")).hexdigest()[:12])
    elif map_kind == "worldcreator":
        worldcreator_js = "globalThis.LACOS_MAPAS_WORLDCREATOR44 = " + _safe_json(worldcreator_maps) + ";\n"
        html = _bust_script_cache(html, "mapas-worldcreator44.js", hashlib.sha256(worldcreator_js.encode("utf-8")).hexdigest()[:12])
        runtime44_path = game_root / "map-runtime44.js"
        if runtime44_path.is_file():
            html = _bust_script_cache(html, "map-runtime44.js", hashlib.sha256(runtime44_path.read_bytes()).hexdigest()[:12])
    runtime43_text = None
    if old_runtime43 is not None:
        runtime43_text = _patch_map_runtime43_atomic_text(old_runtime43.decode("utf-8-sig", errors="replace"))
        if map_kind == "legacy":
            old_rule = "!['heal','shop','gym','home'].includes(b.art)"
            new_rule = "(!['heal','shop','gym','home'].includes(b.art)&&!(typeof b.art==='string'&&b.art.startsWith('custom_')&&typeof b.sprite_ref==='string'))"
            runtime43_text = runtime43_text.replace(old_rule, new_rule, 1)
        html = _bust_script_cache(html, "map-runtime43.js", hashlib.sha256(runtime43_text.encode("utf-8")).hexdigest()[:12])
    html = _ensure_campaign_override_after_runtime(html, hashlib.sha256(script).hexdigest()[:12])
    html = _bust_script_cache(html, "campaign-map-overrides.js", hashlib.sha256(script).hexdigest()[:12])

    stamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    backups = []
    try:
        for path, old_data in ((override_path, old_override), (index_path, old_index),
                               (legacy_path, old_legacy), (worldcreator_path, old_worldcreator),
                               (runtime43_path, old_runtime43)):
            if old_data is not None:
                backup = path.with_name(path.name + f".backup-{stamp}")
                shutil.copy2(path, backup)
                backups.append(backup.name)
        if map_kind == "legacy":
            _write_custom_maps43(legacy_path, legacy_maps)
        elif map_kind == "worldcreator":
            _write_worldcreator_maps44(worldcreator_path, worldcreator_maps)
        if runtime43_text is not None:
            runtime43_path.write_text(runtime43_text, encoding="utf-8")
        temp = override_path.with_suffix(".js.tmp")
        temp.write_bytes(script)
        temp.replace(override_path)
        temp = index_path.with_suffix(".html.tmp")
        temp.write_text(html, encoding="utf-8")
        temp.replace(index_path)
        if map_kind == "campaign":
            catalog["activeOverridesHash"] = hashlib.sha256(override_path.read_bytes()).hexdigest()
            temp = catalog_path.with_suffix(".json.tmp")
            temp.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            temp.replace(catalog_path)
    except Exception:
        if old_override is None:
            override_path.unlink(missing_ok=True)
        else:
            override_path.write_bytes(old_override)
        index_path.write_bytes(old_index)
        if old_legacy is None:
            legacy_path.unlink(missing_ok=True)
        else:
            legacy_path.write_bytes(old_legacy)
        if old_worldcreator is None:
            worldcreator_path.unlink(missing_ok=True)
        else:
            worldcreator_path.write_bytes(old_worldcreator)
        if old_runtime43 is not None:
            runtime43_path.write_bytes(old_runtime43)
        catalog_path.write_bytes(catalog_backup)
        raise
    return {
        "ok": True,
        "message": f"{name}: mapa {width}×{height}, {len(people)} personagens, {len(buildings)} construções e {len(custom_tiles)} objetos aplicados ao Pokémon Laços.",
        "backups": backups,
    }


def _patch_map_runtime43_atomic_text(source: str) -> str:
    """Roll back partial array mutations if a stale legacy map link fails validation."""
    if "WORLD_CREATOR_44_ATOMIC_ROLLBACK" in source:
        return source
    start = "(()=>{\n try{"
    replacement = """(()=>{\n const __wc43Snapshot={names:Chapter20.names.length,people:Chapter20.people.length,buildings:Chapter20.buildings.length,sizes:Geography24.sizes.length,portals:Geography24.portals,transition:Geography24.transition,layout:Chapter20.layout,chapterTransition:Chapter20.transition,hint:Geography24.hint,habitat:Geography24.habitat};\n try{"""
    if start not in source:
        return source
    source = source.replace(start, replacement, 1)
    catch = """ }catch(e){\n  console.error('Map Library 4.3: mapas personalizados não foram carregados. A campanha original foi preservada.',e);"""
    rollback = """ }catch(e){\n  // WORLD_CREATOR_44_ATOMIC_ROLLBACK: restore state if any stale map link failed validation.\n  try{Chapter20.names.length=__wc43Snapshot.names;Chapter20.people.length=__wc43Snapshot.people;Chapter20.buildings.length=__wc43Snapshot.buildings;Geography24.sizes.length=__wc43Snapshot.sizes;Geography24.portals=__wc43Snapshot.portals;Geography24.transition=__wc43Snapshot.transition;Chapter20.layout=__wc43Snapshot.layout;Chapter20.transition=__wc43Snapshot.chapterTransition;Geography24.hint=__wc43Snapshot.hint;Geography24.habitat=__wc43Snapshot.habitat;}catch(rollbackError){console.error('Falha ao restaurar estado anterior da Map Library 4.3.',rollbackError);}\n  console.error('Map Library 4.3: mapas personalizados não foram carregados. A campanha original foi preservada.',e);"""
    if catch not in source:
        return source
    return source.replace(catch, rollback, 1)


def _ensure_map_runtime43_atomic(game_root: Path) -> tuple[bytes | None, str]:
    path = Path(game_root) / "map-runtime43.js"
    if not path.is_file():
        return None, "map-runtime43.js ausente"
    old = path.read_bytes()
    source = old.decode("utf-8-sig", errors="replace")
    patched = _patch_map_runtime43_atomic_text(source)
    if patched != source:
        backup = path.with_name(path.name + ".backup-worldcreator44")
        if not backup.exists():
            shutil.copy2(path, backup)
        path.write_text(patched, encoding="utf-8")
        return old, "rollback atômico instalado"
    return old, "já protegido"

def build_visual_editor_html(game_root: Path) -> str:
    game_root=Path(game_root).resolve()
    app_root=Path(__file__).resolve().parents[1]
    preset_file=app_root/"POKEMON_ASSET_VAULT"/"LOCAL"/"Pokemon_Lacos_Interior_Kit_Original"/"interior_presets.json"
    try:
        interior_presets=json.loads(preset_file.read_text(encoding="utf-8-sig")) if preset_file.is_file() else {}
        if not isinstance(interior_presets,dict): interior_presets={}
    except Exception:
        interior_presets={}
    missing=[n for n in RUNTIME_SCRIPTS if n not in {"campaign-map-overrides.js","mapas-worldcreator44.js","map-runtime44.js","mapas-ordem45.js","map-runtime45.js","mapas-interiores45.js"} and not (game_root/n).is_file()]
    if missing: raise FileNotFoundError("Arquivos do renderizador gráfico ausentes: "+", ".join(missing))
    chunks=[]
    for name in RUNTIME_SCRIPTS:
        path=game_root/name
        if not path.is_file(): continue
        source=path.read_text(encoding="utf-8-sig",errors="replace")
        if name == "map-runtime43.js":
            source = _patch_map_runtime43_atomic_text(source)
        source=source.replace("</script","<\\/script")
        chunks.append(f"/* --- {name} --- */\n{source}")
    bundled="\n".join(chunks)
    page = r'''<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pokémon World Creator 2.9.23 — Editor Visual GBA</title>
<style>
:root{color-scheme:dark;--bg:#0d171a;--panel:#14272c;--panel2:#1b3338;--line:#30484a;--gold:#f2c66d;--text:#f2ead8;--muted:#a8b8b2}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:13px "Segoe UI",Arial,sans-serif;overflow:hidden}
header{height:58px;display:flex;align-items:center;gap:8px;padding:0 14px;background:#13252a;border-bottom:1px solid var(--line)}
.brand{font-weight:800;color:var(--gold);font-size:17px;letter-spacing:.3px;margin-right:12px;display:flex;align-items:center;gap:9px}.brand-version{font-size:11px;font-weight:900;letter-spacing:.04em;color:#172126;background:#f0cf83;border:1px solid #ffe4a6;border-radius:7px;padding:6px 9px;box-shadow:0 0 0 2px #f0cf8330;white-space:nowrap}
button,select,input{font:inherit;color:var(--text);background:#223b40;border:1px solid #456064;border-radius:5px;padding:8px 10px}
button{cursor:pointer}button:hover{border-color:var(--gold)}button.primary{background:var(--gold);color:#172529;border-color:var(--gold);font-weight:800}
button.active{outline:2px solid var(--gold);outline-offset:1px}
#apply{margin-left:auto}
main{height:calc(100vh - 88px);display:grid;grid-template-columns:235px minmax(400px,1fr) 310px;gap:8px;padding:8px}
.panel{background:var(--panel);border:1px solid var(--line);border-radius:7px;min-height:0;display:flex;flex-direction:column;overflow:hidden}
.panel-head{padding:12px 11px 8px;border-bottom:1px solid var(--line);color:var(--gold);font-weight:800;letter-spacing:.3px}
.panel-sub{padding:7px 11px;color:var(--muted);font-size:11px}
#mapSearch,#assetSearch{margin:0 9px 8px;width:calc(100% - 18px);background:#0d1a1e}
#mapList{overflow:auto;padding:0 7px 8px;flex:1}
.mapitem{display:block;width:100%;text-align:left;margin:2px 0;background:transparent;border-color:transparent;padding:8px 9px}
.mapitem.selected{background:#29464b;border-color:#8b7951;color:#ffe0a1}
.mapitem small{color:var(--muted);display:block;margin-top:2px}
.mapgroup{margin:2px 0}.map-head-row{display:flex;align-items:stretch;gap:3px}.map-head-row .mapitem{flex:1;min-width:0}.map-toggle{width:27px;flex:0 0 27px;padding:3px;background:#182e33;border-color:transparent;color:var(--gold)}.mapitem{cursor:grab}.mapitem.dragging{opacity:.4}.mapitem.drag-target{border-color:var(--gold);background:#29464b}
.interior-submenu{margin:1px 0 7px 12px;padding-left:8px;border-left:1px solid #52686a;display:grid;gap:2px}
.interioritem{width:100%;text-align:left;padding:6px 7px;background:#102126;border-color:transparent;color:#d6dfd3;font-size:11px}
.interioritem:hover,.interioritem.selected{background:#30494a;border-color:#9d8450;color:#ffe0a1}
#interiorEditorTools{display:none;border-top:1px solid var(--line);padding:8px;gap:7px;overflow:visible;flex:0 0 auto}
#interiorEditorTools.visible{display:grid}
#interiorEditorTools.collapsed>:not(#toggleInteriorTools){display:none!important}
#interiorEditorTools #toggleInteriorTools{text-align:left;padding:8px 10px}
#interiorEditorTools .tool-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}
#interiorEditorTools button{padding:7px 5px;font-size:11px}
#interiorEditorTools button.active{border-color:var(--gold);background:#4b4935;color:#ffe5a5}
#interiorEditorTools .tool-note{font-size:10px;color:var(--muted);line-height:1.4}
#interiorEditorTools .save-interior{background:var(--gold);color:#172529;font-weight:800}
#interiorEditorTools #addInteriorObject,#interiorEditorTools #deleteInteriorObject{font-size:10px;padding:6px 7px}
#interiorEditorTools #interiorNewObjectType{min-width:0;font-size:10px;padding:6px}
.left-actions{padding:8px;border-top:1px solid var(--line);display:grid;gap:6px}
#center{background:#0b1316;position:relative}
#mapTitle{height:42px;display:flex;align-items:center;padding:0 13px;background:#172c31;border-bottom:1px solid var(--line);font-weight:700}
#tools{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px;background:#13252a;border-bottom:1px solid var(--line)}
#stage{position:relative;overflow:auto;flex:1;display:flex;align-items:flex-start;justify-content:center;padding:22px;background:radial-gradient(ellipse at 50% 0,#1b3032,#091215 70%)}
#world{display:block;image-rendering:pixelated;image-rendering:crisp-edges;box-shadow:0 10px 35px #0009;cursor:crosshair;max-width:none;touch-action:none}
#rightTabs{display:flex;gap:3px;padding:7px;border-bottom:1px solid var(--line);flex-wrap:wrap}
.tab{font-size:11px;padding:7px 8px;flex:1}
#assetSearch{margin-top:8px}
#assetSourceFilter{background:#0d1a1e;font-size:11px}
#rightPanel{overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;scrollbar-gutter:stable}
#rightPanel>*{flex-shrink:0}
#rightPanel>.panel-head{position:sticky;top:0;z-index:8;background:var(--panel)}
#rightPanel>#rightTabs{position:sticky;top:43px;z-index:7;background:var(--panel);box-shadow:0 2px 0 #30484a}
#assetToolbar{display:flex;align-items:center;justify-content:space-between;gap:5px;padding:0 9px 7px;flex-wrap:wrap}
#assetToolbar #assetCount{padding:0;font-size:10px;min-width:0;flex:1 1 100px}
#assetToolbar button{padding:6px 7px;font-size:10px;white-space:nowrap}
#toggleAssetBank,#toggleInteriorTools{background:#1b3439;border-color:#496064;color:var(--gold);font-weight:700}
#assetBank{overflow:visible;padding:8px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;align-content:start;flex:0 0 auto}
#assetBank.collapsed{display:none}
.asset{background:#1b3439;border:1px solid #385257;border-radius:6px;padding:6px;min-width:0;display:flex;flex-direction:column;align-items:center;gap:5px;text-align:center}
.asset:hover{border-color:var(--gold);background:#29464b}
.asset canvas,.asset img{width:64px;height:64px;object-fit:contain;image-rendering:pixelated;background:#0b171a;border-radius:4px}
.tile-swatch{width:64px;height:42px;border:2px solid #091215;border-radius:4px;box-shadow:inset 0 0 0 1px #ffffff26}
#selectionTools{padding:9px;border-top:1px solid var(--line);display:grid;gap:6px;flex:0 0 auto}
#terrainFillWrap{display:none;gap:5px;color:var(--muted);font-size:11px}
#terrainFill{width:100%}
#assetMeta{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:0 9px 7px;color:var(--muted);font-size:10px}
#assetMeta button{font-size:10px;padding:5px 7px}
.asset small{font-size:9px;color:var(--muted);line-height:1.2;overflow-wrap:anywhere}
.asset-preview{width:64px;height:64px;object-fit:contain;image-rendering:pixelated;background:#0b171a;border-radius:4px}
.asset-badge{font-size:9px;color:#f0d18e;border:1px solid #665a3e;border-radius:8px;padding:2px 5px}
#assetBank.presets{grid-template-columns:1fr;align-content:start}
.interior-preset{display:grid;grid-template-columns:112px minmax(0,1fr);gap:9px;align-items:center;text-align:left;padding:7px;background:#1b3439;border:1px solid #385257;border-radius:7px;min-width:0}
.interior-preset:hover{border-color:var(--gold);background:#29464b}
.interior-preset:disabled{opacity:.62;cursor:not-allowed}
.interior-preset img{width:112px;height:78px;object-fit:cover;image-rendering:pixelated;background:#0b171a;border-radius:4px;border:1px solid #385257}
.interior-preset strong{display:block;color:#f4d58e;font-size:12px;line-height:1.25;margin-bottom:4px}
.interior-preset small{display:block;color:var(--muted);font-size:10px;line-height:1.35;white-space:normal}
.interior-preset em{display:block;color:#a9c8b5;font-size:9px;font-style:normal;margin-top:5px}
.interior-preset-section{font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#d8bc7d;padding:7px 2px 2px;border-bottom:1px solid #3a5558;margin-top:4px}

#terrainFillWrap select{width:100%}
#selectedName{width:100%;background:#0d1a1e}
#status{height:30px;padding:7px 12px;background:#1a3035;border-top:1px solid var(--line);color:#c6d2c9;font-size:11px}
#status.good{color:#9cdaa0}#status.bad{color:#f0a093}
.pill{font-size:10px;color:var(--muted);padding:3px 6px;border:1px solid var(--line);border-radius:10px}
#zoom{width:105px}
.modal-backdrop{position:fixed;inset:0;z-index:50;background:#061014dd;display:none;align-items:center;justify-content:center;padding:20px}
.modal-card{width:min(760px,96vw);max-height:90vh;overflow:auto;background:#14272c;border:1px solid #456064;border-radius:12px;box-shadow:0 18px 60px #0009;padding:20px}
.modal-card h2{margin:0 0 8px;color:var(--gold);font-size:18px}
.modal-card p{color:var(--muted);font-size:12px;line-height:1.5}
.modal-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap}
.modal-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.modal-grid label{display:flex;flex-direction:column;gap:5px;color:var(--muted);font-size:11px}
.modal-grid .wide-check{grid-column:1/-1;display:flex;flex-direction:row;align-items:center;gap:9px;padding:10px 12px;border:1px solid #49635a;border-radius:8px;background:#1a3431;color:#dce8d8;font-weight:700}
.modal-grid .wide-check input{width:16px;height:16px;accent-color:#b4d78a}
.encounter-note{grid-column:1/-1;margin:0;color:#a8bdb3;font-size:11px;line-height:1.45}
.modal-grid input,.modal-grid select{width:100%}
#librarySources{max-height:220px;overflow:auto;margin-top:10px;border-top:1px solid var(--line);padding-top:8px}
.library-source{padding:7px 0;border-bottom:1px solid #294044;font-size:11px;color:var(--text)}
#cropCanvas{display:block;max-width:100%;max-height:58vh;margin:12px auto;background:#0a1417;image-rendering:pixelated;touch-action:none;cursor:crosshair}
@media(max-width:1050px){main{grid-template-columns:190px minmax(350px,1fr) 260px}.brand{font-size:14px}}
</style></head><body>
<header><div class="brand">POKÉMON WORLD CREATOR <span class="brand-version" title="Versão do programa editor — não é a versão do jogo">VERSÃO 2.9.23</span></div>
<button id="undo">Desfazer</button><button id="redo">Refazer</button><button id="gridBtn">Grade</button>
<button id="openLibrary">Biblioteca</button><button id="pickRom">Importar ROM</button>
<button id="connectionsBtn">Conexões</button><button id="resizeMap">Aumentar mapa</button><button id="newMap">Novo mapa</button>
<label class="pill">Zoom <input id="zoom" type="range" min="35" max="125" value="65"></label>
<button id="apply" class="primary">Aplicar ao Pokémon Laços</button>
</header>
<main>
<section class="panel"><div class="panel-head">1 · MAPAS DA CAMPANHA</div><div class="panel-sub" id="mapCount">Carregando os mapas atuais… Arraste para reorganizar.</div>
<input id="mapSearch" placeholder="Buscar cidade ou rota…"><div id="mapList"></div>
<div class="left-actions"><button id="reload">Recarregar do jogo</button><button id="previewGame">Abrir jogo em outra aba</button></div></section>
<section class="panel" id="center"><div id="mapTitle">Carregando renderizador GBA…</div>
<div id="tools"><button id="selectTool" class="active">Selecionar / mover</button><span class="pill" id="toolHint">Clique em um personagem ou construção para mover.</span><label class="pill"><input id="labels" type="checkbox"> Nomes</label></div>
<div id="stage"><canvas id="world" tabindex="0" aria-label="Área de edição do mapa ou interior"></canvas></div></section>
<section class="panel" id="rightPanel"><div class="panel-head">2 · BIBLIOTECA DE ASSETS</div>
<div id="rightTabs"><button class="tab active" data-tab="terrain">Terrenos</button><button class="tab" data-tab="people">NPCs</button><button class="tab" data-tab="buildings">Casas</button><button class="tab" data-tab="interiors">Interiores</button><button class="tab" data-tab="presets">Composições</button><button class="tab" data-tab="pokemon">Pokémon</button><button class="tab" data-tab="rom">Acervo ROM</button></div>
<input id="assetSearch" placeholder="Buscar asset…">
<select id="assetSourceFilter" aria-label="Filtrar por origem" style="margin:0 9px 8px;width:calc(100% - 18px)"><option value="">Todas as origens</option><option value="firered">FireRed</option><option value="emerald">Emerald</option><option value="hypercutter">Hypercutter</option><option value="pokecompdumper">PokeCompDumper</option><option value="lacos">Laços original</option><option value="other">Outras fontes</option></select>
<div id="assetToolbar"><span class="panel-sub" id="assetCount">Acervo ainda não consultado</span><button id="toggleAssetBank" type="button" aria-expanded="true">Recolher lista</button><button id="refreshAssets" type="button">Atualizar acervo</button></div>
<div class="panel-sub" id="assetHelp">Escolha um terreno e pinte diretamente no mapa.</div>
<div id="assetBank"></div>
<div id="selectionTools"><label class="panel-sub" style="padding:0">Elemento selecionado</label><input id="selectedName" placeholder="Nome do elemento">
<div id="terrainFillWrap"><label for="eraseFill">Ao excluir um terreno, preencher com</label><select id="eraseFill"><option value="plain">Chão</option><option value="grass">Grama</option><option value="sand">Areia</option><option value="earth">Terra</option></select></div><div style="display:flex;gap:6px"><button id="deleteSelected">Excluir selecionado</button><button id="cancelPlace">Cancelar inserção</button></div></div>
<div id="interiorEditorTools">
 <button id="toggleInteriorTools" type="button" aria-expanded="true">Recolher ferramentas</button>
 <strong id="interiorEditorTitle">Editor de interiores</strong>
 <div class="tool-note">Monte o cômodo com móveis individuais, pisos, paredes ou aplique uma composição pronta. Entrada, saída e colisões são preservadas.</div>
 <div class="tool-grid">
  <button data-interior-tool="block" class="active">Bloquear piso</button><button data-interior-tool="walk">Liberar piso</button>
  <button data-interior-tool="start">Entrada</button><button data-interior-tool="exit">Saída</button>
  <button data-interior-tool="stairs">Escada</button><button data-interior-tool="action">Ponto de ação (E)</button><button data-interior-tool="service">Atendimento</button>
  <button data-interior-tool="npc">Selecionar / arrastar</button><button data-interior-tool="asset">Inserir asset selecionado</button>
 </div>
 <label>Personagem / objeto<select id="interiorObjectSelect"></select></label>
 <label>Evento ao interagir<select id="interiorInteractionType"><option value="auto">Automático pelo tipo do objeto</option><option value="tv_news">Jornal da TV · avançar história</option><option value="mother">Falar com a mãe · avançar história</option><option value="dialogue">Conversa simples</option></select></label>
 <label>Colisão do asset<select id="interiorCollisionMode"><option value="auto">Automática (recomendada)</option><option value="none">Sem colisão · piso / decoração</option><option value="anchor">Somente célula de base</option><option value="bottom">Base do objeto</option><option value="full">Área inteira</option></select></label>
 <div style="display:flex;justify-content:flex-end;gap:5px;flex-wrap:wrap">
  <button id="clearInteriorAction" type="button" disabled>Limpar ponto de ação</button><button id="deleteInteriorObject" type="button">Excluir objeto selecionado</button>
 </div>
 <div class="tool-note">Legenda: E = entrada · S = saída · ↑ = escada · B = balcão/atendimento · A = tile onde o personagem deve ficar para interagir. Colisão do asset define o bloqueio do móvel; Bloquear/Liberar piso define a colisão do chão.</div>
 <div class="tool-note" id="interiorToolHint">Móveis: selecione e clique para inserir. Pisos e paredes: selecione um tile e clique/arraste para pintar. Em Composições, aplique um ambiente pronto.</div>
 <button id="saveInterior" class="save-interior">Salvar interior no Pokémon Laços</button>
</div>
</section>
</main><div id="status">Carregando os recursos gráficos reais do jogo…</div>
<input id="romFile" type="file" accept=".gba,.nds" hidden>
<div class="modal-backdrop" id="libraryModal"><div class="modal-card">
<h2>Biblioteca de assets · Asset Vault</h2>
<p>Acervo portátil do World Creator. Importe uma ROM para extrair e catalogar os recursos visuais; as exportações do Hypercutter e PokeCompDumper também serão indexadas aqui.</p>
<div id="librarySummary">Consultando o Asset Vault…</div><div id="engineStatus"></div><button id="installHypercutter" type="button">Instalar Hypercutter para extrair tilesets e sprites</button><div id="librarySources"></div>
<div class="modal-actions"><button id="openVaultFolder">Abrir pasta do acervo</button><button id="libraryReindex">Atualizar acervo</button><button id="libraryImport" class="primary">Importar ROM</button><button data-close="libraryModal">Fechar</button></div>
</div></div>
<div class="modal-backdrop" id="connectionsModal"><div class="modal-card">
<h2>Conexões da campanha</h2><p>Configure por qual borda o jogador entra e sai deste mapa. Os IDs internos dos mapas permanecem estáveis; a campanha atualiza os destinos automaticamente.</p>
<div class="modal-grid">
<label>Entrada · lado<select id="connectionInSide"><option value="W">Oeste</option><option value="E">Leste</option><option value="N">Norte</option><option value="S">Sul</option></select></label>
<label>Entrada · posição na borda<input id="connectionInPos" type="number" min="1" max="118" step="1"></label>
<label>Saída · lado<select id="connectionOutSide"><option value="E">Leste</option><option value="W">Oeste</option><option value="N">Norte</option><option value="S">Sul</option></select></label>
<label>Saída · posição na borda<input id="connectionOutPos" type="number" min="1" max="118" step="1"></label>
<p class="encounter-note" id="connectionHelp">A posição é medida em tiles a partir do canto superior esquerdo da borda selecionada.</p>
</div>
<div class="modal-actions"><button data-close="connectionsModal">Cancelar</button><button id="saveConnections" class="primary">Salvar conexões</button></div>
</div></div>
<div class="modal-backdrop" id="resizeModal"><div class="modal-card">
<h2>Aumentar mapa</h2><p>O conteúdo atual será preservado no canto superior esquerdo. O espaço novo será preenchido com o terreno escolhido.</p>
<div class="modal-grid">
<label>Largura (tiles)<input id="resizeWidth" type="number" min="10" max="120"></label>
<label>Altura (tiles)<input id="resizeHeight" type="number" min="10" max="120"></label>
<label>Preenchimento<select id="resizeFill"><option value="plain">Chão</option><option value="grass">Grama</option><option value="tree">Árvore</option><option value="water">Água</option><option value="sand">Areia</option><option value="earth">Terra</option><option value="rock">Rocha</option></select></label>
</div>
<div class="modal-actions"><button data-close="resizeModal">Cancelar</button><button id="confirmResize" class="primary">Aumentar mapa</button></div>
</div></div>
<div class="modal-backdrop" id="newMapModal"><div class="modal-card">
<h2>Criar novo mapa</h2><p>O novo mapa será inserido entre o mapa selecionado e uma rota que já tenha conexão com ele. A geração automática preserva uma passagem entre as duas saídas.</p>
<div class="modal-grid">
<label>Nome do mapa<input id="newMapName" maxlength="80" value="Nova área"></label>
<label>Conectar com<select id="newMapNeighbor"></select></label>
<label>Largura (tiles)<input id="newMapWidth" type="number" min="10" max="120" value="32"></label>
<label>Altura (tiles)<input id="newMapHeight" type="number" min="10" max="120" value="24"></label>
<label>Estilo do terreno<select id="newMapTheme"><option value="forest">Floresta</option><option value="meadow">Pradaria</option><option value="coast">Costa / praia</option><option value="city">Urbano</option><option value="cave">Caverna</option><option value="volcano">Vulcânico</option><option value="plain">Planície</option></select></label>
<label>Criação<select id="newMapMode"><option value="generated">Gerar terreno automaticamente</option><option value="empty">Mapa básico editável</option></select></label>
<label class="wide-check"><input id="newMapEncounters" type="checkbox" checked> Ativar Pokémon selvagens neste mapa</label>
<label>Área onde aparecem<select id="newMapHabitat"><option value="grass">Grama alta</option><option value="sand">Areia / praia</option><option value="mineral">Pedras / cavernas</option><option value="earth">Terra / vulcão</option><option value="gravel">Cascalho</option></select></label>
<label>Grupo de Pokémon<select id="newMapEncounterSet"><option value="forest">Floresta / pradaria</option><option value="coast">Praia / costa</option><option value="cave">Caverna / rochas</option><option value="volcano">Vulcânico</option><option value="mixed">Variado</option></select></label>
<label>Nível mínimo<input id="newMapMinLevel" type="number" min="1" max="100" value="2"></label>
<label>Nível máximo<input id="newMapMaxLevel" type="number" min="1" max="100" value="5"></label>
<p class="encounter-note">No modo livre, os Pokémon aparecem andando pelo habitat. No modo clássico, os encontros acontecem ao caminhar sobre o terreno configurado.</p>
</div>
<div class="modal-actions"><button data-close="newMapModal">Cancelar</button><button id="confirmNewMap" class="primary">Criar e inserir na rota</button></div>
</div></div>
<div class="modal-backdrop" id="cropModal"><div class="modal-card">
<h2>Recortar asset do atlas</h2><p>Arraste sobre a imagem para selecionar uma construção, árvore, objeto ou tile. O recorte será salvo como asset individual na ROM de origem.</p>
<div class="modal-grid"><label>Nome do asset<input id="cropName" maxlength="48" value="Casa FireRed"></label>
<label>Categoria<select id="cropCategory"><option>Construções</option><option>Objetos e decoração</option><option>Personagens de cenário</option><option>Tilesets e terrenos</option><option>Pokémon</option></select></label>
<label class="wide-check"><input id="cropSnap" type="checkbox" checked> Ajustar seleção à grade de pixels</label>
<label>Tamanho da célula<select id="cropGridSize"><option value="8">8 × 8 px</option><option value="16" selected>16 × 16 px</option><option value="32">32 × 32 px</option><option value="1">Livre · 1 px</option></select></label></div>
<canvas id="cropCanvas"></canvas><div id="cropInfo" class="panel-sub">Selecione uma região do atlas.</div>
<div class="modal-actions"><button data-close="cropModal">Cancelar</button><button id="saveCrop" class="primary">Salvar recorte na biblioteca</button></div>
</div></div>
<script>__GAME_SCRIPTS__</script>
<script>
(()=>{
'use strict';
const $=id=>document.getElementById(id),clone=o=>JSON.parse(JSON.stringify(o));
const TOKEN='__TOKEN__',INTERIOR_PRESET_DATA=__INTERIOR_PRESETS__,INTERIOR_PRESETS=INTERIOR_PRESET_DATA.presets||{},INTERIOR_FRAGMENTS=INTERIOR_PRESET_DATA.fragments||{},terrainNames={plain:'Chão',grass:'Grama',tree:'Árvore',rock:'Rocha',water:'Água',path:'Caminho',paving:'Calçamento',fence:'Cerca',sand:'Areia',bridge:'Ponte',earth:'Terra',gravel:'Cascalho',mineral:'Minério',shorepath:'Caminho costeiro',house:'Piso de construção'};
const terrainColors={plain:'#91bb70',grass:'#4e914c',tree:'#28573d',rock:'#8b887e',water:'#3c91b5',path:'#d7b77f',paving:'#b6b5a7',fence:'#9b754b',sand:'#e9d18d',bridge:'#a77b50',earth:'#a28d72',gravel:'#c4ad8c',mineral:'#817b72',shorepath:'#cbb38b',house:'#a95f50'};
const canvas=$('world'),ctx=canvas.getContext('2d'),mapList=$('mapList'),bank=$('assetBank'),status=$('status');
let states=[],mapIndex=0,activeTab='terrain',tool='select',pending=null,selected=null,drag=null,showGrid=false,showLabels=false,zoom=.65,undoStack=[],redoStack=[],painting=false,assetCatalog=[],assetImages={},assetData={},assetActorMap={},expandedMapGroups=new Set([0]),activeInterior=null,interiorState=null,interiorTool='walk',interiorPainting=false,pendingInteriorAsset=null,interiorPaintLastKey="",interiorSpriteImages={},interiorDrag=null,interiorSelectedIndex=-1,interiorUndoStack=[],interiorRedoStack=[];
function say(m,k=''){status.textContent=m;status.className=k}
function copyState(){return clone(states[mapIndex])}
function checkpoint(){undoStack.push(copyState());if(undoStack.length>60)undoStack.shift();redoStack=[];updateHistoryButtons()}
function updateHistoryButtons(){const u=activeInterior?interiorUndoStack.length:undoStack.length,r=activeInterior?interiorRedoStack.length:redoStack.length;$('undo').disabled=!u;$('redo').disabled=!r}
function stateFromRuntime(i){
 const o=(globalThis.LACOS_CAMPAIGN_MAP_OVERRIDES||{})[String(i)]||{};
 const baseline=(typeof MapBuilder42!=='undefined'&&MapBuilder42.original?.[i]?.buildings)||[];
 const buildings=Chapter20.buildings.filter(b=>b.map===i).map(b=>{
  const box=(b.box||[b.x,b.y,4,4]).slice(),base=baseline.find(x=>x.id===b.id);
  let x=b.x,y=b.y;
  // Repair saves made by 2.8.1/2.8.0: they replaced the doorway trigger with the box origin.
  // Reapply the original doorway offset to the current visual footprint, preserving moved houses.
  if(base&&Array.isArray(base.box)&&Number.isInteger(base.x)&&Number.isInteger(base.y)&&x===box[0]&&y===box[1]){
   x=box[0]+(base.x-base.box[0]);y=box[1]+(base.y-base.box[1]);
  }
  return {...b,x,y,box};
 });
 return {terrain:Chapter20.layout(i).map(r=>r.slice()),people:(Chapter20.people[i]||[]).map(p=>({...p})),buildings,customTiles:(o.customTiles||[]).map(t=>({...t}))}
}
function mapNames(){return Chapter20.names.slice()}
function campaignOrder(){const saved=globalThis.LacosWorldCreatorRoute45?.order,total=Chapter20.names.length;if(Array.isArray(saved)&&saved.length===total&&new Set(saved).size===total&&saved.every(n=>Number.isInteger(n)&&n>=0&&n<total))return saved.slice();const out=[],seen=new Set();let cur=0,prev=-1;while(Number.isInteger(cur)&&cur>=0&&cur<total&&!seen.has(cur)&&out.length<total){out.push(cur);seen.add(cur);const next=(Geography24.portals(cur)||[]).filter(p=>Number.isInteger(p.map)&&p.map>=0&&p.map<total&&p.map!==prev&&!seen.has(p.map));if(next.length!==1)break;prev=cur;cur=next[0].map}for(let i=0;i<total;i++)if(!seen.has(i))out.push(i);return out}
function interiorDefinitionsForMap(id){const buildings=Chapter20.buildings.filter(b=>b.map===id),out=[];for(const b of buildings){const push=(roomId,label,source,kind='native')=>out.push({buildingId:b.id,buildingName:b.name,roomId,label,source,kind});if(b.id==='home'){push('home','Sala / térreo','Casa Aurora — térreo','story');push('bedroom','Quarto','Casa Aurora — quarto','story');continue}if(b.id==='rivalHome'){push('rivalHome','Interior da casa','Casa do rival','story');continue}if(b.id==='lab'){push('lab','Laboratório','Laboratório Carvalho','story');continue}if(b.id==='shop'||b.art==='shop'){push(b.id,'Loja Pokémon','Loja Pokémon');continue}if(b.id==='center'||b.art==='heal'){push(b.id,'Centro Pokémon','Centro Pokémon');continue}if(b.id==='training'){push(b.id,'Central de Treinamento','Central de Treinamento','training');continue}if(b.id==='gym'||b.art==='gym'){push(b.id,'Ginásio','Ginásio');continue}push(b.id,'Interior · '+b.name,null,'custom');}
 return out}
function interiorAssetMode212(o){if(!o||typeof o!=='object')return 'none';const explicit=String(o.collision_mode||'').toLowerCase();if(['none','anchor','bottom','full','custom'].includes(explicit))return explicit;const name=String(o.asset_name||o.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),type=String(o.type||'').toLowerCase(),category=String(o.asset_category||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();if(type==='background')return 'none';if(/(^|[^a-z])(wall|parede|fence|barrier|muro)([^a-z]|$)/.test(name))return 'full';if(type==='tile'||category==='tilesets e terrenos'||/(^|[^a-z])(floor|piso|ground|wood_floor|rug|carpet|tapete|carpete|mat|doormat|chao)([^a-z]|$)/.test(name))return 'none';if(o.actor!=null)return 'anchor';if(/(^|[^a-z])(bed|cama|desk|mesa|table|computer|computador|bookshelf|estante|wardrobe|armario|sofa|couch|counter|balcao|cabinet|fridge|refrigerador|chair|cadeira|dresser|bancada)([^a-z]|$)/.test(name)||['bed','table','counter','chair','bookshelf','computer','sofa','stairs'].includes(type))return 'bottom';if(['tv','balls','mother','professor','rival','neighbor','stairs'].includes(type))return 'anchor';return 'none'}
function interiorAssetCells212(o,w,h){if(!o||!Number.isInteger(o.x)||!Number.isInteger(o.y))return [];const iw=Math.max(1,Math.min(512,Number(o.w_px)||32)),ih=Math.max(1,Math.min(512,Number(o.h_px)||32)),x0=o.x*32+(32-iw)/2,y0=o.y*32+32-ih+(Number(o.offset_y)||0),eps=1e-7,minX=Math.ceil((x0-16)/32-eps),maxX=Math.ceil((x0+iw-16)/32-eps)-1,minY=Math.ceil((y0-16)/32-eps),maxY=Math.ceil((y0+ih-16)/32-eps)-1,out=[];for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++)if(x>=0&&y>=0&&x<w&&y<h)out.push([x,y]);if(!out.length&&o.x>=0&&o.y>=0&&o.x<w&&o.y<h)out.push([o.x,o.y]);return out}
function repairInteriorCollision45(baseCollision,state){if(!state||!Array.isArray(state.collision))return 0;const w=state.w,h=state.h,old=state.collision.slice(),base=Array.isArray(baseCollision)&&baseCollision.length===w*h?baseCollision.slice():old.slice(),objects=Array.isArray(state.objects)?state.objects:[],manualBlocks=new Set(Array.isArray(state.manualBlocks)?state.manualBlocks:[]),manualWalks=new Set(Array.isArray(state.manualWalks)?state.manualWalks:[]),plans=[],footprintSet=new Set();for(const o of objects){if(!o||o.type==='background')continue;const mode=interiorAssetMode212(o),footprint=interiorAssetCells212(o,w,h),bottom=footprint.reduce((m,p)=>Math.max(m,p[1]),-1);for(const p of footprint)footprintSet.add(p[1]*w+p[0]);let solid=[];if(mode==='full')solid=footprint;else if(mode==='anchor')solid=footprint.some(p=>p[0]===o.x&&p[1]===o.y)?[[o.x,o.y]]:footprint.slice(-1);else if(mode==='bottom')solid=footprint.filter(p=>p[1]===bottom);else if(mode==='custom'&&Array.isArray(o.collision_cells))solid=o.collision_cells.filter(p=>Array.isArray(p)&&p.length===2&&Number.isInteger(p[0])&&Number.isInteger(p[1])).map(p=>[o.x+p[0],o.y+p[1]]).filter(p=>p[0]>=0&&p[1]>=0&&p[0]<w&&p[1]<h);plans.push({o,mode,footprint,solid})}if(Number(state.collisionSchema||0)<312){for(let i=0;i<old.length;i++)if(base[i]===1&&old[i]===0&&!manualBlocks.has(i)&&!footprintSet.has(i))manualWalks.add(i);if(Number(state.collisionSchema||0)<299){const wallCells=new Set(plans.filter(p=>p.mode==='full').flatMap(p=>p.solid.map(([x,y])=>y*w+x)));for(const i of [...manualBlocks])if(base[i]===0&&!wallCells.has(i))manualBlocks.delete(i)}}if(Number(state.collisionSchema||0)<314){for(const p of plans)if(p.mode==='none')for(const [x,y] of p.footprint)manualBlocks.delete(y*w+x)}const next=base.slice();for(const p of plans)if(p.mode==='none')for(const [x,y] of p.footprint){const i=y*w+x;if(!manualBlocks.has(i))next[i]=0}for(const p of plans){if(p.mode==='none')continue;for(const [x,y] of p.footprint){const i=y*w+x;if(!manualBlocks.has(i))next[i]=0}for(const [x,y] of p.solid){const i=y*w+x;if(!manualWalks.has(i)&&!manualBlocks.has(i))next[i]=1}}for(const i of manualWalks)if(Number.isInteger(i)&&i>=0&&i<next.length&&!manualBlocks.has(i))next[i]=0;for(const i of manualBlocks)if(Number.isInteger(i)&&i>=0&&i<next.length)next[i]=1;const markers=[state.start,state.stairs,state.service,state.npc,...(state.exit||[]),...(state.objects||[]).map(o=>o?.interaction_point)].filter(Array.isArray);for(const p of markers){const i=p[1]*w+p[0];if(i>=0&&i<next.length&&!manualBlocks.has(i)){next[i]=0;manualWalks.add(i)}}let repaired=0;for(let i=0;i<next.length;i++)if(next[i]!==old[i])repaired++;state.collision=next;state.manualBlocks=[...manualBlocks].sort((a,b)=>a-b);state.manualWalks=[...manualWalks].filter(i=>Number.isInteger(i)&&i>=0&&i<next.length).sort((a,b)=>a-b);state.collisionSchema=314;return repaired;}
function defaultInteriorState(mapId,def){const source=RomArt14.rooms?.[def.source]||null;let w=source?.w||12,h=source?.h||7,collision=source?.collision?.slice()||Array(w*h).fill(1),image=source?.image||null;
 if(def.kind==='training'){w=16;h=9;collision=Array.from({length:w*h},(_,i)=>{const x=i%w,y=Math.floor(i/w);return x===0||x===15||y<4||y===8||y===6&&(x===1||x===14)||y===7&&(x<=3||x>=12)?1:0});}
 if(!source&&def.kind!=='training'){w=12;h=7;collision=Array(w*h).fill(1);for(let y=2;y<=5;y++)for(let x=1;x<=10;x++)collision[y*w+x]=0;}
 let start=[5,5],exit=[[5,h-1]],exitY=null,stairs=null,npc=null,service=null,objects=[];
 if(def.roomId==='bedroom'){start=[3,3];exit=[];stairs=[9,2];objects=[{x:2,y:2,type:'bed'},{x:9,y:2,type:'stairs'}]}
 else if(def.roomId==='home'){start=source?[4,7]:[9,3];exit=source?[[4,8],[5,8]]:[[5,6]];stairs=source?[10,2]:[9,2];objects=[{x:3,y:2,type:'tv'},{x:7,y:3,type:'mother',actor:88},{x:9,y:2,type:'stairs'}]}
 else if(def.roomId==='lab'){start=source?[6,11]:[5,5];exit=source?[[5,12],[6,12],[7,12]]:[[5,6]];objects=[{x:5,y:2,type:'professor',actor:71},{x:8,y:3,type:'rival',actor:72},{x:3,y:2,type:'balls'}]}
 else if(def.roomId==='rivalHome'){start=source?[4,7]:[5,5];exit=source?[[3,8],[4,8],[5,8]]:[[5,6]];objects=[{x:6,y:3,type:'neighbor',actor:25}]}
 else if(def.roomId==='shop'||def.source==='Loja Pokémon'){start=[4,6];exit=[[3,7],[4,7],[5,7]];exitY=7;npc=[2,3,68];service=[4,3]}
 else if(def.roomId==='center'||def.source==='Centro Pokémon'){start=[7,7];exit=[[6,8],[7,8],[8,8]];exitY=8;npc=[7,2,64];service=[7,4]}
 else if(def.roomId==='gym'||def.source==='Ginásio'){start=[6,13];exit=[[5,14],[6,14],[7,14]];exitY=14;npc=[6,5,80];service=[6,6]}
 else if(def.roomId==='training'){start=[8,7];exit=[[7,8],[8,8],[9,8]];exitY=8;npc=[8,2,56];service=[8,4]}
 else {start=[5,5];exit=[[5,h-1]];}
 if(source&&Array.isArray(collision)&&collision.length===w*h){const nearest=(target,used=[])=>{const cells=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(collision[y*w+x]===0&&!used.some(p=>p[0]===x&&p[1]===y))cells.push([x,y]);cells.sort((a,b)=>(Math.abs(a[0]-target[0])+Math.abs(a[1]-target[1]))-(Math.abs(b[0]-target[0])+Math.abs(b[1]-target[1])));return cells[0]||target};if(collision[start[1]*w+start[0]]!==0)start=nearest(start);if(npc&&collision[npc[1]*w+npc[0]]!==0){const p=nearest(npc,[start]);npc=[p[0],p[1],npc[2]]}if(service&&collision[service[1]*w+service[0]]!==0){service=nearest(service,[start,npc].filter(Boolean))}}
 const baseCollision=collision.slice(),key=mapId+':'+def.roomId,saved=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[key]||{};
 const state={mapId,roomId:def.roomId,label:def.label,source:def.source,kind:def.kind,w,h,collision,baseCollision:baseCollision.slice(),start,exit,exitY,stairs,npc,service,objects,image,manualBlocks:[],manualWalks:[],collisionSchema:0};
 for(const k of ['w','h','collision','start','exit','exitY','stairs','npc','service','objects','manualBlocks','manualWalks','collisionSchema'])if(saved[k]!==undefined)state[k]=clone(saved[k]);
 state.w=Number(state.w)||w;state.h=Number(state.h)||h;
 if(!Array.isArray(state.collision)||state.collision.length!==state.w*state.h)state.collision=baseCollision.length===state.w*state.h?baseCollision.slice():Array.from({length:state.w*state.h},(_,i)=>{const x=i%state.w,y=Math.floor(i/state.w);return x===0||y===0||x===state.w-1||y===state.h-1?1:0});
 state.repairedWalkableCells=repairInteriorCollision45(baseCollision,state);
 return state;
}
function drawInterior(){
 if(!interiorState)return;const q=interiorState,w=q.w,h=q.h;canvas.width=w*32;canvas.height=h*32;ctx.imageSmoothingEnabled=false;
 if(q.image)ctx.drawImage(q.image,0,0,canvas.width,canvas.height);else{ctx.fillStyle='#bca77f';ctx.fillRect(0,0,canvas.width,canvas.height);for(let y=0;y<h;y++)for(let x=0;x<w;x++){ctx.fillStyle=((x+y)%2)?'#cbb98f':'#d7c69b';ctx.fillRect(x*32,y*32,32,32)}}
 const bg=(q.objects||[]).find(o=>o.type==='background');if(bg){const im=bg.asset_id&&assetImages[bg.asset_id]||bg.sprite_ref&&interiorSpriteImages[bg.sprite_ref];if(im){ctx.imageSmoothingEnabled=false;ctx.drawImage(im,0,0,canvas.width,canvas.height)}else if(bg.sprite_ref)loadInteriorSprite(bg.sprite_ref)}
 for(let i=0;i<q.collision.length;i++)if(q.collision[i]){const x=i%w,y=Math.floor(i/w);ctx.fillStyle='#a33d3d55';ctx.fillRect(x*32,y*32,32,32)}
 if(showGrid){ctx.strokeStyle='#13201d66';ctx.lineWidth=1;for(let x=0;x<=w;x++){ctx.beginPath();ctx.moveTo(x*32+.5,0);ctx.lineTo(x*32+.5,h*32);ctx.stroke()}for(let y=0;y<=h;y++){ctx.beginPath();ctx.moveTo(0,y*32+.5);ctx.lineTo(w*32,y*32+.5);ctx.stroke()}}
 const marker=(p,color,label)=>{if(!p)return;ctx.fillStyle=color;ctx.beginPath();ctx.arc(p[0]*32+16,p[1]*32+16,7,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff';ctx.font='bold 9px Segoe UI';ctx.textAlign='center';ctx.fillText(label,p[0]*32+16,p[1]*32+4)};
 marker(q.start,'#f4cd73','E');(q.exit||[]).forEach(p=>marker(p,'#75c9e9','S'));marker(q.stairs,'#c6a6ec','↑');marker(q.service,'#f3a86b','B');
 if(q.npc){if(!RomArt14.actor(ctx,q.npc[2],q.npc[0]*32+16,q.npc[1]*32+30,'down',false,2)){marker(q.npc,'#e0a0dc','N')}}
 (q.objects||[]).forEach(o=>{if(o.type==='background')return;if(o.actor!=null){RomArt14.actor(ctx,o.actor,o.x*32+16,o.y*32+30,'down',false,2);ctx.strokeStyle='#e4b6ee';ctx.strokeRect(o.x*32+3,o.y*32+3,26,26);return}const im=o.asset_id&&assetImages[o.asset_id]||o.sprite_ref&&interiorSpriteImages[o.sprite_ref];if(o.sprite_ref&&!im)loadInteriorSprite(o.sprite_ref);if(im){const iw=Number(o.w_px)||32,ih=Number(o.h_px)||32;ctx.imageSmoothingEnabled=false;ctx.drawImage(im,o.x*32+(32-iw)/2,o.y*32+32-ih+(Number(o.offset_y)||0),iw,ih)}else{const rr=interiorObjectRect218(o);ctx.save();ctx.translate(rr.left,rr.top);ctx.scale(rr.width/32,rr.height/32);const X=0,Y=0;ctx.fillStyle='#725b43';ctx.strokeStyle='#332c24';ctx.lineWidth=2;if(o.type==='plant'){ctx.fillStyle='#386d48';ctx.beginPath();ctx.arc(X+16,Y+13,10,0,Math.PI*2);ctx.fill();ctx.fillStyle='#8a6847';ctx.fillRect(X+13,Y+20,6,9)}else if(o.type==='table'||o.type==='counter'){ctx.fillRect(X+3,Y+9,26,15);ctx.fillStyle='#c79b62';ctx.fillRect(X+2,Y+6,28,7)}else if(o.type==='chair'){ctx.fillRect(X+8,Y+7,16,5);ctx.fillRect(X+8,Y+12,5,15);ctx.fillRect(X+21,Y+12,5,15)}else if(o.type==='bookshelf'){ctx.fillRect(X+3,Y+3,26,26);ctx.fillStyle='#d7ae73';for(let n=0;n<3;n++)ctx.fillRect(X+6+n*7,Y+6,4,19)}else if(o.type==='computer'){ctx.fillRect(X+4,Y+4,24,17);ctx.fillStyle='#8dc2c5';ctx.fillRect(X+7,Y+7,18,11);ctx.fillStyle='#76583e';ctx.fillRect(X+13,Y+21,7,7)}else if(o.type==='sofa'){ctx.fillRect(X+2,Y+9,28,15);ctx.fillRect(X+4,Y+5,24,8);ctx.fillStyle='#c87970';ctx.fillRect(X+7,Y+9,18,12)}else if(o.type==='lamp'){ctx.fillRect(X+14,Y+15,4,13);ctx.fillStyle='#e9d18d';ctx.beginPath();ctx.arc(X+16,Y+10,8,Math.PI,0);ctx.fill()}else if(o.type==='pot'){ctx.fillRect(X+8,Y+17,16,11);ctx.fillStyle='#386d48';ctx.fillRect(X+14,Y+5,4,14);ctx.fillRect(X+8,Y+9,8,4)}else{ctx.fillRect(X+5,Y+5,22,22);ctx.fillStyle='#fff0cc';ctx.font='9px Segoe UI';ctx.textAlign='center';ctx.fillText(o.type.slice(0,8),X+16,Y+19)}ctx.restore()}});
 for(const o of q.objects||[]){const p=o?.interaction_point;if(!Array.isArray(p))continue;const ox=o.x*32+16,oy=o.y*32+16,ax=p[0]*32+16,ay=p[1]*32+16;ctx.save();ctx.strokeStyle='#45d6b1';ctx.lineWidth=2;ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(ox,oy);ctx.lineTo(ax,ay);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#176f5b';ctx.strokeStyle='#a7ffe4';ctx.lineWidth=2;ctx.beginPath();ctx.arc(ax,ay,9,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#ffffff';ctx.font='bold 10px Segoe UI';ctx.textAlign='center';ctx.fillText('A',ax,ay+3);ctx.restore()}
 if(Number.isInteger(interiorSelectedIndex)&&interiorSelectedIndex>=0&&q.objects?.[interiorSelectedIndex]){const o=q.objects[interiorSelectedIndex],r=interiorObjectRect218(o);ctx.save();ctx.strokeStyle='#ffe28c';ctx.lineWidth=2;ctx.setLineDash([5,3]);ctx.strokeRect(r.left+1,r.top+1,Math.max(2,r.width-2),Math.max(2,r.height-2));ctx.setLineDash([]);if(interiorObjectResizable218(o)){const radius=Math.max(4,5/Math.max(.35,zoom));for(const h of interiorResizeHandlePoints218(r)){ctx.fillStyle='#f4cd73';ctx.strokeStyle='#273b3d';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(h.x,h.y,radius,0,Math.PI*2);ctx.fill();ctx.stroke()}}ctx.restore()}canvas.style.width=Math.round(canvas.width*zoom)+'px';canvas.style.height=Math.round(canvas.height*zoom)+'px';canvas.style.cursor=interiorTool==='npc'?(interiorDrag?'grabbing':'grab'):'crosshair';$('mapTitle').textContent='Interior · '+q.label+' · '+w+' × '+h+' tiles';$('toolHint').textContent='Modo interior: '+({block:'bloquear piso',walk:'liberar piso',start:'mover entrada',exit:'marcar saída',stairs:'mover escada',service:'mover atendimento',action:'marcar onde o personagem fica para interagir',npc:'mover e redimensionar objetos',asset:'inserir ou pintar asset'}[interiorTool]||'editar')}
function loadInteriorSprite(ref){if(!ref||interiorSpriteImages[ref])return;const im=new Image();im.onload=()=>{interiorSpriteImages[ref]=im;if(activeInterior)drawInterior()};im.onerror=()=>{};im.src='/game/'+ref+'?v=290';}
function refreshInteriorCollisionControl(){const control=$('interiorCollisionMode'),sel=$('interiorObjectSelect'),i=Number(sel?.value),o=interiorState?.objects?.[i];if(!control)return;control.disabled=!o||o.type==='background';control.value=o?.collision_mode||'auto'}
function interiorObjectText218(o){return String(o?.name||o?.asset_name||o?.type||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function inferInteriorInteraction218(o){const label=interiorObjectText218(o);if(o?.type==='tv'||/\b(tv|televisao|televisor|monitor)\b/.test(label))return'tv_news';if(o?.type==='mother'||/\b(mae|mother)\b/.test(label))return'mother';return null}
function refreshInteriorInteractionControl(){const control=$('interiorInteractionType'),sel=$('interiorObjectSelect'),o=interiorState?.objects?.[Number(sel?.value)];if(!control)return;control.disabled=!o||['background','tile'].includes(o.type);control.value=o?.interaction_type||inferInteriorInteraction218(o)||'auto'}
function refreshInteriorObjectSelect(){const sel=$('interiorObjectSelect'),previous=sel.value;sel.innerHTML='';(interiorState?.objects||[]).forEach((o,i)=>{const opt=document.createElement('option');opt.value=String(i);const kind=o.type==='tile'?'Piso/parede':o.type==='background'?'Fundo':o.type==='asset'?'Asset':(o.type||'Objeto');const event=o.interaction_type==='tv_news'?' · Jornal da TV':o.interaction_type==='mother'?' · Falar com a mãe':o.interaction_type==='dialogue'?' · Diálogo':'';opt.textContent=(o.name||kind)+' · '+kind+(o.actor!=null?' · NPC':'')+(Array.isArray(o.interaction_point)?' · Ação E':'')+event;sel.append(opt)});if(interiorState?.npc){const opt=document.createElement('option');opt.value='native';opt.textContent='Atendente / NPC';sel.append(opt)}if(interiorSelectedIndex>=0&&interiorState?.objects?.[interiorSelectedIndex])sel.value=String(interiorSelectedIndex);else if(previous==='native'&&interiorState?.npc){sel.value='native';interiorSelectedIndex=-1}else if(sel.options.length){sel.selectedIndex=0;interiorSelectedIndex=sel.value==='native'?-1:Number(sel.value)}else if(interiorState?.npc){sel.value='native';interiorSelectedIndex=-1}else interiorSelectedIndex=-1;$('deleteInteriorObject').disabled=!sel.value;$('clearInteriorAction').disabled=!interiorState?.objects?.[Number(sel.value)]?.interaction_point;refreshInteriorCollisionControl();refreshInteriorInteractionControl();}
function cloneInteriorState218(q){const out=clone(q);if(q?.image)out.image=q.image;return out}
function recordInteriorUndo218(before){if(!before)return;interiorUndoStack.push(before);if(interiorUndoStack.length>60)interiorUndoStack.shift();interiorRedoStack=[];updateHistoryButtons()}
function interiorCanvasPoint218(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height}}
function interiorObjectRect218(o){const w=Math.max(1,Math.min(512,Number(o?.w_px)||32)),h=Math.max(1,Math.min(512,Number(o?.h_px)||32));return{left:(Number(o?.x)||0)*32+(32-w)/2,top:(Number(o?.y)||0)*32+32-h+(Number(o?.offset_y)||0),width:w,height:h}}
function interiorObjectResizable218(o){return !!o&&o.type!=='background'&&o.type!=='tile'&&o.actor==null}
function interiorResizeHandlePoints218(r){return[{corner:'nw',x:r.left,y:r.top},{corner:'ne',x:r.left+r.width,y:r.top},{corner:'sw',x:r.left,y:r.top+r.height},{corner:'se',x:r.left+r.width,y:r.top+r.height}]}
function interiorResizeHandleHit218(px,py){const i=interiorSelectedIndex,o=interiorState?.objects?.[i];if(!interiorObjectResizable218(o))return null;const r=interiorObjectRect218(o),radius=Math.max(7,11/Math.max(.35,zoom));for(const h of interiorResizeHandlePoints218(r).reverse())if(Math.hypot(px-h.x,py-h.y)<=radius)return{index:i,corner:h.corner,rect:r};return null}
function interiorResizeScale218(o,d,p){const distance=Math.hypot(p.x-d.anchorX,p.y-d.anchorY),scale=Math.max(.125,Math.min(16,d.startDistance?distance/d.startDistance:1)),w=Math.max(8,Math.min(512,Math.round(d.startW*scale))),h=Math.max(8,Math.min(512,Math.round(d.startH*scale))),oy=Math.round(d.anchorY-(Number(o.y)||0)*32-32+h/2);if(w!==o.w_px||h!==o.h_px||oy!==(Number(o.offset_y)||0)){o.w_px=w;o.h_px=h;o.offset_y=oy;return true}return false}
function interiorObjectHit218(px,py){const q=interiorState;if(!q)return null;for(let i=(q.objects||[]).length-1;i>=0;i--){const o=q.objects[i];if(!o||o.type==='background')continue;const r=interiorObjectRect218(o);if(px>=r.left&&px<r.left+r.width&&py>=r.top&&py<r.top+r.height)return{kind:'object',index:i,rect:r}}if(q.npc){const r={left:q.npc[0]*32,top:q.npc[1]*32,width:32,height:32};if(px>=r.left&&px<r.left+r.width&&py>=r.top&&py<r.top+r.height)return{kind:'npc',rect:r}}return null}
function interiorDragAnchor218(o,left,top,q){const iw=Math.max(1,Math.min(512,Number(o?.w_px)||32)),ih=Math.max(1,Math.min(512,Number(o?.h_px)||32)),oy=Number(o?.offset_y)||0;let minX=Math.ceil((-(32-iw)/2)/32),maxX=Math.floor((q.w*32-iw-(32-iw)/2)/32),minY=Math.ceil((ih-32-oy)/32),maxY=Math.floor((q.h*32-32-oy)/32);if(minX>maxX||minY>maxY)return{x:Number(o.x)||0,y:Number(o.y)||0};return{x:Math.max(minX,Math.min(maxX,Math.round((left-(32-iw)/2)/32))),y:Math.max(minY,Math.min(maxY,Math.round((top-32+ih-oy)/32)))}}

function addInteriorObject(){if(!interiorState)return;const q=interiorState,type=$('interiorNewObjectType').value,occupied=new Set((q.objects||[]).map(o=>o.x+','+o.y));const candidates=[];for(let y=0;y<q.h;y++)for(let x=0;x<q.w;x++)if(q.collision[y*q.w+x]===0&&!occupied.has(x+','+y)&&!(q.start?.[0]===x&&q.start?.[1]===y)&&!(q.stairs?.[0]===x&&q.stairs?.[1]===y)&&!(q.service?.[0]===x&&q.service?.[1]===y)&&!(q.npc?.[0]===x&&q.npc?.[1]===y)&&!(q.exit||[]).some(p=>p[0]===x&&p[1]===y))candidates.push([x,y]);if(!candidates.length){say('Não há célula livre para adicionar o objeto.','bad');return}candidates.sort((a,b)=>Math.abs(a[0]-q.w/2)+Math.abs(a[1]-q.h/2)-(Math.abs(b[0]-q.w/2)+Math.abs(b[1]-q.h/2)));const [x,y]=candidates[0];q.objects=q.objects||[];const obj={x,y,type,name:({plant:'Planta',table:'Mesa',chair:'Cadeira',bookshelf:'Estante',counter:'Balcão',computer:'Computador',sofa:'Sofá',lamp:'Luminária',pot:'Vaso',balls:'Pokébolas'})[type]||'Objeto'};q.objects.push(obj);repairInteriorCollision45(q.baseCollision,q);refreshInteriorObjectSelect();$('interiorObjectSelect').value=String(q.objects.length-1);interiorSelectedIndex=q.objects.length-1;refreshInteriorCollisionControl();drawInterior();say('Objeto adicionado. Selecione Mover NPC / objeto para reposicioná-lo.','good')}
function clearInteriorAction(){if(!interiorState)return;const sel=$('interiorObjectSelect').value,o=interiorState.objects?.[Number(sel)];if(!o||!Array.isArray(o.interaction_point))return;const before=cloneInteriorState218(interiorState);delete o.interaction_point;if(!['tv','mother','professor','rival','balls','neighbor','npc'].includes(String(o.type||'').toLowerCase()))delete o.interactable;repairInteriorCollision45(o.baseCollision||interiorState.baseCollision,interiorState);recordInteriorUndo218(before);refreshInteriorObjectSelect();if(Number.isInteger(interiorSelectedIndex))$('interiorObjectSelect').value=String(interiorSelectedIndex);drawInterior();say('Ponto de ação removido. A interação padrão do objeto foi preservada quando aplicável.','good')}
function deleteInteriorObject(){if(!interiorState)return;const q=interiorState,sel=$('interiorObjectSelect').value;if(sel==='native'&&q.npc){q.npc=null;repairInteriorCollision45(q.baseCollision,q);refreshInteriorObjectSelect();drawInterior();say('NPC removido deste interior.');return}const i=Number(sel);if(!Number.isInteger(i)||!q.objects?.[i])return;const removed=q.objects[i],name=removed.name||removed.type;if(removed.type==='stairs')q.stairs=null;q.objects.splice(i,1);interiorSelectedIndex=Math.min(i,q.objects.length-1);repairInteriorCollision45(q.baseCollision,q);refreshInteriorObjectSelect();drawInterior();say(name+' removido do interior. A colisão foi recalculada em toda a área ocupada. Salve o interior no Pokémon Laços.')}
function selectInterior(mapId,def){mapIndex=mapId;expandedMapGroups.add(mapId);activeInterior={...def};interiorState=defaultInteriorState(mapId,def);interiorDrag=null;interiorSelectedIndex=-1;interiorUndoStack=[];interiorRedoStack=[];updateHistoryButtons();activeTab='interiors';if(def.kind==='training'){const im=new Image();im.onload=()=>{if(activeInterior?.roomId===def.roomId){interiorState.image=im;drawInterior()}};im.onerror=()=>{};im.src='/game/assets/training/central.png'}selected=null;pending=null;tool='select';$('selectTool').classList.add('active');$('interiorEditorTools').classList.add('visible');$('selectionTools').style.display='none';$('interiorEditorTitle').textContent=def.buildingName+' · '+def.label;setInteriorTool('walk');refreshInteriorObjectSelect();drawMapList($('mapSearch').value);updateSelectionPanel();renderAssets('interiors');drawInterior();const repaired=interiorState.repairedWalkableCells||0;say('Interior carregado. '+(repaired?repaired+' células de piso foram liberadas automaticamente; salve para gravar a correção. ':'')+'Pisos e móveis ficam na aba Interiores.','good')}
function setInteriorTool(name){interiorTool=name;document.querySelectorAll('[data-interior-tool]').forEach(b=>b.classList.toggle('active',b.dataset.interiorTool===name));let autoSelected=false;if(name==='action'&&interiorState){const current=interiorState.objects?.[Number($('interiorObjectSelect').value)],currentType=String(current?.type||'').toLowerCase(),tvIndex=(interiorState.objects||[]).findIndex(o=>inferInteriorInteraction218(o)==='tv_news');if(tvIndex>=0&&(!current||['background','tile','stairs'].includes(currentType))){interiorSelectedIndex=tvIndex;refreshInteriorObjectSelect();$('interiorObjectSelect').value=String(tvIndex);refreshInteriorCollisionControl();refreshInteriorInteractionControl();autoSelected=true}}const hints={block:'Clique ou arraste para bloquear células do chão.',walk:'Clique ou arraste para liberar células do chão.',start:'Clique na célula onde o jogador deve aparecer.',exit:'Clique para definir a saída do cômodo.',stairs:'Clique no tile que deve acionar a troca de andar. O sprite da escada acompanha o marcador.',service:'Clique para mover o balcão/atendimento.',action:'Clique em uma célula livre ao lado da TV ou objeto. O Creator seleciona a TV automaticamente quando a identifica. No jogo, fique sobre A e pressione E.',npc:'Clique diretamente em um móvel, tapete ou NPC e arraste para reposicionar. Arraste as alças amarelas para redimensionar; Shift libera largura/altura separadas.',asset:'Móveis: clique uma vez para inserir. Pisos e paredes: clique e arraste para pintar.'};$('interiorToolHint').textContent=hints[name]||'';drawInterior();if(autoSelected)say('TV selecionada automaticamente. Clique no tile livre ao lado dela para marcar o ponto A.','good')}
function markInteriorManualBlock(q,idx,blocked){const cells=new Set(Array.isArray(q.manualBlocks)?q.manualBlocks:[]),walks=new Set(Array.isArray(q.manualWalks)?q.manualWalks:[]);if(blocked){cells.add(idx);walks.delete(idx)}else cells.delete(idx);q.manualBlocks=[...cells].sort((a,b)=>a-b);q.manualWalks=[...walks].sort((a,b)=>a-b)}function markInteriorManualWalk(q,idx){const walks=new Set(Array.isArray(q.manualWalks)?q.manualWalks:[]),blocks=new Set(Array.isArray(q.manualBlocks)?q.manualBlocks:[]);walks.add(idx);blocks.delete(idx);q.manualWalks=[...walks].sort((a,b)=>a-b);q.manualBlocks=[...blocks].sort((a,b)=>a-b)}
async function interiorEditAt(x,y){
 if(!interiorState||x<0||y<0||x>=interiorState.w||y>=interiorState.h)return;const q=interiorState,idx=y*q.w+x;
 if(interiorTool==='asset'){
  const asset=pendingInteriorAsset;if(!asset){say('Selecione primeiro um asset na aba Interiores.','bad');return}
  const tileAsset=(asset.category==='Tilesets e terrenos'||/^(?:floor|wall|parede|fence|barrier)[_-]/i.test(String(asset.name||asset.display_name||'')))&&asset.width>0&&asset.height>0&&asset.width<=64&&asset.height<=64;
  const paintKey=[q.mapId,q.roomId,asset.id,x,y].join(':');if(tileAsset&&interiorPainting&&interiorPaintLastKey===paintKey)return;if(tileAsset)interiorPaintLastKey=paintKey;
  const im=await loadVaultImage(asset),sheet=canvasFromImage(im,256),max=tileAsset?32:96,scale=Math.min(1,max/Math.max(sheet.width,sheet.height)),w=Math.max(1,Math.round(sheet.width*scale)),h=Math.max(1,Math.round(sheet.height*scale));
  const prepared=document.createElement('canvas');prepared.width=w;prepared.height=h;const pc=prepared.getContext('2d');pc.imageSmoothingEnabled=false;pc.drawImage(sheet,0,0,w,h);assetData[asset.id]=prepared.toDataURL('image/png');assetImages[asset.id]=prepared;q.objects=q.objects||[];
  if(tileAsset){q.objects=q.objects.filter(o=>!(o.type==='tile'&&o.x===x&&o.y===y));const wall=/wall|parede|fence|barrier|muro/i.test(String(asset.name||asset.display_name||''));const row={x,y,type:'tile',name:asset.display_name||asset.name,asset_id:asset.id,asset_name:asset.display_name||asset.name,asset_category:asset.category,asset_rom:asset.rom_name,asset_platform:asset.platform,w_px:w,h_px:h,collision_mode:wall?'full':'none'};const bgIndex=q.objects.findIndex(o=>o.type!=='background'&&o.type!=='tile');if(bgIndex<0)q.objects.push(row);else q.objects.splice(bgIndex,0,row);for(const [cx,cy] of interiorAssetCells212(row,q.w,q.h)){const cell=cy*q.w+cx;q.manualBlocks=(q.manualBlocks||[]).filter(v=>v!==cell)}markInteriorManualBlock(q,idx,false);repairInteriorCollision45(q.baseCollision,q);refreshInteriorObjectSelect();const newIndex=q.objects.indexOf(row);if(newIndex>=0)$('interiorObjectSelect').value=String(newIndex);refreshInteriorCollisionControl();drawInterior();say((wall?'Parede':'Piso')+' aplicado e listado para seleção/exclusão. A colisão foi atualizada em toda a área do tile.','good');return}
  const row={x,y,type:'asset',name:asset.display_name||asset.name,asset_id:asset.id,asset_name:asset.display_name||asset.name,asset_category:asset.category,asset_rom:asset.rom_name,asset_platform:asset.platform,w_px:w,h_px:h};q.objects.push(row);markInteriorManualBlock(q,idx,false);repairInteriorCollision45(q.baseCollision,q);pendingInteriorAsset=null;refreshInteriorObjectSelect();$('interiorObjectSelect').value=String(q.objects.length-1);interiorSelectedIndex=q.objects.length-1;refreshInteriorCollisionControl();setInteriorTool('npc');say('Asset inserido no interior. Arraste para reposicionar e salve no jogo.','good');return
 }
 if(interiorTool==='block'){const protectedCells=[q.start,q.stairs,q.service,q.npc,...(q.exit||[]),...(q.objects||[]).filter(o=>!['background','tile'].includes(o.type)).map(o=>[o.x,o.y])].filter(Array.isArray);if(protectedCells.some(p=>p[0]===x&&p[1]===y)){say('Mova primeiro o marcador ou objeto que ocupa esta célula.','bad');return}q.collision[idx]=1;markInteriorManualBlock(q,idx,true)}else if(interiorTool==='walk'){q.collision[idx]=0;markInteriorManualWalk(q,idx)}else if(interiorTool==='start'){q.start=[x,y];q.collision[idx]=0;markInteriorManualWalk(q,idx)}else if(interiorTool==='exit'){if(q.exitY!==null&&q.exitY!==undefined){q.exitY=y;q.exit=[[x,y]]}else q.exit=[[x,y]];q.collision[idx]=0;markInteriorManualWalk(q,idx)}else if(interiorTool==='stairs'){q.stairs=[x,y];const stairObject=(q.objects||[]).find(o=>o.type==='stairs');if(stairObject){stairObject.x=x;stairObject.y=y}q.collision[idx]=0;markInteriorManualWalk(q,idx)}else if(interiorTool==='action'){const selectedValue=$('interiorObjectSelect').value,selectedIndex=selectedValue==='native'?-1:Number(selectedValue),selectedObject=q.objects?.[selectedIndex],eligible=(o)=>!!o&&!['background','tile'].includes(String(o.type||'').toLowerCase()),atCell=(q.objects||[]).map((o,i)=>({o,i})).filter(v=>eligible(v.o)&&v.o.x===x&&v.o.y===y);if(atCell.length===1){interiorSelectedIndex=atCell[0].i;refreshInteriorObjectSelect();$('interiorObjectSelect').value=String(atCell[0].i);refreshInteriorCollisionControl();refreshInteriorInteractionControl();say('Objeto selecionado: '+(atCell[0].o.name||atCell[0].o.type)+'. Agora clique em uma célula livre imediatamente ao lado dele para marcar A.','good');drawInterior();return}const eventChoice=$('interiorInteractionType').value,adjacent=(q.objects||[]).map((o,i)=>({o,i,distance:Math.abs(o.x-x)+Math.abs(o.y-y)})).filter(v=>eligible(v.o)&&v.distance===1);const score=v=>{const type=String(v.o.type||'').toLowerCase(),inferred=inferInteriorInteraction218(v.o);let n=v.i===selectedIndex?30:0;if(inferred)n+=eventChoice==='auto'?65:(inferred===eventChoice?120:-25);if(v.o.interaction_type)n+=12;if(v.o.interactable===true)n+=5;if(['tv','mother','professor','rival','balls','neighbor','npc'].includes(type))n+=25;if(type==='stairs')n-=100;return n};adjacent.sort((a,b)=>score(b)-score(a));if(!adjacent.length){say('Não encontrei um móvel ao lado desta célula. Clique na TV para selecioná-la ou escolha o objeto na lista e depois marque um tile livre ao lado.','bad');return}if(adjacent.length>1&&score(adjacent[0])===score(adjacent[1])){say('Há mais de um objeto possível ao lado. Selecione o correto em Personagem / objeto e tente novamente.','bad');return}const target=adjacent[0],o=target.o;if(q.collision[idx]!==0){say('Esta célula está bloqueada. Use Liberar piso antes de colocar o ponto de ação.','bad');return}const inferred=inferInteriorInteraction218(o),eventType=eventChoice==='auto'?(o.interaction_type||inferred||'dialogue'):eventChoice;o.interaction_type=eventType;o.interaction_point=[x,y];o.interactable=true;markInteriorManualWalk(q,idx);repairInteriorCollision45(q.baseCollision,q);interiorSelectedIndex=target.i;refreshInteriorObjectSelect();$('interiorObjectSelect').value=String(target.i);refreshInteriorCollisionControl();refreshInteriorInteractionControl();say('Ponto A definido para '+(o.name||o.type)+'. Evento: '+({tv_news:'Jornal da TV',mother:'Falar com a mãe',dialogue:'Conversa simples'}[eventType]||eventType)+'. Salve o interior para aplicar no jogo.','good')}else if(interiorTool==='service'){q.service=[x,y];q.collision[idx]=0;markInteriorManualWalk(q,idx)}else if(interiorTool==='npc'){const selectedObject=$('interiorObjectSelect').value;let movedObject=false;if(selectedObject==='native'&&q.npc){q.npc=[x,y,q.npc[2]]}else{const i=Number(selectedObject),o=q.objects?.[i];if(o){const dx=x-o.x,dy=y-o.y;o.x=x;o.y=y;if(Array.isArray(o.interaction_point))o.interaction_point=[o.interaction_point[0]+dx,o.interaction_point[1]+dy];movedObject=true;if(o.type==='stairs')q.stairs=[x,y]}else if(q.npc)q.npc=[x,y,q.npc[2]]}if(!movedObject){q.collision[idx]=0;markInteriorManualWalk(q,idx)}repairInteriorCollision45(q.baseCollision,q)}drawInterior()
}
async function applyInteriorPreset(id){
 if(!activeInterior||!interiorState){say('Abra primeiro um interior na lista à esquerda.','bad');return}
 const preset=INTERIOR_PRESETS?.[id];if(!preset){say('Composição não encontrada.','bad');return}
 const q=interiorState;if(q.w<10||q.h<7){say('Esta composição foi desenhada para cômodos de pelo menos 10×7 tiles. Aumente o interior antes de aplicar.','bad');return}
 if(!window.confirm('Aplicar "'+preset.name+'"? Os objetos decorativos atuais serão substituídos. Entrada, saída, escada, NPC e mapa de colisão serão preservados/ajustados.'))return;
 const byName=new Map(assetCatalog.map(a=>[a.name,a]));const bgAsset=byName.get(preset.background_asset);if(!bgAsset){say('Fundo da composição não encontrado no Asset Vault. Clique em Atualizar acervo.','bad');return}
 try{
  const bgImage=await loadVaultImage(bgAsset),bgCanvas=canvasFromImage(bgImage,512);assetData[bgAsset.id]=bgCanvas.toDataURL('image/png');assetImages[bgAsset.id]=bgCanvas;
  const objects=[{x:0,y:0,type:'background',name:'Fundo · '+preset.name,asset_id:bgAsset.id,asset_name:bgAsset.display_name||bgAsset.name,asset_category:bgAsset.category,asset_rom:bgAsset.rom_name,asset_platform:bgAsset.platform,w_px:q.w*32,h_px:q.h*32}];
  for(const def of preset.objects||[]){const asset=byName.get(def.asset);if(!asset)throw Error('Asset ausente: '+def.asset);const im=await loadVaultImage(asset),sheet=canvasFromImage(im,128);assetData[asset.id]=sheet.toDataURL('image/png');assetImages[asset.id]=sheet;let x=Math.max(0,Math.min(q.w-1,Math.round(Number(def.x||0)*q.w/12))),y=Math.max(0,Math.min(q.h-1,Math.round(Number(def.y||0)*q.h/7)));if(def.asset.startsWith('stairs_')){if(Array.isArray(q.stairs)){x=q.stairs[0];y=q.stairs[1]}else q.stairs=[x,y]}if(def.asset.startsWith('door_')&&Array.isArray(q.exit)&&q.exit.length){const ex=Array.isArray(q.exit[0])?q.exit[0]:q.exit;x=Number(ex[0]??x);y=Number(ex[1]??y)}const type=def.asset.startsWith('stairs_')?'stairs':'asset';objects.push({x,y,type,name:asset.display_name||asset.name,asset_id:asset.id,asset_name:asset.display_name||asset.name,asset_category:asset.category,asset_rom:asset.rom_name,asset_platform:asset.platform,w_px:sheet.width,h_px:sheet.height})}
  const keep=(q.objects||[]).filter(o=>o.actor!=null);q.objects=[...objects,...keep];q.collision=Array.from({length:q.w*q.h},(_,i)=>Math.floor(i/q.w)<2?1:0);q.manualBlocks=q.collision.reduce((a,v,i)=>{if(v)a.push(i);return a},[]);q.manualWalks=[];repairInteriorCollision45(q.baseCollision,q);
  const clear=p=>{if(Array.isArray(p)&&Number.isInteger(p[0])&&Number.isInteger(p[1])&&p[0]>=0&&p[1]>=0&&p[0]<q.w&&p[1]<q.h){const i=p[1]*q.w+p[0];q.collision[i]=0;markInteriorManualBlock(q,i,false)}};[q.start,q.stairs,q.service,q.npc,...(q.exit||[])].forEach(clear);
  repairInteriorCollision45(q.baseCollision,q);refreshInteriorObjectSelect();drawInterior();say('Composição aplicada: '+preset.name+'. Revise as posições e clique em Salvar interior no Pokémon Laços.','good');
 }catch(e){say('Não foi possível aplicar a composição: '+e.message,'bad')}
}
async function applyInteriorFragment(id){
 if(!activeInterior||!interiorState){say('Abra primeiro um interior na lista à esquerda.','bad');return}
 const fragment=INTERIOR_FRAGMENTS?.[id];if(!fragment){say('Fragmento não encontrado.','bad');return}
 const q=interiorState;if(q.w<10||q.h<7){say('Este fragmento foi desenhado para cômodos de pelo menos 10×7 tiles. Aumente o interior antes de inserir.','bad');return}
 const defs=fragment.objects||[];if((q.objects||[]).length+defs.length>500){say('O interior atingiria o limite de 500 elementos. Remova alguns objetos ou tiles antes.','bad');return}
 const byName=new Map(assetCatalog.map(a=>[a.name,a]));
 try{let added=0;for(const def of defs){const asset=byName.get(def.asset);if(!asset)throw Error('Asset ausente: '+def.asset);let x=Math.max(0,Math.min(q.w-1,Math.round(Number(def.x||0)*q.w/12))),y=Math.max(0,Math.min(q.h-1,Math.round(Number(def.y||0)*q.h/7)));if(q.objects.some(o=>o.asset_id===asset.id&&o.x===x&&o.y===y))continue;const im=await loadVaultImage(asset),sheet=canvasFromImage(im,128);assetData[asset.id]=sheet.toDataURL('image/png');assetImages[asset.id]=sheet;const type=def.asset.startsWith('stairs_')?'stairs':'asset';if(type==='stairs'&&Array.isArray(q.stairs)){x=q.stairs[0];y=q.stairs[1]}else if(type==='stairs')q.stairs=[x,y];q.objects.push({x,y,type,name:asset.display_name||asset.name,asset_id:asset.id,asset_name:asset.display_name||asset.name,asset_category:asset.category,asset_rom:asset.rom_name,asset_platform:asset.platform,w_px:sheet.width,h_px:sheet.height});if(q.collision[y*q.w+x]!==undefined){const i=y*q.w+x;q.collision[i]=0;markInteriorManualWalk(q,i)}added++;}repairInteriorCollision45(q.baseCollision,q);refreshInteriorObjectSelect();drawInterior();say(added+' elementos adicionados: '+fragment.name+'. O restante do cômodo foi preservado.','good')}catch(e){say('Não foi possível inserir o fragmento: '+e.message,'bad')}
}
async function saveInterior(){if(!interiorState)return;const q=interiorState,payload={mapId:q.mapId,roomId:q.roomId,w:q.w,h:q.h,collision:q.collision,manualBlocks:q.manualBlocks||[],manualWalks:q.manualWalks||[],collisionSchema:314,start:q.start,exit:q.exit||[],exitY:q.exitY,stairs:q.stairs,service:q.service,npc:q.npc,objects:q.objects||[],npcDir:q.npcDir,assetData:Object.fromEntries((q.objects||[]).filter(o=>o.asset_id&&!o.sprite_ref&&assetData[o.asset_id]).map(o=>[o.asset_id,assetData[o.asset_id]]))};$('saveInterior').disabled=true;say('Salvando interior e pontos de circulação…');try{const res=await fetch('/api/save-interior',{method:'POST',headers:{'Content-Type':'application/json','X-Lacos-Token':TOKEN},body:JSON.stringify(payload)});const data=await res.json();if(!res.ok||!data.ok)throw Error(data.error||'Falha ao salvar interior');if(data.asset_refs)for(const o of q.objects||[])if(o.asset_id&&data.asset_refs[o.asset_id])o.sprite_ref=data.asset_refs[o.asset_id];(globalThis.LACOS_INTERIORES_WORLD_CREATOR45||={})[q.mapId+':'+q.roomId]=clone({...payload,assetData:undefined});say(data.message,'good')}catch(e){say('Não foi possível salvar o interior: '+e.message,'bad')}finally{$('saveInterior').disabled=false}}
function registerPokemonActor(dex){return new Promise(async(resolve,reject)=>{try{const id=1000+Number(dex);if(RomArt14.characters[id])return resolve(id);const frames=RomArt14.monsters[String(dex)];if(!frames||!frames.length)throw Error('Sprite Pokémon não encontrado.');const sheet=document.createElement('canvas');sheet.width=128;sheet.height=32;const c=sheet.getContext('2d');c.imageSmoothingEnabled=false;for(let i=0;i<Math.min(4,frames.length);i++){const im=new Image();im.src=frames[i];await im.decode();c.drawImage(im,0,0,64,64,i*32,0,32,32)}RomArt14.characters[id]={w:32,h:32,count:4,image:sheet};resolve(id)}catch(e){reject(e)}})}
function syncMapBuildings(){const old=Chapter20.buildings.slice(),others=old.filter(b=>b.map!==mapIndex),mine=states[mapIndex].buildings.map(b=>({...b,map:mapIndex,box:(b.box||[]).slice()}));Chapter20.buildings.splice(0,Chapter20.buildings.length,...others,...mine);return old}
function restoreBuildings(old){Chapter20.buildings.splice(0,Chapter20.buildings.length,...old)}
function drawCustomTiles(st){for(let i=0;i<st.customTiles.length;i++){const t=st.customTiles[i],im=assetImages[t.asset_id]||globalThis.LACOS_CUSTOM_ASSET_IMAGES?.[t.asset_id];if(!im)continue;const w=Number(t.w_px)||32,h=Number(t.h_px)||32,x=t.x*32+(32-w)/2,y=t.y*32+32-h+(Number(t.offset_y)||0);ctx.imageSmoothingEnabled=false;ctx.drawImage(im,x,y,w,h);if(selected?.type==='customTiles'&&selected.index===i){ctx.save();ctx.strokeStyle='#ffe28c';ctx.lineWidth=2;ctx.setLineDash([4,3]);ctx.strokeRect(x,y,w,h);ctx.restore()}}}
function render(){if(activeInterior){drawInterior();return}const st=states[mapIndex];if(!st)return;const h=st.terrain.length,w=st.terrain[0].length;canvas.width=w*32;canvas.height=h*32;ctx.imageSmoothingEnabled=false;const old=syncMapBuildings();try{WorldArt.paint(ctx,st.terrain,mapIndex)}catch(e){say('Falha ao renderizar o mapa: '+e.message,'bad')}finally{restoreBuildings(old)}
 drawCustomTiles(st);
 for(let i=0;i<st.people.length;i++){const p=st.people[i],actor=Number(p.actor)||0,ok=RomArt14.actor(ctx,actor,p.x*32+16,p.y*32+30,'down',false,2);if(!ok){ctx.fillStyle='#e7c47d';ctx.beginPath();ctx.arc(p.x*32+16,p.y*32+16,7,0,Math.PI*2);ctx.fill()}if(showLabels){ctx.font='bold 10px Segoe UI';ctx.textAlign='center';const label=String(p.name||'NPC'),tw=ctx.measureText(label).width;ctx.fillStyle='#102126dd';ctx.fillRect(p.x*32+16-tw/2-3,p.y*32-1,tw+6,12);ctx.fillStyle='#fff2d2';ctx.fillText(label,p.x*32+16,p.y*32+8)}if(selected&&selected.type==='people'&&selected.index===i){ctx.strokeStyle='#ffe28c';ctx.lineWidth=2;ctx.strokeRect(p.x*32+1,p.y*32+1,30,30)}}
 if(showGrid){ctx.save();ctx.strokeStyle='#0a151b66';ctx.lineWidth=1;for(let x=0;x<=w;x++){ctx.beginPath();ctx.moveTo(x*32+.5,0);ctx.lineTo(x*32+.5,h*32);ctx.stroke()}for(let y=0;y<=h;y++){ctx.beginPath();ctx.moveTo(0,y*32+.5);ctx.lineTo(w*32+.5,y*32+.5);ctx.stroke()}ctx.restore()}
 if(selected&&selected.type==='buildings'){const b=st.buildings[selected.index];if(b){const q=b.box||[b.x,b.y,4,4];ctx.save();ctx.strokeStyle='#ffe28c';ctx.lineWidth=3;ctx.setLineDash([6,3]);ctx.strokeRect(q[0]*32+2,q[1]*32+2,q[2]*32-4,q[3]*32-4);const ex=(Number.isInteger(b.x)?b.x:q[0])*32+16,ey=(Number.isInteger(b.y)?b.y:q[1])*32+16;ctx.fillStyle='#ffe28c';ctx.beginPath();ctx.arc(ex,ey,5,0,Math.PI*2);ctx.fill();ctx.font='bold 9px Segoe UI';ctx.textAlign='left';ctx.fillStyle='#fff0c4';ctx.fillText('ENTRADA',ex+9,ey-5);ctx.restore()}}
 if(selected&&selected.type==='terrain'){const x=selected.x,y=selected.y,tile=st.terrain[y]?.[x];if(tile){ctx.save();ctx.strokeStyle='#ffe28c';ctx.lineWidth=3;ctx.setLineDash([5,3]);if(tile==='tree')ctx.strokeRect(x*32-10,y*32-26,52,62);else ctx.strokeRect(x*32+2,y*32+2,28,28);ctx.restore()}}
 canvas.style.width=Math.round(canvas.width*zoom)+'px';canvas.style.height=Math.round(canvas.height*zoom)+'px';$('mapTitle').textContent=Chapter20.names[mapIndex]+' · '+w+' × '+h+' tiles · visual do jogo'}
function updateSelectionPanel(){const n=$('selectedName'),fill=$('terrainFillWrap');if(activeInterior){$('selectionTools').style.display='none';$('interiorEditorTools').classList.add('visible');$('deleteSelected').disabled=true;n.value='';n.disabled=true;fill.style.display='none';return}$('selectionTools').style.display='block';$('interiorEditorTools').classList.remove('visible');if(!selected){n.value='';n.disabled=true;$('deleteSelected').disabled=true;fill.style.display='none';return}const st=states[mapIndex];$('deleteSelected').disabled=false;if(selected.type==='terrain'){n.value=terrainNames[st.terrain[selected.y]?.[selected.x]]||'Terreno';n.disabled=true;fill.style.display='grid'}else{n.disabled=false;fill.style.display='none';n.value=st[selected.type][selected.index]?.name||''}}
function getTile(e){const r=canvas.getBoundingClientRect();return {x:Math.floor((e.clientX-r.left)*canvas.width/r.width/32),y:Math.floor((e.clientY-r.top)*canvas.height/r.height/32)}}
function hitTest(x,y){const st=states[mapIndex];for(let i=st.people.length-1;i>=0;i--){const p=st.people[i];if(p.x===x&&p.y===y)return {type:'people',index:i}}for(let i=st.buildings.length-1;i>=0;i--){const b=st.buildings[i],q=b.box||[b.x,b.y,4,4];if(x>=q[0]&&x<q[0]+q[2]&&y>=q[1]&&y<q[1]+q[3])return {type:'buildings',index:i}}for(let i=st.customTiles.length-1;i>=0;i--){const t=st.customTiles[i],w=(t.w_px||32)/32,h=(t.h_px||32)/32,x0=t.x+(1-w)/2,y0=t.y+1-h+(t.offset_y||0)/32;if(x>=x0&&x<x0+w&&y>=y0&&y<y0+h)return {type:'customTiles',index:i}}let tree=null,best=Infinity;for(let ty=0;ty<st.terrain.length;ty++)for(let tx=0;tx<st.terrain[ty].length;tx++){if(st.terrain[ty][tx]!=='tree')continue;const x0=tx-.32,y0=ty-.86;if(x>=x0&&x<x0+1.64&&y>=y0&&y<y0+1.95){const d=(x-(tx+.5))**2+(y-(ty+.5))**2;if(d<best){best=d;tree={type:'terrain',x:tx,y:ty}}}}return tree||{type:'terrain',x,y}}
function loadVaultImage(asset){if(assetImages[asset.id])return Promise.resolve(assetImages[asset.id]);return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{assetImages[asset.id]=im;resolve(im)};im.onerror=()=>reject(Error('Não foi possível abrir '+asset.name));im.src=asset.url})}
function canvasFromImage(im,maxSide=512){const scale=Math.min(1,maxSide/Math.max(im.naturalWidth||im.width,im.naturalHeight||im.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round((im.naturalWidth||im.width)*scale));c.height=Math.max(1,Math.round((im.naturalHeight||im.height)*scale));const cx=c.getContext('2d');cx.imageSmoothingEnabled=false;cx.drawImage(im,0,0,c.width,c.height);return c}
function prepareActorSheet(im,isPokemon=false){const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height;let fw=iw,fh=ih,count=1,out=document.createElement('canvas');out.getContext('2d').imageSmoothingEnabled=false;
 if(!isPokemon&&iw%3===0&&ih%4===0&&iw/3>=8&&ih/4>=16&&iw/3<=64&&ih/4<=64){fw=iw/3;fh=ih/4;count=9;out.width=fw*9;out.height=fh;const c=out.getContext('2d');c.imageSmoothingEnabled=false;for(let row=0;row<3;row++)for(let col=0;col<3;col++)c.drawImage(im,col*fw,row*fh,fw,fh,(row*3+col)*fw,0,fw,fh)}
 else if(!isPokemon&&iw%9===0&&iw/9>=8&&iw/9<=64&&ih<=128){fw=iw/9;fh=ih;count=9;out.width=iw;out.height=ih;out.getContext('2d').drawImage(im,0,0)}
 else if(!isPokemon&&iw%3===0&&iw/3>=8&&iw/3<=64&&ih<=128){fw=iw/3;fh=ih;count=3;out.width=iw;out.height=ih;out.getContext('2d').drawImage(im,0,0)}
 else{if(isPokemon&&iw>=64&&ih>=64){fw=32;fh=32;out.width=32;out.height=32;const c=out.getContext('2d');c.imageSmoothingEnabled=false;c.drawImage(im,0,0,64,64,0,0,32,32)}else{const sc=Math.min(1,32/Math.max(iw,ih));fw=Math.max(1,Math.round(iw*sc));fh=Math.max(1,Math.round(ih*sc));out.width=fw;out.height=fh;out.getContext('2d').drawImage(im,0,0,fw,fh)}}
 if(count===9&&(fw>16||fh>32)){const nw=Math.min(16,fw),nh=Math.min(32,fh),scaled=document.createElement('canvas');scaled.width=nw*9;scaled.height=nh;const scx=scaled.getContext('2d');scx.imageSmoothingEnabled=false;for(let i=0;i<9;i++)scx.drawImage(out,i*fw,0,fw,fh,i*nw,0,nw,nh);out=scaled;fw=nw;fh=nh}return {canvas:out,w:fw,h:fh,count}}
function actorIdForAsset(assetId){if(assetActorMap[assetId])return assetActorMap[assetId];let id=2000+(parseInt(assetId.slice(0,8),16)%60000);for(let i=0;i<60000;i++){if(!RomArt14.characters[id]){assetActorMap[assetId]=id;return id}id=2000+((id-1999)%60000)}throw Error('Não há identificadores de sprite livres.')}
function drawTerrainPreview(tile,cx,c){cx.imageSmoothingEnabled=false;try{const sample=Array.from({length:5},()=>Array(5).fill('plain'));sample[2][2]=tile;const temp=document.createElement('canvas');temp.width=160;temp.height=160;const tc=temp.getContext('2d');tc.imageSmoothingEnabled=false;WorldArt.paint(tc,sample,0);cx.drawImage(temp,32,32,96,96,0,0,64,64)}catch(e){const colors={plain:'#91bb70',grass:'#4e914c',tree:'#28573d',rock:'#8b887e',water:'#3c91b5',path:'#d7b77f',paving:'#b6b5a7',fence:'#9b754b',sand:'#e9d18d',bridge:'#a77b50',earth:'#a28d72',gravel:'#c4ad8c',mineral:'#817b72',shorepath:'#cbb38b',house:'#a95f50'};cx.fillStyle=colors[tile]||'#777';cx.fillRect(0,0,64,64);console.warn('Prévia de terreno simplificada:',tile,e)}}
async function placeAt(x,y){const st=states[mapIndex],w=st.terrain[0].length,h=st.terrain.length;if(!pending)return;const item=pending;
 if(item.type==='pokemon')await registerPokemonActor(Number(item.actor)-1000);
 if(item.type==='people'||item.type==='pokemon'){const p={x,y,name:item.name,kind:'talk',actor:item.actor,color:'#e4c18d',text:item.type==='pokemon'?'Um Pokémon está observando você.':'Olá!'};st.people.push(p);selected={type:'people',index:st.people.length-1}}
 else if(item.type==='building'){const art=item.art,im=RomArt14.buildings[art],bw=Math.max(2,Math.min(9,Math.ceil((im?.width||128)/32))),bh=Math.max(2,Math.min(8,Math.ceil((im?.height||128)/32))),bx=Math.max(0,Math.min(w-bw,x)),by=Math.max(0,Math.min(h-bh,y));const b={map:mapIndex,x:bx,y:by,id:'custom-'+Date.now().toString(36),name:item.name,service:'Interagir',art,box:[bx,by,bw,bh]};st.buildings.push(b);selected={type:'buildings',index:st.buildings.length-1}}
 else if(item.type==='imported-person'||item.type==='imported-pokemon'){const im=await loadVaultImage(item.asset),prepared=prepareActorSheet(im,item.type==='imported-pokemon'),actor=actorIdForAsset(item.asset.id);RomArt14.characters[actor]={w:prepared.w,h:prepared.h,count:prepared.count,image:prepared.canvas};assetData[item.asset.id]=prepared.canvas.toDataURL('image/png');const p={x,y,name:item.asset.name,kind:'talk',actor,color:'#e4c18d',text:item.type==='imported-pokemon'?'Um Pokémon está observando você.':'Olá!',asset_id:item.asset.id,asset_name:item.asset.name,asset_category:item.asset.category,asset_rom:item.asset.rom_name,asset_platform:item.asset.platform,sprite_w:prepared.w,sprite_h:prepared.h,sprite_count:prepared.count};st.people.push(p);selected={type:'people',index:st.people.length-1}}
 else if(item.type==='imported-building'){const im=await loadVaultImage(item.asset),sheet=canvasFromImage(im,512),art='custom_'+item.asset.id.slice(0,16);RomArt14.buildings[art]=sheet;assetData[item.asset.id]=sheet.toDataURL('image/png');const bw=Math.max(1,Math.min(9,Math.ceil(sheet.width/32))),bh=Math.max(1,Math.min(8,Math.ceil(sheet.height/32))),bx=Math.max(0,Math.min(w-bw,x)),by=Math.max(0,Math.min(h-bh,y));const b={map:mapIndex,x:bx,y:by,id:'custom-'+item.asset.id,name:item.asset.name,service:'Interagir',art,box:[bx,by,bw,bh],asset_id:item.asset.id,asset_name:item.asset.name,asset_category:item.asset.category,asset_rom:item.asset.rom_name,asset_platform:item.asset.platform,sprite_w:sheet.width,sprite_h:sheet.height};st.buildings.push(b);selected={type:'buildings',index:st.buildings.length-1}}
 else if(item.type==='imported-object'||item.type==='imported-tile'){const im=await loadVaultImage(item.asset);if(item.type==='imported-tile'&&((im.naturalWidth||im.width)>64||(im.naturalHeight||im.height)>64)){say('Este arquivo é um atlas de tiles. A biblioteca já o reconhece, mas precisamos recortar um tile individual antes de posicioná-lo.');return}let sheet;if(item.type==='imported-tile'){sheet=document.createElement('canvas');sheet.width=32;sheet.height=32;const tc=sheet.getContext('2d');tc.imageSmoothingEnabled=false;tc.drawImage(im,0,0,im.naturalWidth||im.width,im.naturalHeight||im.height,0,0,32,32)}else sheet=canvasFromImage(im,128);assetData[item.asset.id]=sheet.toDataURL('image/png');assetImages[item.asset.id]=sheet;const tile={x,y,id:'asset-'+item.asset.id,name:item.asset.name,asset_id:item.asset.id,asset_name:item.asset.name,asset_category:item.asset.category,asset_rom:item.asset.rom_name,asset_platform:item.asset.platform,w_px:Math.max(8,Math.min(128,sheet.width)),h_px:Math.max(8,Math.min(128,sheet.height)),offset_y:0};st.customTiles.push(tile);selected={type:'customTiles',index:st.customTiles.length-1}}
 pending=null;tool='select';$('selectTool').classList.add('active');render();updateSelectionPanel();say('Elemento inserido. Arraste para reposicionar ou use Excluir selecionado.')}
function pointerDown(e){if(activeInterior){if(pending?.type==='terrain'){pending=null;setInteriorTool('walk');say('A paleta Terrenos é exclusiva dos mapas externos. Para pintar este cômodo, escolha um piso na aba Interiores.','bad');return}const q=getTile(e),p=interiorCanvasPoint218(e);if(!interiorState||q.x<0||q.y<0||q.x>=interiorState.w||q.y>=interiorState.h)return;if(interiorTool==='npc'){const resizeHit=interiorResizeHandleHit218(p.x,p.y);if(resizeHit){const o=interiorState.objects[resizeHit.index],r=resizeHit.rect,before=cloneInteriorState218(interiorState),anchorX=r.left+r.width/2,anchorY=r.top+r.height/2,handle=interiorResizeHandlePoints218(r).find(h=>h.corner===resizeHit.corner);interiorDrag={kind:'resize',index:resizeHit.index,anchorX,anchorY,startW:Number(o.w_px)||32,startH:Number(o.h_px)||32,startDistance:Math.hypot(handle.x-anchorX,handle.y-anchorY),before,changed:false};canvas.setPointerCapture(e.pointerId);drawInterior();say('Redimensionando '+(o.name||o.type)+'. Arraste a alça; mantenha Shift para alterar largura e altura separadamente.','good');e.preventDefault();return}const hit=interiorObjectHit218(p.x,p.y);if(hit){const before=cloneInteriorState218(interiorState);if(hit.kind==='object'){const o=interiorState.objects[hit.index];interiorSelectedIndex=hit.index;$('interiorObjectSelect').value=String(hit.index);refreshInteriorObjectSelect();$('interiorObjectSelect').value=String(hit.index);refreshInteriorCollisionControl();interiorDrag={kind:'object',index:hit.index,grabX:p.x-hit.rect.left,grabY:p.y-hit.rect.top,before,changed:false};say(interiorObjectResizable218(o)?'Selecionado: '+(o.name||o.type)+'. Arraste para mover; use as alças amarelas para redimensionar.':'Selecionado: '+(o.name||o.type)+'. Arraste para reposicionar.','good')}else{interiorSelectedIndex=-1;$('interiorObjectSelect').value='native';refreshInteriorCollisionControl();interiorDrag={kind:'npc',grabX:p.x-hit.rect.left,grabY:p.y-hit.rect.top,before,changed:false};say('NPC selecionado. Arraste para reposicionar.','good')}canvas.setPointerCapture(e.pointerId);drawInterior();e.preventDefault();return}const before=cloneInteriorState218(interiorState),prior=JSON.stringify(interiorState);interiorEditAt(q.x,q.y).then(()=>{if(JSON.stringify(interiorState)!==prior)recordInteriorUndo218(before)}).catch(err=>say('Falha ao mover objeto: '+err.message,'bad'));return}if(['action','start','exit','stairs','service'].includes(interiorTool)){const before=cloneInteriorState218(interiorState),prior=JSON.stringify(interiorState);interiorEditAt(q.x,q.y).then(()=>{if(JSON.stringify(interiorState)!==prior)recordInteriorUndo218(before)}).catch(err=>say('Falha ao definir marcador: '+err.message,'bad'));return}const tilePaint=interiorTool==='asset'&&pendingInteriorAsset&&((pendingInteriorAsset.category==='Tilesets e terrenos'||/^(?:floor|wall|parede|fence|barrier)[_-]/i.test(String(pendingInteriorAsset.name||pendingInteriorAsset.display_name||'')))&&pendingInteriorAsset.width>0&&pendingInteriorAsset.height>0&&pendingInteriorAsset.width<=64&&pendingInteriorAsset.height<=64);interiorEditAt(q.x,q.y).catch(err=>say('Falha ao inserir asset no interior: '+err.message,'bad'));interiorPainting=['block','walk'].includes(interiorTool)||tilePaint;if(interiorPainting){interiorPaintLastKey='';canvas.setPointerCapture(e.pointerId)}return}const q=getTile(e),st=states[mapIndex];if(q.x<0||q.y<0||q.y>=st.terrain.length||q.x>=st.terrain[0].length)return;if(tool==='paint'&&pending?.type==='terrain'){checkpoint();st.terrain[q.y][q.x]=pending.tile;painting=true;render();return}if(pending&&['people','pokemon','building','imported-person','imported-pokemon','imported-building','imported-object','imported-tile'].includes(pending.type)){checkpoint();placeAt(q.x,q.y).catch(err=>say('Falha ao inserir asset: '+err.message,'bad'));return}const found=hitTest(q.x,q.y);selected=found;updateSelectionPanel();if(found){checkpoint();const start=found.type==='terrain'?{x:found.x,y:found.y}:q;drag={...found,start,offsetX:found.type==='buildings'?q.x-((st.buildings[found.index]?.box||[st.buildings[found.index]?.x||0,st.buildings[found.index]?.y||0,4,4])[0]):0,offsetY:found.type==='buildings'?q.y-((st.buildings[found.index]?.box||[st.buildings[found.index]?.x||0,st.buildings[found.index]?.y||0,4,4])[1]):0,changed:false};canvas.setPointerCapture(e.pointerId)}render()}
function pointerMove(e){if(activeInterior&&interiorDrag){const d=interiorDrag,p=interiorCanvasPoint218(e),q=interiorState;if(!q)return;if(d.kind==='resize'){const o=q.objects?.[d.index];if(!o)return;let changed=false;if(e.shiftKey){const w=Math.max(8,Math.min(512,Math.round(Math.abs(p.x-d.anchorX)*2))),h=Math.max(8,Math.min(512,Math.round(Math.abs(p.y-d.anchorY)*2))),oy=Math.round(d.anchorY-(Number(o.y)||0)*32-32+h/2);if(w!==o.w_px||h!==o.h_px||oy!==(Number(o.offset_y)||0)){o.w_px=w;o.h_px=h;o.offset_y=oy;changed=true}}else changed=interiorResizeScale218(o,d,p);if(changed){d.changed=true;repairInteriorCollision45(q.baseCollision,q);drawInterior()}return}else if(d.kind==='object'){const o=q.objects?.[d.index];if(!o)return;const next=interiorDragAnchor218(o,p.x-d.grabX,p.y-d.grabY,q);if(next.x!==o.x||next.y!==o.y){const dx=next.x-o.x,dy=next.y-o.y;o.x=next.x;o.y=next.y;if(Array.isArray(o.interaction_point))o.interaction_point=[o.interaction_point[0]+dx,o.interaction_point[1]+dy];if(o.type==='stairs')q.stairs=[next.x,next.y];d.changed=true;repairInteriorCollision45(q.baseCollision,q);drawInterior()}}else if(d.kind==='npc'&&q.npc){const next={x:Math.max(0,Math.min(q.w-1,Math.round((p.x-d.grabX)/32))),y:Math.max(0,Math.min(q.h-1,Math.round((p.y-d.grabY)/32)))};if(next.x!==q.npc[0]||next.y!==q.npc[1]){q.npc=[next.x,next.y,q.npc[2]];d.changed=true;repairInteriorCollision45(q.baseCollision,q);drawInterior()}}return}if(activeInterior&&interiorPainting){const q=getTile(e);if(q.x>=0&&q.y>=0&&q.x<interiorState.w&&q.y<interiorState.h)interiorEditAt(q.x,q.y);return}if(painting&&pending?.type==='terrain'){const q=getTile(e),st=states[mapIndex];if(q.x>=0&&q.y>=0&&q.y<st.terrain.length&&q.x<st.terrain[0].length){st.terrain[q.y][q.x]=pending.tile;render()}return}if(!drag)return;const q=getTile(e),st=states[mapIndex],w=st.terrain[0].length,h=st.terrain.length;if(q.x<0||q.y<0||q.x>=w||q.y>=h)return;if(drag.type==='terrain'){const sx=drag.start.x,sy=drag.start.y;if(q.x===sx&&q.y===sy)return;const temp=st.terrain[sy][sx];st.terrain[sy][sx]=st.terrain[q.y][q.x];st.terrain[q.y][q.x]=temp;drag.start=q;selected={type:'terrain',x:q.x,y:q.y};drag.changed=true;render();updateSelectionPanel();return}const obj=st[drag.type][drag.index];if(!obj)return;if(drag.type==='people'||drag.type==='customTiles'){obj.x=q.x;obj.y=q.y}else if(drag.type==='buildings'){const box=obj.box||[obj.x,obj.y,4,4],oldX=box[0],oldY=box[1],bx=Math.max(0,Math.min(w-box[2],q.x-(drag.offsetX||0))),by=Math.max(0,Math.min(h-box[3],q.y-(drag.offsetY||0)));obj.x=(Number.isInteger(obj.x)?obj.x:oldX)+(bx-oldX);obj.y=(Number.isInteger(obj.y)?obj.y:oldY)+(by-oldY);obj.box=[bx,by,box[2],box[3]]}drag.start=q;drag.changed=true;render();updateSelectionPanel()}
function pointerUp(e){if(interiorDrag){const d=interiorDrag;interiorDrag=null;if(e?.type==='pointercancel'){interiorState=d.before;say('Movimentação cancelada; posição anterior restaurada.')}else if(d.changed){repairInteriorCollision45(interiorState.baseCollision,interiorState);recordInteriorUndo218(d.before);say('Objeto reposicionado. Colisões recalculadas. Clique em Salvar interior no Pokémon Laços para gravar.','good')}if(d.kind==='object'||d.kind==='resize')interiorSelectedIndex=d.index;refreshInteriorObjectSelect();if((d.kind==='object'||d.kind==='resize')&&interiorState.objects?.[d.index])$('interiorObjectSelect').value=String(d.index);else if(d.kind==='npc'&&interiorState.npc)$('interiorObjectSelect').value='native';refreshInteriorCollisionControl();drawInterior();updateHistoryButtons();return}if(interiorPainting){interiorPainting=false;interiorPaintLastKey='';return}if(painting){painting=false;render();return}drag=null}
canvas.addEventListener('pointerdown',pointerDown);canvas.addEventListener('pointermove',pointerMove);canvas.addEventListener('pointerup',pointerUp);canvas.addEventListener('pointercancel',pointerUp);
canvas.addEventListener('dragover',e=>e.preventDefault());canvas.addEventListener('drop',async e=>{e.preventDefault();if(!pending)return;const q=getTile(e),st=states[mapIndex];if(q.x<0||q.y<0||q.y>=st.terrain.length||q.x>=st.terrain[0].length)return;checkpoint();if(pending.type==='terrain'){st.terrain[q.y][q.x]=pending.tile;render();say('Terreno aplicado.')}else await placeAt(q.x,q.y)});
canvas.addEventListener('contextmenu',e=>{e.preventDefault();const q=getTile(e),found=hitTest(q.x,q.y);if(found){checkpoint();selected=found;removeSelected()}});
function removeSelected(){if(activeInterior||!selected)return;const st=states[mapIndex];if(selected.type==='terrain'){st.terrain[selected.y][selected.x]=$('eraseFill').value||'plain'}else st[selected.type].splice(selected.index,1);selected=null;render();updateSelectionPanel();say('Elemento removido do mapa.')}
$('deleteSelected').onclick=()=>{if(!selected)return;checkpoint();removeSelected()};
$('selectedName').addEventListener('change',e=>{if(activeInterior||!selected||selected.type==='terrain')return;checkpoint();states[mapIndex][selected.type][selected.index].name=e.target.value.slice(0,64);render()});
$('cancelPlace').onclick=()=>{pending=null;tool='select';$('selectTool').classList.add('active');say('Inserção cancelada.')};
$('selectTool').onclick=()=>{pending=null;tool='select';$('selectTool').classList.add('active');say('Selecione e arraste NPCs, construções, árvores, grama e caminhos. Delete remove o elemento selecionado.')};
$('gridBtn').onclick=()=>{showGrid=!showGrid;$('gridBtn').classList.toggle('active',showGrid);render()};
$('labels').onchange=e=>{showLabels=e.target.checked;render()};
$('zoom').oninput=e=>{zoom=Number(e.target.value)/100;render()};
$('mapSearch').oninput=e=>drawMapList(e.target.value);
$('assetSearch').oninput=()=>renderAssets(activeTab);$('assetSourceFilter').onchange=()=>renderAssets(activeTab);
$('toggleAssetBank').onclick=()=>{const collapsed=bank.classList.toggle('collapsed');$('toggleAssetBank').textContent=collapsed?'Mostrar lista de assets':'Recolher lista';$('toggleAssetBank').setAttribute('aria-expanded',String(!collapsed))};
$('toggleInteriorTools').onclick=()=>{const tools=$('interiorEditorTools'),collapsed=tools.classList.toggle('collapsed');$('toggleInteriorTools').textContent=collapsed?'Expandir ferramentas':'Recolher ferramentas';$('toggleInteriorTools').setAttribute('aria-expanded',String(!collapsed))};
$('interiorObjectSelect').addEventListener('change',()=>{const value=$('interiorObjectSelect').value;interiorSelectedIndex=value==='native'?-1:Number(value);refreshInteriorCollisionControl();refreshInteriorInteractionControl();if(activeInterior)drawInterior()});
$('interiorInteractionType').addEventListener('change',e=>{const o=interiorState?.objects?.[Number($('interiorObjectSelect').value)];if(!o)return;const before=cloneInteriorState218(interiorState);if(e.target.value==='auto')delete o.interaction_type;else o.interaction_type=e.target.value;if(Array.isArray(o.interaction_point))o.interactable=true;else if(!['tv','mother','professor','rival','balls','neighbor','npc'].includes(String(o.type||'').toLowerCase()))delete o.interactable;recordInteriorUndo218(before);refreshInteriorObjectSelect();$('interiorObjectSelect').value=String(interiorSelectedIndex);refreshInteriorInteractionControl();drawInterior();say('Evento configurado para '+(o.name||o.type)+'. Defina o ponto A para ativar a interação no jogo.','good')});
$('reload').onclick=()=>location.reload();
$('previewGame').onclick=()=>window.open('/game/index.html','_blank');
$('undo').onclick=()=>{if(activeInterior){if(!interiorUndoStack.length)return;interiorRedoStack.push(cloneInteriorState218(interiorState));interiorState=interiorUndoStack.pop();interiorDrag=null;interiorSelectedIndex=-1;refreshInteriorObjectSelect();drawInterior();updateHistoryButtons();say('Última movimentação do interior desfeita.','good');return}if(!undoStack.length)return;redoStack.push(copyState());states[mapIndex]=undoStack.pop();selected=null;render();updateHistoryButtons();updateSelectionPanel()};
$('redo').onclick=()=>{if(activeInterior){if(!interiorRedoStack.length)return;interiorUndoStack.push(cloneInteriorState218(interiorState));interiorState=interiorRedoStack.pop();interiorDrag=null;interiorSelectedIndex=-1;refreshInteriorObjectSelect();drawInterior();updateHistoryButtons();say('Movimentação do interior refeita.','good');return}if(!redoStack.length)return;undoStack.push(copyState());states[mapIndex]=redoStack.pop();selected=null;render();updateHistoryButtons();updateSelectionPanel()};
window.addEventListener('keydown',e=>{const tag=String(e.target?.tagName||'').toLowerCase(),typing=['input','textarea'].includes(tag)||e.target?.isContentEditable;if(e.key==='Delete'&&!typing){if(activeInterior&&interiorState){const sel=$('interiorObjectSelect').value;if(sel==='native'&&interiorState.npc||sel!==''&&Number.isInteger(Number(sel))&&interiorState.objects?.[Number(sel)]){e.preventDefault();const before=cloneInteriorState218(interiorState);deleteInteriorObject();if(JSON.stringify(interiorState)!==JSON.stringify(before))recordInteriorUndo218(before)}}else if(selected){e.preventDefault();checkpoint();removeSelected()}}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$('undo').click()}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();$('redo').click()}if(e.key==='Escape')$('cancelPlace').click()},true);
async function persistRouteOrder(nextOrder,nextSides=null){const route=globalThis.LacosWorldCreatorRoute45||{},order=nextOrder.slice(),sides=nextSides||route.sides||{};if(order[0]!==0){say('Vila Aurora precisa permanecer no início da campanha.','bad');return false}try{const res=await fetch('/api/reorder-maps',{method:'POST',headers:{'Content-Type':'application/json','X-Lacos-Token':TOKEN},body:JSON.stringify({order,sides,totalCount:order.length})});const data=await res.json();if(!res.ok||!data.ok)throw Error(data.error||'Não foi possível reorganizar a campanha.');say(data.message+' Recarregando…','good');setTimeout(()=>location.reload(),700);return true}catch(e){say('Falha ao reorganizar mapas: '+e.message,'bad');return false}}
function openConnections(){if(activeInterior){say('Selecione um mapa externo para editar as conexões.','bad');return}const route=globalThis.LacosWorldCreatorRoute45||{},sides=route.sides||{},q=sides[String(mapIndex)]||{},incoming=q.in||{},outgoing=q.out||{},size=[states[mapIndex]?.terrain?.[0]?.length||Geography24.sizes[mapIndex]?.[0]||32,states[mapIndex]?.terrain?.length||Geography24.sizes[mapIndex]?.[1]||24],pos=(side)=>side==='W'||side==='E'?Math.floor(size[1]/2):Math.floor(size[0]/2);$('connectionInSide').value=incoming.side||'W';$('connectionOutSide').value=outgoing.side||'E';$('connectionInPos').value=Number.isInteger(incoming.p)?incoming.p:pos($('connectionInSide').value);$('connectionOutPos').value=Number.isInteger(outgoing.p)?outgoing.p:pos($('connectionOutSide').value);const update=()=>{const side=$('connectionInSide').value,limit=side==='W'||side==='E'?size[1]:size[0],side2=$('connectionOutSide').value,limit2=side2==='W'||side2==='E'?size[1]:size[0];$('connectionInPos').max=Math.max(1,limit-2);$('connectionOutPos').max=Math.max(1,limit2-2);$('connectionHelp').textContent=`Mapa ${Chapter20.names[mapIndex]} · ${size[0]}×${size[1]} tiles. Posição válida: 1 a ${Math.max(1,limit-2)} na entrada e 1 a ${Math.max(1,limit2-2)} na saída.`};$('connectionInSide').onchange=update;$('connectionOutSide').onchange=update;update();showModal('connectionsModal')}
async function saveConnections(){const route=globalThis.LacosWorldCreatorRoute45||{},sides=clone(route.sides||{}),size=[states[mapIndex]?.terrain?.[0]?.length||Geography24.sizes[mapIndex]?.[0]||32,states[mapIndex]?.terrain?.length||Geography24.sizes[mapIndex]?.[1]||24],inSide=$('connectionInSide').value,outSide=$('connectionOutSide').value,inLimit=inSide==='W'||inSide==='E'?size[1]:size[0],outLimit=outSide==='W'||outSide==='E'?size[1]:size[0],inPos=Number($('connectionInPos').value),outPos=Number($('connectionOutPos').value);if(!Number.isInteger(inPos)||inPos<1||inPos>inLimit-2||!Number.isInteger(outPos)||outPos<1||outPos>outLimit-2){say('As posições das conexões precisam ficar dentro das bordas do mapa.','bad');return}const old=sides[String(mapIndex)]||{};sides[String(mapIndex)]={in:{...(old.in||{}),side:inSide,p:inPos},out:{...(old.out||{}),side:outSide,p:outPos}};$('saveConnections').disabled=true;const ok=await persistRouteOrder(campaignOrder(),sides);$('saveConnections').disabled=false;if(ok)hideModal('connectionsModal')}
function drawMapList(filter=''){mapList.innerHTML='';const order=campaignOrder(),routeNumber=new Map(order.map((id,pos)=>[id,pos]));order.forEach((id,pos)=>{const name=Chapter20.names[id]||('Mapa '+(id+1));const defs=interiorDefinitionsForMap(id);if(filter&&!name.toLowerCase().includes(filter.toLowerCase())&&!defs.some(d=>d.label.toLowerCase().includes(filter.toLowerCase())||d.buildingName.toLowerCase().includes(filter.toLowerCase())))return;if(filter&&defs.some(d=>d.label.toLowerCase().includes(filter.toLowerCase())||d.buildingName.toLowerCase().includes(filter.toLowerCase())))expandedMapGroups.add(id);const group=document.createElement('div');group.className='mapgroup';const head=document.createElement('div');head.className='map-head-row';const b=document.createElement('button');b.className='mapitem'+(id===mapIndex&&!activeInterior?' selected':'');b.draggable=id!==0;b.innerHTML=`<strong>${String(pos+1).padStart(2,'0')} · ${name.replace(/</g,'&lt;')}</strong><small>${Geography24.sizes[id]?.[0]||'?'} × ${Geography24.sizes[id]?.[1]||'?'} tiles · ID ${id}</small>`;b.onclick=()=>selectMap(id);b.ondragstart=e=>{if(id===0){e.preventDefault();return}e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',String(id));b.classList.add('dragging')};b.ondragend=()=>b.classList.remove('dragging');b.ondragover=e=>{e.preventDefault();b.classList.add('drag-target')};b.ondragleave=()=>b.classList.remove('drag-target');b.ondrop=e=>{e.preventDefault();b.classList.remove('drag-target');const from=Number(e.dataTransfer.getData('text/plain'));if(!Number.isInteger(from)||from===id||from===0||id===0)return;const next=campaignOrder().filter(x=>x!==from),at=next.indexOf(id);next.splice(at,0,from);persistRouteOrder(next)};head.append(b);if(defs.length){const toggle=document.createElement('button');toggle.className='map-toggle';toggle.textContent=expandedMapGroups.has(id)?'▾':'▸';toggle.title='Mostrar ou ocultar interiores';toggle.onclick=()=>{if(expandedMapGroups.has(id))expandedMapGroups.delete(id);else expandedMapGroups.add(id);drawMapList($('mapSearch').value)};head.append(toggle)}group.append(head);if(defs.length&&expandedMapGroups.has(id)){const sub=document.createElement('div');sub.className='interior-submenu';defs.forEach(def=>{const ib=document.createElement('button');ib.className='interioritem'+(activeInterior?.mapId===id&&activeInterior?.roomId===def.roomId?' selected':'');ib.textContent='↳ '+def.label;ib.title='Editar interior de '+def.buildingName;ib.onclick=()=>selectInterior(id,def);sub.append(ib)});group.append(sub)}mapList.append(group)});$('mapCount').textContent=order.length+' mapas · arraste para mudar a ordem · clique na seta para ver interiores'}
function selectMap(i){if(i<0||i>=states.length)return;activeInterior=null;interiorState=null;interiorDrag=null;interiorSelectedIndex=-1;interiorUndoStack=[];interiorRedoStack=[];$('selectionTools').style.display='block';$('interiorEditorTools').classList.remove('visible');mapIndex=i;expandedMapGroups.add(i);undoStack=[];redoStack=[];updateHistoryButtons();selected=null;pending=null;tool='select';$('selectTool').classList.add('active');drawMapList($('mapSearch').value);renderAssets(activeTab);render();updateSelectionPanel();say('Mapa carregado do runtime atual: '+Chapter20.names[i])}
function assetCard(label,kind,detail,draw,search,sub=''){const q=document.createElement('button');q.className='asset';q.draggable=true;q.dataset.search=(label+' '+search).toLowerCase();const c=document.createElement('canvas');c.width=64;c.height=64;const cx=c.getContext('2d');cx.imageSmoothingEnabled=false;draw(cx,c);const span=document.createElement('span');span.textContent=label;q.append(c,span);if(sub){const sm=document.createElement('small');sm.textContent=sub;q.append(sm)}const arm=()=>{pending={type:kind,...detail};tool=kind==='terrain'?'paint':'place';$('selectTool').classList.toggle('active',tool==='select');say(kind==='terrain'?'Pincel '+label+' selecionado. Pinte no mapa.':'Clique ou arraste '+label+' para o mapa.')};q.onclick=arm;q.ondragstart=e=>{arm();e.dataTransfer.setData('text/plain','lacos-asset')};bank.append(q)}
function importedCard(asset,mode){const q=document.createElement('button');q.className='asset';q.draggable=!!mode;const im=new Image();im.className='asset-preview';im.src=asset.url;im.alt=asset.name;im.loading='lazy';const span=document.createElement('span');span.textContent=asset.display_name||asset.name;const badge=document.createElement('small');badge.textContent=asset.category+' · '+asset.rom_name+' · '+(asset.source_engine||'Asset Vault');q.title=(asset.relative_path||'')+' · '+(asset.quality||'');q.append(im,span,badge);const arm=()=>{if(!mode){if(asset.category==='Tilesets e terrenos'&&asset.width>64&&asset.height>64){openAtlasCrop(asset);return}say('Prévia de referência. Para usar este arquivo, recorte um elemento individual do atlas.');return}if(mode==='interior-asset'){if(!activeInterior){say('Abra primeiro um interior na lista de mapas.','bad');return}pendingInteriorAsset=asset;setInteriorTool('asset');say('Asset selecionado para o interior: '+asset.name+'. Clique no cômodo para posicioná-lo.','good');return}pending={type:mode,asset};tool='place';$('selectTool').classList.remove('active');say('Asset de '+asset.rom_name+' selecionado. Clique ou arraste para inserir: '+asset.name)};q.onclick=arm;if(mode)q.ondragstart=e=>{arm();e.dataTransfer.setData('text/plain','lacos-asset')};bank.append(q)}
function assetMode(asset){if(asset.category==='Personagens de cenário'||asset.category==='Treinadores')return 'imported-person';if(asset.category==='Pokémon')return 'imported-pokemon';if(asset.category==='Construções')return 'imported-building';if(asset.category==='Objetos e decoração'||asset.category==='Efeitos visuais')return 'imported-object';if(asset.category==='Tilesets e terrenos')return asset.width>0&&asset.height>0&&asset.width<=64&&asset.height<=64?'imported-tile':null;return null}
function assetMatches(asset,filter){const text=(`${asset.name} ${asset.display_name||''} ${asset.file_name} ${asset.relative_path} ${asset.category} ${asset.rom_name}`).toLowerCase(),needle=filter||'',source=$('assetSourceFilter')?.value||'';if(needle&&!text.includes(needle))return false;if(!source)return true;const meta=(asset.rom_name+' '+asset.source_engine+' '+asset.relative_path).toLowerCase();if(source==='firered')return meta.includes('firered')||meta.includes('fire red')||meta.includes('bpre');if(source==='emerald')return meta.includes('emerald')||meta.includes('bpee');if(source==='hypercutter')return meta.includes('hypercutter');if(source==='pokecompdumper')return meta.includes('pokecompdumper');if(source==='lacos')return asset.platform==='LOCAL'||meta.includes('pokemon lacos')||meta.includes('interior kit')||meta.includes('local/');return asset.platform!=='LOCAL'&&!['firered','fire red','bpre','emerald','bpee','hypercutter','pokecompdumper','pokemon lacos original interior kit'].some(k=>meta.includes(k))}
function renderAssets(tab){if(activeInterior&&tab==='terrain'){say('Terrenos externos não são aplicados dentro de casas. Use a aba Interiores para pintar pisos e paredes.','bad');tab='interiors'}activeTab=tab;document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));bank.innerHTML='';bank.classList.toggle('presets',tab==='presets');$('assetSourceFilter').style.display=tab==='presets'?'none':'block';const filter=$('assetSearch').value.trim().toLowerCase();if(tab==='terrain'){$('assetHelp').textContent='Miniaturas reais do renderizador do jogo. Clique para pintar; selecione um tile no mapa para mover ou excluir.';for(const [id,label] of Object.entries(terrainNames)){if(filter&&!label.toLowerCase().includes(filter))continue;assetCard(label,'terrain',{tile:id},(c)=>drawTerrainPreview(id,c,canvas),id,'Terreno nativo')}const atlases=assetCatalog.filter(a=>a.category==='Tilesets e terrenos'&&assetMatches(a,filter));for(const a of atlases)importedCard(a,assetMode(a));return}
 if(tab==='people'){$('assetHelp').textContent='NPCs nativos e sprites de overworld/trainer extraídos das ROMs importadas.';const ids=Object.keys(RomArt14.characters||{}).filter(k=>/^\d+$/.test(k)).sort((a,b)=>Number(a)-Number(b)),names={};Chapter20.people.forEach(list=>(list||[]).forEach(p=>{if(p.actor!=null&&!names[p.actor])names[p.actor]=p.name}));for(const id of ids){const label=names[id]||('Personagem #'+id);if(filter&&!(`${label} ${id}`).toLowerCase().includes(filter))continue;assetCard(label,'people',{actor:Number(id),name:label},c=>RomArt14.actor(c,Number(id),32,54,'down',false,1.2),id,'Biblioteca nativa')}for(const a of assetCatalog.filter(a=>['Personagens de cenário','Treinadores'].includes(a.category)&&assetMatches(a,filter)))importedCard(a,'imported-person');return}
 if(tab==='buildings'){$('assetHelp').textContent='Construções nativas e imagens classificadas como construções/objetos nas ROMs importadas.';for(const [id,im] of Object.entries(RomArt14.buildings||{})){const label=({home:'Casa',lab:'Laboratório',shop:'Loja',heal:'Centro Pokémon',gym:'Ginásio'})[id]||id;if(filter&&!(`${label} ${id}`).toLowerCase().includes(filter))continue;assetCard(label,'building',{art:id,name:label},c=>{const scale=Math.min(58/im.width,58/im.height);c.drawImage(im,(64-im.width*scale)/2,(64-im.height*scale)/2,im.width*scale,im.height*scale)},id,'Biblioteca nativa')}for(const a of assetCatalog.filter(a=>['Construções','Objetos e decoração'].includes(a.category)&&assetMatches(a,filter)))importedCard(a,a.category==='Construções'?'imported-building':'imported-object');for(const a of assetCatalog.filter(a=>a.category==='Tilesets e terrenos'&&a.width>64&&a.height>64&&assetMatches(a,filter)))importedCard(a,null);return}
 if(tab==='interiors'){$('assetHelp').textContent=activeInterior?'Móveis e decoração: clique para inserir. Pisos e paredes: clique/arraste para pintar.':'Abra um interior na lista de mapas para inserir assets nesta biblioteca.';const choices=assetCatalog.filter(a=>['Construções','Objetos e decoração','Tilesets e terrenos'].includes(a.category)&&!((a.relative_path||'').includes('/backgrounds/')||(a.relative_path||'').includes('/previews/'))&&assetMatches(a,filter));if(!choices.length){const msg=document.createElement('div');msg.className='panel-sub';msg.textContent='Nenhum asset de interior encontrado. Clique em Atualizar acervo ou importe uma ROM.';bank.append(msg);return}for(const a of choices){const large=a.width>64||a.height>64;importedCard(a,large?null:'interior-asset')}return}
 if(tab==='presets'){$('assetHelp').textContent=activeInterior?'Ambientes completos substituem a decoração e o fundo; fragmentos são adicionados ao cenário atual sem apagar o que já existe.':'Abra um interior na lista à esquerda para aplicar um ambiente ou inserir um fragmento.';const entries=Object.entries(INTERIOR_PRESETS||{}),fragments=Object.entries(INTERIOR_FRAGMENTS||{});if(!entries.length&&!fragments.length){const msg=document.createElement('div');msg.className='panel-sub';msg.textContent='Kit de composições não encontrado. Confira a pasta LOCAL do Asset Vault e clique em Atualizar acervo.';bank.append(msg);return}const section=label=>{const h=document.createElement('div');h.className='interior-preset-section';h.textContent=label;bank.append(h)};const cardFor=(id,item,kind)=>{const preview=assetCatalog.find(a=>a.name===item.preview_asset);const card=document.createElement('button');card.className='interior-preset';card.disabled=!activeInterior;const img=document.createElement('img');img.alt=item.name||id;img.loading='lazy';if(preview)img.src=preview.url;const copy=document.createElement('div');const title=document.createElement('strong');title.textContent=item.name||id;const desc=document.createElement('small');desc.textContent=item.description||'Composição pronta de interior.';const meta=document.createElement('em');meta.textContent=(item.objects||[]).length+' elementos · '+(kind==='fragment'?'adiciona sem substituir':'ambiente completo');copy.append(title,desc,meta);card.append(img,copy);card.onclick=()=>kind==='fragment'?applyInteriorFragment(id):applyInteriorPreset(id);bank.append(card)};if(entries.length){section('Ambientes completos');for(const [id,item] of entries)cardFor(id,item,'preset')}if(fragments.length){section('Fragmentos para montar');for(const [id,item] of fragments)cardFor(id,item,'fragment')}return}
 if(tab==='pokemon'){$('assetHelp').textContent='Sprites Pokémon nativos e espécies exportadas pelo Hypercutter/ROMs importadas.';for(const [id,frames] of Object.entries(RomArt14.monsters||{}).sort((a,b)=>Number(a[0])-Number(b[0]))){const label='Pokémon #'+String(id).padStart(3,'0');if(filter&&!(`${label} ${id}`).toLowerCase().includes(filter))continue;const q=document.createElement('button');q.className='asset';q.draggable=true;const im=new Image();im.src=frames[0];im.className='asset-preview';const span=document.createElement('span');span.textContent=label;q.append(im,span);const arm=()=>{pending={type:'pokemon',actor:1000+Number(id),name:label};tool='place';$('selectTool').classList.remove('active');say('Clique ou arraste '+label+' para o mapa.')};q.onclick=arm;q.ondragstart=e=>{arm();e.dataTransfer.setData('text/plain','lacos-asset')};bank.append(q)}for(const a of assetCatalog.filter(a=>a.category==='Pokémon'&&assetMatches(a,filter)))importedCard(a,'imported-pokemon');return}
 if(tab==='rom'){$('assetHelp').textContent='Acervo unificado: imagens extraídas de cada ROM importada. Atualize após executar Hypercutter/PokeCompDumper no modo avançado.';if(!assetCatalog.length){const msg=document.createElement('div');msg.className='panel-sub';msg.textContent='Nenhuma imagem encontrada. Use Importar ROM no topo para adicionar FireRed/Emerald. O editor também indexa automaticamente exportações do Hypercutter e PokeCompDumper.';bank.append(msg);return}for(const a of assetCatalog.filter(a=>assetMatches(a,filter)))importedCard(a,assetMode(a));return}}
async function refreshAssetCatalog(){try{const res=await fetch('/api/assets',{cache:'no-store'});if(!res.ok)throw Error('Falha ao consultar o Asset Vault.');const data=await res.json();assetCatalog=Array.isArray(data.assets)?data.assets:[];if($('assetCount'))$('assetCount').textContent=assetCatalog.length+' imagem(ns) no Asset Vault';renderAssets(activeTab)}catch(e){if($('assetCount'))$('assetCount').textContent='Não foi possível consultar o Asset Vault';console.warn(e)}}

function showModal(id){$(id).style.display='flex'}
function hideModal(id){$(id).style.display='none'}
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>hideModal(b.dataset.close));
document.querySelectorAll('.modal-backdrop').forEach(m=>m.addEventListener('click',e=>{if(e.target===m)hideModal(m.id)}));

async function loadLibraryInfo(){
 try{
  const res=await fetch('/api/library',{cache:'no-store'}),data=await res.json();
  if(!res.ok||!data.ok)throw Error(data.error||'Não foi possível consultar o Asset Vault.');
  const s=data.summary||{};
  $('librarySummary').innerHTML=`<strong>${Number(s.total||0).toLocaleString('pt-BR')} imagens catalogadas</strong> · ${(s.sources||[]).length} fonte(s) · ${Number(s.duplicate_groups||0)} grupo(s) duplicado(s)<br><small>${data.vault_path||''}</small>`;
  $('librarySources').innerHTML='';
  for(const source of (s.sources||[])){
   const row=document.createElement('div');row.className='library-source';
   row.textContent=`${source.platform} · ${source.rom_folder} · ${source.source_engine} · ${source.count} imagem(ns)`;
   $('librarySources').append(row);
  }
  const engines=data.engines||{},hc=engines.hypercutter||{},pcd=engines.pokecompdumper||{};
  $('engineStatus').textContent=`Hypercutter: ${hc.installed?'instalado':'não configurado'} · PokeCompDumper: ${pcd.installed?'instalado':'não configurado'}`;
  $('installHypercutter').style.display=hc.installed?'none':'inline-block';
 }catch(e){$('librarySummary').textContent='Falha ao consultar a biblioteca: '+e.message}
}
$('openLibrary').onclick=()=>{showModal('libraryModal');loadLibraryInfo()};$('connectionsBtn').onclick=openConnections;$('saveConnections').onclick=saveConnections;
$('openVaultFolder').onclick=async()=>{
 try{const res=await fetch('/api/open-vault',{method:'POST',headers:{'X-Lacos-Token':TOKEN}});const data=await res.json();if(!res.ok||!data.ok)throw Error(data.error||'Não foi possível abrir a pasta.');say(data.message,'good')}
 catch(e){say(e.message,'bad')}
};
$('libraryReindex').onclick=async()=>{try{say('Reindexando o Asset Vault…');const r=await fetch('/api/reindex',{method:'POST',headers:{'Content-Type':'application/json','X-Lacos-Token':TOKEN},body:'{}'});const d=await r.json();if(!r.ok||!d.ok)throw Error(d.error||'Falha na reindexação');await refreshAssetCatalog();await loadLibraryInfo();say(`Acervo atualizado: ${d.assets_count} imagens.`, 'good')}catch(e){say('Não foi possível atualizar o acervo: '+e.message,'bad')}};
function chooseRomFile(){$('romFile').click()}
$('pickRom').onclick=chooseRomFile;$('libraryImport').onclick=chooseRomFile;
$('installHypercutter').onclick=async()=>{
 try{
  const res=await fetch('/api/install-hypercutter',{method:'POST',headers:{'X-Lacos-Token':TOKEN}});
  const data=await res.json();if(!res.ok||!data.ok)throw Error(data.error||'Não foi possível iniciar o instalador.');
  say(data.message,'good');
 }catch(e){say('Instalação do Hypercutter: '+e.message,'bad')}
};
$('romFile').onchange=async()=>{
 const file=$('romFile').files?.[0];if(!file)return;
 if(file.size>64*1024*1024){say('A ROM excede o limite de 64 MB.','bad');$('romFile').value='';return}
 say(`Importando ${file.name}. A extração inicial pode levar alguns minutos…`);
 $('pickRom').disabled=true;$('libraryImport').disabled=true;
 try{
  const res=await fetch('/api/import-rom',{method:'POST',headers:{'Content-Type':'application/octet-stream','X-Lacos-Token':TOKEN,'X-Rom-Filename':encodeURIComponent(file.name)},body:file});
  const data=await res.json();if(!res.ok||!data.ok)throw Error(data.error||'Falha ao importar a ROM.');
  await refreshAssetCatalog();await loadLibraryInfo();renderAssets('rom');
  hideModal('libraryModal');
  say(data.message+(data.pcd_session?.instructions?' Instruções PokeCompDumper: '+data.pcd_session.instructions:''),'good');
  if(data.pcd_session?.instructions)console.info('Instruções PokeCompDumper:',data.pcd_session.instructions);
 }catch(e){say('Não foi possível importar a ROM: '+e.message,'bad')}
 finally{$('pickRom').disabled=false;$('libraryImport').disabled=false;$('romFile').value=''}
};

$('resizeMap').onclick=()=>{
 if(activeInterior){say('Você está editando um interior. Selecione o mapa externo para redimensioná-lo.','bad');return}const st=states[mapIndex];if(!st)return;
 $('resizeWidth').value=st.terrain[0].length;$('resizeHeight').value=st.terrain.length;
 showModal('resizeModal');
};
$('confirmResize').onclick=()=>{
 if(activeInterior){say('Selecione o mapa externo antes de redimensionar.','bad');return}const st=states[mapIndex],w=Number($('resizeWidth').value),h=Number($('resizeHeight').value),fill=$('resizeFill').value;
 const oldH=st.terrain.length,oldW=st.terrain[0].length;
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<oldW||h<oldH||w>120||h>120){say(`Informe dimensões entre ${oldW}×${oldH} e 120×120. Esta ferramenta aumenta sem cortar o mapa existente.`,'bad');return}
 checkpoint();
 const expanded=st.terrain.map(row=>row.concat(Array(w-oldW).fill(fill)));
 for(let y=oldH;y<h;y++)expanded.push(Array(w).fill(fill));
 st.terrain=expanded;selected=null;render();updateSelectionPanel();hideModal('resizeModal');
 say(`Mapa ampliado para ${w}×${h}. Clique em Aplicar ao Pokémon Laços para gravar.`,'good');
};

const newMapEncounterDefaults={
 forest:{habitat:'grass',set:'forest',min:2,max:5},
 meadow:{habitat:'grass',set:'forest',min:3,max:6},
 coast:{habitat:'sand',set:'coast',min:5,max:8},
 cave:{habitat:'mineral',set:'cave',min:8,max:12},
 volcano:{habitat:'earth',set:'volcano',min:10,max:15},
 city:{habitat:'grass',set:'mixed',min:3,max:7},
 plain:{habitat:'grass',set:'forest',min:2,max:5}
};
function syncNewMapEncounterControls(){
 const enabled=$('newMapEncounters').checked;
 for(const id of ['newMapHabitat','newMapEncounterSet','newMapMinLevel','newMapMaxLevel'])$(id).disabled=!enabled;
}
function setNewMapEncounterDefaults(){
 const d=newMapEncounterDefaults[$('newMapTheme').value]||newMapEncounterDefaults.forest;
 $('newMapHabitat').value=d.habitat;$('newMapEncounterSet').value=d.set;
 $('newMapMinLevel').value=d.min;$('newMapMaxLevel').value=d.max;
 syncNewMapEncounterControls();
}
$('newMapTheme').onchange=setNewMapEncounterDefaults;
$('newMapEncounters').onchange=syncNewMapEncounterControls;
$('newMap').onclick=()=>{
 if(activeInterior){say('Selecione o mapa externo antes de inserir uma nova rota.','bad');return}const list=Geography24.portals(mapIndex)||[],neighbors=list.filter(p=>Number.isInteger(p.map)&&p.map>=0&&p.map<Chapter20.names.length);
 const select=$('newMapNeighbor');select.innerHTML='';
 for(const p of neighbors){const option=document.createElement('option');option.value=String(p.map);option.textContent=Chapter20.names[p.map]+' · saída '+p.side;option.dataset.side=p.side;select.append(option)}
 if(!neighbors.length){say('Este mapa não possui uma saída conectada para inserir uma nova área. Escolha uma rota com conexão.','bad');return}
 $('newMapName').value='Nova área';$('newMapWidth').value=32;$('newMapHeight').value=24;
 $('newMapEncounters').checked=true;setNewMapEncounterDefaults();
 showModal('newMapModal');
};
document.querySelectorAll('[data-interior-tool]').forEach(b=>b.onclick=()=>setInteriorTool(b.dataset.interiorTool));
$('saveInterior').onclick=saveInterior;
$('interiorObjectSelect').onchange=()=>{if(activeInterior&&interiorState){const v=$('interiorObjectSelect').value;interiorSelectedIndex=v==='native'?-1:Number(v);$('deleteInteriorObject').disabled=!v;$('clearInteriorAction').disabled=!interiorState.objects?.[Number(v)]?.interaction_point;refreshInteriorCollisionControl();refreshInteriorInteractionControl();drawInterior()}};
$('interiorInteractionType').onchange=()=>{if(!activeInterior||!interiorState)return;const o=interiorState.objects?.[Number($('interiorObjectSelect').value)];if(!o||['background','tile'].includes(o.type))return;const before=cloneInteriorState218(interiorState),v=$('interiorInteractionType').value;if(v==='auto')delete o.interaction_type;else{o.interaction_type=v;o.interactable=true}recordInteriorUndo218(before);refreshInteriorObjectSelect();$('interiorObjectSelect').value=String(interiorSelectedIndex>=0?interiorSelectedIndex:Number($('interiorObjectSelect').value));refreshInteriorInteractionControl();drawInterior();say('Evento ao interagir atualizado. Defina também o ponto A para controlar onde o personagem ativa a ação.','good')};
$('interiorCollisionMode').onchange=()=>{if(!activeInterior||!interiorState)return;const i=Number($('interiorObjectSelect').value),o=interiorState.objects?.[i];if(!o||o.type==='background')return;if($('interiorCollisionMode').value==='auto')delete o.collision_mode;else o.collision_mode=$('interiorCollisionMode').value;if(interiorAssetMode212(o)==='none'){const clear=new Set(interiorAssetCells212(o,interiorState.w,interiorState.h).map(([x,y])=>y*interiorState.w+x));interiorState.manualBlocks=(interiorState.manualBlocks||[]).filter(v=>!clear.has(v))}repairInteriorCollision45(interiorState.baseCollision,interiorState);drawInterior();say('Colisão do asset atualizada em toda a área ocupada. Salve o interior no Pokémon Laços.','good')};
if($('addInteriorObject'))$('addInteriorObject').onclick=addInteriorObject;$('deleteInteriorObject').onclick=deleteInteriorObject;$('clearInteriorAction').onclick=clearInteriorAction;
$('confirmNewMap').onclick=async()=>{
 const name=$('newMapName').value.trim(),neighbor=Number($('newMapNeighbor').value),w=Number($('newMapWidth').value),h=Number($('newMapHeight').value);
 if(!name||!Number.isInteger(w)||!Number.isInteger(h)||w<10||h<10||w>120||h>120){say('Informe nome e dimensões válidas (10 a 120 tiles).','bad');return}
 const fromList=Geography24.portals(mapIndex)||[],toList=Geography24.portals(neighbor)||[];
 const fromPortal=fromList.find(p=>p.map===neighbor),toPortal=toList.find(p=>p.map===mapIndex);
 if(!fromPortal||!toPortal){say('A conexão entre os mapas mudou. Recarregue a campanha e tente novamente.','bad');return}
 const opposite={W:'E',E:'W',N:'S',S:'N'},entrySide=opposite[fromPortal.side],exitSide=opposite[toPortal.side];
 const limit=(side)=>side==='W'||side==='E'?h:w;
 const entryP=Math.floor(limit(entrySide)/2),exitP=Math.floor(limit(exitSide)/2);
 const mode=$('newMapMode').value,theme=mode==='empty'?'plain':$('newMapTheme').value;
 $('confirmNewMap').disabled=true;say('Gerando e conectando o novo mapa…');
 try{
  const res=await fetch('/api/create-map',{method:'POST',headers:{'Content-Type':'application/json','X-Lacos-Token':TOKEN},
   body:JSON.stringify({name,width:w,height:h,theme,seed:Math.floor(Math.random()*2147483647),
    encounters:{enabled:$('newMapEncounters').checked,preset:$('newMapEncounterSet').value,habitatTile:$('newMapHabitat').value,minLevel:Number($('newMapMinLevel').value),maxLevel:Number($('newMapMaxLevel').value)},
    runtimeBaseCount:Number(globalThis.LacosWorldCreatorRuntime44?.baseCount??Chapter20.names.length),insertBetween:{from:mapIndex,to:neighbor,entrySide,exitSide,entryP,exitP,fromSide:fromPortal.side,fromP:fromPortal.p,toSide:toPortal.side,toP:toPortal.p}})});
  const data=await res.json();if(!res.ok||!data.ok)throw Error(data.error||'Não foi possível criar o mapa.');
  hideModal('newMapModal');say(data.message+' Recarregando o editor…','good');setTimeout(()=>location.reload(),900);
 }catch(e){say('Falha ao criar mapa: '+e.message,'bad')}
 finally{$('confirmNewMap').disabled=false}
};

let cropAsset=null,cropImage=null,cropStart=null,cropRect=null;
const cropCanvas=$('cropCanvas'),cropCtx=cropCanvas.getContext('2d');
function snapCropRect(rect){if(!$('cropSnap').checked)return rect;const g=Math.max(1,Number($('cropGridSize').value)||16),x=Math.max(0,Math.floor(rect.x/g)*g),y=Math.max(0,Math.floor(rect.y/g)*g),right=Math.min(cropCanvas.width,Math.max(x+g,Math.ceil((rect.x+rect.w)/g)*g)),bottom=Math.min(cropCanvas.height,Math.max(y+g,Math.ceil((rect.y+rect.h)/g)*g));return{x,y,w:right-x,h:bottom-y}}
function redrawCrop(){
 if(!cropImage)return;
 cropCtx.clearRect(0,0,cropCanvas.width,cropCanvas.height);cropCtx.drawImage(cropImage,0,0);
 if($('cropSnap').checked){const g=Math.max(1,Number($('cropGridSize').value)||16);if(g>1){cropCtx.save();cropCtx.strokeStyle='#ffe28c44';cropCtx.lineWidth=1;for(let x=0;x<=cropCanvas.width;x+=g){cropCtx.beginPath();cropCtx.moveTo(x+.5,0);cropCtx.lineTo(x+.5,cropCanvas.height);cropCtx.stroke()}for(let y=0;y<=cropCanvas.height;y+=g){cropCtx.beginPath();cropCtx.moveTo(0,y+.5);cropCtx.lineTo(cropCanvas.width,y+.5);cropCtx.stroke()}cropCtx.restore()}}
 if(cropRect){cropCtx.save();cropCtx.fillStyle='#07111688';cropCtx.fillRect(0,0,cropCanvas.width,cropCanvas.height);cropCtx.clearRect(cropRect.x,cropRect.y,cropRect.w,cropRect.h);cropCtx.drawImage(cropImage,cropRect.x,cropRect.y,cropRect.w,cropRect.h,cropRect.x,cropRect.y,cropRect.w,cropRect.h);cropCtx.strokeStyle='#ffe28c';cropCtx.lineWidth=Math.max(2,cropCanvas.width/500);cropCtx.strokeRect(cropRect.x,cropRect.y,cropRect.w,cropRect.h);cropCtx.restore()}
}
function cropPoint(e){const r=cropCanvas.getBoundingClientRect();return{x:Math.max(0,Math.min(cropCanvas.width,(e.clientX-r.left)*cropCanvas.width/r.width)),y:Math.max(0,Math.min(cropCanvas.height,(e.clientY-r.top)*cropCanvas.height/r.height))}}
function updateCropInfo(){if(!cropRect)return;$('cropInfo').textContent=`Seleção: ${Math.round(cropRect.w)}×${Math.round(cropRect.h)} px${$('cropSnap').checked?' · grade '+$('cropGridSize').value+' px':''}`}
function openAtlasCrop(asset){
 cropAsset=asset;cropRect=null;cropStart=null;$('cropSnap').checked=true;$('cropGridSize').value='16';$('cropName').value=(asset.name||'Asset').replace(/[_-]+/g,' ').slice(0,48);
 $('cropCategory').value='Construções';$('cropInfo').textContent=`${asset.rom_name} · ${asset.width}×${asset.height} px · grade 16 px ativada`;
 cropImage=new Image();cropImage.onload=()=>{cropCanvas.width=cropImage.naturalWidth;cropCanvas.height=cropImage.naturalHeight;redrawCrop();showModal('cropModal')};
 cropImage.onerror=()=>say('Não foi possível carregar o atlas selecionado.','bad');cropImage.src=asset.url;
}
$('cropSnap').onchange=()=>{if(cropRect)cropRect=snapCropRect(cropRect);redrawCrop();updateCropInfo()};$('cropGridSize').onchange=()=>{if(cropRect)cropRect=snapCropRect(cropRect);redrawCrop();updateCropInfo()};
cropCanvas.addEventListener('pointerdown',e=>{if(!cropImage)return;cropCanvas.setPointerCapture(e.pointerId);cropStart=cropPoint(e);cropRect={x:cropStart.x,y:cropStart.y,w:1,h:1};redrawCrop()});
cropCanvas.addEventListener('pointermove',e=>{if(!cropStart)return;const p=cropPoint(e);cropRect={x:Math.min(cropStart.x,p.x),y:Math.min(cropStart.y,p.y),w:Math.abs(cropStart.x-p.x),h:Math.abs(cropStart.y-p.y)};redrawCrop()});
cropCanvas.addEventListener('pointerup',e=>{if(!cropStart)return;const p=cropPoint(e);cropRect={x:Math.min(cropStart.x,p.x),y:Math.min(cropStart.y,p.y),w:Math.abs(cropStart.x-p.x),h:Math.abs(cropStart.y-p.y)};cropStart=null;cropRect=snapCropRect(cropRect);redrawCrop();updateCropInfo()});
$('saveCrop').onclick=async()=>{
 if(!cropAsset||!cropRect||cropRect.w<4||cropRect.h<4){say('Selecione uma área maior no atlas antes de salvar.','bad');return}
 cropRect=snapCropRect(cropRect);const out=document.createElement('canvas');out.width=Math.max(1,Math.round(cropRect.w));out.height=Math.max(1,Math.round(cropRect.h));
 out.getContext('2d').imageSmoothingEnabled=false;out.getContext('2d').drawImage(cropImage,Math.round(cropRect.x),Math.round(cropRect.y),out.width,out.height,0,0,out.width,out.height);
 const payload={asset_id:cropAsset.id,name:$('cropName').value.trim()||'Asset recortado',category:$('cropCategory').value,png:out.toDataURL('image/png')};
 $('saveCrop').disabled=true;
 try{
  const res=await fetch('/api/save-crop',{method:'POST',headers:{'Content-Type':'application/json','X-Lacos-Token':TOKEN},body:JSON.stringify(payload)});
  const data=await res.json();if(!res.ok||!data.ok)throw Error(data.error||'Falha ao salvar recorte');
  hideModal('cropModal');await refreshAssetCatalog();renderAssets(payload.category==='Construções'?'buildings':payload.category==='Personagens de cenário'?'people':'terrain');
  say(data.message+' O asset já está disponível na biblioteca.','good');
 }catch(e){say('Não foi possível salvar o recorte: '+e.message,'bad')}
 finally{$('saveCrop').disabled=false}
};

const refreshAssetsButton=$('refreshAssets');if(refreshAssetsButton)refreshAssetsButton.onclick=refreshAssetCatalog;
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>renderAssets(b.dataset.tab));
$('apply').onclick=async()=>{if(activeInterior){say('Você está editando um interior. Use Salvar interior no Pokémon Laços.','bad');return}const st=states[mapIndex];$('apply').disabled=true;say('Aplicando terreno, NPCs, construções e assets importados ao jogo…');try{const res=await fetch('/api/apply',{method:'POST',headers:{'Content-Type':'application/json','X-Lacos-Token':TOKEN},body:JSON.stringify({index:mapIndex,runtimeBaseCount:Number(globalThis.LacosWorldCreatorRuntime44?.baseCount??Chapter20.names.length),name:Chapter20.names[mapIndex],terrain:st.terrain,portals:(Geography24.portals(mapIndex)||[]).map(p=>({side:p.side,p:p.p})),people:st.people,buildings:st.buildings,customTiles:st.customTiles,assetData})});const data=await res.json();if(!res.ok||!data.ok)throw Error(data.error||'Falha ao aplicar');say(data.message+' Backups criados. Feche e reabra o jogo para carregar.','good')}catch(e){say('Não foi possível aplicar: '+e.message,'bad')}finally{$('apply').disabled=false}};
async function init(){try{await Promise.all([RomArt14.ready,ExternalArt11.ready,ExtraArt12.ready,WorldTextureReady10,NaturalGrass12.ready]);if(window.LACOS_MAP_SPRITES_READY)await LACOS_MAP_SPRITES_READY;states=mapNames().map((_,i)=>stateFromRuntime(i));if(!states.length)throw Error('O jogo não retornou mapas da campanha.');drawMapList();render();updateSelectionPanel();updateHistoryButtons();say('Mapa carregado. Consultando a biblioteca de assets…','good');try{renderAssets('terrain')}catch(assetError){console.warn('A biblioteca de terrenos não carregou:',assetError)}await refreshAssetCatalog();say('Renderizador gráfico carregado. Os mapas vêm do runtime atual do Pokémon Laços.','good')}catch(e){say('Falha ao carregar o jogo: '+e.message,'bad');console.error(e)}}
init();
})();
</script></body></html>'''
    return page.replace("__GAME_SCRIPTS__","globalThis.LACOS_EDITOR_MODE=true;globalThis.LACOS_EDITOR_BASE=\'/game/\';\n"+bundled).replace("__TOKEN__", "__TOKEN_PLACEHOLDER__").replace("__INTERIOR_PRESETS__", json.dumps(interior_presets, ensure_ascii=False))


def _import_rom_into_vault(app_root: Path, filename: str, raw: bytes) -> dict:
    if not raw or len(raw) > 64 * 1024 * 1024:
        raise ValueError("A ROM precisa ter conteúdo e no máximo 64 MB.")
    suffix = Path(filename).suffix.lower()
    if suffix not in {".gba", ".nds"}:
        raise ValueError("Formato não reconhecido. Selecione uma ROM .gba ou .nds.")
    from core.romcore import detect_rom, extract_rom
    from core.asset_vault import index_rom_visual_assets, index_all_vault_assets, vault_summary
    from core.integrations import find_hypercutter, run_hypercutter, prepare_pcd_session
    vault = Path(app_root).resolve() / "POKEMON_ASSET_VAULT"
    vault.mkdir(parents=True, exist_ok=True)
    incoming = vault / "_ROM_SOURCES"
    incoming.mkdir(parents=True, exist_ok=True)
    temp = incoming / ("upload_" + uuid.uuid4().hex[:10] + suffix)
    temp.write_bytes(raw)
    try:
        info = detect_rom(temp)
        if info.platform not in {"GBA", "NDS"}:
            raise ValueError("Não consegui identificar esta ROM como GBA ou Nintendo DS.")
        source_rom = incoming / (info.sha256 + suffix)
        if source_rom.exists():
            temp.unlink(missing_ok=True)
        else:
            temp.replace(source_rom)
        display_name = str(info.title or Path(filename).stem or "ROM")[:80]
        extracted = extract_rom(source_rom, display_name, vault, progress=None, scan_lz77=True)
        rom_dir = Path(extracted.get("folder") or "").resolve()
        if not rom_dir.is_dir():
            raise RuntimeError("A extração terminou, mas a pasta da ROM não foi localizada.")
        visual = index_rom_visual_assets(vault, rom_dir, source_id=info.sha256, platform=info.platform)
        hypercutter = {"status": "not_installed"}
        if info.platform == "GBA":
            hc = find_hypercutter()
            if hc:
                try:
                    hypercutter = run_hypercutter(source_rom, rom_dir, info.sha256, vault, engine_path=hc)
                    visual = index_rom_visual_assets(vault, rom_dir, source_id=info.sha256, platform=info.platform)
                except Exception as exc:
                    hypercutter = {"status": "error", "message": f"{type(exc).__name__}: {exc}"}
        pcd_session = None
        if info.platform == "GBA":
            try:
                pcd_session = prepare_pcd_session(rom_dir, source_rom, display_name)
            except Exception:
                pcd_session = None
        all_indexed = index_all_vault_assets(vault)
        summary = vault_summary(vault)
        return {
            "ok": True, "title": display_name, "platform": info.platform,
            "game_code": info.game_code, "base_game": info.base_game,
            "rom_folder": str(rom_dir), "source_rom": str(source_rom),
            "sha256": info.sha256, "extraction_status": extracted.get("status"),
            "technical_assets": extracted.get("assets", 0),
            "visual_images": visual.get("files_seen", 0),
            "vault_images": all_indexed.get("total_images", 0),
            "vault_sources": summary.get("sources", []),
            "hypercutter": hypercutter.get("status"),
            "hypercutter_message": hypercutter.get("message", ""),
            "pcd_session": pcd_session,
            "message": (
                f"{display_name} importada. {visual.get('files_seen', 0)} imagem(ns) indexadas nesta ROM. "
                + ("Hypercutter executado. " if hypercutter.get("status") in {"completed", "success"} else
                   "Hypercutter não instalado; a extração visual especializada ainda precisa ser configurada. ")
                + ("Sessão PokeCompDumper preparada. " if pcd_session else "")
                + f"Asset Vault: {all_indexed.get('total_images', 0)} imagem(ns)."
            ),
        }
    finally:
        temp.unlink(missing_ok=True)


def _ensure_worldcreator44_tags(html: str) -> str:
    """Ensure the World Creator custom-map data/runtime are loaded after Map Library 4.3."""
    runtime43 = re.search(
        r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*map-runtime43\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>',
        html, re.IGNORECASE,
    )
    if not runtime43:
        raise ValueError("Não encontrei map-runtime43.js para registrar os mapas World Creator.")
    tail = html[runtime43.end():]
    if not re.search(r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*mapas-worldcreator44\.js', tail, re.IGNORECASE):
        html = html[:runtime43.end()] + '\n<script src="mapas-worldcreator44.js?v=2.8.4"></script>' + html[runtime43.end():]
    maps_tag = re.search(
        r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*mapas-worldcreator44\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>',
        html, re.IGNORECASE,
    )
    if not maps_tag:
        raise ValueError("Não foi possível incluir mapas-worldcreator44.js.")
    tail = html[maps_tag.end():]
    if not re.search(r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*map-runtime44\.js', tail, re.IGNORECASE):
        html = html[:maps_tag.end()] + '\n<script src="map-runtime44.js?v=2.8.4"></script>' + html[maps_tag.end():]
    return html


def ensure_worldcreator_encounter_runtime(game_root: Path) -> dict:
    """Migrate existing World Creator maps and install encounter support when the editor opens."""
    game_root = Path(game_root).resolve()
    maps_path = game_root / "mapas-worldcreator44.js"
    if not maps_path.is_file():
        return {"ok": True, "migrated": 0, "message": "Nenhum mapa World Creator personalizado para migrar."}
    wild_map_path = game_root / "wild-map.js"
    runtime_path = game_root / "map-runtime44.js"
    index_path = game_root / "index.html"
    if not wild_map_path.is_file() or not index_path.is_file():
        return {"ok": False, "migrated": 0, "message": "Arquivos de runtime de encontros não encontrados."}
    maps = _read_worldcreator_maps44(maps_path)
    migrated = 0
    for record in maps:
        if not isinstance(record.get("encounters"), dict):
            record["encounters"] = _default_worldcreator_encounters_for_existing_map(record)
            if record["encounters"].get("enabled") and record.get("terrain"):
                _ensure_encounter_habitat_tiles(record["terrain"], record["encounters"]["habitatTiles"][0])
            migrated += 1
    maps_js = "globalThis.LACOS_MAPAS_WORLDCREATOR44 = " + _safe_json(maps) + ";\n"
    runtime_js = _worldcreator_runtime44_script()
    old_wild = wild_map_path.read_bytes()
    wild_js = _patch_wild_map_encounter_habitats(old_wild.decode("utf-8-sig", errors="replace"))
    old_index = index_path.read_bytes()
    html = _ensure_worldcreator44_tags(old_index.decode("utf-8-sig"))
    html = _bust_script_cache(html, "mapas-worldcreator44.js", hashlib.sha256(maps_js.encode("utf-8")).hexdigest()[:12])
    html = _bust_script_cache(html, "map-runtime44.js", hashlib.sha256(runtime_js.encode("utf-8")).hexdigest()[:12])
    html = _bust_script_cache(html, "wild-map.js", hashlib.sha256(wild_js.encode("utf-8")).hexdigest()[:12])
    old_runtime = runtime_path.read_bytes() if runtime_path.exists() else None
    old_maps = maps_path.read_bytes()
    new_index = html.encode("utf-8")
    new_maps = maps_js.encode("utf-8")
    new_runtime = runtime_js.encode("utf-8")
    new_wild = wild_js.encode("utf-8")
    changes = []
    for path, old, new in (
        (maps_path, old_maps, new_maps),
        (runtime_path, old_runtime, new_runtime),
        (wild_map_path, old_wild, new_wild),
        (index_path, old_index, new_index),
    ):
        if old != new:
            changes.append((path, old, new))
    if not changes:
        return {"ok": True, "migrated": migrated, "message": "Runtime de encontros já está atualizado."}
    stamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    written = []
    try:
        for path, old, new in changes:
            if old is not None:
                shutil.copy2(path, path.with_name(path.name + f".backup-{stamp}"))
            temp = path.with_suffix(path.suffix + ".tmp")
            temp.write_bytes(new)
            temp.replace(path)
            written.append((path, old))
    except Exception:
        for path, old in reversed(written):
            if old is None:
                path.unlink(missing_ok=True)
            else:
                path.write_bytes(old)
        raise
    return {"ok": True, "migrated": migrated,
            "message": f"Suporte a encontros instalado; {migrated} mapa(s) antigo(s) migrado(s)."}


def _worldcreator_runtime45_script() -> str:
    return r"""'use strict';
(()=>{
 try{
  const clone=v=>JSON.parse(JSON.stringify(v));
  const opposite={W:'E',E:'W',N:'S',S:'N'};
  const total=Chapter20.names.length;
  const basePortals=Geography24.portals.bind(Geography24);
  const sizes=Geography24.sizes;
  const edge=(m,side,p,inset=0)=>side==='W'?[inset,p]:side==='E'?[sizes[m][0]-1-inset,p]:side==='N'?[p,inset]:[p,sizes[m][1]-1-inset];
  const derive=()=>{
   const out=[],seen=new Set();let cur=0,prev=-1;
   while(Number.isInteger(cur)&&cur>=0&&cur<total&&!seen.has(cur)&&out.length<total){
    out.push(cur);seen.add(cur);
    const next=(basePortals(cur)||[]).filter(p=>Number.isInteger(p.map)&&p.map>=0&&p.map<total&&p.map!==prev&&!seen.has(p.map));
    if(next.length!==1)break;prev=cur;cur=next[0].map;
   }
   for(let i=0;i<total;i++)if(!seen.has(i))out.push(i);
   return out;
  };
  const defaultOrder=derive();
  const raw=globalThis.LACOS_WORLD_CREATOR_ROUTE_ORDER45||{};
  let order=Array.isArray(raw.order)?raw.order.slice():defaultOrder.slice();
  const validOrder=order.length<=total&&order.every(n=>Number.isInteger(n)&&n>=0&&n<total)&&new Set(order).size===order.length;
  if(!validOrder)order=defaultOrder.slice();
  // A map added after the last reorder is inserted using its stable from/to IDs.
  const wcMaps=Array.isArray(globalThis.LACOS_MAPAS_WORLDCREATOR44)?globalThis.LACOS_MAPAS_WORLDCREATOR44:[];
  const baseCount=Number(globalThis.LacosWorldCreatorRuntime44?.baseCount??total);
  for(let i=0;i<wcMaps.length;i++){
   const id=baseCount+i;if(id>=total||order.includes(id))continue;
   const link=wcMaps[i]?.insertBetween||{},a=order.indexOf(link.from),b=order.indexOf(link.to);
   if(a>=0&&b===a+1)order.splice(b,0,id);else if(a>=0)order.splice(a+1,0,id);else order.push(id);
  }
  for(let i=0;i<total;i++)if(!order.includes(i))order.push(i);
  const sideData={};
  for(let pos=0;pos<defaultOrder.length;pos++){
   const id=defaultOrder[pos],prev=defaultOrder[pos-1],next=defaultOrder[pos+1],list=basePortals(id)||[];
   const incoming=pos>0?list.find(p=>p.map===prev):null;
   const outgoing=pos<defaultOrder.length-1?list.find(p=>p.map===next):null;
   let inSide=incoming?.side||(outgoing?opposite[outgoing.side]:null);
   let outSide=outgoing?.side||(incoming?opposite[incoming.side]:null);
   if(!inSide)inSide='W';if(!outSide||outSide===inSide)outSide=Object.keys(opposite).find(k=>k!==inSide&&k!==opposite[inSide])||'E';
   const w=sizes[id]?.[0]||32,h=sizes[id]?.[1]||24;
   const center=(side)=>side==='W'||side==='E'?Math.floor(h/2):Math.floor(w/2);
   sideData[String(id)]={
    in:{side:inSide,p:incoming?.p??center(inSide)},
    out:{side:outSide,p:outgoing?.p??center(outSide),requiredGate:outgoing?.requiredGate||null}
   };
  }
  for(const [id,q] of Object.entries(raw.sides||{}))if(Number.isInteger(Number(id))&&q&&typeof q==='object'){
   const old=sideData[id]||{};sideData[id]={in:{...(old.in||{}),...(q.in||{})},out:{...(old.out||{}),...(q.out||{})}};
  }
  // Custom maps carry their own two edge mouths; preserve those even on a first load.
  wcMaps.forEach((m,i)=>{
   const id=baseCount+i,link=m?.insertBetween||{};
   if(id>=total)return;
   if(!sideData[String(id)])sideData[String(id)]={in:{side:link.entrySide||'W',p:link.entryP||12},out:{side:link.exitSide||'E',p:link.exitP||12}};
  });
  const validSide=s=>['W','E','N','S'].includes(s);
  const normalize=(id,which)=>{
   const q=sideData[String(id)]?.[which]||{},w=sizes[id]?.[0]||32,h=sizes[id]?.[1]||24;
   let side=validSide(q.side)?q.side:(which==='in'?'W':'E');
   const limit=side==='W'||side==='E'?h:w;
   let p=Number.isInteger(q.p)?q.p:Math.floor(limit/2);p=Math.max(1,Math.min(limit-2,p));
   return {side,p,requiredGate:q.requiredGate||null};
  };
  const portalOverrides=new Map();
  for(let i=0;i<order.length;i++){
   const id=order[i],prev=i>0?order[i-1]:null,next=i<order.length-1?order[i+1]:null,list=[];
   if(prev!==null){const a=normalize(id,'in'),b=normalize(prev,'out');list.push({side:a.side,p:a.p,map:prev,target:edge(prev,b.side,b.p,1),requiredGate:b.requiredGate||undefined});}
   if(next!==null){const a=normalize(id,'out'),b=normalize(next,'in');list.push({side:a.side,p:a.p,map:next,target:edge(next,b.side,b.p,1),requiredGate:a.requiredGate||undefined});}
   portalOverrides.set(id,list);
  }
  Geography24.portals=m=>clone(portalOverrides.get(m)||basePortals(m));
  Geography24.transition=(m,x,y)=>{for(const p of Geography24.portals(m)){const [ex,ey]=Geography24.edge(m,p.side,p.p);const hit=(p.side==='W'||p.side==='E')?x===ex&&Math.abs(y-ey)<=1:y===ey&&Math.abs(x-ex)<=1;if(hit)return{map:p.map,x:p.target[0],y:p.target[1],requiredGate:p.requiredGate||null};}return null;};
  Chapter20.transition=(m,x,y)=>Geography24.transition(m,x,y);
  const originalNames=globalThis.LacosWorldCreatorRoute45?.originalNames||Chapter20.names.slice();
  const routePattern=/^(?:Cópia\s*[—-]\s*)?Rota\s+\d+\s*(?:[—-]\s*(.*))?$/i;
  let routeNumber=0;
  order.forEach(id=>{
   const original=originalNames[id]||Chapter20.names[id]||('Área '+(id+1)),match=routePattern.exec(original),isCustom=id>=baseCount;
   if(match||isCustom){routeNumber++;let desc=(match?.[1]||original.replace(/^Rota\s+\d+\s*/i,'')).trim();if(!desc||desc==='—')desc='Nova área';Chapter20.names[id]='Rota '+String(routeNumber).padStart(2,'0')+' — '+desc;}
   else Chapter20.names[id]=original;
  });
  globalThis.LacosWorldCreatorRoute45={order:order.slice(),defaultOrder:defaultOrder.slice(),sides:clone(sideData),baseCount,total,originalNames:clone(originalNames)};
  console.info('World Creator Route 4.5: ordem da campanha aplicada ('+order.length+' mapas).');
 }catch(e){console.error('World Creator Route 4.5: não foi possível aplicar a ordem da campanha.',e);globalThis.LacosWorldCreatorRoute45={error:String(e)};}
})();"""


def _ensure_worldcreator45_tags(html: str) -> str:
    html = _ensure_worldcreator44_tags(html)
    marker = re.search(r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*map-runtime44\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>', html, re.IGNORECASE)
    if not marker:
        raise ValueError("Não encontrei map-runtime44.js para posicionar a ordem da campanha.")
    tail = html[marker.end():]
    if not re.search(r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*mapas-ordem45\.js', tail, re.IGNORECASE):
        html = html[:marker.end()] + '\n<script src="mapas-ordem45.js?v=2.8.4"></script>' + html[marker.end():]
    data_tag = re.search(r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*mapas-ordem45\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>', html, re.IGNORECASE)
    tail = html[data_tag.end():]
    if not re.search(r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*map-runtime45\.js', tail, re.IGNORECASE):
        html = html[:data_tag.end()] + '\n<script src="map-runtime45.js?v=2.8.4"></script>' + html[data_tag.end():]
    return html


def _read_route_config45(path: Path) -> dict:
    if not path.is_file(): return {}
    raw=path.read_text(encoding="utf-8-sig",errors="replace")
    m=re.search(r"globalThis\.LACOS_WORLD_CREATOR_ROUTE_ORDER45\s*=\s*",raw)
    if not m:return {}
    data,_=json.JSONDecoder().raw_decode(raw[m.end():].lstrip())
    return data if isinstance(data,dict) else {}


def _write_route_config45(path: Path, config: dict) -> None:
    path.parent.mkdir(parents=True,exist_ok=True)
    content="globalThis.LACOS_WORLD_CREATOR_ROUTE_ORDER45 = "+_safe_json(config)+";\n"
    temp=path.with_suffix(path.suffix+".tmp");temp.write_text(content,encoding="utf-8");temp.replace(path)


def reorder_campaign_maps(game_root: Path, payload: dict) -> dict:
    game_root=Path(game_root).resolve();ensure_worldcreator_campaign_order45(game_root);order=payload.get("order");sides=payload.get("sides") or {}
    if not isinstance(order,list) or not order or len(order)>120 or any(type(x) is not int for x in order):
        raise ValueError("A nova ordem dos mapas é inválida.")
    if order[0]!=0: raise ValueError("Vila Aurora precisa continuar como ponto inicial da campanha.")
    if len(set(order))!=len(order): raise ValueError("A ordem contém mapas repetidos.")
    if any(x<0 or x>=120 for x in order): raise ValueError("Há um identificador de mapa inválido.")
    expected=int(payload.get("totalCount") or len(order))
    if expected!=len(order) or set(order)!=set(range(expected)):
        raise ValueError("A lista de mapas mudou. Recarregue o editor antes de reordenar.")
    clean_sides={}
    for key,value in sides.items():
        if not str(key).isdigit() or int(key) not in order or not isinstance(value,dict): continue
        clean={}
        for which in ("in","out"):
            q=value.get(which)
            if not isinstance(q,dict):continue
            side=q.get("side");p=q.get("p")
            if side not in {"N","S","E","W"} or type(p) is not int or not 0<=p<=120: continue
            clean[which]={"side":side,"p":p}
            if q.get("requiredGate"):clean[which]["requiredGate"]=str(q["requiredGate"])[:80]
        clean_sides[str(int(key))]=clean
    config={"order":order,"sides":clean_sides}
    path=game_root/"mapas-ordem45.js";index=game_root/"index.html"
    if not index.is_file():raise FileNotFoundError("index.html não encontrado na pasta do Pokémon Laços.")
    old_config=path.read_bytes() if path.exists() else None;old_index=index.read_bytes();runtime_path=game_root/"map-runtime45.js";old_runtime=runtime_path.read_bytes() if runtime_path.exists() else None
    html=_ensure_worldcreator45_tags(old_index.decode("utf-8-sig"))
    data_js="globalThis.LACOS_WORLD_CREATOR_ROUTE_ORDER45 = "+_safe_json(config)+";\n"
    runtime_js=_worldcreator_runtime45_script()
    html=_bust_script_cache(html,"mapas-ordem45.js",hashlib.sha256(data_js.encode()).hexdigest()[:12])
    html=_bust_script_cache(html,"map-runtime45.js",hashlib.sha256(runtime_js.encode()).hexdigest()[:12])
    stamp=datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    try:
        if old_config is not None:shutil.copy2(path,path.with_name(path.name+f".backup-{stamp}"))
        if old_runtime is not None:shutil.copy2(runtime_path,runtime_path.with_name(runtime_path.name+f".backup-{stamp}"))
        shutil.copy2(index,index.with_name(index.name+f".backup-{stamp}"))
        _write_route_config45(path,config)
        (game_root/"map-runtime45.js").write_text(runtime_js,encoding="utf-8")
        temp=index.with_suffix(".html.tmp");temp.write_text(html,encoding="utf-8");temp.replace(index)
    except Exception:
        if old_config is None:path.unlink(missing_ok=True)
        else:path.write_bytes(old_config)
        if old_runtime is None:runtime_path.unlink(missing_ok=True)
        else:runtime_path.write_bytes(old_runtime)
        index.write_bytes(old_index)
        raise
    return {"ok":True,"message":"Ordem da campanha atualizada. Os IDs internos dos mapas foram preservados; rotas e conexões foram reorganizadas.","order":order}


def ensure_worldcreator_campaign_order45(game_root: Path) -> dict:
    game_root=Path(game_root).resolve();index=game_root/"index.html"
    if not index.is_file():return {"ok":False,"message":"index.html não encontrado."}
    maps_path=game_root/"mapas-worldcreator44.js"
    runtime_path=game_root/"map-runtime44.js"
    order_path=game_root/"mapas-ordem45.js"
    runtime45_path=game_root/"map-runtime45.js"
    if not maps_path.exists():maps_path.write_text("globalThis.LACOS_MAPAS_WORLDCREATOR44 = [];\n",encoding="utf-8")
    runtime44=_worldcreator_runtime44_script()
    runtime45=_worldcreator_runtime45_script()
    if not order_path.exists():order_path.write_text("globalThis.LACOS_WORLD_CREATOR_ROUTE_ORDER45 = {};\n",encoding="utf-8")
    old_index=index.read_bytes();html=_ensure_worldcreator45_tags(old_index.decode("utf-8-sig"))
    html=_ensure_campaign_override_after_runtime(html,"2.8.4")
    html=_bust_script_cache(html,"map-runtime44.js",hashlib.sha256(runtime44.encode()).hexdigest()[:12])
    html=_bust_script_cache(html,"map-runtime45.js",hashlib.sha256(runtime45.encode()).hexdigest()[:12])
    old_runtime=runtime_path.read_bytes() if runtime_path.exists() else None
    old_runtime45=runtime45_path.read_bytes() if runtime45_path.exists() else None
    changed=html.encode()!=old_index or old_runtime!=runtime44.encode() or old_runtime45!=runtime45.encode()
    if not changed:return {"ok":True,"changed":False}
    stamp=datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    if old_runtime is not None:shutil.copy2(runtime_path,runtime_path.with_name(runtime_path.name+f".backup-{stamp}"))
    if old_runtime45 is not None:shutil.copy2(runtime45_path,runtime45_path.with_name(runtime45_path.name+f".backup-{stamp}"))
    if html.encode()!=old_index:shutil.copy2(index,index.with_name(index.name+f".backup-{stamp}"))
    runtime_path.write_text(runtime44,encoding="utf-8");runtime45_path.write_text(runtime45,encoding="utf-8")
    if html.encode()!=old_index:
        temp=index.with_suffix(".html.tmp");temp.write_text(html,encoding="utf-8");temp.replace(index)
    return {"ok":True,"changed":True}



def _patch_chapter20_interior_assets290(source: str) -> str:
    marker = "WORLD_CREATOR_INTERIOR_ASSETS_290"
    if marker in source:
        return source
    anchor_re = re.compile(r"\n\s*function render\(\)\{if\(!room10\|\|!isRoom\(room10\.id\)\)return;if\(renderNative21\(\)\)return;")
    anchor_match = anchor_re.search(source)
    if not anchor_match:
        raise ValueError("Não encontrei o ponto de renderização dos interiores de história para inserir assets.")
    js = r"""
// WORLD_CREATOR_INTERIOR_ASSETS_290 — imported props are drawn over the original room art.
const __wcInteriorImages290=new Map();
function __wcInteriorImage290(ref){
 if(!ref)return null;
 let im=__wcInteriorImages290.get(ref);
 if(im)return im;
 im=new Image();__wcInteriorImages290.set(ref,im);
 im.onload=()=>{if(room10&&Story20.isRoom(room10.id))render()};
 im.src=new URL(ref+'?v=2.9.0',document.baseURI).href;
 return im;
}
function __wcDrawInteriorProp290(c,o,x,y,t){c.save();c.fillStyle='#725b43';c.strokeStyle='#332c24';if(o.type==='plant'){c.fillStyle='#386d48';c.beginPath();c.arc(x+t/2,y+t*.42,t*.31,0,Math.PI*2);c.fill();c.fillStyle='#8a6847';c.fillRect(x+t*.42,y+t*.62,t*.16,t*.28)}else if(o.type==='table'||o.type==='counter'){c.fillRect(x+t*.1,y+t*.3,t*.8,t*.45);c.fillStyle='#c79b62';c.fillRect(x+t*.06,y+t*.2,t*.88,t*.2)}else if(o.type==='chair'){c.fillRect(x+t*.25,y+t*.2,t*.5,t*.18);c.fillRect(x+t*.25,y+t*.38,t*.15,t*.5);c.fillRect(x+t*.6,y+t*.38,t*.15,t*.5)}else if(o.type==='bookshelf'){c.fillRect(x+t*.1,y+t*.1,t*.8,t*.8);c.fillStyle='#d7ae73';for(let n=0;n<3;n++)c.fillRect(x+t*(.2+n*.22),y+t*.2,t*.12,t*.6)}else if(o.type==='computer'){c.fillRect(x+t*.12,y+t*.1,t*.76,t*.55);c.fillStyle='#8dc2c5';c.fillRect(x+t*.2,y+t*.18,t*.6,t*.38)}else if(o.type==='sofa'){c.fillRect(x+t*.08,y+t*.28,t*.84,t*.5);c.fillRect(x+t*.16,y+t*.12,t*.68,t*.25);c.fillStyle='#c87970';c.fillRect(x+t*.2,y+t*.32,t*.6,t*.35)}else if(o.type==='lamp'){c.fillRect(x+t*.44,y+t*.42,t*.12,t*.48);c.fillStyle='#e9d18d';c.beginPath();c.arc(x+t/2,y+t*.28,t*.24,Math.PI,0);c.fill()}else if(o.type==='pot'){c.fillRect(x+t*.25,y+t*.52,t*.5,t*.36);c.fillStyle='#386d48';c.fillRect(x+t*.45,y+t*.12,t*.1,t*.45)}else if(o.type==='balls'){c.fillStyle='#fff';c.beginPath();c.arc(x+t*.35,y+t*.62,t*.18,0,Math.PI*2);c.fill();c.fillStyle='#e05c52';c.beginPath();c.arc(x+t*.65,y+t*.62,t*.18,0,Math.PI*2);c.fill()}else{c.fillRect(x+t*.18,y+t*.18,t*.64,t*.64)}c.restore()}
const __wcRenderNative21Base290=renderNative21;
renderNative21=function(){
 const ok=__wcRenderNative21Base290();if(!ok)return ok;
 const d=native21(),r=d?.room;if(!d||!r)return ok;
 const c=$('interior-canvas').getContext('2d'),cw=c.canvas.width,ch=c.canvas.height,k=Math.min(cw/r.w,ch/r.h),ox=(cw-r.w*k)/2,oy=(ch-r.h*k)/2;
 for(const o of d.objects||[]){if(o.sprite_ref){const im=__wcInteriorImage290(o.sprite_ref);if(im&&im.complete&&im.naturalWidth){const w=Number(o.w_px)||32,h=Number(o.h_px)||32;c.imageSmoothingEnabled=false;c.drawImage(im,ox+(o.x+.5)*k-w*k/64,oy+(o.y+1)*k-h*k/32,w*k/32,h*k/32)}}else if(o.actor==null)__wcDrawInteriorProp290(c,o,ox+o.x*k,oy+o.y*k,k)}
 return ok;
};
const __wcRenderStoryRoomBase290=render;
render=function(){
 __wcRenderStoryRoomBase290();
 if(!room10||!Story20.isRoom(room10.id))return;
 const d=native21(),r=d?.room;if(r)return;
 const q=d||roomDefs[room10.id];if(!q)return;
 const c=$('interior-canvas').getContext('2d'),tile=48;
 for(const o of q.objects||[]){if(o.sprite_ref){const im=__wcInteriorImage290(o.sprite_ref);if(im&&im.complete&&im.naturalWidth){const w=Number(o.w_px)||32,h=Number(o.h_px)||32;c.imageSmoothingEnabled=false;c.drawImage(im,o.x*tile+(tile-w)/2,o.y*tile+tile-h+(Number(o.offset_y)||0),w,h)}}else if(o.actor==null)__wcDrawInteriorProp290(c,o,o.x*tile,o.y*tile,tile)}
};
/* END_WORLD_CREATOR_INTERIOR_ASSETS_290 */
"""
    return source[:anchor_match.start()] + "\n" + js + source[anchor_match.start():]


def _patch_chapter20_interior_assets295(source: str) -> str:
    marker="WORLD_CREATOR_INTERIOR_ASSETS_295"
    if marker in source:return source
    source=re.sub(r"\n// WORLD_CREATOR_INTERIOR_ASSETS_(?:290|295).*?/\* END_WORLD_CREATOR_INTERIOR_ASSETS_(?:290|295) \*/\n", "\n", source, flags=re.S)
    anchor_re=re.compile(r"\n\s*function render\(\)\{if\(!room10\|\|!isRoom\(room10\.id\)\)return;if\(renderNative21\(\)\)return;")
    match=anchor_re.search(source)
    if not match:raise ValueError("Não encontrei o ponto de renderização dos interiores de história para inserir o kit visual 2.9.5.")
    js=r"""
// WORLD_CREATOR_INTERIOR_ASSETS_295 — original furniture, painted tiles and full-room backgrounds.
const __wcInteriorImages295=new Map();
function __wcInteriorImage295(ref){if(!ref)return null;let im=__wcInteriorImages295.get(ref);if(im)return im;im=new Image();__wcInteriorImages295.set(ref,im);im.onload=()=>{if(room10&&Story20.isRoom(room10.id))render()};im.src=new URL(ref+'?v=2.9.5',document.baseURI).href;return im;}
function __wcDrawInteriorObjects295(c,objects,ox,oy,k,fullW,fullH){
 const list=objects||[];
 for(const o of list){if(o.type!=='background'||!o.sprite_ref)continue;const im=__wcInteriorImage295(o.sprite_ref);if(im&&im.complete&&im.naturalWidth){c.imageSmoothingEnabled=false;c.drawImage(im,ox+(Number(o.x)||0)*k,oy+(Number(o.y)||0)*k,fullW,fullH)}}
 for(const o of list){if(o.type==='background')continue;if(o.sprite_ref){const im=__wcInteriorImage295(o.sprite_ref);if(im&&im.complete&&im.naturalWidth){const w=Number(o.w_px)||32,h=Number(o.h_px)||32;c.imageSmoothingEnabled=false;c.drawImage(im,ox+(o.x+.5)*k-w*k/64,oy+(o.y+1)*k-h*k/32,w*k/32,h*k/32)}}else if(o.actor==null&&o.type!=='tile'){const x=ox+o.x*k,y=oy+o.y*k,t=k;c.save();c.fillStyle='#725b43';c.strokeStyle='#332c24';c.lineWidth=Math.max(1,t/16);if(o.type==='plant'){c.fillStyle='#386d48';c.beginPath();c.arc(x+t/2,y+t*.42,t*.31,0,Math.PI*2);c.fill();c.fillStyle='#8a6847';c.fillRect(x+t*.42,y+t*.62,t*.16,t*.28)}else if(o.type==='table'||o.type==='counter'){c.fillRect(x+t*.1,y+t*.3,t*.8,t*.45);c.fillStyle='#c79b62';c.fillRect(x+t*.06,y+t*.2,t*.88,t*.2)}else if(o.type==='chair'){c.fillRect(x+t*.25,y+t*.2,t*.5,t*.18);c.fillRect(x+t*.25,y+t*.38,t*.15,t*.5);c.fillRect(x+t*.6,y+t*.38,t*.15,t*.5)}else{c.fillRect(x+t*.18,y+t*.18,t*.64,t*.64)}c.restore()}}
}
function __wcDrawInteriorActors295(c,d,ox,oy,k){const p=RoomMotion203.position(),actors=(d.objects||[]).filter(o=>o.actor!=null).map(o=>({...o,id:o.actor,dir:'down',walking:false}));if(d.npc)actors.push({x:d.npc[0],y:d.npc[1],id:d.npc[2],dir:'down',walking:false});actors.push({...p,id:S.avatar===7?7:0,dir:'down',walking:false});actors.sort((a,b)=>a.y-b.y).forEach(o=>RomArt14.actor(c,o.id,ox+(o.x+.5)*k,oy+(o.y+1)*k,o.dir||'down',!!o.walking,k/16))}
const __wcRenderNative21Base295=renderNative21;
renderNative21=function(){const ok=__wcRenderNative21Base295();if(!ok)return ok;const d=native21(),r=d?.room;if(!d||!r)return ok;const c=$('interior-canvas').getContext('2d'),cw=c.canvas.width,ch=c.canvas.height,k=Math.min(cw/r.w,ch/r.h),ox=(cw-r.w*k)/2,oy=(ch-r.h*k)/2;__wcDrawInteriorObjects295(c,d.objects,ox,oy,k,r.w*k,r.h*k);__wcDrawInteriorActors295(c,d,ox,oy,k);return ok};
const __wcRenderStoryRoomBase295=render;
render=function(){__wcRenderStoryRoomBase295();if(!room10||!Story20.isRoom(room10.id))return;const d=native21(),r=d?.room;if(r)return;const q=d||roomDefs[room10.id];if(!q)return;const c=$('interior-canvas').getContext('2d'),tile=48;__wcDrawInteriorObjects295(c,q.objects,0,0,tile,c.canvas.width,c.canvas.height);__wcDrawInteriorActors295(c,q,0,0,tile)};
/* END_WORLD_CREATOR_INTERIOR_ASSETS_295 */
"""
    return source[:match.start()]+"\n"+js+source[match.start():]


def _upgrade_story_room_floor_semantics297(source: str) -> str:
    if "WORLD_CREATOR_FLOOR_COLLISION_299" in source or "WORLD_CREATOR_ASSET_COLLISION_212" in source: return source
    """Upgrade already-installed Story20 interior runtime guards.

    2.9.5 could add the rendering layer to a chapter20.js that already carried
    the 2.9.0 marker, but its early return skipped the newer walkability and
    interaction guards. Painted floor tiles are serialized as objects of type
    'tile'; they must remain passable and must never become dialogue targets.
    """
    current_valid = "function valid21(d,x,y){const r=d.room,w=r?.w||d.w||12,h=r?.h||d.h||7,collision=r?.collision||d.collision;return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<w&&y<h&&(!Array.isArray(collision)||collision[y*w+x]===0)&&!(d.objects||[]).some(o=>o.x===x&&o.y===y&&!['tile','background'].includes(o.type));}"
    legacy_valid_290 = "function valid21(d,x,y){const r=d.room,w=r?.w||d.w||12,h=r?.h||d.h||7,collision=r?.collision||d.collision;return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<w&&y<h&&(!Array.isArray(collision)||collision[y*w+x]===0)&&!(d.objects||[]).some(o=>o.x===x&&o.y===y);}"
    legacy_valid_simple = "function valid21(d,x,y){return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<d.room.w&&y<d.room.h&&d.room.collision[y*d.room.w+x]===0&&!d.objects.some(o=>o.x===x&&o.y===y);}"
    for legacy in (legacy_valid_290, legacy_valid_simple):
        if legacy in source:
            source = source.replace(legacy, current_valid, 1)
            break
    else:
        if current_valid not in source:
            raise ValueError("Não foi possível atualizar a colisão dos pisos em chapter20.js: variante valid21() desconhecida.")

    current_near = "function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;return (d.objects||[]).find(o=>!['bed','stairs','asset','tile','background','plant','table','chair','bookshelf','counter','computer','sofa','lamp','pot'].includes(o.type)&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}"
    safe_near = "function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;return (d.objects||[]).find(o=>(o.interactable===true||o.actor!=null||['tv','balls'].includes(o.type))&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}"
    legacy_near_variants = (
        "function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;return (d.objects||[]).find(o=>!['bed','stairs'].includes(o.type)&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}",
        "function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;return d.objects.find(o=>!['bed','stairs'].includes(o.type)&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}",
    )
    if safe_near in source:
        pass
    else:
        replaced = False
        for legacy in (current_near, *legacy_near_variants):
            if legacy in source:
                source = source.replace(legacy, safe_near, 1)
                replaced = True
                break
        if not replaced:
            raise ValueError("Não foi possível atualizar as interações dos interiores em chapter20.js: variante nearObject() desconhecida.")
    source = _upgrade_story_room_action_types219(source)
    return source


STORY_OBJECT_RENDERER_219 = r"""/* WORLD_CREATOR_STORY_OBJECT_RENDER_219 */
function __wcDrawInteriorObjects295(c,objects,ox,oy,k,fullW,fullH){
 const list=objects||[];
 for(const o of list){if(o.type!=='background'||!o.sprite_ref)continue;const im=__wcInteriorImage295(o.sprite_ref);if(im&&im.complete&&im.naturalWidth){c.imageSmoothingEnabled=false;c.drawImage(im,ox+(Number(o.x)||0)*k,oy+(Number(o.y)||0)*k,fullW,fullH)}}
 for(const o of list){if(o.type==='background'||o.actor!=null)continue;if(['tv','stairs','bed'].includes(o.type)&&room10&&Story20.isRoom(room10.id)&&!native21()?.custom)continue;if(o.sprite_ref){const im=__wcInteriorImage295(o.sprite_ref);if(im&&im.complete&&im.naturalWidth){const w=Math.max(1,Math.min(512,Number(o.w_px)||32)),h=Math.max(1,Math.min(512,Number(o.h_px)||32));c.imageSmoothingEnabled=false;c.drawImage(im,ox+(o.x+.5)*k-w*k/64,oy+(o.y+1)*k-h*k/32,w*k/32,h*k/32)}continue}if(o.type==='tile')continue;
  const w=Math.max(1,Math.min(512,Number(o.w_px)||32)),h=Math.max(1,Math.min(512,Number(o.h_px)||32)),x=ox+(o.x+.5)*k-w*k/64,y=oy+(o.y+1)*k-h*k/32;c.save();c.translate(x,y);c.scale(w*k/1024,h*k/1024);c.fillStyle='#725b43';c.strokeStyle='#332c24';c.lineWidth=1.5;
  if(o.type==='tv'){c.fillStyle='#34434a';c.fillRect(2,2,28,24);c.fillStyle='#75aebf';c.fillRect(5,5,22,17);c.fillStyle='#d8c17e';c.fillRect(7,18,8,2);c.fillStyle='#76583e';c.fillRect(10,27,12,3)}
  else if(o.type==='balls'){for(let i=0;i<2;i++){c.fillStyle=i?'#f1eadb':'#d65b50';c.beginPath();c.arc(11+i*11,18,7,0,Math.PI*2);c.fill();c.fillStyle='#34434a';c.fillRect(4+i*11,17,14,2)}}
  else if(o.type==='stairs'){c.fillStyle='#715f49';c.fillRect(2,2,28,28);for(let i=0;i<5;i++){c.fillStyle='#cfad7b';c.fillRect(4,4+i*5,24,3)}}
  else if(o.type==='bed'){c.fillStyle='#6c5342';c.fillRect(2,2,28,28);c.fillStyle='#fff1d4';c.fillRect(5,5,22,8);c.fillStyle='#ba7371';c.fillRect(5,14,22,14)}
  else if(o.type==='plant'){c.fillStyle='#386d48';c.beginPath();c.arc(16,13,10,0,Math.PI*2);c.fill();c.fillStyle='#8a6847';c.fillRect(13,20,6,9)}
  else if(o.type==='table'||o.type==='counter'){c.fillRect(3,9,26,15);c.fillStyle='#c79b62';c.fillRect(2,6,28,7)}
  else if(o.type==='chair'){c.fillRect(8,7,16,5);c.fillRect(8,12,5,15);c.fillRect(21,12,5,15)}
  else if(o.type==='bookshelf'){c.fillRect(3,3,26,26);c.fillStyle='#d7ae73';for(let n=0;n<3;n++)c.fillRect(6+n*7,6,4,19)}
  else if(o.type==='computer'){c.fillRect(4,4,24,17);c.fillStyle='#8dc2c5';c.fillRect(7,7,18,11);c.fillStyle='#76583e';c.fillRect(13,21,7,7)}
  else if(o.type==='sofa'){c.fillRect(2,9,28,15);c.fillRect(4,5,24,8);c.fillStyle='#c87970';c.fillRect(7,9,18,12)}
  else if(o.type==='lamp'){c.fillRect(14,15,4,13);c.fillStyle='#e9d18d';c.beginPath();c.arc(16,10,8,Math.PI,0);c.fill()}
  else if(o.type==='pot'){c.fillRect(8,17,16,11);c.fillStyle='#386d48';c.fillRect(14,5,4,14);c.fillRect(8,9,8,4)}
  else{c.fillRect(5,5,22,22)}c.restore();
 }
}
/* END_WORLD_CREATOR_STORY_OBJECT_RENDER_219 */"""
COMMON_OBJECT_RENDERER_219 = r"""/* WORLD_CREATOR_COMMON_OBJECT_RENDER_219 */
const __wcDrawCommonObjects295=(c,objects,ox,oy,k,fullW,fullH)=>{
 const list=objects||[];
 for(const o of list){if(o.type!=='background'||!o.sprite_ref)continue;const im=__wcInteriorImageCommon295(o.sprite_ref);if(im&&im.complete&&im.naturalWidth){c.imageSmoothingEnabled=false;c.drawImage(im,ox+(Number(o.x)||0)*k,oy+(Number(o.y)||0)*k,fullW,fullH)}}
 for(const o of list){if(o.type==='background'||o.actor!=null)continue;if(['tv','stairs','bed'].includes(o.type)&&room10&&!globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[(room10.map??S.map)+':'+room10.id])continue;if(o.sprite_ref){const im=__wcInteriorImageCommon295(o.sprite_ref);if(im&&im.complete&&im.naturalWidth){const w=Math.max(1,Math.min(512,Number(o.w_px)||32)),h=Math.max(1,Math.min(512,Number(o.h_px)||32));c.imageSmoothingEnabled=false;c.drawImage(im,ox+(o.x+.5)*k-w*k/64,oy+(o.y+1)*k-h*k/32,w*k/32,h*k/32)}continue}if(o.type==='tile')continue;
  const w=Math.max(1,Math.min(512,Number(o.w_px)||32)),h=Math.max(1,Math.min(512,Number(o.h_px)||32)),x=ox+(o.x+.5)*k-w*k/64,y=oy+(o.y+1)*k-h*k/32;c.save();c.translate(x,y);c.scale(w*k/1024,h*k/1024);c.fillStyle='#725b43';c.strokeStyle='#332c24';c.lineWidth=1.5;
  if(o.type==='tv'){c.fillStyle='#34434a';c.fillRect(2,2,28,24);c.fillStyle='#75aebf';c.fillRect(5,5,22,17);c.fillStyle='#d8c17e';c.fillRect(7,18,8,2);c.fillStyle='#76583e';c.fillRect(10,27,12,3)}
  else if(o.type==='balls'){for(let i=0;i<2;i++){c.fillStyle=i?'#f1eadb':'#d65b50';c.beginPath();c.arc(11+i*11,18,7,0,Math.PI*2);c.fill();c.fillStyle='#34434a';c.fillRect(4+i*11,17,14,2)}}
  else if(o.type==='stairs'){c.fillStyle='#715f49';c.fillRect(2,2,28,28);for(let i=0;i<5;i++){c.fillStyle='#cfad7b';c.fillRect(4,4+i*5,24,3)}}
  else if(o.type==='bed'){c.fillStyle='#6c5342';c.fillRect(2,2,28,28);c.fillStyle='#fff1d4';c.fillRect(5,5,22,8);c.fillStyle='#ba7371';c.fillRect(5,14,22,14)}
  else if(o.type==='plant'){c.fillStyle='#386d48';c.beginPath();c.arc(16,13,10,0,Math.PI*2);c.fill();c.fillStyle='#8a6847';c.fillRect(13,20,6,9)}
  else if(o.type==='table'||o.type==='counter'){c.fillRect(3,9,26,15);c.fillStyle='#c79b62';c.fillRect(2,6,28,7)}
  else if(o.type==='chair'){c.fillRect(8,7,16,5);c.fillRect(8,12,5,15);c.fillRect(21,12,5,15)}
  else if(o.type==='bookshelf'){c.fillRect(3,3,26,26);c.fillStyle='#d7ae73';for(let n=0;n<3;n++)c.fillRect(6+n*7,6,4,19)}
  else if(o.type==='computer'){c.fillRect(4,4,24,17);c.fillStyle='#8dc2c5';c.fillRect(7,7,18,11);c.fillStyle='#76583e';c.fillRect(13,21,7,7)}
  else if(o.type==='sofa'){c.fillRect(2,9,28,15);c.fillRect(4,5,24,8);c.fillStyle='#c87970';c.fillRect(7,9,18,12)}
  else if(o.type==='lamp'){c.fillRect(14,15,4,13);c.fillStyle='#e9d18d';c.beginPath();c.arc(16,10,8,Math.PI,0);c.fill()}
  else if(o.type==='pot'){c.fillRect(8,17,16,11);c.fillStyle='#386d48';c.fillRect(14,5,4,14);c.fillRect(8,9,8,4)}
  else{c.fillRect(5,5,22,22)}c.restore();
 }
};
/* END_WORLD_CREATOR_COMMON_OBJECT_RENDER_219 */"""

def _upgrade_story_room_object_rendering219(source: str) -> str:
    if "WORLD_CREATOR_STORY_OBJECT_RENDER_219" in source: return source
    pat=re.compile(r"function __wcDrawInteriorObjects295\(c,objects,ox,oy,k,fullW,fullH\)\{.*?\n\}",re.S)
    m=pat.search(source)
    if not m: raise ValueError("Não encontrei o renderizador de objetos dos interiores de história.")
    return source[:m.start()]+STORY_OBJECT_RENDERER_219+source[m.end():]


def _upgrade_story_room_action_types219(source: str) -> str:
    """Map editor-selected event types to existing Story20 campaign actions."""
    m=re.search(r"function service\(\)\{.*?(?=\n\s*function choose\()",source,re.S)
    if not m:
        raise ValueError("Não encontrei service() para mapear os eventos de interação do editor.")
    block=m.group(0)
    block=block.replace("if(o.type==='tv'){", "if(o.type==='tv'||o.interaction_type==='tv_news'){", 1)
    block=block.replace("if(o.type==='mother'){", "if(o.type==='mother'||o.interaction_type==='mother'){", 1)
    return source[:m.start()]+block+source[m.end():]


def _upgrade_common_room_object_rendering219(source: str) -> str:
    if "WORLD_CREATOR_COMMON_OBJECT_RENDER_219" in source: return source
    pat=re.compile(r"const __wcDrawCommonObjects295=.*?;\n(?=const __wcDrawCommonActors295=)",re.S)
    m=pat.search(source)
    if not m: raise ValueError("Não encontrei o renderizador de objetos dos interiores comuns.")
    return source[:m.start()]+COMMON_OBJECT_RENDERER_219+"\n"+source[m.end():]


def _upgrade_common_room_floor_semantics297(source: str) -> str:
    if "__wcNormalizeInteriorCollision299" in source: return source
    """Upgrade already-installed common-room collision guards."""
    current = "function roomPass10(x,y){const n=nativeRoom15(),q=roomConfig15(),collision=q.collision||n?.collision,w=q.w||n?.w,h=q.h||n?.h;if(Array.isArray(collision)&&w&&h)return x>=0&&x<w&&y>=0&&y<h&&collision[y*w+x]===0&&!(q.npc&&x===q.npc[0]&&y===q.npc[1])&&!(q.objects||[]).some(o=>o.x===x&&o.y===y&&!['tile','background'].includes(o.type));if(n)return x>=0&&x<n.w&&y>=0&&y<n.h&&n.collision[y*n.w+x]===0&&!(q.npc&&x===q.npc[0]&&y===q.npc[1]);return x>=1&&x<=10&&y>=3&&y<=6&&!(y===3&&(x<=2||x>=9))}"
    legacy_with_objects = "function roomPass10(x,y){const n=nativeRoom15(),q=roomConfig15(),collision=q.collision||n?.collision,w=q.w||n?.w,h=q.h||n?.h;if(Array.isArray(collision)&&w&&h)return x>=0&&x<w&&y>=0&&y<h&&collision[y*w+x]===0&&!(q.npc&&x===q.npc[0]&&y===q.npc[1])&&!(q.objects||[]).some(o=>o.x===x&&o.y===y);if(n)return x>=0&&x<n.w&&y>=0&&y<n.h&&n.collision[y*n.w+x]===0&&!(q.npc&&x===q.npc[0]&&y===q.npc[1]);return x>=1&&x<=10&&y>=3&&y<=6&&!(y===3&&(x<=2||x>=9))}"
    legacy_native_only = "function roomPass10(x,y){const n=nativeRoom15();if(n){const q=roomConfig15();return x>=0&&x<n.w&&y>=0&&y<n.h&&n.collision[y*n.w+x]===0&&!(x===q.npc[0]&&y===q.npc[1]);}return x>=1&&x<=10&&y>=3&&y<=6&&!(y===3&&(x<=2||x>=9))}"
    legacy_lacos_0501 = "function roomPass10(x,y){const n=nativeRoom15(),q=roomConfig15(),collision=q.collision||n?.collision,w=q.w||n?.w,h=q.h||n?.h;if(Array.isArray(collision)&&w&&h)return x>=0&&x<w&&y>=0&&y<h&&collision[y*w+x]===0&&!(q.npc&&x===q.npc[0]&&y===q.npc[1]);if(n)return x>=0&&x<n.w&&y>=0&&y<n.h&&n.collision[y*n.w+x]===0&&!(x===q.npc[0]&&y===q.npc[1]);return x>=1&&x<=10&&y>=3&&y<=6&&!(y===3&&(x<=2||x>=9))}"
    for legacy in (legacy_with_objects, legacy_native_only, legacy_lacos_0501):
        if legacy in source:
            source = source.replace(legacy, current, 1)
            break
    else:
        if current not in source:
            raise ValueError("Não foi possível atualizar a colisão dos pisos em interiors.js: variante roomPass10() desconhecida.")
    return source


def _upgrade_story_room_interactions211(source: str) -> str:
    """Only real NPCs and supported story fixtures can receive the E interaction."""
    safe_near = "function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;const allowed=new Set(['tv','balls','mother','professor','rival','neighbor','npc','stairs']);return (d.objects||[]).find(o=>o&&((o.actor!=null)||allowed.has(String(o.type||'').toLowerCase()))&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}"
    variants = (
        "function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;return (d.objects||[]).find(o=>(o.interactable===true||o.actor!=null||['tv','balls'].includes(o.type))&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}",
        "function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;return (d.objects||[]).find(o=>!['bed','stairs','asset','tile','background','plant','table','chair','bookshelf','counter','computer','sofa','lamp','pot'].includes(o.type)&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}",
        "function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;return (d.objects||[]).find(o=>!['bed','stairs'].includes(o.type)&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}",
        "function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;return d.objects.find(o=>!['bed','stairs'].includes(o.type)&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}",
    )
    if safe_near not in source:
        for old in variants:
            if old in source:
                source = source.replace(old, safe_near, 1)
                break
        else:
            if 'function nearObject()' in source and 'WORLD_CREATOR_INTERIORS_45' in source:
                raise ValueError("Não foi possível atualizar nearObject() para a lista estrita de interações.")

    generic = "dialogue([['Moradora','O rival foi ao laboratório do Professor Carvalho.','neighbor']]);"
    guarded = "if(o.actor==null&&!['neighbor','npc'].includes(String(o.type||'').toLowerCase()))return;dialogue([['Moradora','O rival foi ao laboratório do Professor Carvalho.','neighbor']]);"
    previous_guards = (
        "if(o.actor==null&&o.interactable!==true)return;dialogue([['Moradora','O rival foi ao laboratório do Professor Carvalho.','neighbor']]);",
        "if(o.actor==null&&!['neighbor','npc'].includes(String(o.type||'').toLowerCase()))return;dialogue([['Moradora','O rival foi ao laboratório do Professor Carvalho.','neighbor']]);",
    )
    if guarded not in source:
        for old in previous_guards:
            if old in source:
                source = source.replace(old, guarded, 1)
                break
        else:
            if generic in source:
                source = source.replace(generic, guarded, 1)
    return source


ASSET_COLLISION_RUNTIME_212 = "/* WORLD_CREATOR_ASSET_COLLISION_212 */\nfunction __wcAssetName212(o){return String(o?.asset_name||o?.name||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase()}\nfunction __wcAssetMode212(o){if(!o||typeof o!=='object')return 'none';const explicit=String(o.collision_mode||'').toLowerCase();if(['none','anchor','bottom','full','custom'].includes(explicit))return explicit;const n=__wcAssetName212(o),type=String(o.type||'').toLowerCase(),cat=String(o.asset_category||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase();if(type==='background')return 'none';const wall=/(^|[^a-z])(wall|parede|fence|barrier|muro)([^a-z]|$)/.test(n);if(wall)return 'full';if(type==='tile'||cat==='tilesets e terrenos'||/(^|[^a-z])(floor|piso|ground|wood_floor|rug|carpet|tapete|carpete|mat|doormat|chao)([^a-z]|$)/.test(n))return 'none';if(o.actor!=null)return 'anchor';if(/(^|[^a-z])(bed|cama|desk|mesa|table|computer|computador|bookshelf|estante|wardrobe|armario|sofa|couch|counter|balcao|cabinet|fridge|refrigerador|chair|cadeira|dresser|bancada)([^a-z]|$)/.test(n)||['bed','table','counter','chair','bookshelf','computer','sofa','stairs'].includes(type))return 'bottom';if(['tv','balls','mother','professor','rival','neighbor','stairs'].includes(type))return 'anchor';return 'none'}\nfunction __wcAssetCells212(o,w,h){if(!o||!Number.isInteger(o.x)||!Number.isInteger(o.y))return [];const iw=Math.max(1,Math.min(512,Number(o.w_px)||32)),ih=Math.max(1,Math.min(512,Number(o.h_px)||32)),x0=o.x*32+(32-iw)/2,y0=o.y*32+32-ih+(Number(o.offset_y)||0),eps=1e-7,minX=Math.ceil((x0-16)/32-eps),maxX=Math.ceil((x0+iw-16)/32-eps)-1,minY=Math.ceil((y0-16)/32-eps),maxY=Math.ceil((y0+ih-16)/32-eps)-1,out=[];for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++)if(x>=0&&y>=0&&x<w&&y<h)out.push([x,y]);if(!out.length&&o.x>=0&&o.y>=0&&o.x<w&&o.y<h)out.push([o.x,o.y]);return out}\nfunction __wcAssetMask212(o,w,h,mode){const footprint=__wcAssetCells212(o,w,h);if(mode==='none')return {footprint,solid:[]};if(mode==='full')return {footprint,solid:footprint};if(mode==='anchor')return {footprint,solid:footprint.some(p=>p[0]===o.x&&p[1]===o.y)?[[o.x,o.y]]:footprint.slice(-1)};if(mode==='custom'&&Array.isArray(o.collision_cells)){const solid=o.collision_cells.filter(p=>Array.isArray(p)&&p.length===2&&Number.isInteger(p[0])&&Number.isInteger(p[1])).map(p=>[o.x+p[0],o.y+p[1]]).filter(p=>p[0]>=0&&p[1]>=0&&p[0]<w&&p[1]<h);return {footprint,solid}}const bottom=footprint.reduce((m,p)=>Math.max(m,p[1]),-1);return {footprint,solid:footprint.filter(p=>p[1]===bottom)}}\nfunction __wcInteriorSurfaceWalkable299(o){return __wcAssetMode212(o)==='none'}\nglobalThis.__wcInteriorSurfaceWalkable299=__wcInteriorSurfaceWalkable299;\nglobalThis.__wcNormalizeInteriorCollision299=function(collision,objects,manualBlocks,w,h,baseCollision,schema,manualWalks){if(!Array.isArray(collision)||!Number.isInteger(w)||!Number.isInteger(h)||collision.length!==w*h)return {collision,manualBlocks:Array.isArray(manualBlocks)?manualBlocks:[],manualWalks:Array.isArray(manualWalks)?manualWalks:[],collisionSchema:314};const old=collision.slice(),base=Array.isArray(baseCollision)&&baseCollision.length===w*h?baseCollision.slice():old.slice(),blocks=new Set(Array.isArray(manualBlocks)?manualBlocks:[]),walks=new Set(Array.isArray(manualWalks)?manualWalks:[]),list=Array.isArray(objects)?objects:[],footprintSet=new Set(),plans=[];for(const o of list){if(!o||o.type==='background')continue;const mode=__wcAssetMode212(o),mask=__wcAssetMask212(o,w,h,mode);for(const p of mask.footprint)footprintSet.add(p[1]*w+p[0]);plans.push({o,mode,...mask})}if(Number(schema||0)<312){for(let i=0;i<old.length;i++)if(base[i]===1&&old[i]===0&&!blocks.has(i)&&!footprintSet.has(i))walks.add(i);if(Number(schema||0)<299){const wallCells=new Set(plans.filter(p=>p.mode==='full').flatMap(p=>p.solid.map(([x,y])=>y*w+x)));for(const i of [...blocks])if(base[i]===0&&!wallCells.has(i))blocks.delete(i)}}if(Number(schema||0)<314){for(const p of plans)if(p.mode==='none'&&(p.o.collision_mode==='none'||p.o.type==='tile'))for(const [x,y] of p.footprint)blocks.delete(y*w+x)}const out=base.slice();for(const p of plans){if(p.mode==='none'){for(const [x,y] of p.footprint){const i=y*w+x;if(!blocks.has(i))out[i]=0}}}for(const p of plans){if(p.mode==='none')continue;for(const [x,y] of p.footprint){const i=y*w+x;if(!blocks.has(i))out[i]=0}for(const [x,y] of p.solid){const i=y*w+x;if(!walks.has(i)&&!blocks.has(i))out[i]=1}}for(const i of walks)if(Number.isInteger(i)&&i>=0&&i<out.length&&!blocks.has(i))out[i]=0;for(const i of blocks)if(Number.isInteger(i)&&i>=0&&i<out.length)out[i]=1;return {collision:out,manualBlocks:[...blocks].filter(i=>Number.isInteger(i)&&i>=0&&i<out.length),manualWalks:[...walks].filter(i=>Number.isInteger(i)&&i>=0&&i<out.length),collisionSchema:314}};\n/* END_WORLD_CREATOR_ASSET_COLLISION_212 */"



def upgrade_runtime_collision(source: str) -> str:
    """Install the 2.9.12 footprint-aware collision model into chapter20.js."""
    pat = r'/\* WORLD_CREATOR_FLOOR_COLLISION_299 \*/.*?/\* END_WORLD_CREATOR_FLOOR_COLLISION_299 \*/'
    if 'WORLD_CREATOR_ASSET_COLLISION_212' in source:
        pass
    elif re.search(pat, source, re.S):
        start_match = re.search(r'/\* WORLD_CREATOR_STORY_ROOM_START_210 \*/.*?/\* END_WORLD_CREATOR_STORY_ROOM_START_210 \*/', source, re.S)
        start_block = start_match.group(0) if start_match else ''
        replacement = ASSET_COLLISION_RUNTIME_212 + ('\n' + start_block if start_block else '')
        source = re.sub(pat, lambda _m: replacement, source, count=1, flags=re.S)
    else:
        marker = 'function native21(id=room10?.id){'
        if marker not in source: raise ValueError('Não encontrei ponto de inserção da colisão 2.9.12.')
        source = source.replace(marker, ASSET_COLLISION_RUNTIME_212 + '\n' + marker, 1)
    old = "function __wcStoryRoomCanStand210(d,x,y){const r=d?.room,w=Number(r?.w||d?.w||12),h=Number(r?.h||d?.h||7);if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=w||y>=h)return false;const objects=Array.isArray(d?.objects)?d.objects:[],at=objects.filter(o=>o&&o.x===x&&o.y===y);if(at.some(__wcStoryRoomIsSolid210))return false;if(at.some(__wcStoryRoomIsFloor210))return true;const collision=r?.collision||d?.collision;return !Array.isArray(collision)||collision.length!==w*h||collision[y*w+x]===0}"
    new = "function __wcStoryRoomCanStand210(d,x,y){const r=d?.room,w=Number(r?.w||d?.w||12),h=Number(r?.h||d?.h||7);if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=w||y>=h)return false;const objects=Array.isArray(d?.objects)?d.objects:[];if(objects.some(o=>o&&o.x===x&&o.y===y&&(o.actor!=null||o.interactable===true&&o.solid===true)))return false;let collision=r?.collision||d?.collision;if(Array.isArray(collision)&&collision.length===w*h&&globalThis.__wcNormalizeInteriorCollision299){const fixed=globalThis.__wcNormalizeInteriorCollision299(collision,objects,d.manualBlocks||[],w,h,r?.baseCollision||d.baseCollision||null,d.collisionSchema||r?.collisionSchema||312,d.manualWalks);collision=fixed.collision;}return !Array.isArray(collision)||collision.length!==w*h||collision[y*w+x]===0}"
    if old in source: source=source.replace(old,new,1)
    elif 'function __wcStoryRoomCanStand210' in source and new not in source and 'function __wcStoryRoomCanStand210(d,x,y){return __wcStoryRoomCanStand214(d,x,y)}' not in source: raise ValueError('Não reconheci __wcStoryRoomCanStand210().')
    source=source.replace('custom.manualBlocks,w,h,null,custom.collisionSchema)', 'custom.manualBlocks,w,h,null,custom.collisionSchema,custom.manualWalks)')
    source=source.replace('custom.collisionSchema=299;', 'custom.collisionSchema=314;')
    source=source.replace('custom.manualBlocks,r.w,r.h,r.collision,custom.collisionSchema)', 'custom.manualBlocks,r.w,r.h,r.collision,custom.collisionSchema,custom.manualWalks)')
    source=source.replace('custom.collisionSchema=299;', 'custom.collisionSchema=314;')
    return source


def _upgrade_story_room_collision214(source: str) -> str:
    """Make explicit per-asset collision modes authoritative in Story20 movement."""
    if "WORLD_CREATOR_COLLISION_AUTHORITY_214" not in source:
        block = r"""/* WORLD_CREATOR_COLLISION_AUTHORITY_214 */
function __wcStoryRoomCanStand214(d,x,y){
 const r=d?.room,w=Number(r?.w||d?.w||12),h=Number(r?.h||d?.h||7);
 if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=w||y>=h)return false;
 const index=y*w+x,objects=Array.isArray(d?.objects)?d.objects:[];
 let collision=r?.collision||d?.collision,manualBlocks=Array.isArray(d?.manualBlocks)?d.manualBlocks:[],manualWalks=Array.isArray(d?.manualWalks)?d.manualWalks:[];
 if(Array.isArray(collision)&&collision.length===w*h&&globalThis.__wcNormalizeInteriorCollision299){
  const fixed=globalThis.__wcNormalizeInteriorCollision299(collision,objects,manualBlocks,w,h,r?.baseCollision||d.baseCollision||null,d.collisionSchema||r?.collisionSchema||313,manualWalks);
  collision=fixed.collision;manualBlocks=fixed.manualBlocks;manualWalks=fixed.manualWalks;
  d.manualBlocks=manualBlocks;d.manualWalks=manualWalks;d.collisionSchema=314;
 }
 if(objects.some(o=>o&&o.x===x&&o.y===y&&(o.actor!=null||o.interactable===true&&o.solid===true)))return false;
 if(manualBlocks.includes(index))return false;
 if(manualWalks.includes(index))return true;
 let walkableSurface=false,solidAsset=false;
 for(const o of objects){
  if(!o||o.type==='background'&&__wcAssetMode212(o)!=='none')continue;
  const mode=__wcAssetMode212(o),mask=__wcAssetMask212(o,w,h,mode);
  const covers=mask.footprint.some(p=>p[0]===x&&p[1]===y);
  if(!covers)continue;
  if(mask.solid.some(p=>p[0]===x&&p[1]===y))solidAsset=true;
  if(mode==='none')walkableSurface=true;
 }
 if(solidAsset)return false;
 if(walkableSurface)return true;
 return !Array.isArray(collision)||collision.length!==w*h||collision[index]===0;
}
/* END_WORLD_CREATOR_COLLISION_AUTHORITY_214 */"""
        end='/* END_WORLD_CREATOR_ASSET_COLLISION_212 */'
        if end not in source:
            raise ValueError('Não encontrei o final do runtime de colisão para inserir a autoridade por asset.')
        source=source.replace(end,'\n'+block+'\n'+end,1)
    replacement='function __wcStoryRoomCanStand210(d,x,y){return __wcStoryRoomCanStand214(d,x,y)}'
    m=re.search(r'function __wcStoryRoomCanStand210\(d,x,y\)\{.*?\}(?=\s*function __wcNearestStoryRoomCell210)',source,re.S)
    if m:
        source=source[:m.start()]+replacement+source[m.end():]
    elif replacement not in source:
        raise ValueError('Não encontrei __wcStoryRoomCanStand210 para ligar à nova regra de colisão.')
    return source


def upgrade_common_room_collision(source: str) -> str:
    """Make common interiors use the same grid/mask collision as Story20 rooms."""
    new = "function roomPass10(x,y){const n=nativeRoom15(),q=roomConfig15(),custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[(room10?.map??S.map)+':'+room10?.id],w=q.w||n?.w,h=q.h||n?.h;let collision=q.collision||n?.collision;if(custom&&Array.isArray(custom.collision)&&w&&h){const baseRoom=room10?.id==='training'?TrainingRoom227:RomArt14.rooms[room10?.id==='gym'?'Ginásio':room10?.id==='shop'?'Loja Pokémon':'Centro Pokémon']||null;const fixed=globalThis.__wcNormalizeInteriorCollision299(custom.collision,custom.objects,custom.manualBlocks,w,h,baseRoom?.collision||null,custom.collisionSchema,custom.manualWalks);custom.collision=fixed.collision;custom.manualBlocks=fixed.manualBlocks;custom.manualWalks=fixed.manualWalks;custom.collisionSchema=314;collision=custom.collision;}if(Array.isArray(collision)&&w&&h)return x>=0&&x<w&&y>=0&&y<h&&collision[y*w+x]===0&&!(q.npc&&x===q.npc[0]&&y===q.npc[1])&&!(q.objects||[]).some(o=>o.actor!=null&&o.x===x&&o.y===y);if(n)return x>=0&&x<n.w&&y>=0&&y<n.h&&n.collision[y*n.w+x]===0&&!(q.npc&&x===q.npc[0]&&y===q.npc[1]);return x>=1&&x<=10&&y>=3&&y<=6&&!(y===3&&(x<=2||x>=9))}"
    m=re.search(r'function roomPass10\(x,y\)[^\r\n]*', source)
    if m: source=source[:m.start()]+new+source[m.end():]
    elif 'function roomPass10(x,y)' in source and new not in source: raise ValueError('Não reconheci roomPass10() para o patch 2.9.12.')
    return source


def _upgrade_story_room_custom_rendering213(source: str) -> str:
    """Render Creator-authored story interiors without the legacy placeholder renderer."""
    if "WORLD_CREATOR_CUSTOM_ROOM_RENDER_213" in source:
        return source
    old = "const __wcRenderStoryRoomBase295=render;\nrender=function(){__wcRenderStoryRoomBase295();if(!room10||!Story20.isRoom(room10.id))return;const d=native21(),r=d?.room;if(r)return;const q=d||roomDefs[room10.id];if(!q)return;const c=$('interior-canvas').getContext('2d'),tile=48;__wcDrawInteriorObjects295(c,q.objects,0,0,tile,c.canvas.width,c.canvas.height);__wcDrawInteriorActors295(c,q,0,0,tile)};"
    new = r'''/* WORLD_CREATOR_CUSTOM_ROOM_RENDER_213 */
const __wcRenderStoryRoomBase295=render;
function __wcRenderCustomStoryRoom213(q){const c=$('interior-canvas').getContext('2d'),cw=c.canvas.width,ch=c.canvas.height,w=Math.max(1,Math.min(64,Number(q.w)||12)),h=Math.max(1,Math.min(64,Number(q.h)||7)),k=Math.min(cw/w,ch/h),ox=(cw-w*k)/2,oy=(ch-h*k)/2;c.imageSmoothingEnabled=false;c.fillStyle='#684a35';c.fillRect(0,0,cw,ch);c.save();c.beginPath();c.rect(ox,oy,w*k,h*k);c.clip();for(let y=0;y<h;y++){for(let x=0;x<w;x++){const px=ox+x*k,py=oy+y*k;c.fillStyle=(y%2?'#76543b':'#815d40');c.fillRect(px,py,k,k);c.fillStyle='#a77b50';c.fillRect(px,py,k,Math.max(1,k*.045));c.fillStyle='#493426';c.fillRect(px,py+k*.96,k,Math.max(1,k*.025));if((x+y)%3===0){c.fillStyle='#c0945f';c.fillRect(px+k*.18,py+k*.28,Math.max(1,k*.045),Math.max(1,k*.035));}}}c.restore();__wcDrawInteriorObjects295(c,q.objects,ox,oy,k,w*k,h*k);__wcDrawInteriorActors295(c,q,ox,oy,k);const o=nearObject();$('interior-service').disabled=!o;$('interior-hint').textContent=o?'Pressione E ou Interagir.':room10.id==='bedroom'?'Caminhe até a escada para descer.':room10.id==='home'?'Aproxime-se da TV e da sua mãe.':'Aproxime-se de um personagem para conversar.';return true}
render=function(){if(!room10||!Story20.isRoom(room10.id)){__wcRenderStoryRoomBase295();return}const d=native21(),r=d?.room;if(r){__wcRenderStoryRoomBase295();return}if(d?.custom){__wcRenderCustomStoryRoom213(d);return}__wcRenderStoryRoomBase295()};
/* END_WORLD_CREATOR_CUSTOM_ROOM_RENDER_213 */'''
    if old not in source:
        pattern = re.compile(r"const __wcRenderStoryRoomBase295=render;\s*render=function\(\)\{__wcRenderStoryRoomBase295\(\);if\(!room10\|\|!Story20\.isRoom\(room10\.id\)\)return;const d=native21\(\),r=d\?\.room;if\(r\)return;const q=d\|\|roomDefs\[room10\.id\];if\(!q\)return;const c=\$\('interior-canvas'\)\.getContext\('2d'\),tile=48;__wcDrawInteriorObjects295\(c,q\.objects,0,0,tile,c\.canvas\.width,c\.canvas\.height\);__wcDrawInteriorActors295\(c,q,0,0,tile\)\};")
        m = pattern.search(source)
        if not m:
            raise ValueError("Não encontrei o wrapper de renderização de interiores customizados para corrigir a tela de fallback.")
        return source[:m.start()] + new + source[m.end():]
    return source.replace(old, new, 1)


def _upgrade_story_room_movement215(source: str) -> str:
    """Wire the real Story20 step validator to the 2.9.14 asset collision authority."""
    target = "function valid21(d,x,y){return __wcStoryRoomCanStand214(d,x,y)}"
    if target in source:
        return source
    if 'function __wcStoryRoomCanStand214(d,x,y)' not in source:
        raise ValueError("A autoridade de colisão por asset não foi encontrada antes de atualizar valid21().")
    pattern = r"function valid21\(d,x,y\)\{[^{}]*\}"
    matches = list(re.finditer(pattern, source))
    if len(matches) != 1:
        raise ValueError(f"Esperava uma função valid21() no capítulo; encontrei {len(matches)}.")
    m = matches[0]
    source = source[:m.start()] + target + source[m.end():]
    return source


def _upgrade_story_room_interactions216(source: str) -> str:
    """Scope story-room interactions to the actual fixture types in each room.

    The 2.9.15 allow-list still admitted generic ``neighbor``/``npc`` objects
    in every room and accepted any object carrying an ``actor`` field. That
    allowed stale editor records to trigger the generic Moradora dialogue in
    the bedroom. The bedroom intentionally has no talk target.
    """
    scoped = "function nearObject(){if(!room10)return null;const d=native21()||roomDefs[room10.id];if(!d)return null;const allowedByRoom={bedroom:new Set(),home:new Set(['tv','mother']),lab:new Set(['professor','rival','balls']),rivalHome:new Set(['neighbor'])},allowed=allowedByRoom[room10.id]||new Set(),p=roomPlayer10;return (d.objects||[]).find(o=>{if(!o)return false;const type=String(o.type||'').toLowerCase(),ip=o.interaction_point;if(Array.isArray(ip))return ip[0]===p.x&&ip[1]===p.y&&o.interactable!==false;return (allowed.has(type)||!!o.interaction_type)&&Math.abs(o.x-p.x)+Math.abs(o.y-p.y)===1})||null;}"
    if scoped not in source:
        m = re.search(r'function nearObject\(\)\{.*?\}', source, re.S)
        if not m:
            raise ValueError('Não encontrei nearObject() para restringir as interações por cômodo.')
        source = source[:m.start()] + scoped + source[m.end():]

    # The Moradora line is valid only for the explicit neighbor in rivalHome.
    generic = "dialogue([['Moradora','O rival foi ao laboratório do Professor Carvalho.','neighbor']]);"
    guarded_variants = (
        "if(o.actor==null&&!['neighbor','npc'].includes(String(o.type||'').toLowerCase()))return;" + generic,
        "if(o.actor==null&&o.interactable!==true)return;" + generic,
        generic,
    )
    specific = "if(o.type==='neighbor'&&room10?.id==='rivalHome'){dialogue([['Moradora','O rival foi ao laboratório do Professor Carvalho.','neighbor']]);return;}return;"
    if specific not in source:
        for old in guarded_variants:
            if old in source:
                source = source.replace(old, specific, 1)
                break
        else:
            if generic in source:
                source = source.replace(generic, specific, 1)
            # Some campaign revisions have no generic Moradora fallback.
    return source


def _upgrade_story_room_custom_rendering216(source: str) -> str:
    """Prefer the Creator-authored room renderer whenever custom room data exists.

    2.9.13-2.9.15 fell back to the native room renderer whenever RomArt14 had
    a native room image, even when Creator data was present. That is the source
    of the grey checkerboard, legacy ``Iniciais`` labels and mixed layers seen
    in the user's screenshot.
    """
    if 'WORLD_CREATOR_CUSTOM_ROOM_RENDER_213' not in source:
        source = _upgrade_story_room_custom_rendering213(source)
    old = "render=function(){if(!room10||!Story20.isRoom(room10.id)){__wcRenderStoryRoomBase295();return}const d=native21(),r=d?.room;if(r){__wcRenderStoryRoomBase295();return}if(d?.custom){__wcRenderCustomStoryRoom213(d);return}__wcRenderStoryRoomBase295()};"
    new = "render=function(){if(!room10||!Story20.isRoom(room10.id)){__wcRenderStoryRoomBase295();return}const d=native21();if(d?.custom){__wcRenderCustomStoryRoom213(d);return}__wcRenderStoryRoomBase295()};"
    if new in source:
        return source
    if old in source:
        return source.replace(old, new, 1)
    # Accept whitespace variations from a previously formatted runtime, but
    # only replace the render wrapper following the 2.9.13 marker.
    marker = source.find('/* WORLD_CREATOR_CUSTOM_ROOM_RENDER_213 */')
    if marker < 0:
        raise ValueError('Não encontrei o renderizador customizado dos interiores para corrigir a prioridade.')
    start = source.find('render=function(){', marker)
    end = source.find('};', start)
    if start < 0 or end < 0:
        raise ValueError('Não encontrei o wrapper render() dos interiores customizados.')
    wrapper = source[start:end+2]
    if '__wcRenderCustomStoryRoom213' not in wrapper or '__wcRenderStoryRoomBase295' not in wrapper:
        raise ValueError('O wrapper de renderização não corresponde à variante conhecida.')
    fixed = "render=function(){if(!room10||!Story20.isRoom(room10.id)){__wcRenderStoryRoomBase295();return}const d=native21();if(d?.custom){__wcRenderCustomStoryRoom213(d);return}__wcRenderStoryRoomBase295()};"
    return source[:start] + fixed + source[end+2:]


def _patch_chapter20_interior45(source: str) -> str:
    if "WORLD_CREATOR_INTERIORS_45" in source:
        source = _patch_chapter20_interior_assets295(source)
        if "const fallbackRoomImages21=new Map();" in source:
            # Pokémon Laços 0.50.1 already supplies its own native21()/valid21()
            # implementation. Do not run the older 2.9.7–2.9.9 string upgrades
            # against those newer functions; add the Creator collision authority
            # and the remaining room-scoped/editor rendering layers instead.
            source = _upgrade_story_room_start_semantics210(source)
            source = upgrade_runtime_collision(source)
            source = _upgrade_story_room_collision214(source)
            source = _upgrade_story_room_movement215(source)
            source = _upgrade_story_room_custom_rendering213(source)
            source = _upgrade_story_room_custom_rendering216(source)
            source = _upgrade_story_room_interactions216(source)
            source = _upgrade_story_room_action_types219(source)
            source = _upgrade_story_room_asset_rendering210(source)
            return _upgrade_story_room_object_rendering219(source)
        source = _upgrade_story_room_floor_semantics297(source)
        source = _upgrade_story_room_floor_semantics299(_upgrade_story_room_floor_semantics298(source))
        source = _upgrade_story_room_start_semantics210(source)
        source = upgrade_runtime_collision(source)
        source = _upgrade_story_room_collision214(source)
        source = _upgrade_story_room_movement215(source)
        source = _upgrade_story_room_custom_rendering213(source)
        source = _upgrade_story_room_custom_rendering216(source)
        source = _upgrade_story_room_interactions216(source)
        source = _upgrade_story_room_action_types219(source)
        source = _upgrade_story_room_asset_rendering210(source)
        return _upgrade_story_room_object_rendering219(source)
    replacements={
      "function native21(id=room10?.id){const d=nativeDefs21[id],r=d&&RomArt14.rooms[d.name];return r&&Array.isArray(r.collision)&&r.collision.length===r.w*r.h?{...d,room:r}:null;}":
      "function native21(id=room10?.id){const d=nativeDefs21[id],r=d&&RomArt14.rooms[d.name],key=(room10?.map??S.map)+':'+id,custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[key];if(!r||!Array.isArray(r.collision)||r.collision.length!==r.w*r.h){if(!custom)return null;return {...(d||roomDefs[id]||{}),...custom,room:null,custom:true};}const room=custom?.collision?{...r,collision:custom.collision.slice()}:r;return {...d,...(custom||{}),room,custom:!!custom};}",
      "function valid21(d,x,y){return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<d.room.w&&y<d.room.h&&d.room.collision[y*d.room.w+x]===0&&!d.objects.some(o=>o.x===x&&o.y===y);}":
      "function valid21(d,x,y){const r=d.room,w=r?.w||d.w||12,h=r?.h||d.h||7,collision=r?.collision||d.collision;return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<w&&y<h&&(!Array.isArray(collision)||collision[y*w+x]===0)&&!(d.objects||[]).some(o=>o.x===x&&o.y===y&&!['tile','background'].includes(o.type));}",
      "function stair21(id){if(id==='bedroom')room('home',native21('home')?[10,3]:[9,3]);else room('bedroom',native21('bedroom')?[10,3]:[9,3]);}":
      "function stair21(id){if(id==='bedroom')room('home',native21('home')?.start||[9,3]);else room('bedroom',native21('bedroom')?.start||[3,3]);}",
      "room10={id,name:def.name,service:'Interagir'};":
      "room10={id,map:S.map,name:def.name,service:'Interagir'};",
      "function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;return d.objects.find(o=>!['bed','stairs'].includes(o.type)&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}":
      "function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;return (d.objects||[]).find(o=>!['bed','stairs','asset','tile','background','plant','table','chair','bookshelf','counter','computer','sofa','lamp','pot'].includes(o.type)&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}",
      "function step(dx,dy){if(blocked()||!room10)return;const n=native21(),d=n||roomDefs[room10.id],x=roomPlayer10.x+dx,y=roomPlayer10.y+dy;const stairs=n?.stairs||(d.objects.find(o=>o.type==='stairs')?[d.objects.find(o=>o.type==='stairs').x,d.objects.find(o=>o.type==='stairs').y]:null);if(stairs&&x===stairs[0]&&y===stairs[1]){stair21(room10.id);return;}const exits=n?(n.exit||[]):room10.id==='bedroom'?[]:[d.exit];if(exits.some(q=>x===q[0]&&y===q[1])){exit();return;}if(n?!valid21(n,x,y):x<1||x>10||y<2||y>5||d.objects.some(o=>o.x===x&&o.y===y))return;roomPlayer10={x,y};Audio222.play('step');S.story.pos=[x,y];render();save();}":
      "function step(dx,dy){if(blocked()||!room10)return;const n=native21(),d=n||roomDefs[room10.id],x=roomPlayer10.x+dx,y=roomPlayer10.y+dy,objects=d.objects||[];const stairs=n?.stairs||(objects.find(o=>o.type==='stairs')?[objects.find(o=>o.type==='stairs').x,objects.find(o=>o.type==='stairs').y]:null);if(stairs&&x===stairs[0]&&y===stairs[1]){stair21(room10.id);return;}const exits=n?(n.exit||[]):room10.id==='bedroom'?[]:[d.exit];if(exits.some(q=>Array.isArray(q)&&x===q[0]&&y===q[1])){exit();return;}if(n?!valid21(n,x,y):x<1||x>10||y<2||y>5||objects.some(o=>o.x===x&&o.y===y&&!['tile','background'].includes(o.type)))return;roomPlayer10={x,y};Audio222.play('step');S.story.pos=[x,y];render();save();}",
      "function renderNative21(){const d=native21();if(!d)return false;":
      "function renderNative21(){const d=native21();if(!d||!d.room)return false;",
      "function render(){if(!room10||!isRoom(room10.id))return;if(renderNative21())return;const d=roomDefs[room10.id],c=$('interior-canvas').getContext('2d'),t=48;":
      "function render(){if(!room10||!isRoom(room10.id))return;if(renderNative21())return;const d={...roomDefs[room10.id],...(native21()||{})},c=$('interior-canvas').getContext('2d'),t=48;",
    }
    for old,new in replacements.items():
        if old not in source:raise ValueError("Não foi possível integrar interiores ao capítulo: "+old[:80])
        source=source.replace(old,new,1)
    source = _patch_chapter20_interior_assets295("/* WORLD_CREATOR_INTERIORS_45 */\n"+source)
    source = _upgrade_story_room_floor_semantics297(source)
    source = _upgrade_story_room_floor_semantics299(_upgrade_story_room_floor_semantics298(source))
    source = _upgrade_story_room_start_semantics210(source)
    source = upgrade_runtime_collision(source)
    source = _upgrade_story_room_collision214(source)
    source = _upgrade_story_room_movement215(source)
    source = _upgrade_story_room_custom_rendering213(source)
    source = _upgrade_story_room_custom_rendering216(source)
    source = _upgrade_story_room_interactions216(source)
    return _upgrade_story_room_asset_rendering210(source)


def _upgrade_story_room_floor_semantics298(source: str) -> str:
    if "WORLD_CREATOR_FLOOR_COLLISION_299" in source or "WORLD_CREATOR_ASSET_COLLISION_212" in source: return source
    """Repair accidental floor blocking and preserve the player's real animation."""
    legacy_native = "function native21(id=room10?.id){const d=nativeDefs21[id],r=d&&RomArt14.rooms[d.name],key=(room10?.map??S.map)+':'+id,custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[key];if(!r||!Array.isArray(r.collision)||r.collision.length!==r.w*r.h){if(!custom)return null;return {...(d||roomDefs[id]||{}),...custom,room:null,custom:true};}const room=custom?.collision?{...r,collision:custom.collision.slice()}:r;return {...d,...(custom||{}),room,custom:!!custom};}"
    repaired_native = "function native21(id=room10?.id){const d=nativeDefs21[id],r=d&&RomArt14.rooms[d.name],key=(room10?.map??S.map)+':'+id,custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[key];if(!r||!Array.isArray(r.collision)||r.collision.length!==r.w*r.h){if(!custom)return null;return {...(d||roomDefs[id]||{}),...custom,room:null,custom:true};}let room=r;if(custom?.collision){const collision=Array.isArray(custom.collision)&&custom.collision.length===r.w*r.h?custom.collision.slice():r.collision.slice(),objects=custom.objects||[],manualBlocks=Array.isArray(custom.manualBlocks)?custom.manualBlocks:[];for(let i=0;i<collision.length;i++){if(r.collision[i]!==0||collision[i]!==1||manualBlocks.includes(i))continue;const x=i%r.w,y=Math.floor(i/r.w),wall=objects.some(o=>o.x===x&&o.y===y&&o.type==='tile'&&/(?:^|[_\\s-])(?:wall|parede)(?:[_\\s-]|$)/i.test(String(o.asset_name||o.name||'')));if(!wall)collision[i]=0;}custom.collision=collision;room={...r,collision};}return {...d,...(custom||{}),room,custom:!!custom};}"
    if repaired_native not in source:
        if legacy_native in source:
            source = source.replace(legacy_native, repaired_native, 1)
        else:
            raise ValueError("Não foi possível atualizar a normalização de pisos do quarto nativo: native21() desconhecida.")

    old_draw = "function __wcDrawInteriorActors295(c,d,ox,oy,k){const p=RoomMotion203.position(),actors=(d.objects||[]).filter(o=>o.actor!=null).map(o=>({...o,id:o.actor,dir:'down',walking:false}));if(d.npc)actors.push({x:d.npc[0],y:d.npc[1],id:d.npc[2],dir:'down',walking:false});actors.push({...p,id:S.avatar===7?7:0,dir:'down',walking:false});actors.sort((a,b)=>a.y-b.y).forEach(o=>RomArt14.actor(c,o.id,ox+(o.x+.5)*k,oy+(o.y+1)*k,o.dir||'down',!!o.walking,k/16))}"
    new_draw = "function __wcDrawInteriorActors295(c,d,ox,oy,k){const p=RoomMotion203.position(),actors=(d.objects||[]).filter(o=>o.actor!=null).map(o=>({...o,id:o.actor,dir:o.dir||'down',walking:!!o.walking}));if(d.npc)actors.push({x:d.npc[0],y:d.npc[1],id:d.npc[2],dir:d.npcDir||'down',walking:false});actors.push({...p,id:S.avatar===7?7:0,dir:p.dir||'down',walking:!!p.walking});actors.sort((a,b)=>a.y-b.y).forEach(o=>RomArt14.actor(c,o.id,ox+(o.x+.5)*k,oy+(o.y+1)*k,o.dir||'down',!!o.walking,k/16))}"
    if new_draw not in source:
        if old_draw in source:
            source = source.replace(old_draw, new_draw, 1)
        else:
            raise ValueError("Não foi possível corrigir a animação do protagonista nos interiores: renderer 2.9.5 desconhecido.")
    return source


def _upgrade_story_room_floor_semantics299(source: str) -> str:
    if "WORLD_CREATOR_ASSET_COLLISION_212" in source: return source
    """Classify all floor-like assets as walkable and migrate stale 2.9.8 blocks."""
    helper = r"""/* WORLD_CREATOR_FLOOR_COLLISION_299 */
 globalThis.__wcInteriorSurfaceWalkable299=function(o){if(!o||typeof o!=='object')return false;const type=String(o.type||'').toLowerCase(),category=String(o.asset_category||'').toLowerCase(),name=String(o.asset_name||o.name||'').toLowerCase();return type==='tile'||type==='background'||category==='tilesets e terrenos'||/(?:^|[_\s-])(?:rug|carpet|tapete|carpete)(?:[_\s-]|$)/i.test(name)};
 globalThis.__wcNormalizeInteriorCollision299=function(collision,objects,manualBlocks,w,h,baseCollision,schema){if(!Array.isArray(collision)||!Number.isInteger(w)||!Number.isInteger(h)||collision.length!==w*h)return {collision,manualBlocks:Array.isArray(manualBlocks)?manualBlocks:[],collisionSchema:299};const out=collision.slice(),blocks=new Set(Array.isArray(manualBlocks)?manualBlocks:[]),list=Array.isArray(objects)?objects:[],wallAt=new Set();for(const o of list){if(!o||!Number.isInteger(o.x)||!Number.isInteger(o.y)||o.x<0||o.y<0||o.x>=w||o.y>=h)continue;const type=String(o.type||'').toLowerCase(),category=String(o.asset_category||'').toLowerCase(),name=String(o.asset_name||o.name||'').toLowerCase(),tileset=type==='tile'||category==='tilesets e terrenos',rug=/(?:^|[_\s-])(?:rug|carpet|tapete|carpete)(?:[_\s-]|$)/i.test(name),wall=/(?:^|[_\s-])(?:wall|parede|fence|barrier)(?:[_\s-]|$)/i.test(name),i=o.y*w+o.x;if(tileset){if(wall){out[i]=1;blocks.delete(i);wallAt.add(i)}else if(schema!==299||!blocks.has(i)){out[i]=0;blocks.delete(i)}}else if(rug&&(schema!==299||!blocks.has(i))){out[i]=0;blocks.delete(i)}}if(schema!==299&&Array.isArray(baseCollision)&&baseCollision.length===out.length){for(let i=0;i<out.length;i++){if(baseCollision[i]===0&&out[i]===1&&!wallAt.has(i)){out[i]=0;blocks.delete(i)}}}return {collision:out,manualBlocks:[...blocks].filter(i=>Number.isInteger(i)&&i>=0&&i<out.length),collisionSchema:299}};
 /* END_WORLD_CREATOR_FLOOR_COLLISION_299 */
"""
    if 'WORLD_CREATOR_FLOOR_COLLISION_299' not in source:
        marker='function native21(id=room10?.id){'
        if marker not in source: raise ValueError('Não encontrei Story20 para inserir o normalizador 2.9.9.')
        source=source.replace(marker,helper+'\n'+marker,1)
    native_new="function native21(id=room10?.id){const d=nativeDefs21[id],r=d&&RomArt14.rooms[d.name],key=(room10?.map??S.map)+':'+id,custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[key];if(!r||!Array.isArray(r.collision)||r.collision.length!==r.w*r.h){if(!custom)return null;const w=Number(custom.w)||12,h=Number(custom.h)||7,raw=Array.isArray(custom.collision)&&custom.collision.length===w*h?custom.collision:Array(w*h).fill(1),fixed=globalThis.__wcNormalizeInteriorCollision299(raw,custom.objects,custom.manualBlocks,w,h,null,custom.collisionSchema);custom.collision=fixed.collision;custom.manualBlocks=fixed.manualBlocks;custom.collisionSchema=299;return {...(d||roomDefs[id]||{}),...custom,room:null,custom:true};}let room=r;if(custom?.collision){const raw=Array.isArray(custom.collision)&&custom.collision.length===r.w*r.h?custom.collision.slice():r.collision.slice(),fixed=globalThis.__wcNormalizeInteriorCollision299(raw,custom.objects,custom.manualBlocks,r.w,r.h,r.collision,custom.collisionSchema);custom.collision=fixed.collision;custom.manualBlocks=fixed.manualBlocks;custom.collisionSchema=299;room={...r,collision:fixed.collision};}return {...d,...(custom||{}),room,custom:!!custom};}"
    m=re.search(r"function native21\(id=room10\?\.id\)\{.*?\}(?=\s*function valid21)",source,re.S)
    if m:
        source=source[:m.start()]+native_new+source[m.end():]
    elif native_new not in source:
        raise ValueError('Não foi possível atualizar native21() para normalizar pisos.')
    valid_new="function valid21(d,x,y){return __wcStoryRoomCanStand210(d,x,y);}"
    m=re.search(r"function valid21\(d,x,y\)\{.*?\}(?=\s*function stair21)",source,re.S)
    if m:
        source=source[:m.start()]+valid_new+source[m.end():]
    elif valid_new not in source:
        raise ValueError('Não foi possível atualizar valid21() para liberar pisos e tapetes.')
    return source



def _unpatch_lacos_0501_chapter20(source: str) -> str:
    """Normalize the exact Pokémon Laços 0.50.1 interior-engine patch in memory.

    0.50.1 intentionally updates Story20 in chapter20.js. The campaign catalog
    still fingerprints the 0.50.0 source, so reverse only the exact known 0.50.1
    edits before the normal Creator integration is normalized. Unknown edits
    remain untouched and are rejected by the SHA-256 comparison.
    """
    marker = "const fallbackRoomImages21=new Map();"
    if marker not in source:
        return source
    if "/* WORLD_CREATOR_INTERIORS_45 */" not in source:
        raise ValueError("O patch 0.50.1 foi encontrado sem a integração conhecida do World Creator.")

    # The 0.50.1 fallback/native collision implementation replaces this exact
    # block. Creator-owned helpers inserted inside it are also removed here;
    # they are reinstalled by _patch_chapter20_interior45 after validation.
    pattern = r"\n const fallbackRoomImages21=new Map\(\);.*?(?=\n function stair21\(id\)\{)"
    restored = "\n function native21(id=room10?.id){const d=nativeDefs21[id],r=d&&RomArt14.rooms[d.name],key=(room10?.map??S.map)+':'+id,custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[key];if(!r||!Array.isArray(r.collision)||r.collision.length!==r.w*r.h){if(!custom)return null;return {...(d||roomDefs[id]||{}),...custom,room:null,custom:true};}const room=custom?.collision?{...r,collision:custom.collision.slice()}:r;return {...d,...(custom||{}),room,custom:!!custom};}\n function valid21(d,x,y){const r=d.room,w=r?.w||d.w||12,h=r?.h||d.h||7,collision=r?.collision||d.collision;return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<w&&y<h&&(!Array.isArray(collision)||collision[y*w+x]===0)&&!(d.objects||[]).some(o=>o.x===x&&o.y===y);}"
    source, count = re.subn(pattern, lambda _m: restored, source, count=1, flags=re.S)
    if count != 1:
        raise ValueError("Não foi possível normalizar o bloco nativo do patch 0.50.1.")

    def replace_once(old: str, new: str, label: str) -> None:
        nonlocal source
        if old not in source:
            raise ValueError(f"Não foi possível normalizar {label} do patch 0.50.1.")
        source = source.replace(old, new, 1)

    if " function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;const known=new Set(['tv','mother','professor','balls','rival','neighbor']);return (d.objects||[]).find(o=>(o.interactable===true||o.interaction_type||known.has(o.type))&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}" in source:
        replace_once(" function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;const known=new Set(['tv','mother','professor','balls','rival','neighbor']);return (d.objects||[]).find(o=>(o.interactable===true||o.interaction_type||known.has(o.type))&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}", " function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;return (d.objects||[]).find(o=>!['bed','stairs'].includes(o.type)&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}", "nearObject()")
    elif "const allowedByRoom={bedroom:new Set()" not in source:
        raise ValueError("Não foi possível validar nearObject() após a atualização 0.50.1.")

    replace_once(" if(o.type==='neighbor'||o.type==='npc'||o.interactable===true){const who=o.name||'Moradora',text=o.text||'Olá! Seja bem-vindo.';dialogue([[who,text,o.portrait||'neighbor']]);return;}\n  // Decorative assets and unknown object types are never dialogue targets.\n  return;", " dialogue([['Moradora','O rival foi ao laboratório do Professor Carvalho.','neighbor']]);", "service()")
    replace_once(" function renderNative21(){const d=native21();if(!d||!d.room)return false;const c=$('interior-canvas').getContext('2d'),r=d.room,cw=c.canvas.width,ch=c.canvas.height,k=Math.min(cw/r.w,ch/r.h),ox=(cw-r.w*k)/2,oy=(ch-r.h*k)/2;c.fillStyle='#172726';c.fillRect(0,0,cw,ch);c.imageSmoothingEnabled=false;c.drawImage(r.image,ox,oy,r.w*k,r.h*k);const o=nearObject();$('interior-service').disabled=!o;$('interior-hint').textContent=o?(o.type==='tv'?'Interagir · assistir ao jornal':'Interagir · conversar'):room10.id==='bedroom'?'Caminhe até a escada para descer.':room10.id==='home'?'Aproxime-se da TV e da sua mãe.':'Aproxime-se de um personagem para conversar.';return true;}", " function renderNative21(){const d=native21();if(!d||!d.room)return false;const c=$('interior-canvas').getContext('2d'),r=d.room,cw=c.canvas.width,ch=c.canvas.height,k=Math.min(cw/r.w,ch/r.h),ox=(cw-r.w*k)/2,oy=(ch-r.h*k)/2;c.fillStyle='#172726';c.fillRect(0,0,cw,ch);c.imageSmoothingEnabled=false;c.drawImage(r.image,ox,oy,r.w*k,r.h*k);const actor=(id,x,y,dir,walk)=>RomArt14.actor(c,id,ox+(x+.5)*k,oy+(y+1)*k,dir,walk,k/16);const p=RoomMotion203.position(),actors=d.objects.filter(o=>o.actor!=null).map(o=>({...o,id:o.actor,dir:'down',walking:false}));actors.push({...p,id:S.avatar===7?7:0});actors.sort((a,b)=>a.y-b.y).forEach(o=>actor(o.id,o.x,o.y,o.dir,o.walking));const o=nearObject();$('interior-service').disabled=!o;$('interior-hint').textContent=o?(o.type==='tv'?'Interagir · assistir ao jornal':'Interagir · conversar'):room10.id==='bedroom'?'Caminhe até a escada para descer.':room10.id==='home'?'Aproxime-se da TV e da sua mãe.':'Aproxime-se de um personagem para conversar.';return true;}", "renderNative21()")
    return source

def _normalize_broken_story_room_interaction216(source: str) -> str:
    """Repair only the known 2.9.21 partial nearObject() replacement in memory."""
    if "WORLD_CREATOR_INTERIORS_45" not in source:
        return source
    pattern = r"function nearObject\(\)\{.*?(?=\n\s*function exit\(\)\{)"
    match = re.search(pattern, source, re.S)
    if not match:
        return source
    body = match.group(0)
    required = (
        "const allowedByRoom={bedroom:new Set(),home:new Set(['tv','mother']),lab:new Set(['professor','rival','balls']),rivalHome:new Set(['neighbor'])}",
        "const type=String(o.type||'').toLowerCase(),ip=o.interaction_point",
        "if(Array.isArray(ip))return ip[0]===p.x&&ip[1]===p.y&&o.interactable!==false;",
        "},allowed=allowedByRoom[room10.id]||new Set();return (d.objects||[]).find(o=>o&&allowed.has(String(o.type||'').toLowerCase())",
    )
    if not all(part in body for part in required):
        return source
    corrected = "function nearObject(){if(!room10)return null;const d=native21()||roomDefs[room10.id];if(!d)return null;const allowedByRoom={bedroom:new Set(),home:new Set(['tv','mother']),lab:new Set(['professor','rival','balls']),rivalHome:new Set(['neighbor'])},allowed=allowedByRoom[room10.id]||new Set(),p=roomPlayer10;return (d.objects||[]).find(o=>{if(!o)return false;const type=String(o.type||'').toLowerCase(),ip=o.interaction_point;if(Array.isArray(ip))return ip[0]===p.x&&ip[1]===p.y&&o.interactable!==false;return (allowed.has(type)||!!o.interaction_type)&&Math.abs(o.x-p.x)+Math.abs(o.y-p.y)===1})||null;}"
    return source[:match.start()] + corrected + source[match.end():]


def _restore_known_chapter20_runtime(game_root: Path, app_root: Path) -> dict:
    """Recover the exact supported 0.50.1 chapter runtime if a known Creator patch corrupted it."""
    chapter = Path(game_root) / "chapter20.js"
    version_file = Path(game_root) / "version.json"
    baseline = Path(app_root) / "assets" / "lacos" / "runtime-baselines" / "0.50.1" / "chapter20.js"
    if not chapter.is_file() or not version_file.is_file() or not baseline.is_file():
        return {"status": "skipped", "reason": "versão, chapter20.js ou baseline 0.50.1 ausente"}
    try:
        version = json.loads(version_file.read_text(encoding="utf-8-sig")).get("version")
    except Exception:
        return {"status": "skipped", "reason": "version.json inválido"}
    if str(version) != "0.50.1":
        return {"status": "skipped", "reason": f"migração automática restrita ao jogo 0.50.1 (detectado {version})"}
    raw = chapter.read_bytes()
    baseline_bytes = baseline.read_bytes()
    baseline_hash = hashlib.sha256(baseline_bytes).hexdigest()
    if hashlib.sha256(raw).hexdigest() == baseline_hash:
        return {"status": "already-clean", "sha256": baseline_hash}
    try:
        source = raw.decode("utf-8-sig")
        if "WORLD_CREATOR_INTERIORS_45" not in source:
            return {"status": "skipped", "reason": "chapter20.js não corresponde ao runtime gerenciado conhecido"}
        normalized = _normalize_broken_story_room_interaction216(source)
        restored = _unpatch_chapter20_interior45(normalized)
        canonical = restored.replace("\r\n", "\n").lstrip("\ufeff").encode("utf-8")
        catalog_path = Path(app_root) / "assets" / "lacos" / "campaign-map-catalog.json"
        catalog = json.loads(catalog_path.read_text(encoding="utf-8-sig"))
        expected = str(catalog.get("sourceFiles", {}).get("chapter20.js") or "").lower()
        if not expected or hashlib.sha256(canonical).hexdigest() != expected:
            return {"status": "skipped", "reason": "o conteúdo não corresponde ao patch reversível conhecido; arquivo preservado"}
    except Exception as exc:
        return {"status": "skipped", "reason": f"não foi possível validar a reversão segura: {type(exc).__name__}: {exc}"}

    stamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    backup = chapter.with_name(chapter.name + f".backup-worldcreator-2.9.23-{stamp}")
    shutil.copy2(chapter, backup)
    temp = chapter.with_suffix(".js.tmp")
    temp.write_bytes(baseline_bytes)
    temp.replace(chapter)
    return {"status": "restored", "backup": backup.name, "sha256": baseline_hash}


def _unpatch_chapter20_interior45(source: str) -> str:
    source = _normalize_broken_story_room_interaction216(source)
    source = _unpatch_lacos_0501_chapter20(source)
    source=re.sub(r"\n// WORLD_CREATOR_INTERIOR_ASSETS_(?:290|295).*?/\* END_WORLD_CREATOR_INTERIOR_ASSETS_(?:290|295) \*/\n", "\n", source, flags=re.S)
    # The 2.9.5 rendering block is inserted immediately before render(). Its
    # removal can leave extra blank lines when the older 2.9.0 marker is already
    # present; collapse only that known insertion seam for hash reversibility.
    source=re.sub(r"\n{2,}(?=\s*function render\(\)\{)", "\n", source, count=1)
    source=source.replace("/* WORLD_CREATOR_INTERIORS_45 */\n", "", 1)

    # Compatibility: an earlier 2.9.x editor build wrote the same reversible
    # interior patch with the original, narrower near-object guard. Normalize
    # that exact known variant to the current patch form before reversing it.
    legacy_near_object = "function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;return (d.objects||[]).find(o=>!['bed','stairs'].includes(o.type)&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}"
    current_near_object = "function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;return (d.objects||[]).find(o=>!['bed','stairs','asset','tile','background','plant','table','chair','bookshelf','counter','computer','sofa','lamp','pot'].includes(o.type)&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}"
    safe_near_object_297 = "function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;return (d.objects||[]).find(o=>(o.interactable===true||o.actor!=null||['tv','balls'].includes(o.type))&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}"
    strict_near_object_215 = "function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;const allowed=new Set(['tv','balls','mother','professor','rival','neighbor','npc','stairs']);return (d.objects||[]).find(o=>o&&((o.actor!=null)||allowed.has(String(o.type||'').toLowerCase()))&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}"
    scoped_near_object_216 = "function nearObject(){if(!room10)return null;const d=native21()||roomDefs[room10.id];if(!d)return null;const allowedByRoom={bedroom:new Set(),home:new Set(['tv','mother']),lab:new Set(['professor','rival','balls']),rivalHome:new Set(['neighbor'])},allowed=allowedByRoom[room10.id]||new Set(),p=roomPlayer10;return (d.objects||[]).find(o=>{if(!o)return false;const type=String(o.type||'').toLowerCase(),ip=o.interaction_point;if(Array.isArray(ip))return ip[0]===p.x&&ip[1]===p.y&&o.interactable!==false;return (allowed.has(type)||!!o.interaction_type)&&Math.abs(o.x-p.x)+Math.abs(o.y-p.y)===1})||null;}"
    legacy_scoped_near_object_216 = "function nearObject(){if(!room10)return null;const d=native21()||roomDefs[room10.id];if(!d)return null;const allowedByRoom={bedroom:new Set(),home:new Set(['tv','mother']),lab:new Set(['professor','rival','balls']),rivalHome:new Set(['neighbor'])},allowed=allowedByRoom[room10.id]||new Set();return (d.objects||[]).find(o=>o&&allowed.has(String(o.type||'').toLowerCase())&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1)||null;}"
    if scoped_near_object_216 in source or legacy_scoped_near_object_216 in source:
        source = source.replace(scoped_near_object_216, legacy_near_object, 1).replace(legacy_scoped_near_object_216, legacy_near_object, 1)
    source=source.replace("if(o.type==='tv'||o.interaction_type==='tv_news'){", "if(o.type==='tv'){", 1)
    source=source.replace("if(o.type==='mother'||o.interaction_type==='mother'){", "if(o.type==='mother'){", 1)
    if strict_near_object_215 in source:
        source = source.replace(strict_near_object_215, legacy_near_object, 1)
    if safe_near_object_297 in source:
        source = source.replace(safe_near_object_297, current_near_object, 1)
    if legacy_near_object in source:
        source = source.replace(legacy_near_object, current_near_object, 1)
    for guarded in (
        "if(o.type==='neighbor'&&room10?.id==='rivalHome'){dialogue([['Moradora','O rival foi ao laboratório do Professor Carvalho.','neighbor']]);return;}return;",
        "if(o.actor==null&&o.interactable!==true)return;dialogue([['Moradora','O rival foi ao laboratório do Professor Carvalho.','neighbor']]);",
        "if(o.actor==null&&!['neighbor','npc'].includes(String(o.type||'').toLowerCase()))return;dialogue([['Moradora','O rival foi ao laboratório do Professor Carvalho.','neighbor']]);",
    ):
        if guarded in source:
            source = source.replace(guarded, "dialogue([['Moradora','O rival foi ao laboratório do Professor Carvalho.','neighbor']]);", 1)


    # Reverse the 2.9.12 footprint-aware collision helper and the earlier
    # Story20 entry helper before comparing against the immutable campaign
    # catalog. These blocks are editor-owned and must never enter the campaign
    # fingerprint.
    source=re.sub(r"\n?\/\* WORLD_CREATOR_ASSET_COLLISION_212 \*\/.*?\/\* END_WORLD_CREATOR_ASSET_COLLISION_212 \*\/\n?", "\n", source, flags=re.S)
    source=re.sub(r"\n?\/\* WORLD_CREATOR_STORY_ROOM_START_210 \*\/.*?\/\* END_WORLD_CREATOR_STORY_ROOM_START_210 \*\/\n?", "\n", source, flags=re.S)
    source=re.sub(r"\n?\/\* WORLD_CREATOR_FLOOR_COLLISION_299 \*\/.*?\/\* END_WORLD_CREATOR_FLOOR_COLLISION_299 \*\/\n?", "\n", source, flags=re.S)
    source=re.sub(r"\n[ \t]*\n(?=\s*function native21\()", "\n", source, count=1)
    source=source.replace("\n\nfunction native21(", "\n function native21(", 1)
    base_native = "function native21(id=room10?.id){const d=nativeDefs21[id],r=d&&RomArt14.rooms[d.name];return r&&Array.isArray(r.collision)&&r.collision.length===r.w*r.h?{...d,room:r}:null;}"
    m=re.search(r"function native21\(id=room10\?\.id\)\{.*?\}(?=\s*function valid21)", source, re.S)
    if m and "__wcNormalizeInteriorCollision299" in m.group(0):
        source=source[:m.start()]+base_native+source[m.end():]

    base_valid = "function valid21(d,x,y){return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<d.room.w&&y<d.room.h&&d.room.collision[y*d.room.w+x]===0&&!d.objects.some(o=>o.x===x&&o.y===y);}"
    valid210 = "function valid21(d,x,y){return __wcStoryRoomCanStand210(d,x,y)}"
    valid215 = "function valid21(d,x,y){return __wcStoryRoomCanStand214(d,x,y)}"
    if valid215 in source:
        source=source.replace(valid215,base_valid,1)
    elif valid210 in source:
        source=source.replace(valid210,base_valid,1)

    base_room = "function room(id,pos){const def=roomDefs[id];if(!def)return;Audio222.play('door');room10={id,name:def.name,service:'Interagir'};const native=native21(id);let q=pos||native?.start||def.start;if(native&&(!valid21(native,q[0],q[1])||(!S.story.nativeRooms21&&id===S.story.room)))q=native.start;S.story.nativeRooms21=!!native;roomPlayer10={x:q[0],y:q[1]};S.story.room=id;S.story.pos=[...q];$('interior-title').textContent=def.name;$('interior').hidden=false;$('interior-service').innerHTML='<span aria-hidden=\"true\">A</span>Interagir';render();update();save();}"
    m=re.search(r"function room\(id,pos\)\{.*?\}(?=\s*function (?:resume|nearObject)\()", source, re.S)
    if m and "__wcNearestStoryRoomCell210" in m.group(0):
        source=source[:m.start()]+base_room+source[m.end():]
    base_resume = "function resume(){if(!S.mode)return;if(S.story.stage==='choose'&&!S.team.length){S.story.stage='lab';S.story.room='lab';}if(S.story.room&&isRoom(S.story.room)){room(S.story.room,S.story.pos);return;}if(S.story.stage==='home')room('bedroom');else if(S.story.stage==='rival')room('lab');}"
    if 'function resume()' not in source:
        m=re.search(r"function room\(id,pos\)\{.*?\}(?=\s*function nearObject\()",source,re.S)
        if m: source=source[:m.end()]+"\n "+base_resume+source[m.end():]
    source=source.replace(base_resume+"\n \n function nearObject",base_resume+"\n function nearObject",1)

    # Compatibility: the first 2.9.0 interior integration shipped a mixed
    # revision. These exact valid21()/step() bodies are legitimate Creator
    # changes, but differ from the later 2.9.4/2.9.5 patch fingerprints.
    # Normalize only these known bodies in memory; never write to the game.
    legacy_290 = {
      "function valid21(d,x,y){const r=d.room,w=r?.w||d.w||12,h=r?.h||d.h||7,collision=r?.collision||d.collision;return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<w&&y<h&&(!Array.isArray(collision)||collision[y*w+x]===0)&&!(d.objects||[]).some(o=>o.x===x&&o.y===y);}":
      "function valid21(d,x,y){return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<d.room.w&&y<d.room.h&&d.room.collision[y*d.room.w+x]===0&&!d.objects.some(o=>o.x===x&&o.y===y);}",
      "function step(dx,dy){if(blocked()||!room10)return;const n=native21(),d=n||roomDefs[room10.id],x=roomPlayer10.x+dx,y=roomPlayer10.y+dy,objects=d.objects||[];const stairs=n?.stairs||(objects.find(o=>o.type==='stairs')?[objects.find(o=>o.type==='stairs').x,objects.find(o=>o.type==='stairs').y]:null);if(stairs&&x===stairs[0]&&y===stairs[1]){stair21(room10.id);return;}const exits=n?(n.exit||[]):room10.id==='bedroom'?[]:[d.exit];if(exits.some(q=>Array.isArray(q)&&x===q[0]&&y===q[1])){exit();return;}if(n?!valid21(n,x,y):x<1||x>10||y<2||y>5||objects.some(o=>o.x===x&&o.y===y))return;roomPlayer10={x,y};Audio222.play('step');S.story.pos=[x,y];render();save();}":
      "function step(dx,dy){if(blocked()||!room10)return;const n=native21(),d=n||roomDefs[room10.id],x=roomPlayer10.x+dx,y=roomPlayer10.y+dy;const stairs=n?.stairs||(d.objects.find(o=>o.type==='stairs')?[d.objects.find(o=>o.type==='stairs').x,d.objects.find(o=>o.type==='stairs').y]:null);if(stairs&&x===stairs[0]&&y===stairs[1]){stair21(room10.id);return;}const exits=n?(n.exit||[]):room10.id==='bedroom'?[]:[d.exit];if(exits.some(q=>x===q[0]&&y===q[1])){exit();return;}if(n?!valid21(n,x,y):x<1||x>10||y<2||y>5||d.objects.some(o=>o.x===x&&o.y===y))return;roomPlayer10={x,y};Audio222.play('step');S.story.pos=[x,y];render();save();}",
    }
    for legacy, original in legacy_290.items():
        if legacy in source:
            source = source.replace(legacy, original, 1)

    native21_298 = "function native21(id=room10?.id){const d=nativeDefs21[id],r=d&&RomArt14.rooms[d.name],key=(room10?.map??S.map)+':'+id,custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[key];if(!r||!Array.isArray(r.collision)||r.collision.length!==r.w*r.h){if(!custom)return null;return {...(d||roomDefs[id]||{}),...custom,room:null,custom:true};}let room=r;if(custom?.collision){const collision=Array.isArray(custom.collision)&&custom.collision.length===r.w*r.h?custom.collision.slice():r.collision.slice(),objects=custom.objects||[],manualBlocks=Array.isArray(custom.manualBlocks)?custom.manualBlocks:[];for(let i=0;i<collision.length;i++){if(r.collision[i]!==0||collision[i]!==1||manualBlocks.includes(i))continue;const x=i%r.w,y=Math.floor(i/r.w),wall=objects.some(o=>o.x===x&&o.y===y&&o.type==='tile'&&/(?:^|[_\\s-])(?:wall|parede)(?:[_\\s-]|$)/i.test(String(o.asset_name||o.name||'')));if(!wall)collision[i]=0;}custom.collision=collision;room={...r,collision};}return {...d,...(custom||{}),room,custom:!!custom};}"
    native21_297 = "function native21(id=room10?.id){const d=nativeDefs21[id],r=d&&RomArt14.rooms[d.name],key=(room10?.map??S.map)+':'+id,custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[key];if(!r||!Array.isArray(r.collision)||r.collision.length!==r.w*r.h){if(!custom)return null;return {...(d||roomDefs[id]||{}),...custom,room:null,custom:true};}const room=custom?.collision?{...r,collision:custom.collision.slice()}:r;return {...d,...(custom||{}),room,custom:!!custom};}"
    if native21_298 in source:
        source = source.replace(native21_298, native21_297, 1)

    replacements={
      "function native21(id=room10?.id){const d=nativeDefs21[id],r=d&&RomArt14.rooms[d.name],key=(room10?.map??S.map)+':'+id,custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[key];if(!r||!Array.isArray(r.collision)||r.collision.length!==r.w*r.h){if(!custom)return null;return {...(d||roomDefs[id]||{}),...custom,room:null,custom:true};}const room=custom?.collision?{...r,collision:custom.collision.slice()}:r;return {...d,...(custom||{}),room,custom:!!custom};}":
      "function native21(id=room10?.id){const d=nativeDefs21[id],r=d&&RomArt14.rooms[d.name];return r&&Array.isArray(r.collision)&&r.collision.length===r.w*r.h?{...d,room:r}:null;}",
      "function valid21(d,x,y){const r=d.room,w=r?.w||d.w||12,h=r?.h||d.h||7,collision=r?.collision||d.collision;return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<w&&y<h&&(!Array.isArray(collision)||collision[y*w+x]===0)&&!(d.objects||[]).some(o=>o.x===x&&o.y===y&&!['tile','background'].includes(o.type));}":
      "function valid21(d,x,y){return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<d.room.w&&y<d.room.h&&d.room.collision[y*d.room.w+x]===0&&!d.objects.some(o=>o.x===x&&o.y===y);}",
      "function stair21(id){if(id==='bedroom')room('home',native21('home')?.start||[9,3]);else room('bedroom',native21('bedroom')?.start||[3,3]);}":
      "function stair21(id){if(id==='bedroom')room('home',native21('home')?[10,3]:[9,3]);else room('bedroom',native21('bedroom')?[10,3]:[9,3]);}",
      "room10={id,map:S.map,name:def.name,service:'Interagir'};":
      "room10={id,name:def.name,service:'Interagir'};",
      "function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;return (d.objects||[]).find(o=>!['bed','stairs','asset','tile','background','plant','table','chair','bookshelf','counter','computer','sofa','lamp','pot'].includes(o.type)&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}":
      "function nearObject(){const d=native21()||roomDefs[room10?.id];if(!d)return null;return d.objects.find(o=>!['bed','stairs'].includes(o.type)&&Math.abs(o.x-roomPlayer10.x)+Math.abs(o.y-roomPlayer10.y)===1);}",
      "function step(dx,dy){if(blocked()||!room10)return;const n=native21(),d=n||roomDefs[room10.id],x=roomPlayer10.x+dx,y=roomPlayer10.y+dy,objects=d.objects||[];const stairs=n?.stairs||(objects.find(o=>o.type==='stairs')?[objects.find(o=>o.type==='stairs').x,objects.find(o=>o.type==='stairs').y]:null);if(stairs&&x===stairs[0]&&y===stairs[1]){stair21(room10.id);return;}const exits=n?(n.exit||[]):room10.id==='bedroom'?[]:[d.exit];if(exits.some(q=>Array.isArray(q)&&x===q[0]&&y===q[1])){exit();return;}if(n?!valid21(n,x,y):x<1||x>10||y<2||y>5||objects.some(o=>o.x===x&&o.y===y&&!['tile','background'].includes(o.type)))return;roomPlayer10={x,y};Audio222.play('step');S.story.pos=[x,y];render();save();}":
      "function step(dx,dy){if(blocked()||!room10)return;const n=native21(),d=n||roomDefs[room10.id],x=roomPlayer10.x+dx,y=roomPlayer10.y+dy;const stairs=n?.stairs||(d.objects.find(o=>o.type==='stairs')?[d.objects.find(o=>o.type==='stairs').x,d.objects.find(o=>o.type==='stairs').y]:null);if(stairs&&x===stairs[0]&&y===stairs[1]){stair21(room10.id);return;}const exits=n?(n.exit||[]):room10.id==='bedroom'?[]:[d.exit];if(exits.some(q=>x===q[0]&&y===q[1])){exit();return;}if(n?!valid21(n,x,y):x<1||x>10||y<2||y>5||d.objects.some(o=>o.x===x&&o.y===y))return;roomPlayer10={x,y};Audio222.play('step');S.story.pos=[x,y];render();save();}",
      "function renderNative21(){const d=native21();if(!d||!d.room)return false;":
      "function renderNative21(){const d=native21();if(!d)return false;",
      "function render(){if(!room10||!isRoom(room10.id))return;if(renderNative21())return;const d={...roomDefs[room10.id],...(native21()||{})},c=$('interior-canvas').getContext('2d'),t=48;":
      "function render(){if(!room10||!isRoom(room10.id))return;if(renderNative21())return;const d=roomDefs[room10.id],c=$('interior-canvas').getContext('2d'),t=48;",
    }
    for patched,original in replacements.items():
        if patched in source:
            source=source.replace(patched,original,1)
        elif original not in source:
            raise ValueError("Não foi possível validar o patch de interiores do capítulo.")
    return source

def _patch_interiors_custom_assets295(source: str) -> str:
    marker="WORLD_CREATOR_INTERIOR_ASSETS_295"
    if marker in source:return source
    source=re.sub(r"\n// WORLD_CREATOR_INTERIOR_ASSETS_(?:290|295).*?/\* END_WORLD_CREATOR_INTERIOR_ASSETS_(?:290|295) \*/\n", "\n", source, flags=re.S)
    old_pass="function roomPass10(x,y){const n=nativeRoom15(),q=roomConfig15(),collision=q.collision||n?.collision,w=q.w||n?.w,h=q.h||n?.h;if(Array.isArray(collision)&&w&&h)return x>=0&&x<w&&y>=0&&y<h&&collision[y*w+x]===0&&!(q.npc&&x===q.npc[0]&&y===q.npc[1])&&!(q.objects||[]).some(o=>o.x===x&&o.y===y);if(n)return x>=0&&x<n.w&&y>=0&&y<n.h&&n.collision[y*n.w+x]===0&&!(x===q.npc[0]&&y===q.npc[1]);return x>=1&&x<=10&&y>=3&&y<=6&&!(y===3&&(x<=2||x>=9))}"
    new_pass="function roomPass10(x,y){const n=nativeRoom15(),q=roomConfig15(),collision=q.collision||n?.collision,w=q.w||n?.w,h=q.h||n?.h;if(Array.isArray(collision)&&w&&h)return x>=0&&x<w&&y>=0&&y<h&&collision[y*w+x]===0&&!(q.npc&&x===q.npc[0]&&y===q.npc[1])&&!(q.objects||[]).some(o=>o.x===x&&o.y===y&&!['tile','background'].includes(o.type));if(n)return x>=0&&x<n.w&&y>=0&&y<n.h&&n.collision[y*n.w+x]===0&&!(q.npc&&x===q.npc[0]&&y===q.npc[1]);return x>=1&&x<=10&&y>=3&&y<=6&&!(y===3&&(x<=2||x>=9))}"
    if old_pass in source:source=source.replace(old_pass,new_pass,1)
    anchor="\nfunction buildingNear10()"
    if anchor not in source:anchor="\nfunction nativeService15()"
    if anchor not in source:raise ValueError("Não encontrei o ponto de renderização dos interiores comuns para inserir o kit visual 2.9.5.")
    js=r"""
// WORLD_CREATOR_INTERIOR_ASSETS_295 — original props and full-room backgrounds for common interiors.
const __wcInteriorImagesCommon295=new Map();
function __wcInteriorImageCommon295(ref){if(!ref)return null;let im=__wcInteriorImagesCommon295.get(ref);if(im)return im;im=new Image();__wcInteriorImagesCommon295.set(ref,im);im.onload=()=>{if(room10&&!$('interior').hidden)renderRoom10()};im.src=new URL(ref+'?v=2.9.5',document.baseURI).href;return im;}
const __wcDrawCommonObjects295=(c,objects,ox,oy,k,fullW,fullH)=>{const list=objects||[];for(const o of list){if(o.type!=='background'||!o.sprite_ref)continue;const im=__wcInteriorImageCommon295(o.sprite_ref);if(im&&im.complete&&im.naturalWidth){c.imageSmoothingEnabled=false;c.drawImage(im,ox+(Number(o.x)||0)*k,oy+(Number(o.y)||0)*k,fullW,fullH)}}for(const o of list){if(o.type==='background')continue;if(o.sprite_ref){const im=__wcInteriorImageCommon295(o.sprite_ref);if(im&&im.complete&&im.naturalWidth){const w=Number(o.w_px)||32,h=Number(o.h_px)||32;c.imageSmoothingEnabled=false;c.drawImage(im,ox+(o.x+.5)*k-w*k/64,oy+(o.y+1)*k-h*k/32,w*k/32,h*k/32)}}else if(o.actor==null&&o.type!=='tile'){c.fillStyle='#725b43';c.fillRect(ox+o.x*k+7,oy+o.y*k+7,k*.7,k*.7)}}};
const __wcDrawCommonActors295=(c,q,ox,oy,k)=>{const p=RoomMotion203.position(),actors=(q.objects||[]).filter(o=>o.actor!=null).map(o=>({...o,id:o.actor}));if(q.npc)actors.push({x:q.npc[0],y:q.npc[1],id:q.npc[2]});actors.push({...p,id:S.avatar===7?7:0});actors.sort((a,b)=>a.y-b.y).forEach(o=>RomArt14.actor(c,o.id,ox+(o.x+.5)*k,oy+(o.y+1)*k,'down',false,k/16))};
const __wcDrawNativeRoomBase295=drawNativeRoom15;drawNativeRoom15=function(){const ok=__wcDrawNativeRoomBase295();if(!ok)return ok;const room=nativeRoom15(),q=roomConfig15();if(!room)return ok;const c=$('interior-canvas').getContext('2d'),cw=c.canvas.width,ch=c.canvas.height,k=Math.min(cw/room.w,ch/room.h),ox=(cw-room.w*k)/2,oy=(ch-room.h*k)/2;__wcDrawCommonObjects295(c,q.objects,ox,oy,k,room.w*k,room.h*k);__wcDrawCommonActors295(c,q,ox,oy,k);return ok};
const __wcRenderRoomBase295=renderRoom10;renderRoom10=function(){__wcRenderRoomBase295();if(!room10||Story20.isRoom(room10.id)||nativeRoom15())return;const custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[(room10.map??S.map)+':'+room10.id];if(!custom)return;const c=$('interior-canvas').getContext('2d'),tile=48;__wcDrawCommonObjects295(c,custom.objects,0,0,tile,c.canvas.width,c.canvas.height);__wcDrawCommonActors295(c,custom,0,0,tile)};
/* END_WORLD_CREATOR_INTERIOR_ASSETS_295 */
"""
    return source.replace(anchor,"\n"+js+anchor,1)


def _upgrade_common_room_floor_semantics298(source: str) -> str:
    """Normalize accidental floor blocks in already-saved common interiors."""
    old = "const roomConfig15Base45=roomConfig15;roomConfig15=function(){const base=roomConfig15Base45(),custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[(room10?.map??S.map)+':'+room10?.id];return custom?{...base,...custom,start:custom.start?custom.start.slice():base.start,exit:custom.exit?custom.exit.map(q=>Array.isArray(q)?(custom.exitY!==undefined?q[0]:q.slice()):q):base.exit,npc:custom.npc?custom.npc.slice():base.npc,service:custom.service?custom.service.slice():base.service,collision:custom.collision?custom.collision.slice():base.collision}:base;};"
    new = "const roomConfig15Base45=roomConfig15;function __wcRepairCommonCollision298(baseCollision,custom,w,h){if(!custom||!Array.isArray(baseCollision)||!Array.isArray(custom.collision)||custom.collision.length!==baseCollision.length)return custom?.collision;const collision=custom.collision.slice(),objects=custom.objects||[],manualBlocks=Array.isArray(custom.manualBlocks)?custom.manualBlocks:[];for(let i=0;i<collision.length;i++){if(baseCollision[i]!==0||collision[i]!==1||manualBlocks.includes(i))continue;const x=i%w,y=Math.floor(i/w),wall=objects.some(o=>o.x===x&&o.y===y&&o.type==='tile'&&/(?:^|[_\\s-])(?:wall|parede)(?:[_\\s-]|$)/i.test(String(o.asset_name||o.name||'')));if(!wall)collision[i]=0;}custom.collision=collision;return collision;}roomConfig15=function(){const base=roomConfig15Base45(),custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[(room10?.map??S.map)+':'+room10?.id],sourceRoom=room10?.id==='training'?TrainingRoom227:RomArt14.rooms[room10?.id==='gym'?'Ginásio':room10?.id==='shop'?'Loja Pokémon':'Centro Pokémon']||null,baseCollision=sourceRoom?.collision||base.collision,w=sourceRoom?.w||base.w,h=sourceRoom?.h||base.h;if(custom?.collision)__wcRepairCommonCollision298(baseCollision,custom,w,h);return custom?{...base,...custom,start:custom.start?custom.start.slice():base.start,exit:custom.exit?custom.exit.map(q=>Array.isArray(q)?(custom.exitY!==undefined?q[0]:q.slice()):q):base.exit,npc:custom.npc?custom.npc.slice():base.npc,service:custom.service?custom.service.slice():base.service,collision:custom.collision?custom.collision.slice():base.collision}:base;};"
    if new not in source:
        if old in source:
            source = source.replace(old, new, 1)
        # Some older/partial interiors.js variants do not use roomConfig15();
        # in that case the story-room repair remains active and no unknown code is rewritten.
    old_draw = "const __wcDrawCommonActors295=(c,q,ox,oy,k)=>{const p=RoomMotion203.position(),actors=(q.objects||[]).filter(o=>o.actor!=null).map(o=>({...o,id:o.actor}));if(q.npc)actors.push({x:q.npc[0],y:q.npc[1],id:q.npc[2]});actors.push({...p,id:S.avatar===7?7:0});actors.sort((a,b)=>a.y-b.y).forEach(o=>RomArt14.actor(c,o.id,ox+(o.x+.5)*k,oy+(o.y+1)*k,'down',false,k/16))};"
    new_draw = "const __wcDrawCommonActors295=(c,q,ox,oy,k)=>{const p=RoomMotion203.position(),actors=(q.objects||[]).filter(o=>o.actor!=null).map(o=>({...o,id:o.actor,dir:o.dir||'down',walking:!!o.walking}));if(q.npc)actors.push({x:q.npc[0],y:q.npc[1],id:q.npc[2],dir:q.npcDir||'down',walking:false});actors.push({...p,id:S.avatar===7?7:0,dir:p.dir||'down',walking:!!p.walking});actors.sort((a,b)=>a.y-b.y).forEach(o=>RomArt14.actor(c,o.id,ox+(o.x+.5)*k,oy+(o.y+1)*k,o.dir||'down',!!o.walking,k/16))};"
    if new_draw not in source:
        if old_draw in source:
            source = source.replace(old_draw, new_draw, 1)
        # A partial legacy interiors.js may not have the 2.9.5 visual overlay;
        # there is no actor helper to upgrade in that variant.
    return source


def _upgrade_common_room_floor_semantics299(source: str) -> str:
    """Apply the shared walkable-surface and collision migration to common interiors."""
    new = "function roomPass10(x,y){const n=nativeRoom15(),q=roomConfig15(),custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[(room10?.map??S.map)+':'+room10?.id],w=q.w||n?.w,h=q.h||n?.h;let collision=q.collision||n?.collision;if(custom&&Array.isArray(custom.collision)&&w&&h){const fixed=globalThis.__wcNormalizeInteriorCollision299(custom.collision,custom.objects,custom.manualBlocks,w,h,n?.collision,custom.collisionSchema);custom.collision=fixed.collision;custom.manualBlocks=fixed.manualBlocks;custom.collisionSchema=299;collision=custom.collision;}if(Array.isArray(collision)&&w&&h){const walkable=globalThis.__wcInteriorSurfaceWalkable299;return x>=0&&x<w&&y>=0&&y<h&&collision[y*w+x]===0&&!(q.npc&&x===q.npc[0]&&y===q.npc[1])&&!(q.objects||[]).some(o=>o.x===x&&o.y===y&&!(walkable&&walkable(o)));}if(n)return x>=0&&x<n.w&&y>=0&&y<n.h&&n.collision[y*n.w+x]===0&&!(q.npc&&x===q.npc[0]&&y===q.npc[1]);return x>=1&&x<=10&&y>=3&&y<=6&&!(y===3&&(x<=2||x>=9))}"
    m=re.search(r"function roomPass10\(x,y\)[^\r\n]*",source)
    if m:
        source=source[:m.start()]+new+source[m.end():]
    elif new not in source:
        raise ValueError('Não foi possível atualizar roomPass10() para liberar pisos comuns.')
    return source


def _upgrade_common_room_object_interactions219(source: str) -> str:
    marker = "WORLD_CREATOR_OBJECT_INTERACTIONS_219"
    if marker in source:
        return source
    anchor = "function serviceRoom10(){"
    if anchor not in source:
        raise ValueError("Não encontrei serviceRoom10() para integrar pontos de ação em interiores comuns.")
    block = r"""/* WORLD_CREATOR_OBJECT_INTERACTIONS_219 */
function nearCustomInteraction10(){const q=roomConfig15(),p=roomPlayer10;return (q.objects||[]).find(o=>o&&o.interactable===true&&Array.isArray(o.interaction_point)&&o.interaction_point[0]===p.x&&o.interaction_point[1]===p.y)||null}
/* END_WORLD_CREATOR_OBJECT_INTERACTIONS_219 */
"""
    source = source.replace(anchor, block + anchor, 1)
    old = "if(Story20.isRoom(room10.id)){Story20.service();return;}if(!nearCounter10())return;"
    new = "if(Story20.isRoom(room10.id)){Story20.service();return;}const action=nearCustomInteraction10();if(action){const dx=action.x-roomPlayer10.x,dy=action.y-roomPlayer10.y;RoomMotion203.face(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'));renderRoom10();Story20.dialogue([[action.name||'Interação',action.text||'Você interagiu com '+(action.name||'este objeto')+'.',action.portrait||'neighbor']]);return;}if(!nearCounter10())return;"
    if old in source:
        source = source.replace(old, new, 1)
    elif new not in source:
        raise ValueError("Não encontrei o ponto de entrada de serviceRoom10() para interações por objeto.")
    return source


def _patch_interiors_js45(source: str) -> str:
    if "WORLD_CREATOR_INTERIORS_45" in source:
        source = _upgrade_common_room_floor_semantics297(source)
        source = _patch_interiors_custom_assets295(source)
        source = _upgrade_common_room_floor_semantics299(_upgrade_common_room_floor_semantics298(source))
        source = upgrade_common_room_collision(source)
        source = _upgrade_story_room_asset_rendering210(source)
        source = _upgrade_common_room_object_interactions219(source)
        return _upgrade_common_room_object_rendering219(source)
    old="function nativeRoom15(){if(!room10||Story20.isRoom(room10.id))return null;if(room10.id==='training')return TrainingRoom227;return RomArt14.rooms[room10.id==='gym'?'Ginásio':room10.id==='shop'?'Loja Pokémon':'Centro Pokémon']||null;}"
    new="function nativeRoom15(){if(!room10||Story20.isRoom(room10.id))return null;const custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[(room10.map??S.map)+':'+room10.id];if(custom&&!['training','gym','shop','center','shelter'].includes(room10.id))return null;const base=room10.id==='training'?TrainingRoom227:RomArt14.rooms[room10.id==='gym'?'Ginásio':room10.id==='shop'?'Loja Pokémon':'Centro Pokémon']||null;return base&&custom?.collision?{...base,collision:custom.collision.slice()}:base;}"
    if old not in source:raise ValueError("Não encontrei nativeRoom15 para integrar os interiores.")
    source=source.replace(old,new,1)
    anchor="\nfunction nativeService15()"
    wrapper="\nconst roomConfig15Base45=roomConfig15;function __wcRepairCommonCollision298(baseCollision,custom,w,h){if(!custom||!Array.isArray(baseCollision)||!Array.isArray(custom.collision)||custom.collision.length!==baseCollision.length)return custom?.collision;const collision=custom.collision.slice(),objects=custom.objects||[],manualBlocks=Array.isArray(custom.manualBlocks)?custom.manualBlocks:[];for(let i=0;i<collision.length;i++){if(baseCollision[i]!==0||collision[i]!==1||manualBlocks.includes(i))continue;const x=i%w,y=Math.floor(i/w),wall=objects.some(o=>o.x===x&&o.y===y&&o.type==='tile'&&/(?:^|[_\\s-])(?:wall|parede)(?:[_\\s-]|$)/i.test(String(o.asset_name||o.name||'')));if(!wall)collision[i]=0;}custom.collision=collision;return collision;}roomConfig15=function(){const base=roomConfig15Base45(),custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[(room10?.map??S.map)+':'+room10?.id],sourceRoom=room10?.id==='training'?TrainingRoom227:RomArt14.rooms[room10?.id==='gym'?'Ginásio':room10?.id==='shop'?'Loja Pokémon':'Centro Pokémon']||null,baseCollision=sourceRoom?.collision||base.collision,w=sourceRoom?.w||base.w,h=sourceRoom?.h||base.h;if(custom?.collision)__wcRepairCommonCollision298(baseCollision,custom,w,h);return custom?{...base,...custom,start:custom.start?custom.start.slice():base.start,exit:custom.exit?custom.exit.map(q=>Array.isArray(q)?(custom.exitY!==undefined?q[0]:q.slice()):q):base.exit,npc:custom.npc?custom.npc.slice():base.npc,service:custom.service?custom.service.slice():base.service,collision:custom.collision?custom.collision.slice():base.collision}:base;};\nfunction nativeService15()"
    if anchor not in source:raise ValueError("Não encontrei ponto para integrar as configurações de interior.")
    source=source.replace(anchor,wrapper,1)
    source=source.replace("function roomPass10(x,y){const n=nativeRoom15();if(n){const q=roomConfig15();return x>=0&&x<n.w&&y>=0&&y<n.h&&n.collision[y*n.w+x]===0&&!(x===q.npc[0]&&y===q.npc[1]);}return x>=1&&x<=10&&y>=3&&y<=6&&!(y===3&&(x<=2||x>=9))}",
      "function roomPass10(x,y){const n=nativeRoom15(),q=roomConfig15(),collision=q.collision||n?.collision,w=q.w||n?.w,h=q.h||n?.h;if(Array.isArray(collision)&&w&&h)return x>=0&&x<w&&y>=0&&y<h&&collision[y*w+x]===0&&!(q.npc&&x===q.npc[0]&&y===q.npc[1])&&!(q.objects||[]).some(o=>o.x===x&&o.y===y);if(n)return x>=0&&x<n.w&&y>=0&&y<n.h&&n.collision[y*n.w+x]===0&&!(x===q.npc[0]&&y===q.npc[1]);return x>=1&&x<=10&&y>=3&&y<=6&&!(y===3&&(x<=2||x>=9))}",1)
    source=source.replace("if(nativeRoom15()?y===roomConfig15().exitY&&roomConfig15().exit.includes(x):y===6&&x===5){closeRoom10();return}",
      "const roomQ=roomConfig15(),exitHit=Number.isInteger(roomQ.exitY)?y===roomQ.exitY&&roomQ.exit.includes(x):(roomQ.exit||[]).some(p=>Array.isArray(p)&&p[0]===x&&p[1]===y);if(exitHit){closeRoom10();return}",1)
    source=source.replace("Story20.room(b.id,b.id==='home'?(RomArt14.rooms['Casa Aurora — térreo']?[4,7]:[5,5]):undefined);",
      "Story20.room(b.id,undefined);",1)
    source=source.replace("function nearCounter10(){if(nativeRoom15())return nativeService15();return roomPlayer10.y===3&&roomPlayer10.x>=4&&roomPlayer10.x<=7}",
      "function nearCounter10(){const custom=globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[(room10?.map??S.map)+':'+room10?.id];if(nativeRoom15()||custom)return nativeService15();return roomPlayer10.y===3&&roomPlayer10.x>=4&&roomPlayer10.x<=7}",1)
    source=source.replace("if(id==='shop'){RoomMotion203.face(nativeRoom15()?'left':'up');renderRoom10();Story20.dialogue([['Mercador','Bem-vindo! Confira os itens para sua aventura.']],()=>openRpg08('shop'));return}closeRoom10();challengeBrock20()}",
      "if(id==='shop'){RoomMotion203.face(nativeRoom15()?'left':'up');renderRoom10();Story20.dialogue([['Mercador','Bem-vindo! Confira os itens para sua aventura.']],()=>openRpg08('shop'));return}if(globalThis.LACOS_INTERIORES_WORLD_CREATOR45?.[(room10?.map??S.map)+':'+id]){Story20.dialogue([['Morador','Bem-vindo! Este interior está sendo preparado.']]);return}closeRoom10();challengeBrock20()}",1)
    source=source.replace("Audio222.play('door');room10=b;const n=nativeRoom15()?roomConfig15().start:[5,5];roomPlayer10={x:n[0],y:n[1]};",
      "Audio222.play('door');room10=b;const n=roomConfig15().start||[5,5];roomPlayer10={x:n[0],y:n[1]};",1)
    source=source.replace("Audio222.play('door');room10=b;const n=nativeRoom15()?roomConfig15().start:[5,5];roomPlayer10={x:n[0],y:n[1]};",
      "Audio222.play('door');room10=b;const n=roomConfig15().start||[5,5];roomPlayer10={x:n[0],y:n[1]};",1)
    source = _patch_interiors_custom_assets295("/* WORLD_CREATOR_INTERIORS_45 */\n"+source)
    source = _upgrade_common_room_floor_semantics299(_upgrade_common_room_floor_semantics298(source))
    source = upgrade_common_room_collision(source)
    source = _upgrade_story_room_asset_rendering210(source)
    source = _upgrade_common_room_object_interactions219(source)
    return _upgrade_common_room_object_rendering219(source)




def _upgrade_story_room_start_semantics210(source: str) -> str:
    """Resolve invalid saved/native room starts and make floor surfaces override stale collision bits."""
    helper = r"""/* WORLD_CREATOR_STORY_ROOM_START_210 */
function __wcStoryRoomIsFloor210(o){if(!o||typeof o!=='object')return false;const type=String(o.type||'').toLowerCase(),category=String(o.asset_category||'').toLowerCase(),name=String(o.asset_name||o.name||'').toLowerCase();if(/(?:^|[_\s-])(?:wall|parede|fence|barrier)(?:[_\s-]|$)/i.test(name))return false;return type==='tile'||type==='background'||category==='tilesets e terrenos'||/(?:^|[_\s-])(?:rug|carpet|tapete|carpete)(?:[_\s-]|$)/i.test(name)}
function __wcStoryRoomIsSolid210(o){if(!o||typeof o!=='object')return false;if(__wcStoryRoomIsFloor210(o))return false;return true}
function __wcStoryRoomCanStand210(d,x,y){const r=d?.room,w=Number(r?.w||d?.w||12),h=Number(r?.h||d?.h||7);if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=w||y>=h)return false;const objects=Array.isArray(d?.objects)?d.objects:[],at=objects.filter(o=>o&&o.x===x&&o.y===y);if(at.some(__wcStoryRoomIsSolid210))return false;if(at.some(__wcStoryRoomIsFloor210))return true;const collision=r?.collision||d?.collision;return !Array.isArray(collision)||collision.length!==w*h||collision[y*w+x]===0}
function __wcNearestStoryRoomCell210(d,target){const r=d?.room,w=Number(r?.w||d?.w||12),h=Number(r?.h||d?.h||7);if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1)return null;const tx=Math.max(0,Math.min(w-1,Number.isFinite(Number(target?.[0]))?Math.trunc(Number(target[0])):Math.floor(w/2))),ty=Math.max(0,Math.min(h-1,Number.isFinite(Number(target?.[1]))?Math.trunc(Number(target[1])):Math.floor(h/2)));if(__wcStoryRoomCanStand210(d,tx,ty))return [tx,ty];const candidates=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(__wcStoryRoomCanStand210(d,x,y))candidates.push([x,y]);candidates.sort((a,b)=>(Math.abs(a[0]-tx)+Math.abs(a[1]-ty))-(Math.abs(b[0]-tx)+Math.abs(b[1]-ty))||a[1]-b[1]||a[0]-b[0]);return candidates[0]||null}
/* END_WORLD_CREATOR_STORY_ROOM_START_210 */
"""
    if 'WORLD_CREATOR_STORY_ROOM_START_210' not in source:
        end_marker='/* END_WORLD_CREATOR_FLOOR_COLLISION_299 */'
        marker='function native21(id=room10?.id){'
        if end_marker in source:
            source=source.replace(end_marker,helper+'\n'+end_marker,1)
        elif marker in source:
            source=source.replace(marker,helper+'\n'+marker,1)
        else:
            raise ValueError('Não encontrei Story20 para inserir a validação de entrada 2.9.10.')
    valid_new = "function valid21(d,x,y){return __wcStoryRoomCanStand210(d,x,y)}"
    m=re.search(r"function valid21\(d,x,y\)\{.*?\}(?=\s*function stair21)",source,re.S)
    if m: source=source[:m.start()]+valid_new+source[m.end():]
    elif valid_new not in source: raise ValueError('Não foi possível atualizar valid21() na versão 2.9.10.')
    room_new = "function room(id,pos){const def=roomDefs[id];if(!def)return;Audio222.play('door');room10={id,map:S.map,name:def.name,service:'Interagir'};const native=native21(id);const requested=pos||native?.start||def.start;let q=requested;if(native){const reset=!valid21(native,q[0],q[1])||(!S.story.nativeRooms21&&id===S.story.room);if(reset){q=__wcNearestStoryRoomCell210(native,native.start||requested)||__wcNearestStoryRoomCell210(native,requested)||def.start;}else{q=__wcNearestStoryRoomCell210(native,q)||q;}}S.story.nativeRooms21=!!native;roomPlayer10={x:q[0],y:q[1]};S.story.room=id;S.story.pos=[...q];$('interior-title').textContent=def.name;$('interior').hidden=false;$('interior-service').innerHTML='<span aria-hidden=\"true\">A</span>Interagir';render();update();save();}"
    m=re.search(r"function room\(id,pos\)\{.*?\}(?=\s*function (?:resume|nearObject)\()",source,re.S)
    if m: source=source[:m.start()]+room_new+source[m.end():]
    elif room_new not in source: pass  # Partial regression fixtures may omit Story20.room().
    resume = "function resume(){if(!S.mode)return;if(S.story.stage==='choose'&&!S.team.length){S.story.stage='lab';S.story.room='lab';}if(S.story.room&&isRoom(S.story.room)){room(S.story.room,S.story.pos);return;}if(S.story.stage==='home')room('bedroom');else if(S.story.stage==='rival')room('lab');}"
    if 'function resume()' not in source:
        m=re.search(r"function room\(id,pos\)\{.*?\}(?=\s*function nearObject\()",source,re.S)
        if m: source=source[:m.end()]+"\n "+resume+source[m.end():]
    return source


def _upgrade_story_room_asset_rendering210(source: str) -> str:
    """Do not draw brown placeholder squares for missing/unresolved asset sprites."""
    old = "else if(o.actor==null&&o.type!=='tile'){"
    new = "else if(o.actor==null&&['plant','table','counter','chair','bookshelf','computer','sofa','lamp','pot'].includes(o.type)){"
    return source.replace(old,new)



def ensure_interior_editor_runtime45(game_root: Path) -> dict:
    """Install a standalone bridge; never rewrite chapter20.js/geography24.js/interiors.js."""
    game_root = Path(game_root).resolve()
    app_root = Path(__file__).resolve().parents[1]
    chapter = game_root / "chapter20.js"
    interiors = game_root / "interiors.js"
    index = game_root / "index.html"
    data_path = game_root / "mapas-interiores45.js"
    bridge_source = app_root / "assets" / "lacos" / "worldcreator-bridge.js"
    if not chapter.is_file() or not interiors.is_file() or not index.is_file():
        return {"ok": False, "message": "Arquivos essenciais do Pokémon Laços não encontrados; integração de interiores indisponível."}
    if not bridge_source.is_file():
        raise FileNotFoundError("assets/lacos/worldcreator-bridge.js não encontrado no World Creator.")

    compatibility = inspect_campaign_install(game_root, expected_map_count=19)
    if not compatibility.get("ok"):
        return {"ok": False, "message": compatibility.get("summary", "Campanha incompatível.")}

    migration = _restore_known_chapter20_runtime(game_root, app_root)
    if not data_path.exists():
        data_path.write_text("globalThis.LACOS_INTERIORES_WORLD_CREATOR45 = {};\n", encoding="utf-8")

    bridge_bytes = bridge_source.read_bytes()
    bridge_path = game_root / "worldcreator-bridge.js"
    old_bridge = bridge_path.read_bytes() if bridge_path.exists() else None
    old_index = index.read_bytes()
    html = old_index.decode("utf-8-sig", errors="replace")

    interior_tag = re.search(
        r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*interiors\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>',
        html, re.IGNORECASE,
    )
    if not interior_tag:
        raise ValueError("Não encontrei interiors.js no index.html para instalar a integração desacoplada.")

    data_tag = re.search(
        r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*mapas-interiores45\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>',
        html[interior_tag.end():], re.IGNORECASE,
    )
    if not data_tag:
        insert_at = interior_tag.end()
        html = html[:insert_at] + '\n<script src="mapas-interiores45.js?v=2.9.23"></script>' + html[insert_at:]
        data_tag = re.search(
            r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*mapas-interiores45\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>',
            html[interior_tag.end():], re.IGNORECASE,
        )
    if not data_tag:
        raise ValueError("Não foi possível posicionar mapas-interiores45.js no index.html.")
    absolute_data_end = interior_tag.end() + data_tag.end()

    bridge_tag = re.search(
        r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*worldcreator-bridge\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>',
        html, re.IGNORECASE,
    )
    bridge_version = hashlib.sha256(bridge_bytes).hexdigest()[:12]
    bridge_markup = f'<script src="worldcreator-bridge.js?v={bridge_version}"></script>'
    if bridge_tag:
        html = html[:bridge_tag.start()] + bridge_markup + html[bridge_tag.end():]
    else:
        # Place the bridge after the data sidecar and before visual-ui/Story20.init().
        visual_tag = re.search(
            r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*visual-ui\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>',
            html[absolute_data_end:], re.IGNORECASE,
        )
        insert_at = absolute_data_end + visual_tag.start() if visual_tag else absolute_data_end
        html = html[:insert_at] + "\n" + bridge_markup + "\n" + html[insert_at:]

    # Cache-bust only the data sidecar and the independent bridge.
    data_hash = hashlib.sha256(data_path.read_bytes()).hexdigest()[:12]
    html = _bust_script_cache(html, "mapas-interiores45.js", data_hash)
    html = _bust_script_cache(html, "worldcreator-bridge.js", bridge_version)

    index_bytes = html.encode("utf-8")
    changed = (old_bridge != bridge_bytes) or (old_index != index_bytes)
    backups = []
    stamp = datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    try:
        if old_bridge != bridge_bytes:
            if old_bridge is not None:
                backup = bridge_path.with_name(bridge_path.name + f".backup-{stamp}")
                shutil.copy2(bridge_path, backup)
                backups.append(backup.name)
            temp = bridge_path.with_suffix(".js.tmp")
            temp.write_bytes(bridge_bytes)
            temp.replace(bridge_path)
        if old_index != index_bytes:
            backup = index.with_name(index.name + f".backup-worldcreator-{stamp}")
            shutil.copy2(index, backup)
            backups.append(backup.name)
            temp = index.with_suffix(".html.tmp")
            temp.write_bytes(index_bytes)
            temp.replace(index)
        link_path = write_campaign_link_manifest(game_root, compatibility, "2.9.23")
    except Exception:
        if old_bridge is None:
            bridge_path.unlink(missing_ok=True)
        else:
            bridge_path.write_bytes(old_bridge)
        index.write_bytes(old_index)
        raise

    return {
        "ok": True,
        "changed": changed or migration.get("status") == "restored",
        "migration": migration,
        "bridge": bridge_path.name,
        "link_manifest": str(link_path),
        "backups": backups,
        "message": "Integração desacoplada instalada. Mapas e interiores ficam em arquivos de dados; scripts centrais não são regravados.",
    }


def _normalise_interior45(payload: dict) -> dict:
    if not isinstance(payload,dict):raise ValueError("Dados do interior inválidos.")
    map_id=payload.get("mapId");room_id=str(payload.get("roomId") or "")
    w,h=payload.get("w"),payload.get("h")
    if type(map_id) is not int or not 0<=map_id<120 or not re.fullmatch(r"[A-Za-z0-9_-]{1,48}",room_id):raise ValueError("Identificação do interior inválida.")
    if type(w) is not int or type(h) is not int or not 5<=w<=64 or not 5<=h<=48:raise ValueError("Dimensões do interior inválidas.")
    collision=payload.get("collision")
    if not isinstance(collision,list) or len(collision)!=w*h or any(type(v) is not int or v not in (0,1) for v in collision):raise ValueError("Grade de colisão do interior inválida.")
    def point(v,label):
        if v is None:return None
        if not isinstance(v,list) or len(v)!=2 or any(type(n) is not int for n in v) or not(0<=v[0]<w and 0<=v[1]<h):raise ValueError(label+" fora dos limites do interior.")
        return v[:]
    start=point(payload.get("start"),"Entrada")
    if start is None:raise ValueError("O interior precisa ter um ponto de entrada.")
    exits=payload.get("exit",[])
    if not isinstance(exits,list) or len(exits)>12:raise ValueError("Saídas do interior inválidas.")
    exits=[point(v,"Saída") for v in exits]
    stairs=point(payload.get("stairs"),"Escada")
    service=point(payload.get("service"),"Atendimento")
    npc=payload.get("npc")
    if npc is not None:
        if not isinstance(npc,list) or len(npc)!=3 or any(type(n) is not int for n in npc) or not(0<=npc[0]<w and 0<=npc[1]<h and 0<=npc[2]<=65535):raise ValueError("NPC do interior inválido.")
        npc=npc[:]
    manual_blocks=payload.get("manualBlocks",[])
    if not isinstance(manual_blocks,list) or len(manual_blocks)>w*h or any(type(v) is not int or not 0<=v<w*h for v in manual_blocks):raise ValueError("Células bloqueadas manualmente inválidas.")
    manual_blocks=sorted(set(manual_blocks))
    manual_walks=payload.get("manualWalks",[])
    if not isinstance(manual_walks,list) or len(manual_walks)>w*h or any(type(v) is not int or not 0<=v<w*h for v in manual_walks):raise ValueError("Células liberadas manualmente inválidas.")
    manual_walks=sorted(set(manual_walks)-set(manual_blocks))
    objects=payload.get("objects",[])
    if not isinstance(objects,list) or len(objects)>500:raise ValueError("Objetos do interior inválidos ou acima de 500 elementos.")
    clean_objects=[]
    for obj in objects:
        if not isinstance(obj,dict):raise ValueError("Objeto do interior inválido.")
        q=point([obj.get("x"),obj.get("y")],"Objeto")
        row={"x":q[0],"y":q[1],"type":str(obj.get("type") or "prop")[:24]}
        if obj.get("actor") is not None:
            if type(obj["actor"]) is not int or not 0<=obj["actor"]<=65535:raise ValueError("Sprite do objeto inválido.")
            row["actor"]=obj["actor"]
        if type(obj.get("interactable")) is bool:row["interactable"]=obj["interactable"]
        if obj.get("interaction_point") is not None:
            row["interaction_point"]=point(obj.get("interaction_point"),"Ponto de ação")
            row["interactable"]=True
        if obj.get("interaction_type") in {"tv_news","mother","dialogue"}:
            row["interaction_type"]=obj["interaction_type"]
            if row.get("interaction_point") is not None:
                row["interactable"]=True
        if obj.get("collision_mode") in {"none","anchor","bottom","full","custom"}:row["collision_mode"]=obj["collision_mode"]
        if obj.get("collision_cells") is not None:
            cells=obj["collision_cells"]
            if not isinstance(cells,list) or len(cells)>w*h or any(not isinstance(p,list) or len(p)!=2 or any(type(n) is not int for n in p) or not(-w<p[0]<w and -h<p[1]<h) for p in cells):raise ValueError("Máscara de colisão do asset inválida.")
            row["collision_cells"]=[p[:] for p in cells]
        if obj.get("name"):row["name"]=str(obj["name"])[:64]
        if obj.get("asset_id"):
            if not re.fullmatch(r"[a-f0-9]{24}",str(obj["asset_id"])):raise ValueError("Asset do interior inválido.")
            row["asset_id"]=str(obj["asset_id"])
        if obj.get("sprite_ref"):
            row["sprite_ref"]=_safe_sprite_ref(obj["sprite_ref"])
        for dim in ("w_px","h_px"):
            if obj.get(dim) is not None:
                if type(obj[dim]) is not int or not 1<=obj[dim]<=512:raise ValueError("Dimensões do asset do interior inválidas.")
                row[dim]=obj[dim]
        if obj.get("offset_y") is not None:
            if type(obj["offset_y"]) is not int or not -256<=obj["offset_y"]<=256:raise ValueError("Deslocamento do asset do interior inválido.")
            row["offset_y"]=obj["offset_y"]
        for meta in ("asset_name","asset_category","asset_rom","asset_platform"):
            if obj.get(meta):row[meta]=str(obj[meta])[:96]
        clean_objects.append(row)
    out={"w":w,"h":h,"collision":collision[:],"manualBlocks":manual_blocks,"manualWalks":manual_walks,"collisionSchema":314,"start":start,"exit":exits,"objects":clean_objects}
    if stairs:out["stairs"]=stairs
    if service:out["service"]=service
    if npc:out["npc"]=npc
    if type(payload.get("exitY")) is int and 0<=payload["exitY"]<h:out["exitY"]=payload["exitY"]
    if payload.get("npcDir") in {"up","down","left","right"}:out["npcDir"]=payload["npcDir"]
    return {"key":f"{map_id}:{room_id}","record":out}


def save_interior_changes(game_root: Path, payload: dict, app_root: Path | None = None) -> dict:
    game_root=Path(game_root).resolve();index=game_root/"index.html";data_path=game_root/"mapas-interiores45.js"
    if not index.is_file():raise FileNotFoundError("index.html não encontrado.")
    clean=_normalise_interior45(payload)
    asset_refs={}
    if app_root is not None:
        asset_refs=_persist_asset_data(game_root,Path(app_root).resolve(),payload.get("assetData",{}))
    for obj in clean["record"].get("objects",[]):
        if obj.get("asset_id") and not obj.get("sprite_ref"):
            obj["sprite_ref"]=asset_refs.get(obj["asset_id"],"")
        if obj.get("asset_id") and not obj.get("sprite_ref"):
            raise ValueError("O asset do interior ainda não foi preparado para gravação. Atualize o acervo e tente novamente.")
        if obj.get("sprite_ref"):
            target=(game_root/obj["sprite_ref"]).resolve()
            try:target.relative_to(game_root)
            except ValueError:raise ValueError("Referência de asset do interior fora da pasta do jogo.")
            if not target.is_file():raise FileNotFoundError(f"Asset do interior ausente: {obj['sprite_ref']}")
    raw=data_path.read_text(encoding="utf-8-sig") if data_path.exists() else "globalThis.LACOS_INTERIORES_WORLD_CREATOR45 = {};\n"
    m=re.search(r"globalThis\.LACOS_INTERIORES_WORLD_CREATOR45\s*=\s*",raw)
    config,_=json.JSONDecoder().raw_decode(raw[m.end():].lstrip()) if m else ({},0)
    if not isinstance(config,dict):config={}
    config[clean["key"]]=clean["record"]
    data_js="globalThis.LACOS_INTERIORES_WORLD_CREATOR45 = "+_safe_json(config)+";\n"
    old_data=data_path.read_bytes() if data_path.exists() else None;old_index=index.read_bytes()
    html=old_index.decode("utf-8-sig");tag=re.search(r'<script\b[^>]*\bsrc\s*=\s*["\'][^"\']*mapas-interiores45\.js(?:\?[^"\']*)?["\'][^>]*>\s*</script>',html,re.IGNORECASE)
    if not tag:
        html=ensure_interior_editor_runtime45(game_root) and index.read_text(encoding="utf-8")
    html=_bust_script_cache(html,"mapas-interiores45.js",hashlib.sha256(data_js.encode()).hexdigest()[:12])
    stamp=datetime.now().strftime("%Y%m%d_%H%M%S_%f")
    try:
        if old_data is not None:shutil.copy2(data_path,data_path.with_name(data_path.name+f".backup-{stamp}"))
        shutil.copy2(index,index.with_name(index.name+f".backup-{stamp}"))
        temp=data_path.with_suffix(".js.tmp");temp.write_text(data_js,encoding="utf-8");temp.replace(data_path)
        temp=index.with_suffix(".html.tmp");temp.write_text(html,encoding="utf-8");temp.replace(index)
    except Exception:
        if old_data is None:data_path.unlink(missing_ok=True)
        else:data_path.write_bytes(old_data)
        index.write_bytes(old_index)
        raise
    return {"ok":True,"message":"Interior salvo no Pokémon Laços. Feche e reabra o jogo para carregar as alterações.","key":clean["key"],"asset_refs":asset_refs}

def start_visual_editor_server(game_root: Path, app_root: Path):
    game_root=Path(game_root).resolve();app_root=Path(app_root).resolve();token=secrets.token_urlsafe(24)
    try:
        ensure_worldcreator_campaign_order45(game_root)
    except Exception as exc:
        print(f"[World Creator] Não foi possível preparar a ordem da campanha: {exc}")
    try:
        integration = ensure_interior_editor_runtime45(game_root)
        if not integration.get("ok"):
            print(f"[World Creator] Integração desacoplada não instalada: {integration.get('message', 'motivo não informado')}")
        else:
            migration = integration.get("migration", {})
            if migration.get("status") == "restored":
                print(f"[World Creator] chapter20.js recuperado para o runtime oficial 0.50.1. Backup: {migration.get('backup')}")
            print("[World Creator] Mapas e interiores conectados por arquivos de dados independentes.")
    except Exception as exc:
        print(f"[World Creator] Não foi possível preparar a integração desacoplada: {exc}")
    try:
        ensure_worldcreator_encounter_runtime(game_root)
    except Exception as exc:
        print(f"[World Creator] Não foi possível atualizar o runtime de encontros: {exc}")
    # Bootstrap the portable vault when the browser editor is opened, not only from the desktop home screen.
    try:
        from core.asset_vault import (ensure_asset_vault_schema, seed_emerald_reference_library,
                                      absorb_firered_runtime_library, index_all_vault_assets)
        vault_root=app_root/"POKEMON_ASSET_VAULT"
        ensure_asset_vault_schema(vault_root)
        seed_emerald_reference_library(app_root, vault_root)
        absorb_firered_runtime_library(game_root, vault_root)
        index_all_vault_assets(vault_root)
    except Exception:
        pass
    page=build_visual_editor_html(game_root).replace("__TOKEN_PLACEHOLDER__",token)
    asset_lookup={}
    asset_lock=threading.Lock()
    def refresh_asset_lookup():
        nonlocal asset_lookup
        records=_scan_asset_vault(app_root)
        with asset_lock: asset_lookup={item["id"]:item for item in records}
        return records
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,_format,*args): return
        def _send(self,status,body,content_type):
            self.send_response(status);self.send_header("Content-Type",content_type);self.send_header("Cache-Control","no-store")
            self.send_header("X-Content-Type-Options","nosniff");self.send_header("Content-Length",str(len(body)));self.end_headers();self.wfile.write(body)
        def do_GET(self):
            route=urlparse(self.path).path
            if route=="/":
                fresh=build_visual_editor_html(game_root).replace("__TOKEN_PLACEHOLDER__",token)
                self._send(200,fresh.encode("utf-8"),"text/html; charset=utf-8")
            elif route=="/health": self._send(200,b'{"ok":true}',"application/json")
            elif route=="/__world_creator_identity__":
                identity={"ok":True,"server_version":VISUAL_EDITOR_SERVER_VERSION,"app_root":str(app_root),"game_root":str(game_root)}
                self._send(200,_safe_json(identity).encode("utf-8"),"application/json; charset=utf-8")
            elif route=="/api/assets":
                records=refresh_asset_lookup()
                self._send(200,_safe_json({"count":len(records),"assets":records}).encode("utf-8"),"application/json; charset=utf-8")
            elif route=="/api/library":
                try:
                    from core.asset_vault import index_all_vault_assets, vault_summary
                    index_all_vault_assets(app_root/"POKEMON_ASSET_VAULT")
                    records=refresh_asset_lookup()
                    summary=vault_summary(app_root/"POKEMON_ASSET_VAULT")
                    try:
                        from core.integrations import engine_status
                        engines=engine_status()
                    except Exception:
                        engines={}
                    result={"ok":True,"summary":summary,"assets_count":len(records),"engines":engines,
                            "vault_path":str(app_root/"POKEMON_ASSET_VAULT")}
                    self._send(200,_safe_json(result).encode("utf-8"),"application/json; charset=utf-8")
                except Exception as exc:
                    self._send(500,_safe_json({"ok":False,"error":f"{type(exc).__name__}: {exc}"}).encode("utf-8"),"application/json; charset=utf-8")
            elif route.startswith("/vault/"):
                asset_id=route[len("/vault/"):]
                with asset_lock: record=asset_lookup.get(asset_id)
                if record is None:
                    refresh_asset_lookup()
                    with asset_lock: record=asset_lookup.get(asset_id)
                if record is None:
                    self._send(404,b"asset not found","text/plain");return
                target=(app_root/"POKEMON_ASSET_VAULT"/record["platform"]/record["rom_folder"]/record["relative_path"]).resolve()
                try: target.relative_to((app_root/"POKEMON_ASSET_VAULT").resolve())
                except ValueError:
                    self._send(403,b"forbidden","text/plain");return
                if not target.is_file():
                    self._send(404,b"asset not found","text/plain");return
                types={".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".gif":"image/gif",".webp":"image/webp",".bmp":"image/bmp"}
                self._send(200,target.read_bytes(),types.get(target.suffix.lower(),"application/octet-stream"))
            elif route.startswith("/game/"):
                rel=route[len("/game/"):];target=(game_root/rel).resolve()
                try: target.relative_to(game_root)
                except ValueError: self._send(403,b"forbidden","text/plain");return
                if not target.is_file(): self._send(404,b"not found","text/plain");return
                types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".png":"image/png",".jpg":"image/jpeg",".svg":"image/svg+xml"}
                self._send(200,target.read_bytes(),types.get(target.suffix.lower(),"application/octet-stream"))
            else: self._send(404,b"not found","text/plain")
        def do_POST(self):
            route=urlparse(self.path).path
            if self.headers.get("X-Lacos-Token")!=token:
                self._send(403,_safe_json({"ok":False,"error":"token inválido"}).encode("utf-8"),"application/json; charset=utf-8")
                return
            try:
                length=int(self.headers.get("Content-Length","0"))
                if route=="/api/import-rom":
                    if length<=0 or length>64*1024*1024:
                        raise ValueError("A ROM precisa ter até 64 MB.")
                    filename=unquote(self.headers.get("X-Rom-Filename","pokemon.gba"))
                    result=_import_rom_into_vault(app_root,filename,self.rfile.read(length))
                    records=refresh_asset_lookup()
                    result["assets_count"]=len(records)
                else:
                    if route in {"/api/install-hypercutter","/api/open-vault"}:
                        payload={}
                    else:
                        if length<=0 or length>32_000_000:
                            raise ValueError("Tamanho de envio inválido.")
                        payload=json.loads(self.rfile.read(length).decode("utf-8"))
                    if route=="/api/apply":
                        result=apply_campaign_changes(game_root,app_root,payload)
                    elif route=="/api/open-vault":
                        vault_path=app_root/"POKEMON_ASSET_VAULT"
                        vault_path.mkdir(parents=True,exist_ok=True)
                        if os.name == "nt":
                            os.startfile(str(vault_path))
                            result={"ok":True,"message":"Pasta do Asset Vault aberta no Explorador de Arquivos."}
                        else:
                            result={"ok":True,"message":str(vault_path)}
                    elif route=="/api/install-hypercutter":
                        if os.name != "nt":
                            raise RuntimeError("O instalador automático está disponível no Windows.")
                        installer=app_root/"tools"/"install_hypercutter.bat"
                        if not installer.is_file():
                            raise FileNotFoundError("tools/install_hypercutter.bat não encontrado.")
                        subprocess.Popen(["cmd","/c","start","",str(installer)],cwd=str(app_root))
                        result={"ok":True,"message":"Instalador do Hypercutter aberto. Se o Rust/Cargo não estiver instalado, o próprio instalador mostrará como preparar o ambiente."}
                    elif route=="/api/create-map":
                        result=create_custom_campaign_map(game_root,payload)
                    elif route=="/api/reorder-maps":
                        result=reorder_campaign_maps(game_root,payload)
                    elif route=="/api/save-interior":
                        result=save_interior_changes(game_root,payload,app_root)
                    elif route=="/api/save-crop":
                        refresh_asset_lookup()
                        with asset_lock: lookup=dict(asset_lookup)
                        result=_save_atlas_crop(app_root,lookup,payload)
                        refresh_asset_lookup()
                    elif route=="/api/reindex":
                        from core.asset_vault import index_all_vault_assets, vault_summary
                        index_all_vault_assets(app_root/"POKEMON_ASSET_VAULT")
                        records=refresh_asset_lookup()
                        result={"ok":True,"assets_count":len(records),"summary":vault_summary(app_root/"POKEMON_ASSET_VAULT")}
                    else:
                        self._send(404,'{"ok":false,"error":"rota não encontrada"}'.encode("utf-8"),"application/json; charset=utf-8")
                        return
                self._send(200,_safe_json(result).encode("utf-8"),"application/json; charset=utf-8")
            except Exception as exc:
                body=_safe_json({"ok":False,"error":f"{type(exc).__name__}: {exc}"}).encode("utf-8")
                self._send(400,body,"application/json; charset=utf-8")
    server=None
    for port in _visual_editor_port_candidates(app_root,game_root):
        try:
            candidate=ThreadingHTTPServer(("127.0.0.1",port),Handler)
        except OSError:
            identity=_existing_visual_editor_identity(port)
            if identity and Path(identity.get("game_root", "")).resolve()==game_root:
                if _existing_visual_editor_matches(port,app_root,game_root):
                    _write_visual_editor_port(app_root,game_root,port)
                    server=_ExistingVisualEditorServer(port)
                    break
                raise OSError("A porta persistente desta instalação está sendo usada por outra instância/versão do World Creator. Feche todas as janelas antigas do Creator e tente novamente. A porta não foi trocada para proteger o armazenamento do jogo.")
            continue
        candidate.daemon_threads=True
        try:
            _write_visual_editor_port(app_root,game_root,port)
        except Exception:
            candidate.server_close()
            raise
        server=candidate
        break
    if server is None:
        raise OSError("Não foi possível reservar uma porta local estável para o Editor Visual GBA. Feche outras instâncias do World Creator e tente novamente.")
    host,port=server.server_address
    if isinstance(server,ThreadingHTTPServer):
        threading.Thread(target=server.serve_forever,name="LacosVisualEditorHTTP",daemon=True).start()
    return server,f"http://{host}:{port}/"
