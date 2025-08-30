# Desktop Shortcut Creator for SwimBuddy Pro - Final Version

Write-Host "Creating SwimBuddy Pro Desktop Shortcut..." -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

# Get the desktop path
$DesktopPath = [Environment]::GetFolderPath("Desktop")
Write-Host "Desktop path: $DesktopPath" -ForegroundColor Yellow

# Create shortcut
$WshShell = New-Object -comObject WScript.Shell
$ShortcutPath = Join-Path $DesktopPath "SwimBuddy Pro.lnk"

try {
    $Shortcut = $WshShell.CreateShortcut($ShortcutPath)
    $Shortcut.TargetPath = "C:\Users\ashar\SwimBuddy Pro\SwimBuddy_Pro_Desktop.bat"
    $Shortcut.WorkingDirectory = "C:\Users\ashar\SwimBuddy Pro"
    $Shortcut.Description = "SwimBuddy Pro - Professional Swimming Analytics Platform"
    $Shortcut.IconLocation = "C:\Users\ashar\SwimBuddy Pro\frontend\public\favicon.ico"
    $Shortcut.Save()
    
    Write-Host ""
    Write-Host "SUCCESS! Desktop shortcut created!" -ForegroundColor Green
    Write-Host "Location: $ShortcutPath" -ForegroundColor Green
    Write-Host ""
    Write-Host "You can now double-click 'SwimBuddy Pro' on your desktop to launch the app!" -ForegroundColor Cyan
    
} catch {
    Write-Host "Error creating shortcut: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "You can manually create a shortcut to: C:\Users\ashar\SwimBuddy Pro\SwimBuddy_Pro_Desktop.bat" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Press any key to continue..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
