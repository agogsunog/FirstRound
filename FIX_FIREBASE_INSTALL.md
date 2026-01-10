# Fix Firebase Tools Installation Error

## Problem
```
EACCES: permission denied, mkdir '/usr/local/lib/node_modules/firebase-tools'
```

This happens because you don't have write permissions to `/usr/local/lib/node_modules/`.

---

## ✅ Solution 1: Use npx (No Installation Needed) - RECOMMENDED

**Best option** - No global install required!

```bash
# Just use npx - it downloads and runs firebase-tools automatically
npx firebase-tools login
npx firebase-tools init
npx firebase-tools deploy
```

Or create an alias for convenience:

```bash
# Add to ~/.zshrc or ~/.bash_profile
alias firebase='npx firebase-tools'

# Then reload
source ~/.zshrc  # or source ~/.bash_profile

# Now you can use:
firebase login
firebase init
```

---

## ✅ Solution 2: Fix npm Permissions (Proper Way)

### Step 1: Create a directory for global packages

```bash
mkdir ~/.npm-global
```

### Step 2: Configure npm to use the new directory

```bash
npm config set prefix '~/.npm-global'
```

### Step 3: Add to your PATH

```bash
# For zsh (default on macOS)
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.zshrc
source ~/.zshrc

# OR for bash
echo 'export PATH=~/.npm-global/bin:$PATH' >> ~/.bash_profile
source ~/.bash_profile
```

### Step 4: Install firebase-tools

```bash
npm install -g firebase-tools
```

### Step 5: Verify

```bash
firebase --version
```

---

## ✅ Solution 3: Use sudo (Quick but Not Recommended)

**Warning:** Using sudo can cause security issues. Only use if other methods don't work.

```bash
sudo npm install -g firebase-tools
```

Then verify:
```bash
firebase --version
```

---

## ✅ Solution 4: Use Homebrew (macOS)

If you have Homebrew installed:

```bash
brew install firebase-cli
```

Then verify:
```bash
firebase --version
```

---

## 🎯 Recommended: Use npx (Solution 1)

For Firebase deployment, you can use npx without installing:

```bash
# Login
npx firebase-tools login

# Initialize project
cd demo
npx firebase-tools init

# Deploy
npx firebase-tools deploy
```

Or create a simple script:

```bash
# Create firebase.sh
cat > firebase.sh << 'EOF'
#!/bin/bash
npx firebase-tools "$@"
EOF

chmod +x firebase.sh

# Use it
./firebase.sh login
```

---

## 🔍 Verify Installation

After any solution, verify it works:

```bash
firebase --version
# Should show: firebase-tools@12.x.x

firebase login
# Should open browser for authentication
```

---

## 📝 Quick Commands Reference

Once installed (using any method above):

```bash
# Login to Firebase
firebase login

# Initialize project
cd demo
firebase init

# Deploy
firebase deploy

# Deploy only hosting
firebase deploy --only hosting

# Deploy only functions
firebase deploy --only functions
```

---

## 🆘 Still Having Issues?

If none of the above work:

1. **Check Node.js version:**
   ```bash
   node --version  # Should be 18+
   ```

2. **Check npm version:**
   ```bash
   npm --version
   ```

3. **Try using npx (always works):**
   ```bash
   npx firebase-tools --version
   ```

