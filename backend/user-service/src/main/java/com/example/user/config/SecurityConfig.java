package com.example.user.config;

import com.example.user.security.JwtAuthFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;

    public SecurityConfig(JwtAuthFilter jwtAuthFilter) {
        this.jwtAuthFilter = jwtAuthFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                // Read-only ticket endpoints — open for compatibility
                .requestMatchers(HttpMethod.GET, "/api/tickets/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/users/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/articles/**").permitAll()
                // Ticket creation by employees — open (employee session verified by frontend)
                .requestMatchers(HttpMethod.POST, "/api/tickets").permitAll()
                // Ticket status update — open (agents verified by frontend)
                .requestMatchers(HttpMethod.PUT, "/api/tickets/*/status").permitAll()
                // PROTECTED: Assignment operations require JWT
                .requestMatchers("/api/tickets/*/assign").authenticated()
                .requestMatchers("/api/tickets/*/assignee").authenticated()
                // PROTECTED: Photo attachment upload requires JWT
                .requestMatchers(HttpMethod.POST, "/api/tickets/*/attachments").authenticated()
                // PROTECTED: Article write operations require JWT
                .requestMatchers(HttpMethod.POST, "/api/articles/**").authenticated()
                .requestMatchers(HttpMethod.PUT, "/api/articles/**").authenticated()
                .requestMatchers(HttpMethod.DELETE, "/api/articles/**").authenticated()
                .requestMatchers(HttpMethod.POST, "/api/knowledge-base/articles/**").authenticated()
                .requestMatchers(HttpMethod.PUT, "/api/knowledge-base/articles/**").authenticated()
                .requestMatchers(HttpMethod.DELETE, "/api/knowledge-base/articles/**").authenticated()
                // PROTECTED: Role-sensitive user operations require JWT
                .requestMatchers(HttpMethod.PUT, "/api/users/*").authenticated()
                .requestMatchers(HttpMethod.DELETE, "/api/users/*").authenticated()
                // PROTECTED: Audit logs and permissions require JWT
                .requestMatchers("/api/audit-logs/**").authenticated()
                .requestMatchers("/api/users/*/permissions/**").authenticated()
                // PROTECTED: Admin management and monitoring requires JWT
                .requestMatchers("/api/admin/**").authenticated()
                .requestMatchers("/api/tickets/presence/heartbeat").authenticated()
                .requestMatchers("/api/users/presence/heartbeat").authenticated()
                // Everything else open for compatibility
                .anyRequest().permitAll()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
