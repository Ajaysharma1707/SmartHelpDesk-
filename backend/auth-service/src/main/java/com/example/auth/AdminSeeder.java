package com.example.auth;

import com.example.auth.model.User;
import com.example.auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
public class AdminSeeder implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(AdminSeeder.class);
    
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        logger.info("Running AdminSeeder to enforce Administrator roles...");

        // 1. Ensure authorized admins exist and have the correct role/password
        ensureAdmin("ajayoffical2007", "ajayoffical2007@smarthelpdesk.com", "123456789", "Ajay", "Admin Dept");
        ensureAdmin("ajayoffical2007@gmail.com", "ajayoffical2007@gmail.com", "123456789", "Ajay", "Admin Dept");
        ensureAdmin("aswin2006@gmail.com", "aswin2006@gmail.com", "aswin2006", "Aswin", "Admin Dept");

        // 2. Find any OTHER users with ROLE_ADMINISTRATOR and demote them
        List<User> admins = userRepository.findByRole("ROLE_ADMINISTRATOR");
        for (User admin : admins) {
            String uname = admin.getUsername();
            if (!uname.equalsIgnoreCase("ajayoffical2007") && 
                !uname.equalsIgnoreCase("ajayoffical2007@gmail.com") && 
                !uname.equalsIgnoreCase("aswin2006@gmail.com")) {
                logger.warn("Demoting unauthorized administrator: {}", admin.getUsername());
                admin.setRole("ROLE_EMPLOYEE");
                userRepository.save(admin);
            }
        }
        
        logger.info("AdminSeeder finished.");
    }

    private void ensureAdmin(String username, String email, String password, String name, String department) {
        Optional<User> userOpt = userRepository.findByUsername(username);
        
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            boolean changed = false;
            if (!"ROLE_ADMINISTRATOR".equals(user.getRole())) {
                user.setRole("ROLE_ADMINISTRATOR");
                changed = true;
            }
            if (!"APPROVED".equals(user.getStatus())) {
                user.setStatus("APPROVED");
                changed = true;
            }
            if (!passwordEncoder.matches(password, user.getPasswordHash())) {
                user.setPasswordHash(passwordEncoder.encode(password));
                changed = true;
            }
            if (changed) {
                userRepository.save(user);
                logger.info("Updated authorized admin account: {}", username);
            }
        } else {
            User user = new User(
                    username,
                    email,
                    passwordEncoder.encode(password),
                    "ROLE_ADMINISTRATOR",
                    "APPROVED",
                    name,
                    null,
                    department
            );
            userRepository.save(user);
            logger.info("Created authorized admin account: {}", username);
        }
    }
}
