package com.example.user;

import com.example.user.model.User;
import com.example.user.model.UserPermission;
import com.example.user.repository.UserPermissionRepository;
import com.example.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserRepository userRepository;
    private final UserPermissionRepository userPermissionRepository;
    private final AuditLogService auditLogService;
    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public UserController(UserRepository userRepository,
                          UserPermissionRepository userPermissionRepository,
                          AuditLogService auditLogService) {
        this.userRepository = userRepository;
        this.userPermissionRepository = userPermissionRepository;
        this.auditLogService = auditLogService;
    }

    private String getCallerUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return (auth != null && auth.isAuthenticated()) ? (String) auth.getPrincipal() : null;
    }

    private String getCallerRole() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) return null;
        return auth.getAuthorities().stream().findFirst().map(a -> a.getAuthority()).orElse(null);
    }

    private boolean isAdmin(String role) {
        return "ROLE_ADMINISTRATOR".equalsIgnoreCase(role);
    }

    /**
     * Normalizes incoming role label to the DB role string.
     * Allowed assignable roles: Employee, Manager (IT Manager), Support Manager (Support Agent).
     * Returns null if the role is not allowed.
     */
    private String normalizeAssigneeRole(String role) {
        if (role == null) return null;
        String r = role.trim().toUpperCase().replace("_", " ").replace("ROLE ", "");
        if (r.equals("EMPLOYEE") || r.equals("ROLE EMPLOYEE")) return "ROLE_EMPLOYEE";
        if (r.equals("MANAGER") || r.equals("IT MANAGER") || r.equals("ROLE IT MANAGER")) return "ROLE_IT_MANAGER";
        if (r.equals("SUPPORT MANAGER") || r.equals("SUPPORT AGENT") || r.equals("ROLE SUPPORT AGENT")) return "ROLE_SUPPORT_AGENT";
        // also accept already-normalized values
        if ("ROLE_EMPLOYEE".equalsIgnoreCase(role)) return "ROLE_EMPLOYEE";
        if ("ROLE_IT_MANAGER".equalsIgnoreCase(role)) return "ROLE_IT_MANAGER";
        if ("ROLE_SUPPORT_AGENT".equalsIgnoreCase(role)) return "ROLE_SUPPORT_AGENT";
        return null;
    }

    // ─── GET ─────────────────────────────────────────────────────────────────

    @GetMapping
    public List<User> getUsers() {
        return userRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable("id") Long id) {
        return userRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/username/{username}")
    public ResponseEntity<User> getUserByUsername(@PathVariable("username") String username) {
        return userRepository.findByUsername(username)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * GET /api/users/by-role/{role}
     * Returns active (APPROVED/ACTIVE) users for the given role.
     * Used by the Administrator Assignment Modal.
     * Only Administrators can call this endpoint.
     */
    @GetMapping("/by-role/{role}")
    public ResponseEntity<?> getUsersByRole(@PathVariable("role") String role) {
        String callerRole = getCallerRole();
        if (!isAdmin(callerRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only Administrators can query users by role");
        }

        // Normalize and validate role
        String normalized = normalizeAssigneeRole(role);
        if (normalized == null) {
            return ResponseEntity.badRequest()
                    .body("Invalid role. Allowed: Employee, Manager, Support Manager");
        }

        // Find all users with matching role (try both formats)
        List<User> byRole = userRepository.findByRole(normalized);
        // Also try the alternate format if empty
        if (byRole.isEmpty()) {
            byRole = userRepository.findByRole(role);
        }

        // Filter to only active / approved users
        List<User> activeUsers = byRole.stream()
                .filter(u -> u.getStatus() != null &&
                        (u.getStatus().equalsIgnoreCase("APPROVED") ||
                         u.getStatus().equalsIgnoreCase("ACTIVE")))
                .toList();

        return ResponseEntity.ok(activeUsers);
    }

    // ─── CREATE ───────────────────────────────────────────────────────────────

    @PostMapping
    public ResponseEntity<?> createUser(@RequestBody User user) {
        if (user.getUsername() == null) user.setUsername(user.getEmail());
        if (userRepository.existsByUsername(user.getUsername())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Username already taken");
        }
        if (user.getPasswordHash() != null) {
            user.setPasswordHash(passwordEncoder.encode(user.getPasswordHash()));
        } else {
            user.setPasswordHash(passwordEncoder.encode("Welcome@123"));
        }
        user.setCreatedAt(LocalDateTime.now());
        return ResponseEntity.status(HttpStatus.CREATED).body(userRepository.save(user));
    }

    // ─── UPDATE — role changes protected ─────────────────────────────────────

    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable("id") Long id, @RequestBody User updatedUser) {
        String callerUsername = getCallerUsername();
        String callerRole = getCallerRole();

        return userRepository.findById(id).map(user -> {
            // If the request tries to change the role — ADMIN only
            if (updatedUser.getRole() != null && !updatedUser.getRole().equals(user.getRole())) {
                if (!isAdmin(callerRole)) {
                    return ResponseEntity.status(HttpStatus.FORBIDDEN)
                            .body((Object) "Only Administrators can change user roles");
                }
                // Last-admin protection — prevent demoting the last admin
                if ("ROLE_ADMINISTRATOR".equals(user.getRole())) {
                    long adminCount = userRepository.findByRole("ROLE_ADMINISTRATOR").size();
                    if (adminCount <= 1) {
                        return ResponseEntity.status(HttpStatus.CONFLICT)
                                .body((Object) "Cannot demote the last Administrator");
                    }
                }
                String oldRole = user.getRole();
                user.setRole(updatedUser.getRole());
                auditLogService.log(callerUsername != null ? callerUsername : "system", callerRole,
                        "USER_ROLE_CHANGE", "User", String.valueOf(id),
                        oldRole, updatedUser.getRole(), "Role changed via User Management");
            }

            if (updatedUser.getName() != null) user.setName(updatedUser.getName());
            if (updatedUser.getEmail() != null) user.setEmail(updatedUser.getEmail());
            if (updatedUser.getDepartment() != null) user.setDepartment(updatedUser.getDepartment());
            if (updatedUser.getPhone() != null) user.setPhone(updatedUser.getPhone());
            if (updatedUser.getStatus() != null) user.setStatus(updatedUser.getStatus());
            if (updatedUser.getUsername() != null) user.setUsername(updatedUser.getUsername());

            return ResponseEntity.ok((Object) userRepository.save(user));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ─── DELETE ───────────────────────────────────────────────────────────────

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable("id") Long id) {
        String callerRole = getCallerRole();
        String callerUsername = getCallerUsername();

        if (!isAdmin(callerRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Only Administrators can delete users");
        }

        return userRepository.findById(id).map(user -> {
            // Prevent deleting the last admin
            if ("ROLE_ADMINISTRATOR".equals(user.getRole())) {
                long adminCount = userRepository.findByRole("ROLE_ADMINISTRATOR").size();
                if (adminCount <= 1) {
                    return ResponseEntity.status(HttpStatus.CONFLICT)
                            .body((Object) "Cannot delete the last Administrator");
                }
            }
            userRepository.deleteById(id);
            auditLogService.log(callerUsername != null ? callerUsername : "system", callerRole,
                    "USER_DELETE", "User", String.valueOf(id),
                    user.getUsername(), null, "User deleted via User Management");
            return ResponseEntity.noContent().build();
        }).orElse(ResponseEntity.notFound().build());
    }

    // ─── PERMISSIONS — per-user grant/revoke ─────────────────────────────────

    @GetMapping("/{id}/permissions")
    public ResponseEntity<List<UserPermission>> getUserPermissions(@PathVariable("id") Long id) {
        return ResponseEntity.ok(userPermissionRepository.findByUserId(id));
    }

    @PostMapping("/{id}/permissions")
    public ResponseEntity<?> grantPermission(@PathVariable("id") Long id,
                                             @RequestBody Map<String, String> payload) {
        String callerUsername = getCallerUsername();
        String callerRole = getCallerRole();

        if (!isAdmin(callerRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only Administrators can grant permissions");
        }

        String permissionName = payload != null ? payload.get("permission") : null;
        if (permissionName == null || permissionName.isBlank()) {
            return ResponseEntity.badRequest().body("permission field is required");
        }

        // Validate known permissions
        List<String> allowedPerms = List.of("TICKET_ASSIGN", "TICKET_REASSIGN", "TICKET_UNASSIGN");
        if (!allowedPerms.contains(permissionName.toUpperCase())) {
            return ResponseEntity.badRequest().body("Unknown permission: " + permissionName);
        }
        permissionName = permissionName.toUpperCase();

        var targetUserOpt = userRepository.findById(id);
        if (targetUserOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        var targetUser = targetUserOpt.get();
        if ("ROLE_SUPPORT_AGENT".equalsIgnoreCase(targetUser.getRole()) || "Support Agent".equalsIgnoreCase(targetUser.getRole())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Support Agents cannot be granted ticket assignment permissions.");
        }

        if (userPermissionRepository.existsByUserIdAndPermissionName(id, permissionName)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body("Permission already granted");
        }

        UserPermission perm = new UserPermission(id, permissionName, callerUsername);
        userPermissionRepository.save(perm);

        auditLogService.log(callerUsername, callerRole, "PERMISSION_GRANT",
                "User", String.valueOf(id), null, permissionName, "Granted by admin");
        return ResponseEntity.status(HttpStatus.CREATED).body(perm);
    }

    @DeleteMapping("/{id}/permissions/{permissionName}")
    public ResponseEntity<?> revokePermission(@PathVariable("id") Long id,
                                              @PathVariable("permissionName") String permissionName) {
        String callerUsername = getCallerUsername();
        String callerRole = getCallerRole();

        if (!isAdmin(callerRole)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Only Administrators can revoke permissions");
        }

        permissionName = permissionName.toUpperCase();
        if (!userPermissionRepository.existsByUserIdAndPermissionName(id, permissionName)) {
            return ResponseEntity.notFound().build();
        }

        userPermissionRepository.deleteByUserIdAndPermissionName(id, permissionName);
        auditLogService.log(callerUsername, callerRole, "PERMISSION_REVOKE",
                "User", String.valueOf(id), permissionName, null, "Revoked by admin");
        return ResponseEntity.noContent().build();
    }
}
