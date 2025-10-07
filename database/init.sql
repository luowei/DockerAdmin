-- Docker Admin Database Initialization
-- This file is automatically executed when the PostgreSQL container is first created

-- Create extensions if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Optionally create initial admin user (handled by application)
-- Just basic schema setup here

-- Set default permissions
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO dockeradmin;

-- Log initialization
DO $$
BEGIN
  RAISE NOTICE 'Database initialized successfully!';
END $$;
