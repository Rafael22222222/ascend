'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser } from '@/lib/firebase/auth';
import { getDocument, COLLECTIONS } from '@/lib/firebase/firestore';
import Navbar from '@/components/Navbar';
import { SUBSCRIPTION_TIERS } from '@/lib/utils';
import { Check } from 'lucide-react';

export default function SubscriptionPage() {
  const [currentTier, setCurrentTier] = useState<'free' | 'basic' | 'pro' | 'max'>('free');
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadSubscription();
  }, []);

  const loadSubscription = async () => {
    try {
      const user = getCurrentUser();
      if (!user) {
        router.push('/auth/login');
        return;
      }

      const data = await getDocument(COLLECTIONS.SUBSCRIPTIONS, user.uid);
      if (data) {
        setCurrentTier(data.tier);
      }
    } catch (error) {
      console.error('Error loading subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (tier: 'basic' | 'pro' | 'max') => {
    try {
      const user = getCurrentUser();
      if (!user) {
        router.push('/auth/login');
        return;
      }

      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tier,
          userId: user.uid,
        }),
      });

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        alert('Failed to create checkout session. Please try again.');
      }
    } catch (error) {
      console.error('Error upgrading:', error);
      alert('Failed to upgrade. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <Navbar />
      <div className="pt-20 pb-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold gradient-text mb-4">Choose Your Plan</h1>
            <p className="text-gray-600">Unlock more invites and features</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Object.entries(SUBSCRIPTION_TIERS).map(([key, tier]) => {
              const isCurrentTier = currentTier === key;
              const isUpgrade = ['basic', 'pro', 'max'].includes(key) && !isCurrentTier;

              return (
                <div
                  key={key}
                  className={`bg-white rounded-2xl shadow-sm border-2 p-6 ${
                    isCurrentTier ? 'border-purple-500' : 'border-gray-200'
                  }`}
                >
                  <div className="mb-6">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">{tier.name}</h3>
                    <div className="flex items-baseline">
                      <span className="text-4xl font-bold text-gray-900">${tier.price}</span>
                      {tier.price > 0 && (
                        <span className="text-gray-600 ml-2">/mo</span>
                      )}
                    </div>
                  </div>

                  <div className="mb-6">
                    <p className="text-sm text-gray-600 mb-4">Up to {tier.invites} invites</p>
                    <ul className="space-y-2">
                      {tier.features.map((feature, idx) => (
                        <li key={idx} className="flex items-center text-sm text-gray-700">
                          <Check size={16} className="text-purple-600 mr-2 flex-shrink-0" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => isUpgrade && handleUpgrade(key as 'basic' | 'pro' | 'max')}
                    disabled={isCurrentTier || !isUpgrade}
                    className={`w-full py-3 rounded-lg font-medium transition ${
                      isCurrentTier
                        ? 'bg-gray-100 text-gray-600 cursor-not-allowed'
                        : isUpgrade
                        ? 'gradient-primary text-white hover:opacity-90'
                        : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {isCurrentTier ? 'Current Plan' : isUpgrade ? 'Upgrade' : 'N/A'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

