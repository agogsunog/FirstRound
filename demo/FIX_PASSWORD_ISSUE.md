# 🔑 Fix Database Password Issue

## The Problem

You're getting `Authentication failed` because the Cloud SQL database password is incorrect or unknown.

---

## 🎯 Solution: Reset the Password

### Option 1: Using the Reset Script (Easiest)

```bash
cd /Users/ankit41.gupta/Documents/repos/App/FirstRound/demo
./scripts/reset-db-password.sh
```

This will:
1. Prompt you for a new password
2. Reset it in Cloud SQL
3. Show you the connection string to use

### Option 2: Via Google Cloud Console (Visual)

1. **Open Cloud SQL Console:**
   ```
   https://console.cloud.google.com/sql/instances/screenflow-db/users?project=firstround-36ea6
   ```

2. **Click on `postgres` user** (or create it if it doesn't exist)

3. **Click "Reset password"** or **"Change password"**

4. **Enter a new password** (remember this!)

5. **Save it**

### Option 3: Via gcloud CLI

```bash
gcloud sql users set-password postgres \
  --instance=screenflow-db \
  --password="YourNewPassword123!" \
  --project=firstround-36ea6
```

---

## ✅ After Resetting Password

### Step 1: Start Cloud SQL Proxy (Terminal 1)

```bash
cloud-sql-proxy firstround-36ea6:us-central1:screenflow-db
```

**Keep this running!**

### Step 2: Test Connection (Terminal 2)

```bash
cd /Users/ankit41.gupta/Documents/repos/App/FirstRound/demo

# Use the NEW password you just set
export DATABASE_URL="postgresql://postgres:[YOUR-NEW-PASSWORD]@localhost:5432/screenflow"

# Test it
./scripts/test-connection.sh
```

### Step 3: Setup Database

If the test passes:

```bash
./scripts/setup-cloud-sql.sh
```

---

## 🔒 Special Characters in Password

If your password has special characters, you may need to URL-encode them:

| Character | Use This Instead |
|-----------|------------------|
| `@` | `%40` |
| `#` | `%23` |
| `$` | `%24` |
| `%` | `%25` |
| `&` | `%26` |
| `+` | `%2B` |
| `=` | `%3D` |
| `?` | `%3F` |
| `/` | `%2F` |
| `:` | `%3A` |

**Example:**
- Password: `My@Pass#123`
- In connection string: `postgresql://postgres:My%40Pass%23123@localhost:5432/screenflow`

**Or use a simpler password** without special characters to avoid encoding issues.

---

## 🚀 Quick Fix Steps

1. **Reset password:**
   ```bash
   ./scripts/reset-db-password.sh
   ```

2. **Start proxy** (Terminal 1):
   ```bash
   cloud-sql-proxy firstround-36ea6:us-central1:screenflow-db
   ```

3. **Test and setup** (Terminal 2):
   ```bash
   export DATABASE_URL="postgresql://postgres:[NEW-PASSWORD]@localhost:5432/screenflow"
   ./scripts/test-connection.sh
   ./scripts/setup-cloud-sql.sh
   ```

---

## 🔍 Troubleshooting

### "Authentication failed" still occurs
- ✅ Make sure you're using the NEW password you just set
- ✅ Check if password needs URL encoding
- ✅ Verify proxy is running
- ✅ Try a simple password without special characters

### "Connection refused"
- ✅ Cloud SQL Proxy is not running
- ✅ Start it: `cloud-sql-proxy firstround-36ea6:us-central1:screenflow-db`

### "Database does not exist"
- ✅ Database name should be `screenflow`
- ✅ The setup script will create tables, but database should exist

---

## 💡 Recommended Password

For testing, use a simple password without special characters:
- ✅ Good: `ScreenFlow2024!`
- ✅ Good: `MySecurePass123`
- ❌ Avoid: `Pass@123#` (needs encoding)

---

**The easiest way:** Run `./scripts/reset-db-password.sh` and follow the prompts!
