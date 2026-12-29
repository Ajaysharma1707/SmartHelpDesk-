$login = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method Post -ContentType "application/json" -Body '{"username":"ajayoffical2007","password":"123456789"}'
$token = $login.token
$users = Invoke-RestMethod -Uri "http://localhost:8080/api/users" -Headers @{ Authorization = "Bearer $token" }
foreach ($u in $users) {
    Write-Host "User ID: $($u.id) | Name: $($u.username) | Email: $($u.email) | Role: $($u.role)"
}
