# Install Firebase Data Connect Extension - Quick Guide

## Method 1: Install from VS Code (Recommended)

### Step 1: Open VS Code
1. Open Visual Studio Code
2. If you don't have it, download from: https://code.visualstudio.com/

### Step 2: Install Extension
1. Press `Cmd+Shift+X` (or View → Extensions)
2. Search for: **"Firebase Data Connect"**
3. Look for: **"Firebase Data Connect"** by Google
4. Click **Install**

### Step 3: Verify Installation
- You should see "Firebase Data Connect" in your installed extensions
- A Firebase icon should appear in the sidebar

---

## Method 2: Install via Command Line

If VS Code is installed but not in PATH:

```bash
# Find VS Code
/Applications/Visual\ Studio\ Code.app/Contents/Resources/app/bin/code --install-extension firebase.vscode-firebase-data-connect

# Or add to PATH first:
echo 'export PATH="/Applications/Visual Studio Code.app/Contents/Resources/app/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc

# Then install
code --install-extension firebase.vscode-firebase-data-connect
```

---

## Method 3: Manual Installation

1. Go to: https://marketplace.visualstudio.com/items?itemName=firebase.vscode-firebase-data-connect
2. Click **"Install"** button
3. It will open VS Code and install automatically

---

## After Installation

### 1. Reload VS Code
- Press `Cmd+Shift+P`
- Type: "Reload Window"
- Press Enter

### 2. Sign in to Firebase
- Click the Firebase icon in VS Code sidebar
- Click "Sign in with Google"
- Select your Firebase project

### 3. Initialize Data Connect

```bash
cd /Users/ankit41.gupta/Documents/repos/App/FirstRound/demo

# Make sure Firebase CLI is ready
npx firebase-tools login

# Initialize Data Connect
npx firebase-tools data-connect:init
```

---

## Verify Installation

After installing, you should see:

1. **Firebase icon** in VS Code sidebar
2. **Data Connect** option in Firebase menu
3. Ability to create `.gql` files with syntax highlighting

---

## Next Steps

Once extension is installed:

1. **Create Data Connect project structure**
2. **Define GraphQL schema** (based on your Prisma schema)
3. **Write queries** for your API endpoints
4. **Test locally** with pgLite
5. **Deploy** to Firebase

See `FIREBASE_DATA_CONNECT_SETUP.md` for detailed steps!

---

## Troubleshooting

### Extension not showing up?
- Restart VS Code
- Check VS Code version (needs 1.60+)
- Try installing from marketplace website

### Can't find Firebase icon?
- Press `Cmd+Shift+P`
- Type: "Firebase: Show"
- Or: View → Command Palette → "Firebase"

### Data Connect commands not available?
- Make sure you're logged in: `npx firebase-tools login`
- Check Firebase project is selected in VS Code

---

## Quick Test

After installation, try:

```bash
# Check if Data Connect is available
npx firebase-tools data-connect --help

# Should show Data Connect commands
```

If you see commands, you're ready to go! 🚀

