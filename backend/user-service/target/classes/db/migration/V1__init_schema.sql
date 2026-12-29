-- Smart Helpdesk - Initial Schema
-- Microservices: auth-service + user-service

-- ─── USERS TABLE (auth-service) ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    username     VARCHAR(50)  NOT NULL UNIQUE,
    email        VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role         VARCHAR(50)  NOT NULL DEFAULT 'ROLE_USER',
    created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_users_username (username),
    INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── TICKETS TABLE (user-service) ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS tickets (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    title       VARCHAR(150) NOT NULL,
    description TEXT         NOT NULL,
    status      VARCHAR(30)  NOT NULL DEFAULT 'OPEN',
    priority    VARCHAR(20)  NOT NULL DEFAULT 'MEDIUM',
    category    VARCHAR(50)  NULL,
    user_id     BIGINT       NULL,
    assigned_to BIGINT       NULL,
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME     NULL ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_tickets_user_id (user_id),
    INDEX idx_tickets_status (status),
    INDEX idx_tickets_priority (priority)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ─── SEED: DEFAULT ADMIN USER ─────────────────────────────────────────────────
-- Password: Admin@2025 (BCrypt encoded)
INSERT IGNORE INTO users (username, email, password_hash, role)
VALUES (
    'admin',
    'admin@smarthelpdesk.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'ROLE_ADMINISTRATOR'
);

-- ─── SEED: TEST USERS ─────────────────────────────────────────────────────────
-- Password: password (BCrypt encoded)
INSERT IGNORE INTO users (username, email, password_hash, role)
VALUES
    ('ajay', 'ajay@kce.ac.in', '$2a$10$636nlu1mw.Yz09HMXuElz.eHp6IB2L9LTkhhJMDTPkUZaRY0uXnRm', 'ROLE_EMPLOYEE'),
    ('aswin', 'aswin@kce.ac.in', '$2a$10$636nlu1mw.Yz09HMXuElz.eHp6IB2L9LTkhhJMDTPkUZaRY0uXnRm', 'ROLE_SUPPORT_AGENT'),
    ('bhuvan', 'bhuvan@kce.ac.in', '$2a$10$636nlu1mw.Yz09HMXuElz.eHp6IB2L9LTkhhJMDTPkUZaRY0uXnRm', 'ROLE_IT_MANAGER'),
    ('nathish', 'nathi@kce.ac.in', '$2a$10$636nlu1mw.Yz09HMXuElz.eHp6IB2L9LTkhhJMDTPkUZaRY0uXnRm', 'ROLE_ADMINISTRATOR');

-- ─── SEED: SAMPLE TICKETS ─────────────────────────────────────────────────────
INSERT IGNORE INTO tickets (id, title, description, status, priority, category, user_id)
VALUES
    (1, 'Laptop screen flickering after OS update', 'Screen flickers every 5-10 mins after Windows 11 KB5034441 update.', 'OPEN', 'HIGH', 'Hardware', 1),
    (2, 'VPN connection drops intermittently', 'Cisco AnyConnect VPN disconnects randomly every 20-45 mins on finance floor.', 'OPEN', 'CRITICAL', 'Network', 1),
    (3, 'Unable to access SharePoint portal', 'Access denied to HR SharePoint portal after department transfer.', 'RESOLVED', 'MEDIUM', 'Access', 1),
    (4, 'Outlook crashes on startup', 'Outlook 365 crashes within 5 seconds after PDF add-in installation.', 'IN_PROGRESS', 'HIGH', 'Software', 1),
    (5, 'Teams audio not working in meetings', 'No audio output during Teams meetings. Speakers work in other apps.', 'OPEN', 'MEDIUM', 'Software', 1);
