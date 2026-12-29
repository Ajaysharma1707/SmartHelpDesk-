package com.example.user;

import com.example.user.model.Ticket;
import com.example.user.model.TicketAssignment;
import com.example.user.model.TicketAttachment;
import com.example.user.model.UserPermission;
import com.example.user.repository.TicketAssignmentRepository;
import com.example.user.repository.TicketAttachmentRepository;
import com.example.user.repository.TicketRepository;
import com.example.user.repository.UserPermissionRepository;
import com.example.user.repository.UserRepository;
import com.example.user.security.JwtUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.Set;
import java.util.UUID;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/tickets")
public class TicketController {

    private final TicketRepository ticketRepository;
    private final UserPermissionRepository userPermissionRepository;
    private final UserRepository userRepository;
    private final AuditLogService auditLogService;
    private final JwtUtils jwtUtils;
    private final TicketAttachmentRepository attachmentRepository;
    private final TicketAssignmentRepository ticketAssignmentRepository;
    private final UserActivityService userActivityService;

    /** Resolved base directory for storing uploaded files. */
    private final Path uploadBaseDir;

    /** Maximum photos allowed per ticket (configurable). */
    private static final int MAX_PHOTOS_PER_TICKET = 5;

    /** Maximum file size in bytes (5 MB). */
    private static final long MAX_FILE_SIZE = 5L * 1024 * 1024;

    /** Allowed MIME types. */
    private static final Set<String> ALLOWED_MIME = Set.of("image/jpeg", "image/png");

    public TicketController(TicketRepository ticketRepository,
                            UserPermissionRepository userPermissionRepository,
                            UserRepository userRepository,
                            AuditLogService auditLogService,
                            JwtUtils jwtUtils,
                            TicketAttachmentRepository attachmentRepository,
                            TicketAssignmentRepository ticketAssignmentRepository,
                            UserActivityService userActivityService,
                            @Value("${app.upload.dir:uploads/ticket-attachments}") String uploadDir) {
        this.ticketRepository = ticketRepository;
        this.userPermissionRepository = userPermissionRepository;
        this.userRepository = userRepository;
        this.auditLogService = auditLogService;
        this.jwtUtils = jwtUtils;
        this.attachmentRepository = attachmentRepository;
        this.ticketAssignmentRepository = ticketAssignmentRepository;
        this.userActivityService = userActivityService;
        this.uploadBaseDir = Paths.get(uploadDir).toAbsolutePath();
        // Ensure upload directory exists at startup
        try {
            Files.createDirectories(this.uploadBaseDir);
        } catch (IOException e) {
            throw new RuntimeException("Cannot create upload directory: " + this.uploadBaseDir, e);
        }
    }

    // ─── Helper: extract authenticated username + role ────────────────────────
    private String getAuthUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return (auth != null && auth.isAuthenticated()) ? (String) auth.getPrincipal() : null;
    }

    private String getAuthRole() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) return null;
        return auth.getAuthorities().stream()
                .findFirst().map(a -> a.getAuthority()).orElse(null);
    }

    private boolean isAdmin(String role) {
        return "ROLE_ADMINISTRATOR".equalsIgnoreCase(role);
    }

    private boolean isAgent(String role) {
        return "ROLE_SUPPORT_AGENT".equalsIgnoreCase(role);
    }

    /** Returns the DB id of the caller by username, or null if not found. */
    private Long getCallerUserId(String username) {
        if (username == null) return null;
        return userRepository.findByUsername(username)
                .map(u -> u.getId())
                .orElse(null);
    }

    /** Checks whether the caller has a specific named permission OR is an admin/manager. */
    private boolean hasPermissionOrAdmin(String username, String role, String permissionName) {
        if (isAdmin(role) || "ROLE_IT_MANAGER".equalsIgnoreCase(role)) return true;
        Long userId = getCallerUserId(username);
        if (userId == null) return false;
        return userPermissionRepository.existsByUserIdAndPermissionName(userId, permissionName);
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

    // ─── GET endpoints ────────────────────────────────────────────────────────

    @GetMapping
    public List<Ticket> getAllTickets(
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "priority", required = false) String priority,
            @RequestParam(value = "search", required = false) String search) {
        List<Ticket> all = ticketRepository.findAll();
        return all.stream().filter(t -> {
            boolean matchStatus = (status == null || status.isBlank() || status.equalsIgnoreCase("All") ||
                    (t.getStatus() != null && t.getStatus().equalsIgnoreCase(status)));
            boolean matchPriority = (priority == null || priority.isBlank() || priority.equalsIgnoreCase("All") ||
                    (t.getPriority() != null && t.getPriority().equalsIgnoreCase(priority)));
            boolean matchSearch = (search == null || search.isBlank() ||
                    (t.getTitle() != null && t.getTitle().toLowerCase().contains(search.toLowerCase())) ||
                    (t.getDescription() != null && t.getDescription().toLowerCase().contains(search.toLowerCase())) ||
                    (t.getId() != null && String.valueOf(t.getId()).contains(search)) ||
                    (t.getId() != null && ("TKT-" + t.getId()).toLowerCase().contains(search.toLowerCase())));
            return matchStatus && matchPriority && matchSearch;
        }).toList();
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getTicketStats() {
        List<Ticket> all = ticketRepository.findAll();
        long open = all.stream().filter(t -> "Open".equalsIgnoreCase(t.getStatus())).count();
        long inProgress = all.stream().filter(t -> "In Progress".equalsIgnoreCase(t.getStatus())).count();
        long resolved = all.stream().filter(t -> "Resolved".equalsIgnoreCase(t.getStatus())).count();
        long closed = all.stream().filter(t -> "Closed".equalsIgnoreCase(t.getStatus())).count();
        long unassigned = all.stream()
                .filter(t -> t.getAgent() == null || t.getAgent().isBlank() || "Unassigned".equalsIgnoreCase(t.getAgent()))
                .count();
        long critical = all.stream().filter(t -> "Critical".equalsIgnoreCase(t.getPriority())).count();
        long high = all.stream().filter(t -> "High".equalsIgnoreCase(t.getPriority())).count();
        long medium = all.stream().filter(t -> "Medium".equalsIgnoreCase(t.getPriority())).count();
        long low = all.stream().filter(t -> "Low".equalsIgnoreCase(t.getPriority())).count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("total", all.size());
        stats.put("open", open);
        stats.put("inProgress", inProgress);
        stats.put("resolved", resolved);
        stats.put("closed", closed);
        stats.put("unassigned", unassigned);
        stats.put("critical", critical);
        stats.put("high", high);
        stats.put("medium", medium);
        stats.put("low", low);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Ticket> getTicketById(@PathVariable("id") String idStr) {
        Long id = parseTicketId(idStr);
        if (id == null) return ResponseEntity.badRequest().build();
        return ticketRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/user/{employee}")
    public List<Ticket> getTicketsByUser(@PathVariable("employee") String employee) {
        return ticketRepository.findByEmployee(employee);
    }

    // ─── CREATE ───────────────────────────────────────────────────────────────

    @PostMapping
    public ResponseEntity<Ticket> createTicket(@RequestBody Ticket ticket) {
        if (ticket.getStatus() == null || ticket.getStatus().isBlank()) ticket.setStatus("Open");
        if (ticket.getPriority() == null || ticket.getPriority().isBlank()) ticket.setPriority("Medium");
        if (ticket.getAgent() == null || ticket.getAgent().isBlank()) ticket.setAgent("Unassigned");
        ticket.setCreatedAt(LocalDateTime.now());
        Ticket saved = ticketRepository.save(ticket);
        userActivityService.recordActivity(ticket.getEmployee(), "TICKET_CREATE", "Created ticket #" + saved.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // ─── FULL UPDATE ──────────────────────────────────────────────────────────

    @PutMapping("/{id}")
    public ResponseEntity<?> updateTicket(@PathVariable("id") String idStr, @RequestBody Ticket updatedTicket) {
        Long id = parseTicketId(idStr);
        if (id == null) return ResponseEntity.badRequest().build();
        return ticketRepository.findById(id)
                .map(ticket -> {
                    if (updatedTicket.getAgent() != null && !updatedTicket.getAgent().equals(ticket.getAgent())) {
                        String callerRole = getAuthRole();
                        String callerUsername = getAuthUsername();
                        if (isAgent(callerRole) || "ROLE_SUPPORT_AGENT".equalsIgnoreCase(callerRole) || "Support Agent".equalsIgnoreCase(callerRole) || "ROLE_EMPLOYEE".equalsIgnoreCase(callerRole)) {
                            auditLogService.log(callerUsername != null ? callerUsername : "system", callerRole, "UNAUTHORIZED_ASSIGN_ATTEMPT",
                                    "Ticket", String.valueOf(id), ticket.getAgent(), updatedTicket.getAgent(), "Support Agent denied assignment access via updateTicket");
                            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                                    .body((Object) "Assignment permission denied. Support Agents cannot assign or unassign tickets.");
                        }
                        ticket.setAgent(updatedTicket.getAgent());
                    }
                    if (updatedTicket.getTitle() != null) ticket.setTitle(updatedTicket.getTitle());
                    if (updatedTicket.getDescription() != null) ticket.setDescription(updatedTicket.getDescription());
                    if (updatedTicket.getStatus() != null) {
                        ticket.setStatus(updatedTicket.getStatus());
                        if ("Resolved".equalsIgnoreCase(updatedTicket.getStatus()) || "Closed".equalsIgnoreCase(updatedTicket.getStatus())) {
                            ticket.setResolvedAt(LocalDateTime.now());
                        }
                    }
                    if (updatedTicket.getPriority() != null) ticket.setPriority(updatedTicket.getPriority());
                    if (updatedTicket.getCategory() != null) ticket.setCategory(updatedTicket.getCategory());
                    if (updatedTicket.getSubcategory() != null) ticket.setSubcategory(updatedTicket.getSubcategory());
                    if (updatedTicket.getSolutions() != null) ticket.setSolutions(updatedTicket.getSolutions());
                    if (updatedTicket.getAiConfidence() != null) ticket.setAiConfidence(updatedTicket.getAiConfidence());
                    if (updatedTicket.getSlaDeadline() != null) ticket.setSlaDeadline(updatedTicket.getSlaDeadline());
                    if (updatedTicket.getSummary() != null) ticket.setSummary(updatedTicket.getSummary());
                    if (updatedTicket.getSymptoms() != null) ticket.setSymptoms(updatedTicket.getSymptoms());
                    if (updatedTicket.getActionsTried() != null) ticket.setActionsTried(updatedTicket.getActionsTried());
                    if (updatedTicket.getImpact() != null) ticket.setImpact(updatedTicket.getImpact());
                    ticket.setUpdatedAt(LocalDateTime.now());
                    Ticket saved = ticketRepository.save(ticket);
                    userActivityService.recordActivity(getAuthUsername(), "TICKET_UPDATE", "Updated ticket #" + id);
                    return ResponseEntity.ok((Object) saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ─── TICKET PATCH ─────────────────────────────────────────────────────────

    @PatchMapping("/{id}")
    public ResponseEntity<?> patchTicket(@PathVariable("id") String idStr, @RequestBody Map<String, Object> updates) {
        Long id = parseTicketId(idStr);
        if (id == null) return ResponseEntity.badRequest().body("Invalid ticket ID");
        String callerUsername = getAuthUsername();
        String callerRole = getAuthRole();

        return ticketRepository.findById(id)
                .map(ticket -> {
                    if ("ROLE_EMPLOYEE".equalsIgnoreCase(callerRole) && ticket.getEmployee() != null && !ticket.getEmployee().equalsIgnoreCase(callerUsername)) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN).body((Object) "You don't have permission to update this ticket.");
                    }
                    if (updates.containsKey("summary")) ticket.setSummary((String) updates.get("summary"));
                    if (updates.containsKey("symptoms")) ticket.setSymptoms((String) updates.get("symptoms"));
                    if (updates.containsKey("actionsTried")) ticket.setActionsTried((String) updates.get("actionsTried"));
                    if (updates.containsKey("impact")) ticket.setImpact((String) updates.get("impact"));
                    if (updates.containsKey("status")) {
                        String newStatus = (String) updates.get("status");
                        ticket.setStatus(newStatus);
                        if ("Resolved".equalsIgnoreCase(newStatus) || "Closed".equalsIgnoreCase(newStatus)) {
                            ticket.setResolvedAt(LocalDateTime.now());
                        }
                    }
                    if (updates.containsKey("priority")) ticket.setPriority((String) updates.get("priority"));
                    if (updates.containsKey("category")) ticket.setCategory((String) updates.get("category"));
                    ticket.setUpdatedAt(LocalDateTime.now());
                    Ticket saved = ticketRepository.save(ticket);
                    userActivityService.recordActivity(callerUsername, "TICKET_UPDATE", "Updated ticket #" + id);
                    return ResponseEntity.ok((Object) saved);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ─── STATUS UPDATE ────────────────────────────────────────────────────────

    @PutMapping("/{id}/status")
    public ResponseEntity<Ticket> updateStatus(@PathVariable("id") String idStr, @RequestBody Map<String, String> payload) {
        Long id = parseTicketId(idStr);
        if (id == null) return ResponseEntity.badRequest().build();
        String newStatus = payload != null ? payload.get("status") : null;
        return ticketRepository.findById(id)
                .map(ticket -> {
                    if (newStatus != null && !newStatus.isBlank()) {
                        ticket.setStatus(newStatus);
                        if ("Resolved".equalsIgnoreCase(newStatus) || "Closed".equalsIgnoreCase(newStatus)) {
                            ticket.setResolvedAt(LocalDateTime.now());
                        }
                        userActivityService.recordActivity(getAuthUsername(), "TICKET_STATUS_UPDATE", "Updated ticket #" + id + " to " + newStatus);
                    }
                    ticket.setUpdatedAt(LocalDateTime.now());
                    return ResponseEntity.ok(ticketRepository.save(ticket));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ─── ASSIGN TICKET ────────────────────────────────────────────────────────
    // POST /api/tickets/{id}/assign
    // Admin workflow: { "assigneeId": 5, "assigneeRole": "SUPPORT_MANAGER", "reason": "..." }
    // Legacy workflow: { "assignee": "username", "reason": "..." }
    // Requires: TICKET_ASSIGN permission OR ADMIN role

    @PostMapping("/{id}/assign")
    public ResponseEntity<?> assignTicket(@PathVariable("id") String idStr,
                                          @RequestBody Map<String, Object> payload) {
        String callerUsername = getAuthUsername();
        String callerRole = getAuthRole();

        if (callerUsername == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Authentication required");
        }

        // Support Agent role — strictly forbidden
        if (isAgent(callerRole)) {
            auditLogService.log(callerUsername, callerRole, "UNAUTHORIZED_ASSIGN_ATTEMPT",
                    "Ticket", idStr, null, null, "Support Agent denied assignment access");
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Assignment permission denied. Support Agents cannot assign or unassign tickets.");
        }

        // Employee role — never allowed
        if ("ROLE_EMPLOYEE".equalsIgnoreCase(callerRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Employees cannot assign tickets");
        }

        if (!hasPermissionOrAdmin(callerUsername, callerRole, "TICKET_ASSIGN")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("You do not have TICKET_ASSIGN permission");
        }

        Long id = parseTicketId(idStr);
        if (id == null) return ResponseEntity.badRequest().body("Invalid ticket ID");

        String reason = payload != null ? String.valueOf(payload.getOrDefault("reason", "")) : "";

        // ── ASSIGNMENT WORKFLOW: assigneeId + assigneeRole ──────────────────────
        if ((isAdmin(callerRole) || "ROLE_IT_MANAGER".equalsIgnoreCase(callerRole)) && payload != null && payload.containsKey("assigneeId")) {
            return handleAdminAssign(id, idStr, callerUsername, callerRole, payload, reason, false);
        }

        // ── LEGACY WORKFLOW: assignee username string ──────────────────────
        String assignee = payload != null ? String.valueOf(payload.getOrDefault("assignee", "")) : "";
        if (assignee.isBlank() || "null".equals(assignee)) {
            return ResponseEntity.badRequest().body("Assignee is required");
        }

        return ticketRepository.findById(id)
                .map(ticket -> {
                    if (!"Unassigned".equalsIgnoreCase(ticket.getAgent()) && ticket.getAgent() != null && !ticket.getAgent().isBlank()) {
                        return ResponseEntity.status(HttpStatus.CONFLICT)
                                .body((Object) "Ticket already assigned. Use reassign endpoint.");
                    }
                    String oldAgent = ticket.getAgent();
                    ticket.setAgent(assignee);
                    ticket.setAssignedAt(LocalDateTime.now());
                    ticket.setUpdatedAt(LocalDateTime.now());
                    ticketRepository.save(ticket);
                    ticketAssignmentRepository.save(new TicketAssignment(
                            id, null, assignee, callerUsername != null ? callerUsername : "Admin", oldAgent, reason
                    ));
                    auditLogService.log(callerUsername, callerRole, "TICKET_ASSIGN",
                            "Ticket", String.valueOf(id), oldAgent, assignee, reason);
                    userActivityService.recordActivity(callerUsername, "TICKET_ASSIGN", "Assigned TKT-" + id + " to " + assignee);
                    return ResponseEntity.ok((Object) ticket);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ─── REASSIGN TICKET ─────────────────────────────────────────────────────
    // PUT /api/tickets/{id}/assignee
    // Admin workflow: { "assigneeId": 5, "assigneeRole": "SUPPORT_MANAGER", "reason": "..." }
    // Legacy workflow: { "assignee": "username", "reason": "..." }
    // Requires: TICKET_REASSIGN permission OR ADMIN role

    @PutMapping("/{id}/assignee")
    public ResponseEntity<?> reassignTicket(@PathVariable("id") String idStr,
                                            @RequestBody Map<String, Object> payload) {
        String callerUsername = getAuthUsername();
        String callerRole = getAuthRole();

        if (callerUsername == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Authentication required");
        }

        // Support Agent role — strictly forbidden
        if (isAgent(callerRole)) {
            auditLogService.log(callerUsername, callerRole, "UNAUTHORIZED_REASSIGN_ATTEMPT",
                    "Ticket", idStr, null, null, "Support Agent denied reassignment access");
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Assignment permission denied. Support Agents cannot assign or unassign tickets.");
        }

        if ("ROLE_EMPLOYEE".equalsIgnoreCase(callerRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Employees cannot reassign tickets");
        }

        if (!hasPermissionOrAdmin(callerUsername, callerRole, "TICKET_REASSIGN")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("You do not have TICKET_REASSIGN permission");
        }

        Long id = parseTicketId(idStr);
        if (id == null) return ResponseEntity.badRequest().body("Invalid ticket ID");

        String reason = payload != null ? String.valueOf(payload.getOrDefault("reason", "")) : "";

        // ── ASSIGNMENT WORKFLOW: assigneeId + assigneeRole ──────────────────────
        if ((isAdmin(callerRole) || "ROLE_IT_MANAGER".equalsIgnoreCase(callerRole)) && payload != null && payload.containsKey("assigneeId")) {
            return handleAdminAssign(id, idStr, callerUsername, callerRole, payload, reason, true);
        }

        // ── LEGACY WORKFLOW: assignee username string ──────────────────────
        String assignee = payload != null ? String.valueOf(payload.getOrDefault("assignee", "")) : "";
        if (assignee.isBlank() || "null".equals(assignee)) {
            return ResponseEntity.badRequest().body("Assignee is required");
        }

        return ticketRepository.findById(id)
                .map(ticket -> {
                    String oldAgent = ticket.getAgent();
                    ticket.setAgent(assignee);
                    ticket.setAssignedAt(LocalDateTime.now());
                    ticket.setUpdatedAt(LocalDateTime.now());
                    ticketRepository.save(ticket);
                    ticketAssignmentRepository.save(new TicketAssignment(
                            id, null, assignee, callerUsername != null ? callerUsername : "Admin", oldAgent, reason
                    ));
                    auditLogService.log(callerUsername, callerRole, "TICKET_REASSIGN",
                            "Ticket", String.valueOf(id), oldAgent, assignee, reason);
                    userActivityService.recordActivity(callerUsername, "TICKET_REASSIGN", "Reassigned TKT-" + id + " to " + assignee);
                    return ResponseEntity.ok((Object) ticket);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * Shared admin-assignment logic for both assign and reassign flows.
     * Validates: assigneeId exists, is active, has the claimed role, is not the caller,
     *            and the role is one of the allowed assignable roles.
     */
    private ResponseEntity<?> handleAdminAssign(Long ticketId, String ticketIdStr,
                                                 String callerUsername, String callerRole,
                                                 Map<String, Object> payload, String reason,
                                                 boolean isReassign) {
        // Parse assigneeId
        Object rawId = payload.get("assigneeId");
        Long assigneeId;
        try {
            assigneeId = rawId instanceof Number ? ((Number) rawId).longValue() : Long.parseLong(String.valueOf(rawId));
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().body("Invalid assigneeId: must be a numeric user ID");
        }

        // Parse assigneeRole
        String assigneeRole = payload.containsKey("assigneeRole") ? String.valueOf(payload.get("assigneeRole")) : null;
        if (assigneeRole == null || assigneeRole.isBlank() || "null".equals(assigneeRole)) {
            return ResponseEntity.badRequest().body("assigneeRole is required");
        }

        // Validate role is one of the allowed assignable roles
        String normalizedRole = normalizeAssigneeRole(assigneeRole);
        if (normalizedRole == null) {
            return ResponseEntity.badRequest()
                    .body("Invalid assigneeRole. Allowed: Employee, Manager, Support Manager, Data Administrator");
        }

        // Look up assignee from DB
        var assigneeOpt = userRepository.findById(assigneeId);
        if (assigneeOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body("Assignee not found: user ID " + assigneeId + " does not exist");
        }
        var assignee = assigneeOpt.get();

        // Assignee must be active
        if (assignee.getStatus() == null ||
                (!assignee.getStatus().equalsIgnoreCase("APPROVED") &&
                 !assignee.getStatus().equalsIgnoreCase("ACTIVE"))) {
            return ResponseEntity.badRequest()
                    .body("This user is inactive and cannot be assigned tickets.");
        }

        // Assignee role must match the declared role (accepting Data Administrator / Support Agent interchangeably)
        boolean roleMatches = normalizedRole.equalsIgnoreCase(assignee.getRole()) ||
                (("ROLE_DATA_ADMINISTRATOR".equalsIgnoreCase(normalizedRole) || "ROLE_SUPPORT_AGENT".equalsIgnoreCase(normalizedRole)) &&
                 ("ROLE_DATA_ADMINISTRATOR".equalsIgnoreCase(assignee.getRole()) || "ROLE_SUPPORT_AGENT".equalsIgnoreCase(assignee.getRole())));

        if (!roleMatches) {
            return ResponseEntity.badRequest()
                    .body("Assignee role mismatch: user ID " + assigneeId + " is not a " + assigneeRole);
        }

        // Admin cannot assign ticket to themselves
        Long callerUserId = getCallerUserId(callerUsername);
        if (isAdmin(callerRole) && callerUserId != null && callerUserId.equals(assigneeId)) {
            return ResponseEntity.badRequest()
                    .body("Administrators cannot assign tickets to themselves");
        }

        // Must not assign to an Administrator
        if ("ROLE_ADMINISTRATOR".equalsIgnoreCase(assignee.getRole())) {
            return ResponseEntity.badRequest()
                    .body("Tickets cannot be assigned to Administrators");
        }

        // Assignee display name
        String assigneeName = assignee.getName() != null ? assignee.getName() : assignee.getUsername();

        return ticketRepository.findById(ticketId)
                .map(ticket -> {
                    if (!isReassign &&
                        !"Unassigned".equalsIgnoreCase(ticket.getAgent()) &&
                        ticket.getAgent() != null && !ticket.getAgent().isBlank()) {
                        return ResponseEntity.status(HttpStatus.CONFLICT)
                                .body((Object) "Ticket already assigned. Use reassign endpoint.");
                    }
                    String oldAgent = ticket.getAgent();
                    ticket.setAgent(assigneeName);
                    ticket.setAssignedAt(LocalDateTime.now());
                    ticket.setUpdatedAt(LocalDateTime.now());
                    ticketRepository.save(ticket);

                    ticketAssignmentRepository.save(new TicketAssignment(
                            ticketId, assigneeId, assigneeName,
                            callerUsername != null ? callerUsername : "Admin", oldAgent, reason
                    ));

                    String action = isReassign ? "TICKET_REASSIGN" : "TICKET_ASSIGN";
                    auditLogService.log(callerUsername, callerRole, action,
                            "Ticket", String.valueOf(ticketId), oldAgent, assigneeName + " [" + assigneeRole + "]", reason);

                    userActivityService.recordActivity(callerUsername, action, (isReassign ? "Reassigned " : "Assigned ") + "TKT-" + ticketId + " to " + assigneeName);

                    Map<String, Object> response = new HashMap<>();
                    response.put("success", true);
                    response.put("message", "Ticket assigned successfully");
                    response.put("ticketId", "TKT-" + ticketId);
                    response.put("assigneeId", assigneeId);
                    response.put("assigneeName", assigneeName);
                    response.put("assigneeRole", assigneeRole);
                    response.put("ticket", ticket);
                    return ResponseEntity.ok((Object) response);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    /** Normalizes role label to DB role string for assignable roles only. */
    private String normalizeAssigneeRole(String role) {
        if (role == null) return null;
        String r = role.trim().toUpperCase().replace("_", " ").replace("ROLE ", "");
        if (r.equals("EMPLOYEE")) return "ROLE_EMPLOYEE";
        if (r.equals("MANAGER") || r.equals("IT MANAGER")) return "ROLE_IT_MANAGER";
        if (r.equals("SUPPORT MANAGER") || r.equals("SUPPORT AGENT")) return "ROLE_SUPPORT_AGENT";
        if (r.equals("DATA ADMINISTRATOR") || r.equals("DATA ADMIN")) return "ROLE_DATA_ADMINISTRATOR";
        if ("ROLE_EMPLOYEE".equalsIgnoreCase(role)) return "ROLE_EMPLOYEE";
        if ("ROLE_IT_MANAGER".equalsIgnoreCase(role)) return "ROLE_IT_MANAGER";
        if ("ROLE_SUPPORT_AGENT".equalsIgnoreCase(role)) return "ROLE_SUPPORT_AGENT";
        if ("ROLE_DATA_ADMINISTRATOR".equalsIgnoreCase(role)) return "ROLE_DATA_ADMINISTRATOR";
        return null;
    }

    // ─── UNASSIGN TICKET ─────────────────────────────────────────────────────
    // DELETE /api/tickets/{id}/assignee  body: { "reason": "..." }
    // Requires: TICKET_UNASSIGN permission OR ADMIN role

    @DeleteMapping("/{id}/assignee")
    public ResponseEntity<?> unassignTicket(@PathVariable("id") String idStr,
                                            @RequestBody(required = false) Map<String, String> payload) {
        String callerUsername = getAuthUsername();
        String callerRole = getAuthRole();

        if (callerUsername == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Authentication required");
        }

        // Support Agent role — strictly forbidden
        if (isAgent(callerRole) || "ROLE_SUPPORT_AGENT".equalsIgnoreCase(callerRole) || "Support Agent".equalsIgnoreCase(callerRole)) {
            auditLogService.log(callerUsername, callerRole, "UNAUTHORIZED_UNASSIGN_ATTEMPT",
                    "Ticket", idStr, null, null, "Support Agent denied unassignment access");
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Assignment permission denied. Support Agents cannot assign or unassign tickets.");
        }

        if ("ROLE_EMPLOYEE".equalsIgnoreCase(callerRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Employees cannot unassign tickets");
        }

        if (!hasPermissionOrAdmin(callerUsername, callerRole, "TICKET_UNASSIGN")) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("You do not have TICKET_UNASSIGN permission");
        }

        Long id = parseTicketId(idStr);
        if (id == null) return ResponseEntity.badRequest().body("Invalid ticket ID");

        String reason = (payload != null) ? payload.getOrDefault("reason", "") : "";

        return ticketRepository.findById(id)
                .map(ticket -> {
                    String oldAgent = ticket.getAgent();
                    ticket.setAgent("Unassigned");
                    ticket.setUpdatedAt(LocalDateTime.now());
                    ticketRepository.save(ticket);

                    TicketAssignment assignment = new TicketAssignment(
                            id, null, "Unassigned", callerUsername != null ? callerUsername : "Admin", oldAgent, reason
                    );
                    assignment.setUnassignedAt(LocalDateTime.now());
                    ticketAssignmentRepository.save(assignment);

                    auditLogService.log(callerUsername, callerRole, "TICKET_UNASSIGN",
                            "Ticket", String.valueOf(id), oldAgent, "Unassigned", reason);

                    userActivityService.recordActivity(callerUsername, "TICKET_UNASSIGN", "Unassigned TKT-" + id);

                    return ResponseEntity.ok((Object) ticket);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ─── ASSIGNMENT HISTORY ──────────────────────────────────────────────────
    // GET /api/tickets/{id}/assignment-history

    @GetMapping("/{id}/assignment-history")
    public ResponseEntity<?> getAssignmentHistory(@PathVariable("id") String idStr) {
        Long id = parseTicketId(idStr);
        if (id == null) return ResponseEntity.badRequest().body("Invalid ticket ID");
        List<TicketAssignment> history = ticketAssignmentRepository.findByTicketIdOrderByAssignedAtDesc(id);
        return ResponseEntity.ok(history);
    }

    // ─── PRESENCE HEARTBEAT ──────────────────────────────────────────────────
    // POST /api/tickets/presence/heartbeat or /api/users/presence/heartbeat

    @PostMapping("/presence/heartbeat")
    public ResponseEntity<?> presenceHeartbeat() {
        String username = getAuthUsername();
        if (username != null) {
            userActivityService.recordHeartbeat(username);
        }
        return ResponseEntity.ok(Map.of("status", "OK", "timestamp", LocalDateTime.now().toString()));
    }

    // ─── DELETE ───────────────────────────────────────────────────────────────

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTicket(@PathVariable("id") String idStr) {
        Long id = parseTicketId(idStr);
        if (id == null) return ResponseEntity.badRequest().build();
        if (!ticketRepository.existsById(id)) return ResponseEntity.notFound().build();
        ticketRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // ─── TICKET ATTACHMENT ENDPOINTS ──────────────────────────────────────────

    /**
     * POST /api/tickets/{id}/attachments
     * Upload one photo as evidence for a ticket.
     * Content-Type: multipart/form-data, field name: "file"
     * Security: authenticated (JWT required — enforced in SecurityConfig).
     * Server validates: MIME type, file size, photo count limit.
     */
    @PostMapping(value = "/{id}/attachments", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadAttachment(
            @PathVariable("id") String idStr,
            @RequestParam("file") MultipartFile file) {

        String callerUsername = getAuthUsername();
        if (callerUsername == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Authentication required");
        }

        Long ticketId = parseTicketId(idStr);
        if (ticketId == null) return ResponseEntity.badRequest().body("Invalid ticket ID");

        // Verify ticket exists
        if (!ticketRepository.existsById(ticketId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Ticket not found");
        }

        // 1. Validate file not empty
        if (file == null || file.isEmpty()) {
            return ResponseEntity.badRequest().body("No file provided");
        }

        // 2. Server-side MIME type validation
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_MIME.contains(contentType.toLowerCase())) {
            return ResponseEntity.status(HttpStatus.UNSUPPORTED_MEDIA_TYPE)
                    .body("Unsupported file type. Only JPG and PNG images are accepted.");
        }

        // 3. File size validation (redundant with Spring limit but explicit)
        if (file.getSize() > MAX_FILE_SIZE) {
            return ResponseEntity.badRequest()
                    .body("File is too large. Maximum size is 5 MB per photo.");
        }

        // 4. Photo count limit
        long currentCount = attachmentRepository.countByTicketId(ticketId);
        if (currentCount >= MAX_PHOTOS_PER_TICKET) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body("Maximum of " + MAX_PHOTOS_PER_TICKET + " photos per ticket reached.");
        }

        // 5. Sanitize filename — use UUID for storage, keep original as metadata
        String originalFilename = sanitizeFilename(file.getOriginalFilename());
        String extension = getExtension(originalFilename);
        if (!Set.of("jpg", "jpeg", "png").contains(extension.toLowerCase())) {
            return ResponseEntity.status(HttpStatus.UNSUPPORTED_MEDIA_TYPE)
                    .body("Unsupported file extension. Only .jpg, .jpeg, .png are accepted.");
        }
        String storedFilename = UUID.randomUUID().toString() + "." + extension;

        // 6. Write file to disk under uploads/ticket-attachments/TKT-{id}/
        try {
            Path ticketDir = uploadBaseDir.resolve("TKT-" + ticketId);
            Files.createDirectories(ticketDir);
            Path targetPath = ticketDir.resolve(storedFilename);
            // Prevent path traversal
            if (!targetPath.normalize().startsWith(uploadBaseDir.normalize())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("Invalid file path");
            }
            file.transferTo(targetPath);

            // 7. Persist metadata
            String storageRef = "TKT-" + ticketId + "/" + storedFilename;
            TicketAttachment attachment = new TicketAttachment();
            attachment.setTicketId(ticketId);
            attachment.setOriginalFilename(originalFilename);
            attachment.setStoredFilename(storedFilename);
            attachment.setMimeType(contentType.toLowerCase());
            attachment.setFileSize(file.getSize());
            attachment.setStorageReference(storageRef);
            attachment.setUploadedBy(callerUsername);
            attachment.setUploadedAt(LocalDateTime.now());
            TicketAttachment saved = attachmentRepository.save(attachment);

            // 8. Return metadata response (never raw file path)
            Map<String, Object> resp = new HashMap<>();
            resp.put("success", true);
            resp.put("attachmentId", saved.getId());
            resp.put("ticketId", "TKT-" + ticketId);
            resp.put("originalFilename", saved.getOriginalFilename());
            resp.put("mimeType", saved.getMimeType());
            resp.put("fileSize", saved.getFileSize());
            resp.put("uploadedAt", saved.getUploadedAt().toString());
            resp.put("uploadedBy", saved.getUploadedBy());
            return ResponseEntity.status(HttpStatus.CREATED).body(resp);

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Failed to store file. Please try again.");
        }
    }

    /**
     * GET /api/tickets/{id}/attachments
     * List attachment metadata for a ticket (no file content, just metadata).
     */
    @GetMapping("/{id}/attachments")
    public ResponseEntity<?> getAttachments(@PathVariable("id") String idStr) {
        Long ticketId = parseTicketId(idStr);
        if (ticketId == null) return ResponseEntity.badRequest().body("Invalid ticket ID");
        if (!ticketRepository.existsById(ticketId)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Ticket not found");
        }
        List<TicketAttachment> attachments = attachmentRepository.findByTicketId(ticketId);
        // Return metadata only — no storage paths
        List<Map<String, Object>> result = attachments.stream().map(a -> {
            Map<String, Object> m = new HashMap<>();
            m.put("attachmentId", a.getId());
            m.put("ticketId", "TKT-" + a.getTicketId());
            m.put("originalFilename", a.getOriginalFilename());
            m.put("mimeType", a.getMimeType());
            m.put("fileSize", a.getFileSize());
            m.put("uploadedAt", a.getUploadedAt() != null ? a.getUploadedAt().toString() : null);
            m.put("uploadedBy", a.getUploadedBy());
            return m;
        }).toList();
        return ResponseEntity.ok(result);
    }

    /** Sanitize user-provided filename — strip directory components, keep safe name. */
    private String sanitizeFilename(String filename) {
        if (filename == null || filename.isBlank()) return "attachment";
        // Strip directory traversal
        String name = Paths.get(filename).getFileName().toString();
        // Remove non-ASCII and control characters
        name = name.replaceAll("[^a-zA-Z0-9._\\-]", "_");
        if (name.isBlank()) return "attachment";
        return name;
    }

    /** Extract lowercase file extension. */
    private String getExtension(String filename) {
        if (filename == null) return "";
        int dot = filename.lastIndexOf('.');
        return (dot >= 0 && dot < filename.length() - 1) ? filename.substring(dot + 1).toLowerCase() : "";
    }
}
