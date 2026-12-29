package com.example.user;

import com.example.user.model.AuditLog;
import com.example.user.model.Ticket;
import com.example.user.model.TicketAssignment;
import com.example.user.model.User;
import com.example.user.repository.AuditLogRepository;
import com.example.user.repository.TicketAssignmentRepository;
import com.example.user.repository.TicketRepository;
import com.example.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;
    private final TicketRepository ticketRepository;
    private final TicketAssignmentRepository ticketAssignmentRepository;
    private final AuditLogRepository auditLogRepository;
    private final AuditLogService auditLogService;
    private final UserActivityService userActivityService;

    public AdminController(UserRepository userRepository,
                           TicketRepository ticketRepository,
                           TicketAssignmentRepository ticketAssignmentRepository,
                           AuditLogRepository auditLogRepository,
                           AuditLogService auditLogService,
                           UserActivityService userActivityService) {
        this.userRepository = userRepository;
        this.ticketRepository = ticketRepository;
        this.ticketAssignmentRepository = ticketAssignmentRepository;
        this.auditLogRepository = auditLogRepository;
        this.auditLogService = auditLogService;
        this.userActivityService = userActivityService;
    }

    // ─── AUTH & RBAC HELPERS ─────────────────────────────────────────────────

    private String getCallerUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return (auth != null && auth.isAuthenticated()) ? (String) auth.getPrincipal() : null;
    }

    private String getCallerRole() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) return null;
        return auth.getAuthorities().stream().findFirst().map(a -> a.getAuthority()).orElse(null);
    }

    private boolean isAdmin() {
        String role = getCallerRole();
        return "ROLE_ADMINISTRATOR".equalsIgnoreCase(role);
    }

    private boolean isDataAdminRole(String role) {
        if (role == null) return false;
        String r = role.toUpperCase();
        return r.equals("ROLE_DATA_ADMINISTRATOR") ||
               r.equals("ROLE_SUPPORT_AGENT") ||
               r.equals("DATA ADMINISTRATOR") ||
               r.equals("SUPPORT AGENT");
    }

    private Long parseTicketId(String idStr) {
        if (idStr == null || idStr.isBlank()) return null;
        try {
            if (idStr.toUpperCase().startsWith("TKT-")) {
                return Long.parseLong(idStr.substring(4).trim());
            }
            return Long.parseLong(idStr.trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    // ─── 1. OVERVIEW DASHBOARD METRICS ───────────────────────────────────────
    // GET /api/admin/dashboard

    @GetMapping("/dashboard")
    public ResponseEntity<?> getAdminDashboard() {
        if (!isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "FORBIDDEN", "message", "Only Administrators can access the Admin Dashboard."));
        }

        List<User> allUsers = userRepository.findAll();
        List<User> dataAdmins = allUsers.stream()
                .filter(u -> isDataAdminRole(u.getRole()))
                .filter(u -> !"DEACTIVATED".equalsIgnoreCase(u.getStatus()) && !"REJECTED".equalsIgnoreCase(u.getStatus()))
                .toList();

        long activeAdmins = 0;
        long idleAdmins = 0;
        long offlineAdmins = 0;

        for (User da : dataAdmins) {
            String presence = userActivityService.calculatePresenceStatus(da.getLastActive());
            if ("ACTIVE".equalsIgnoreCase(presence)) activeAdmins++;
            else if ("IDLE".equalsIgnoreCase(presence)) idleAdmins++;
            else offlineAdmins++;
        }

        List<Ticket> allTickets = ticketRepository.findAll();
        long unassignedTickets = allTickets.stream()
                .filter(t -> t.getAgent() == null || t.getAgent().isBlank() || "Unassigned".equalsIgnoreCase(t.getAgent()))
                .count();
        long assignedTickets = allTickets.size() - unassignedTickets;
        long openTickets = allTickets.stream()
                .filter(t -> "Open".equalsIgnoreCase(t.getStatus()))
                .count();
        long inProgressTickets = allTickets.stream()
                .filter(t -> "In Progress".equalsIgnoreCase(t.getStatus()))
                .count();
        long resolvedTickets = allTickets.stream()
                .filter(t -> "Resolved".equalsIgnoreCase(t.getStatus()) || "Closed".equalsIgnoreCase(t.getStatus()))
                .count();

        Map<String, Object> response = new HashMap<>();
        response.put("totalDataAdministrators", dataAdmins.size());
        response.put("activeDataAdministrators", activeAdmins);
        response.put("idleDataAdministrators", idleAdmins);
        response.put("offlineDataAdministrators", offlineAdmins);
        response.put("unassignedTickets", unassignedTickets);
        response.put("assignedTickets", assignedTickets);
        response.put("openTickets", openTickets);
        response.put("inProgressTickets", inProgressTickets);
        response.put("resolvedTickets", resolvedTickets);
        response.put("totalTickets", allTickets.size());
        response.put("activeThresholdMinutes", userActivityService.getActiveThresholdMinutes());
        response.put("idleThresholdMinutes", userActivityService.getIdleThresholdMinutes());

        return ResponseEntity.ok(response);
    }

    // ─── 2. DATA ADMINISTRATORS LIST & WORKLOAD ──────────────────────────────
    // GET /api/admin/data-administrators

    @GetMapping("/data-administrators")
    public ResponseEntity<?> getDataAdministrators() {
        if (!isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "FORBIDDEN", "message", "Only Administrators can view Data Administrator monitoring data."));
        }

        List<User> allUsers = userRepository.findAll();
        List<Ticket> allTickets = ticketRepository.findAll();

        List<Map<String, Object>> result = new ArrayList<>();

        for (User u : allUsers) {
            if (!isDataAdminRole(u.getRole())) continue;

            String name = (u.getName() != null && !u.getName().isBlank()) ? u.getName() : u.getUsername();
            String username = u.getUsername();
            String email = u.getEmail();

            // Match tickets assigned to this agent (by name, username, or email)
            List<Ticket> agentTickets = allTickets.stream().filter(t -> {
                if (t.getAgent() == null || "Unassigned".equalsIgnoreCase(t.getAgent())) return false;
                return t.getAgent().equalsIgnoreCase(name) ||
                       t.getAgent().equalsIgnoreCase(username) ||
                       (email != null && t.getAgent().equalsIgnoreCase(email));
            }).toList();

            long assignedCount = agentTickets.size();
            long openCount = agentTickets.stream().filter(t -> "Open".equalsIgnoreCase(t.getStatus())).count();
            long inProgressCount = agentTickets.stream().filter(t -> "In Progress".equalsIgnoreCase(t.getStatus())).count();
            long resolvedCount = agentTickets.stream().filter(t -> "Resolved".equalsIgnoreCase(t.getStatus()) || "Closed".equalsIgnoreCase(t.getStatus())).count();

            String presenceStatus = userActivityService.calculatePresenceStatus(u.getLastActive());

            Map<String, Object> adminMap = new HashMap<>();
            adminMap.put("id", u.getId());
            adminMap.put("username", u.getUsername());
            adminMap.put("name", name);
            adminMap.put("email", u.getEmail());
            adminMap.put("role", "Data Administrator");
            adminMap.put("originalRole", u.getRole());
            adminMap.put("status", u.getStatus() != null ? u.getStatus() : "APPROVED");
            adminMap.put("department", u.getDepartment() != null ? u.getDepartment() : "IT Support");
            adminMap.put("presenceStatus", presenceStatus); // ACTIVE, IDLE, OFFLINE
            adminMap.put("lastActive", u.getLastActive() != null ? u.getLastActive().toString() : null);
            adminMap.put("lastActivityType", u.getLastActivityType());
            adminMap.put("lastActivityDetails", u.getLastActivityDetails());
            adminMap.put("assignedTickets", assignedCount);
            adminMap.put("openTickets", openCount);
            adminMap.put("inProgressTickets", inProgressCount);
            adminMap.put("resolvedTickets", resolvedCount);
            adminMap.put("activeWorkload", openCount + inProgressCount);

            result.add(adminMap);
        }

        // Sort by active presence, then by workload descending
        result.sort((a, b) -> {
            String pA = (String) a.get("presenceStatus");
            String pB = (String) b.get("presenceStatus");
            if (!pA.equals(pB)) {
                if ("ACTIVE".equals(pA)) return -1;
                if ("ACTIVE".equals(pB)) return 1;
                if ("IDLE".equals(pA)) return -1;
                if ("IDLE".equals(pB)) return 1;
            }
            Long wA = (Long) a.get("activeWorkload");
            Long wB = (Long) b.get("activeWorkload");
            return wB.compareTo(wA);
        });

        return ResponseEntity.ok(result);
    }

    // ─── 3. SINGLE DATA ADMINISTRATOR WORKLOAD DETAILS ───────────────────────
    // GET /api/admin/data-administrators/{id}

    @GetMapping("/data-administrators/{id}")
    public ResponseEntity<?> getDataAdministratorById(@PathVariable("id") Long id) {
        if (!isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "FORBIDDEN", "message", "Access denied."));
        }

        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "NOT_FOUND", "message", "User not found"));
        }

        User u = userOpt.get();
        if (!isDataAdminRole(u.getRole())) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "BAD_REQUEST", "message", "User is not a Data Administrator"));
        }

        String name = (u.getName() != null && !u.getName().isBlank()) ? u.getName() : u.getUsername();
        List<Ticket> allTickets = ticketRepository.findAll();
        List<Ticket> assignedTickets = allTickets.stream().filter(t -> {
            if (t.getAgent() == null || "Unassigned".equalsIgnoreCase(t.getAgent())) return false;
            return t.getAgent().equalsIgnoreCase(name) ||
                   t.getAgent().equalsIgnoreCase(u.getUsername()) ||
                   (u.getEmail() != null && t.getAgent().equalsIgnoreCase(u.getEmail()));
        }).toList();

        Map<String, Object> resp = new HashMap<>();
        resp.put("id", u.getId());
        resp.put("username", u.getUsername());
        resp.put("name", name);
        resp.put("email", u.getEmail());
        resp.put("role", "Data Administrator");
        resp.put("status", u.getStatus());
        resp.put("presenceStatus", userActivityService.calculatePresenceStatus(u.getLastActive()));
        resp.put("lastActive", u.getLastActive() != null ? u.getLastActive().toString() : null);
        resp.put("lastActivityType", u.getLastActivityType());
        resp.put("tickets", assignedTickets);

        return ResponseEntity.ok(resp);
    }

    // GET /api/admin/data-administrators/{id}/workload
    @GetMapping("/data-administrators/{id}/workload")
    public ResponseEntity<?> getDataAdministratorWorkload(@PathVariable("id") Long id) {
        return getDataAdministratorById(id);
    }

    // ─── 4. UNASSIGNED TICKETS QUEUE ─────────────────────────────────────────
    // GET /api/admin/tickets/unassigned

    @GetMapping("/tickets/unassigned")
    public ResponseEntity<?> getUnassignedTickets() {
        if (!isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "FORBIDDEN", "message", "Only Administrators can access this queue."));
        }

        List<Ticket> unassigned = ticketRepository.findAll().stream()
                .filter(t -> t.getAgent() == null || t.getAgent().isBlank() || "Unassigned".equalsIgnoreCase(t.getAgent()))
                .sorted(Comparator.comparing(Ticket::getCreatedAt).reversed())
                .toList();

        return ResponseEntity.ok(unassigned);
    }

    // ─── 5. ACTIVITY STREAM ──────────────────────────────────────────────────
    // GET /api/admin/activity

    @GetMapping("/activity")
    public ResponseEntity<?> getAdminActivity() {
        if (!isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "FORBIDDEN", "message", "Only Administrators can view activity monitoring."));
        }

        List<AuditLog> recentLogs = auditLogRepository.findAllByOrderByTimestampDesc().stream()
                .limit(50)
                .toList();

        return ResponseEntity.ok(recentLogs);
    }

    // ─── 6. ASSIGN TICKET ────────────────────────────────────────────────────
    // POST /api/admin/tickets/{ticketId}/assign

    @PostMapping("/tickets/{ticketId}/assign")
    public ResponseEntity<?> assignTicketByAdmin(
            @PathVariable("ticketId") String ticketIdStr,
            @RequestBody Map<String, Object> payload) {

        String callerUsername = getCallerUsername();
        String callerRole = getCallerRole();

        if (!isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "FORBIDDEN", "message", "Only Administrators can assign tickets."));
        }

        Long ticketId = parseTicketId(ticketIdStr);
        if (ticketId == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "BAD_REQUEST", "message", "Invalid ticket ID"));
        }

        Optional<Ticket> ticketOpt = ticketRepository.findById(ticketId);
        if (ticketOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "NOT_FOUND", "message", "Ticket not found"));
        }

        Ticket ticket = ticketOpt.get();
        String reason = payload != null ? String.valueOf(payload.getOrDefault("reason", "")) : "";

        // Resolve Target Data Administrator
        User assigneeUser = resolveAssignee(payload);
        if (assigneeUser == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "BAD_REQUEST", "message", "Valid Data Administrator (assigneeId or assignee username) is required."));
        }

        // Validate: active status
        if (assigneeUser.getStatus() == null ||
            (!assigneeUser.getStatus().equalsIgnoreCase("APPROVED") && !assigneeUser.getStatus().equalsIgnoreCase("ACTIVE"))) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "BAD_REQUEST", "message", "Cannot assign ticket to an inactive or deactivated user."));
        }

        // Validate: must have Data Administrator role
        if (!isDataAdminRole(assigneeUser.getRole())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "BAD_REQUEST", "message", "Tickets can only be assigned to users with the Data Administrator role."));
        }

        // Admin cannot assign to themselves
        if (callerUsername != null && callerUsername.equalsIgnoreCase(assigneeUser.getUsername())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "BAD_REQUEST", "message", "Administrators cannot assign tickets to themselves."));
        }

        String oldAgent = ticket.getAgent();
        String newAgentName = (assigneeUser.getName() != null && !assigneeUser.getName().isBlank())
                ? assigneeUser.getName()
                : assigneeUser.getUsername();

        ticket.setAgent(newAgentName);
        ticket.setAssignedAt(LocalDateTime.now());
        ticket.setUpdatedAt(LocalDateTime.now());
        ticketRepository.save(ticket);

        // Record in ticket_assignments table
        TicketAssignment assignment = new TicketAssignment(
                ticketId,
                assigneeUser.getId(),
                newAgentName,
                callerUsername != null ? callerUsername : "Admin",
                oldAgent,
                reason
        );
        ticketAssignmentRepository.save(assignment);

        // Record in audit logs
        auditLogService.log(callerUsername, callerRole, "TICKET_ASSIGN",
                "Ticket", String.valueOf(ticketId), oldAgent, newAgentName, reason);

        // Update activity presence
        userActivityService.recordActivity(callerUsername, "TICKET_ASSIGN", "Assigned TKT-" + ticketId + " to " + newAgentName);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Ticket successfully assigned to " + newAgentName);
        response.put("ticketId", "TKT-" + ticketId);
        response.put("assigneeName", newAgentName);
        response.put("assigneeId", assigneeUser.getId());
        response.put("ticket", ticket);

        return ResponseEntity.ok(response);
    }

    // ─── 7. REASSIGN TICKET ───────────────────────────────────────────────────
    // PUT /api/admin/tickets/{ticketId}/assignee

    @PutMapping("/tickets/{ticketId}/assignee")
    public ResponseEntity<?> reassignTicketByAdmin(
            @PathVariable("ticketId") String ticketIdStr,
            @RequestBody Map<String, Object> payload) {

        String callerUsername = getCallerUsername();
        String callerRole = getCallerRole();

        if (!isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "FORBIDDEN", "message", "Only Administrators can reassign tickets."));
        }

        Long ticketId = parseTicketId(ticketIdStr);
        if (ticketId == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "BAD_REQUEST", "message", "Invalid ticket ID"));
        }

        Optional<Ticket> ticketOpt = ticketRepository.findById(ticketId);
        if (ticketOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "NOT_FOUND", "message", "Ticket not found"));
        }

        Ticket ticket = ticketOpt.get();
        String reason = payload != null ? String.valueOf(payload.getOrDefault("reason", "")) : "";

        User assigneeUser = resolveAssignee(payload);
        if (assigneeUser == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "BAD_REQUEST", "message", "Valid Data Administrator is required."));
        }

        if (assigneeUser.getStatus() == null ||
            (!assigneeUser.getStatus().equalsIgnoreCase("APPROVED") && !assigneeUser.getStatus().equalsIgnoreCase("ACTIVE"))) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "BAD_REQUEST", "message", "Cannot reassign ticket to an inactive or deactivated user."));
        }

        if (!isDataAdminRole(assigneeUser.getRole())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "BAD_REQUEST", "message", "Tickets can only be reassigned to users with the Data Administrator role."));
        }

        String oldAgent = ticket.getAgent();
        String newAgentName = (assigneeUser.getName() != null && !assigneeUser.getName().isBlank())
                ? assigneeUser.getName()
                : assigneeUser.getUsername();

        ticket.setAgent(newAgentName);
        ticket.setAssignedAt(LocalDateTime.now());
        ticket.setUpdatedAt(LocalDateTime.now());
        ticketRepository.save(ticket);

        TicketAssignment assignment = new TicketAssignment(
                ticketId,
                assigneeUser.getId(),
                newAgentName,
                callerUsername != null ? callerUsername : "Admin",
                oldAgent,
                reason
        );
        ticketAssignmentRepository.save(assignment);

        auditLogService.log(callerUsername, callerRole, "TICKET_REASSIGN",
                "Ticket", String.valueOf(ticketId), oldAgent, newAgentName, reason);

        userActivityService.recordActivity(callerUsername, "TICKET_REASSIGN", "Reassigned TKT-" + ticketId + " to " + newAgentName);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Ticket successfully reassigned to " + newAgentName);
        response.put("ticketId", "TKT-" + ticketId);
        response.put("assigneeName", newAgentName);
        response.put("assigneeId", assigneeUser.getId());
        response.put("ticket", ticket);

        return ResponseEntity.ok(response);
    }

    // ─── 8. UNASSIGN TICKET ───────────────────────────────────────────────────
    // DELETE /api/admin/tickets/{ticketId}/assignee

    @DeleteMapping("/tickets/{ticketId}/assignee")
    public ResponseEntity<?> unassignTicketByAdmin(
            @PathVariable("ticketId") String ticketIdStr,
            @RequestBody(required = false) Map<String, String> payload) {

        String callerUsername = getCallerUsername();
        String callerRole = getCallerRole();

        if (!isAdmin()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "FORBIDDEN", "message", "Only Administrators can unassign tickets."));
        }

        Long ticketId = parseTicketId(ticketIdStr);
        if (ticketId == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "BAD_REQUEST", "message", "Invalid ticket ID"));
        }

        Optional<Ticket> ticketOpt = ticketRepository.findById(ticketId);
        if (ticketOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "NOT_FOUND", "message", "Ticket not found"));
        }

        Ticket ticket = ticketOpt.get();
        String oldAgent = ticket.getAgent();
        String reason = (payload != null) ? payload.getOrDefault("reason", "") : "";

        ticket.setAgent("Unassigned");
        ticket.setUpdatedAt(LocalDateTime.now());
        ticketRepository.save(ticket);

        TicketAssignment assignment = new TicketAssignment(
                ticketId,
                null,
                "Unassigned",
                callerUsername != null ? callerUsername : "Admin",
                oldAgent,
                reason
        );
        assignment.setUnassignedAt(LocalDateTime.now());
        ticketAssignmentRepository.save(assignment);

        auditLogService.log(callerUsername, callerRole, "TICKET_UNASSIGN",
                "Ticket", String.valueOf(ticketId), oldAgent, "Unassigned", reason);

        userActivityService.recordActivity(callerUsername, "TICKET_UNASSIGN", "Unassigned TKT-" + ticketId);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Ticket successfully unassigned",
                "ticketId", "TKT-" + ticketId,
                "ticket", ticket
        ));
    }

    // ─── HELPER: RESOLVE ASSIGNEE USER ───────────────────────────────────────

    private User resolveAssignee(Map<String, Object> payload) {
        if (payload == null) return null;

        if (payload.containsKey("assigneeId")) {
            try {
                Object rawId = payload.get("assigneeId");
                Long userId = (rawId instanceof Number)
                        ? ((Number) rawId).longValue()
                        : Long.parseLong(String.valueOf(rawId));
                Optional<User> uOpt = userRepository.findById(userId);
                if (uOpt.isPresent()) return uOpt.get();
            } catch (Exception ignored) {}
        }

        if (payload.containsKey("assignee")) {
            String assignee = String.valueOf(payload.get("assignee")).trim();
            if (!assignee.isBlank() && !"null".equalsIgnoreCase(assignee)) {
                Optional<User> uOpt = userRepository.findByUsername(assignee);
                if (uOpt.isPresent()) return uOpt.get();
                uOpt = userRepository.findByEmail(assignee);
                if (uOpt.isPresent()) return uOpt.get();
                // Match by full name
                List<User> all = userRepository.findAll();
                for (User u : all) {
                    if (assignee.equalsIgnoreCase(u.getName())) return u;
                }
            }
        }

        return null;
    }
}
