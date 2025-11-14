# 🔧 Fix 404 Error on Mobile

## Problem
Getting 404 error when accessing `http://172.20.10.5:3000` on mobile.

## Solution

### Step 1: Restart Server with Network Access

**Stop the current server** (Ctrl+C in the terminal where it's running), then:

```bash
npm run dev:network
```

Or double-click: `start-mobile.bat`

This ensures the server listens on `0.0.0.0` (all network interfaces), not just `localhost`.

---

### Step 2: Check Windows Firewall

1. **Open Windows Defender Firewall:**
   - Press `Win + R`
   - Type: `wf.msc`
   - Press Enter

2. **Allow Node.js through firewall:**
   - Click "Allow an app or feature through Windows Defender Firewall"
   - Find "Node.js" in the list
   - Check both "Private" and "Public" boxes
   - If Node.js isn't listed, click "Allow another app" → Browse → Find `node.exe` (usually in `C:\Program Files\nodejs\`)
   - Add it and check both boxes

3. **Or create a firewall rule:**
   - Click "Inbound Rules" → "New Rule"
   - Select "Port" → Next
   - Select "TCP" → Specific local ports: `3000` → Next
   - Select "Allow the connection" → Next
   - Check all profiles → Next
   - Name: "Next.js Dev Server" → Finish

---

### Step 3: Verify IP Address

Run this command to get your current IP:
```bash
ipconfig | findstr /i "IPv4"
```

Make sure you're using the correct IP address.

---

### Step 4: Test Connection

1. **On your computer:**
   - Open browser
   - Go to: `http://172.20.10.5:3000`
   - Should work (if not, server isn't running with network access)

2. **On your phone (same WiFi):**
   - Open browser
   - Go to: `http://172.20.10.5:3000`
   - Should work now!

---

### Step 5: Alternative - Use ngrok (Bypasses Firewall)

If firewall is still blocking:

1. **Install ngrok:**
   - Download: https://ngrok.com/download
   - Extract and add to PATH

2. **Start ngrok:**
   ```bash
   ngrok http 3000
   ```

3. **Copy the ngrok URL** (e.g., `https://abc123.ngrok.io`)

4. **Use that URL on mobile** - works from anywhere!

5. **Add to Firebase:**
   - Go to Firebase Console
   - Authentication → Settings → Authorized domains
   - Add the ngrok domain (without https://)

---

## Quick Fix Commands

```bash
# Stop current server (Ctrl+C)

# Start with network access
npm run dev:network

# Or use the batch file
start-mobile.bat
```

---

## Common Issues

1. **404 on mobile but works on computer:**
   - Server not started with `-H 0.0.0.0`
   - Solution: Use `npm run dev:network`

2. **Connection refused:**
   - Firewall blocking
   - Solution: Allow Node.js through firewall

3. **Still 404:**
   - Wrong IP address
   - Solution: Check IP with `ipconfig`

4. **Works but can't login:**
   - Firebase domain not added
   - Solution: Add IP to Firebase Authorized Domains

---

## Your Current Setup

- **IP Address:** `172.20.10.5`
- **Port:** `3000`
- **URL:** `http://172.20.10.5:3000`

Make sure server is running with: `npm run dev:network`



