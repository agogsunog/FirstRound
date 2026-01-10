# Cloud SQL Seed Data Import Instructions

## Overview
The `seed_data.sql` file contains all the initial data needed for ScreenFlow:
- 1 Admin user (email: `admin@screenflow.com`, password: `admin123`)
- 4 Assessments (FE SDE-2, FE SDE-3, BE SDE-2, BE SDE-3)
- 32 Questions total (8 questions per assessment)

## Prerequisites
1. Cloud SQL instance `screenflow-db` must be running
2. Database schema must be created (via Prisma migrations or manual SQL)
3. You must have access to Cloud SQL (via Cloud Console or `gcloud` CLI)

## Import Methods

### Method 1: Cloud SQL Console (Recommended)

1. **Open Cloud SQL Console**
   - Go to [Google Cloud Console](https://console.cloud.google.com/sql/instances)
   - Select your project
   - Click on `screenflow-db` instance

2. **Import Data**
   - Click on the "Import data" button (as shown in the UI)
   - Choose "Import from local file"
   - Select `seed_data.sql` from your local machine
   - Select the database name (usually `postgres` or the database name you created)
   - Click "Import"

3. **Verify Import**
   - Go to Cloud SQL Studio
   - Run: `SELECT COUNT(*) FROM assessments;` (should return 4)
   - Run: `SELECT COUNT(*) FROM questions;` (should return 32)
   - Run: `SELECT COUNT(*) FROM admins;` (should return 1)

### Method 2: Using `gcloud` CLI

```bash
# Set your project
gcloud config set project YOUR_PROJECT_ID

# Import the SQL file
gcloud sql import sql screenflow-db \
  gs://YOUR_BUCKET_NAME/seed_data.sql \
  --database=postgres

# Note: You'll need to upload seed_data.sql to a GCS bucket first
```

### Method 3: Using `psql` (if you have Cloud SQL Proxy set up)

```bash
# Connect via Cloud SQL Proxy
cloud_sql_proxy -instances=YOUR_PROJECT:REGION:screenflow-db=tcp:5432 &

# Import the file
psql -h localhost -U postgres -d postgres -f seed_data.sql
```

### Method 4: Direct Connection (if authorized IP is configured)

```bash
# Connect directly
psql -h YOUR_INSTANCE_IP -U postgres -d postgres -f seed_data.sql
```

## Verify the Import

After importing, verify the data:

```sql
-- Check admin user
SELECT id, email, name FROM admins;

-- Check assessments
SELECT id, title, track, seniority FROM assessments;

-- Check questions count per assessment
SELECT 
  a.title,
  COUNT(q.id) as question_count
FROM assessments a
LEFT JOIN questions q ON q."assessmentId" = a.id
GROUP BY a.id, a.title
ORDER BY a.title;

-- Should return:
-- Frontend Developer Assessment: 8 questions
-- Backend Developer Assessment: 8 questions
-- Senior Frontend Developer Assessment: 8 questions
-- Senior Backend Developer Assessment: 8 questions
```

## Troubleshooting

### Error: "relation does not exist"
- **Solution**: The database schema hasn't been created yet. Run Prisma migrations first:
  ```bash
  cd demo
  npx prisma migrate deploy
  ```

### Error: "duplicate key value violates unique constraint"
- **Solution**: The data already exists. The SQL uses `ON CONFLICT DO NOTHING`, so it's safe to re-run, but you may want to clear existing data first.

### Error: "permission denied"
- **Solution**: Ensure your Cloud SQL user has INSERT permissions. The default `postgres` user should have these permissions.

### Error: "syntax error at or near..."
- **Solution**: Check that you're using PostgreSQL 17 (as shown in Cloud SQL). The SQL file is compatible with PostgreSQL 12+.

## What's Included in seed_data.sql

1. **Admin User**
   - Email: `admin@screenflow.com`
   - Password: `admin123` (bcrypt hashed)
   - Name: `Admin User`

2. **Assessments** (4 total)
   - `fe-sde2`: Frontend Developer Assessment (Mid-level)
   - `be-sde2`: Backend Developer Assessment (Mid-level)
   - `fe-sde3`: Senior Frontend Developer Assessment
   - `be-sde3`: Senior Backend Developer Assessment

3. **Questions** (32 total, 8 per assessment)
   - Each assessment has: 5 MCQ + 2 Short Answer + 1 Coding task
   - All questions include rubrics, key points, and scoring

## Next Steps

After importing the seed data:
1. Test the Data Connect queries:
   ```bash
   npx firebase-tools dataconnect:execute dataconnect/queries/getAssessments.gql
   ```

2. Verify the application can connect and fetch assessments

3. Test candidate registration and assessment flow

## File Location

The seed file is located at:
```
demo/seed_data.sql
```

File size: ~619 lines
Generated: Automatically from Prisma seed data

