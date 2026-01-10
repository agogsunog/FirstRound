# 🔑 Get Cloud SQL Database Password

## The Problem

You're getting authentication errors because you need the **actual Cloud SQL database password**, not your Firebase or Google account password.

---

## 🎯 Solution: Get or Reset the Password

### Option 1: Check if Password is Saved (Google Cloud Console)

1. **Go to Cloud SQL Console:**
   ```
   https://console.cloud.google.com/sql/instances/screenflow-db?project=firstround-36ea6
   ```

2. **Check Connection Name:**
   - Look for: `firstround-36ea6:us-central1:screenflow-db`
   - Note the connection details

3. **Password is NOT shown** (for security), so you'll need to reset it

---

### Option 2: Reset the Password (Recommended)

**Via Google Cloud Console:**

1. Go to: https://console.cloud.google.com/sql/instances/screenflow-db/users?project=firstround-36ea6

2. Click on the **`postgres`** user (or create one if it doesn't exist)

3. Click **"Reset password"** or **"Change password"**

4. **Set a new password** (remember this one!)

5. **Save it securely** - you'll need it for the connection string

**Via gcloud CLI:**
```bash
gcloud sql users set-password postgres \
  --instance=screenflow-db \
  --password=[YOUR-NEW-PASSWORD]
```

---

### Option 3: Check if Instance Was Created with a Specific Password

If the instance was created recently, check:
- Any notes/documentation where you saved the password
- The person who created the instance
- Google Cloud Console → Cloud SQL → Instance → Users

---

## ✅ After Getting/Setting Password

### Step 1: Make sure Cloud SQL Proxy is running

**Terminal 1:**
```bash
cloud-sql-proxy firstround-36ea6:us-central1:screenflow-db
```

You should see:
```
Listening on 127.0.0.1:5432 for firstround-36ea6:us-central1:screenflow-db
Ready for new connections
```

### Step 2: Use the password in connection string

**Terminal 2:**
```bash
cd /Users/ankit41.gupta/Documents/repos/App/FirstRound/demo

# Replace [PASSWORD] with the actual password you set/reset
export DATABASE_URL="postgresql://postgres:[PASSWORD]@localhost:5432/screenflow"

# Test connection
npx prisma db execute --stdin <<< "SELECT 1;"

# If that works, run setup
./scripts/setup-cloud-sql.sh
```

---

## 🔒 Password Format in Connection String

**Important:** If your password contains special characters, you may need to URL-encode them:

| Character | URL-Encoded |
|-----------|-------------|
| `@` | `%40` |
| `#` | `%23` |
| `$` | `%24` |
| `%` | `%25` |
| `&` | `%26` |
| `+` | `%2B` |
| `=` | `%3D` |
| `?` | `%3F` |

**Example:**
- Password: `My@Pass#123`
- In connection string: `postgresql://postgres:My%40Pass%23123@localhost:5432/screenflow`

---

## 🚀 Quick Reset Script

If you want to reset the password via command line:

```bash
# Set a new password (replace with your desired password)
gcloud sql users set-password postgres \
  --instance=screenflow-db \
  --password="YourNewSecurePassword123!" \
  --project=firstround-36ea6

# Then use it
export DATABASE_URL="postgresql://postgres:YourNewSecurePassword123!@localhost:5432/screenflow"
```

---

## 🔍 Verify Connection

After setting the password, test it:

```bash
# Test connection (should return 1)
npx prisma db execute --stdin <<< "SELECT 1;"
```

If this works, the password is correct!

---

## 📝 Common Issues

### "Authentication failed"
- ✅ Password is incorrect
- ✅ Password needs URL encoding
- ✅ Wrong username (should be `postgres`)
- ✅ Proxy not running

### "Connection refused"
- ✅ Cloud SQL Proxy not running
- ✅ Wrong port (should be 5432)

### "Database does not exist"
- ✅ Database name should be `screenflow`
- ✅ May need to create database first

---

## 🎯 Recommended Steps

1. **Reset password** in Google Cloud Console (easiest)
2. **Start proxy** in Terminal 1
3. **Test connection** with new password
4. **Run setup script** once connection works

---

**Need help?** The password reset in Google Cloud Console is the most reliable method!
