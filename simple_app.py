from __future__ import annotations

import hashlib
import json
import os
import queue
import re
import shutil
import subprocess
import sys
import threading
import tkinter as tk
from pathlib import Path
from tkinter import filedialog, messagebox, ttk

from core.romcore import detect_rom, extract_rom, init_database
from core.lacos_native import audit_lacos_game_folder, resolve_lacos_map_library_path
from core.lacos_export import parse_existing_map_library
from core.simple_map_editor import SimpleLacosMapEditor
from core.emerald_catalog import load_emerald_catalog, map_label, map_event_summary
from core.asset_vault import (
    absorb_firered_runtime_library, ensure_asset_vault_schema, index_all_vault_assets,
    index_rom_visual_assets, seed_emerald_reference_library, vault_summary,
)

APP_DIR = Path(__file__).resolve().parent
APP_NAME = "Pokémon World Creator"
VERSION = "2.9.23"
VAULT = APP_DIR / "POKEMON_ASSET_VAULT"
EMERALD_ASSETS = APP_DIR / "assets" / "emerald"
SETTINGS = VAULT / "world_creator_settings.json"
BG = "#10191d"
PANEL = "#1b2a30"
PANEL2 = "#142126"
TEXT = "#e7efec"
MUTED = "#9eb2b0"
GOLD = "#f4c66a"


def safe_slug(value: str) -> str:
    return re.sub(r"[^A-Za-z0-9._-]+", "_", str(value)).strip("._") or "Projeto_Lacos"


def read_settings() -> dict:
    try:
        data = json.loads(SETTINGS.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def write_settings(data: dict) -> None:
    VAULT.mkdir(parents=True, exist_ok=True)
    temp = SETTINGS.with_suffix(".tmp")
    temp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    temp.replace(SETTINGS)


def find_map_library(game_folder: Path) -> Path | None:
    # Prefer the exact script path referenced by index.html; never pick a backup or rollback copy.
    return resolve_lacos_map_library_path(game_folder)


def sha1_file(path: Path) -> str:
    digest = hashlib.sha1()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return digest.hexdigest()


class HomeApp(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title(f"{APP_NAME} — Versão {VERSION}")
        self.geometry("1040x700")
        self.minsize(900, 620)
        self.configure(bg=BG)
        self.settings = read_settings()
        self.game_folder = Path(self.settings["game_folder"]).resolve() if self.settings.get("game_folder") else None
        self.active_editor = None
        self.worker_queue: queue.Queue = queue.Queue()
        self.worker_running = False
        self.progress_var = tk.DoubleVar(value=0)
        self.status_var = tk.StringVar(value="Pronto para começar.")
        self.last_rom_var = tk.StringVar(value="Nenhuma ROM carregada nesta sessão.")
        self.game_path_var = tk.StringVar(value=self._game_path_label())
        self._style()
        self._build_home()
        self._bootstrap_asset_vault()
        self.after(100, self._poll_worker)
        self.protocol("WM_DELETE_WINDOW", self._close)

    def _style(self):
        style = ttk.Style(self)
        try:
            style.theme_use("clam")
        except tk.TclError:
            pass
        style.configure("Treeview", background="#17252a", foreground=TEXT, fieldbackground="#17252a", rowheight=27, borderwidth=0)
        style.configure("Treeview.Heading", background="#26383e", foreground=GOLD, relief="flat", font=("Segoe UI", 9, "bold"))
        style.map("Treeview", background=[("selected", "#31515a")], foreground=[("selected", "#ffffff")])
        style.configure("TCombobox", fieldbackground="#1c2c32", background="#26383e", foreground=TEXT)
        style.configure("Horizontal.TProgressbar", troughcolor="#26383e", background=GOLD)

    def _button(self, parent, label, command, primary=False, **kwargs):
        return tk.Button(parent, text=label, command=command,
                         bg=GOLD if primary else "#26383e", fg="#182126" if primary else TEXT,
                         activebackground="#e6bd68" if primary else "#36515a",
                         activeforeground="#182126" if primary else "#ffffff",
                         relief="flat", bd=0, padx=15, pady=11,
                         font=("Segoe UI", 10, "bold"), cursor="hand2", **kwargs)

    def _game_path_label(self):
        if self.game_folder and self.game_folder.is_dir():
            return f"Instalação vinculada:\n{self.game_folder}"
        return "Nenhum projeto Pokémon Laços configurado ainda."

    def open_linked_game_folder(self):
        if not self.game_folder or not self.game_folder.is_dir():
            messagebox.showinfo(APP_NAME, "Nenhuma instalação válida está vinculada. Use 'Abrir pasta do Pokémon Laços' primeiro.", parent=self)
            return
        try:
            if os.name == "nt":
                os.startfile(str(self.game_folder))
            else:
                subprocess.Popen(["xdg-open", str(self.game_folder)])
        except Exception as exc:
            messagebox.showerror(APP_NAME, f"Não foi possível abrir a pasta vinculada:\n{exc}", parent=self)

    def _build_home(self):
        header = tk.Frame(self, bg=PANEL2, padx=28, pady=24)
        header.pack(fill="x")
        header_line = tk.Frame(header, bg=PANEL2)
        header_line.pack(fill="x")
        tk.Label(header_line, text="POKÉMON WORLD CREATOR", bg=PANEL2, fg=GOLD,
                 font=("Segoe UI", 22, "bold")).pack(side="left", anchor="w")
        version_badge = tk.Label(header_line, text=f"VERSÃO DO CREATOR  {VERSION}",
                 bg="#314b43", fg="#f5d58e", padx=12, pady=7,
                 font=("Segoe UI", 10, "bold"), relief="solid", bd=1,
                 highlightthickness=1, highlightbackground="#8a7448")
        version_badge.pack(side="right", anchor="e", padx=(12, 0))
        tk.Label(header, text="Um lugar só para consultar mapas, editar áreas e enviar suas criações para Pokémon Laços.",
                 bg=PANEL2, fg=MUTED, font=("Segoe UI", 10)).pack(anchor="w", pady=(5, 0))
        tk.Label(header, text=f"Versão do programa editor: {VERSION}  ·  Esta não é a versão do jogo Pokémon Laços.",
                 bg=PANEL2, fg="#c8b88e", font=("Segoe UI", 9, "bold")).pack(anchor="w", pady=(7, 0))

        body = tk.Frame(self, bg=BG, padx=28, pady=24)
        body.pack(fill="both", expand=True)

        tk.Label(body, text="O QUE VOCÊ QUER FAZER?", bg=BG, fg=TEXT,
                 font=("Segoe UI", 12, "bold")).pack(anchor="w", pady=(0, 12))
        cards = tk.Frame(body, bg=BG)
        cards.pack(fill="x")
        cards.grid_columnconfigure(0, weight=1)
        cards.grid_columnconfigure(1, weight=1)

        lacos = tk.Frame(cards, bg=PANEL, padx=20, pady=20, highlightthickness=1, highlightbackground="#34464d")
        lacos.grid(row=0, column=0, sticky="nsew", padx=(0, 10))
        tk.Label(lacos, text="1", bg=PANEL, fg=GOLD, font=("Segoe UI", 26, "bold")).pack(anchor="w")
        tk.Label(lacos, text="EDITAR POKÉMON LAÇOS", bg=PANEL, fg=TEXT,
                 font=("Segoe UI", 13, "bold")).pack(anchor="w", pady=(4, 4))
        tk.Label(lacos, text="Abra a pasta do jogo. O programa encontra a biblioteca de mapas e abre o editor automaticamente.",
                 bg=PANEL, fg=MUTED, font=("Segoe UI", 9), justify="left", wraplength=380).pack(anchor="w", pady=(0, 16))
        self._button(lacos, "Abrir pasta do Pokémon Laços", self.open_lacos_project, primary=True).pack(anchor="w")
        self._button(lacos, "Continuar último projeto", self.continue_last_project).pack(anchor="w", pady=(8, 0))
        self._button(lacos, "Mostrar pasta atualmente vinculada", self.open_linked_game_folder).pack(anchor="w", pady=(8, 0))
        tk.Label(lacos, textvariable=self.game_path_var, bg=PANEL, fg="#c8b88e",
                 font=("Segoe UI", 8), justify="left", wraplength=380).pack(anchor="w", pady=(14, 0))

        rom = tk.Frame(cards, bg=PANEL, padx=20, pady=20, highlightthickness=1, highlightbackground="#34464d")
        rom.grid(row=0, column=1, sticky="nsew", padx=(10, 0))
        tk.Label(rom, text="2", bg=PANEL, fg=GOLD, font=("Segoe UI", 26, "bold")).pack(anchor="w")
        tk.Label(rom, text="EXPLORAR UMA ROM", bg=PANEL, fg=TEXT,
                 font=("Segoe UI", 13, "bold")).pack(anchor="w", pady=(4, 4))
        tk.Label(rom, text="Importe ROMs GBA para alimentar o Asset Vault. A biblioteca já inclui 484 prévias de mapas Emerald e pode absorver sprites FireRed e exportações de motores especializados.",
                 bg=PANEL, fg=MUTED, font=("Segoe UI", 9), justify="left", wraplength=380).pack(anchor="w", pady=(0, 16))
        self._button(rom, "Carregar ROM e abrir mapas", self.load_rom, primary=True).pack(anchor="w")
        tk.Label(rom, textvariable=self.last_rom_var, bg=PANEL, fg="#c8b88e",
                 font=("Segoe UI", 8), justify="left", wraplength=380).pack(anchor="w", pady=(14, 0))

        how = tk.Frame(body, bg="#17252a", padx=18, pady=14)
        how.pack(fill="x", pady=(20, 0))
        tk.Label(how, text="COMO FUNCIONA", bg="#17252a", fg=GOLD,
                 font=("Segoe UI", 10, "bold")).pack(anchor="w")
        steps = tk.Frame(how, bg="#17252a")
        steps.pack(fill="x", pady=(9, 0))
        for i, (title, desc) in enumerate([
            ("1. Abrir", "Escolha a pasta do jogo ou carregue uma ROM."),
            ("2. Editar", "Selecione um mapa, pinte o terreno e coloque elementos."),
            ("3. Enviar", "Um botão atualiza o Pokémon Laços com backup automático."),
        ]):
            cell = tk.Frame(steps, bg="#17252a")
            cell.pack(side="left", fill="x", expand=True, padx=(0 if i == 0 else 14, 8))
            tk.Label(cell, text=title, bg="#17252a", fg=TEXT,
                     font=("Segoe UI", 9, "bold")).pack(anchor="w")
            tk.Label(cell, text=desc, bg="#17252a", fg=MUTED,
                     font=("Segoe UI", 8), justify="left", wraplength=250).pack(anchor="w", pady=(3, 0))

        bottom = tk.Frame(body, bg=BG)
        bottom.pack(fill="x", pady=(16, 0))
        self.progress = ttk.Progressbar(bottom, variable=self.progress_var, maximum=100, style="Horizontal.TProgressbar")
        self.progress.pack(fill="x", pady=(0, 6))
        tk.Label(bottom, textvariable=self.status_var, bg=BG, fg=TEXT,
                 font=("Segoe UI", 9), anchor="w").pack(fill="x")
        footer = tk.Frame(self, bg="#26383e", padx=18, pady=8)
        footer.pack(fill="x", side="bottom")
        tk.Label(footer, text=f"Pokémon World Creator {VERSION}  ·  Banco local: {VAULT}", bg="#26383e", fg=MUTED,
                 font=("Segoe UI", 8)).pack(side="left")
        self._button(footer, "Ferramentas avançadas", self.open_advanced).pack(side="right")
        self._button(footer, "Biblioteca de assets", self.open_asset_vault).pack(side="right", padx=(0, 8))

    def _bootstrap_asset_vault(self):
        """Seed bundled visual reference packs and index any previously imported ROM assets."""
        try:
            ensure_asset_vault_schema(VAULT)
            emerald = seed_emerald_reference_library(APP_DIR, VAULT)
            indexed = index_all_vault_assets(VAULT)
            note = f"Asset Vault pronto: {indexed['total_images']:,} imagens em {indexed['total_sources']} fonte(s)."
            if emerald.get("status") == "ready":
                note += f" Emerald: {emerald['map_previews']} prévias de mapas disponíveis."
            if self.game_folder and self.game_folder.is_dir():
                firered = absorb_firered_runtime_library(self.game_folder, VAULT)
                if firered.get("status") == "ready":
                    note += f" FireRed: {firered['files']} assets do runtime absorvidos."
            self.status_var.set(note)
        except Exception as exc:
            self.status_var.set(f"Asset Vault iniciado com aviso: {type(exc).__name__}: {exc}")

    def _absorb_project_runtime_assets(self, folder: Path) -> dict:
        try:
            result = absorb_firered_runtime_library(folder, VAULT)
            if result.get("status") == "ready":
                self.status_var.set(
                    f"FireRed absorvido: {result['files']} assets · "
                    f"{result['index']['files_seen']} imagens indexadas no Asset Vault."
                )
            elif result.get("status") == "not_found":
                self.status_var.set("Projeto aberto. Biblioteca FireRed local não encontrada; assets de ROMs importadas continuam disponíveis.")
            return result
        except Exception as exc:
            self.status_var.set(f"Não foi possível absorver a biblioteca FireRed: {type(exc).__name__}: {exc}")
            return {"status": "error", "reason": str(exc)}

    def open_asset_vault(self):
        try:
            index_all_vault_assets(VAULT)
            summary = vault_summary(VAULT)
        except Exception as exc:
            messagebox.showerror("Asset Vault", f"Não foi possível consultar a biblioteca:\n{exc}", parent=self)
            return
        win = tk.Toplevel(self)
        win.title("Pokémon World Creator — Asset Vault")
        win.geometry("1050x720")
        win.minsize(850, 560)
        win.configure(bg=BG)
        head = tk.Frame(win, bg=PANEL2, padx=22, pady=18)
        head.pack(fill="x")
        tk.Label(head, text="ASSET VAULT", bg=PANEL2, fg=GOLD, font=("Segoe UI", 20, "bold")).pack(anchor="w")
        tk.Label(head, text="Biblioteca portátil de imagens extraídas, referências e assets importados de cada ROM.",
                 bg=PANEL2, fg=MUTED, font=("Segoe UI", 9)).pack(anchor="w", pady=(4, 0))
        stats_var = tk.StringVar()
        categories_var = tk.StringVar()
        body = tk.Frame(win, bg=BG, padx=18, pady=14)
        body.pack(fill="both", expand=True)
        tk.Label(body, textvariable=stats_var, bg=BG, fg=TEXT, font=("Segoe UI", 11, "bold")).pack(anchor="w")
        tk.Label(body, textvariable=categories_var, bg=BG, fg=MUTED, font=("Segoe UI", 9),
                 justify="left", wraplength=980).pack(anchor="w", pady=(5, 12))
        tk.Label(body, text=("Pacotes de referência: Emerald (484 prévias de mapas + 69 cabeçalhos de tileset) e FireRed "
                             "(biblioteca visual embutida no runtime: personagens, 151 Pokémon, construções, mapas, atlas e objetos). "
                             "Para ampliar com todos os gráficos da ROM, execute Hypercutter e importe Export All do PokeCompDumper; "
                             "as imagens exportadas serão indexadas automaticamente."),
                 bg=BG, fg="#c8b88e", font=("Segoe UI", 8), justify="left", wraplength=980).pack(anchor="w", pady=(0, 10))
        columns = ("platform", "source", "engine", "count")
        tree = ttk.Treeview(body, columns=columns, show="headings", height=15)
        for col, title, width in (("platform", "Plataforma", 90), ("source", "ROM / Biblioteca", 360),
                                  ("engine", "Origem", 270), ("count", "Imagens", 90)):
            tree.heading(col, text=title)
            tree.column(col, width=width, anchor="w" if col != "count" else "center")
        tree.pack(fill="both", expand=True)
        path_var = tk.StringVar(value=str(VAULT))
        tk.Label(body, textvariable=path_var, bg=BG, fg="#c8b88e", font=("Segoe UI", 8),
                 anchor="w").pack(fill="x", pady=(8, 0))

        def refresh():
            try:
                index_all_vault_assets(VAULT)
                data = vault_summary(VAULT)
                stats_var.set(f"{data['total']:,} imagens catalogadas · {len(data['sources'])} fontes · {data['duplicate_groups']} grupo(s) com conteúdo duplicado")
                categories_var.set("   ·   ".join(f"{x['category']}: {x['count']:,}" for x in data["categories"]) or "Nenhum asset visual indexado.")
                for item in tree.get_children():
                    tree.delete(item)
                for row in data["sources"]:
                    tree.insert("", "end", values=(row["platform"], row["rom_folder"], row["source_engine"], row["count"]))
            except Exception as exc:
                messagebox.showerror("Asset Vault", str(exc), parent=win)

        def absorb_firered():
            folder = self.game_folder
            if not folder or not folder.is_dir():
                messagebox.showinfo("Projeto necessário", "Abra primeiro a pasta do Pokémon Laços que contém firered-library.js.", parent=win)
                return
            result = self._absorb_project_runtime_assets(folder)
            if result.get("status") == "ready":
                messagebox.showinfo("FireRed absorvido", f"O acervo FireRed contém {result['files']} arquivos visuais ({result.get('new_files', 0)} novos nesta execução).\n\n" +
                                    "Personagens, Pokémon, construções, mapas de referência, atlas e objetos foram organizados no Asset Vault.", parent=win)
            else:
                messagebox.showwarning("Biblioteca FireRed", result.get("reason", "Não foi possível localizar a biblioteca."), parent=win)
            refresh()

        def open_folder():
            try:
                if hasattr(os, "startfile"):
                    os.startfile(str(VAULT))
                elif sys.platform == "darwin":
                    subprocess.Popen(["open", str(VAULT)])
                else:
                    subprocess.Popen(["xdg-open", str(VAULT)])
            except Exception as exc:
                messagebox.showerror("Asset Vault", f"Não foi possível abrir a pasta:\n{exc}", parent=win)

        buttons = tk.Frame(body, bg=BG)
        buttons.pack(fill="x", pady=(12, 0))
        self._button(buttons, "Atualizar catálogo", refresh, primary=True).pack(side="left")
        self._button(buttons, "Absorver FireRed do projeto", absorb_firered).pack(side="left", padx=(8, 0))
        self._button(buttons, "Abrir pasta do Asset Vault", open_folder).pack(side="right")
        refresh()

    def open_advanced(self):
        app = APP_DIR / "app.py"
        if not app.is_file():
            messagebox.showinfo(APP_NAME, "O modo avançado não foi encontrado nesta instalação.", parent=self)
            return
        try:
            subprocess.Popen([sys.executable, str(app)], cwd=str(APP_DIR))
        except Exception as exc:
            messagebox.showerror(APP_NAME, f"Não foi possível abrir o modo avançado:\n{exc}", parent=self)

    def _make_working_copy(self, game_folder: Path, source_library: Path) -> Path:
        key = hashlib.sha1(str(game_folder.resolve()).encode("utf-8")).hexdigest()[:10]
        project_dir = VAULT / "PROJECTS" / f"{safe_slug(game_folder.name)}_{key}"
        project_dir.mkdir(parents=True, exist_ok=True)
        working_file = project_dir / "mapas-personalizados43.js"
        manifest_file = project_dir / "project_manifest.json"
        source_hash = sha1_file(source_library)
        self.last_copy_notice = ""

        manifest = {}
        if manifest_file.is_file():
            try:
                manifest = json.loads(manifest_file.read_text(encoding="utf-8"))
            except Exception:
                manifest = {}

        if not working_file.exists():
            shutil.copy2(source_library, working_file)
            self.last_copy_notice = "Criei a cópia de trabalho a partir da biblioteca do jogo."
        else:
            working_hash = sha1_file(working_file)
            if manifest:
                previous_source = manifest.get("source_sha1")
                previous_working = manifest.get("working_sha1")
                source_changed = bool(previous_source and source_hash != previous_source)
                working_changed = bool(previous_working and working_hash != previous_working)
                if source_changed and not working_changed:
                    stamp = __import__("datetime").datetime.now().strftime("%Y%m%d_%H%M%S")
                    shutil.copy2(working_file, working_file.with_name(f"mapas-personalizados43.before-sync-{stamp}.js"))
                    shutil.copy2(source_library, working_file)
                    self.last_copy_notice = "A biblioteca do jogo mudou e sua cópia de trabalho não tinha edições locais. Sincronizei a versão mais recente."
                elif source_changed and working_changed and working_hash != source_hash:
                    incoming = project_dir / f"incoming_source_{source_hash[:10]}.js"
                    if not incoming.exists():
                        shutil.copy2(source_library, incoming)
                    self.last_copy_notice = (
                        "Encontrei alterações tanto no jogo quanto na cópia de trabalho. Preservei suas edições "
                        "e guardei a versão nova do jogo em incoming_source_*.js para evitar perda de dados."
                    )
            else:
                # Legacy projects created before source tracking: repair only the clearly stale empty-copy case.
                try:
                    source_maps = parse_existing_map_library(source_library.read_text(encoding="utf-8-sig", errors="replace"))
                    working_maps = parse_existing_map_library(working_file.read_text(encoding="utf-8-sig", errors="replace"))
                except Exception:
                    source_maps, working_maps = [], []
                if not working_maps and source_maps:
                    stamp = __import__("datetime").datetime.now().strftime("%Y%m%d_%H%M%S")
                    shutil.copy2(working_file, working_file.with_name(f"mapas-personalizados43.empty-backup-{stamp}.js"))
                    shutil.copy2(source_library, working_file)
                    self.last_copy_notice = (
                        f"Corrigi uma cópia de trabalho antiga que estava vazia. Recuperei {len(source_maps)} "
                        "mapa(s) da biblioteca selecionada."
                    )

        manifest_data = {
            "schema": "pokemon-world-creator-project-manifest-v1",
            "source_path": str(source_library.resolve()),
            "source_sha1": source_hash,
            "working_sha1": sha1_file(working_file),
        }
        manifest_file.write_text(json.dumps(manifest_data, ensure_ascii=False, indent=2), encoding="utf-8")
        self.project_dir = project_dir
        return working_file

    def _open_editor(self, working_file: Path, game_folder: Path | None, base_map_names: list[str] | None = None,
                     map_reference: tuple[dict, Path] | None = None):
        self.withdraw()
        def restore_home():
            self.deiconify()
            self.lift()
            self.status_var.set("Editor fechado. Você pode continuar ou abrir outro projeto.")
            self.active_editor = None
        editor = SimpleLacosMapEditor(self, working_file, game_folder=game_folder,
                                      base_map_names=base_map_names or [], on_close=restore_home)
        self.active_editor = editor
        if map_reference:
            record, preview_path = map_reference
            editor.after(700, lambda: editor.create_map_from_reference(record, preview_path) if editor.winfo_exists() else None)
        return editor

    def open_lacos_project(self):
        selected = filedialog.askdirectory(parent=self, title="Selecione a pasta principal do Pokémon Laços")
        if not selected:
            return
        folder = Path(selected).resolve()
        self.status_var.set("Verificando a instalação do Pokémon Laços…")
        try:
            audit = audit_lacos_game_folder(folder)
            library = find_map_library(folder)
            if not library:
                messagebox.showerror(
                    "Biblioteca de mapas não encontrada",
                    "Não encontrei mapas-personalizados43.js dentro da pasta escolhida.\n\n"
                    "Selecione a pasta principal do Pokémon Laços, aquela que contém index.html e os arquivos do jogo.", parent=self,
                )
                self.status_var.set("Não foi possível localizar a biblioteca de mapas.")
                return
            # Keep the selected game root attached to the editor even when the
            # legacy-library audit reports warnings/errors. The web editor can
            # still inspect the live campaign; each write endpoint performs its
            # own structural/version validation before changing game files.
            self.game_folder = folder
            self.settings["game_folder"] = str(folder)
            write_settings(self.settings)
            self.game_path_var.set(self._game_path_label())
            game_target = folder
            base_names = audit.get("map_names", [])
            if audit.get("errors"):
                messagebox.showwarning(
                    "Projeto aberto com validação pendente",
                    "Encontrei a biblioteca de mapas, mas alguns itens não passaram na auditoria. "
                    "Vou manter a pasta do jogo vinculada para abrir o Editor Visual GBA. "
                    "As operações de gravação continuam sujeitas às validações de segurança.\n\n"
                    + "\n".join(audit["errors"]),
                    parent=self,
                )
            self._absorb_project_runtime_assets(folder)
            working_file = self._make_working_copy(folder, library)
            if self.last_copy_notice:
                messagebox.showinfo("Sincronização da biblioteca", self.last_copy_notice, parent=self)
            self.status_var.set(f"Biblioteca carregada: {library.name} · {len(audit.get('custom_map_names', []))} mapas personalizados.")
            self._open_editor(working_file, game_target, base_names)
        except Exception as exc:
            messagebox.showerror("Não foi possível abrir o projeto", f"{type(exc).__name__}: {exc}", parent=self)
            self.status_var.set("Falha ao abrir o projeto.")

    def continue_last_project(self):
        folder = self.game_folder
        if not folder or not folder.is_dir():
            messagebox.showinfo(APP_NAME, "Ainda não existe um projeto salvo. Use 'Abrir pasta do Pokémon Laços' primeiro.", parent=self)
            return
        audit = audit_lacos_game_folder(folder)
        library = find_map_library(folder)
        if not library:
            messagebox.showwarning(APP_NAME, "A biblioteca de mapas não foi encontrada na pasta salva. Selecione novamente a pasta do jogo.", parent=self)
            return
        self._absorb_project_runtime_assets(folder)
        working_file = self._make_working_copy(folder, library)
        if self.last_copy_notice:
            messagebox.showinfo("Sincronização da biblioteca", self.last_copy_notice, parent=self)
        # Do not silently fall back to the native/Python editor just because
        # the audit found a legacy-map issue. Keep the live game folder so the
        # browser workspace can open; write operations validate independently.
        game_target = folder
        if audit.get("errors"):
            messagebox.showwarning(
                "Validação pendente",
                "A pasta do jogo foi encontrada, mas há itens que precisam de revisão. "
                "O Editor Visual GBA será aberto; gravações continuarão protegidas por validação.\n\n"
                + "\n".join(audit["errors"]),
                parent=self,
            )
        self._open_editor(working_file, game_target, audit.get("map_names", []))

    def load_rom(self):
        if self.worker_running:
            return
        path = filedialog.askopenfilename(parent=self, title="Selecione uma ROM Pokémon",
                                         filetypes=[("ROMs", "*.gba *.nds *.gb *.gbc *.rom"), ("Todos os arquivos", "*.*")])
        if not path:
            return
        rom_path = Path(path).resolve()
        try:
            info = detect_rom(rom_path)
            if info.platform not in {"GBA", "NDS"}:
                messagebox.showwarning("ROM não reconhecida", "O arquivo não foi identificado como ROM GBA ou Nintendo DS.", parent=self)
                return
        except Exception as exc:
            messagebox.showerror("Não foi possível ler a ROM", str(exc), parent=self)
            return
        self.worker_running = True
        self.progress_var.set(0)
        self.status_var.set(f"Carregando {info.title or rom_path.stem} e preparando a biblioteca local…")
        threading.Thread(target=self._rom_worker, args=(rom_path, info), daemon=True).start()

    def _rom_worker(self, rom_path: Path, info):
        try:
            result = extract_rom(
                rom_path, rom_path.stem, VAULT,
                progress=lambda message: self.worker_queue.put(("log", message)),
                scan_lz77=True,
            )
            visual_index = index_rom_visual_assets(VAULT, Path(result.get("folder") or ""),
                                                    source_id=info.sha256, platform=info.platform)
            result["visual_index"] = visual_index
            self.worker_queue.put(("rom_done", (rom_path, info, result)))
        except Exception as exc:
            self.worker_queue.put(("rom_error", f"{type(exc).__name__}: {exc}"))

    def _poll_worker(self):
        try:
            while True:
                kind, payload = self.worker_queue.get_nowait()
                if kind == "log":
                    self.status_var.set(payload[:180])
                elif kind == "rom_done":
                    self.worker_running = False
                    rom_path, info, result = payload
                    folder = Path(result.get("folder") or "")
                    self.last_rom_var.set(f"{info.title or rom_path.stem} · {info.platform_label} · {result.get('status', 'concluída')}")
                    self.progress_var.set(100)
                    self.status_var.set("ROM carregada. Preparando visualização de mapas…")
                    if info.game_code == "BPEE" and EMERALD_ASSETS.is_dir():
                        try:
                            catalog = load_emerald_catalog(EMERALD_ASSETS)
                            self._open_emerald_browser(catalog, info, rom_path)
                        except Exception as exc:
                            messagebox.showerror("Biblioteca Emerald", f"Não foi possível abrir a biblioteca de mapas:\n{exc}", parent=self)
                    else:
                        messagebox.showinfo(
                            "ROM carregada",
                            f"{info.title or rom_path.stem} foi adicionada ao banco local.\n\n"
                            "A extração técnica inicial foi concluída. O catálogo visual de 484 mapas está disponível nesta versão para Pokémon Emerald (BPEE).\n\n"
                            "Para criar mapas para o Pokémon Laços, use 'Editar Pokémon Laços' na tela inicial.", parent=self,
                        )
                        self.status_var.set("ROM carregada. O editor do Pokémon Laços está disponível na tela inicial.")
                elif kind == "rom_error":
                    self.worker_running = False
                    messagebox.showerror("Falha ao carregar ROM", payload, parent=self)
                    self.status_var.set("A ROM não foi carregada.")
        except queue.Empty:
            pass
        self.after(100, self._poll_worker)

    def _open_emerald_browser(self, catalog: dict, info, rom_path: Path):
        try:
            actual_sha1 = sha1_file(rom_path)
        except Exception:
            actual_sha1 = ""
        expected_sha1 = str(catalog["payload"].get("sourceRom", {}).get("sha1", "")).lower()
        exact = bool(actual_sha1 and expected_sha1 and actual_sha1.lower() == expected_sha1)
        EmeraldMapBrowser(self, catalog, exact_match=exact, on_create_map=self._create_from_emerald_reference)
        self.status_var.set("Biblioteca Emerald aberta: 484 mapas disponíveis para consulta.")

    def _create_from_emerald_reference(self, record: dict, preview_path: Path):
        if self.active_editor is not None and self.active_editor.winfo_exists():
            self.active_editor.lift()
            self.active_editor.create_map_from_reference(record, preview_path)
            return
        folder = self.game_folder
        if not folder or not folder.is_dir():
            messagebox.showinfo("Primeiro, abra o Pokémon Laços", "Para transformar esta referência em um mapa do jogo, selecione primeiro a pasta do Pokémon Laços.", parent=self)
            self.open_lacos_project()
            if self.active_editor is not None and self.active_editor.winfo_exists():
                self.active_editor.after(500, lambda: self.active_editor.create_map_from_reference(record, preview_path) if self.active_editor and self.active_editor.winfo_exists() else None)
            return
        audit = audit_lacos_game_folder(folder)
        library = find_map_library(folder)
        if not library:
            messagebox.showwarning(APP_NAME, "A biblioteca de mapas do Pokémon Laços não foi encontrada. Abra a pasta do jogo novamente.", parent=self)
            return
        working_file = self._make_working_copy(folder, library)
        self._open_editor(working_file, folder if not audit.get("errors") else None, audit.get("map_names", []),
                          map_reference=(record, preview_path))

    def _close(self):
        if self.worker_running:
            if not messagebox.askyesno(APP_NAME, "A ROM ainda está sendo processada. Deseja fechar mesmo assim?", parent=self):
                return
        self.destroy()


class EmeraldMapBrowser(tk.Toplevel):
    def __init__(self, master, catalog: dict, *, exact_match: bool, on_create_map):
        super().__init__(master)
        self.title("Pokémon Emerald — Biblioteca de 484 Mapas")
        self.geometry("1320x850")
        self.minsize(1100, 700)
        self.configure(bg=BG)
        self.catalog = catalog
        self.maps = catalog["maps"]
        self.on_create_map = on_create_map
        self.filtered = list(range(len(self.maps)))
        self.selected_record = None
        self.photo = None
        self._build_ui(exact_match)
        if self.maps:
            self.tree.selection_set(self.tree.get_children()[0])
            self._on_select()

    def _button(self, parent, label, command, primary=False):
        return tk.Button(parent, text=label, command=command,
                         bg=GOLD if primary else "#26383e", fg="#182126" if primary else TEXT,
                         activebackground="#e6bd68" if primary else "#36515a",
                         activeforeground="#182126" if primary else "#ffffff",
                         relief="flat", bd=0, padx=12, pady=9,
                         font=("Segoe UI", 9, "bold"), cursor="hand2")

    def _build_ui(self, exact_match: bool):
        header = tk.Frame(self, bg=PANEL2, padx=16, pady=12)
        header.pack(fill="x")
        tk.Label(header, text="POKÉMON EMERALD  /  BIBLIOTECA DE MAPAS", bg=PANEL2, fg=GOLD,
                 font=("Segoe UI", 14, "bold")).pack(anchor="w")
        note = "ROM corresponde exatamente à versão Emerald USA 1.0 usada na extração." if exact_match else "ROM identificada como Emerald, mas não corresponde exatamente à versão usada no catálogo. Use como referência; hacks podem ter mapas diferentes."
        tk.Label(header, text=note, bg=PANEL2, fg=MUTED, font=("Segoe UI", 8), wraplength=1200, justify="left").pack(anchor="w", pady=(4, 0))

        body = tk.Frame(self, bg=BG, padx=12, pady=12)
        body.pack(fill="both", expand=True)
        left = tk.Frame(body, bg=PANEL, width=470, padx=10, pady=10)
        left.pack(side="left", fill="y")
        left.pack_propagate(False)
        tk.Label(left, text="484 MAPAS EXTRAÍDOS", bg=PANEL, fg=TEXT,
                 font=("Segoe UI", 11, "bold")).pack(anchor="w")
        filter_row = tk.Frame(left, bg=PANEL)
        filter_row.pack(fill="x", pady=(8, 8))
        self.search_var = tk.StringVar()
        search = ttk.Entry(filter_row, textvariable=self.search_var)
        search.pack(side="left", fill="x", expand=True)
        search.insert(0, "")
        self.search_var.trace_add("write", lambda *_: self._filter())
        self.group_var = tk.StringVar(value="Todos os grupos")
        groups = ["Todos os grupos"] + [f"Grupo {g:02d}" for g in sorted({int(m.get('group', 0)) for m in self.maps})]
        group_box = ttk.Combobox(left, textvariable=self.group_var, values=groups, state="readonly")
        group_box.pack(fill="x", pady=(0, 8))
        group_box.bind("<<ComboboxSelected>>", lambda _e: self._filter())
        tree_frame = tk.Frame(left, bg=PANEL)
        tree_frame.pack(fill="both", expand=True)
        self.tree = ttk.Treeview(tree_frame, columns=("size", "events"), show="tree headings", selectmode="browse")
        self.tree.heading("#0", text="Mapa")
        self.tree.heading("size", text="Tamanho")
        self.tree.heading("events", text="Eventos")
        self.tree.column("#0", width=260, anchor="w")
        self.tree.column("size", width=75, anchor="center")
        self.tree.column("events", width=75, anchor="center")
        scroll = ttk.Scrollbar(tree_frame, orient="vertical", command=self.tree.yview)
        self.tree.configure(yscrollcommand=scroll.set)
        self.tree.pack(side="left", fill="both", expand=True)
        scroll.pack(side="right", fill="y")
        self.tree.bind("<<TreeviewSelect>>", lambda _e: self._on_select())
        self.count_var = tk.StringVar(value="484 mapas")
        tk.Label(left, textvariable=self.count_var, bg=PANEL, fg=MUTED, font=("Segoe UI", 8)).pack(anchor="w", pady=(6, 0))

        right = tk.Frame(body, bg=PANEL, padx=12, pady=12)
        right.pack(side="left", fill="both", expand=True, padx=(12, 0))
        self.title_var = tk.StringVar(value="Selecione um mapa")
        tk.Label(right, textvariable=self.title_var, bg=PANEL, fg=GOLD,
                 font=("Segoe UI", 13, "bold")).pack(anchor="w")
        self.info_var = tk.StringVar(value="A prévia do mapa aparecerá aqui.")
        tk.Label(right, textvariable=self.info_var, bg=PANEL, fg=MUTED,
                 font=("Segoe UI", 9)).pack(anchor="w", pady=(4, 10))
        self.preview_canvas = tk.Canvas(right, bg="#0b1215", highlightthickness=0, height=580)
        self.preview_canvas.pack(fill="both", expand=True)
        self.events_var = tk.StringVar(value="")
        tk.Label(right, textvariable=self.events_var, bg=PANEL, fg=TEXT,
                 font=("Segoe UI", 9), justify="left", anchor="w").pack(fill="x", pady=(10, 8))
        buttons = tk.Frame(right, bg=PANEL)
        buttons.pack(fill="x")
        self._button(buttons, "Criar mapa no Pokémon Laços a partir desta referência", self._create, primary=True).pack(side="left")
        self._button(buttons, "Fechar", self.destroy).pack(side="right")
        self._filter()

    def _filter(self):
        query = self.search_var.get().strip().casefold()
        group_value = self.group_var.get()
        group = None
        if group_value.startswith("Grupo "):
            try:
                group = int(group_value.split()[1])
            except ValueError:
                group = None
        self.tree.delete(*self.tree.get_children())
        self.filtered = []
        for index, item in enumerate(self.maps):
            if group is not None and int(item.get("group", 0)) != group:
                continue
            label = map_label(item)
            search_text = f"{label} {item.get('id', '')} {item.get('sectionId', '')}".casefold()
            if query and query not in search_text:
                continue
            summary = map_event_summary(item)
            events = summary["npcs"] + summary["warps"] + summary["coordinate_events"] + summary["background_events"]
            self.tree.insert("", "end", iid=str(index), text=label,
                             values=(f"{item['width']}×{item['height']}", events))
            self.filtered.append(index)
        self.count_var.set(f"{len(self.filtered)} mapa(s) exibido(s) de {len(self.maps)}")
        if self.filtered:
            first = str(self.filtered[0])
            self.tree.selection_set(first)
            self._on_select()
        else:
            self.selected_record = None
            self.title_var.set("Nenhum mapa encontrado")
            self.info_var.set("Altere a busca ou o filtro de grupo.")
            self.preview_canvas.delete("all")

    def _on_select(self):
        selection = self.tree.selection()
        if not selection:
            return
        try:
            index = int(selection[0])
            item = self.maps[index]
            preview = (self.catalog["root"] / item["preview"]).resolve()
            self.selected_record = item
            self.title_var.set(map_label(item))
            self.info_var.set(f"ID: {item['id']}  ·  Dimensões: {item['width']}×{item['height']} células  ·  Tileset: {item.get('tilesets', {}).get('primary', '—')}")
            summary = map_event_summary(item)
            self.events_var.set(
                f"NPCs/objetos: {summary['npcs']}     Warps: {summary['warps']}     "
                f"Eventos por coordenada: {summary['coordinate_events']}     "
                f"Eventos de cenário: {summary['background_events']}     Conexões: {summary['connections']}"
            )
            self.photo = tk.PhotoImage(file=str(preview))
            factor = max(1, (self.photo.width() + 719) // 720, (self.photo.height() + 559) // 560)
            display = self.photo.subsample(factor, factor) if factor > 1 else self.photo
            self.preview_canvas.delete("all")
            self.preview_canvas.configure(scrollregion=(0, 0, display.width(), display.height()))
            self.preview_canvas.create_image(max(0, (self.preview_canvas.winfo_width() - display.width()) // 2),
                                             max(0, (self.preview_canvas.winfo_height() - display.height()) // 2),
                                             image=display, anchor="nw")
            self.preview_canvas.image = display
        except Exception as exc:
            self.preview_canvas.delete("all")
            self.info_var.set(f"Não foi possível abrir a prévia: {exc}")

    def _create(self):
        if not self.selected_record:
            return
        preview = (self.catalog["root"] / self.selected_record["preview"]).resolve()
        self.on_create_map(self.selected_record, preview)


if __name__ == "__main__":
    HomeApp().mainloop()
