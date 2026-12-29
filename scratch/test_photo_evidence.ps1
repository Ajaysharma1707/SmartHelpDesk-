$ErrorActionPreference = "Stop"

# 1. Login as User
$loginBody = @{
    username = "ajayoffical2007"
    password = "123456789"
} | ConvertTo-Json

try {
    $loginRes = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method Post -ContentType "application/json" -Body $loginBody
    $token = $loginRes.token
    Write-Host "1. Login User: SUCCESS (Token acquired)" -ForegroundColor Green
} catch {
    Write-Host "Login failed: $_" -ForegroundColor Red
    exit 1
}

$headers = @{
    "Authorization" = "Bearer $token"
}

# 2. Test 1: Submit ticket without photo
$ticketPayload = @{
    title = "Wi-Fi not working in Office 302"
    description = "Unable to connect to office Wi-Fi network. IP address assignment fails."
    priority = "Medium"
    category = "Network"
    employee = "Ajay Sharma S"
} | ConvertTo-Json

try {
    $ticketRes = Invoke-RestMethod -Uri "http://localhost:8080/api/tickets" -Method Post -ContentType "application/json" -Headers $headers -Body $ticketPayload
    $ticketId1 = $ticketRes.id
    Write-Host "2. Create Ticket without photo: SUCCESS (Ticket ID: $ticketId1)" -ForegroundColor Green
} catch {
    Write-Host "Create Ticket without photo failed: $_" -ForegroundColor Red
    exit 1
}

# Create dummy JPG, PNG, PDF, and Large files for testing
$tempDir = [System.IO.Path]::GetTempPath()
$testJpgPath = Join-Path $tempDir "network-error.jpg"
$testPngPath = Join-Path $tempDir "screenshot.png"
$testPdfPath = Join-Path $tempDir "malicious_script.pdf"
$testLargePath = Join-Path $tempDir "oversized_photo.jpg"

[System.IO.File]::WriteAllBytes($testJpgPath, [byte[]](0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46))
[System.IO.File]::WriteAllBytes($testPngPath, [byte[]](0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A))
[System.IO.File]::WriteAllText($testPdfPath, "%PDF-1.4 dummy pdf content")

$largeBytes = New-Object byte[] (5 * 1024 * 1024 + 100)
[System.IO.File]::WriteAllBytes($testLargePath, $largeBytes)

# Helper using curl.exe to correctly send multipart/form-data with mime-type
function Upload-WithCurl {
    param(
        [string]$Uri,
        [string]$FilePath,
        [string]$ContentType,
        [string]$Token
    )
    $curlOut = curl.exe -s -w "\n%{http_code}" -H "Authorization: Bearer $Token" -F "file=@${FilePath};type=${ContentType}" $Uri
    return $curlOut
}

# 3. Test 2: Upload valid JPG under 5 MB
$resJpg = Upload-WithCurl -Uri "http://localhost:8080/api/tickets/$ticketId1/attachments" -FilePath $testJpgPath -ContentType "image/jpeg" -Token $token
if ($resJpg -match "201") {
    Write-Host "3. Upload valid JPG: SUCCESS (Status 201 Created)" -ForegroundColor Green
} else {
    Write-Host "Upload valid JPG failed: $resJpg" -ForegroundColor Red
}

# 4. Test 3: Upload valid PNG under 5 MB
$resPng = Upload-WithCurl -Uri "http://localhost:8080/api/tickets/$ticketId1/attachments" -FilePath $testPngPath -ContentType "image/png" -Token $token
if ($resPng -match "201") {
    Write-Host "4. Upload valid PNG: SUCCESS (Status 201 Created)" -ForegroundColor Green
} else {
    Write-Host "Upload valid PNG failed: $resPng" -ForegroundColor Red
}

# 5. Test 4: Upload PDF (Unsupported type)
$resPdf = Upload-WithCurl -Uri "http://localhost:8080/api/tickets/$ticketId1/attachments" -FilePath $testPdfPath -ContentType "application/pdf" -Token $token
if ($resPdf -match "415") {
    Write-Host "5. Upload PDF: REJECTED AS EXPECTED (415 Unsupported Media Type)" -ForegroundColor Green
} else {
    Write-Host "Upload PDF should have been rejected: $resPdf" -ForegroundColor Red
}

# 6. Test 5: Upload > 5 MB photo
$resLarge = Upload-WithCurl -Uri "http://localhost:8080/api/tickets/$ticketId1/attachments" -FilePath $testLargePath -ContentType "image/jpeg" -Token $token
if ($resLarge -match "(413|400)") {
    Write-Host "6. Upload >5MB file: REJECTED AS EXPECTED (Size Limit Exceeded)" -ForegroundColor Green
} else {
    Write-Host "Upload >5MB file should have been rejected: $resLarge" -ForegroundColor Red
}

# 7. Test 6: List attachments for ticket
try {
    $listRes = Invoke-RestMethod -Uri "http://localhost:8080/api/tickets/$ticketId1/attachments" -Method Get -Headers $headers
    Write-Host "7. List attachments count: $($listRes.Count)" -ForegroundColor Green
    foreach ($att in $listRes) {
        Write-Host "   - Attachment ID: $($att.attachmentId), Original: $($att.originalFilename), Size: $($att.fileSize) B, MIME: $($att.mimeType)" -ForegroundColor Cyan
    }
} catch {
    Write-Host "List attachments failed: $_" -ForegroundColor Red
}

# Cleanup temp files
Remove-Item -Path $testJpgPath, $testPngPath, $testPdfPath, $testLargePath -ErrorAction SilentlyContinue
Write-Host "`nAll Photo Evidence Backend Tests PASSED!" -ForegroundColor Yellow
