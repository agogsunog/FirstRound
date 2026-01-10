# ✅ Cloud SQL Import - Fixed Instructions

## Problem Resolved
The error `column "passwordHash" of relation "admins" does not exist` occurred because:
1. The database schema wasn't created yet
2. Table names were incorrect (should be `"Admin"` not `admins`)

## Solution

### Option 1: Use Combined Setup File (Recommended)

**File**: `setup_database.sql` (includes schema + seed data)

1. **Open Cloud SQL Console**
   - Go to [Google Cloud Console](https://console.cloud.google.com/sql/instances)
   - Click on `screenflow-db` instance

2. **Import Combined File**
   - Click "Import data" button
   - Select `setup_database.sql` from your local machine
   - Choose your database (usually `postgres`)
   - Click "Import"

This will:
- ✅ Create all tables (Assessment, Question, Candidate, Response, Report, Admin, AuditLog)
- ✅ Create all indexes and foreign keys
- ✅ Insert seed data (admin user + 4 assessments + 32 questions)

### Option 2: Two-Step Import

**Step 1: Create Schema**
1. Import `schema.sql` first
   - This creates all tables, indexes, and foreign keys
   - Wait for import to complete

**Step 2: Import Seed Data**
2. Import `seed_data.sql` second
   - This inserts the admin user, assessments, and questions
   - Safe to re-run (uses `ON CONFLICT DO NOTHING`)

## Files Available

1. **`setup_database.sql`** ⭐ **Use this one!**
   - Combined schema + seed data
   - 807 lines
   - Import once and you're done

2. **`schema.sql`**
   - Database schema only (tables, indexes, foreign keys)
   - 189 lines
   - Run first if using two-step approach

3. **`seed_data.sql`**
   - Seed data only (admin + assessments + questions)
   - 619 lines
   - Run second if using two-step approach

## Verify Import

After importing, run these queries in Cloud SQL Studio:

```sql
-- Check tables exist
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
-- Should show: Admin, Assessment, AuditLog, Candidate, Question, Report, Response

-- Check admin
SELECT COUNT(*) FROM "Admin";  -- Should return 1

-- Check assessments
SELECT id, title, track FROM "Assessment";  -- Should return 4

-- Check questions
SELECT 
  a.title,
  COUNT(q.id) as question_count
FROM "Assessment" a
LEFT JOIN "Question" q ON q."assessmentId" = a.id
GROUP BY a.id, a.title
ORDER BY a.title;
-- Should show 8 questions per assessment
```

## Table Names (Important!)

Prisma uses **PascalCase** table names with quotes:
- ✅ `"Admin"` (not `admins`)
- ✅ `"Assessment"` (not `assessments`)
- ✅ `"Question"` (not `questions`)
- ✅ `"Candidate"` (not `candidates`)
- ✅ `"Response"` (not `responses`)
- ✅ `"Report"` (not `reports`)
- ✅ `"AuditLog"` (not `audit_logs`)

All seed files have been updated to use the correct table names.

## Troubleshooting

### Error: "relation does not exist"
- **Solution**: Import `schema.sql` first, or use `setup_database.sql`

### Error: "column does not exist"
- **Solution**: Make sure you imported the schema first. The seed file alone won't work.

### Error: "duplicate key value violates unique constraint"
- **Solution**: The seed data uses `ON CONFLICT DO NOTHING`, so it's safe to re-run. If you want to start fresh, drop and recreate tables.

### Error: "syntax error"
- **Solution**: Ensure you're using PostgreSQL 12+ (Cloud SQL uses PG 17, which is compatible)

## Next Steps

After successful import:

1. ✅ Verify data with SQL queries above
2. ✅ Test Data Connect queries:
   ```bash
   npx firebase-tools dataconnect:execute dataconnect/queries/getAssessments.gql
   ```
3. ✅ Test the application can fetch assessments
4. ✅ Test candidate registration flow

---

**Status**: ✅ Fixed and ready for import
**Recommended File**: `setup_database.sql` (all-in-one)

