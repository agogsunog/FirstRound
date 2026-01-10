# Fix Cloud SQL Proxy Installation

## ❌ Error: `cloud-sql-proxy: command not found`

This means Cloud SQL Proxy is not installed. Here are **3 easy ways** to fix it:

---

## 🚀 Option 1: Install via Script (Easiest)

```bash
cd demo
./scripts/install-cloud-sql-proxy.sh
```

This will automatically:
- Try Homebrew first (if installed)
- Download and install manually if needed
- Set up the proxy in the right location

---

## 🍺 Option 2: Install via Homebrew

If you have Homebrew:

```bash
brew install cloud-sql-proxy
```

Then verify:
```bash
cloud-sql-proxy --version
```

---

## 📥 Option 3: Manual Download

**For Apple Silicon (M1/M2/M3):**
```bash
curl -o cloud-sql-proxy https://storage.googleapis.com/cloud-sql-connectors/cloud-sql-proxy/v2.8.0/cloud-sql-proxy.darwin.arm64
chmod +x cloud-sql-proxy
sudo mv cloud-sql-proxy /usr/local/bin/
```

**For Intel Mac:**
```bash
curl -o cloud-sql-proxy https://storage.googleapis.com/cloud-sql-connectors/cloud-sql-proxy/v2.8.0/cloud-sql-proxy.darwin.amd64
chmod +x cloud-sql-proxy
sudo mv cloud-sql-proxy /usr/local/bin/
```

---

## ✅ After Installation

Once installed, use it:

```bash
# Terminal 1: Start proxy
cloud-sql-proxy firstround-36ea6:us-central1:screenflow-db

# Terminal 2: Setup database
cd demo
export DATABASE_URL="postgresql://postgres:[PASSWORD]@localhost:5432/screenflow"
./scripts/setup-cloud-sql.sh
```

---

## 🔄 Alternative: Direct Connection (No Proxy Needed)

If you prefer not to use the proxy, connect directly:

### Step 1: Get Cloud SQL IP

1. Go to: https://console.cloud.google.com/sql/instances/screenflow-db?project=firstround-36ea6
2. Copy the **Public IP address**

### Step 2: Whitelist Your IP (if needed)

1. In Cloud SQL Console → **Connections** → **Authorized networks**
2. Click **Add network**
3. Add your current IP address
4. Save

### Step 3: Connect Directly

```bash
cd demo
export DATABASE_URL="postgresql://postgres:[PASSWORD]@[PUBLIC-IP]:5432/screenflow"
./scripts/setup-database-direct.sh
```

---

## 🎯 Quick Start (Recommended)

**Easiest approach - use the install script:**

```bash
cd demo
./scripts/install-cloud-sql-proxy.sh
```

Then:
```bash
# Terminal 1
cloud-sql-proxy firstround-36ea6:us-central1:screenflow-db

# Terminal 2
cd demo
export DATABASE_URL="postgresql://postgres:[PASSWORD]@localhost:5432/screenflow"
./scripts/setup-cloud-sql.sh
```

---

## ❓ Troubleshooting

### "Permission denied" when moving to /usr/local/bin
- Use `sudo` when prompted
- Or install to a directory in your PATH: `mv cloud-sql-proxy ~/bin/` (if ~/bin exists)

### "Command still not found" after installation
- Check PATH: `echo $PATH`
- Restart terminal
- Or use full path: `/usr/local/bin/cloud-sql-proxy`

### Connection timeout
- Check if Cloud SQL instance is running
- Verify connection string format
- Try direct connection method instead

---

**Choose the option that works best for you!** The install script (Option 1) is usually the easiest.
