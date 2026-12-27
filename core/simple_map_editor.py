from __future__ import annotations

import copy
import hashlib
import json
import os
import re
import shutil
import subprocess
import tkinter as tk
import webbrowser
from pathlib import Path
from tkinter import messagebox, simpledialog, ttk

from core.lacos_map_editor import (
    LacosNativeMapEditor, TERRAIN_COLORS, TERRAIN_LABELS, TERRAIN_TYPES,
    BG, PANEL, PANEL2, TEXT, MUTED, GOLD,
)
from core.lacos_native import (
    apply_lacos_library_to_game, audit_lacos_game_folder, build_native_blank_map,
    map_dimensions, save_lacos_map_document, validate_native_map,
)
from core.emerald_catalog import preview_to_terrain, map_event_summary
from core.campaign_catalog import load_campaign_catalog, build_campaign_map_copy
from core.game_preview import build_game_preview
from core.campaign_link import inspect_campaign_install


CREATOR_VERSION = "2.9.23"


BIOMES = {
    "Floresta": "forest", "Cidade": "town", "Caverna": "cave",
    "Costa": "coast", "Campo": "meadow", "Rota": "route", "Vulcão": "volcano",
}





def _campaign_source_report(game_folder: Path | None, catalog: dict | None) -> dict:
    """Use stable game/campaign identity; source hashes never lock normal map editing."""
    maps = (catalog or {}).get("maps", [])
    map_count = len(maps) if isinstance(maps, list) else 0
    report = inspect_campaign_install(game_folder, expected_map_count=map_count)
    folder = Path(game_folder).resolve() if game_folder else None
    report["map_count"] = map_count
    report["files"] = report.get("files", {})
    for filename in ("chapter20.js", "geography24.js"):
        item = report["files"].get(filename, {})
        path = folder / filename if folder else None
        item["raw_digest"] = hashlib.sha256(path.read_bytes()).hexdigest() if path and path.is_file() else None
        item["expected_digest"] = None
        item["matches_catalog"] = bool(item.get("structural_ok"))
        item["normalizer"] = "verificação estrutural; SHA-256 não bloqueia edições"
        item["normalizer_error"] = None
        report["files"][filename] = item
    return report


def _format_campaign_source_report(report: dict) -> str:
    lines = [
        f"Pasta analisada: {report.get('game_path', '(desconhecida)')}",
        f"Versão do jogo: {report.get('game_version', 'não identificada')}",
        f"Versão da campanha: {report.get('campaign_version', 'não identificada')}",
        f"Mapas no catálogo local: {report.get('map_count', 0)}",
        f"Resultado: {'COMPATÍVEL' if report.get('ok') else 'NÃO RECONHECIDO'} ({report.get('mode', 'incompatível')})",
        "",
    ]
    for filename in ("chapter20.js", "geography24.js", "interiors.js", "game.js", "index.html"):
        item = report.get("files", {}).get(filename)
        if not item:
            continue
        status = "OK" if item.get("structural_ok") else "AUSENTE OU INCOMPLETO"
        lines.append(f"{filename}: {status}")
        if item.get("missing_signatures"):
            lines.append("  Faltando: " + ", ".join(item["missing_signatures"]))
    lines.extend([
        "",
        report.get("summary", "Validação inconclusiva."),
        "",
        "Mapas e interiores são gravados em arquivos de dados separados.",
        "chapter20.js e geography24.js não são regravados por edições do Creator; seus hashes não bloqueiam o trabalho.",
    ])
    return "\n".join(lines)


class CampaignMapBrowser(tk.Toplevel):
    """Visual browser for the 19 authored campaign areas; base maps are read-only references."""

    def __init__(self, master, catalog: dict, on_duplicate, *, on_edit_original=None, on_preview=None, source_matches: bool | None = None):
        super().__init__(master)
        self.title("Pokémon Laços — Mapas atuais da campanha")
        self.geometry("1180x760")
        self.minsize(980, 650)
        self.configure(bg=BG)
        self.catalog = catalog
        self.records = catalog["maps"]
        self.on_duplicate = on_duplicate
        self.on_edit_original = on_edit_original
        self.on_preview = on_preview
        self.source_matches = source_matches
        self.selected_index = 0
        self._build()
        self._refresh_info()

    def _build(self):
        header = tk.Frame(self, bg=PANEL2, padx=18, pady=13)
        header.pack(fill="x")
        tk.Label(header, text="MAPAS DA CAMPANHA", bg=PANEL2, fg=GOLD,
                 font=("Segoe UI", 16, "bold")).pack(anchor="w")
        tk.Label(header, text="Os 19 mapas são carregados do build atual. Edite o original ou abra a prévia gráfica do jogo.",
                 bg=PANEL2, fg=MUTED, font=("Segoe UI", 9)).pack(anchor="w", pady=(3, 0))
        if self.source_matches is False:
            tk.Label(header, text="BLOQUEADO: esta pasta do jogo não corresponde ao catálogo. A edição direta fica desativada para evitar alterar o mapa errado.",
                     bg=PANEL2, fg="#f0a08c", font=("Segoe UI", 9, "bold")).pack(anchor="w", pady=(7, 0))

        body = tk.Frame(self, bg=BG, padx=12, pady=12)
        body.pack(fill="both", expand=True)
        left = tk.Frame(body, bg=PANEL, width=280, padx=10, pady=10)
        left.pack(side="left", fill="y")
        left.pack_propagate(False)
        tk.Label(left, text="CIDADES, ROTAS E REGIÕES", bg=PANEL, fg=GOLD,
                 font=("Segoe UI", 9, "bold")).pack(anchor="w", pady=(0, 7))
        self.listbox = tk.Listbox(left, bg="#10191d", fg=TEXT, selectbackground="#31515a",
                                  relief="flat", highlightthickness=0, font=("Segoe UI", 9),
                                  activestyle="none")
        self.listbox.pack(fill="both", expand=True)
        for record in self.records:
            self.listbox.insert("end", f"{int(record['index']):02d}  ·  {record['name']}  ({record['width']}×{record['height']})")
        self.listbox.bind("<<ListboxSelect>>", self._select)
        self.listbox.selection_set(0)

        center = tk.Frame(body, bg=BG)
        center.pack(side="left", fill="both", expand=True, padx=12)
        self.preview_title = tk.StringVar(value="")
        tk.Label(center, textvariable=self.preview_title, bg=BG, fg=TEXT,
                 font=("Segoe UI", 11, "bold")).pack(anchor="w", pady=(0, 8))
        canvas_frame = tk.Frame(center, bg="#0b1215")
        canvas_frame.pack(fill="both", expand=True)
        self.canvas = tk.Canvas(canvas_frame, bg="#0b1215", highlightthickness=0)
        self.hbar = ttk.Scrollbar(canvas_frame, orient="horizontal", command=self.canvas.xview)
        self.vbar = ttk.Scrollbar(canvas_frame, orient="vertical", command=self.canvas.yview)
        self.canvas.configure(xscrollcommand=self.hbar.set, yscrollcommand=self.vbar.set)
        self.canvas.grid(row=0, column=0, sticky="nsew")
        self.vbar.grid(row=0, column=1, sticky="ns")
        self.hbar.grid(row=1, column=0, sticky="ew")
        canvas_frame.grid_rowconfigure(0, weight=1)
        canvas_frame.grid_columnconfigure(0, weight=1)

        right = tk.Frame(body, bg=PANEL, width=235, padx=12, pady=12)
        right.pack(side="right", fill="y")
        right.pack_propagate(False)
        tk.Label(right, text="DETALHES DO MAPA", bg=PANEL, fg=GOLD,
                 font=("Segoe UI", 9, "bold")).pack(anchor="w")
        self.details = tk.Label(right, text="", bg=PANEL, fg=TEXT, justify="left",
                                anchor="nw", wraplength=205, font=("Segoe UI", 9))
        self.details.pack(fill="both", expand=True, pady=(10, 10))
        self._button(right, "Editar mapa original", self._edit_original, primary=True).pack(fill="x")
        self._button(right, "Prévia gráfica GBA", self._preview).pack(fill="x", pady=(7, 0))
        self._button(right, "Duplicar e editar", self._duplicate).pack(fill="x", pady=(7, 0))
        self._button(right, "Fechar", self.destroy).pack(fill="x", pady=(7, 0))
        self._render_preview()

    def _button(self, parent, label, command, primary=False):
        return tk.Button(parent, text=label, command=command,
                         bg=GOLD if primary else "#26383e",
                         fg="#182126" if primary else TEXT,
                         activebackground="#e6bd68" if primary else "#36515a",
                         activeforeground="#182126" if primary else "#ffffff",
                         relief="flat", bd=0, padx=10, pady=10,
                         font=("Segoe UI", 9, "bold"), cursor="hand2")

    def _record(self):
        return self.records[self.selected_index]

    def _select(self, _event=None):
        selection = self.listbox.curselection()
        if not selection:
            return
        self.selected_index = int(selection[0])
        self._render_preview()
        self._refresh_info()

    def _render_preview(self):
        record = self._record()
        self.preview_title.set(f"{record['name']}  ·  {record['width']} × {record['height']} células")
        self.canvas.delete("all")
        codes = self.catalog["terrainCodes"]
        palette = TERRAIN_COLORS
        cell = 12
        ox, oy = 18, 18
        for y, row in enumerate(record["terrainRows"]):
            for x, code in enumerate(row):
                terrain = codes[code]
                color = palette.get(terrain, "#777777")
                self.canvas.create_rectangle(
                    ox + x * cell, oy + y * cell,
                    ox + (x + 1) * cell, oy + (y + 1) * cell,
                    fill=color, outline=""
                )
        # Building footprints are outlined in gold; people are small markers.
        for building in record.get("buildings", []):
            box = building.get("box") or [building.get("x", 0), building.get("y", 0), 1, 1]
            x, y, w, h = [int(v) for v in box]
            self.canvas.create_rectangle(ox+x*cell, oy+y*cell, ox+(x+w)*cell, oy+(y+h)*cell,
                                         outline="#f4c66a", width=2)
        for person in record.get("people", []):
            x, y = int(person.get("x", 0)), int(person.get("y", 0))
            color = "#f0c66d" if person.get("kind") in {"talk", "heal"} else "#e47d69"
            self.canvas.create_oval(ox+x*cell+2, oy+y*cell+2, ox+(x+1)*cell-2, oy+(y+1)*cell-2,
                                    fill=color, outline="#172126")
        w, h = int(record["width"]), int(record["height"])
        self.canvas.configure(scrollregion=(0, 0, ox*2+w*cell, oy*2+h*cell))

    def _refresh_info(self):
        record = self._record()
        people = record.get("people", [])
        supported = sum(1 for p in people if p.get("kind") in {"talk", "heal", "shop"})
        skipped = len(people) - supported
        portals = record.get("portals", [])
        portal_lines = []
        for portal in portals:
            side = {"W": "Oeste", "E": "Leste", "N": "Norte", "S": "Sul"}.get(portal.get("side"), portal.get("side"))
            portal_lines.append(f"• {side} → mapa {int(portal.get('map', 0)):02d}")
        details = [
            f"Mapa {int(record['index']):02d} de {len(self.records)-1:02d}",
            f"Dimensões: {record['width']} × {record['height']}",
            "",
            str(record.get("description") or ""),
            "",
            f"Personagens: {len(people)}",
            f"NPCs compatíveis para cópia: {supported}",
            f"Treinadores/eventos preservados à parte: {skipped}",
            f"Construções: {len(record.get('buildings', []))}",
            "",
            "Conexões:",
            *(portal_lines or ["• Sem conexão registrada"]),
            "",
            "Este mapa é uma referência da campanha. Para editar sem alterar o original, use 'Duplicar e editar'.",
        ]
        self.details.configure(text="\n".join(details))

    def _edit_original(self):
        record = self._record()
        if callable(self.on_edit_original):
            self.on_edit_original(record)
        else:
            messagebox.showinfo("Editar mapa original", "Abra o projeto do Pokémon Laços pela tela inicial para habilitar a edição direta.", parent=self)


    def _preview(self):
        if callable(self.on_preview):
            self.on_preview(self._record())


    def _duplicate(self):
        record = self._record()
        if callable(self.on_duplicate) and self.on_duplicate(record):
            self.destroy()


class CampaignTerrainEditor(tk.Toplevel):
    """Direct terrain editor for an original Chapter20 map; keeps events/buildings/connections intact."""
    def __init__(self, master, record: dict, catalog: dict, game_folder: Path):
        super().__init__(master)
        self.title(f"Pokémon Laços — Editar original: {record['name']}")
        self.geometry("1180x820")
        self.minsize(900, 650)
        self.configure(bg=BG)
        self.record = copy.deepcopy(record)
        self.catalog = catalog
        self.game_folder = Path(game_folder).resolve()
        self.terrain = [[catalog["terrainCodes"][code] for code in row] for row in record["terrainRows"]]
        self.cell = 22
        self.brush = tk.StringVar(value="path")
        self._dragging = False
        self._build()
        self._draw()

    def _build(self):
        head = tk.Frame(self, bg=PANEL2, padx=14, pady=10); head.pack(fill="x")
        tk.Label(head, text=f"EDITANDO MAPA ORIGINAL · {self.record['name']}", bg=PANEL2, fg=GOLD,
                 font=("Segoe UI", 13, "bold")).pack(side="left")
        tk.Button(head, text="Aplicar alteração ao jogo", command=self._apply, bg=GOLD, fg="#182126",
                  relief="flat", padx=14, pady=9, font=("Segoe UI", 9, "bold")).pack(side="right")
        body=tk.Frame(self,bg=BG,padx=12,pady=12);body.pack(fill="both",expand=True)
        left=tk.Frame(body,bg=PANEL,width=190,padx=10,pady=10);left.pack(side="left",fill="y");left.pack_propagate(False)
        tk.Label(left,text="TERRENOS",bg=PANEL,fg=GOLD,font=("Segoe UI",10,"bold")).pack(anchor="w",pady=(0,8))
        for terrain in ["plain","grass","tree","rock","water","path","paving","fence","sand","bridge","earth","gravel","mineral","shorepath","house"]:
            tk.Radiobutton(left,text=TERRAIN_LABELS[terrain],value=terrain,variable=self.brush,
                           bg=PANEL,fg=TEXT,selectcolor="#26383e",activebackground=PANEL,
                           font=("Segoe UI",9),anchor="w").pack(fill="x",pady=2)
        tk.Label(left,text="Clique ou arraste no mapa para pintar. NPCs, construções, conexões e eventos originais serão preservados.",
                 bg=PANEL,fg=MUTED,wraplength=165,justify="left",font=("Segoe UI",8)).pack(anchor="w",pady=(14,0))
        center=tk.Frame(body,bg="#0b1215");center.pack(side="left",fill="both",expand=True,padx=(12,0))
        self.canvas=tk.Canvas(center,bg="#0b1215",highlightthickness=0,cursor="crosshair")
        self.hbar=ttk.Scrollbar(center,orient="horizontal",command=self.canvas.xview)
        self.vbar=ttk.Scrollbar(center,orient="vertical",command=self.canvas.yview)
        self.canvas.configure(xscrollcommand=self.hbar.set,yscrollcommand=self.vbar.set)
        self.canvas.grid(row=0,column=0,sticky="nsew");self.vbar.grid(row=0,column=1,sticky="ns");self.hbar.grid(row=1,column=0,sticky="ew")
        center.grid_rowconfigure(0,weight=1);center.grid_columnconfigure(0,weight=1)
        self.canvas.bind("<Button-1>",self._paint);self.canvas.bind("<B1-Motion>",self._paint)
        self.status=tk.StringVar(value="Prévia do terreno original. Nenhum arquivo foi alterado ainda.")
        tk.Label(self,bg="#26383e",fg=TEXT,textvariable=self.status,anchor="w",padx=12,pady=7).pack(fill="x",side="bottom")

    def _draw(self):
        self.canvas.delete("all")
        h=len(self.terrain);w=len(self.terrain[0]) if h else 0
        for y,row in enumerate(self.terrain):
            for x,t in enumerate(row):
                color=TERRAIN_COLORS.get(t,"#777777")
                self.canvas.create_rectangle(x*self.cell,y*self.cell,(x+1)*self.cell,(y+1)*self.cell,
                                             fill=color,outline="#172126",width=1)
        self.canvas.configure(scrollregion=(0,0,w*self.cell,h*self.cell))

    def _paint(self,event):
        x=int(self.canvas.canvasx(event.x)//self.cell);y=int(self.canvas.canvasy(event.y)//self.cell)
        if 0<=y<len(self.terrain) and 0<=x<len(self.terrain[y]):
            t=self.brush.get()
            if self.terrain[y][x]!=t:
                self.terrain[y][x]=t
                x1,y1=x*self.cell,y*self.cell
                self.canvas.create_rectangle(x1,y1,x1+self.cell,y1+self.cell,fill=TERRAIN_COLORS.get(t,"#777777"),
                                             outline="#172126",width=1)
                self.status.set(f"Alteração local: {self.record['name']} · célula {x},{y} · {TERRAIN_LABELS[t]}.")

    def _apply(self):
        try:
            index=int(self.record["index"])
            if not (0 <= index < 19): raise ValueError("Índice de mapa-base fora do intervalo esperado.")
            audit=audit_lacos_game_folder(self.game_folder)
            if audit.get("errors"):
                raise ValueError("A instalação não passou na auditoria:\\n"+"\\n".join(audit["errors"]))
            campaign_report = _campaign_source_report(self.game_folder, self.catalog)
            if not campaign_report.get("ok"):
                raise ValueError(_format_campaign_source_report(campaign_report))
            override_path=self.game_folder/"campaign-map-overrides.js"
            overrides={}
            if override_path.is_file():
                raw=override_path.read_text(encoding="utf-8-sig",errors="replace")
                match=__import__("re").search(r"globalThis\.LACOS_CAMPAIGN_MAP_OVERRIDES\s*=\s*(\{.*\})\s*;?\s*$",raw.splitlines()[0])
                if match: overrides=json.loads(match.group(1))
            current_override = overrides.get(str(index), {})
            current_override.update({"name": self.record["name"], "terrain": self.terrain})
            overrides[str(index)] = current_override
            from core.visual_map_editor import _override_script, _ensure_campaign_override_after_runtime
            output = _override_script(overrides)
            if override_path.exists():
                stamp=__import__("datetime").datetime.now().strftime("%Y%m%d_%H%M%S")
                __import__("shutil").copy2(override_path,override_path.with_name(override_path.name+f".backup-{stamp}"))
            tmp=override_path.with_suffix(".js.tmp");tmp.write_text(output,encoding="utf-8");tmp.replace(override_path)
            index_file=self.game_folder/"index.html"
            html=index_file.read_text(encoding="utf-8-sig")
            html=_ensure_campaign_override_after_runtime(html, "2.7.2")
            if index_file.exists():
                stamp=__import__("datetime").datetime.now().strftime("%Y%m%d_%H%M%S")
                __import__("shutil").copy2(index_file,index_file.with_name(index_file.name+f".backup-{stamp}"))
            index_file.write_text(html,encoding="utf-8")
            # Keep the editor catalog synchronized with the exact terrain just applied to the game.
            self.catalog["maps"][index]["terrainRows"] = [
                "".join({v: k for k, v in self.catalog["terrainCodes"].items()}[cell] for cell in row)
                for row in self.terrain
            ]
            self.catalog["activeOverridesHash"] = hashlib.sha256(override_path.read_bytes()).hexdigest()
            catalog_path = Path(__file__).resolve().parents[1] / "assets" / "lacos" / "campaign-map-catalog.json"
            catalog_tmp = catalog_path.with_suffix(".json.tmp")
            catalog_tmp.write_text(json.dumps(self.catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            catalog_tmp.replace(catalog_path)
            self.status.set("Mapa original atualizado. O catálogo do editor também foi sincronizado. Reabra o jogo para carregar.")
            messagebox.showinfo("Mapa original atualizado",
                f"{self.record['name']} recebeu a alteração no terreno.\\n\\n"
                "O catálogo do editor também foi atualizado para não voltar à versão antiga.\\n"
                "Backup do arquivo de overrides e do index.html criado quando aplicável.\\n\\n"
                "Feche todas as abas do jogo e abra novamente o index.html.",parent=self)
        except Exception as exc:
            messagebox.showerror("Não foi possível aplicar",f"Nenhuma confirmação de sucesso: {type(exc).__name__}: {exc}",parent=self)



class IntegratedCampaignWorkspace(tk.Toplevel):
    """Single-screen campaign terrain workspace: campaign list, editable map, and asset/tool bank."""
    def __init__(self, master, catalog: dict, game_folder: Path, on_preview=None):
        super().__init__(master)
        self.title("Pokémon World Creator — Editor integrado da campanha")
        self.geometry("1450x900")
        self.minsize(1120, 700)
        self.configure(bg=BG)
        self.catalog = catalog
        self.game_folder = Path(game_folder).resolve()
        self.on_preview = on_preview
        self.current_index = 0
        self.cell = 24
        self.brush = tk.StringVar(value="path")
        self.status = tk.StringVar(value="Selecione um mapa à esquerda. As alterações só vão ao jogo quando clicar em Aplicar.")
        self._build()
        self._select_map(0)

    def _build(self):
        head = tk.Frame(self, bg=PANEL2, padx=14, pady=10)
        head.pack(fill="x")
        tk.Label(head, text="POKÉMON WORLD CREATOR · CAMPANHA", bg=PANEL2, fg=GOLD,
                 font=("Segoe UI", 14, "bold")).pack(side="left")
        tk.Button(head, text="Prévia gráfica do jogo", command=self._preview,
                  bg="#26383e", fg=TEXT, relief="flat", padx=10, pady=8).pack(side="right", padx=4)
        tk.Button(head, text="Aplicar ao Pokémon Laços", command=self._apply,
                  bg=GOLD, fg="#182126", relief="flat", padx=12, pady=8,
                  font=("Segoe UI", 9, "bold")).pack(side="right", padx=4)

        body = tk.Frame(self, bg=BG)
        body.pack(fill="both", expand=True, padx=10, pady=10)

        left = tk.Frame(body, bg=PANEL, width=230, padx=9, pady=9)
        left.pack(side="left", fill="y")
        left.pack_propagate(False)
        tk.Label(left, text="1 · MAPAS DA CAMPANHA", bg=PANEL, fg=GOLD,
                 font=("Segoe UI", 10, "bold")).pack(anchor="w")
        tk.Label(left, text=f"{len(self.catalog['maps'])} mapas carregados do catálogo sincronizado",
                 bg=PANEL, fg=MUTED, font=("Segoe UI", 8)).pack(anchor="w", pady=(3, 7))
        list_frame = tk.Frame(left, bg=PANEL)
        list_frame.pack(fill="both", expand=True)
        self.map_list = tk.Listbox(list_frame, bg="#10191d", fg=TEXT, selectbackground="#31515a",
                                   relief="flat", highlightthickness=0, font=("Segoe UI", 9),
                                   activestyle="none")
        scroll = ttk.Scrollbar(list_frame, orient="vertical", command=self.map_list.yview)
        self.map_list.configure(yscrollcommand=scroll.set)
        self.map_list.pack(side="left", fill="both", expand=True)
        scroll.pack(side="right", fill="y")
        for i, rec in enumerate(self.catalog["maps"]):
            self.map_list.insert("end", f"{i+1:02d} · {rec['name']}")
        self.map_list.bind("<<ListboxSelect>>", lambda _e: self._select_map_from_list())

        center = tk.Frame(body, bg="#0b1215")
        center.pack(side="left", fill="both", expand=True, padx=8)
        self.title_var = tk.StringVar(value="Selecione um mapa")
        tk.Label(center, textvariable=self.title_var, bg=PANEL2, fg=TEXT,
                 font=("Segoe UI", 10, "bold"), anchor="w", padx=10, pady=9).pack(fill="x", pady=(0, 6))
        canvas_wrap = tk.Frame(center, bg="#0b1215")
        canvas_wrap.pack(fill="both", expand=True)
        self.canvas = tk.Canvas(canvas_wrap, bg="#0b1215", highlightthickness=0, cursor="crosshair")
        self.vbar = ttk.Scrollbar(canvas_wrap, orient="vertical", command=self.canvas.yview)
        self.hbar = ttk.Scrollbar(canvas_wrap, orient="horizontal", command=self.canvas.xview)
        self.canvas.configure(yscrollcommand=self.vbar.set, xscrollcommand=self.hbar.set)
        self.canvas.grid(row=0, column=0, sticky="nsew")
        self.vbar.grid(row=0, column=1, sticky="ns")
        self.hbar.grid(row=1, column=0, sticky="ew")
        canvas_wrap.grid_rowconfigure(0, weight=1)
        canvas_wrap.grid_columnconfigure(0, weight=1)
        self.canvas.bind("<Button-1>", self._paint)
        self.canvas.bind("<B1-Motion>", self._paint)
        zoomrow = tk.Frame(center, bg=BG)
        zoomrow.pack(fill="x", pady=(6, 0))
        tk.Label(zoomrow, text="Zoom", bg=BG, fg=MUTED).pack(side="left")
        self.zoom = tk.IntVar(value=2)
        ttk.Combobox(zoomrow, textvariable=self.zoom, values=[1, 2, 3, 4], width=4,
                     state="readonly").pack(side="left", padx=6)
        self.zoom.trace_add("write", lambda *_: self._draw())

        right = tk.Frame(body, bg=PANEL, width=250, padx=10, pady=10)
        right.pack(side="right", fill="y")
        right.pack_propagate(False)
        tk.Label(right, text="2 · TERRENOS E FERRAMENTAS", bg=PANEL, fg=GOLD,
                 font=("Segoe UI", 10, "bold")).pack(anchor="w")
        tk.Label(right, text="Selecione e pinte diretamente no mapa.", bg=PANEL, fg=MUTED,
                 font=("Segoe UI", 8)).pack(anchor="w", pady=(3, 6))
        palette = tk.Frame(right, bg=PANEL)
        palette.pack(fill="x")
        order = ["plain", "grass", "tree", "rock", "water", "path", "paving", "fence",
                 "sand", "bridge", "earth", "gravel", "mineral", "shorepath", "house"]
        for i, terrain in enumerate(order):
            color = TERRAIN_COLORS[terrain]
            fg = "#10191d" if terrain in {"plain", "path", "sand", "paving", "gravel", "shorepath"} else "#ffffff"
            tk.Radiobutton(palette, text=TERRAIN_LABELS[terrain], value=terrain, variable=self.brush,
                           bg=color, fg=fg, selectcolor=color, activebackground=color,
                           font=("Segoe UI", 8, "bold"), indicatoron=False,
                           relief="flat", padx=3, pady=5).grid(row=i//2, column=i%2, sticky="ew", padx=2, pady=2)
        palette.grid_columnconfigure(0, weight=1)
        palette.grid_columnconfigure(1, weight=1)

        tk.Label(right, text="3 · BANCO DE ELEMENTOS", bg=PANEL, fg=GOLD,
                 font=("Segoe UI", 10, "bold")).pack(anchor="w", pady=(14, 4))
        self.asset_summary = tk.StringVar(value="Carregando elementos…")
        tk.Label(right, textvariable=self.asset_summary, bg=PANEL, fg=TEXT,
                 justify="left", anchor="w", wraplength=220, font=("Segoe UI", 8)).pack(fill="x")
        tk.Label(right, text="Personagens e construções existentes são preservados ao editar o terreno.",
                 bg=PANEL, fg=MUTED, justify="left", wraplength=220,
                 font=("Segoe UI", 8)).pack(anchor="w", pady=(6, 8))
        tk.Button(right, text="Gerar terreno aleatório", command=self._generate,
                  bg=GOLD, fg="#182126", relief="flat", padx=8, pady=8,
                  font=("Segoe UI", 9, "bold")).pack(fill="x", pady=(3, 4))
        tk.Button(right, text="Recarregar campanha", command=self._reload,
                  bg="#26383e", fg=TEXT, relief="flat", padx=8, pady=7).pack(fill="x")

        tk.Label(self, textvariable=self.status, bg="#26383e", fg=TEXT,
                 anchor="w", padx=12, pady=7, font=("Segoe UI", 9)).pack(fill="x", side="bottom")

    def _select_map_from_list(self):
        selected = self.map_list.curselection()
        if selected:
            self._select_map(int(selected[0]))

    def _select_map(self, index):
        if not (0 <= index < len(self.catalog["maps"])):
            return
        self.current_index = index
        self.record = copy.deepcopy(self.catalog["maps"][index])
        self.terrain = [[self.catalog["terrainCodes"][code] for code in row]
                        for row in self.record["terrainRows"]]
        self.title_var.set(f"{self.record['name']} · {self.record['width']}×{self.record['height']} células")
        self.map_list.selection_clear(0, "end")
        self.map_list.selection_set(index)
        self.map_list.see(index)
        people = self.record.get("people", [])
        buildings = self.record.get("buildings", [])
        self.asset_summary.set(f"NPCs/personagens no mapa: {len(people)}\nConstruções/estruturas: {len(buildings)}\n\nBiblioteca de sprites: disponível no Asset Vault; posicionamento visual de sprites será integrado na próxima etapa.")
        self._draw()

    def _draw(self):
        if not hasattr(self, "terrain"):
            return
        self.canvas.delete("all")
        cell = max(12, 12 * int(self.zoom.get()))
        h = len(self.terrain)
        w = len(self.terrain[0]) if h else 0
        for y, row in enumerate(self.terrain):
            for x, terrain in enumerate(row):
                self.canvas.create_rectangle(x*cell, y*cell, (x+1)*cell, (y+1)*cell,
                                             fill=TERRAIN_COLORS.get(terrain, "#777777"),
                                             outline="#172126", width=1)
        self.canvas.configure(scrollregion=(0, 0, w*cell, h*cell))

    def _paint(self, event):
        if not hasattr(self, "terrain"):
            return
        cell = max(12, 12 * int(self.zoom.get()))
        x = int(self.canvas.canvasx(event.x) // cell)
        y = int(self.canvas.canvasy(event.y) // cell)
        if 0 <= y < len(self.terrain) and 0 <= x < len(self.terrain[y]):
            terrain = self.brush.get()
            if self.terrain[y][x] != terrain:
                self.terrain[y][x] = terrain
                self.canvas.create_rectangle(x*cell, y*cell, (x+1)*cell, (y+1)*cell,
                                             fill=TERRAIN_COLORS.get(terrain, "#777777"),
                                             outline="#172126", width=1)
                self.status.set(f"Alteração pendente · {self.record['name']} · célula {x},{y}.")

    def _generate(self):
        import random
        if not hasattr(self, "terrain"):
            return
        if not messagebox.askyesno("Gerar terreno", "Substituir o terreno atual deste mapa por uma geração aleatória? A alteração só será aplicada ao jogo quando você confirmar em Aplicar.", parent=self):
            return
        h, w = len(self.terrain), len(self.terrain[0])
        biome = simpledialog.askstring("Bioma", "Digite: floresta, praia, montanha ou lago", initialvalue="floresta", parent=self)
        if not biome:
            return
        biome = biome.strip().lower()
        if biome not in {"floresta", "praia", "montanha", "lago"}:
            messagebox.showwarning("Bioma não reconhecido", "Use floresta, praia, montanha ou lago.", parent=self)
            return
        presets = {
            "floresta": ["grass", "tree", "tree", "plain", "path"],
            "praia": ["sand", "sand", "water", "shorepath", "plain"],
            "montanha": ["rock", "mineral", "earth", "path", "plain"],
            "lago": ["water", "water", "shorepath", "grass", "plain"],
        }
        pool = presets[biome]
        grid = [[random.choice(pool) for _ in range(w)] for _ in range(h)]
        # Create a connected walkable path across the generated map.
        y = h // 2
        for x in range(w):
            grid[y][x] = "path"
            if random.random() < 0.25 and y+1 < h:
                y += random.choice([-1, 1])
                y = max(1, min(h-2, y))
        self.terrain = grid
        self._draw()
        self.status.set(f"Terreno aleatório gerado ({biome}). Revise antes de aplicar.")

    def _reload(self):
        try:
            refreshed = load_campaign_catalog(Path(__file__).resolve().parents[1])
            self.catalog = refreshed
            self._select_map(self.current_index)
            self.status.set("Catálogo recarregado. Se houve mudanças externas, elas serão mostradas aqui.")
        except Exception as exc:
            messagebox.showerror("Recarregar campanha", str(exc), parent=self)

    def _preview(self):
        if callable(self.on_preview):
            self.on_preview(self.record)

    def _apply(self):
        # Reuse the same guarded, backup-producing direct-apply routine already validated for original maps.
        CampaignTerrainEditor._apply(self)
        # Reflect the newly applied terrain in this workspace and preserve selection.
        try:
            self.catalog = load_campaign_catalog(Path(__file__).resolve().parents[1])
            self._select_map(self.current_index)
        except Exception:
            pass


class SimpleLacosMapEditor(LacosNativeMapEditor):
    """Beginner-friendly shell around the stable native Laços map editor."""

    def __init__(self, master, initial_path: str | Path, *, game_folder: str | Path | None = None,
                 base_map_names: list[str] | None = None, on_close=None):
        self.game_folder = Path(game_folder).resolve() if game_folder else None
        self.campaign_catalog = load_campaign_catalog(Path(__file__).resolve().parents[1])
        self.base_map_names = list(base_map_names or [m["name"] for m in self.campaign_catalog["maps"]])
        self.on_close_callback = on_close
        self.source_reference = None
        self.campaign_browser = None
        self.integrated_workspace = None
        self.visual_editor_server = None
        self.visual_editor_url = None
        self.visual_editor_game_folder = None
        self.visual_editor_process = None
        self._visual_browser_confirmed = False
        self._visual_browser_url = None
        self.project_path = Path(initial_path).expanduser().resolve()
        self.campaign_source_matches = self._check_campaign_source()
        super().__init__(master, initial_path)
        self.title(f"Pokémon World Creator {CREATOR_VERSION} — Editor de Mapas")
        self.protocol("WM_DELETE_WINDOW", self.close_editor)
        self.state("zoomed") if self.tk.call("tk", "windowingsystem") == "win32" else None
        # The user should never land on an apparently broken empty canvas.
        self.after(500, self._open_integrated_workspace_if_ready)

    def _button(self, parent, label, command, primary=False, **kwargs):
        return tk.Button(
            parent, text=label, command=command,
            bg=GOLD if primary else "#26383e", fg="#182126" if primary else TEXT,
            activebackground="#e6bd68" if primary else "#36515a",
            activeforeground="#182126" if primary else "#ffffff",
            relief="flat", bd=0, padx=12, pady=9,
            font=("Segoe UI", 9, "bold"), cursor="hand2", **kwargs,
        )

    def _build_ui(self):
        self.configure(bg=BG)
        top = tk.Frame(self, bg=PANEL2, padx=16, pady=12)
        top.pack(fill="x")
        tk.Label(top, text=f"POKÉMON WORLD CREATOR  ·  VERSÃO {CREATOR_VERSION}", bg=PANEL2, fg=GOLD,
                 font=("Segoe UI", 16, "bold")).pack(side="left", padx=(0, 22))
        self._button(top, "← Início", self.close_editor).pack(side="left", padx=3)
        self._button(top, "Salvar projeto", self.save, primary=True).pack(side="left", padx=3)
        self._button(top, "Enviar para Pokémon Laços", self.apply_to_game, primary=True).pack(side="left", padx=3)
        self._button(top, "+ Criar mapa", self.add_new_map, primary=True).pack(side="left", padx=3)
        self._button(top, "Editor integrado da campanha", self.open_integrated_workspace).pack(side="left", padx=3)
        self._button(top, "Diagnóstico da campanha", self.show_campaign_diagnostic).pack(side="left", padx=3)
        self._button(top, "Desfazer", self.undo).pack(side="left", padx=(12, 3))
        self._button(top, "Refazer", self.redo).pack(side="left", padx=3)
        self._button(top, "Ajuda rápida", self.quick_help).pack(side="right")

        guide = tk.Frame(self, bg="#24363b", padx=14, pady=8)
        guide.pack(fill="x")
        tk.Label(guide, text="COMO EDITAR:  1. Escolha um mapa  →  2. Selecione um terreno  →  3. Clique ou arraste no mapa  →  4. Salve e envie ao jogo.",
                 bg="#24363b", fg="#e6d6ad", font=("Segoe UI", 9, "bold"), anchor="w").pack(fill="x")

        body = tk.Frame(self, bg=BG)
        body.pack(fill="both", expand=True, padx=12, pady=12)

        left = tk.Frame(body, bg=PANEL, width=245, padx=10, pady=10)
        left.pack(side="left", fill="y")
        left.pack_propagate(False)
        tk.Label(left, text="1 · MAPAS DO PROJETO", bg=PANEL, fg=GOLD,
                 font=("Segoe UI", 10, "bold")).pack(anchor="w")
        self.map_count_var = tk.StringVar(value="Abra uma biblioteca para começar")
        tk.Label(left, textvariable=self.map_count_var, bg=PANEL, fg=MUTED,
                 font=("Segoe UI", 8)).pack(anchor="w", pady=(2, 6))
        map_frame = tk.Frame(left, bg=PANEL)
        map_frame.pack(fill="both", expand=True)
        self.map_list = tk.Listbox(map_frame, bg="#10191d", fg=TEXT, selectbackground="#31515a",
                                   relief="flat", highlightthickness=0, font=("Segoe UI", 9), activestyle="none")
        map_scroll = ttk.Scrollbar(map_frame, orient="vertical", command=self.map_list.yview)
        self.map_list.configure(yscrollcommand=map_scroll.set)
        self.map_list.pack(side="left", fill="both", expand=True)
        map_scroll.pack(side="right", fill="y")
        self.map_list.bind("<<ListboxSelect>>", self._map_selected)
        self._button(left, "+ Criar mapa do zero", self.add_new_map, primary=True).pack(fill="x", pady=(8, 4))
        self._button(left, "Ver mapas da campanha (19)", self.open_campaign_browser).pack(fill="x", pady=(0, 4))
        self._button(left, "Redimensionar mapa", self.resize_map).pack(fill="x", pady=(0, 4))
        self._button(left, "Excluir mapa do projeto", self.delete_project_map).pack(fill="x")

        center = tk.Frame(body, bg=BG)
        center.pack(side="left", fill="both", expand=True, padx=10)
        info = tk.Frame(center, bg=PANEL2, padx=12, pady=9)
        info.pack(fill="x", pady=(0, 8))
        self.map_info_var = tk.StringVar(value="Carregando biblioteca de mapas…")
        tk.Label(info, textvariable=self.map_info_var, bg=PANEL2, fg=TEXT,
                 font=("Segoe UI", 10, "bold"), anchor="w").pack(fill="x")
        canvas_frame = tk.Frame(center, bg="#0b1215")
        canvas_frame.pack(fill="both", expand=True)
        self.canvas = tk.Canvas(canvas_frame, bg="#0b1215", highlightthickness=0, scrollregion=(0, 0, 1, 1),
                                cursor="crosshair")
        self.vscroll = ttk.Scrollbar(canvas_frame, orient="vertical", command=self.canvas.yview)
        self.hscroll = ttk.Scrollbar(canvas_frame, orient="horizontal", command=self.canvas.xview)
        self.canvas.configure(yscrollcommand=self.vscroll.set, xscrollcommand=self.hscroll.set)
        self.canvas.grid(row=0, column=0, sticky="nsew")
        self.vscroll.grid(row=0, column=1, sticky="ns")
        self.hscroll.grid(row=1, column=0, sticky="ew")
        canvas_frame.grid_rowconfigure(0, weight=1)
        canvas_frame.grid_columnconfigure(0, weight=1)
        self.canvas.bind("<Button-1>", self._paint_start)
        self.canvas.bind("<B1-Motion>", self._paint_drag)
        self.canvas.bind("<ButtonRelease-1>", self._paint_end)
        self.canvas.bind("<Button-3>", self._eyedrop)
        zoom_row = tk.Frame(center, bg=BG)
        zoom_row.pack(fill="x", pady=(6, 0))
        tk.Label(zoom_row, text="Zoom:", bg=BG, fg=MUTED).pack(side="left")
        ttk.Combobox(zoom_row, textvariable=self.zoom, values=[1, 2, 3], width=5, state="readonly").pack(side="left", padx=6)
        self.zoom.trace_add("write", lambda *_: self.redraw())
        tk.Label(zoom_row, text="Dica: botão direito copia o terreno de uma célula.", bg=BG, fg=MUTED,
                 font=("Segoe UI", 8)).pack(side="left", padx=10)

        right = tk.Frame(body, bg=PANEL, width=275, padx=10, pady=10)
        right.pack(side="right", fill="y")
        right.pack_propagate(False)
        tk.Label(right, text="2 · TERRENOS", bg=PANEL, fg=GOLD,
                 font=("Segoe UI", 10, "bold")).pack(anchor="w")
        tk.Label(right, text="Escolha o terreno e pinte no mapa.", bg=PANEL, fg=MUTED,
                 font=("Segoe UI", 8)).pack(anchor="w", pady=(2, 6))
        palette = tk.Frame(right, bg=PANEL)
        palette.pack(fill="x")
        order = ["plain", "grass", "tree", "rock", "water", "path", "paving", "fence", "sand", "bridge", "earth", "gravel", "mineral", "shorepath", "house"]
        for i, terrain in enumerate(order):
            color = TERRAIN_COLORS[terrain]
            fg = "#10191d" if terrain in {"plain", "path", "sand", "paving", "gravel", "shorepath"} else "#ffffff"
            btn = tk.Button(palette, text=TERRAIN_LABELS[terrain], command=lambda t=terrain: self._set_brush(t),
                            bg=color, fg=fg, activebackground=color, relief="flat", bd=0,
                            font=("Segoe UI", 8, "bold"), padx=3, pady=6, cursor="hand2")
            btn.grid(row=i // 2, column=i % 2, sticky="ew", padx=2, pady=2)
        palette.grid_columnconfigure(0, weight=1)
        palette.grid_columnconfigure(1, weight=1)

        tk.Label(right, text="FERRAMENTA", bg=PANEL, fg=GOLD,
                 font=("Segoe UI", 9, "bold")).pack(anchor="w", pady=(12, 4))
        tool_row = tk.Frame(right, bg=PANEL)
        tool_row.pack(fill="x")
        for value, label in (("brush", "Pincel"), ("fill", "Preencher área"), ("move", "Mover elemento")):
            tk.Radiobutton(tool_row, text=label, value=value, variable=self.tool, bg=PANEL, fg=TEXT,
                           selectcolor="#26383e", activebackground=PANEL, activeforeground=TEXT,
                           font=("Segoe UI", 8)).pack(anchor="w")

        tk.Label(right, text="3 · PERSONAGENS E CONSTRUÇÕES", bg=PANEL, fg=GOLD,
                 font=("Segoe UI", 9, "bold")).pack(anchor="w", pady=(12, 4))
        self.entity_tree = ttk.Treeview(right, columns=("type", "name", "pos"), show="headings", height=8)
        for col, title, width in (("type", "Tipo", 60), ("name", "Nome", 125), ("pos", "X/Y", 55)):
            self.entity_tree.heading(col, text=title)
            self.entity_tree.column(col, width=width, anchor="w")
        self.entity_tree.pack(fill="x")
        self.entity_tree.bind("<<TreeviewSelect>>", self._entity_selected)
        entity_buttons = tk.Frame(right, bg=PANEL)
        entity_buttons.pack(fill="x", pady=(6, 0))
        self._button(entity_buttons, "+ NPC", self.add_npc).pack(side="left", padx=(0, 3))
        self._button(entity_buttons, "+ Casa", self.add_building).pack(side="left", padx=3)
        self._button(entity_buttons, "Editar", self.edit_entity).pack(side="left", padx=3)
        self._button(entity_buttons, "Remover", self.delete_entity).pack(side="left", padx=3)
        self._button(right, "Entradas e saídas", self.edit_connections).pack(fill="x", pady=(8, 0))

        self.status_var = tk.StringVar(value="Pronto. Selecione um mapa na lista à esquerda.")
        tk.Label(self, textvariable=self.status_var, bg="#26383e", fg=TEXT, anchor="w",
                 padx=14, pady=8, font=("Segoe UI", 9)).pack(fill="x", side="bottom")

    def _refresh_map_list(self):
        super()._refresh_map_list()
        if hasattr(self, "map_count_var"):
            self.map_count_var.set(
                f"{len(self.maps)} mapa(s) do projeto · {len(self.campaign_catalog['maps'])} mapas originais disponíveis"
            )

    def _check_campaign_source(self):
        self.campaign_source_report = _campaign_source_report(self.game_folder, self.campaign_catalog)
        if not self.game_folder:
            return None
        return bool(self.campaign_source_report.get("ok"))

    def show_campaign_diagnostic(self):
        report = _campaign_source_report(self.game_folder, self.campaign_catalog)
        self.campaign_source_report = report
        title = "Diagnóstico da campanha"
        message = _format_campaign_source_report(report)
        if report.get("ok"):
            self.status_var.set("Campanha validada: " + report.get("summary", "compatível"))
            messagebox.showinfo(title, message, parent=self)
        else:
            self.status_var.set("Campanha não reconhecida: " + report.get("summary", "verificação necessária"))
            messagebox.showwarning(title, message, parent=self)

    def _open_integrated_workspace_if_ready(self):
        if not self.winfo_exists():
            return
        if not self.game_folder or not self.game_folder.is_dir():
            self.status_var.set("Editor web não iniciado: a pasta do Pokémon Laços não está vinculada.")
            return
        if not (self.game_folder / "index.html").is_file():
            self.status_var.set("Editor web não iniciado: index.html não encontrado na pasta selecionada.")
            return
        match = self._check_campaign_source()
        if match is True:
            self.open_integrated_workspace()
        elif match is False:
            report = self.campaign_source_report or _campaign_source_report(self.game_folder, self.campaign_catalog)
            self.status_var.set("Editor web bloqueado: " + report.get("summary", "campanha não reconhecida"))
            messagebox.showwarning(
                "Diagnóstico da campanha",
                _format_campaign_source_report(report),
                parent=self,
            )
        else:
            self.status_var.set("Editor web não iniciado: não foi possível validar os arquivos-base da campanha.")

    def _find_standalone_browser(self) -> str | None:
        """Find Edge/Chrome for a clean app-mode window without browser tabs or address bar."""
        candidates = []
        if os.name == "nt":
            for env_name in ("PROGRAMFILES(X86)", "PROGRAMFILES", "LOCALAPPDATA"):
                root = os.environ.get(env_name)
                if not root:
                    continue
                candidates.extend([
                    Path(root) / "Microsoft" / "Edge" / "Application" / "msedge.exe",
                    Path(root) / "Google" / "Chrome" / "Application" / "chrome.exe",
                ])
            for root in (Path("C:/Program Files (x86)"), Path("C:/Program Files")):
                candidates.extend([
                    root / "Microsoft/Edge/Application/msedge.exe",
                    root / "Google/Chrome/Application/chrome.exe",
                ])
        for candidate in candidates:
            if candidate.is_file():
                return str(candidate)
        for command in ("msedge", "chrome", "google-chrome", "chromium"):
            found = shutil.which(command)
            if found:
                return found
        return None

    def _launch_visual_editor_window(self) -> bool:
        """Open the web editor through the user's normal default browser."""
        if not self.visual_editor_url:
            return False

        # The previous workflow used the normal browser URL association. Prefer
        # that path on Windows instead of Chromium app mode or a private profile.
        if os.name == "nt":
            try:
                os.startfile(self.visual_editor_url)
                self.status_var.set("Editor Visual GBA aberto no navegador padrão.")
                try:
                    self.iconify()
                except Exception:
                    pass
                return True
            except Exception:
                pass

        try:
            if webbrowser.open(self.visual_editor_url, new=2, autoraise=True):
                self.status_var.set("Editor Visual GBA aberto no navegador padrão.")
                return True
        except Exception:
            pass

        # Last-resort fallback: open a normal browser window, never --app mode.
        browser = self._find_standalone_browser()
        if not browser:
            return False
        app_root = Path(__file__).resolve().parents[1]
        args = [browser, "--new-window", self.visual_editor_url]
        flags = 0
        if os.name == "nt":
            flags = getattr(subprocess, "DETACHED_PROCESS", 0x00000008) | getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0x00000200)
        try:
            self.visual_editor_process = subprocess.Popen(
                args, cwd=str(app_root), creationflags=flags,
                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
            )
            self._visual_browser_confirmed = False
            self._visual_browser_url = self.visual_editor_url
            self.after(1400, self._poll_visual_editor_window)
            return True
        except Exception:
            self.visual_editor_process = None
            return False

    def _poll_visual_editor_window(self):
        process = self.visual_editor_process
        if process is None or not self.winfo_exists():
            return
        code = process.poll()
        if code is None:
            self._visual_browser_confirmed = True
            self.withdraw()
            self.after(700, self._poll_visual_editor_window)
            return
        self.visual_editor_process = None
        if not self._visual_browser_confirmed:
            # Some Chromium installations hand off the app URL to another process.
            # Keep the desktop shell available and use the user's normal browser as fallback.
            self.deiconify()
            self.lift()
            if self._visual_browser_url:
                webbrowser.open(self._visual_browser_url)
            self.status_var.set("Editor aberto no navegador padrão. Para modo janela, instale/atualize Microsoft Edge ou Chrome.")
            return
        # The standalone editor window was closed: release the local server and return home.
        self.close_editor()

    def open_integrated_workspace(self):
        if not self.game_folder or not self.game_folder.is_dir():
            messagebox.showerror(
                "Pasta do jogo",
                "Abra o Pokémon Laços e selecione a pasta que contém index.html.",
                parent=self,
            )
            return
        self.campaign_source_matches = self._check_campaign_source()
        if not self.campaign_source_matches:
            report = self.campaign_source_report or _campaign_source_report(self.game_folder, self.campaign_catalog)
            messagebox.showerror(
                "Campanha não reconhecida",
                _format_campaign_source_report(report),
                parent=self,
            )
            return
        try:
            current_game = self.game_folder.resolve()
            if (self.visual_editor_server is not None and
                    self.visual_editor_game_folder == current_game):
                if self.visual_editor_process is not None and self.visual_editor_process.poll() is None:
                    self.status_var.set("O Editor Visual GBA já está aberto no navegador.")
                    return
                self._launch_visual_editor_window()
                return
            if self.visual_editor_server is not None:
                try:
                    self.visual_editor_server.shutdown()
                    self.visual_editor_server.server_close()
                except Exception:
                    pass
                self.visual_editor_server = None
            from core.visual_map_editor import start_visual_editor_server
            app_root = Path(__file__).resolve().parents[1]
            self.visual_editor_server, self.visual_editor_url = start_visual_editor_server(
                current_game, app_root
            )
            self.visual_editor_game_folder = current_game
            opened = self._launch_visual_editor_window()
            if not opened:
                messagebox.showinfo(
                    "Editor visual GBA",
                    "O editor visual foi iniciado. Abra este endereço no navegador:\n" + self.visual_editor_url,
                    parent=self,
                )
        except Exception as exc:
            messagebox.showerror(
                "Não foi possível abrir o editor visual",
                f"{type(exc).__name__}: {exc}",
                parent=self,
            )

    def _open_campaign_browser_if_empty(self):
        if self.winfo_exists() and self.document and not self.maps and not self.campaign_browser:
            self.open_campaign_browser()

    def open_campaign_browser(self):
        if self.campaign_browser and self.campaign_browser.winfo_exists():
            self.campaign_browser.lift()
            return
        self.campaign_browser = CampaignMapBrowser(
            self, self.campaign_catalog, self._duplicate_campaign_map,
            on_edit_original=self._edit_original_campaign_map,
            on_preview=self._open_gba_campaign_preview,
            source_matches=self.campaign_source_matches,
        )
        self.campaign_browser.bind("<Destroy>", lambda _e: setattr(self, "campaign_browser", None), add="+")

    def _open_gba_campaign_preview(self, record: dict):
        if not self.game_folder or not self.game_folder.is_dir():
            messagebox.showerror("Prévia gráfica GBA",
                                 "Abra primeiro a pasta do Pokémon Laços que contém index.html.", parent=self)
            return
        try:
            # Always regenerate from the selected live game folder; never reuse a stale preview.
            output = Path(__file__).resolve().parents[1] / "POKEMON_ASSET_VAULT" / "PREVIEWS" / "pokemon_lacos_live_gba_preview.html"
            output.parent.mkdir(parents=True, exist_ok=True)
            build_game_preview(self.game_folder, output)
            webbrowser.open(output.as_uri())
            self.status_var.set(f"Prévia gráfica aberta: {record['name']}")
        except Exception as exc:
            messagebox.showerror("Não foi possível gerar a prévia GBA",
                                 f"{type(exc).__name__}: {exc}", parent=self)

    def _edit_original_campaign_map(self, record: dict):
        if not self.game_folder or not self.game_folder.is_dir():
            messagebox.showinfo("Editar mapa original",
                                "Abra primeiro a pasta principal do Pokémon Laços pela tela inicial.", parent=self)
            return
        self.campaign_source_matches = self._check_campaign_source()
        if not self.campaign_source_matches:
            report = self.campaign_source_report or _campaign_source_report(self.game_folder, self.campaign_catalog)
            messagebox.showerror(
                "Campanha não reconhecida",
                _format_campaign_source_report(report),
                parent=self,
            )
            return
        CampaignTerrainEditor(self, record, self.campaign_catalog, self.game_folder)

    def _duplicate_campaign_map(self, record: dict) -> bool:
        if not self.document or self.document.get("format") != "js_library":
            messagebox.showinfo("Biblioteca do Pokémon Laços",
                                "Abra a biblioteca mapas-personalizados43.js antes de duplicar um mapa da campanha.",
                                parent=self)
            return False
        if len(self.maps) >= 100:
            messagebox.showwarning("Limite de mapas", "A biblioteca do jogo aceita até 100 mapas personalizados.", parent=self)
            return False
        self.campaign_source_matches = self._check_campaign_source()
        if not self.campaign_source_matches:
            report = self.campaign_source_report or _campaign_source_report(self.game_folder, self.campaign_catalog)
            messagebox.showerror(
                "Campanha não reconhecida",
                _format_campaign_source_report(report),
                parent=self,
            )
            return False
        try:
            map_data, sidecar = build_campaign_map_copy(record, self.campaign_catalog)
            self._snapshot_library()
            self.maps.append(map_data)
            self.current_index = len(self.maps) - 1
            self._refresh_map_list()
            self._load_current_map()
            sidecar_dir = self.project_path.parent / "campaign_references"
            sidecar_dir.mkdir(parents=True, exist_ok=True)
            sidecar_path = sidecar_dir / f"{map_data['id']}_source.json"
            sidecar_path.write_text(json.dumps(sidecar, ensure_ascii=False, indent=2), encoding="utf-8")
            self.status_var.set(
                f"Cópia editável criada: {record['name']} · {map_data['w']}×{map_data['h']}. "
                "O mapa original da campanha permanece intacto."
            )
            messagebox.showinfo(
                "Mapa pronto para editar",
                f"Criei uma cópia editável de '{record['name']}'.\n\n"
                f"Dimensões: {map_data['w']}×{map_data['h']}\n"
                f"NPCs compatíveis copiados: {len(map_data['people'])}\n"
                f"Construções copiadas: {len(map_data['buildings'])}\n\n"
                "Treinadores, líderes e eventos avançados foram preservados em um arquivo complementar, "
                "mas ainda não são compilados para o runtime nesta versão.\n\n"
                "A cópia foi criada no projeto local. Edite, clique em Salvar projeto e depois em Enviar para Pokémon Laços.",
                parent=self,
            )
            return True
        except Exception as exc:
            messagebox.showerror("Não foi possível duplicar o mapa",
                                 f"{type(exc).__name__}: {exc}", parent=self)
            return False

    def delete_project_map(self):
        if not self.document or not self.maps:
            messagebox.showinfo("Excluir mapa", "Não há mapas personalizados para excluir.", parent=self)
            return
        if self.document.get("format") != "js_library":
            messagebox.showwarning("Exclusão protegida",
                                   "A exclusão pela lista está disponível para mapas personalizados da biblioteca 4.3.",
                                   parent=self)
            return
        item = self.maps[self.current_index]
        name = str(item.get("name") or item.get("id") or f"Mapa {self.current_index + 1}")
        if not messagebox.askyesno("Confirmar exclusão",
                                   f"Excluir '{name}' do projeto?\\n\\n"
                                   "Apenas a cópia personalizada será removida. Os mapas originais da campanha não serão alterados.",
                                   parent=self):
            return
        try:
            self._snapshot_library()
            del self.maps[self.current_index]
            self.document["maps"] = self.maps
            self.current_index = max(0, min(self.current_index, len(self.maps) - 1))
            self.dirty = True
            self.history.clear()
            self.redo_history.clear()
            self.selected_entity_ref = None
            self._refresh_map_list()
            self._load_current_map()
            self.status_var.set(f"Mapa '{name}' removido do projeto. Clique em Salvar projeto para confirmar.")
        except Exception as exc:
            messagebox.showerror("Não foi possível excluir", f"{type(exc).__name__}: {exc}", parent=self)

    def _load_current_map(self):
        if not self.maps:
            self.canvas.delete("all")
            self.entity_tree.delete(*self.entity_tree.get_children())
            self.map_info_var.set("Nenhum mapa personalizado ainda. Abra 'Mapas da campanha' para escolher uma área ou clique em '+ Criar mapa'.")
            self.status_var.set("Sua campanha original está preservada. Escolha um mapa para criar uma cópia editável.")
            return
        super()._load_current_map()

    def _map_selected(self, _event=None):
        super()._map_selected(_event)

    def quick_help(self):
        messagebox.showinfo(
            "Como usar o editor",
            "PASSO A PASSO\n\n"
            "1. Escolha um mapa na lista à esquerda.\n"
            "2. Clique em um terreno à direita (grama, água, caminho etc.).\n"
            "3. Clique ou arraste sobre o mapa para pintar.\n"
            "4. Use + NPC ou + Casa para colocar elementos.\n"
            "5. Clique em Salvar projeto para guardar seu trabalho.\n"
            "6. Clique em Enviar para Pokémon Laços para atualizar o jogo.\n\n"
            "O editor cria um backup automático antes de alterar a biblioteca do jogo.", parent=self,
        )

    def _map_choice_values(self):
        if self.base_map_names:
            return [f"{i} — {name}" for i, name in enumerate(self.base_map_names)]
        return ["0 — Primeiro mapa da campanha", "1 — Segundo mapa da campanha"]

    @staticmethod
    def _choice_index(value: str) -> int:
        try:
            return int(str(value).split("—", 1)[0].strip())
        except (TypeError, ValueError):
            raise ValueError("Escolha um mapa válido para a conexão.")

    def _new_map_dialog(self, *, name="Nova rota", width=32, height=24, biome="Floresta"):
        dialog = tk.Toplevel(self)
        dialog.title("Criar novo mapa")
        dialog.configure(bg=BG)
        dialog.resizable(False, False)
        dialog.transient(self)
        dialog.grab_set()
        result = {"value": None}
        frame = tk.Frame(dialog, bg=BG, padx=18, pady=16)
        frame.pack(fill="both", expand=True)
        tk.Label(frame, text="CRIAR UMA NOVA ÁREA", bg=BG, fg=GOLD,
                 font=("Segoe UI", 13, "bold")).grid(row=0, column=0, columnspan=2, sticky="w", pady=(0, 12))
        tk.Label(frame, text="Nome do mapa", bg=BG, fg=TEXT).grid(row=1, column=0, sticky="w", pady=5)
        name_var = tk.StringVar(value=name)
        ttk.Entry(frame, textvariable=name_var, width=36).grid(row=1, column=1, sticky="ew", pady=5)
        tk.Label(frame, text="Largura (células)", bg=BG, fg=TEXT).grid(row=2, column=0, sticky="w", pady=5)
        width_var = tk.StringVar(value=str(width))
        ttk.Entry(frame, textvariable=width_var, width=12).grid(row=2, column=1, sticky="w", pady=5)
        tk.Label(frame, text="Altura (células)", bg=BG, fg=TEXT).grid(row=3, column=0, sticky="w", pady=5)
        height_var = tk.StringVar(value=str(height))
        ttk.Entry(frame, textvariable=height_var, width=12).grid(row=3, column=1, sticky="w", pady=5)
        tk.Label(frame, text="Tipo de área", bg=BG, fg=TEXT).grid(row=4, column=0, sticky="w", pady=5)
        biome_var = tk.StringVar(value=biome)
        ttk.Combobox(frame, textvariable=biome_var, values=list(BIOMES), state="readonly", width=32).grid(row=4, column=1, sticky="ew", pady=5)
        choices = self._map_choice_values()
        tk.Label(frame, text="Conectar a partir de", bg=BG, fg=TEXT).grid(row=5, column=0, sticky="w", pady=5)
        from_var = tk.StringVar(value=choices[0])
        ttk.Combobox(frame, textvariable=from_var, values=choices, state="readonly", width=42).grid(row=5, column=1, sticky="ew", pady=5)
        tk.Label(frame, text="Conectar em direção a", bg=BG, fg=TEXT).grid(row=6, column=0, sticky="w", pady=5)
        to_default = choices[1] if len(choices) > 1 else choices[0]
        to_var = tk.StringVar(value=to_default)
        ttk.Combobox(frame, textvariable=to_var, values=choices, state="readonly", width=42).grid(row=6, column=1, sticky="ew", pady=5)
        tk.Label(frame, text="A conexão precisa corresponder a duas áreas que já tenham uma passagem entre si na campanha.",
                 bg=BG, fg=MUTED, wraplength=470, justify="left", font=("Segoe UI", 8)).grid(row=7, column=0, columnspan=2, sticky="w", pady=(8, 10))
        buttons = tk.Frame(frame, bg=BG)
        buttons.grid(row=8, column=0, columnspan=2, sticky="e")

        def accept():
            try:
                w, h = int(width_var.get()), int(height_var.get())
                if not 10 <= w <= 120 or not 10 <= h <= 120:
                    raise ValueError("Use dimensões entre 10×10 e 120×120.")
                if not name_var.get().strip():
                    raise ValueError("Informe um nome para o mapa.")
                from_idx, to_idx = self._choice_index(from_var.get()), self._choice_index(to_var.get())
                if from_idx == to_idx:
                    raise ValueError("Escolha duas áreas diferentes para conectar o novo mapa.")
                result["value"] = {"name": name_var.get().strip(), "w": w, "h": h,
                                   "biome": BIOMES[biome_var.get()], "from": from_idx, "to": to_idx}
                dialog.destroy()
            except Exception as exc:
                messagebox.showwarning("Confira os dados", str(exc), parent=dialog)

        self._button(buttons, "Cancelar", dialog.destroy).pack(side="right")
        self._button(buttons, "Criar mapa", accept, primary=True).pack(side="right", padx=8)
        dialog.bind("<Return>", lambda _e: accept())
        self.wait_window(dialog)
        return result["value"]

    def add_new_map(self):
        if not self.document or self.document.get("format") != "js_library":
            messagebox.showinfo("Criar mapa", "Abra uma biblioteca de mapas do Pokémon Laços para criar uma área da campanha.", parent=self)
            return
        if len(self.maps) >= 100:
            messagebox.showwarning("Limite de mapas", "A biblioteca do Pokémon Laços aceita até 100 mapas personalizados.", parent=self)
            return
        values = self._new_map_dialog()
        if not values:
            return
        try:
            map_data = build_native_blank_map(
                values["name"], values["w"], values["h"], from_index=values["from"], to_index=values["to"],
                entry_side="W", exit_side="E", entry_p=values["h"] // 2, exit_p=values["h"] // 2,
                biome=values["biome"],
            )
            self._snapshot_library()
            self.maps.append(map_data)
            self.current_index = len(self.maps) - 1
            self._refresh_map_list()
            self._load_current_map()
            self.status_var.set(f"Mapa '{values['name']}' criado. Agora pinte o terreno e adicione os elementos.")
        except Exception as exc:
            messagebox.showerror("Criar mapa", str(exc), parent=self)

    def create_map_from_reference(self, record: dict, preview_path: str | Path):
        if not self.document or self.document.get("format") != "js_library":
            messagebox.showinfo("Usar mapa de referência", "Abra uma biblioteca do Pokémon Laços primeiro.", parent=self)
            return
        w = int(record.get("width", 32))
        h = int(record.get("height", 24))
        default_name = f"Emerald · Grupo {int(record.get('group', 0)):02d} Mapa {int(record.get('mapNumber', 0)):03d}"
        values = self._new_map_dialog(name=default_name, width=min(120, max(10, w)), height=min(120, max(10, h)), biome="Floresta")
        if not values:
            return
        try:
            terrain, warnings = preview_to_terrain(preview_path, w, h)
            if len(terrain) != values["h"] or len(terrain[0]) != values["w"]:
                resized = [["plain" for _ in range(values["w"])] for _ in range(values["h"])]
                for y in range(min(len(terrain), values["h"])):
                    for x in range(min(len(terrain[0]), values["w"])):
                        resized[y][x] = terrain[y][x]
                terrain = resized
                warnings.append("As dimensões foram ajustadas às medidas escolhidas no assistente.")
            map_data = build_native_blank_map(
                values["name"], values["w"], values["h"], from_index=values["from"], to_index=values["to"],
                entry_side="W", exit_side="E", entry_p=values["h"] // 2, exit_p=values["h"] // 2,
                biome=values["biome"],
            )
            map_data["terrain"] = terrain
            # Keep a continuous, walkable spine between the west/east entrances.
            mid_y = values["h"] // 2
            for x in range(values["w"]):
                for dy in (-1, 0, 1):
                    if 0 <= mid_y + dy < values["h"]:
                        map_data["terrain"][mid_y + dy][x] = "path"
            warnings.append("Uma trilha central foi adicionada para ligar as entradas do novo mapa.")
            summary = map_event_summary(record)
            map_data["sourceReference"] = {
                "game": "Pokemon Emerald", "mapId": record.get("id"),
                "group": int(record.get("group", 0)), "mapNumber": int(record.get("mapNumber", 0)),
                "originalWidth": w, "originalHeight": h,
                "events": summary, "conversion": "approximate-color-sampling",
            }
            validate_native_map(map_data, require_insert=True)
            self._snapshot_library()
            self.maps.append(map_data)
            self.current_index = len(self.maps) - 1
            self._refresh_map_list()
            self._load_current_map()
            self.status_var.set("Mapa criado a partir da referência Emerald. " + " ".join(warnings))
            messagebox.showinfo(
                "Mapa criado a partir da referência",
                "A estrutura de terreno foi aproximada a partir da imagem original.\n\n"
                "Os gráficos originais, NPCs, construções, colisões e scripts não foram copiados. "
                "Revise o mapa, ajuste as conexões e salve antes de enviar ao jogo.\n\n" + "\n".join(warnings),
                parent=self,
            )
        except Exception as exc:
            messagebox.showerror("Converter mapa de referência", f"Não foi possível criar o mapa:\n{type(exc).__name__}: {exc}", parent=self)

    def save(self):
        if not self.document:
            messagebox.showinfo("Salvar projeto", "Nenhuma biblioteca está aberta.", parent=self)
            return
        try:
            result = save_lacos_map_document(self.document, self.maps, make_backup=True)
            self.maps = self.document["maps"]
            self.dirty = False
            self.history.clear()
            self.redo_history.clear()
            self._refresh_map_list()
            self._load_current_map()
            self.status_var.set(f"Projeto salvo com segurança · {result['maps']} mapa(s).")
            messagebox.showinfo("Projeto salvo", "Seu projeto foi salvo. Uma cópia de segurança foi preservada.", parent=self)
        except Exception as exc:
            messagebox.showerror("Salvar projeto", f"O projeto não foi alterado.\n\n{type(exc).__name__}: {exc}", parent=self)

    def apply_to_game(self):
        if not self.document or self.document.get("format") != "js_library":
            messagebox.showinfo("Enviar para Pokémon Laços", "Abra uma biblioteca 4.3 do Pokémon Laços antes de enviar mapas.", parent=self)
            return
        if not self.game_folder:
            messagebox.showinfo("Pasta do jogo", "Esta biblioteca está em modo de edição local. Abra o Pokémon Laços pela tela inicial para ativar o envio direto ao jogo.", parent=self)
            return
        try:
            for item in self.maps:
                validate_native_map(item, require_insert=True)
            audit = audit_lacos_game_folder(self.game_folder)
            if audit.get("errors"):
                raise ValueError("A instalação do jogo não passou na verificação:\n" + "\n".join(audit["errors"]))
            result = apply_lacos_library_to_game(self.maps, self.game_folder)
            self.status_var.set(f"Enviado para Pokémon Laços · {result['total_count']} mapas personalizados.")
            warnings = result.get("warnings", [])
            extra = "\n\nAvisos:\n• " + "\n• ".join(warnings) if warnings else ""
            messagebox.showinfo(
                "Mapas enviados para o jogo",
                f"Concluído! A biblioteca do Pokémon Laços foi atualizada.\n\n"
                f"Mapas novos: {result['added']}\nMapas atualizados: {result['updated']}\n"
                f"Total: {result['total_count']}\n\nBackup automático criado.\n"
                "Feche e abra novamente o jogo para carregar as alterações." + extra,
                parent=self,
            )
        except Exception as exc:
            messagebox.showerror("Não foi possível enviar", f"Nenhum arquivo do jogo foi substituído.\n\n{type(exc).__name__}: {exc}", parent=self)

    def close_editor(self):
        if self.dirty:
            choice = messagebox.askyesnocancel("Alterações não salvas", "Deseja salvar o projeto antes de fechar?", parent=self)
            if choice is None:
                return
            if choice:
                self.save()
                if self.dirty:
                    return
        if self.visual_editor_server is not None:
            try:
                self.visual_editor_server.shutdown()
                self.visual_editor_server.server_close()
            except Exception:
                pass
            self.visual_editor_server = None
        self.destroy()
        if callable(self.on_close_callback):
            self.on_close_callback()
