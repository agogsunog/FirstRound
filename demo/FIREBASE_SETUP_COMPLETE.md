# Firebase Data Connect - Complete Setup Guide

## ✅ What's Been Set Up

1. ✅ **Data Connect Structure** - Created `dataconnect/` directory
2. ✅ **GraphQL Schema** - Converted from Prisma schema
3. ✅ **PostgreSQL Connector** - Configured for local and Cloud SQL
4. ✅ **Initial Queries** - Created `getAssessments` and `getAssessment`
5. ✅ **Firebase Config** - Updated `firebase.json`

---

## 🚀 Next Steps to Complete Migration

### Step 1: Create Firebase Project (if not exists)

```bash
# Go to: https://console.firebase.google.com
# Click "Add project"
# Name: screenflow (or your preferred name)
# Enable Google Analytics (optional)
```

### Step 2: Link Firebase Project

```bash
cd demo

# Link to your Firebase project
npx firebase-tools use --add

# Select your project from the list
# Or create new: npx firebase-tools projects:create screenflow
```

### Step 3: Set Up Cloud SQL (For Production)

**Option A: Create via Firebase Console**
1. Go to: https://console.firebase.google.com/project/[PROJECT-ID]/dataconnect
2. Click "Create Data Connect service"
3. Follow prompts to create Cloud SQL instance

**Option B: Create via Google Cloud Console**
1. Go to: https://console.cloud.google.com/sql/instances
2. Create PostgreSQL instance
3. Note the connection name

**Update `dataconnect/connectors/connector.yaml`:**
```yaml
connectorId: postgresql
source:
  postgresql:
    connectionName: [PROJECT-ID]:[REGION]:[INSTANCE-NAME]
    database: screenflow
    user: postgres
    password: [YOUR-PASSWORD]
```

### Step 4: Test Locally with pgLite

```bash
# Start local PostgreSQL (if not running)
docker start screenflow-db || docker run -d --name screenflow-db \
  -e POSTGRES_USER=screenflow \
  -e POSTGRES_PASSWORD=screenflow_secret \
  -e POSTGRES_DB=screenflow \
  -p 5432:5432 postgres:15-alpine

# Start Data Connect emulator
npx firebase-tools emulators:start --only dataconnect

# In another terminal, test query
npx firebase-tools dataconnect:execute dataconnect/queries/getAssessments.gql GetAssessments
```

### Step 5: Deploy Schema to Cloud SQL

```bash
# Setup Cloud SQL (first time)
npx firebase-tools dataconnect:sql:setup

# Migrate schema
npx firebase-tools dataconnect:sql:migrate

# This will create tables in Cloud SQL based on your GraphQL schema
```

### Step 6: Deploy Data Connect Service

```bash
# Deploy Data Connect
npx firebase-tools deploy --only dataconnect

# Or deploy everything
npx firebase-tools deploy
```

### Step 7: Generate SDK

```bash
# Generate TypeScript SDK for your app
npx firebase-tools dataconnect:sdk:generate

# This creates SDK files you can import in your Next.js app
```

### Step 8: Use in Your Code

Install Firebase SDK:

```bash
npm install firebase @firebase/data-connect
```

Create `src/lib/firebase.ts`:

```typescript
import { initializeApp } from 'firebase/app';
import { getDataConnect } from '@firebase/data-connect';
import { getDataConnectConnector } from '@firebase/data-connect';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  // ... other config from Firebase Console
};

const app = initializeApp(firebaseConfig);
export const dataConnect = getDataConnectConnector(app);
```

Update API routes to use Data Connect:

```typescript
// src/app/api/assessments/route.ts
import { dataConnect } from '@/lib/firebase';

export async function GET() {
  const result = await dataConnect.query({
    queryName: 'GetAssessments',
  });
  return Response.json(result.data);
}
```

---

## 📁 Project Structure

```
demo/
├── dataconnect/
│   ├── dataconnect.yaml          # ✅ Created
│   ├── schema/
│   │   └── schema.gql            # ✅ Created (from Prisma)
│   ├── connectors/
│   │   └── connector.yaml        # ✅ Created
│   └── queries/
│       ├── getAssessments.gql    # ✅ Created
│       └── getAssessment.gql     # ✅ Created
├── firebase.json                  # ✅ Updated
└── .dataconnectignore            # ✅ Created
```

---

## 🔧 Configuration Files

### `dataconnect/dataconnect.yaml`
- Service ID: `screenflow-dataconnect`
- Location: `us-central1`
- Schema source: `schema/`
- Connectors: `connectors/`
- Queries: `queries/`

### `dataconnect/connectors/connector.yaml`
- Currently configured for **local PostgreSQL**
- Update for Cloud SQL when deploying

---

## 📊 Available Queries

### ✅ Created:
1. **GetAssessments** - List all published assessments
2. **GetAssessment** - Get assessment with questions

### 🔄 To Create (Mutations):
- `registerCandidate` - Create new candidate
- `saveResponse` - Save candidate response
- `submitAssessment` - Submit and create report
- `getReports` - Admin: Get all reports

**Note:** Mutations need to be defined in the schema with `@mutation` directive.

---

## 🧪 Testing

### Local Testing:
```bash
# Start emulator
npx firebase-tools emulators:start --only dataconnect

# Test query
npx firebase-tools dataconnect:execute \
  dataconnect/queries/getAssessments.gql \
  GetAssessments
```

### Production Testing:
```bash
# After deployment, test with:
npx firebase-tools dataconnect:execute \
  dataconnect/queries/getAssessments.gql \
  GetAssessments \
  --project [PROJECT-ID]
```

---

## 🐛 Troubleshooting

### Error: "connector.yaml not found"
- ✅ Fixed: Renamed `postgresql.yaml` → `connector.yaml`

### Error: "Schema validation failed"
- Check GraphQL syntax in `schema.gql`
- Ensure all types match PostgreSQL table structure

### Error: "Connection failed"
- Verify PostgreSQL is running
- Check connection details in `connector.yaml`
- For Cloud SQL, ensure instance is running

### Error: "API not enabled"
- The CLI will auto-enable required APIs
- Or enable manually in Google Cloud Console

---

## 📋 Deployment Checklist

- [ ] Firebase project created
- [ ] Project linked (`firebase use`)
- [ ] Cloud SQL instance created (for production)
- [ ] `connector.yaml` updated with Cloud SQL details
- [ ] Schema validated (`dataconnect:sql:diff`)
- [ ] Schema migrated to Cloud SQL (`dataconnect:sql:migrate`)
- [ ] Data Connect deployed (`deploy --only dataconnect`)
- [ ] SDK generated (`dataconnect:sdk:generate`)
- [ ] Frontend updated to use Data Connect
- [ ] Tested locally with emulator
- [ ] Tested in production

---

## 🎯 Next Actions

1. **Create Firebase Project** (if needed)
2. **Link Project**: `npx firebase-tools use --add`
3. **Set Up Cloud SQL** (for production)
4. **Deploy Schema**: `npx firebase-tools dataconnect:sql:migrate`
5. **Deploy Service**: `npx firebase-tools deploy --only dataconnect`
6. **Generate SDK**: `npx firebase-tools dataconnect:sdk:generate`
7. **Update Code**: Replace API routes with Data Connect queries

---

## 💡 Tips

- **Keep Prisma**: You can use both Prisma and Data Connect
- **Gradual Migration**: Migrate API routes one by one
- **Local First**: Test with emulator before deploying
- **Type Safety**: Generated SDK provides TypeScript types

---

## 📚 Resources

- Firebase Data Connect Docs: https://firebase.google.com/docs/data-connect
- GraphQL Schema Reference: https://firebase.google.com/docs/data-connect/graphql-schema
- VS Code Extension: Install "Firebase Data Connect" extension

---

**Status:** ✅ Foundation complete! Ready for Firebase project setup and deployment.

