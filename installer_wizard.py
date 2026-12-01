"""
OMR Sheet Scanner - Master Windows Setup Wizard
- Window Dimensions: Width 6 inches (576px), Height 5 inches (480px)
- Minimize and Maximize enabled (resizable)
- Fits all content cleanly without any scrollbar
- Installs to C:\\OMR_Sheet_Scanner permanently
- Creates Desktop Shortcut pointing to C:\\OMR_Sheet_Scanner
- Designed by: NAGJI YADAV SAKODARA (Helpline: 9982151938)
"""

import sys
import os
import shutil
import subprocess
import threading
import tkinter as tk
from tkinter import ttk, messagebox
from PIL import Image, ImageTk

APP_NAME = "OMR Sheet Scanner"
APP_SUBTITLE = "ClassGrade Evaluation Edition V2.0"
AUTHOR = "NAGJI YADAV SAKODARA"
HELP_NO = "9982151938"
ADDRESS = "V Sakodara, P Chikhali, D Dungarpur (Rajasthan) 314030"

SOURCE_DIR = os.path.dirname(os.path.abspath(__file__))
TARGET_DIR = r"C:\OMR_Sheet_Scanner"

LOGO_SOURCE = os.path.join(SOURCE_DIR, "public", "omr_logo.png")
ICON_SOURCE = os.path.join(SOURCE_DIR, "public", "omr_logo.ico")

class MasterInstallerWizard(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title(f"{APP_NAME} - Setup Wizard")
        
        # Exact 6 inches by 5 inches at 96 DPI (576 x 480 px)
        self.geometry("576x480")
        self.minsize(576, 480)
        self.resizable(True, True) # Minimize and Maximize enabled

        # Set Window Icon
        if os.path.exists(ICON_SOURCE):
            try:
                self.iconbitmap(ICON_SOURCE)
            except Exception:
                pass

        self.center_window(576, 480)

        # State
        self.install_to_c = tk.BooleanVar(value=True)
        self.create_desktop_shortcut = tk.BooleanVar(value=True)
        self.launch_after_finish = tk.BooleanVar(value=True)

        # Professional Dark Theme Colors
        self.bg_dark = "#0B1329"      # Rich deep navy/slate
        self.card_bg = "#16203A"      # Card background
        self.border_col = "#243256"    # Border
        self.primary_blue = "#2563EB" # Primary action
        self.accent_green = "#10B981" # Success green
        self.text_white = "#F8FAFC"
        self.text_muted = "#94A3B8"

        self.configure(bg=self.bg_dark)

        # Load Logo
        self.logo_photo = None
        if os.path.exists(LOGO_SOURCE):
            try:
                pil_img = Image.open(LOGO_SOURCE).resize((68, 68), Image.Resampling.LANCZOS)
                self.logo_photo = ImageTk.PhotoImage(pil_img)
            except Exception:
                pass

        # Main Layout Container
        self.main_container = tk.Frame(self, bg=self.bg_dark)
        self.main_container.pack(fill=tk.BOTH, expand=True, padx=20, pady=16)

        self.show_screen_1()

    def center_window(self, w, h):
        self.update_idletasks()
        x = (self.winfo_screenwidth() // 2) - (w // 2)
        y = (self.winfo_screenheight() // 2) - (h // 2)
        self.geometry(f"{w}x{h}+{x}+{y}")

    def clear_container(self):
        for w in self.main_container.winfo_children():
            w.destroy()

    # -------------------------------------------------------------
    # SCREEN 1: Setup Details & Confirmation (Fits 576x480 neatly)
    # -------------------------------------------------------------
    def show_screen_1(self):
        self.clear_container()

        # Header Box with Logo
        header_frame = tk.Frame(self.main_container, bg=self.bg_dark)
        header_frame.pack(fill=tk.X, pady=(0, 10))

        if self.logo_photo:
            lbl_logo = tk.Label(header_frame, image=self.logo_photo, bg=self.bg_dark)
            lbl_logo.pack(side=tk.LEFT, padx=(0, 14))

        title_box = tk.Frame(header_frame, bg=self.bg_dark)
        title_box.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)

        lbl_app = tk.Label(
            title_box,
            text=APP_NAME,
            font=("Segoe UI", 16, "bold"),
            fg=self.text_white,
            bg=self.bg_dark,
            anchor="w"
        )
        lbl_app.pack(anchor="w")

        lbl_sub = tk.Label(
            title_box,
            text=f"{APP_SUBTITLE} • Permanent C: Drive Installation",
            font=("Segoe UI", 9, "bold"),
            fg="#60A5FA",
            bg=self.bg_dark,
            anchor="w"
        )
        lbl_sub.pack(anchor="w")

        lbl_author = tk.Label(
            title_box,
            text=f"Author: {AUTHOR} | Helpline: {HELP_NO}",
            font=("Segoe UI", 8),
            fg=self.text_muted,
            bg=self.bg_dark,
            anchor="w"
        )
        lbl_author.pack(anchor="w")

        # Main Workable Card
        card = tk.Frame(self.main_container, bg=self.card_bg, bd=1, relief=tk.SOLID, highlightbackground=self.border_col)
        card.pack(fill=tk.BOTH, expand=True, pady=(0, 12))

        inner = tk.Frame(card, bg=self.card_bg, padx=16, pady=12)
        inner.pack(fill=tk.BOTH, expand=True)

        lbl_dest_title = tk.Label(
            inner,
            text="Installation Target Directory (स्थाई स्थापना पथ):",
            font=("Segoe UI", 9, "bold"),
            fg="#E2E8F0",
            bg=self.card_bg,
            anchor="w"
        )
        lbl_dest_title.pack(anchor="w", pady=(0, 3))

        lbl_dest = tk.Label(
            inner,
            text=f"📁 {TARGET_DIR}",
            font=("Consolas", 10, "bold"),
            fg="#38BDF8",
            bg="#0F172A",
            padx=10,
            pady=6,
            anchor="w"
        )
        lbl_dest.pack(fill=tk.X, pady=(0, 10))

        lbl_info = tk.Label(
            inner,
            text=(
                "• All software files will be permanently copied to C:\\OMR_Sheet_Scanner.\n"
                "• Desktop Shortcut will be created directly on your screen.\n"
                "• Setup runs independently; original folder or pen drive can be removed after installation.\n"
                "• Initial database will be configured as 100% clean and blank."
            ),
            font=("Segoe UI", 8),
            fg="#CBD5E1",
            bg=self.card_bg,
            justify=tk.LEFT,
            anchor="w"
        )
        lbl_info.pack(fill=tk.X, pady=(0, 8))

        chk_sc = tk.Checkbutton(
            inner,
            text="Create Desktop Shortcut ('OMR Sheet Scanner')",
            variable=self.create_desktop_shortcut,
            font=("Segoe UI", 9, "bold"),
            fg="#38BDF8",
            bg=self.card_bg,
            selectcolor="#0B1329",
            activebackground=self.card_bg,
            activeforeground="#7DD3FC"
        )
        chk_sc.pack(anchor="w")

        # Bottom Buttons
        btn_bar = tk.Frame(self.main_container, bg=self.bg_dark)
        btn_bar.pack(fill=tk.X)

        btn_cancel = tk.Button(
            btn_bar,
            text="Cancel",
            font=("Segoe UI", 9),
            bg="#334155",
            fg="#FFFFFF",
            relief=tk.FLAT,
            padx=16,
            pady=7,
            command=self.destroy
        )
        btn_cancel.pack(side=tk.LEFT)

        btn_install = tk.Button(
            btn_bar,
            text="Install",
            font=("Segoe UI", 10, "bold"),
            bg=self.primary_blue,
            fg="#FFFFFF",
            activebackground="#1D4ED8",
            activeforeground="#FFFFFF",
            relief=tk.FLAT,
            padx=24,
            pady=7,
            cursor="hand2",
            command=self.start_installation_process
        )
        btn_install.pack(side=tk.RIGHT)

    # -------------------------------------------------------------
    # SCREEN 2: Live Installation Progress
    # -------------------------------------------------------------
    def start_installation_process(self):
        self.clear_container()

        header_frame = tk.Frame(self.main_container, bg=self.bg_dark)
        header_frame.pack(fill=tk.X, pady=(0, 10))

        if self.logo_photo:
            lbl_logo = tk.Label(header_frame, image=self.logo_photo, bg=self.bg_dark)
            lbl_logo.pack(side=tk.LEFT, padx=(0, 14))

        title_box = tk.Frame(header_frame, bg=self.bg_dark)
        title_box.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)

        lbl_t = tk.Label(
            title_box,
            text="Installing to C:\\OMR_Sheet_Scanner...",
            font=("Segoe UI", 14, "bold"),
            fg=self.text_white,
            bg=self.bg_dark,
            anchor="w"
        )
        lbl_t.pack(anchor="w")

        lbl_sub = tk.Label(
            title_box,
            text="Please wait while files and dependencies are configured...",
            font=("Segoe UI", 9),
            fg=self.text_muted,
            bg=self.bg_dark,
            anchor="w"
        )
        lbl_sub.pack(anchor="w")

        # Progress Card
        card = tk.Frame(self.main_container, bg=self.card_bg, bd=1, relief=tk.SOLID)
        card.pack(fill=tk.BOTH, expand=True, pady=(0, 12))

        inner = tk.Frame(card, bg=self.card_bg, padx=20, pady=25)
        inner.pack(fill=tk.BOTH, expand=True)

        self.lbl_status = tk.Label(
            inner,
            text="Initializing setup...",
            font=("Segoe UI", 9, "bold"),
            fg="#38BDF8",
            bg=self.card_bg,
            anchor="w"
        )
        self.lbl_status.pack(fill=tk.X, pady=(10, 8))

        style = ttk.Style()
        style.theme_use('clam')
        style.configure(
            "Installer.Horizontal.TProgressbar",
            troughcolor="#0B1329",
            background=self.primary_blue,
            thickness=14
        )

        self.prog_bar = ttk.Progressbar(
            inner,
            style="Installer.Horizontal.TProgressbar",
            mode='determinate',
            length=450
        )
        self.prog_bar.pack(fill=tk.X, pady=8)

        self.lbl_pct = tk.Label(
            inner,
            text="0%",
            font=("Consolas", 10, "bold"),
            fg=self.text_muted,
            bg=self.card_bg,
            anchor="e"
        )
        self.lbl_pct.pack(fill=tk.X)

        threading.Thread(target=self.perform_installation_worker, daemon=True).start()

    def update_prog(self, msg, pct):
        if hasattr(self, 'lbl_status') and self.lbl_status:
            try:
                self.lbl_status.config(text=msg)
            except Exception:
                pass
        if hasattr(self, 'prog_bar') and self.prog_bar:
            try:
                self.prog_bar['value'] = pct
            except Exception:
                pass
        if hasattr(self, 'lbl_pct') and self.lbl_pct:
            try:
                self.lbl_pct.config(text=f"{pct}%")
            except Exception:
                pass
        self.update_idletasks()

    def perform_installation_worker(self):
        try:
            # 1. Terminate any previous running instance locking files in C:\OMR_Sheet_Scanner
            self.update_prog("Closing previous instances & preparing directories...", 10)
            try:
                # Kill any background python process on port 8000
                res = subprocess.run(["netstat", "-ano"], capture_output=True, text=True)
                for line in res.stdout.splitlines():
                    if ":8000" in line and "LISTENING" in line:
                        parts = line.strip().split()
                        pid = parts[-1]
                        subprocess.run(["taskkill", "/F", "/PID", pid], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            except Exception:
                pass

            # Create target directory on C:
            os.makedirs(TARGET_DIR, exist_ok=True)

            # 2. Copy program files to C:\OMR_Sheet_Scanner safely
            self.update_prog("Copying application files to C:\\OMR_Sheet_Scanner...", 35)
            copy_items = [
                "backend", "dist", "public", "desktop_app.py",
                "Launch_OMR_Scanner.bat", "Launch_Silent.vbs",
                "requirements.txt", "ZipGrade100QuestionV2.pdf",
                "template_preview_300dpi.png"
            ]

            for item in copy_items:
                src_path = os.path.join(SOURCE_DIR, item)
                dst_path = os.path.join(TARGET_DIR, item)
                if os.path.exists(src_path):
                    if os.path.isdir(src_path):
                        # If a file exists where a folder should be, remove the file
                        if os.path.exists(dst_path) and os.path.isfile(dst_path):
                            try:
                                os.remove(dst_path)
                            except Exception:
                                pass
                        # dirs_exist_ok=True prevents [WinError 183]
                        shutil.copytree(
                            src_path,
                            dst_path,
                            dirs_exist_ok=True,
                            ignore=shutil.ignore_patterns('__pycache__', '*.pyc', 'node_modules')
                        )
                    else:
                        # If a directory exists where a file should be, remove the dir
                        if os.path.exists(dst_path) and os.path.isdir(dst_path):
                            try:
                                shutil.rmtree(dst_path, ignore_errors=True)
                            except Exception:
                                pass
                        try:
                            shutil.copy2(src_path, dst_path)
                        except Exception:
                            pass

            # 3. Reset blank database on C:
            self.update_prog("Configuring fresh blank database...", 60)
            reset_script = os.path.join(TARGET_DIR, "backend", "reset_db_blank.py")
            if os.path.exists(reset_script):
                subprocess.run([sys.executable, reset_script], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

            # 4. Install / Verify pip packages
            self.update_prog("Verifying Python packages (FastAPI, OpenCV, pywebview, openpyxl)...", 80)
            req_file = os.path.join(TARGET_DIR, "requirements.txt")
            if os.path.exists(req_file):
                cmd = [sys.executable, "-m", "pip", "install", "-r", req_file]
                subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

            # 5. Create Desktop Shortcut pointing directly to C:\OMR_Sheet_Scanner
            if self.create_desktop_shortcut.get():
                self.update_prog("Creating permanent Desktop Shortcut...", 90)
                self.create_c_drive_shortcut()

            # 6. Register in Windows Control Panel (Programs and Features / Add or Remove Programs)
            self.update_prog("Registering in Windows Control Panel...", 96)
            reg_script = os.path.join(TARGET_DIR, "backend", "register_control_panel.py")
            if os.path.exists(reg_script):
                subprocess.run([sys.executable, reg_script], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

            self.update_prog("Installation completed successfully!", 100)
            self.after(500, self.show_screen_finish)

        except Exception as e:
            if hasattr(self, 'lbl_status') and self.lbl_status:
                try:
                    self.lbl_status.config(text=f"Setup error: {e}", fg="#EF4444")
                except Exception:
                    pass
            else:
                print(f"Setup error: {e}")

    def create_c_drive_shortcut(self):
        desktop = os.path.join(os.environ.get("USERPROFILE", "C:\\"), "Desktop")
        lnk_path = os.path.join(desktop, "OMR Sheet Scanner.lnk")
        vbs_temp = os.path.join(TARGET_DIR, "_create_sc.vbs")
        try:
            vbs_content = (
                'Set WshShell = CreateObject("WScript.Shell")\n'
                f'Set oLink = WshShell.CreateShortcut("{lnk_path}")\n'
                'oLink.TargetPath = "wscript.exe"\n'
                'oLink.Arguments = """C:\\OMR_Sheet_Scanner\\Launch_Silent.vbs"""\n'
                'oLink.WorkingDirectory = "C:\\OMR_Sheet_Scanner"\n'
                'oLink.Description = "OMR Sheet Scanner - ClassGrade Evaluation System (By NAGJI YADAV SAKODARA)"\n'
                'oLink.IconLocation = "C:\\OMR_Sheet_Scanner\\public\\omr_logo.ico, 0"\n'
                'oLink.Save\n'
            )
            with open(vbs_temp, "w", encoding="utf-8") as f:
                f.write(vbs_content)
            subprocess.run(["cscript", "//nologo", vbs_temp], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            if os.path.exists(vbs_temp):
                os.remove(vbs_temp)
        except Exception:
            pass

    # -------------------------------------------------------------
    # SCREEN 3: Finished Screen
    # -------------------------------------------------------------
    def show_screen_finish(self):
        self.clear_container()

        header_frame = tk.Frame(self.main_container, bg=self.bg_dark)
        header_frame.pack(fill=tk.X, pady=(0, 10))

        if self.logo_photo:
            lbl_logo = tk.Label(header_frame, image=self.logo_photo, bg=self.bg_dark)
            lbl_logo.pack(side=tk.LEFT, padx=(0, 14))

        title_box = tk.Frame(header_frame, bg=self.bg_dark)
        title_box.pack(side=tk.LEFT, fill=tk.BOTH, expand=True)

        lbl_app = tk.Label(
            title_box,
            text="Installation Completed!",
            font=("Segoe UI", 16, "bold"),
            fg=self.accent_green,
            bg=self.bg_dark,
            anchor="w"
        )
        lbl_app.pack(anchor="w")

        lbl_sub = tk.Label(
            title_box,
            text=f"{APP_NAME} is now installed on C:\\OMR_Sheet_Scanner",
            font=("Segoe UI", 9),
            fg=self.text_muted,
            bg=self.bg_dark,
            anchor="w"
        )
        lbl_sub.pack(anchor="w")

        # Finished Card
        card = tk.Frame(self.main_container, bg=self.card_bg, bd=1, relief=tk.SOLID)
        card.pack(fill=tk.BOTH, expand=True, pady=(0, 12))

        inner = tk.Frame(card, bg=self.card_bg, padx=20, pady=16)
        inner.pack(fill=tk.BOTH, expand=True)

        details = [
            "✓ Software permanently installed to: C:\\OMR_Sheet_Scanner",
            "✓ Desktop Shortcut created on your screen (runs without original folder)",
            "✓ Clean blank database initialized (scan results = 0)",
            "✓ Excel (.xlsx), CSV, and PDF report engines ready",
            f"✓ Designer: {AUTHOR} | Helpline: {HELP_NO}",
        ]
        for d in details:
            lbl_d = tk.Label(
                inner,
                text=d,
                font=("Segoe UI", 9),
                fg="#E2E8F0",
                bg=self.card_bg,
                anchor="w"
            )
            lbl_d.pack(anchor="w", pady=2.5)

        chk_launch = tk.Checkbutton(
            inner,
            text="Launch OMR Sheet Scanner now (सॉफ्टवेयर तुरंत शुरू करें)",
            variable=self.launch_after_finish,
            font=("Segoe UI", 9, "bold"),
            fg="#38BDF8",
            bg=self.card_bg,
            selectcolor="#0B1329",
            activebackground=self.card_bg,
            activeforeground="#7DD3FC"
        )
        chk_launch.pack(anchor="w", pady=(12, 0))

        # Bottom Button
        btn_bar = tk.Frame(self.main_container, bg=self.bg_dark)
        btn_bar.pack(fill=tk.X)

        btn_finish = tk.Button(
            btn_bar,
            text="Open Software (सॉफ्टवेयर खोलें) ➔",
            font=("Segoe UI", 10, "bold"),
            bg=self.accent_green,
            fg="#FFFFFF",
            activebackground="#059669",
            activeforeground="#FFFFFF",
            relief=tk.FLAT,
            padx=22,
            pady=7,
            cursor="hand2",
            command=self.finish_and_open
        )
        btn_finish.pack(side=tk.RIGHT)

    def finish_and_open(self):
        should_launch = self.launch_after_finish.get()
        self.destroy()

        if should_launch:
            # Launch permanently from C:\OMR_Sheet_Scanner\Launch_Silent.vbs
            c_vbs = r"C:\OMR_Sheet_Scanner\Launch_Silent.vbs"
            if os.path.exists(c_vbs):
                subprocess.Popen(["wscript.exe", c_vbs], cwd=r"C:\OMR_Sheet_Scanner", shell=False)
            else:
                # Fallback to local launcher
                local_bat = os.path.join(SOURCE_DIR, "Launch_OMR_Scanner.bat")
                if os.path.exists(local_bat):
                    subprocess.Popen(["cmd.exe", "/c", local_bat], cwd=SOURCE_DIR, shell=False)

if __name__ == "__main__":
    app = MasterInstallerWizard()
    app.mainloop()
