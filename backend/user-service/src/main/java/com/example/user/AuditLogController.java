package com.example.user;

import com.example.user.model.AuditLog;
import com.example.user.repository.AuditLogRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/audit-logs")
public class AuditLogController {

    private final AuditLogRepository auditLogRepository;

    public AuditLogController(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    private String getCallerRole() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) return null;
        return auth.getAuthorities().stream().findFirst().map(a -> a.getAuthority()).orElse(null);
    }

    @GetMapping
    public ResponseEntity<?> getAuditLogs(
            @RequestParam(name = "actor", required = false) String actor,
            @RequestParam(name = "action", required = false) String action,
            @RequestParam(name = "entityType", required = false) String entityType,
            @RequestParam(name = "entityId", required = false) String entityId) {

        String callerRole = getCallerRole();
        if (!"ROLE_ADMINISTRATOR".equalsIgnoreCase(callerRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only Administrators can view audit logs");
        }

        List<AuditLog> logs;
        if (actor != null && !actor.isBlank()) {
            logs = auditLogRepository.findByActorUsernameOrderByTimestampDesc(actor);
        } else if (action != null && !action.isBlank()) {
            logs = auditLogRepository.findByActionOrderByTimestampDesc(action);
        } else if (entityType != null && entityId != null) {
            logs = auditLogRepository.findByEntityTypeAndEntityIdOrderByTimestampDesc(entityType, entityId);
        } else {
            logs = auditLogRepository.findAllByOrderByTimestampDesc();
        }

        return ResponseEntity.ok(logs);
    }
}
