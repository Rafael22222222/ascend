# 🚀 Quick Start: Access on Mobile

## ✅ Your Local IP Address
**172.20.10.5**

## 📱 Steps to Access on Mobile:

### 1. Start Dev Server (on your computer)
```bash
npm run dev:network
```

### 2. On Your Mobile Device
1. Make sure your phone is on the **same Wi-Fi network** as your computer
2. Open a web browser (Chrome, Safari, etc.)
3. Type in the address bar:
   ```
   http://172.20.10.5:3000
   ```
4. Press Enter/Go

### 3. That's it! 🎉
Your app should now load on your mobile device.

---

## ⚠️ Troubleshooting

### Can't connect?
1. **Check Windows Firewall:**
   - Go to Windows Defender Firewall
   - Click "Allow an app through firewall"
   - Find "Node.js" and check both "Private" and "Public"
   - Or temporarily disable firewall for testing

2. **Verify same network:**
   - Both devices must be on the same Wi-Fi
   - Check your phone's Wi-Fi settings

3. **Check dev server:**
   - Make sure you see: `- Local: http://0.0.0.0:3000` in terminal
   - If not, stop the server and restart with `npm run dev:network`

---

## 🌐 Need Access from Different Network?

If you want to access from a different network (or share with others), use **ngrok**:

1. **Install ngrok:**
   ```bash
   npm install -g ngrok
   ```

2. **Start your app:**
   ```bash
   npm run dev
   ```

3. **In a new terminal, run:**
   ```bash
   ngrok http 3000
   ```

4. **Copy the HTTPS URL** (e.g., `https://abc123.ngrok.io`)
5. **Use that URL on any device, anywhere!**

---

For more options, see `MOBILE_ACCESS.md`




