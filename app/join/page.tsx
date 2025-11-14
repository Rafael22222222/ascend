'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser } from '@/lib/firebase/auth';
import {
  getDocuments,
  getDocument,
  createDocument,
  COLLECTIONS,
  queryHelpers,
} from '@/lib/firebase/firestore';
import Navbar from '@/components/Navbar';

export default function JoinCirclePage() {
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Check for invite code in URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (code) {
      setInviteCode(code.toUpperCase());
    }
  }, []);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const user = getCurrentUser();
      if (!user) {
        router.push('/auth/login');
        return;
      }

      // Find circle by invite code
      const circles = await getDocuments(
        COLLECTIONS.CIRCLES,
        [queryHelpers.where('invite_code', '==', inviteCode.toUpperCase())]
      );

      if (circles.length === 0) {
        setError('Invalid invite code');
        return;
      }

      const circle = circles[0];

      // Check if user is already a member
      const existingMembers = await getDocuments(
        COLLECTIONS.CIRCLE_MEMBERS,
        [
          queryHelpers.where('circle_id', '==', circle.id),
          queryHelpers.where('user_id', '==', user.uid),
        ]
      );

      if (existingMembers.length > 0) {
        setError('You are already a member of this circle');
        return;
      }

      // Check subscription limits
      // Only count circles where user is a member (not owner)
      // Users can create unlimited circles, but joining is limited
      const subscription = await getDocument(COLLECTIONS.SUBSCRIPTIONS, user.uid);
      const tier = subscription?.tier || 'free';
      const inviteLimits: Record<string, number> = {
        free: 3,
        basic: 10,
        pro: 25,
        max: 100,
      };

      // Get all user memberships
      const userMemberships = await getDocuments(
        COLLECTIONS.CIRCLE_MEMBERS,
        [queryHelpers.where('user_id', '==', user.uid)]
      );

      // Get all circles owned by user
      const ownedCircles = await getDocuments(
        COLLECTIONS.CIRCLES,
        [queryHelpers.where('owner_id', '==', user.uid)]
      );
      const ownedCircleIds = new Set(ownedCircles.map(c => c.id));

      // Count only memberships where user is NOT the owner (joined circles)
      const joinedCirclesCount = userMemberships.filter(
        membership => !ownedCircleIds.has(membership.circle_id)
      ).length;

      console.log('User memberships:', userMemberships.length);
      console.log('Owned circles:', ownedCircles.length);
      console.log('Joined circles (not owned):', joinedCirclesCount);
      console.log('Limit for tier', tier, ':', inviteLimits[tier]);

      if (joinedCirclesCount >= inviteLimits[tier]) {
        setError(`You've reached your join limit (${inviteLimits[tier]}). You can create unlimited circles, but joining is limited. Upgrade your plan to join more.`);
        return;
      }

      // Add user to circle
      await createDocument(COLLECTIONS.CIRCLE_MEMBERS, {
        circle_id: circle.id,
        user_id: user.uid,
        role: 'member',
      });

      router.push('/feed');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to join circle');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <Navbar />
      <div className="pt-14 md:pt-20 pb-20 md:pb-8 px-4 py-8">
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-xl md:rounded-2xl shadow-xl p-6 md:p-8">
            <div className="text-center mb-6 md:mb-8">
              <h1 className="text-2xl md:text-3xl font-bold gradient-text mb-2">Join a Circle</h1>
              <p className="text-sm md:text-base text-gray-600">Enter the invite code to join a private circle</p>
            </div>

            <form onSubmit={handleJoin} className="space-y-4 md:space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-3 md:px-4 py-2.5 md:py-3 rounded-lg text-xs md:text-sm">
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="inviteCode" className="block text-sm font-medium text-gray-700 mb-2">
                  Invite Code
                </label>
                <input
                  id="inviteCode"
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  placeholder="ABCD1234"
                  maxLength={8}
                  required
                  className="w-full px-3 md:px-4 py-3 md:py-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-center text-xl md:text-2xl font-mono tracking-wider text-gray-900 bg-white placeholder:text-gray-400"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !inviteCode.trim()}
                className="w-full gradient-primary text-white py-2.5 md:py-3 rounded-lg text-sm md:text-base font-medium hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Joining...' : 'Join Circle'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

