UPDATE users SET password_hash='$2a$10$636nlu1mw.Yz09HMXuElz.eHp6IB2L9LTkhhJMDTPkUZaRY0uXnRm' WHERE id IN (26, 27, 28, 29);
SELECT id, username, LEFT(password_hash, 15) as pw_start FROM users WHERE id IN (26, 27, 28, 29);
