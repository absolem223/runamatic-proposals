$Shell = New-Object -ComObject WScript.Shell
$DesktopPath = [System.Environment]::GetFolderPath('Desktop')
$ProjectDir = "c:\Users\Nahuel\.gemini\antigravity\scratch\runamatic-proposals"
$Shortcut = $Shell.CreateShortcut("$DesktopPath\Runamatic GP.lnk")
$Shortcut.TargetPath = "cmd.exe"
$Shortcut.Arguments = "/c npm start"
$Shortcut.IconLocation = "$ProjectDir\logo_brain.ico"
$Shortcut.WorkingDirectory = $ProjectDir
$Shortcut.Save()
Write-Host "Acceso directo Runamatic GP creado en el escritorio."
