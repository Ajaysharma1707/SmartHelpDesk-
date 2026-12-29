-- Auth Service - Users Table Only (shared with user-service via same DB)
-- This migration manages the users table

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

-- Seed admin user (password: Admin@2025)
INSERT IGNORE INTO users (username, email, password_hash, role)
VALUES (
    'admin',
    'admin@smarthelpdesk.com',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'ROLE_ADMINISTRATOR'
);

-- Seed test users (password: password)
INSERT IGNORE INTO users (username, email, password_hash, role)
VALUES
    ('ajay',    'ajay@kce.ac.in',   '$2a$10$636nlu1mw.Yz09HMXuElz.eHp6IB2L9LTkhhJMDTPkUZaRY0uXnRm', 'ROLE_EMPLOYEE'),
    ('aswin',   'aswin@kce.ac.in',  '$2a$10$636nlu1mw.Yz09HMXuElz.eHp6IB2L9LTkhhJMDTPkUZaRY0uXnRm', 'ROLE_SUPPORT_AGENT'),
    ('bhuvan',  'bhuvan@kce.ac.in', '$2a$10$636nlu1mw.Yz09HMXuElz.eHp6IB2L9LTkhhJMDTPkUZaRY0uXnRm', 'ROLE_IT_MANAGER'),
    ('nathish', 'nathi@kce.ac.in',  '$2a$10$636nlu1mw.Yz09HMXuElz.eHp6IB2L9LTkhhJMDTPkUZaRY0uXnRm', 'ROLE_ADMINISTRATOR');
