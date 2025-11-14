# 🔥 Firebase Setup Guide for nua

This guide will help you set up Firebase for the nua app after migrating from Supabase.

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** or **"Create a project"**
3. Enter project name: `nua` (or your preferred name)
4. Disable Google Analytics (optional, you can enable later)
5. Click **"Create project"**
6. Wait for the project to be created (30-60 seconds)

## Step 2: Enable Authentication

1. In your Firebase project, click **"Authentication"** in the left sidebar
2. Click **"Get started"**
3. Click on **"Sign-in method"** tab
4. Click on **"Email/Password"**
5. Enable **"Email/Password"** (toggle it on)
6. Click **"Save"**

## Step 3: Create Firestore Database

1. Click **"Firestore Database"** in the left sidebar
2. Click **"Create database"**
3. Select **"Start in test mode"** (for development)
   - **Important:** This allows read/write access for 30 days
   - For production, you'll need to set up proper security rules
4. Choose a location (select the region closest to your users)
5. Click **"Enable"**
6. Wait for Firestore to be created (30-60 seconds)

## Step 4: Enable Firebase Storage

1. Click **"Storage"** in the left sidebar
2. Click **"Get started"**
3. Select **"Start in test mode"** (for development)
4. Choose the same location as Firestore
5. Click **"Done"**
6. Wait for Storage to be created (30-60 seconds)

## Step 5: Get Firebase Configuration

1. Click the **gear icon** ⚙️ next to "Project Overview" in the left sidebar
2. Click **"Project settings"**
3. Scroll down to **"Your apps"** section
4. Click the **Web icon** `</>` (or "Add app" → Web)
5. Register your app:
   - App nickname: `nua-web` (or any name)
   - **Do NOT** check "Also set up Firebase Hosting" (we're using Vercel)
   - Click **"Register app"**
6. Copy the Firebase configuration object that looks like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

## Step 6: Update Environment Variables

1. Open your `.env.local` file in the project root
2. Replace the placeholder values with your actual Firebase config:

```env
# Firebase Authentication
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSy... (from apiKey)
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123

# Stripe (Payments) - Optional for now
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

# Stripe Price IDs (for subscriptions)
STRIPE_PRICE_BASIC=price_xxxxx
STRIPE_PRICE_PRO=price_xxxxx
STRIPE_PRICE_MAX=price_xxxxx

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Step 7: Set Up Firestore Security Rules (Development)

1. Go to **Firestore Database** → **Rules** tab
2. Replace the rules with this (for development):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read/write access to all documents for authenticated users
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

3. Click **"Publish"**

**⚠️ Important:** These rules allow any authenticated user to read/write all data. This is only for development. For production, implement proper security rules.

## Step 8: Set Up Storage Security Rules (Development)

1. Go to **Storage** → **Rules** tab
2. Replace the rules with this (for development):

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Allow authenticated users to read/write their own files
    match /posts/{userId}/{allPaths=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Allow read access to all authenticated users for posts
    match /posts/{allPaths=**} {
      allow read: if request.auth != null;
    }
  }
}
```

3. Click **"Publish"**

## Step 9: Restart Your Dev Server

1. Stop your current dev server (Ctrl+C)
2. Restart it:

```bash
npm run dev
```

## Step 10: Test the App

1. Go to `http://localhost:3000`
2. Try to sign up a new user
3. Complete onboarding and create a circle
4. Check Firebase Console → Firestore Database to see if data was created

## Troubleshooting

### Error: "Firebase: Error (auth/api-key-not-valid)"
- ✅ Check that all Firebase environment variables are set in `.env.local`
- ✅ Make sure variable names start with `NEXT_PUBLIC_`
- ✅ Restart your dev server after updating `.env.local`
- ✅ Verify the API key is correct in Firebase Console

### Error: "Permission denied" when creating circle
- ✅ Check Firestore security rules (should allow authenticated users)
- ✅ Make sure you're logged in
- ✅ Check browser console for detailed error messages

### Error: "Failed to create circle"
- ✅ Check browser console (F12) for the actual error
- ✅ Verify Firestore is enabled in Firebase Console
- ✅ Check that you're authenticated (user is logged in)
- ✅ Verify Firestore rules allow writes

### Data not appearing in Firestore
- ✅ Check Firestore Console → Data tab
- ✅ Refresh the page
- ✅ Check browser console for errors
- ✅ Verify you're looking at the correct Firestore database

## Next Steps

1. ✅ **Firebase Authentication** - Set up ✓
2. ✅ **Firestore Database** - Set up ✓
3. ✅ **Firebase Storage** - Set up ✓
4. ⏭️ **Test the app** - Create a user and circle
5. ⏭️ **Set up Stripe** (optional) - For subscription payments

## Production Security Rules

For production, you'll need more restrictive rules. Here's an example:

### Firestore Rules (Production):
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Profiles - users can read any profile, but only update their own
    match /profiles/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Circles - users can only access circles they're members of
    match /circles/{circleId} {
      allow read: if request.auth != null && 
        exists(/databases/$(database)/documents/circle_members/$(circleId + '_' + request.auth.uid));
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
        resource.data.owner_id == request.auth.uid;
    }
    
    // Add more rules for other collections...
  }
}
```

---

**Need Help?** Check the browser console (F12) for detailed error messages.




