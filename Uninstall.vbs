Set WshShell = CreateObject("WScript.Shell")
WshShell.CurrentDirectory = "C:\OMR_Sheet_Scanner"
WshShell.Run "pythonw.exe """ & "C:\OMR_Sheet_Scanner\backend\uninstaller.py" & """", 0, False
