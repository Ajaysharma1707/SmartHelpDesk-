package com.example.user;

import com.example.user.model.AuditLog;
import com.example.user.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

@Service
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void log(String actorUsername, String actorRole, String action,
                    String entityType, String entityId,
                    String oldValue, String newValue, String reason) {
        AuditLog log = new AuditLog(actorUsername, actorRole, action,
                entityType, entityId, oldValue, newValue, reason);
        auditLogRepository.save(log);
    }

    public void log(String actorUsername, String actorRole, String action,
                    String entityType, String entityId, String detail) {
        AuditLog log = new AuditLog(actorUsername, actorRole, action,
                entityType, entityId, null, detail, null);
        auditLogRepository.save(log);
    }
}
