# Firebase Data Connect - Quick Start Guide

✅ **Good news!** Firebase Data Connect is available in your Firebase CLI (v15.1.0)

---

## 🎯 What is Firebase Data Connect?

Firebase Data Connect lets you:
- ✅ Use **PostgreSQL** (Cloud SQL) with Firebase
- ✅ Write **GraphQL queries** instead of SQL
- ✅ **No need to migrate** from Prisma/PostgreSQL
- ✅ **Type-safe** queries with auto-generated SDKs
- ✅ Test locally with **pgLite** emulator

---

## 📦 Step 1: Install VS Code Extension

### In VS Code:
1. Open VS Code
2. Press `Cmd+Shift+X` (Extensions)
3. Search: **"Firebase Data Connect"**
4. Install by Google

**OR** open this link:
https://marketplace.visualstudio.com/items?itemName=firebase.vscode-firebase-data-connect

---

## 🚀 Step 2: Initialize Data Connect

```bash
cd /Users/ankit41.gupta/Documents/repos/App/FirstRound/demo

# Make sure you're logged in
npx firebase-tools login

# Initialize Data Connect
npx firebase-tools init dataconnect

# Follow prompts:
# - Select Firebase project (or create new)
# - Service ID: screenflow-dataconnect
# - Location: us-central1 (or your preferred region)
```

This creates:
```
demo/
└── dataconnect/
    ├── dataconnect.yaml
    ├── schema/
    │   └── schema.gql
    └── connectors/
        └── postgresql.yaml
```

---

## 🔌 Step 3: Configure PostgreSQL Connection

### Option A: Local Development (pgLite)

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

### Option B: Cloud SQL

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

---

## 📊 Step 4: Create GraphQL Schema

Edit `dataconnect/schema/schema.gql`:

```graphql
# Based on your Prisma schema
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
}

type Candidate @table(name: "candidates") {
  id: String! @id
  assessmentId: String!
  name: String!
  email: String! @unique
  phone: String!
  accessToken: String! @unique
  status: String!
  startedAt: DateTime
  submittedAt: DateTime
  timeRemaining: Int
  createdAt: DateTime!
  assessment: Assessment! @belongsTo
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

## 🔍 Step 5: Create Queries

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

## 🧪 Step 6: Test Locally with Emulator

```bash
# Setup emulator (first time)
npx firebase-tools setup:emulators:dataconnect

# Start emulator
npx firebase-tools emulators:start --only dataconnect

# In another terminal, test query
npx firebase-tools dataconnect:execute queries/getAssessments.gql GetAssessments
```

---

## 🚀 Step 7: Deploy to Firebase

```bash
# Deploy Data Connect service
npx firebase-tools deploy --only dataconnect

# Or deploy everything
npx firebase-tools deploy
```

---

## 💻 Step 8: Generate SDK and Use in Code

```bash
# Generate TypeScript SDK
npx firebase-tools dataconnect:sdk:generate

# This creates SDK files you can import
```

Then in your Next.js code:

```typescript
import { getDataConnect } from '@firebase/data-connect';
import { getApp } from 'firebase/app';

const app = getApp();
const dataConnect = getDataConnect(app);

// Use queries
const result = await dataConnect.query({
  queryName: 'GetAssessments',
});
```

---

## 📋 Available Commands

```bash
# List Data Connect services
npx firebase-tools dataconnect:services:list

# Execute a query
npx firebase-tools dataconnect:execute <file> <operation>

# Setup Cloud SQL
npx firebase-tools dataconnect:sql:setup

# Migrate schema
npx firebase-tools dataconnect:sql:migrate

# Generate SDK
npx firebase-tools dataconnect:sdk:generate

# SQL shell
npx firebase-tools dataconnect:sql:shell
```

---

## ✅ Next Steps

1. ✅ Install VS Code extension
2. ✅ Run `npx firebase-tools init dataconnect`
3. ✅ Configure PostgreSQL connection
4. ✅ Create GraphQL schema
5. ✅ Write queries
6. ✅ Test with emulator
7. ✅ Deploy to Firebase

---

## 🎯 Benefits Over Traditional Migration

- ✅ **Keep PostgreSQL** - No migration to Firestore
- ✅ **Keep Prisma** - Can still use Prisma alongside
- ✅ **GraphQL API** - Type-safe queries
- ✅ **Local Testing** - pgLite emulator
- ✅ **Auto SDK** - Generated TypeScript types

This is the **best way** to use Firebase with your existing PostgreSQL setup! 🚀

