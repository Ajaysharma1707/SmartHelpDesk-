package com.example.auth;

import com.example.auth.dto.AuthResponse;
import com.example.auth.dto.LoginRequest;
import com.example.auth.dto.RegisterRequest;
import com.example.auth.model.User;
import com.example.auth.repository.UserRepository;
import com.example.auth.security.JwtUtils;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;
import java.util.Map;
import java.util.List;
import java.util.HashMap;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtils jwtUtils;

    public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtils jwtUtils) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtils = jwtUtils;
    }

    @PostMapping({"/register", "/signup"})
    public ResponseEntity<?> registerUser(@RequestBody RegisterRequest request) {
        String email = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : null;
        String username = request.getUsername() != null && !request.getUsername().isBlank() 
                ? request.getUsername().trim() 
                : email;

        if (email == null || email.isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Email is required", "status", "ERROR"));
        }

        if (request.getPassword() == null || request.getPassword().length() < 8) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Password must contain at least 8 characters", "status", "ERROR"));
        }

        if (userRepository.existsByEmail(email) || (username != null && userRepository.existsByUsername(username))) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "An account with this email already exists.", "status", "CONFLICT"));
        }

        // Security: Discard user-supplied role & admin privilege. Public signup always gets default non-admin role.
        String role = "ROLE_EMPLOYEE";
        String status = "PENDING";

        User user = new User(
                username,
                email,
                passwordEncoder.encode(request.getPassword()),
                role,
                status,
                request.getName() != null ? request.getName().trim() : null,
                request.getPhone() != null ? request.getPhone().trim() : null,
                request.getDepartment() != null ? request.getDepartment().trim() : "General"
        );

        userRepository.save(user);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Account created successfully. Awaiting administrator approval.",
                "status", "PENDING",
                "username", user.getUsername(),
                "email", user.getEmail()
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest request) {
        if (request.getUsername() == null || request.getUsername().isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(new AuthResponse(null, null, null, "Email or username is required"));
        }

        String loginIdentifier = request.getUsername().trim();
        Optional<User> userOptional = userRepository.findByUsernameOrEmail(loginIdentifier, loginIdentifier);

        if (userOptional.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new AuthResponse(null, null, null, "Invalid email or password."));
        }
        
        User user = userOptional.get();

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(new AuthResponse(null, null, null, "Invalid email or password."));
        }

        // Check account approval status
        String userStatus = user.getStatus();
        if (userStatus != null && "PENDING".equalsIgnoreCase(userStatus)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new AuthResponse(null, user.getUsername(), user.getRole(), "Your account is awaiting administrator approval.", user.getName(), user.getPhone(), user.getDepartment(), "PENDING"));
        }

        if (userStatus != null && "REJECTED".equalsIgnoreCase(userStatus)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new AuthResponse(null, user.getUsername(), user.getRole(), "Your account has not been approved. Please contact your administrator.", user.getName(), user.getPhone(), user.getDepartment(), "REJECTED"));
        }

        if (userStatus != null && "DEACTIVATED".equalsIgnoreCase(userStatus)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(new AuthResponse(null, user.getUsername(), user.getRole(), "Your account has been deactivated. Please contact your administrator.", user.getName(), user.getPhone(), user.getDepartment(), "DEACTIVATED"));
        }

        // Account is APPROVED
        user.setLastLogin(java.time.LocalDateTime.now());
        user.setLastActive(java.time.LocalDateTime.now());
        user.setLastActivityType("LOGIN");
        userRepository.save(user);

        String token = jwtUtils.generateJwtToken(user.getUsername(), user.getRole());

        return ResponseEntity.ok(new AuthResponse(
                token, 
                user.getUsername(), 
                user.getRole(), 
                "Login successful", 
                user.getName(), 
                user.getPhone(), 
                user.getDepartment(),
                user.getStatus() != null ? user.getStatus() : "APPROVED"
        ));
    }

    @GetMapping("/pending-users")
    public ResponseEntity<?> getPendingUsers(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (!isAdmin(authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: Administrator authorization required."));
        }

        List<User> pendingUsers = userRepository.findByStatus("PENDING");
        List<Map<String, Object>> responseList = pendingUsers.stream().map(u -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", u.getId());
            map.put("username", u.getUsername());
            map.put("email", u.getEmail());
            map.put("name", u.getName() != null && !u.getName().isBlank() ? u.getName() : u.getUsername());
            map.put("role", u.getRole());
            map.put("status", u.getStatus());
            map.put("createdAt", u.getCreatedAt() != null ? u.getCreatedAt().toString() : null);
            map.put("department", u.getDepartment());
            map.put("phone", u.getPhone());
            return map;
        }).toList();

        return ResponseEntity.ok(responseList);
    }

    @RequestMapping(value = "/users/{id}/approval", method = {RequestMethod.PATCH, RequestMethod.PUT, RequestMethod.POST})
    public ResponseEntity<?> updateApprovalStatus(
            @PathVariable("id") Long id,
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!isAdmin(authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied: Administrator authorization required."));
        }

        String newStatus = body.get("status");
        if (newStatus == null || (!newStatus.equalsIgnoreCase("APPROVED") && !newStatus.equalsIgnoreCase("REJECTED") && !newStatus.equalsIgnoreCase("PENDING"))) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("message", "Invalid status. Must be APPROVED or REJECTED."));
        }

        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "User not found with id: " + id));
        }

        User user = userOpt.get();
        user.setStatus(newStatus.toUpperCase());
        userRepository.save(user);

        return ResponseEntity.ok(Map.of(
                "message", "User " + user.getUsername() + " status updated to " + user.getStatus(),
                "id", user.getId(),
                "status", user.getStatus()
        ));
    }

    private boolean isAdmin(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return false;
        }
        String token = authHeader.substring(7);
        if (!jwtUtils.validateJwtToken(token)) {
            return false;
        }
        String username = jwtUtils.getUsernameFromJwtToken(token);
        Optional<User> userOpt = userRepository.findByUsername(username);
        return userOpt.isPresent() && "ROLE_ADMINISTRATOR".equalsIgnoreCase(userOpt.get().getRole());
    }

    @GetMapping("/me")
    public ResponseEntity<?> getProfile(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Missing or invalid Authorization header");
        }
        String token = authHeader.substring(7);
        if (jwtUtils.validateJwtToken(token)) {
            String username = jwtUtils.getUsernameFromJwtToken(token);
            Optional<User> userOptional = userRepository.findByUsername(username);
            if (userOptional.isPresent()) {
                User user = userOptional.get();
                return ResponseEntity.ok(user);
            }
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid or expired token");
    }

    @PutMapping("/me")
    public ResponseEntity<?> updateProfile(@RequestHeader(value = "Authorization", required = false) String authHeader, @RequestBody RegisterRequest request) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Missing or invalid Authorization header");
        }
        String token = authHeader.substring(7);
        if (jwtUtils.validateJwtToken(token)) {
            String username = jwtUtils.getUsernameFromJwtToken(token);
            Optional<User> userOptional = userRepository.findByUsername(username);
            if (userOptional.isPresent()) {
                User user = userOptional.get();
                if (request.getName() != null) user.setName(request.getName());
                if (request.getPhone() != null) user.setPhone(request.getPhone());
                if (request.getDepartment() != null) user.setDepartment(request.getDepartment());
                userRepository.save(user);
                return ResponseEntity.ok(user);
            }
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid or expired token");
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logoutUser(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            if (jwtUtils.validateJwtToken(token)) {
                String username = jwtUtils.getUsernameFromJwtToken(token);
                userRepository.findByUsername(username).ifPresent(u -> {
                    u.setLastLogout(java.time.LocalDateTime.now());
                    u.setLastActivityType("LOGOUT");
                    userRepository.save(u);
                });
            }
        }
        return ResponseEntity.ok(Map.of("message", "User logged out successfully"));
    }

    // ─── ROLE MANAGEMENT — Admin only ─────────────────────────────────────────

    /** GET /api/auth/users — All users with role info (Admin only) */
    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers(@RequestHeader(value = "Authorization", required = false) String authHeader) {
        if (!isAdmin(authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Only Administrators can list all users"));
        }
        List<Map<String, Object>> result = userRepository.findAll().stream().map(u -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", u.getId());
            m.put("username", u.getUsername());
            m.put("email", u.getEmail());
            m.put("name", u.getName());
            m.put("role", u.getRole());
            m.put("status", u.getStatus());
            m.put("department", u.getDepartment());
            m.put("phone", u.getPhone());
            m.put("createdAt", u.getCreatedAt() != null ? u.getCreatedAt().toString() : null);
            return m;
        }).toList();
        return ResponseEntity.ok(result);
    }

    /** POST/PUT /api/auth/users/{id}/role — Grant/change role (Admin only) */
    @RequestMapping(value = "/users/{id}/role", method = {RequestMethod.POST, RequestMethod.PUT})
    public ResponseEntity<?> changeUserRole(
            @PathVariable("id") Long id,
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!isAdmin(authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("success", false, "error", "FORBIDDEN", "message", "You do not have permission to modify user roles."));
        }

        String newRole = body != null ? body.get("role") : null;
        if (newRole == null || newRole.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", "BAD_REQUEST", "message", "role field is required"));
        }

        // Normalize role
        if (!newRole.startsWith("ROLE_")) newRole = "ROLE_" + newRole.toUpperCase().replace(" ", "_");

        List<String> allowedRoles = List.of("ROLE_ADMINISTRATOR", "ROLE_SUPPORT_AGENT", "ROLE_DATA_ADMINISTRATOR", "ROLE_EMPLOYEE", "ROLE_IT_MANAGER");
        if (!allowedRoles.contains(newRole)) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", "BAD_REQUEST", "message", "Unknown role: " + newRole));
        }

        Optional<User> targetOpt = userRepository.findById(id);
        if (targetOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("success", false, "error", "NOT_FOUND", "message", "User not found"));
        }

        User target = targetOpt.get();
        String oldRole = target.getRole();

        // Last-admin protection
        if ("ROLE_ADMINISTRATOR".equals(oldRole) && !"ROLE_ADMINISTRATOR".equals(newRole)) {
            long activeAdminCount = userRepository.findByRole("ROLE_ADMINISTRATOR").stream()
                    .filter(u -> !"DEACTIVATED".equalsIgnoreCase(u.getStatus()) && !"REJECTED".equalsIgnoreCase(u.getStatus()))
                    .count();
            if (activeAdminCount <= 1) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("success", false, "error", "CONFLICT", "message", "Action blocked: At least one active Administrator is required."));
            }
        }

        target.setRole(newRole);
        userRepository.save(target);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "User role updated successfully",
                "id", target.getId(),
                "username", target.getUsername(),
                "oldRole", oldRole,
                "newRole", target.getRole()
        ));
    }

    /** POST/PUT /api/auth/users/{id}/status — Activate/Deactivate user (Admin only) */
    @RequestMapping(value = "/users/{id}/status", method = {RequestMethod.POST, RequestMethod.PUT, RequestMethod.PATCH})
    public ResponseEntity<?> changeUserStatus(
            @PathVariable("id") Long id,
            @RequestBody Map<String, String> body,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {

        if (!isAdmin(authHeader)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("success", false, "error", "FORBIDDEN", "message", "Only Administrators can change user activation status."));
        }

        String rawStatus = body != null ? body.get("status") : null;
        if (rawStatus == null || rawStatus.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", "BAD_REQUEST", "message", "status field is required"));
        }

        String newStatus = rawStatus.toUpperCase();
        if (!List.of("ACTIVE", "APPROVED", "DEACTIVATED", "REJECTED", "PENDING").contains(newStatus)) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "error", "BAD_REQUEST", "message", "Invalid status: " + rawStatus));
        }
        if ("ACTIVE".equalsIgnoreCase(newStatus)) {
            newStatus = "APPROVED"; // Map Active to Approved internally
        }

        Optional<User> targetOpt = userRepository.findById(id);
        if (targetOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("success", false, "error", "NOT_FOUND", "message", "User not found"));
        }

        User target = targetOpt.get();
        String oldStatus = target.getStatus();

        // Last-admin safety: do not allow deactivating the last active administrator
        if ("ROLE_ADMINISTRATOR".equalsIgnoreCase(target.getRole()) && ("DEACTIVATED".equalsIgnoreCase(newStatus) || "REJECTED".equalsIgnoreCase(newStatus))) {
            long activeAdminCount = userRepository.findByRole("ROLE_ADMINISTRATOR").stream()
                    .filter(u -> !"DEACTIVATED".equalsIgnoreCase(u.getStatus()) && !"REJECTED".equalsIgnoreCase(u.getStatus()))
                    .count();
            if (activeAdminCount <= 1) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("success", false, "error", "CONFLICT", "message", "Action blocked: At least one active Administrator is required."));
            }
        }

        target.setStatus(newStatus);
        userRepository.save(target);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "User status updated to " + ("APPROVED".equalsIgnoreCase(newStatus) ? "Active" : newStatus),
                "id", target.getId(),
                "username", target.getUsername(),
                "oldStatus", oldStatus,
                "newStatus", newStatus
        ));
    }
}
