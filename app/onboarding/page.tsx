'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser, waitForAuth } from '@/lib/firebase/auth';
import { createDocument, COLLECTIONS } from '@/lib/firebase/firestore';
import { generateInviteCode } from '@/lib/utils';

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [circleName, setCircleName] = useState('');
  const [loading, setLoading] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const router = useRouter();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    // Wait a bit for auth state to be ready
    await new Promise(resolve => setTimeout(resolve, 100));
    const user = getCurrentUser();
    if (!user) {
      router.push('/auth/login');
    }
  };

  const createCircle = async () => {
    if (!circleName.trim()) return;

    setLoading(true);
    try {
      // Wait for auth state to be ready
      const user = await waitForAuth();
      if (!user) {
        alert('You must be logged in to create a circle. Please sign in.');
        router.push('/auth/login');
        return;
      }

      console.log('User authenticated:', user.uid);

      const code = generateInviteCode();
      console.log('Generated invite code:', code);

      // Create circle in Firestore
      console.log('Creating circle in Firestore...');
      const circleId = await createDocument(COLLECTIONS.CIRCLES, {
        name: circleName.trim(),
        invite_code: code,
        owner_id: user.uid,
      });

      if (!circleId) {
        throw new Error('Failed to create circle document - no ID returned');
      }

      console.log('Circle created with ID:', circleId);

      // Add owner as member
      console.log('Adding owner as member...');
      await createDocument(COLLECTIONS.CIRCLE_MEMBERS, {
        circle_id: circleId,
        user_id: user.uid,
        role: 'owner',
      });

      console.log('Circle creation complete!');
      setInviteCode(code);
      setStep(2);
    } catch (error: any) {
      console.error('Error creating circle:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      console.error('Full error:', JSON.stringify(error, null, 2));
      
      let errorMessage = 'Failed to create circle. ';
      
      if (error.code === 'permission-denied') {
        errorMessage += 'Permission denied. Please check Firestore security rules.';
      } else if (error.code === 'unavailable') {
        errorMessage += 'Firestore is unavailable. Please check your internet connection and Firebase status.';
      } else if (error.message) {
        errorMessage += error.message;
      } else {
        errorMessage += 'Please check the browser console for more details.';
      }
      
      alert(`Error: ${errorMessage}\n\nTroubleshooting:\n1. Open browser console (F12) for details\n2. Check Firestore security rules in Firebase Console\n3. Verify you're logged in\n4. Check Firebase Console → Firestore Database is enabled`);
    } finally {
      setLoading(false);
    }
  };

  const copyInviteCode = () => {
    navigator.clipboard.writeText(inviteCode);
    alert('Invite code copied!');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50 px-4 py-8">
      <div className="max-w-md w-full bg-white rounded-xl md:rounded-2xl shadow-xl p-6 md:p-8">
        {step === 1 && (
          <div className="space-y-4 md:space-y-6">
            <div className="text-center">
              <h1 className="text-2xl md:text-3xl font-bold gradient-text mb-2">Welcome to nua</h1>
              <p className="text-sm md:text-base text-gray-600">Create your first private circle</p>
            </div>

            <div>
              <label htmlFor="circleName" className="block text-sm font-medium text-gray-700 mb-2">
                Circle Name
              </label>
              <input
                id="circleName"
                type="text"
                value={circleName}
                onChange={(e) => setCircleName(e.target.value)}
                placeholder="e.g., Family, Close Friends"
                className="w-full px-3 md:px-4 py-2.5 md:py-3 text-sm md:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition text-gray-900 bg-white placeholder:text-gray-400"
              />
            </div>

            <button
              onClick={createCircle}
              disabled={loading || !circleName.trim()}
              className="w-full gradient-primary text-white py-2.5 md:py-3 rounded-lg text-sm md:text-base font-medium hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating...' : 'Create Circle'}
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4 md:space-y-6 text-center">
            <div>
              <h2 className="text-xl md:text-2xl font-bold mb-2">Circle Created!</h2>
              <p className="text-sm md:text-base text-gray-600 mb-4 md:mb-6">Share this invite code with people you trust</p>
            </div>

            <div className="bg-purple-50 border-2 border-purple-200 rounded-lg p-4 md:p-6">
              <p className="text-xs md:text-sm text-gray-600 mb-2">Your Invite Code</p>
              <p className="text-2xl md:text-3xl font-bold text-purple-600 mb-3 md:mb-4 font-mono break-all">{inviteCode}</p>
              <button
                onClick={copyInviteCode}
                className="text-xs md:text-sm text-purple-600 hover:text-purple-700 font-medium"
              >
                Copy Code
              </button>
            </div>

            <button
              onClick={() => router.push('/feed')}
              className="w-full gradient-primary text-white py-2.5 md:py-3 rounded-lg text-sm md:text-base font-medium hover:opacity-90 transition"
            >
              Go to Feed
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

