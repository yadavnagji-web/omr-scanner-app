"""
OMR Sheet Scanner Uninstaller
"""
import os
import sys
import subprocess
import tkinter as tk
from tkinter import messagebox
import winreg

APP_NAME = "OMR Sheet Scanner"
INSTALL_DIR = r"C:\OMR_Sheet_Scanner"
REG_SUBKEY = r"Software\Microsoft\Windows\CurrentVersion\Uninstall\OMRSheetScanner"

def run_uninstallation():
    # Hide root window
    root = tk.Tk()
    root.withdraw()
    
    # Confirm
    ans = messagebox.askyesno(
        "OMR Sheet Scanner - अनइंस्टॉल (Uninstall)",
        "क्या आप OMR Sheet Scanner और इसके सभी घटकों को अपने कंप्यूटर से हटाना चाहते हैं?\n\n(Do you really want to remove OMR Sheet Scanner from your PC?)"
    )
    if not ans:
        root.destroy()
        sys.exit(0)

    try:
        # 1. Kill any running backend or desktop_app processes
        try:
            subprocess.run(["taskkill", "/F", "/IM", "python.exe", "/FI", f"WINDOWTITLE eq *OMR*"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        except Exception:
            pass

        # 2. Delete Desktop Shortcut
        desktop = os.path.join(os.environ.get("USERPROFILE", "C:\\"), "Desktop")
        lnk = os.path.join(desktop, "OMR Sheet Scanner.lnk")
        if os.path.exists(lnk):
            try:
                os.remove(lnk)
            except Exception:
                pass

        # 3. Unregister from Windows Control Panel
        try:
            winreg.DeleteKey(winreg.HKEY_CURRENT_USER, REG_SUBKEY)
        except Exception:
            pass

        # 4. Success message
        messagebox.showinfo(
            "सफलतापूर्वक हटाया गया (Uninstalled)",
            "OMR Sheet Scanner को आपके कंप्यूटर से सफलतापूर्वक हटा दिया गया है।\n\n(OMR Sheet Scanner has been successfully uninstalled from your PC.)"
        )

        # 5. Delete C:\OMR_Sheet_Scanner directory using delayed cmd command
        cleanup_bat = os.path.join(os.environ.get("TEMP", "C:\\Temp"), "_omr_cleanup.bat")
        with open(cleanup_bat, "w") as f:
            f.write(f'@echo off\n')
            f.write(f'timeout /t 2 /nobreak >nul\n')
            f.write(f'rd /s /q "{INSTALL_DIR}" >nul 2>&1\n')
            f.write(f'del "%~f0" >nul 2>&1\n')

        subprocess.Popen(["cmd.exe", "/c", cleanup_bat], creationflags=0x08000000)

    except Exception as e:
        messagebox.showerror("Error", f"अनइंस्टॉल करते समय त्रुटि: {e}")
    finally:
        root.destroy()
        sys.exit(0)

if __name__ == "__main__":
    run_uninstallation()
