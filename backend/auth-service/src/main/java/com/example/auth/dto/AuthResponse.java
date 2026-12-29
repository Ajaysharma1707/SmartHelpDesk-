package com.example.auth.dto;

public class AuthResponse {
    private String token;
    private String tokenType = "Bearer";
    private String username;
    private String role;
    private String message;
    private String name;
    private String phone;
    private String department;
    private String status;

    public AuthResponse() {}

    public AuthResponse(String token, String username, String role, String message) {
        this.token = token;
        this.username = username;
        this.role = role;
        this.message = message;
    }

    public AuthResponse(String token, String username, String role, String message, String status) {
        this.token = token;
        this.username = username;
        this.role = role;
        this.message = message;
        this.status = status;
    }

    public AuthResponse(String token, String username, String role, String message, String name, String phone, String department) {
        this.token = token;
        this.username = username;
        this.role = role;
        this.message = message;
        this.name = name;
        this.phone = phone;
        this.department = department;
    }

    public AuthResponse(String token, String username, String role, String message, String name, String phone, String department, String status) {
        this.token = token;
        this.username = username;
        this.role = role;
        this.message = message;
        this.name = name;
        this.phone = phone;
        this.department = department;
        this.status = status;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getTokenType() { return tokenType; }
    public void setTokenType(String tokenType) { this.tokenType = tokenType; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
