-- Reset passwords to 'password' for all kce.ac.in users and fix_passwords.sql targets
-- Fresh BCrypt hash for 'password': $2a$10$fxu4oBbqhDRKqerCJu8XM.RNia1oa3yDHnLXht8Dj1boy0bZOCm4S
UPDATE users 
SET password_hash = '$2a$10$fxu4oBbqhDRKqerCJu8XM.RNia1oa3yDHnLXht8Dj1boy0bZOCm4S'
WHERE email LIKE '%@kce.ac.in' OR id IN (26, 27, 28, 29);

-- Also fix testuser2 and other test accounts
UPDATE users 
SET password_hash = '$2a$10$fxu4oBbqhDRKqerCJu8XM.RNia1oa3yDHnLXht8Dj1boy0bZOCm4S',
    status = 'APPROVED'
WHERE username IN ('testuser2','testgw','testgw3','testemployee') OR email LIKE '%@example.com';

-- Approve hashtest user  
UPDATE users SET status = 'APPROVED' WHERE username = 'hashtest';

SELECT id, username, email, LEFT(password_hash,20) as pw_preview, status 
FROM users 
WHERE email LIKE '%@kce.ac.in' OR id IN (26,27,28,29,44) OR username IN ('testuser2','testemployee')
ORDER BY id;
