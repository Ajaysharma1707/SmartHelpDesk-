-- SmartHelpDesk Database Setup Script
-- Run: mysql -u root -p microservices_db < setup_db.sql

CREATE DATABASE IF NOT EXISTS microservices_db 
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE microservices_db;

-- ─── USERS TABLE ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    username     VARCHAR(50)  NOT NULL,
    email        VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role         VARCHAR(50)  NOT NULL DEFAULT 'ROLE_USER',
    status       VARCHAR(20)  NOT NULL DEFAULT 'APPROVED',
    name         VARCHAR(100) NULL,
    phone        VARCHAR(20)  NULL,
    department   VARCHAR(100) NULL,
    created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_active  DATETIME     NULL,
    last_activity_type VARCHAR(80) NULL,
    last_activity_details TEXT NULL,
    last_login   DATETIME     NULL,
    last_logout  DATETIME     NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_username (username),
    UNIQUE KEY uk_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── TICKETS TABLE ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tickets (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    title       VARCHAR(150) NOT NULL,
    description TEXT         NOT NULL,
    status      VARCHAR(30)  NOT NULL DEFAULT 'OPEN',
    priority    VARCHAR(20)  NOT NULL DEFAULT 'MEDIUM',
    category    VARCHAR(50)  NULL,
    user_id     BIGINT       NULL,
    assigned_to BIGINT       NULL,
    agent       VARCHAR(255) NULL,
    employee    VARCHAR(255) NULL,
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME     NULL ON UPDATE CURRENT_TIMESTAMP,
    assigned_at DATETIME     NULL,
    resolved_at DATETIME     NULL,
    PRIMARY KEY (id),
    INDEX idx_tickets_user_id (user_id),
    INDEX idx_tickets_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── TICKET ASSIGNMENTS TABLE ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS ticket_assignments (
    id                 BIGINT AUTO_INCREMENT PRIMARY KEY,
    ticket_id          BIGINT NOT NULL,
    assigned_to        BIGINT NULL,
    assignee_name      VARCHAR(100) NULL,
    assigned_by        VARCHAR(100) NOT NULL,
    assigned_at        DATETIME NOT NULL,
    unassigned_at      DATETIME NULL,
    reassigned_from    VARCHAR(100) NULL,
    reassignment_reason TEXT NULL,
    INDEX idx_ta_ticket_id (ticket_id),
    INDEX idx_ta_assigned_to (assigned_to)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SELECT 'Database setup complete!' AS status;
SELECT COUNT(*) AS total_users FROM users;
SELECT COUNT(*) AS total_tickets FROM tickets;
