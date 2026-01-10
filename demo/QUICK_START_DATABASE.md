# ✅ Cloud SQL Proxy - Quick Start

## 🎉 Installation Complete!

Cloud SQL Proxy is now installed and ready to use.

---

## 🚀 Next Steps

### Step 1: Start the Proxy (Terminal 1)

```bash
cloud-sql-proxy firstround-36ea6:us-central1:screenflow-db
```

This will:
- Connect to your Cloud SQL instance
- Create a secure tunnel on `localhost:5432`
- Keep running until you stop it (Ctrl+C)

**Leave this terminal running!**

### Step 2: Setup Database (Terminal 2)

Open a **new terminal window** and run:

```bash
cd /Users/ankit41.gupta/Documents/repos/App/FirstRound/demo
export DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@localhost:5432/screenflow"
./scripts/setup-cloud-sql.sh
```

**Replace `[YOUR-PASSWORD]` with your actual Cloud SQL database password.**

---

## 📝 What the Setup Script Does

1. ✅ Creates all database tables
2. ✅ Seeds database with QnA training questions
3. ✅ Sets up admin user

---

## 🔍 Verify It's Working

After starting the proxy, you should see:
```
Listening on 127.0.0.1:5432 for firstround-36ea6:us-central1:screenflow-db
Ready for new connections
```

---

## ⚠️ Important Notes

- **Keep Terminal 1 running** - The proxy must stay active
- **Use Terminal 2** for database operations
- **Password**: Use your Cloud SQL database password (not Firebase password)

---

## 🔄 Alternative: Direct Connection

If you prefer not to use the proxy, see `FIX_CLOUD_SQL_PROXY.md` for direct connection instructions.

---

**Ready to start?** Run the commands above in two separate terminals!
