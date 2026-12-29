package com.example.user;

import com.example.user.model.User;
import com.example.user.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class UserActivityService {

    private static final Logger logger = LoggerFactory.getLogger(UserActivityService.class);

    private final UserRepository userRepository;

    @Value("${app.presence.active-threshold-minutes:5}")
    private long activeThresholdMinutes = 5;

    @Value("${app.presence.idle-threshold-minutes:15}")
    private long idleThresholdMinutes = 15;

    public UserActivityService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /**
     * Record meaningful user activity (e.g., ticket update, assignment, comment, status change).
     */
    @Transactional
    public void recordActivity(String username, String activityType, String details) {
        if (username == null || username.isBlank() || "system".equalsIgnoreCase(username)) {
            return;
        }

        try {
            Optional<User> userOpt = userRepository.findByUsername(username);
            if (userOpt.isEmpty()) {
                userOpt = userRepository.findByEmail(username);
            }

            if (userOpt.isPresent()) {
                User user = userOpt.get();
                user.setLastActive(LocalDateTime.now());
                if (activityType != null && !activityType.isBlank()) {
                    user.setLastActivityType(activityType);
                }
                if (details != null && !details.isBlank()) {
                    user.setLastActivityDetails(details);
                }
                userRepository.save(user);
            }
        } catch (Exception e) {
            logger.warn("Failed to record activity for user {}: {}", username, e.getMessage());
        }
    }

    /**
     * Record presence heartbeat sent periodically from the client.
     */
    @Transactional
    public void recordHeartbeat(String username) {
        if (username == null || username.isBlank()) return;

        try {
            Optional<User> userOpt = userRepository.findByUsername(username);
            if (userOpt.isEmpty()) {
                userOpt = userRepository.findByEmail(username);
            }

            if (userOpt.isPresent()) {
                User user = userOpt.get();
                user.setLastActive(LocalDateTime.now());
                if (user.getLastActivityType() == null || "OFFLINE".equalsIgnoreCase(user.getLastActivityType())) {
                    user.setLastActivityType("HEARTBEAT");
                }
                userRepository.save(user);
            }
        } catch (Exception e) {
            logger.warn("Failed to record heartbeat for user {}: {}", username, e.getMessage());
        }
    }

    /**
     * Calculates working presence status: ACTIVE, IDLE, or OFFLINE.
     * ACTIVE: activity within configured activeThresholdMinutes (default: 5 min)
     * IDLE: no activity for 5–15 minutes (default: 15 min)
     * OFFLINE: greater than configured threshold (>15 min) or no recorded activity
     */
    public String calculatePresenceStatus(LocalDateTime lastActive) {
        if (lastActive == null) {
            return "OFFLINE";
        }
        long minutesAgo = Duration.between(lastActive, LocalDateTime.now()).toMinutes();
        if (minutesAgo < activeThresholdMinutes) {
            return "ACTIVE";
        } else if (minutesAgo < idleThresholdMinutes) {
            return "IDLE";
        } else {
            return "OFFLINE";
        }
    }

    public long getActiveThresholdMinutes() {
        return activeThresholdMinutes;
    }

    public long getIdleThresholdMinutes() {
        return idleThresholdMinutes;
    }
}
