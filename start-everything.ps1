# -----------------------------------------------------------------------------
# SmartHelpDesk - Turbo Launcher (All Services in Parallel)
# -----------------------------------------------------------------------------

$ErrorActionPreference = "SilentlyContinue"
$BackendDir  = "$PSScriptRoot\backend"
$FrontendDir = "$PSScriptRoot\Frontend file"
$MySQLCli    = "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe"
$EnvFile     = "$PSScriptRoot\.env"

# JVM args for fast startup with appropriate heap limits
$FastJvmArgs = @("-XX:TieredStopAtLevel=1", "-Xms256m", "-Xmx512m")

# --- 1. Load GROQ_API_KEY from .env ------------------------------------------
$GroqApiKey = $env:GROQ_API_KEY
if ([string]::IsNullOrWhiteSpace($GroqApiKey) -and (Test-Path $EnvFile)) {
    $matched = Get-Content $EnvFile | Where-Object { $_ -match '^GROQ_API_KEY=' }
    if ($matched) {
        $GroqApiKey = ($matched -split '=', 2)[1].Trim().Trim('"').Trim("'")
    }
}
if ($GroqApiKey) {
    $env:GROQ_API_KEY = $GroqApiKey
}

Write-Host ""
Write-Host "  ==========================================" -ForegroundColor Cyan
Write-Host "     Smart Helpdesk - Turbo Launcher        " -ForegroundColor Cyan
Write-Host "  ==========================================" -ForegroundColor Cyan
Write-Host ""

# --- 2. Fast MySQL check (zero sleep if already running) ----------------------
$mysql = Get-Service -Name "MySQL80" -ErrorAction SilentlyContinue
if (-not ($mysql -and $mysql.Status -eq "Running")) {
    Write-Host "  [>>] Starting MySQL..." -ForegroundColor Yellow
    Start-Service -Name "MySQL80" -ErrorAction SilentlyContinue
}

# Ensure DB exists (silent fast check)
$sqlCmd = "CREATE DATABASE IF NOT EXISTS microservices_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; FLUSH PRIVILEGES;"
& $MySQLCli -u root "-pAjay@2007" -e $sqlCmd 2>$null

# Fix any broken/truncated password hashes (BCrypt hash for 'password')
$fixPwSql = @"
UPDATE microservices_db.users
SET password_hash = '`$2a`$10`$fxu4oBbqhDRKqerCJu8XM.RNia1oa3yDHnLXht8Dj1boy0bZOCm4S'
WHERE password_hash IS NULL
   OR (password_hash NOT LIKE '`$2a`$%' AND password_hash NOT LIKE '`$2b`$%');
"@
# Use pipe to avoid PowerShell $ escaping issues
$fixPwSql | & $MySQLCli -u root "-pAjay@2007" 2>$null

# --- 3. Instant kill of old hung processes on target ports (<0.2s) ------------
Write-Host "  [>>] Cleaning up previous processes..." -ForegroundColor Yellow
$activeConns = Get-NetTCPConnection -LocalPort 8761, 8081, 8082, 8080, 5173 -State Listen -ErrorAction SilentlyContinue
if ($activeConns) {
    $activeConns | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
    Start-Sleep -Milliseconds 500
}

# --- 4. Launch ALL 5 services in PARALLEL simultaneously ---------------------
Write-Host "  [>>] Launching all services concurrently in parallel..." -ForegroundColor Cyan

$regJar  = "$BackendDir\service-registry\target\service-registry-1.0.0-SNAPSHOT.jar"
$authJar = "$BackendDir\auth-service\target\auth-service-1.0.0-SNAPSHOT.jar"
$userJar = "$BackendDir\user-service\target\user-service-1.0.0-SNAPSHOT.jar"
$gwJar   = "$BackendDir\api-gateway\target\api-gateway-1.0.0-SNAPSHOT.jar"

# 1. Service Registry (Eureka)
Start-Process -FilePath "java" -ArgumentList ($FastJvmArgs + @("-jar", $regJar)) -WindowStyle Minimized

# 2. Auth Service
Start-Process -FilePath "java" -ArgumentList ($FastJvmArgs + @("-jar", $authJar)) -WindowStyle Minimized

# 3. User Service
$userArgs = if ($GroqApiKey) {
    $FastJvmArgs + @("-DGROQ_API_KEY=$GroqApiKey", "-jar", $userJar)
} else {
    $FastJvmArgs + @("-jar", $userJar)
}
Start-Process -FilePath "java" -ArgumentList $userArgs -WindowStyle Minimized

# 4. API Gateway
Start-Process -FilePath "java" -ArgumentList ($FastJvmArgs + @("-jar", $gwJar)) -WindowStyle Minimized

# 5. React Frontend (Vite)
$viteExe = "$FrontendDir\node_modules\.bin\vite.cmd"
if (Test-Path $viteExe) {
    Start-Process cmd -ArgumentList "/k", "`"$viteExe`" --host" -WorkingDirectory "$FrontendDir" -WindowStyle Minimized
} else {
    Start-Process cmd -ArgumentList "/k", "npm run dev" -WorkingDirectory "$FrontendDir" -WindowStyle Minimized
}

# --- 5. Ultra-fast Single Poller Loop for all ports --------------------------
$targets = @{
    8761 = "Service Registry"
    8081 = "Auth Service"
    8082 = "User Service"
    8080 = "API Gateway"
    5173 = "Frontend"
}
$ready = @{}
$start = [System.Diagnostics.Stopwatch]::StartNew()
$timeoutSec = 60

Write-Host "  [>>] Polling for readiness..." -ForegroundColor DarkCyan

while (($ready.Count -lt $targets.Count) -and ($start.Elapsed.TotalSeconds -lt $timeoutSec)) {
    $listening = Get-NetTCPConnection -LocalPort 8761, 8081, 8082, 8080, 5173 -State Listen -ErrorAction SilentlyContinue | 
                 Select-Object -ExpandProperty LocalPort -Unique

    foreach ($port in $listening) {
        if (-not $ready.ContainsKey($port) -and $targets.ContainsKey($port)) {
            $ready[$port] = $true
            $elapsedStr = [math]::Round($start.Elapsed.TotalSeconds, 1)
            Write-Host "  [OK] $($targets[$port]) is UP on :$port (${elapsedStr}s)" -ForegroundColor Green
        }
    }

    if ($ready.Count -lt $targets.Count) {
        Start-Sleep -Milliseconds 800
    }
}

$totalTime = [math]::Round($start.Elapsed.TotalSeconds, 1)
Write-Host ""
Write-Host "  ========================================================" -ForegroundColor Green
Write-Host "     SmartHelpDesk is READY in ${totalTime}s!             " -ForegroundColor Green
Write-Host "                                                          " -ForegroundColor Green
Write-Host "    Frontend    ->  http://localhost:5173                 " -ForegroundColor Green
Write-Host "    API Gateway ->  http://localhost:8080/api             " -ForegroundColor Green
Write-Host "    Eureka UI   ->  http://localhost:8761                 " -ForegroundColor Green
Write-Host "  ========================================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Credentials:  ajay / password  |  aswin / password" -ForegroundColor Gray
Write-Host ""

# Open browser immediately once Gateway and Frontend are ready
if ($ready.ContainsKey(5173) -and $ready.ContainsKey(8080)) {
    Start-Process "http://localhost:5173"
}

Write-Host "  Services running in background. Press Ctrl+C to exit launcher." -ForegroundColor DarkGray
while ($true) { Start-Sleep -Seconds 10 }
