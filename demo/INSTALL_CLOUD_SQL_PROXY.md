# Install Cloud SQL Proxy

## 🚀 Quick Install (macOS)

### Option 1: Using Homebrew (Easiest)

```bash
brew install cloud-sql-proxy
```

### Option 2: Manual Download

```bash
# For Apple Silicon (M1/M2/M3)
curl -o cloud-sql-proxy https://storage.googleapis.com/cloud-sql-connectors/cloud-sql-proxy/v2.8.0/cloud-sql-proxy.darwin.arm64
chmod +x cloud-sql-proxy
sudo mv cloud-sql-proxy /usr/local/bin/

# For Intel Mac
curl -o cloud-sql-proxy https://storage.googleapis.com/cloud-sql-connectors/cloud-sql-proxy/v2.8.0/cloud-sql-proxy.darwin.amd64
chmod +x cloud-sql-proxy
sudo mv cloud-sql-proxy /usr/local/bin/
```

### Option 3: Using gcloud (if gcloud is installed)

```bash
gcloud components install cloud-sql-proxy
```

---

## ✅ Verify Installation

```bash
cloud-sql-proxy --version
```

---

## 🔧 Usage

```bash
cloud-sql-proxy firstround-36ea6:us-central1:screenflow-db
```

This will start the proxy on `localhost:5432` by default.

---

## 🔄 Alternative: Direct Connection (No Proxy Needed)

If you can't install the proxy, you can connect directly to Cloud SQL:

1. **Get Cloud SQL IP Address**
   - Go to: https://console.cloud.google.com/sql/instances/screenflow-db?project=firstround-36ea6
   - Copy the "Public IP address"

2. **Whitelist Your IP** (if needed)
   - In Cloud SQL Console → Connections → Authorized networks
   - Add your current IP address

3. **Connect Directly**
   ```bash
   export DATABASE_URL="postgresql://postgres:[PASSWORD]@[PUBLIC-IP]:5432/screenflow"
   ```

---

## 📝 Next Steps After Installation

Once installed, run:

```bash
# Terminal 1: Start proxy
cloud-sql-proxy firstround-36ea6:us-central1:screenflow-db

# Terminal 2: Setup database
cd demo
export DATABASE_URL="postgresql://postgres:[PASSWORD]@localhost:5432/screenflow"
./scripts/setup-cloud-sql.sh
```
