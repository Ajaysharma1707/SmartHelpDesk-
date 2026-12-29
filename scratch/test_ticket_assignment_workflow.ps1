# PowerShell Verification Script for Ticket Visibility & Assignment Workflow
$ErrorActionPreference = "Continue"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "TICKET VISIBILITY & ASSIGNMENT WORKFLOW VERIFICATION" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Login Helper
function Get-Token($username, $password) {
    $body = @{ username = $username; password = $password } | ConvertTo-Json
    try {
        $resp = Invoke-RestMethod -Uri "http://localhost:8080/api/auth/login" -Method Post -Body $body -ContentType "application/json"
        return $resp.token
    } catch {
        Write-Host "Login failed for ${username}: $_" -ForegroundColor Red
        return $null
    }
}

# 2. Logins (password: 123456789)
$empToken = Get-Token "thaha@kce.ac.in" "123456789"
if (-not $empToken) { $empToken = Get-Token "ajay" "123456789" }

$mgrToken = Get-Token "bhuvan" "123456789"
$adminToken = Get-Token "ajayoffical2007@gmail.com" "123456789"

if (-not $empToken -or -not $mgrToken -or -not $adminToken) {
    Write-Host "[FAIL] Could not obtain JWT tokens for test accounts." -ForegroundColor Red
    exit 1
}
Write-Host "[PASS] JWT Tokens acquired for Employee, IT Manager, and Administrator." -ForegroundColor Green

# 3. Employee Creates Ticket
$newTicketBody = @{
    title = "Wi-Fi Disconnected in Block B Office 204"
    description = "Laptops are unable to connect to WPA2 Enterprise access point."
    category = "Network"
    priority = "High"
    employee = "thaha"
    agent = "Unassigned"
} | ConvertTo-Json

try {
    $ticket = Invoke-RestMethod -Uri "http://localhost:8080/api/tickets" -Method Post -Headers @{ Authorization = "Bearer $empToken" } -Body $newTicketBody -ContentType "application/json"
    $ticketId = $ticket.id
    Write-Host "[PASS] Ticket created successfully: TKT-$ticketId | Agent: $($ticket.agent) | Employee: $($ticket.employee)" -ForegroundColor Green
    
    if ($ticket.agent -ne "Unassigned") {
        Write-Host "[FAIL] Ticket agent is not Unassigned upon creation!" -ForegroundColor Red
    }
} catch {
    Write-Host "[FAIL] Ticket creation failed: $_" -ForegroundColor Red
    exit 1
}

# 4. Employee Attempts Unauthorized Assignment APIs (Must return 403 Forbidden)
Write-Host "`n--- Testing Employee Permission Boundaries ---" -ForegroundColor Yellow

$assignBody = @{ assignee = "aswin"; reason = "Self test" } | ConvertTo-Json

# Assign
try {
    $res = Invoke-WebRequest -Uri "http://localhost:8080/api/tickets/$ticketId/assign" -Method Post -Headers @{ Authorization = "Bearer $empToken" } -Body $assignBody -ContentType "application/json"
    Write-Host "[FAIL] Employee call to /assign returned status $($res.StatusCode)" -ForegroundColor Red
} catch {
    $code = $_.Exception.Response.StatusCode.value__
    if ($code -eq 403) {
        Write-Host "[PASS] Employee POST /assign returned 403 Forbidden as required." -ForegroundColor Green
    } else {
        Write-Host "[FAIL] Employee POST /assign returned $code (expected 403)" -ForegroundColor Red
    }
}

# Reassign
try {
    $res = Invoke-WebRequest -Uri "http://localhost:8080/api/tickets/$ticketId/assignee" -Method Put -Headers @{ Authorization = "Bearer $empToken" } -Body $assignBody -ContentType "application/json"
    Write-Host "[FAIL] Employee call to PUT /assignee returned status $($res.StatusCode)" -ForegroundColor Red
} catch {
    $code = $_.Exception.Response.StatusCode.value__
    if ($code -eq 403) {
        Write-Host "[PASS] Employee PUT /assignee returned 403 Forbidden as required." -ForegroundColor Green
    } else {
        Write-Host "[FAIL] Employee PUT /assignee returned $code (expected 403)" -ForegroundColor Red
    }
}

# Unassign
try {
    $res = Invoke-WebRequest -Uri "http://localhost:8080/api/tickets/$ticketId/assignee" -Method Delete -Headers @{ Authorization = "Bearer $empToken" }
    Write-Host "[FAIL] Employee call to DELETE /assignee returned status $($res.StatusCode)" -ForegroundColor Red
} catch {
    $code = $_.Exception.Response.StatusCode.value__
    if ($code -eq 403) {
        Write-Host "[PASS] Employee DELETE /assignee returned 403 Forbidden as required." -ForegroundColor Green
    } else {
        Write-Host "[FAIL] Employee DELETE /assignee returned $code (expected 403)" -ForegroundColor Red
    }
}

# 5. IT Manager Ticket Visibility Check
Write-Host "`n--- Testing IT Manager Visibility & Assignment Workflow ---" -ForegroundColor Yellow

try {
    $allTickets = Invoke-RestMethod -Uri "http://localhost:8080/api/tickets" -Method Get -Headers @{ Authorization = "Bearer $mgrToken" }
    $found = $allTickets | Where-Object { $_.id -eq $ticketId }
    if ($found) {
        Write-Host "[PASS] IT Manager can view unassigned ticket TKT-$ticketId created by Employee." -ForegroundColor Green
    } else {
        Write-Host "[FAIL] IT Manager could not see ticket TKT-$ticketId!" -ForegroundColor Red
    }
} catch {
    Write-Host "[FAIL] IT Manager ticket list failed: $_" -ForegroundColor Red
}

# Get list of users to find support agent and admin user IDs
$users = Invoke-RestMethod -Uri "http://localhost:8080/api/users" -Method Get -Headers @{ Authorization = "Bearer $adminToken" }
$agentUser = $users | Where-Object { $_.role -like "*AGENT*" -or $_.role -like "*Agent*" } | Select-Object -First 1
$agentUser2 = $users | Where-Object { ($_.role -like "*AGENT*" -or $_.role -like "*Agent*" -or $_.role -like "*MANAGER*") -and $_.id -ne $agentUser.id } | Select-Object -First 1
$adminUser = $users | Where-Object { $_.role -like "*ADMIN*" } | Select-Object -First 1

function Get-RoleLabel($dbRole) {
    if ($dbRole -like "*AGENT*") { return "Support Manager" }
    if ($dbRole -like "*MANAGER*") { return "Manager" }
    return "Employee"
}

# 6. IT Manager ASSIGN Workflow
if ($agentUser) {
    $roleLabel = Get-RoleLabel $agentUser.role
    $mgrAssignPayload = @{
        assigneeId = $agentUser.id
        assigneeRole = $roleLabel
        reason = "Initial assignment to support agent"
    } | ConvertTo-Json

    try {
        $res = Invoke-RestMethod -Uri "http://localhost:8080/api/tickets/$ticketId/assign" -Method Post -Headers @{ Authorization = "Bearer $mgrToken" } -Body $mgrAssignPayload -ContentType "application/json"
        Write-Host "[PASS] IT Manager assigned ticket TKT-$ticketId to $($res.assigneeName) ($roleLabel)." -ForegroundColor Green
    } catch {
        Write-Host "[FAIL] IT Manager assign ticket failed: $_" -ForegroundColor Red
    }
}

# 7. ASSIGN on Already Assigned Ticket (Conflict Check)
try {
    $res = Invoke-WebRequest -Uri "http://localhost:8080/api/tickets/$ticketId/assign" -Method Post -Headers @{ Authorization = "Bearer $mgrToken" } -Body $mgrAssignPayload -ContentType "application/json"
    Write-Host "[FAIL] Assigning already assigned ticket did not return conflict!" -ForegroundColor Red
} catch {
    $code = $_.Exception.Response.StatusCode.value__
    if ($code -eq 409) {
        Write-Host "[PASS] Attempting to assign an already assigned ticket returned 409 Conflict." -ForegroundColor Green
    } else {
        Write-Host "[WARN] Assigning already assigned ticket returned status code $code" -ForegroundColor Yellow
    }
}

# 8. IT Manager REASSIGN Workflow
if ($agentUser2) {
    $roleLabel2 = Get-RoleLabel $agentUser2.role
    $reassignPayload = @{
        assigneeId = $agentUser2.id
        assigneeRole = $roleLabel2
        reason = "Reassigning for load balancing"
    } | ConvertTo-Json

    try {
        $res = Invoke-RestMethod -Uri "http://localhost:8080/api/tickets/$ticketId/assignee" -Method Put -Headers @{ Authorization = "Bearer $mgrToken" } -Body $reassignPayload -ContentType "application/json"
        Write-Host "[PASS] IT Manager reassigned ticket TKT-$ticketId to $($res.assigneeName) ($roleLabel2)." -ForegroundColor Green
    } catch {
        Write-Host "[FAIL] IT Manager reassign ticket failed: $_" -ForegroundColor Red
    }
}

# 9. Attempt to Assign Ticket to Administrator (Must be Rejected)
if ($adminUser) {
    $adminAssignPayload = @{
        assigneeId = $adminUser.id
        assigneeRole = "Administrator"
        reason = "Test assignment to admin"
    } | ConvertTo-Json

    try {
        $res = Invoke-WebRequest -Uri "http://localhost:8080/api/tickets/$ticketId/assignee" -Method Put -Headers @{ Authorization = "Bearer $mgrToken" } -Body $adminAssignPayload -ContentType "application/json"
        Write-Host "[FAIL] Assignment to Administrator was improperly allowed!" -ForegroundColor Red
    } catch {
        $code = $_.Exception.Response.StatusCode.value__
        if ($code -eq 400) {
            Write-Host "[PASS] Attempt to assign ticket to Administrator correctly rejected with 400 Bad Request." -ForegroundColor Green
        } else {
            Write-Host "[WARN] Assignment to Administrator returned $code" -ForegroundColor Yellow
        }
    }
}

# 10. IT Manager UNASSIGN Workflow
try {
    $unassignBody = @{ reason = "Returning ticket to queue" } | ConvertTo-Json
    $res = Invoke-RestMethod -Uri "http://localhost:8080/api/tickets/$ticketId/assignee" -Method Delete -Headers @{ Authorization = "Bearer $mgrToken" } -Body $unassignBody -ContentType "application/json"
    Write-Host "[PASS] IT Manager unassigned ticket TKT-$ticketId | Agent is now: $($res.agent)" -ForegroundColor Green
    if ($res.agent -ne "Unassigned") {
        Write-Host "[FAIL] Ticket agent was not reset to Unassigned!" -ForegroundColor Red
    }
} catch {
    Write-Host "[FAIL] IT Manager unassign ticket failed: $_" -ForegroundColor Red
}

# 11. Audit Log Verification
Write-Host "`n--- Testing Audit Logging ---" -ForegroundColor Yellow
try {
    $logs = Invoke-RestMethod -Uri "http://localhost:8080/api/audit-logs" -Method Get -Headers @{ Authorization = "Bearer $adminToken" }
    $tIdStr = "$ticketId"
    $ticketLogs = $logs | Where-Object { $_.entityId -eq $tIdStr -or $_.entityId -eq "TKT-$tIdStr" }
    Write-Host "[PASS] Audit logs retrieved. Total entries for TKT-${tIdStr}: $($ticketLogs.Count)" -ForegroundColor Green
    foreach ($log in $ticketLogs) {
        Write-Host "   - [$($log.timestamp)] Action: $($log.action) | Actor: $($log.actor) ($($log.actorRole)) | Previous: $($log.previousState) -> New: $($log.newState)" -ForegroundColor Gray
    }
} catch {
    Write-Host "[FAIL] Audit log retrieval failed: $_" -ForegroundColor Red
}

Write-Host "`n==========================================================" -ForegroundColor Cyan
Write-Host "VERIFICATION COMPLETE" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
