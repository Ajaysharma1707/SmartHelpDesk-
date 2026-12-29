-- Add account status column to users table
ALTER TABLE users 
ADD COLUMN status VARCHAR(20) NOT NULL DEFAULT 'APPROVED';

-- Ensure all existing users are set to APPROVED
UPDATE users SET status = 'APPROVED' WHERE status IS NULL OR status = '';
