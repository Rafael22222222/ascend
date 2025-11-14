'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser } from '@/lib/firebase/auth';
import {
  getDocuments,
  getDocument,
  createDocument,
  subscribeToCollection,
  COLLECTIONS,
  queryHelpers,
} from '@/lib/firebase/firestore';
import { Timestamp } from 'firebase/firestore';
import Navbar from '@/components/Navbar';
import { Send } from 'lucide-react';
import { formatTimeAgo } from '@/lib/utils';

interface Message {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  user: {
    username: string;
    full_name: string | null;
  };
}

interface Circle {
  id: string;
  name: string;
}

export default function ChatPage() {
  const [circles, setCircles] = useState<Circle[]>([]);
  const [selectedCircle, setSelectedCircle] = useState<Circle | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const router = useRouter();

  useEffect(() => {
    loadCircles();
    // Get current user ID
    const user = getCurrentUser();
    setCurrentUserId(user?.uid || null);
  }, []);

  useEffect(() => {
    if (selectedCircle) {
      // Clean up previous subscription
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
      subscribeToMessages(selectedCircle.id);
    }

    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [selectedCircle]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadCircles = async () => {
    try {
      setLoading(true);
      const user = getCurrentUser();
      if (!user) {
        router.push('/auth/login');
        return;
      }

      console.log('Loading circles for user:', user.uid);

      // Get all circle memberships for this user
      const memberships = await getDocuments(
        COLLECTIONS.CIRCLE_MEMBERS,
        [queryHelpers.where('user_id', '==', user.uid)]
      );

      console.log('Found memberships:', memberships.length);

      // Get circle details for each membership (parallel)
      const circlePromises = memberships.map(async (membership: any) => {
        try {
          const circle = await getDocument(COLLECTIONS.CIRCLES, membership.circle_id);
          return circle ? { id: circle.id, ...circle } : null;
        } catch (error) {
          console.error('Error loading circle:', membership.circle_id, error);
          return null;
        }
      });

      const userCircles = (await Promise.all(circlePromises)).filter(Boolean) as Circle[];
      console.log('Loaded circles:', userCircles.length);
      setCircles(userCircles);

      if (userCircles.length > 0 && !selectedCircle) {
        setSelectedCircle(userCircles[0]);
      }
    } catch (error) {
      console.error('Error loading circles:', error);
      setCircles([]);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (circleId: string) => {
    try {
      console.log('Loading messages for circle:', circleId);
      // Load without orderBy to avoid index issues - always sort in memory
      let messagesData = await getDocuments(
        COLLECTIONS.MESSAGES,
        [queryHelpers.where('circle_id', '==', circleId)]
      );

      console.log('Loaded messages:', messagesData.length);

      const messagesWithUsers = await Promise.all(
        messagesData.map(async (msg: any) => {
          const userProfile = await getDocument(COLLECTIONS.PROFILES, msg.user_id);
          return {
            id: msg.id,
            content: msg.content,
            created_at: msg.created_at,
            user_id: msg.user_id,
            user: userProfile
              ? {
                  username: userProfile.username || 'unknown',
                  full_name: userProfile.full_name || null,
                }
              : { username: 'unknown', full_name: null },
          };
        })
      );

      // Sort messages by created_at to ensure proper order (always sort in memory as fallback)
      messagesWithUsers.sort((a, b) => {
        const aTime = a.created_at instanceof Timestamp 
          ? a.created_at.toMillis() 
          : a.created_at?.toMillis?.() || new Date(a.created_at || 0).getTime();
        const bTime = b.created_at instanceof Timestamp 
          ? b.created_at.toMillis() 
          : b.created_at?.toMillis?.() || new Date(b.created_at || 0).getTime();
        return aTime - bTime; // Ascending order
      });

      console.log('Setting messages:', messagesWithUsers.length);
      setMessages(messagesWithUsers);
    } catch (error: any) {
      console.error('Error loading messages:', error);
      // Set empty array on error
      setMessages([]);
    }
  };

  const subscribeToMessages = (circleId: string) => {
    console.log('Subscribing to messages for circle:', circleId);
    
    // Load initial messages first
    loadMessages(circleId);
    
    // Then subscribe to real-time updates (without orderBy to avoid index issues)
    const unsubscribe = subscribeToCollection(
      COLLECTIONS.MESSAGES,
      async (messagesData) => {
        console.log('Received messages update:', messagesData.length, 'total messages');
        // Filter messages for this circle
        const circleMessages = messagesData.filter((msg: any) => msg.circle_id === circleId);
        console.log('Filtered circle messages:', circleMessages.length);
        
        // Load user profiles in parallel (with error handling)
        const messagesWithUsers = await Promise.all(
          circleMessages.map(async (msg: any) => {
            try {
              const userProfile = await getDocument(COLLECTIONS.PROFILES, msg.user_id);
              return {
                id: msg.id,
                content: msg.content,
                created_at: msg.created_at,
                user_id: msg.user_id,
                user: userProfile
                  ? {
                      username: userProfile.username || 'unknown',
                      full_name: userProfile.full_name || null,
                    }
                  : { username: 'unknown', full_name: null },
              };
            } catch (error) {
              console.error('Error loading profile for user:', msg.user_id, error);
              return {
                id: msg.id,
                content: msg.content,
                created_at: msg.created_at,
                user_id: msg.user_id,
                user: { username: 'unknown', full_name: null },
              };
            }
          })
        );
        
        // Sort messages by created_at in memory (always)
        messagesWithUsers.sort((a, b) => {
          const aTime = a.created_at instanceof Timestamp 
            ? a.created_at.toMillis() 
            : a.created_at?.toMillis?.() || new Date(a.created_at || 0).getTime();
          const bTime = b.created_at instanceof Timestamp 
            ? b.created_at.toMillis() 
            : b.created_at?.toMillis?.() || new Date(b.created_at || 0).getTime();
          return aTime - bTime; // Ascending order
        });
        
        console.log('Setting messages:', messagesWithUsers.length);
        setMessages(messagesWithUsers);
      },
      [
        queryHelpers.where('circle_id', '==', circleId),
        // No orderBy - sorting in memory instead
      ]
    );

    unsubscribeRef.current = unsubscribe;
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedCircle) return;

    const messageContent = newMessage.trim();
    setNewMessage(''); // Clear input immediately for better UX

    try {
      const user = getCurrentUser();
      if (!user) throw new Error('Not authenticated');

      console.log('Sending message:', messageContent, 'to circle:', selectedCircle.id);
      
      await createDocument(COLLECTIONS.MESSAGES, {
        circle_id: selectedCircle.id,
        user_id: user.uid,
        content: messageContent,
      });

      console.log('Message sent successfully');
      
      // Reload messages after a short delay to ensure it appears
      // This is a fallback in case real-time subscription doesn't work
      setTimeout(() => {
        loadMessages(selectedCircle.id);
      }, 500);
    } catch (error: any) {
      console.error('Error sending message:', error);
      // Restore message if sending failed
      setNewMessage(messageContent);
      alert(`Failed to send message: ${error.message || 'Unknown error'}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center">
        <Navbar />
        <div className="text-center">
          <div className="text-gray-600 mb-2">Loading circles...</div>
          <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex flex-col">
      <Navbar />
      {/* Desktop: pt-20, Mobile: pt-14 for top nav */}
      <div className="pt-14 md:pt-20 pb-20 md:pb-8 flex-1 flex flex-col md:flex-row">
        {/* Circle List - Hidden on mobile, shown in drawer or top */}
        <div className="hidden md:block w-64 bg-white border-r border-gray-200 p-4 overflow-y-auto">
          <h2 className="font-semibold text-gray-900 mb-4">Circles</h2>
          <div className="space-y-2">
            {circles.map((circle) => (
              <button
                key={circle.id}
                onClick={() => setSelectedCircle(circle)}
                className={`w-full text-left px-4 py-3 rounded-lg transition ${
                  selectedCircle?.id === circle.id
                    ? 'bg-purple-100 text-purple-700'
                    : 'hover:bg-gray-100 text-gray-700'
                }`}
              >
                {circle.name}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Circle Selector */}
        {!selectedCircle && circles.length > 0 && (
          <div className="md:hidden bg-white border-b border-gray-200 p-3 overflow-x-auto">
            <div className="flex space-x-2">
              {circles.map((circle) => (
                <button
                  key={circle.id}
                  onClick={() => setSelectedCircle(circle)}
                  className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg text-sm font-medium whitespace-nowrap"
                >
                  {circle.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {selectedCircle ? (
            <>
              {/* Chat Header - Mobile shows circle name and back button */}
              <div className="bg-white border-b border-gray-200 p-3 md:p-4 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setSelectedCircle(null)}
                    className="md:hidden text-gray-600 p-1"
                  >
                    ←
                  </button>
                  <h3 className="font-semibold text-gray-900 text-sm md:text-base">{selectedCircle.name}</h3>
                </div>
                {/* Mobile: Show circle selector */}
                {circles.length > 1 && (
                  <select
                    value={selectedCircle.id}
                    onChange={(e) => {
                      const circle = circles.find(c => c.id === e.target.value);
                      if (circle) setSelectedCircle(circle);
                    }}
                    className="md:hidden text-xs px-2 py-1 border border-gray-300 rounded"
                  >
                    {circles.map((circle) => (
                      <option key={circle.id} value={circle.id}>{circle.name}</option>
                    ))}
                  </select>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-3 md:p-4 space-y-3 md:space-y-4">
                {messages.map((message) => {
                  const isOwnMessage = message.user_id === currentUserId;
                  return (
                    <div
                      key={message.id}
                      className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[75%] sm:max-w-xs md:max-w-md px-3 md:px-4 py-2 rounded-2xl ${
                          isOwnMessage
                            ? 'bg-purple-600 text-white'
                            : 'bg-white text-gray-900 border border-gray-200'
                        }`}
                      >
                        <p className="text-xs md:text-sm font-medium mb-1">
                          {message.user.full_name || message.user.username}
                        </p>
                        <p className="text-sm md:text-base break-words">{message.content}</p>
                        <p className={`text-xs mt-1 ${isOwnMessage ? 'text-purple-100' : 'text-gray-500'}`}>
                          {formatTimeAgo(
                            message.created_at instanceof Timestamp
                              ? message.created_at.toDate().toISOString()
                              : message.created_at
                          )}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={sendMessage} className="bg-white border-t border-gray-200 p-3 md:p-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-gray-900 bg-white placeholder:text-gray-400"
                  />
                  <button
                    type="submit"
                    className="gradient-primary text-white p-2 rounded-lg hover:opacity-90 transition flex-shrink-0"
                  >
                    <Send size={18} className="md:w-5 md:h-5" />
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-500 p-4">
              {circles.length === 0 ? (
                <>
                  <p className="text-center mb-4">No circles yet</p>
                  <button
                    onClick={() => router.push('/onboarding')}
                    className="gradient-primary text-white px-6 py-2 rounded-lg text-sm"
                  >
                    Create Circle
                  </button>
                </>
              ) : (
                <div className="w-full max-w-md">
                  <p className="text-center mb-4 text-sm md:text-base">Select a circle to start chatting</p>
                  <div className="space-y-2">
                    {circles.map((circle) => (
                      <button
                        key={circle.id}
                        onClick={() => setSelectedCircle(circle)}
                        className="w-full text-left px-4 py-3 bg-white rounded-lg border border-gray-200 hover:bg-gray-50 transition"
                      >
                        {circle.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

