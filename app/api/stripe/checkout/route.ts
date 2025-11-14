import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { db } from '@/lib/firebase/config';
import { COLLECTIONS } from '@/lib/firebase/firestore';
import { doc, getDoc, updateDoc, setDoc, Timestamp } from 'firebase/firestore';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
});

export async function POST(request: NextRequest) {
  try {
    const { tier, userId } = await request.json();

    if (!tier || !['basic', 'pro', 'max'].includes(tier)) {
      return NextResponse.json({ error: 'Invalid tier' }, { status: 400 });
    }

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    const prices: Record<string, string> = {
      basic: process.env.STRIPE_PRICE_BASIC!,
      pro: process.env.STRIPE_PRICE_PRO!,
      max: process.env.STRIPE_PRICE_MAX!,
    };

    // Get or create Stripe customer
    const subscriptionRef = doc(db, COLLECTIONS.SUBSCRIPTIONS, userId);
    const subscriptionDoc = await getDoc(subscriptionRef);
    
    let customerId = subscriptionDoc.data()?.stripe_customer_id;

    if (!customerId) {
      const customer = await stripe.customers.create({
        metadata: {
          userId,
        },
      });
      customerId = customer.id;

      // Update subscription with customer ID
      if (subscriptionDoc.exists()) {
        await updateDoc(subscriptionRef, {
          stripe_customer_id: customerId,
          updated_at: Timestamp.now(),
        });
      } else {
        await setDoc(subscriptionRef, {
          user_id: userId,
          tier: 'free',
          stripe_customer_id: customerId,
          stripe_subscription_id: null,
          status: 'active',
          current_period_end: null,
          created_at: Timestamp.now(),
          updated_at: Timestamp.now(),
        });
      }
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: prices[tier],
          quantity: 1,
        },
      ],
      mode: 'subscription',
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/subscription?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/subscription?canceled=true`,
      metadata: {
        userId,
        tier,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}




