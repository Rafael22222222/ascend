'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser } from '@/lib/firebase/auth';
import { getDocuments, getDocument, subscribeToCollection, COLLECTIONS, queryHelpers } from '@/lib/firebase/firestore';
import Navbar from '@/components/Navbar';
import { formatTimeAgo } from '@/lib/utils';
import { Timestamp } from 'firebase/firestore';
import { Bell, Heart, MessageCircle, UserPlus } from 'lucide-react';
import Link from 'next/link';

interface Notification {
  id: string;
  user_id: string;
  type: 'comment' | 'reaction' | 'mention' | 'circle_invite' | 'new_post';
  title: string;
  message: string;
  post_id?: string;
  circle_id?: string;
  created_at: Timestamp | string;
  read: boolean;
  from_user_id?: string;
  from_user?: {
    username: string;
    full_name: string | null;
  };
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    loadNotifications();
    subscribeToNotifications();
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, []);

  const loadNotifications = async () => {
    try {
      const user = getCurrentUser();
      if (!user) {
        router.push('/auth/login');
        return;
      }

      // Load without orderBy to avoid index issues - sort in memory
      let notificationsData = await getDocuments(
        COLLECTIONS.NOTIFICATIONS,
        [queryHelpers.where('user_id', '==', user.uid)]
      );

      // Sort in memory (always)
      notificationsData.sort((a: any, b: any) => {
        const aTime = a.created_at instanceof Timestamp 
          ? a.created_at.toMillis() 
          : a.created_at?.toMillis?.() || new Date(a.created_at || 0).getTime();
        const bTime = b.created_at instanceof Timestamp 
          ? b.created_at.toMillis() 
          : b.created_at?.toMillis?.() || new Date(b.created_at || 0).getTime();
        return bTime - aTime; // Descending (newest first)
      });

      // Get user profiles for notifications
      const notificationsWithUsers = await Promise.all(
        notificationsData.map(async (notif: any) => {
          let fromUser = null;
          if (notif.from_user_id) {
            const userProfile = await getDocument(COLLECTIONS.PROFILES, notif.from_user_id);
            fromUser = userProfile
              ? {
                  username: userProfile.username || 'unknown',
                  full_name: userProfile.full_name || null,
                }
              : null;
          }
          return {
            ...notif,
            from_user: fromUser,
          };
        })
      );

      setNotifications(notificationsWithUsers);
      } catch (error: any) {
      console.error('Error loading notifications:', error);
      // Set empty array on error
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToNotifications = () => {
    const user = getCurrentUser();
    if (!user) {
      console.warn('No user found for notifications subscription');
      return;
    }

    console.log('Subscribing to notifications for user:', user.uid);

    const unsubscribe = subscribeToCollection(
      COLLECTIONS.NOTIFICATIONS,
      async (notificationsData) => {
        console.log('Received notifications update:', notificationsData.length, 'total');
        const userNotifications = notificationsData.filter((n: any) => n.user_id === user.uid);
        console.log('Filtered user notifications:', userNotifications.length);

        // Load user profiles in parallel with error handling
        const notificationsWithUsers = await Promise.all(
          userNotifications.map(async (notif: any) => {
            try {
              let fromUser = null;
              if (notif.from_user_id) {
                const userProfile = await getDocument(COLLECTIONS.PROFILES, notif.from_user_id);
                fromUser = userProfile
                  ? {
                      username: userProfile.username || 'unknown',
                      full_name: userProfile.full_name || null,
                    }
                  : null;
              }
              return {
                ...notif,
                from_user: fromUser,
              };
            } catch (error) {
              console.error('Error loading profile for notification:', notif.id, error);
              return {
                ...notif,
                from_user: null,
              };
            }
          })
        );

        // Sort by created_at (newest first)
        notificationsWithUsers.sort((a, b) => {
          const aTime = a.created_at instanceof Timestamp 
            ? a.created_at.toMillis() 
            : a.created_at?.toMillis?.() || new Date(a.created_at || 0).getTime();
          const bTime = b.created_at instanceof Timestamp 
            ? b.created_at.toMillis() 
            : b.created_at?.toMillis?.() || new Date(b.created_at || 0).getTime();
          return bTime - aTime; // Descending (newest first)
        });

        console.log('Setting notifications:', notificationsWithUsers.length);
        setNotifications(notificationsWithUsers);
      },
      [
        queryHelpers.where('user_id', '==', user.uid),
        // No orderBy - sorting in memory instead
      ]
    );

    unsubscribeRef.current = unsubscribe;
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'comment':
        return <MessageCircle size={20} className="text-blue-500" />;
      case 'reaction':
        return <Heart size={20} className="text-red-500" />;
      case 'circle_invite':
        return <UserPlus size={20} className="text-purple-500" />;
      case 'new_post':
        return <Bell size={20} className="text-green-500" />;
      default:
        return <Bell size={20} className="text-gray-500" />;
    }
  };

  const getNotificationLink = (notification: Notification) => {
    if (notification.post_id) {
      return '/feed';
    }
    if (notification.circle_id) {
      return '/feed';
    }
    return '#';
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <Navbar />
      <div className="pt-14 md:pt-20 pb-20 md:pb-8 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-xl md:rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6">
            <div className="flex items-center justify-between mb-4 md:mb-6">
              <h1 className="text-xl md:text-2xl font-bold text-gray-900">Notifications</h1>
              {unreadCount > 0 && (
                <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                  {unreadCount} new
                </span>
              )}
            </div>

            {loading ? (
              <div className="text-center py-12 text-gray-500">
                <p>Loading notifications...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Bell size={48} className="mx-auto mb-4 text-gray-300" />
                <p className="text-sm md:text-base">No notifications yet</p>
                <p className="text-xs md:text-sm text-gray-400 mt-2">
                  You'll see notifications here when someone comments, reacts, or invites you to a circle
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <Link
                    key={notification.id}
                    href={getNotificationLink(notification)}
                    className={`block p-3 md:p-4 rounded-lg border transition ${
                      notification.read
                        ? 'bg-white border-gray-200 hover:bg-gray-50'
                        : 'bg-purple-50 border-purple-200 hover:bg-purple-100'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 mt-1">
                        {getNotificationIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`font-semibold text-sm md:text-base mb-1 ${
                          notification.read ? 'text-gray-700' : 'text-gray-900'
                        }`}>
                          {notification.title}
                        </p>
                        <p className={`text-xs md:text-sm ${
                          notification.read ? 'text-gray-500' : 'text-gray-700'
                        }`}>
                          {notification.message}
                        </p>
                        {notification.from_user && (
                          <p className="text-xs text-gray-400 mt-1">
                            from {notification.from_user.full_name || notification.from_user.username}
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">
                          {formatTimeAgo(
                            notification.created_at instanceof Timestamp
                              ? notification.created_at.toDate().toISOString()
                              : notification.created_at
                          )}
                        </p>
                      </div>
                      {!notification.read && (
                        <div className="flex-shrink-0 w-2 h-2 bg-purple-500 rounded-full mt-2" />
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}


