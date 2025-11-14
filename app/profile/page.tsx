'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser } from '@/lib/firebase/auth';
import { getDocument, COLLECTIONS } from '@/lib/firebase/firestore';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { ArrowLeft, Settings } from 'lucide-react';

interface Profile {
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  location: string | null;
}

interface Subscription {
  tier: 'free' | 'basic' | 'pro' | 'max';
  status: string;
}

export default function ProfilePage() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const user = getCurrentUser();
      if (!user) {
        router.push('/auth/login');
        return;
      }

      const profileData = await getDocument(COLLECTIONS.PROFILES, user.uid);
      if (profileData) {
        setProfile(profileData);
      }

      const subData = await getDocument(COLLECTIONS.SUBSCRIPTIONS, user.uid);
      if (subData) {
        setSubscription(subData);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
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
      <div className="pt-14 md:pt-20 pb-20 md:pb-8 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-4 md:mb-6">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-white rounded-full transition"
            >
              <ArrowLeft size={18} className="md:w-5 md:h-5 text-gray-600" />
            </button>
            <Link
              href="/settings"
              className="p-2 hover:bg-white rounded-full transition"
            >
              <Settings size={18} className="md:w-5 md:h-5 text-gray-600" />
            </Link>
          </div>

          {/* Profile Header */}
          <div className="bg-white rounded-xl md:rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6 mb-4 md:mb-6">
            <div className="flex items-start space-x-3 md:space-x-6">
              <div className="w-16 h-16 md:w-24 md:h-24 rounded-full bg-gradient-primary flex items-center justify-center text-white text-2xl md:text-3xl font-bold flex-shrink-0">
                {profile?.full_name?.[0] || profile?.username[0].toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-1 truncate">
                  {profile?.full_name || profile?.username}
                </h1>
                <p className="text-sm md:text-base text-gray-600 mb-2">@{profile?.username}</p>
                {profile?.location && (
                  <p className="text-xs md:text-sm text-gray-500 mb-2 md:mb-4">{profile.location}</p>
                )}
                {profile?.bio && (
                  <p className="text-sm md:text-base text-gray-700 mb-3 md:mb-4 break-words">{profile.bio}</p>
                )}
                <div className="flex items-center space-x-2 md:space-x-4">
                  <Link
                    href="/subscription"
                    className="gradient-primary text-white px-4 md:px-6 py-2 rounded-lg text-sm md:text-base font-medium hover:opacity-90 transition"
                  >
                    {subscription?.tier === 'free' ? 'Upgrade Plan' : `Current: ${subscription?.tier}`}
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Subscription Info */}
          {subscription && (
            <div className="bg-white rounded-xl md:rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6 mb-4 md:mb-6">
              <h2 className="text-base md:text-lg font-semibold text-gray-900 mb-3 md:mb-4">Subscription</h2>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900 capitalize text-sm md:text-base">{subscription.tier} Plan</p>
                  <p className="text-xs md:text-sm text-gray-500 capitalize">Status: {subscription.status}</p>
                </div>
                <Link
                  href="/subscription"
                  className="text-purple-600 hover:text-purple-700 font-medium text-sm md:text-base"
                >
                  Manage
                </Link>
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
            <Link
              href="/circles"
              className="bg-white rounded-xl md:rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6 hover:shadow-md transition"
            >
              <h3 className="font-semibold text-gray-900 mb-1 md:mb-2 text-sm md:text-base">My Circles</h3>
              <p className="text-xs md:text-sm text-gray-600">Manage your private circles</p>
            </Link>
            <Link
              href="/settings"
              className="bg-white rounded-xl md:rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6 hover:shadow-md transition"
            >
              <h3 className="font-semibold text-gray-900 mb-1 md:mb-2 text-sm md:text-base">Settings</h3>
              <p className="text-xs md:text-sm text-gray-600">Privacy and account settings</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

