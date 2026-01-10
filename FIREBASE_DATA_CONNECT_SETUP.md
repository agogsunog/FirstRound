# Firebase Data Connect Setup - ScreenFlow

Firebase Data Connect allows you to use PostgreSQL (Cloud SQL) with Firebase, which is perfect for this project!

---

## 📦 Step 1: Install VS Code Extension

### Option A: From VS Code Marketplace

1. Open VS Code
2. Press `Cmd+Shift+X` (Extensions)
3. Search for: **"Firebase Data Connect"**
4. Click **Install**

### Option B: Direct Install

```bash
# Open VS Code and install via command
code --install-extension firebase.vscode-firebase-data-connect
```

### Option C: Manual Install

1. Go to: https://marketplace.visualstudio.com/items?itemName=firebase.vscode-firebase-data-connect
2. Click "Install"
3. It will open VS Code and install

---

## 🔧 Step 2: Install Firebase Data Connect CLI

```bash
# Install globally
npm install -g firebase-tools@latest

# Verify installation
npx firebase-tools --version
```

---

## 🚀 Step 3: Initialize Firebase Data Connect

```bash
cd demo

# Make sure you're logged in
npx firebase-tools login

# Initialize Data Connect
npx firebase-tools data-connect:init

# Follow prompts:
# - Select your Firebase project
# - Choose PostgreSQL as database type
# - Select Cloud SQL instance (or create new)
```

---

## 📁 Step 4: Project Structure

After initialization, you'll have:

```
demo/
├── dataconnect/
│   ├── dataconnect.yaml      # Configuration
│   ├── schema/
│   │   └── schema.gql        # GraphQL schema
│   ├── connectors/
│   │   └── postgresql.yaml   # PostgreSQL connection
│   └── queries/
│       └── *.gql             # Data Connect queries
├── firebase.json
└── ...
```

---

## 🔌 Step 5: Configure PostgreSQL Connection

### For Cloud SQL

Edit `dataconnect/connectors/postgresql.yaml`:

```yaml
connectorId: postgresql
source:
  postgresql:
    connectionName: [PROJECT-ID]:[REGION]:[INSTANCE-NAME]
    database: [DATABASE-NAME]
    user: postgres
    password: [PASSWORD]
```

### For Local Development (pgLite)

Edit `dataconnect/connectors/postgresql.yaml`:

```yaml
connectorId: postgresql
source:
  postgresql:
    host: localhost
    port: 5432
    database: screenflow
    user: screenflow
    password: screenflow_secret
```

---

## 📊 Step 6: Create GraphQL Schema

Create `dataconnect/schema/schema.gql`:

```graphql
type Assessment @table(name: "assessments") {
  id: String! @id
  title: String!
  role: String!
  track: String!
  seniority: String!
  experience: String!
  timeMinutes: Int!
  description: String!
  skills: [String!]!
  status: String!
  passThreshold: Float!
  createdAt: DateTime!
  updatedAt: DateTime!
  questions: [Question!] @hasMany
  candidates: [Candidate!] @hasMany
}

type Question @table(name: "questions") {
  id: String! @id
  assessmentId: String!
  type: String!
  content: String!
  options: JSON
  correctAnswer: String
  rubric: String
  keyPoints: [String!]!
  starterCode: String
  language: String
  points: Int!
  orderIndex: Int!
  createdAt: DateTime!
  assessment: Assessment! @belongsTo
  responses: [Response!] @hasMany
}

type Candidate @table(name: "candidates") {
  id: String! @id
  assessmentId: String!
  name: String!
  email: String!
  phone: String!
  accessToken: String! @unique
  status: String!
  startedAt: DateTime
  submittedAt: DateTime
  timeRemaining: Int
  ipAddress: String
  userAgent: String
  createdAt: DateTime!
  assessment: Assessment! @belongsTo
  responses: [Response!] @hasMany
  report: Report @hasOne
}

type Response @table(name: "responses") {
  id: String! @id
  candidateId: String!
  questionId: String!
  answer: String
  codeSubmission: String
  language: String
  createdAt: DateTime!
  updatedAt: DateTime!
  candidate: Candidate! @belongsTo
  question: Question! @belongsTo
}

type Report @table(name: "reports") {
  id: String! @id
  candidateId: String! @unique
  mcqScore: Float!
  mcqTotal: Int!
  shortAnswerScore: Float!
  shortAnswerTotal: Int!
  codingScore: Float!
  codingTotal: Int!
  overallScore: Float!
  percentage: Float!
  passed: Boolean!
  grade: String!
  questionScores: JSON!
  aiFeedback: JSON
  generatedAt: DateTime!
  candidate: Candidate! @belongsTo
}
```

---

## 🔍 Step 7: Create Data Connect Queries

Create `dataconnect/queries/getAssessments.gql`:

```graphql
query GetAssessments {
  assessments(
    where: { status: { eq: "published" } }
    orderBy: { createdAt: DESC }
  ) {
    id
    title
    role
    track
    seniority
    experience
    timeMinutes
    description
    skills
  }
}
```

Create `dataconnect/queries/getAssessment.gql`:

```graphql
query GetAssessment($id: String!) {
  assessment(id: $id) {
    id
    title
    role
    track
    seniority
    experience
    timeMinutes
    description
    skills
    questions(orderBy: { orderIndex: ASC }) {
      id
      type
      content
      options
      starterCode
      language
      points
      orderIndex
    }
  }
}
```

---

## 🧪 Step 8: Test with Local pgLite

```bash
# Start local PostgreSQL (if not running)
docker run -d --name screenflow-db \
  -e POSTGRES_USER=screenflow \
  -e POSTGRES_PASSWORD=screenflow_secret \
  -e POSTGRES_DB=screenflow \
  -p 5432:5432 postgres:15-alpine

# Run Data Connect emulator
npx firebase-tools data-connect:emulators:start

# In another terminal, test queries
npx firebase-tools data-connect:query getAssessments
```

---

## 🚀 Step 9: Deploy to Firebase

```bash
# Deploy Data Connect schema and queries
npx firebase-tools data-connect:deploy

# Deploy everything
npx firebase-tools deploy
```

---

## 💻 Step 10: Use in Your Code

### Install Client SDK

```bash
npm install @firebase/data-connect
```

### Use in Next.js

Create `src/lib/dataConnect.ts`:

```typescript
import { getDataConnect } from '@firebase/data-connect';
import { getApp } from 'firebase/app';
import { getDataConnectConnector } from '@firebase/data-connect';

const app = getApp();
const connector = getDataConnectConnector(app);

export const dataConnect = {
  async getAssessments() {
    const result = await connector.query({
      queryName: 'GetAssessments',
    });
    return result.data;
  },
  
  async getAssessment(id: string) {
    const result = await connector.query({
      queryName: 'GetAssessment',
      variables: { id },
    });
    return result.data;
  },
};
```

---

## 📋 VS Code Extension Features

Once installed, you can:

1. **Schema Explorer**: View your GraphQL schema
2. **Query Editor**: Write and test queries
3. **Local Emulator**: Test against local pgLite
4. **Cloud SQL Connection**: Connect to production database
5. **Query Validation**: Auto-validate queries
6. **Type Generation**: Auto-generate TypeScript types

---

## 🔧 Configuration Files

### `dataconnect/dataconnect.yaml`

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
  source: schema/
connectorDirs:
  - connectors/
queryDirs:
  - queries/
```

---

## 🐛 Troubleshooting

### Extension Not Found
- Make sure VS Code is updated to latest version
- Try: `code --install-extension firebase.vscode-firebase-data-connect`

### Connection Failed
- Check PostgreSQL is running
- Verify connection string in `connectors/postgresql.yaml`
- For Cloud SQL, ensure instance is running

### Schema Errors
- Run: `npx firebase-tools data-connect:validate`
- Check GraphQL syntax

---

## 📚 Resources

- Firebase Data Connect Docs: https://firebase.google.com/docs/data-connect
- VS Code Extension: https://marketplace.visualstudio.com/items?itemName=firebase.vscode-firebase-data-connect
- GraphQL Schema Reference: https://firebase.google.com/docs/data-connect/graphql-schema

---

## ✅ Next Steps

1. Install VS Code extension
2. Initialize Data Connect
3. Create GraphQL schema from Prisma schema
4. Write queries for your API endpoints
5. Replace API routes with Data Connect queries
6. Deploy and test

This approach is much better than converting to Firestore! 🎉

