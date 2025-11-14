# nua Setup Guide

## Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   
   Create a `.env.local` file with the following variables:
   ```env
   # Firebase
   NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

   # Supabase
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

3. **Set up Firebase Authentication**
   
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create a new project or use an existing one
   - Enable Email/Password authentication:
     - Go to Authentication → Sign-in method
     - Enable "Email/Password" provider
   - Get your Firebase config:
     - Go to Project Settings → General
     - Scroll down to "Your apps" and add a web app if you haven't
     - Copy the Firebase config values to your `.env.local`

4. **Set up Supabase**
   
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to SQL Editor and run the migration file: `supabase/migrations.sql`
   - Go to Storage and create a bucket named `posts` (set to private)
   - Copy your Supabase URL and anon key to `.env.local`
   
   **Important:** The database uses Firebase UIDs for `user_id` fields, so make sure your Supabase RLS policies work with Firebase authentication.

4. **Set up Stripe** (optional, for subscriptions)
   
   - Create a Stripe account at [stripe.com](https://stripe.com)
   - Create products and prices for Basic ($4.99), Pro ($9.99), and Max ($19.99) plans
   - Copy the price IDs to `.env.local`:
     ```
     STRIPE_PRICE_BASIC=price_xxxxx
     STRIPE_PRICE_PRO=price_xxxxx
     STRIPE_PRICE_MAX=price_xxxxx
     ```
   - Set up webhook endpoint: `https://yourdomain.com/api/stripe/webhook`
   - Copy webhook secret to `.env.local`

6. **Run the development server**
   ```bash
   npm run dev
   ```

7. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## Authentication Flow

The app uses **Firebase Authentication** for user sign-in/sign-up, but stores user data in **Supabase**. When a user signs up:

1. Firebase creates the authentication account
2. The app creates a profile record in Supabase using the Firebase UID
3. All subsequent database queries use the Firebase UID to identify users

## Database Setup

The migration file (`supabase/migrations.sql`) creates:
- All necessary tables
- Indexes for performance
- Row Level Security (RLS) policies
- Triggers for updated_at timestamps

## Storage Setup

1. Go to Supabase Dashboard → Storage
2. Create a new bucket named `posts`
3. Set it to **Private** (not public)
4. Configure RLS policies if needed

## Stripe Setup

1. Create products in Stripe Dashboard:
   - Basic Plan: $4.99/month
   - Pro Plan: $9.99/month
   - Max Plan: $19.99/month

2. Create prices for each product (recurring monthly)

3. Set up webhook:
   - Endpoint URL: `https://yourdomain.com/api/stripe/webhook`
   - Events to listen for:
     - `checkout.session.completed`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`

## Troubleshooting

### "Invalid invite code" error
- Make sure the database migration ran successfully
- Check that circles table exists and has invite_code column

### "Storage bucket not found" error
- Create the `posts` bucket in Supabase Storage
- Make sure it's set to private

### Authentication issues
- Verify Firebase config values are correct in `.env.local`
- Verify Supabase URL and keys are correct in `.env.local`
- **Note:** Since we're using Firebase Auth, Supabase RLS policies that rely on `auth.uid()` won't work automatically. You may need to adjust RLS policies or use service role key for authenticated requests.

### Stripe webhook not working
- Make sure webhook secret is correct
- Verify endpoint URL is accessible
- Check Stripe dashboard for webhook delivery logs

## Next Steps

- Customize the design in `app/globals.css`
- Add more features as needed
- Deploy to Vercel for production

