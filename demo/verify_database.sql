-- Quick Database Verification Script
-- Run this in VS Code Database Extension or Cloud SQL Studio
-- to check if tables and data exist

-- ============================================
-- 1. Check if tables exist
-- ============================================
SELECT 
    table_name,
    (SELECT COUNT(*) 
     FROM information_schema.columns 
     WHERE table_schema = 'public' 
     AND table_name = t.table_name) as column_count
FROM information_schema.tables t
WHERE table_schema = 'public'
ORDER BY table_name;

-- Expected result: 7 tables
-- Admin, Assessment, AuditLog, Candidate, Question, Report, Response

-- ============================================
-- 2. Check Admin user
-- ============================================
SELECT 
    COUNT(*) as admin_count,
    CASE 
        WHEN COUNT(*) > 0 THEN '✅ Admin user exists'
        ELSE '❌ No admin user found'
    END as status
FROM "Admin";

-- Expected: 1 admin user

-- ============================================
-- 3. Check Assessments
-- ============================================
SELECT 
    COUNT(*) as assessment_count,
    CASE 
        WHEN COUNT(*) = 4 THEN '✅ All assessments exist'
        WHEN COUNT(*) > 0 THEN '⚠️ Some assessments missing'
        ELSE '❌ No assessments found'
    END as status
FROM "Assessment";

-- Expected: 4 assessments

-- ============================================
-- 4. Check Questions
-- ============================================
SELECT 
    COUNT(*) as question_count,
    CASE 
        WHEN COUNT(*) = 32 THEN '✅ All questions exist'
        WHEN COUNT(*) > 0 THEN '⚠️ Some questions missing'
        ELSE '❌ No questions found'
    END as status
FROM "Question";

-- Expected: 32 questions

-- ============================================
-- 5. Detailed Assessment and Question Count
-- ============================================
SELECT 
    a.id,
    a.title,
    a.track,
    a.seniority,
    COUNT(q.id) as question_count,
    CASE 
        WHEN COUNT(q.id) = 8 THEN '✅'
        ELSE '⚠️'
    END as status
FROM "Assessment" a
LEFT JOIN "Question" q ON q."assessmentId" = a.id
GROUP BY a.id, a.title, a.track, a.seniority
ORDER BY a.track, a.seniority;

-- Expected: 4 assessments, each with 8 questions

-- ============================================
-- 6. Check Indexes
-- ============================================
SELECT 
    COUNT(*) as index_count
FROM pg_indexes
WHERE schemaname = 'public';

-- Expected: Multiple indexes (at least 15+)

-- ============================================
-- 7. Check Foreign Keys
-- ============================================
SELECT 
    COUNT(*) as foreign_key_count
FROM information_schema.table_constraints
WHERE constraint_type = 'FOREIGN KEY'
AND table_schema = 'public';

-- Expected: 5 foreign keys

-- ============================================
-- SUMMARY
-- ============================================
SELECT 
    (SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public') as total_tables,
    (SELECT COUNT(*) FROM "Admin") as admin_count,
    (SELECT COUNT(*) FROM "Assessment") as assessment_count,
    (SELECT COUNT(*) FROM "Question") as question_count,
    CASE 
        WHEN (SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public') = 7
         AND (SELECT COUNT(*) FROM "Admin") = 1
         AND (SELECT COUNT(*) FROM "Assessment") = 4
         AND (SELECT COUNT(*) FROM "Question") = 32
        THEN '✅ Database is properly set up!'
        ELSE '⚠️ Database setup incomplete - run setup_database_improved.sql'
    END as overall_status;

