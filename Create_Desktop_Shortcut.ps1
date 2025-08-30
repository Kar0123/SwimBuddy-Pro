# Desktop Shortcut Creator for SwimBuddy Pro

# Check if Desktop folder exists, if not create it
$DesktopPath = [Environment]::GetFolderPath("Desktop")
if (!(Test-Path $DesktopPath)) {
    New-Item -ItemType Directory -Path $DesktopPath -Force
}

$WshShell = New-Object -comObject WScript.Shell
$ShortcutPath = Join-Path $DesktopPath "SwimBuddy Pro.lnk"
$Shortcut = $WshShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = "C:\Users\ashar\SwimBuddy Pro\Quick_Launch.bat"
$Shortcut.WorkingDirectory = "C:\Users\ashar\SwimBuddy Pro"
$Shortcut.Description = "SwimBuddy Pro - Professional Swimming Analytics"

try {
    $Shortcut.Save()
    Write-Host "Desktop shortcut created successfully at: $ShortcutPath" -ForegroundColor Green
} catch {
    Write-Host "Error creating shortcut: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "Desktop shortcut created!" -ForegroundColor Green
Write-Host "You can now double-click 'SwimBuddy Pro' on your desktop to launch the app." -ForegroundColor Cyan
