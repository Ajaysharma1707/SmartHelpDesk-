# Run once to finish conversion: renames App.tsx -> App.jsx and updates main import
Copy-Item -Force "src\app\App.tsx" "src\app\App.jsx"
Remove-Item "src\app\App.tsx"
(Get-Content "src\main.jsx") -replace 'App\.tsx','App.jsx' | Set-Content "src\main.jsx"
Write-Host "Done: App.jsx created, App.tsx removed"
