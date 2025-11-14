# 🔐 How to Add Your Domain to Firebase

When sharing your app with friends, you **MUST** add your domain to Firebase Authorized Domains, otherwise authentication won't work.

## Quick Steps

### 1. Get Your Public URL
- If using **ngrok**: Copy the URL from ngrok (e.g., `abc123.ngrok.io`)
- If using **Vercel**: Use your Vercel domain (e.g., `your-app.vercel.app`)
- If using **local IP**: Use your IP address (e.g., `192.168.1.100`)

### 2. Add to Firebase

1. **Go to Firebase Console:**
   - Visit: https://console.firebase.google.com
   - Select your project

2. **Navigate to Authentication:**
   - Click "Authentication" in the left sidebar
   - Click "Settings" tab
   - Scroll to "Authorized domains"

3. **Add Your Domain:**
   - Click "Add domain" button
   - Enter your domain (e.g., `abc123.ngrok.io`)
   - **Important:** Don't include `http://` or `https://` - just the domain name
   - Click "Add"

4. **Save:**
   - The domain should appear in the list
   - Changes take effect immediately (no need to restart server)

### 3. Test
- Try accessing your app from the new domain
- Try logging in - it should work now!

---

## Common Domains

### ngrok
- Format: `abc123.ngrok.io` or `abc123.ngrok-free.app`
- **Note:** Free ngrok URLs change each restart
- **Solution:** Upgrade to ngrok Pro for permanent URLs

### Vercel
- Format: `your-app.vercel.app`
- **Note:** Permanent and free!

### Cloudflare Tunnel
- Format: `abc123.trycloudflare.com`
- **Note:** Free but URLs change on restart

### Local IP (Same WiFi only)
- Format: `192.168.1.100` (your local IP)
- **Note:** Only works on same network

---

## Troubleshooting

### "Invalid API Key" Error
- ✅ Make sure domain is added to Firebase Authorized Domains
- ✅ Restart your Next.js server after adding domain
- ✅ Check that you entered the domain correctly (no `http://` or `https://`)

### "Domain not authorized"
- ✅ Double-check the domain in Firebase Console
- ✅ Make sure you're using the exact domain (case-sensitive for some)
- ✅ Wait a few seconds for changes to propagate

### ngrok URL Changed
- ✅ Free ngrok URLs change each time you restart
- ✅ Add the new URL to Firebase each time
- ✅ Or upgrade to ngrok Pro for permanent URLs

---

## Pro Tips

1. **For Testing:** Use ngrok - it's the fastest setup
2. **For Production:** Deploy to Vercel - it's free and permanent
3. **For Team:** Use Cloudflare Tunnel - free with better performance than ngrok

---

## Need Help?

Check the main guide: `QUICK_SHARE_GUIDE.md` or `SHARE_WITH_FRIENDS.md`


