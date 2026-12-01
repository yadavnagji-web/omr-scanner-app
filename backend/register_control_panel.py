"""
Registers and unregisters OMR Sheet Scanner in Windows Control Panel
(Programs and Features / Add or Remove Programs)
"""
import os
import sys
import winreg

APP_NAME = "OMR Sheet Scanner - ClassGrade Edition"
PUBLISHER = "NAGJI YADAV SAKODARA"
VERSION = "1.0.0"
CONTACT = "NAGJI YADAV SAKODARA, V SAKODARA, P CHIKHALI, D DUNGARPUR RAJASTHAN, PIN 314030"
HELP_NO = "9982151938"
INSTALL_DIR = r"C:\OMR_Sheet_Scanner"
REG_SUBKEY = r"Software\Microsoft\Windows\CurrentVersion\Uninstall\OMRSheetScanner"

def register():
    try:
        ico_path = os.path.join(INSTALL_DIR, "public", "omr_logo.ico")
        uninstall_vbs = os.path.join(INSTALL_DIR, "Uninstall.vbs")
        
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, REG_SUBKEY) as key:
            winreg.SetValueEx(key, "DisplayName", 0, winreg.REG_SZ, APP_NAME)
            winreg.SetValueEx(key, "DisplayVersion", 0, winreg.REG_SZ, VERSION)
            winreg.SetValueEx(key, "Publisher", 0, winreg.REG_SZ, PUBLISHER)
            winreg.SetValueEx(key, "DisplayIcon", 0, winreg.REG_SZ, f"{ico_path},0")
            winreg.SetValueEx(key, "InstallLocation", 0, winreg.REG_SZ, INSTALL_DIR)
            winreg.SetValueEx(key, "UninstallString", 0, winreg.REG_SZ, f'wscript.exe "{uninstall_vbs}"')
            winreg.SetValueEx(key, "HelpTelephone", 0, winreg.REG_SZ, HELP_NO)
            winreg.SetValueEx(key, "Contact", 0, winreg.REG_SZ, CONTACT)
            winreg.SetValueEx(key, "Comments", 0, winreg.REG_SZ, "OMR Sheet Scanner & Automatic Evaluator")
            winreg.SetValueEx(key, "NoModify", 0, winreg.REG_DWORD, 1)
            winreg.SetValueEx(key, "NoRepair", 0, winreg.REG_DWORD, 1)
            winreg.SetValueEx(key, "EstimatedSize", 0, winreg.REG_DWORD, 185000)
        print("Successfully registered in Windows Control Panel!")
        return True
    except Exception as e:
        print(f"Error registering in Control Panel: {e}")
        return False

def unregister():
    try:
        winreg.DeleteKey(winreg.HKEY_CURRENT_USER, REG_SUBKEY)
        print("Successfully unregistered from Windows Control Panel!")
        return True
    except FileNotFoundError:
        return True
    except Exception as e:
        print(f"Error unregistering: {e}")
        return False

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--unregister":
        unregister()
    else:
        register()
