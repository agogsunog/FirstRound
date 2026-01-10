-- Fix Table Ownership Issues
-- Run this as the postgres superuser AFTER tables are created
-- This grants ownership/privileges so any user can insert data
--
-- How to run:
-- 1. Connect as postgres superuser
-- 2. Run this script in the postgres database
-- 3. Then you can insert data with any user

-- Grant ALL privileges on all existing tables to PUBLIC (all users)
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO PUBLIC;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO PUBLIC;

-- Grant privileges on specific tables (if they exist)
DO $$
BEGIN
    -- Grant privileges on Assessment table
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'Assessment') THEN
        GRANT ALL PRIVILEGES ON TABLE "Assessment" TO PUBLIC;
        ALTER TABLE "Assessment" OWNER TO CURRENT_USER;
    END IF;
    
    -- Grant privileges on Question table
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'Question') THEN
        GRANT ALL PRIVILEGES ON TABLE "Question" TO PUBLIC;
        ALTER TABLE "Question" OWNER TO CURRENT_USER;
    END IF;
    
    -- Grant privileges on Candidate table
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'Candidate') THEN
        GRANT ALL PRIVILEGES ON TABLE "Candidate" TO PUBLIC;
        ALTER TABLE "Candidate" OWNER TO CURRENT_USER;
    END IF;
    
    -- Grant privileges on Response table
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'Response') THEN
        GRANT ALL PRIVILEGES ON TABLE "Response" TO PUBLIC;
        ALTER TABLE "Response" OWNER TO CURRENT_USER;
    END IF;
    
    -- Grant privileges on Report table
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'Report') THEN
        GRANT ALL PRIVILEGES ON TABLE "Report" TO PUBLIC;
        ALTER TABLE "Report" OWNER TO CURRENT_USER;
    END IF;
    
    -- Grant privileges on Admin table
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'Admin') THEN
        GRANT ALL PRIVILEGES ON TABLE "Admin" TO PUBLIC;
        ALTER TABLE "Admin" OWNER TO CURRENT_USER;
    END IF;
    
    -- Grant privileges on AuditLog table
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'AuditLog') THEN
        GRANT ALL PRIVILEGES ON TABLE "AuditLog" TO PUBLIC;
        ALTER TABLE "AuditLog" OWNER TO CURRENT_USER;
    END IF;
    
    RAISE NOTICE 'Table privileges granted successfully!';
END $$;

-- Alternative: Transfer ownership to a specific user (replace YOUR_USER with your username)
-- ALTER TABLE "Assessment" OWNER TO YOUR_USER;
-- ALTER TABLE "Question" OWNER TO YOUR_USER;
-- ALTER TABLE "Candidate" OWNER TO YOUR_USER;
-- ALTER TABLE "Response" OWNER TO YOUR_USER;
-- ALTER TABLE "Report" OWNER TO YOUR_USER;
-- ALTER TABLE "Admin" OWNER TO YOUR_USER;
-- ALTER TABLE "AuditLog" OWNER TO YOUR_USER;

