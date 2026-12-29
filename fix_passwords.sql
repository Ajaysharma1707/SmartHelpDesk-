UPDATE users SET password_hash='$2a$10$MXXWjJkRzZvwb.nhrgfZc..7sntpZpLReZKxdA5/TIq3fQfb4fHjm' WHERE username IN ('admin','ajay','aswin','bhuvan','nathish');
DELETE FROM users WHERE username='_hg_';
SELECT username, role FROM users;
