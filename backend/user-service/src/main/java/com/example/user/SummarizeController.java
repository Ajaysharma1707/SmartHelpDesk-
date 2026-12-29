package com.example.user;

import com.example.user.dto.SummarizeRequest;
import com.example.user.dto.SummarizeResponse;
import com.example.user.model.Ticket;
import com.example.user.model.User;
import com.example.user.repository.TicketRepository;
import com.example.user.repository.UserRepository;
import com.example.user.service.OpenAiSummarizeService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/summarize")
public class SummarizeController {

    private static final Logger log = LoggerFactory.getLogger(SummarizeController.class);

    private final OpenAiSummarizeService openAiSummarizeService;
    private final TicketRepository ticketRepository;
    private final UserRepository userRepository;

    public SummarizeController(OpenAiSummarizeService openAiSummarizeService,
                               TicketRepository ticketRepository,
                               UserRepository userRepository) {
        this.openAiSummarizeService = openAiSummarizeService;
        this.ticketRepository = ticketRepository;
        this.userRepository = userRepository;
    }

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

    private Long parseTicketId(String idStr) {
        if (idStr == null || idStr.isBlank()) return null;
        try {
            if (idStr.toUpperCase().startsWith("TKT-")) {
                return Long.parseLong(idStr.substring(4));
            }
            return Long.parseLong(idStr);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    @PostMapping
    public ResponseEntity<?> summarizeTicket(@RequestBody SummarizeRequest request) {
        String callerUsername = getAuthUsername();
        String callerRole = getAuthRole();

        if (callerUsername == null || callerRole == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("message", "Authentication required"));
        }

        if (request == null || request.getTicket() == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Ticket data is required"));
        }

        SummarizeRequest.TicketData ticketData = request.getTicket();
        Long ticketId = parseTicketId(ticketData.getId());

        // RBAC check
        if ("ROLE_EMPLOYEE".equalsIgnoreCase(callerRole)) {
            if (ticketId != null) {
                Ticket existing = ticketRepository.findById(ticketId).orElse(null);
                if (existing != null && existing.getEmployee() != null) {
                    boolean isOwner = existing.getEmployee().equalsIgnoreCase(callerUsername);
                    if (!isOwner) {
                        User user = userRepository.findByUsername(callerUsername)
                                .or(() -> userRepository.findByEmail(callerUsername))
                                .orElse(null);
                        if (user != null) {
                            isOwner = existing.getEmployee().equalsIgnoreCase(user.getUsername()) ||
                                      existing.getEmployee().equalsIgnoreCase(user.getName()) ||
                                      existing.getEmployee().equalsIgnoreCase(user.getEmail());
                        }
                    }
                    if (!isOwner) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                                .body(Map.of("message", "You don't have permission to summarize this ticket."));
                    }
                }
            }
        }

        try {
            String summary = openAiSummarizeService.summarize(ticketData);

            // Persist summary to ticket in database if ticket ID exists
            if (ticketId != null) {
                ticketRepository.findById(ticketId).ifPresent(ticket -> {
                    ticket.setSummary(summary);
                    if (ticketData.getSymptoms() != null && !ticketData.getSymptoms().isBlank()) {
                        ticket.setSymptoms(ticketData.getSymptoms());
                    }
                    if (ticketData.getActionsTried() != null && !ticketData.getActionsTried().isBlank()) {
                        ticket.setActionsTried(ticketData.getActionsTried());
                    }
                    if (ticketData.getImpact() != null && !ticketData.getImpact().isBlank()) {
                        ticket.setImpact(ticketData.getImpact());
                    }
                    ticket.setUpdatedAt(LocalDateTime.now());
                    ticketRepository.save(ticket);
                });
            }

            return ResponseEntity.ok(new SummarizeResponse(summary));

        } catch (OpenAiSummarizeService.SummarizeNetworkException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(Map.of("message", "Connection failed. Please try again."));
        } catch (OpenAiSummarizeService.SummarizeServiceException e) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(Map.of("message", "Unable to generate summary right now. Please try again."));
        } catch (Exception e) {
            log.error("Unexpected error during ticket summarization: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message", "Unable to generate summary right now. Please try again."));
        }
    }
}
