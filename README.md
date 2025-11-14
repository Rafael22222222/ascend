# 🪞 nua — Your Private World

A private social media web app for people who value **intimacy, privacy, and control**.

## Features

- ✅ **Invite-Only Circles** — Create private spaces with unique invite codes
- ✅ **Private Feed** — Share photos, videos, and messages within your circles
- ✅ **Encrypted Chat** — 1:1 and group messaging within circles
- ✅ **Anti-Screenshot Protection** — Browser-based screenshot detection
- ✅ **Subscription Tiers** — Free, Basic, Pro, and Max plans
- ✅ **Minimal Design** — Clean, distraction-free interface

## Tech Stack

- **Frontend:** Next.js 14, React, TypeScript, Tailwind CSS
- **Authentication:** Firebase Auth
- **Backend:** Supabase (Database, Realtime, Storage)
- **Payments:** Stripe
- **Hosting:** Vercel

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Firebase account (for authentication)
- Supabase account (for database and storage)
- Stripe account (for payments)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd nua3
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
   ```env
   # Firebase
   NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

   # Supabase (for database and storage)
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

   # Stripe
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
   STRIPE_SECRET_KEY=your_stripe_secret_key
   STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

   # App
   NEXT_PUBLIC_APP_URL=http://localhost:3000
   ```

4. **Set up Firebase Authentication**
   
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project or use an existing one
   - Enable Email/Password authentication:
     - Go to Authentication → Sign-in method
     - Enable "Email/Password" provider
   - Get your Firebase config:
     - Go to Project Settings → General
     - Scroll down to "Your apps" and add a web app if you haven't
     - Copy the Firebase config values to your `.env.local`

5. **Set up Supabase Database**
   
   Run the SQL migrations in `supabase/migrations.sql` to create the necessary tables:
   - `profiles`
   - `circles`
   - `circle_members`
   - `posts`
   - `reactions`
   - `messages`
   - `subscriptions`
   
   **Note:** The `user_id` fields in Supabase will store Firebase UIDs.

6. **Set up Supabase Storage**
   
   Create a storage bucket named `posts` for media uploads:
   - Go to Supabase Dashboard → Storage
   - Create bucket: `posts`
   - Set it to private (not public)

7. **Run the development server**
   ```bash
   npm run dev
   ```

8. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## Database Schema

The app uses the following main tables:

- **profiles** — User profile information
- **circles** — Private circles/groups
- **circle_members** — Membership relationship between users and circles
- **posts** — Posts shared within circles
- **reactions** — Emoji reactions on posts
- **messages** — Chat messages within circles
- **subscriptions** — User subscription tiers

## Project Structure

```
nua3/
├── app/                    # Next.js app directory
│   ├── auth/              # Authentication pages
│   ├── feed/              # Main feed page
│   ├── chat/              # Chat page
│   ├── profile/           # Profile page
│   ├── subscription/      # Subscription management
│   └── api/               # API routes
├── components/            # React components
├── lib/                   # Utility functions
│   ├── supabase/          # Supabase client setup
│   └── utils.ts           # Helper functions
└── public/                # Static assets
```

## Subscription Tiers

| Tier | Price | Invites | Features |
|------|-------|---------|----------|
| Free | $0 | 3 users | Basic feed + chat |
| Basic | $4.99/mo | 10 users | Add stories + custom themes |
| Pro | $9.99/mo | 25 users | Enhanced media limits |
| Max | $19.99/mo | 100 users | Priority support + max storage |

## Security Features

- **Encryption:** All media files are stored encrypted
- **Anti-Screenshot:** Browser-based detection of screenshot attempts
- **Access Control:** Users can revoke access to circles at any time
- **Private URLs:** No public access to media files

## Development

### Build for Production

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

## Deployment

1. **Deploy to Vercel**
   - Connect your GitHub repository
   - Add environment variables in Vercel dashboard
   - Deploy automatically on push

2. **Configure Supabase**
   - Update CORS settings to allow your domain
   - Set up RLS (Row Level Security) policies

3. **Set up Stripe Webhooks**
   - Point webhook endpoint to `/api/stripe/webhook`
   - Handle subscription events

## Contributing

This is a private project. For questions or issues, please contact the maintainer.

## License

Private - All rights reserved

---

**nua** — A digital sanctuary for authentic connection.

