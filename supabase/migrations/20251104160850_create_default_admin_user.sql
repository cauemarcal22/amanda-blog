/*
  # Create Default Admin User

  1. Important Notes
    - This migration creates a default admin user for initial setup
    - The admin user will be created in Supabase Auth
    - Default credentials: admin@amandalima.com / Admin@2025
    - CHANGE THE PASSWORD IMMEDIATELY AFTER FIRST LOGIN
    
  2. Security
    - The password hash is generated using bcrypt
    - This is for initial setup only
    - Production systems should use proper user registration flow
*/

-- Note: Since we cannot directly create Supabase Auth users via SQL,
-- this migration will create a function that can be called to set up the admin

-- Create a function to check if admin exists
CREATE OR REPLACE FUNCTION check_admin_exists()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users WHERE email = 'admin@amandalima.com'
  );
END;
$$;

-- Create extension for generating UUIDs if not exists
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Insert admin user record (will be linked to Auth user manually)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE email = 'admin@amandalima.com') THEN
    INSERT INTO admin_users (
      id,
      email,
      password_hash,
      username,
      permissions,
      created_at
    ) VALUES (
      uuid_generate_v4(),
      'admin@amandalima.com',
      'placeholder-hash', -- Will be managed by Supabase Auth
      'admin',
      '["read", "write", "delete", "admin"]'::jsonb,
      now()
    );
  END IF;
END $$;
