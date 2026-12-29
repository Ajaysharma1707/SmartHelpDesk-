package com.example.user.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public class SummarizeRequest {

    private TicketData ticket;

    public SummarizeRequest() {}

    public SummarizeRequest(TicketData ticket) {
        this.ticket = ticket;
    }

    public TicketData getTicket() {
        return ticket;
    }

    public void setTicket(TicketData ticket) {
        this.ticket = ticket;
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class TicketData {
        private String id;
        private String assignedTo;
        private String title;
        private String description;
        private String symptoms;
        private String actionsTried;
        private String impact;
        private String status;
        private List<String> comments;

        public TicketData() {}

        public String getId() { return id; }
        public void setId(String id) { this.id = id; }

        public String getAssignedTo() { return assignedTo; }
        public void setAssignedTo(String assignedTo) { this.assignedTo = assignedTo; }

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }

        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }

        public String getSymptoms() { return symptoms; }
        public void setSymptoms(String symptoms) { this.symptoms = symptoms; }

        public String getActionsTried() { return actionsTried; }
        public void setActionsTried(String actionsTried) { this.actionsTried = actionsTried; }

        public String getImpact() { return impact; }
        public void setImpact(String impact) { this.impact = impact; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }

        public List<String> getComments() { return comments; }
        public void setComments(List<String> comments) { this.comments = comments; }
    }
}
