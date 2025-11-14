# 📱 Mobile Access Guide

## 🚀 Quick Start - Access on Mobile

### Option 1: Local Network (Same WiFi) - **EASIEST**

1. **Start the development server with network access:**
   ```bash
   npm run dev:network
   ```

2. **Find your computer's IP address:**
   - Your IP: `172.20.10.5` (already detected)
   - Or run: `ipconfig` (Windows) or `ifconfig` (Mac/Linux)

3. **Access on your mobile device:**
   - Make sure your phone is on the **same WiFi network**
   - Open your mobile browser
   - Go to: `http://172.20.10.5:3000`
   - Or: `http://YOUR_IP:3000`

4. **Update Firebase Authorized Domains:**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Select your project
   - Go to **Authentication** → **Settings** → **Authorized domains**
   - Click **Add domain**
   - Add: `172.20.10.5` (your IP address)
   - Save

---

### Option 2: ngrok (Access from Anywhere) - **BEST FOR TESTING**

#### Install ngrok:

1. **Download ngrok:**
   - Visit: https://ngrok.com/download
   - Or install via package manager:
     ```bash
     # Windows (via Chocolatey)
     choco install ngrok
     
     # Mac (via Homebrew)
     brew install ngrok/ngrok/ngrok
     
     # Or download from https://ngrok.com/download
     ```

2. **Sign up for free account:**
   - Go to: https://dashboard.ngrok.com/signup
   - Create a free account
   - Get your authtoken from the dashboard

3. **Configure ngrok:**
   ```bash
   ngrok config add-authtoken YOUR_AUTHTOKEN
   ```

#### Start ngrok:

1. **Start your Next.js app:**
   ```bash
   npm run dev
   ```

2. **In a new terminal, start ngrok:**
   ```bash
   ngrok http 3000
   ```

3. **Copy the ngrok URL:**
   - You'll see something like: `https://abc123.ngrok.io`
   - Copy this URL

4. **Update Firebase Authorized Domains:**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Select your project
   - Go to **Authentication** → **Settings** → **Authorized domains**
   - Click **Add domain**
   - Add your ngrok domain (e.g., `abc123.ngrok.io`)
   - Save

5. **Access on mobile:**
   - Open your mobile browser
   - Go to: `https://abc123.ngrok.io`
   - Works from anywhere! 🌍

---

## 🔧 Quick Script for ngrok

Create a file `start-ngrok.bat` (Windows) or `start-ngrok.sh` (Mac/Linux):

### Windows (`start-ngrok.bat`):
```batch
@echo off
echo Starting Next.js and ngrok...
start cmd /k "npm run dev"
timeout /t 3
start cmd /k "ngrok http 3000"
echo.
echo Next.js: http://localhost:3000
echo Check the ngrok terminal for your public URL
pause
```

### Mac/Linux (`start-ngrok.sh`):
```bash
#!/bin/bash
echo "Starting Next.js and ngrok..."
npm run dev &
sleep 3
ngrok http 3000
```

---

## 📝 Firebase Authorized Domains

Make sure to add these domains to Firebase:

1. **localhost** (already added)
2. **Your local IP** (e.g., `172.20.10.5`)
3. **Your ngrok URL** (if using ngrok, e.g., `abc123.ngrok.io`)

### Steps to add domains:
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Go to **Authentication** → **Settings**
4. Scroll to **Authorized domains**
5. Click **Add domain**
6. Enter the domain (without `http://` or `https://`)
7. Click **Add**

---

## 🎯 Current Setup

- **Local IP:** `172.20.10.5`
- **Port:** `3000`
- **Local URL:** `http://localhost:3000`
- **Network URL:** `http://172.20.10.5:3000`

---

## 🐛 Troubleshooting

### Can't access on mobile?
1. **Check firewall:** Make sure Windows Firewall allows port 3000
2. **Check WiFi:** Make sure phone and computer are on the same network
3. **Check IP:** Run `ipconfig` to verify your IP address
4. **Check port:** Make sure nothing else is using port 3000

### Firebase auth not working on mobile?
1. **Check authorized domains:** Make sure your IP/ngrok URL is added
2. **Check HTTPS:** ngrok provides HTTPS automatically, but local network uses HTTP
3. **Check console:** Open browser console on mobile to see errors

### ngrok not working?
1. **Check authtoken:** Make sure you've configured your authtoken
2. **Check account:** Free ngrok accounts have limitations
3. **Check URL:** ngrok URL changes each time (unless you have a paid plan)

---

## 📱 Testing on Mobile

1. **Open browser on your phone**
2. **Navigate to the URL** (local IP or ngrok)
3. **Test all features:**
   - Sign up / Sign in
   - Create circles
   - Create posts
   - Send messages
   - View profile
   - Update settings

---

## 🎉 Success!

Once set up, you can access your app from:
- ✅ Your computer: `http://localhost:3000`
- ✅ Your phone (same WiFi): `http://172.20.10.5:3000`
- ✅ Anywhere (ngrok): `https://abc123.ngrok.io`

---

## 📚 Additional Resources

- [ngrok Documentation](https://ngrok.com/docs)
- [Firebase Auth Setup](https://firebase.google.com/docs/auth)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
