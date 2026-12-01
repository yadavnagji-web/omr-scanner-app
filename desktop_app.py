import os
import sys
import time
import socket
import threading
import ctypes
import base64
import uvicorn
import webview

# 1. Set Windows Process AppUserModelID so Windows Taskbar groups & shows our app icon instead of python.exe
try:
    myappid = 'nagjiyadav.omrsheetscanner.classgrade.v2'
    ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID(myappid)
except Exception:
    pass

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ICO_PATH = os.path.join(BASE_DIR, "public", "omr_logo.ico")

# Add backend directory to system path
sys.path.insert(0, os.path.join(BASE_DIR, "backend"))
from main import app

def is_port_in_use(port: int = 8000) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        return s.connect_ex(('127.0.0.1', port)) == 0

def start_server():
    """Runs FastAPI server on port 8000 in background daemon thread."""
    if not is_port_in_use(8000):
        config = uvicorn.Config(app, host="127.0.0.1", port=8000, log_level="warning")
        server = uvicorn.Server(config)
        server.run()

class DesktopApi:
    """
    Exposed to Javascript in pywebview via window.pywebview.api.
    Provides native Windows Save File Dialog and file saving capabilities.
    """
    def __init__(self, window_holder):
        self._holder = window_holder

    def save_file_dialog(self, default_filename: str, base64_content: str):
        try:
            window = self._holder[0] if self._holder else None
            if not window:
                return {"success": False, "error": "Window not ready"}

            ext = os.path.splitext(default_filename)[1].lower()
            if ext == '.xlsx':
                file_types = ('Excel Files (*.xlsx)', '*.xlsx')
            elif ext == '.csv':
                file_types = ('CSV Files (*.csv)', '*.csv')
            elif ext == '.pdf':
                file_types = ('PDF Documents (*.pdf)', '*.pdf')
            else:
                file_types = ('All Files (*.*)', '*.*')

            default_dir = os.path.join(os.environ.get("USERPROFILE", "C:\\"), "Desktop")
            
            result = window.create_file_dialog(
                webview.SAVE_DIALOG,
                directory=default_dir,
                save_filename=default_filename,
                file_types=(file_types, ('All Files (*.*)', '*.*'))
            )

            if not result:
                return {"success": False, "cancelled": True}

            save_path = result if isinstance(result, str) else result[0]

            # Decode base64 and write file
            data = base64.b64decode(base64_content)
            with open(save_path, "wb") as f:
                f.write(data)

            return {"success": True, "saved_path": save_path}
        except Exception as e:
            return {"success": False, "error": str(e)}

def apply_taskbar_icon(window):
    """Sets the window icon on Windows to show our custom OMR icon in the taskbar."""
    try:
        time.sleep(0.6)
        if os.path.exists(ICO_PATH):
            # 1. Try WinForms Form Icon
            if hasattr(window, 'native') and window.native:
                try:
                    import clr
                    import System.Drawing
                    window.native.Icon = System.Drawing.Icon(ICO_PATH)
                except Exception:
                    pass

                # 2. Win32 WM_SETICON on HWND
                try:
                    hwnd = int(window.native.Handle)
                    WM_SETICON = 0x80
                    ICON_SMALL = 0
                    ICON_BIG = 1
                    LR_LOADFROMFILE = 0x00000010
                    LR_DEFAULTSIZE = 0x00000040
                    IMAGE_ICON = 1
                    
                    h_icon_big = ctypes.windll.user32.LoadImageW(
                        None, ICO_PATH, IMAGE_ICON, 32, 32, LR_LOADFROMFILE
                    )
                    h_icon_small = ctypes.windll.user32.LoadImageW(
                        None, ICO_PATH, IMAGE_ICON, 16, 16, LR_LOADFROMFILE
                    )
                    if h_icon_big:
                        ctypes.windll.user32.SendMessageW(hwnd, WM_SETICON, ICON_BIG, h_icon_big)
                    if h_icon_small:
                        ctypes.windll.user32.SendMessageW(hwnd, WM_SETICON, ICON_SMALL, h_icon_small)
                except Exception:
                    pass
    except Exception:
        pass

def main():
    # 1. Start server thread if not already running
    if not is_port_in_use(8000):
        server_thread = threading.Thread(target=start_server, daemon=True)
        server_thread.start()

        # Wait until port is ready
        for _ in range(30):
            if is_port_in_use(8000):
                break
            time.sleep(0.2)

    # 2. Launch native desktop window with pywebview
    url = "http://127.0.0.1:8000"
    window_title = "OMR Sheet Scanner - ClassGrade Evaluation System (Designed by NAGJI YADAV SAKODARA)"

    window_holder = []
    api = DesktopApi(window_holder)

    try:
        window = webview.create_window(
            title=window_title,
            url=url,
            js_api=api,
            width=1320,
            height=880,
            min_size=(960, 600),
            resizable=True,
            confirm_close=False,
            background_color='#f0f4f9'
        )
        window_holder.append(window)

        # Thread to set taskbar icon as soon as window handle is created
        icon_thread = threading.Thread(target=apply_taskbar_icon, args=(window,), daemon=True)
        icon_thread.start()

        webview.start(private_mode=False)
    except Exception as e:
        print(f"Native window error: {e}. Falling back to default browser...")
        import webbrowser
        webbrowser.open(url)

if __name__ == "__main__":
    main()
