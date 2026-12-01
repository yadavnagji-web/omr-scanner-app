@echo off
title Install OMR Sheet Scanner Desktop Shortcut
cd /d "%~dp0"

powershell -Command "$WshShell = New-Object -comObject WScript.Shell; $Shortcut = $WshShell.CreateShortcut([System.IO.Path]::Combine([Environment]::GetFolderPath('Desktop'), 'OMR Sheet Scanner.lnk')); $Shortcut.TargetPath = 'wscript.exe'; $Shortcut.Arguments = '\"' + [System.IO.Path]::Combine('%~dp0', 'Launch_Silent.vbs') + '\"'; $Shortcut.WorkingDirectory = '%~dp0'; $Shortcut.Description = 'OMR Sheet Scanner - ClassGrade Evaluation System (By NAGJI YADAV SAKODARA)'; $Shortcut.IconLocation = [System.IO.Path]::Combine('%~dp0', 'public', 'omr_logo.ico'); $Shortcut.Save();"

echo [SUCCESS] OMR Sheet Scanner shortcut placed on your Desktop with custom logo!
