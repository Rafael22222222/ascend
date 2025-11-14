import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { db } from '@/lib/firebase/config';
import { COLLECTIONS } from '@/lib/firebase/firestore';
import { doc, updateDoc, getDocs, getDoc, setDoc, query, where, collection, Timestamp } from 'firebase/firestore';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
});

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature')!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  // Handle the event
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId;
      const tier = session.metadata?.tier;

      if (userId && tier) {
        const subscriptionRef = doc(db, COLLECTIONS.SUBSCRIPTIONS, userId);
        const subscriptionDoc = await getDoc(subscriptionRef);
        
        if (subscriptionDoc.exists()) {
          await updateDoc(subscriptionRef, {
            tier: tier,
            status: 'active',
            stripe_subscription_id: session.subscription as string,
            updated_at: Timestamp.now(),
          });
        } else {
          await setDoc(subscriptionRef, {
            user_id: userId,
            tier: tier,
            status: 'active',
            stripe_subscription_id: session.subscription as string,
            stripe_customer_id: session.customer as string,
            current_period_end: null,
            created_at: Timestamp.now(),
            updated_at: Timestamp.now(),
          });
        }
      }
      break;
    }

    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId = subscription.customer as string;

      // Find subscription by customer ID
      const subscriptionsSnapshot = await getDocs(
        query(collection(db, COLLECTIONS.SUBSCRIPTIONS), where('stripe_customer_id', '==', customerId))
      );

      if (!subscriptionsSnapshot.empty) {
        const subDoc = subscriptionsSnapshot.docs[0];
        await updateDoc(subDoc.ref, {
          status: subscription.status === 'active' ? 'active' : 'canceled',
          current_period_end: Timestamp.fromDate(new Date(subscription.current_period_end * 1000)),
          updated_at: Timestamp.now(),
        });
      }
      break;
    }

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  return NextResponse.json({ received: true });
}

