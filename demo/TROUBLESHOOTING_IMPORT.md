# Troubleshooting: Import Completed But No Data

## Problem
The import job shows as "completed" but the database shows "Tables 0" - no tables were created.

## Possible Causes

1. **Wrong Database**: Import was run on a different database than you're viewing
2. **Silent Failure**: SQL executed but failed silently
3. **Permission Issues**: User doesn't have CREATE TABLE permissions
4. **Transaction Rollback**: SQL was executed in a transaction that rolled back

## Solution 1: Use VS Code Database Extension (Recommended)

Since you have VS Code with the PostgreSQL extension open:

### Step 1: Connect to the Correct Database
1. In VS Code, make sure you're connected to:
   - Instance: `screenflow-db`
   - Database: `postgres` (or `screenflow` if you created one)

### Step 2: Run SQL Manually
1. Right-click on the database connection → **"New Query"**
2. Open `setup_database_improved.sql` in VS Code
3. Copy the entire file content
4. Paste into the query editor
5. Click **"Run"** or press `Ctrl+Enter` (Windows/Linux) or `Cmd+Enter` (Mac)

### Step 3: Verify
Run this query:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;
```

You should see:
- Admin
- Assessment
- AuditLog
- Candidate
- Question
- Report
- Response

## Solution 2: Use Cloud SQL Studio

### Step 1: Open Cloud SQL Studio
1. Go to [Cloud SQL Console](https://console.cloud.google.com/sql/instances)
2. Click on `screenflow-db`
3. Click **"Open Cloud SQL Studio"** (or go to the "Databases" tab)

### Step 2: Select Database
1. Make sure you're in the **`postgres`** database (or your target database)
2. Click on the database name to select it

### Step 3: Run SQL
1. Click **"New Query"** or open the SQL editor
2. Copy the entire content of `setup_database_improved.sql`
3. Paste and click **"Run"**

## Solution 3: Use psql (Command Line)

If you have Cloud SQL Proxy set up:

```bash
# Connect via proxy
cloud_sql_proxy -instances=YOUR_PROJECT:REGION:screenflow-db=tcp:5432 &

# Import the file
psql -h localhost -U postgres -d postgres -f setup_database_improved.sql
```

## Verification Queries

After running the SQL, verify with these queries:

```sql
-- Check tables exist
SELECT 
    table_name,
    (SELECT COUNT(*) FROM information_schema.columns 
     WHERE table_name = t.table_name) as column_count
FROM information_schema.tables t
WHERE table_schema = 'public'
ORDER BY table_name;

-- Check admin user
SELECT COUNT(*) as admin_count FROM "Admin";

-- Check assessments
SELECT id, title, track FROM "Assessment";

-- Check questions
SELECT 
    a.title,
    COUNT(q.id) as question_count
FROM "Assessment" a
LEFT JOIN "Question" q ON q."assessmentId" = a.id
GROUP BY a.id, a.title
ORDER BY a.title;
```

## Why Use `setup_database_improved.sql`?

The improved version includes:
- ✅ `CREATE TABLE IF NOT EXISTS` - Won't fail if tables exist
- ✅ `CREATE INDEX IF NOT EXISTS` - Safe to re-run
- ✅ `DO $$ ... END $$` blocks for foreign keys - Prevents duplicate constraint errors
- ✅ Better error handling
- ✅ Can be run multiple times safely

## Common Issues

### Issue: "relation already exists"
**Solution**: The improved SQL uses `IF NOT EXISTS`, so this shouldn't happen. If it does, the tables were created successfully!

### Issue: "permission denied"
**Solution**: Make sure you're using a user with CREATE TABLE permissions. The default `postgres` user should work.

### Issue: "database does not exist"
**Solution**: 
1. Create the database first:
   ```sql
   CREATE DATABASE screenflow;
   ```
2. Then connect to it and run the setup script

### Issue: "syntax error"
**Solution**: Make sure you're using PostgreSQL 12+ (Cloud SQL uses PG 17, which is compatible)

## Quick Fix: Run Schema Only First

If you want to test step by step:

1. **First, create tables only:**
   ```sql
   -- Run just the CREATE TABLE statements from setup_database_improved.sql
   -- (lines 1-150 approximately)
   ```

2. **Verify tables exist:**
   ```sql
   SELECT COUNT(*) FROM information_schema.tables 
   WHERE table_schema = 'public';
   -- Should return 7
   ```

3. **Then add seed data:**
   ```sql
   -- Run the INSERT statements from setup_database_improved.sql
   -- (lines 200+)
   ```

## Next Steps After Successful Import

1. ✅ Verify tables exist (7 tables)
2. ✅ Verify data exists:
   - 1 Admin user
   - 4 Assessments
   - 32 Questions
3. ✅ Test Data Connect queries:
   ```bash
   npx firebase-tools dataconnect:execute dataconnect/queries/getAssessments.gql
   ```

---

**File to use**: `setup_database_improved.sql`
**Method**: VS Code Database Extension (easiest) or Cloud SQL Studio

