'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser } from '@/lib/firebase/auth';
import { getDocument, updateDocument, COLLECTIONS } from '@/lib/firebase/firestore';
import Navbar from '@/components/Navbar';
import { ArrowLeft } from 'lucide-react';

export default function SettingsPage() {
  const [profile, setProfile] = useState({
    username: '',
    full_name: '',
    bio: '',
    location: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

      const data = await getDocument(COLLECTIONS.PROFILES, user.uid);
      if (data) {
        setProfile({
          username: data.username || '',
          full_name: data.full_name || '',
          bio: data.bio || '',
          location: data.location || '',
        });
      } else {
        // Profile doesn't exist yet, set default values
        console.log('Profile not found, will create on save');
        setProfile({
          username: '',
          full_name: '',
          bio: '',
          location: '',
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile.username.trim()) {
      alert('Username is required');
      return;
    }

    setSaving(true);

    try {
      const user = getCurrentUser();
      if (!user) {
        alert('You must be logged in to update your profile');
        router.push('/auth/login');
        return;
      }

      console.log('Updating profile for user:', user.uid);
      
      // updateDocument now handles creating if document doesn't exist (upsert)
      await updateDocument(COLLECTIONS.PROFILES, user.uid, {
        user_id: user.uid, // Ensure user_id is set
        username: profile.username.trim(),
        full_name: profile.full_name?.trim() || null,
        bio: profile.bio?.trim() || null,
        location: profile.location?.trim() || null,
      });

      console.log('Profile updated successfully');
      alert('Profile updated successfully!');
      router.push('/profile');
      router.refresh();
    } catch (error: any) {
      console.error('Error updating profile:', error);
      console.error('Error details:', error.code, error.message);
      alert(`Failed to update profile: ${error.message || 'Unknown error'}`);
    } finally {
      setSaving(false);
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
        <div className="max-w-2xl mx-auto">
          <button
            onClick={() => router.back()}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-4 md:mb-6"
          >
            <ArrowLeft size={18} className="md:w-5 md:h-5" />
            <span className="text-sm md:text-base">Back</span>
          </button>

          <div className="bg-white rounded-xl md:rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6">
            <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-4 md:mb-6">Settings</h1>

            <form onSubmit={handleSave} className="space-y-4 md:space-y-6">
              <div>
                <label htmlFor="full_name" className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  id="full_name"
                  type="text"
                  value={profile.full_name}
                  onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                  className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-gray-900 bg-white"
                />
              </div>

              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
                  Username
                </label>
                <input
                  id="username"
                  type="text"
                  value={profile.username}
                  onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                  required
                  className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-gray-900 bg-white"
                />
              </div>

              <div>
                <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
                  Bio
                </label>
                <textarea
                  id="bio"
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  rows={4}
                  className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none text-gray-900 bg-white"
                />
              </div>

              <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                  Location
                </label>
                <input
                  id="location"
                  type="text"
                  value={profile.location}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                  className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-gray-900 bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full gradient-primary text-white py-2.5 md:py-3 rounded-lg text-sm md:text-base font-medium hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

