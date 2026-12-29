# SmartHelpDesk - Launch all services
$BackendDir = "$PSScriptRoot\backend"
$FrontendDir = "$PSScriptRoot\Frontend file"
$JavaOpts   = "-Xms256m -Xmx512m"

Write-Host "Killing any existing Java/Node processes..."
Get-Process java,node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep 2

$eurekaJar = "$BackendDir\service-registry\target\service-registry-1.0.0-SNAPSHOT.jar"
$authJar   = "$BackendDir\auth-service\target\auth-service-1.0.0-SNAPSHOT.jar"
$userJar   = "$BackendDir\user-service\target\user-service-1.0.0-SNAPSHOT.jar"
$gwJar     = "$BackendDir\api-gateway\target\api-gateway-1.0.0-SNAPSHOT.jar"

Write-Host "[0] Starting Service Registry (port 8761)..." -ForegroundColor Cyan
Start-Process -FilePath "java" -ArgumentList "$JavaOpts -jar `"$eurekaJar`"" -WindowStyle Normal

Write-Host "[1] Starting Auth Service (port 8081)..." -ForegroundColor Magenta
Start-Process -FilePath "java" -ArgumentList "$JavaOpts -jar `"$authJar`"" -WindowStyle Normal

Write-Host "[2] Starting User Service (port 8082)..." -ForegroundColor Blue
Start-Process -FilePath "java" -ArgumentList "$JavaOpts -jar `"$userJar`"" -WindowStyle Normal

Write-Host "[3] Starting API Gateway (port 8080)..." -ForegroundColor Yellow
Start-Process -FilePath "java" -ArgumentList "$JavaOpts -jar `"$gwJar`"" -WindowStyle Normal

$viteExe = "$FrontendDir\node_modules\.bin\vite.cmd"
if (Test-Path $viteExe) {
    Write-Host "[4] Starting Frontend (port 5173)..." -ForegroundColor Green
    Start-Process cmd -ArgumentList "/k", "`"$viteExe`" --host" -WorkingDirectory $FrontendDir -WindowStyle Normal
}

Write-Host "All services launched. Waiting for ports to open..."

$max=150; $elapsed=0
while($elapsed -lt $max){
    $up=@()
    @(8761,8081,8082,8080,5173) | ForEach-Object {
        try{ $t=New-Object Net.Sockets.TcpClient; $t.Connect('localhost',$_); $t.Close(); $up+=$_ }catch{}
    }
    Write-Host "  UP: $($up -join ', ')  [$elapsed/$max s]"
    if($up.Count -eq 5){ Write-Host "ALL SERVICES UP!" -ForegroundColor Green; break }
    Start-Sleep 5; $elapsed+=5
}

if($elapsed -ge $max){ Write-Host "TIMEOUT waiting for services" -ForegroundColor Red }
else { 
    Write-Host "Services are live! Keeping launcher job active..." -ForegroundColor Green
    while ($true) { Start-Sleep -Seconds 10 }
}
