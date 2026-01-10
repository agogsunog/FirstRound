# Fix "Must be Owner of Table" Error

## Problem
You're getting: `pq: must be owner of table Assessment`

This happens when:
- Tables were created by one user (e.g., `postgres`)
- You're trying to insert data with a different user
- Foreign key constraints require table ownership

## Solution: Two Options

### Option 1: Fix Existing Tables (If Tables Already Created)

**If you already ran the CREATE TABLE statements:**

1. **Connect as postgres superuser**
2. **Run `fix_table_ownership.sql`**
   - This grants all privileges on existing tables
   - Makes tables accessible to all users
3. **Then run INSERT statements** with any user

### Option 2: Run Everything as Same User (Recommended)

**Best approach - use postgres superuser for everything:**

1. **Connect as postgres superuser** (not a regular user)
2. **Run `setup_database_improved.sql`** completely
   - Creates tables
   - Grants privileges (now included in script)
   - Inserts data
3. **All done in one go!**

## Quick Fix Steps

### Step 1: Fix Existing Tables (if already created)

**In VS Code or Cloud SQL Studio (as postgres user):**

1. Open `fix_table_ownership.sql`
2. Run it in the `postgres` database
3. This grants privileges on all existing tables

### Step 2: Insert Data

**Now you can run INSERT statements with any user:**

1. Run the INSERT statements from `setup_database_improved.sql`
2. Or run just the seed data section

## Alternative: Drop and Recreate (Fresh Start)

**If you want to start fresh:**

```sql
-- Run as postgres superuser
DROP TABLE IF EXISTS "Response" CASCADE;
DROP TABLE IF EXISTS "Report" CASCADE;
DROP TABLE IF EXISTS "Question" CASCADE;
DROP TABLE IF EXISTS "Candidate" CASCADE;
DROP TABLE IF EXISTS "Assessment" CASCADE;
DROP TABLE IF EXISTS "Admin" CASCADE;
DROP TABLE IF EXISTS "AuditLog" CASCADE;
```

Then run `setup_database_improved.sql` completely as postgres user.

## Why This Happens

1. **Tables created by postgres user** → postgres owns them
2. **You connect with different user** → no ownership
3. **Foreign keys/constraints** → require ownership to modify

## Files

- **`fix_table_ownership.sql`** - Fixes existing tables (run as postgres)
- **`setup_database_improved.sql`** - Complete setup (now includes GRANT statements)
- **`fix_permissions.sql`** - Fixes schema permissions (run first if needed)

## Recommended Workflow

**For new setup:**
1. Connect as **postgres superuser**
2. Run `fix_permissions.sql` (if needed)
3. Run `setup_database_improved.sql` completely
4. Done!

**For existing tables:**
1. Connect as **postgres superuser**
2. Run `fix_table_ownership.sql`
3. Run INSERT statements (seed data)
4. Done!

## Verify Fix

After running the fix, verify with:

```sql
-- Check table ownership
SELECT 
    tablename,
    tableowner
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY tablename;

-- Check privileges
SELECT 
    grantee,
    privilege_type
FROM information_schema.role_table_grants
WHERE table_schema = 'public'
AND table_name = 'Assessment';
```

---

**Status**: Ready to fix ownership
**Order**: 
1. `fix_table_ownership.sql` (as postgres) → 
2. Run INSERT statements (any user)

**OR**

Run `setup_database_improved.sql` completely as postgres user (recommended)

