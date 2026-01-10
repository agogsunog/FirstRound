-- Fix Permissions for Cloud SQL
-- Run this FIRST as the postgres superuser (or Cloud SQL admin)
-- This grants necessary permissions to create tables in the public schema
--
-- How to run:
-- 1. Connect to Cloud SQL as the postgres superuser
-- 2. Select the 'postgres' database (or your target database)
-- 3. Run this script
-- 4. Then run setup_database_improved.sql

-- Grant CREATE privilege on public schema to all users
GRANT CREATE ON SCHEMA public TO PUBLIC;

-- Grant ALL privileges on public schema
GRANT ALL ON SCHEMA public TO PUBLIC;

-- Set default privileges for future tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO PUBLIC;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO PUBLIC;

-- Verify permissions (optional - run this to check)
-- SELECT 
--     nspname as schema_name,
--     nspacl as access_privileges
-- FROM pg_namespace
-- WHERE nspname = 'public';

-- Success message
DO $$
BEGIN
    RAISE NOTICE 'Permissions granted successfully! You can now run setup_database_improved.sql';
END $$;

