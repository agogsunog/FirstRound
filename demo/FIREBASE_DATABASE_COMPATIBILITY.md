# Firebase Database Compatibility Guide

## ✅ Current Setup - Firebase Compatible

### Database: PostgreSQL via Cloud SQL
- **Status**: ✅ Fully compatible with Firebase
- **Service**: Firebase Data Connect
- **Instance**: Cloud SQL PostgreSQL 15
- **Connection**: Configured in `dataconnect/connectors/connector.yaml`

### Schema Compatibility
- ✅ Prisma schema compatible with Cloud SQL
- ✅ GraphQL schema deployed to Firebase Data Connect
- ✅ All data types supported (String, Int, Float, Boolean, Timestamp, JSON)
- ✅ Relationships handled via foreign keys

---

## 🔧 Configuration Files

### 1. Firebase Data Connect (`dataconnect/dataconnect.yaml`)
```yaml
specVersion: 'v1alpha'
serviceId: screenflow-dataconnect
location: us-central1
schema:
  datasource:
    postgresql:
      database: screenflow
      cloudSql:
        instanceId: screenflow-db
```

### 2. PostgreSQL Connector (`dataconnect/connectors/connector.yaml`)
```yaml
connectorId: postgresql
source:
  postgresql:
    # For Cloud SQL (Firebase production)
    connectionName: ${DATACONNECT_CONNECTION_NAME}
    database: screenflow
    user: ${DATACONNECT_DB_USER:-postgres}
    password: ${DATACONNECT_DB_PASSWORD}
```

---

## 🚀 Deployment Steps

### Step 1: Set Environment Variables
```bash
export DATACONNECT_CONNECTION_NAME="[PROJECT-ID]:[REGION]:[INSTANCE-NAME]"
export DATACONNECT_DB_USER="postgres"
export DATACONNECT_DB_PASSWORD="[YOUR-PASSWORD]"
```

### Step 2: Deploy Data Connect
```bash
cd demo
npx firebase-tools deploy --only dataconnect
```

### Step 3: Verify Connection
```bash
# Test query
npx firebase-tools dataconnect:execute \
  dataconnect/queries/getAssessments.gql \
  GetAssessments
```

---

## 📊 Database Schema

### Tables (All Firebase Compatible)
- ✅ `Assessment` - Assessment definitions
- ✅ `Question` - Questions with JSON options
- ✅ `Candidate` - Candidate sessions
- ✅ `Response` - Candidate answers
- ✅ `Report` - Evaluation results
- ✅ `Admin` - Admin users
- ✅ `AuditLog` - Audit trail

### Data Types
- ✅ `String` - Text fields
- ✅ `Int` - Numbers
- ✅ `Float` - Decimals
- ✅ `Boolean` - True/false
- ✅ `Timestamp` - Dates (Firebase compatible)
- ✅ `JSON/JSONB` - Stored as String in GraphQL, JSONB in PostgreSQL

---

## 🔄 Migration Path

### From Local PostgreSQL to Cloud SQL

1. **Export local data:**
   ```bash
   pg_dump -h localhost -U screenflow screenflow > backup.sql
   ```

2. **Import to Cloud SQL:**
   ```bash
   # Use Cloud SQL Proxy or direct connection
   psql -h [CLOUD-SQL-IP] -U postgres -d screenflow < backup.sql
   ```

3. **Update connection:**
   - Update `connector.yaml` with Cloud SQL connection name
   - Redeploy Data Connect

---

## ✅ Compatibility Checklist

- [x] PostgreSQL 15 compatible
- [x] Cloud SQL instance configured
- [x] Firebase Data Connect schema deployed
- [x] GraphQL queries working
- [x] Prisma schema matches Cloud SQL
- [x] Environment variables configured
- [x] Connection string format correct
- [x] All data types supported

---

## 🐛 Troubleshooting

### Connection Issues
- Verify Cloud SQL instance is running
- Check connection name format: `[PROJECT]:[REGION]:[INSTANCE]`
- Verify firewall rules allow Firebase Data Connect

### Schema Mismatches
- Run `npx prisma db push` to sync schema
- Check GraphQL schema matches Prisma schema
- Verify all required fields are present

### Data Import Issues
- Use `setup_database_improved.sql` for initial setup
- Run `fix_permissions.sql` as postgres superuser
- Verify table ownership and permissions

---

## 📚 Resources

- [Firebase Data Connect Docs](https://firebase.google.com/docs/data-connect)
- [Cloud SQL for PostgreSQL](https://cloud.google.com/sql/docs/postgres)
- [Prisma with Cloud SQL](https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-google-cloud-sql)

---

**Last Updated**: 2026-01-09
**Status**: ✅ Fully Compatible with Firebase
