# 🚀 Quick Guide: Share Your App with Friends

## The Problem
Your friends can't access your app because they're on different networks. Local IPs (like `192.168.x.x`) only work on the same WiFi.

## ✅ Easiest Solution: Use ngrok

### Step 1: Install ngrok
Download from: https://ngrok.com/download
- Or install via: `npm install -g ngrok`

### Step 2: Set Up ngrok Authentication (IMPORTANT!)
**This is why you see "connecting" - ngrok needs authentication!**

1. Sign up for free account: https://dashboard.ngrok.com/signup
2. Get your authtoken: https://dashboard.ngrok.com/get-started/your-authtoken
3. Configure ngrok:
   ```bash
   ngrok config add-authtoken YOUR_AUTHTOKEN_HERE
   ```

### Step 3: Start your app
```bash
npm run dev:network
```
Wait until you see: `Ready - started server on 0.0.0.0:3000`

### Step 4: Start ngrok (in a new terminal)
```bash
ngrok http 3000
```
**Now it should show "online" instead of "connecting"!**

### Step 5: Copy the ngrok URL
You'll see something like:
```
Forwarding  https://abc123.ngrok.io -> http://localhost:3000
```

### Step 6: Add to Firebase
1. Go to: https://console.firebase.google.com
2. Select your project
3. Go to: Authentication → Settings → Authorized domains
4. Click "Add domain"
5. Add: `abc123.ngrok.io` (your ngrok domain)
6. Click "Save"

### Step 7: Share the URL!
Share `https://abc123.ngrok.io` with your friends - they can access it from anywhere!

---

## 🔧 Alternative: Use Helper Scripts

### Get your local IP (for same WiFi):
```bash
npm run share:local
```

### Auto-start with ngrok:
```bash
npm run share:ngrok
```

---

## 📝 Important Notes

1. **Free ngrok URLs change** each time you restart. For permanent URLs, upgrade to ngrok Pro or use Cloudflare Tunnel.

2. **Always add the domain to Firebase** - Firebase won't allow authentication from unauthorized domains.

3. **For production**, deploy to Vercel (free):
   ```bash
   npm install -g vercel
   vercel
   ```

---

## 🆘 Troubleshooting

**Friends see "Invalid API Key":**
- Add the ngrok domain to Firebase Authorized Domains
- Restart your Next.js server

**ngrok stuck on "connecting":**
- **Most common issue:** You need to authenticate ngrok first!
- Sign up at https://dashboard.ngrok.com/signup
- Get authtoken and run: `ngrok config add-authtoken YOUR_TOKEN`
- See `NGROK_SETUP.md` for detailed steps

**Can't connect:**
- Make sure `npm run dev:network` is running
- Check Windows Firewall allows Node.js
- Verify ngrok is running and shows "Forwarding" status

**Need help?** 
- Check `NGROK_SETUP.md` for ngrok authentication help
- Check `SHARE_WITH_FRIENDS.md` for detailed instructions

