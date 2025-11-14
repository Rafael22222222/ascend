# 🔧 ngrok Setup Guide - Fix "Connecting" Issue

## The Problem
If ngrok shows "connecting" but never connects, it's usually because:
1. **ngrok needs authentication** (most common)
2. **Next.js server isn't running** on port 3000
3. **Firewall blocking** the connection

## ✅ Solution: Set Up ngrok Authentication

### Step 1: Sign Up for Free ngrok Account
1. Go to: https://dashboard.ngrok.com/signup
2. Sign up with email (it's free!)
3. Verify your email

### Step 2: Get Your Authtoken
1. After signing up, go to: https://dashboard.ngrok.com/get-started/your-authtoken
2. Copy your authtoken (it looks like: `2abc123def456ghi789jkl012mno345pqr678stu`)

### Step 3: Configure ngrok
Open a new terminal and run:
```bash
ngrok config add-authtoken YOUR_AUTHTOKEN_HERE
```

Replace `YOUR_AUTHTOKEN_HERE` with the token you copied.

**Example:**
```bash
ngrok config add-authtoken 2abc123def456ghi789jkl012mno345pqr678stu
```

You should see: `Authtoken saved to configuration file`

### Step 4: Start Your Next.js Server
In one terminal, run:
```bash
npm run dev:network
```

Wait until you see: `Ready - started server on 0.0.0.0:3000`

### Step 5: Start ngrok (in a NEW terminal)
```bash
ngrok http 3000
```

Now you should see:
- **Session Status:** `online` ✅ (not "connecting")
- **Forwarding:** `https://abc123.ngrok.io -> http://localhost:3000`

---

## 🚀 Quick Setup Script

I've created a helper script. After setting up your authtoken, you can use:

**Windows:**
```bash
start-ngrok.bat
```

Or manually:
1. Terminal 1: `npm run dev:network`
2. Terminal 2: `ngrok http 3000`

---

## 🔍 Troubleshooting

### Still showing "connecting"?
1. **Check authtoken:**
   ```bash
   ngrok config check
   ```
   Should show your authtoken is configured

2. **Check Next.js is running:**
   - Open: http://localhost:3000
   - Should see your app (not "can't connect")

3. **Check firewall:**
   - Windows might block ngrok
   - Allow ngrok through Windows Firewall

4. **Try restarting:**
   - Close ngrok (Ctrl+C)
   - Restart: `ngrok http 3000`

### "Authtoken is invalid"?
- Make sure you copied the entire token
- No spaces before/after the token
- Token should be from: https://dashboard.ngrok.com/get-started/your-authtoken

### "Port 3000 is already in use"?
- Another app is using port 3000
- Stop it or use a different port: `ngrok http 3001` (and change Next.js port)

### Can't access ngrok web interface?
- Open: http://127.0.0.1:4040
- Shows tunnel status and requests

---

## 📝 Summary

**Before:** ngrok shows "connecting" (not authenticated)
**After:** ngrok shows "online" with forwarding URL ✅

**Key Steps:**
1. Sign up at https://dashboard.ngrok.com/signup
2. Get authtoken from dashboard
3. Run: `ngrok config add-authtoken YOUR_TOKEN`
4. Start Next.js: `npm run dev:network`
5. Start ngrok: `ngrok http 3000`

---

## 🎯 Alternative: Use Cloudflare Tunnel (No Signup Needed)

If ngrok is too complicated, try Cloudflare Tunnel:

1. **Download cloudflared:**
   - https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/install-and-setup/installation/

2. **Start Next.js:**
   ```bash
   npm run dev:network
   ```

3. **Start tunnel:**
   ```bash
   cloudflared tunnel --url http://localhost:3000
   ```

4. **Copy the URL** and add to Firebase!

---

## Need Help?

- ngrok docs: https://ngrok.com/docs
- ngrok dashboard: https://dashboard.ngrok.com
- Check `QUICK_SHARE_GUIDE.md` for other options


