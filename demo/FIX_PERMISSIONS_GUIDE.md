# Fix "Permission Denied for Schema Public" Error

## Problem
You're getting the error: `pq: permission denied for schema public`

This happens because your database user doesn't have CREATE privileges on the `public` schema.

## Solution Options

### Option 1: Run Permission Fix Script First (Recommended)

**Step 1: Fix Permissions**
1. In VS Code or Cloud SQL Studio, connect as the **postgres superuser**
2. Open `fix_permissions.sql`
3. Run it in the `postgres` database
4. This grants CREATE privileges to all users

**Step 2: Run Setup Script**
1. Now run `setup_database_improved.sql` with your regular user
2. It should work without permission errors

### Option 2: Use Postgres Superuser Directly

**If you have access to the postgres superuser account:**

1. Connect to Cloud SQL as the **postgres** user (superuser)
2. Select the `postgres` database
3. Run `setup_database_improved.sql` directly
4. The superuser has all necessary permissions

### Option 3: Grant Permissions via Cloud SQL Console

**Using Cloud SQL Admin:**

1. Go to [Cloud SQL Console](https://console.cloud.google.com/sql/instances)
2. Click on `screenflow-db` instance
3. Go to **"Users"** tab
4. Find your user or create a new one with proper permissions
5. Or use the **postgres** user (default superuser)

### Option 4: Run SQL Commands Manually

**In Cloud SQL Studio or VS Code (as postgres user):**

```sql
-- Grant CREATE privilege on public schema
GRANT CREATE ON SCHEMA public TO PUBLIC;

-- Grant ALL privileges on public schema  
GRANT ALL ON SCHEMA public TO PUBLIC;

-- Set default privileges for future tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO PUBLIC;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO PUBLIC;
```

Then run `setup_database_improved.sql`.

## Quick Fix Steps (VS Code)

1. **Connect as postgres superuser:**
   - In VS Code Database extension, make sure you're connected as `postgres` user
   - Or add a new connection with postgres credentials

2. **Run fix_permissions.sql:**
   - Right-click database → "New Query"
   - Open `fix_permissions.sql`
   - Copy/paste and run

3. **Run setup_database_improved.sql:**
   - Now run the main setup script
   - Should work without permission errors

## Verify Permissions

After running the fix, verify with:

```sql
-- Check schema permissions
SELECT 
    nspname as schema_name,
    nspacl as access_privileges
FROM pg_namespace
WHERE nspname = 'public';
```

## Common Issues

### Issue: "Must be owner of database"
**Solution**: You need to run as the postgres superuser or database owner.

### Issue: "Permission denied to grant"
**Solution**: Only superusers can grant permissions. Use the postgres account.

### Issue: "Role does not exist"
**Solution**: Make sure you're connected to the correct database and user.

## Files

- **`fix_permissions.sql`** - Run this first (as postgres superuser)
- **`setup_database_improved.sql`** - Run this after fixing permissions

## Next Steps

After fixing permissions:
1. ✅ Run `fix_permissions.sql` (as postgres user)
2. ✅ Run `setup_database_improved.sql` (as your user or postgres)
3. ✅ Verify with `verify_database.sql`

---

**Status**: Ready to fix permissions
**Order**: 1. fix_permissions.sql → 2. setup_database_improved.sql

