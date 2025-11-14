'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser } from '@/lib/firebase/auth';
import { getDocuments, getDocument, COLLECTIONS, queryHelpers } from '@/lib/firebase/firestore';
import Navbar from '@/components/Navbar';
import CreatePost from '@/components/CreatePost';
import PostCard from '@/components/PostCard';
import CommentModal from '@/components/CommentModal';
import { Plus, Share2, Check } from 'lucide-react';
import { Timestamp } from 'firebase/firestore';

interface Circle {
  id: string;
  name: string;
  invite_code: string;
}

interface Post {
  id: string;
  content: string | null;
  media_url: string | null;
  media_type: 'image' | 'video' | null;
  created_at: Timestamp | string;
  user: {
    username: string;
    full_name: string | null;
    avatar_url: string | null;
  };
}

export default function FeedPage() {
  const [circles, setCircles] = useState<Circle[]>([]);
  const [selectedCircle, setSelectedCircle] = useState<Circle | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentModalOpen, setCommentModalOpen] = useState(false);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [copiedCircleId, setCopiedCircleId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    loadCircles();
  }, []);

  useEffect(() => {
    if (selectedCircle) {
      loadPosts(selectedCircle.id);
    }
  }, [selectedCircle]);

  const loadCircles = async () => {
    try {
      const user = getCurrentUser();
      if (!user) {
        router.push('/auth/login');
        return;
      }

      // Get all circle memberships for this user
      const memberships = await getDocuments(
        COLLECTIONS.CIRCLE_MEMBERS,
        [queryHelpers.where('user_id', '==', user.uid)]
      );

      // Get circle details for each membership
      const circlePromises = memberships.map(async (membership: any) => {
        const circle = await getDocument(COLLECTIONS.CIRCLES, membership.circle_id);
        return circle ? { id: circle.id, ...circle } : null;
      });

      const userCircles = (await Promise.all(circlePromises)).filter(Boolean) as Circle[];
      setCircles(userCircles);

      if (userCircles.length > 0 && !selectedCircle) {
        setSelectedCircle(userCircles[0]);
      }
    } catch (error) {
      console.error('Error loading circles:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadPosts = async (circleId: string) => {
    try {
      console.log('Loading posts for circle:', circleId);
      // Get posts for this circle
      let postsData = await getDocuments(
        COLLECTIONS.POSTS,
        [
          queryHelpers.where('circle_id', '==', circleId),
          queryHelpers.orderBy('created_at', 'desc'),
        ]
      );

      // Always sort in memory as backup (in case orderBy failed or data isn't sorted)
      postsData.sort((a: any, b: any) => {
        const aTime = a.created_at instanceof Timestamp 
          ? a.created_at.toMillis() 
          : a.created_at?.toMillis?.() || new Date(a.created_at || 0).getTime();
        const bTime = b.created_at instanceof Timestamp 
          ? b.created_at.toMillis() 
          : b.created_at?.toMillis?.() || new Date(b.created_at || 0).getTime();
        return bTime - aTime; // Descending order (newest first)
      });

      console.log('Posts data:', postsData);

      // Get user profile for each post
      const postsWithUsers = await Promise.all(
        postsData.map(async (post: any) => {
          const userProfile = await getDocument(COLLECTIONS.PROFILES, post.user_id);
          return {
            ...post,
            user: userProfile
              ? {
                  username: userProfile.username || 'unknown',
                  full_name: userProfile.full_name || null,
                  avatar_url: userProfile.avatar_url || null,
                }
              : { username: 'unknown', full_name: null, avatar_url: null },
          };
        })
      );

      console.log('Posts with users:', postsWithUsers);
      setPosts(postsWithUsers);
    } catch (error: any) {
      console.error('Error loading posts:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      
      // Try fallback without orderBy
      try {
        console.log('Trying fallback: loading posts without orderBy');
        let postsData = await getDocuments(
          COLLECTIONS.POSTS,
          [queryHelpers.where('circle_id', '==', circleId)]
        );
        
        // Sort by created_at in memory
        postsData.sort((a: any, b: any) => {
          const aTime = a.created_at instanceof Timestamp 
            ? a.created_at.toMillis() 
            : a.created_at?.toMillis?.() || new Date(a.created_at || 0).getTime();
          const bTime = b.created_at instanceof Timestamp 
            ? b.created_at.toMillis() 
            : b.created_at?.toMillis?.() || new Date(b.created_at || 0).getTime();
          return bTime - aTime; // Descending order
        });

        const postsWithUsers = await Promise.all(
          postsData.map(async (post: any) => {
            const userProfile = await getDocument(COLLECTIONS.PROFILES, post.user_id);
            return {
              ...post,
              user: userProfile
                ? {
                    username: userProfile.username || 'unknown',
                    full_name: userProfile.full_name || null,
                    avatar_url: userProfile.avatar_url || null,
                  }
                : { username: 'unknown', full_name: null, avatar_url: null },
            };
          })
        );

        setPosts(postsWithUsers);
      } catch (fallbackError: any) {
        console.error('Fallback also failed:', fallbackError);
        alert(`Failed to load posts: ${fallbackError.message || 'Unknown error'}`);
      }
    }
  };

  const handlePostCreated = async () => {
    if (selectedCircle) {
      // Reload posts after creation
      await loadPosts(selectedCircle.id);
    }
  };

  const handleCommentClick = (postId: string) => {
    setSelectedPostId(postId);
    setCommentModalOpen(true);
  };

  const handleShareCircle = async (e: React.MouseEvent, circle: Circle) => {
    e.stopPropagation(); // Prevent circle selection when clicking share
    
    try {
      // Get the current URL origin (works for both local and deployed)
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://172.20.10.5:3000';
      const shareLink = `${baseUrl}/join?code=${circle.invite_code}`;
      
      // Copy to clipboard
      await navigator.clipboard.writeText(shareLink);
      
      // Show success feedback
      setCopiedCircleId(circle.id);
      setTimeout(() => {
        setCopiedCircleId(null);
      }, 2000);
      
      // Show alert with the link
      alert(`Circle link copied!\n\nShare this link with your friends:\n${shareLink}\n\nOr share the invite code: ${circle.invite_code}`);
    } catch (error) {
      console.error('Failed to copy link:', error);
      // Fallback: just copy the invite code
      try {
        await navigator.clipboard.writeText(circle.invite_code);
        alert(`Invite code copied: ${circle.invite_code}\n\nShare this code with your friends to join your circle!`);
      } catch (err) {
        alert(`Invite code: ${circle.invite_code}\n\nShare this code with your friends!`);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  if (circles.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
        <Navbar />
        <div className="pt-24 pb-20 px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-2xl font-bold mb-4">No circles yet</h2>
            <p className="text-gray-600 mb-6">Create or join a circle to get started</p>
            <button
              onClick={() => router.push('/onboarding')}
              className="gradient-primary text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition"
            >
              Create Circle
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <Navbar />
      {/* Desktop: pt-20, Mobile: pt-16 for top nav + pb-20 for bottom nav */}
      <div className="pt-16 md:pt-20 pb-20 md:pb-8 px-3 sm:px-4 md:px-6">
        <div className="max-w-2xl mx-auto">
          {/* Circles/Stories Section */}
          <div className="mb-4 md:mb-6">
            <div className="flex items-center space-x-3 sm:space-x-4 overflow-x-auto pb-2 scrollbar-hide -mx-3 sm:-mx-4 px-3 sm:px-4">
              <button
                onClick={() => router.push('/onboarding')}
                className="flex flex-col items-center space-y-1.5 flex-shrink-0"
              >
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-blue-500 flex items-center justify-center text-white shadow-md">
                  <Plus size={20} className="sm:w-6 sm:h-6" />
                </div>
                <span className="text-xs text-gray-600 whitespace-nowrap">Add new</span>
              </button>
              {circles.map((circle, index) => {
                const colorClass = `circle-color-${index % 10}`;
                const isSelected = selectedCircle?.id === circle.id;
                const isCopied = copiedCircleId === circle.id;
                return (
                  <div key={circle.id} className="flex flex-col items-center space-y-1.5 flex-shrink-0 relative group">
                    <button
                      onClick={() => setSelectedCircle(circle)}
                      className="flex flex-col items-center space-y-1.5 transition transform hover:scale-105"
                    >
                      <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full ${colorClass} flex items-center justify-center text-white font-bold shadow-lg transition-all relative ${
                        isSelected 
                          ? 'ring-4 ring-purple-500 ring-offset-2 scale-110' 
                          : 'ring-2 ring-white/50 hover:ring-2 hover:ring-purple-300'
                      }`}>
                        <span className="text-lg sm:text-xl drop-shadow-md">{circle.name[0].toUpperCase()}</span>
                        {/* Share button overlay - always visible on mobile, hover on desktop */}
                        <button
                          onClick={(e) => handleShareCircle(e, circle)}
                          className="absolute -top-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 bg-white rounded-full flex items-center justify-center shadow-md hover:bg-purple-50 active:scale-90 transition z-10 opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
                          title="Share circle link"
                        >
                          {isCopied ? (
                            <Check size={12} className="sm:w-4 sm:h-4 text-green-600" />
                          ) : (
                            <Share2 size={12} className="sm:w-4 sm:h-4 text-purple-600" />
                          )}
                        </button>
                      </div>
                      <span className={`text-xs font-medium whitespace-nowrap max-w-[60px] sm:max-w-none truncate transition ${
                        isSelected ? 'text-purple-700 font-semibold' : 'text-gray-700'
                      }`}>
                        {circle.name}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Create Post */}
          {selectedCircle && (
            <CreatePost circleId={selectedCircle.id} onPostCreated={handlePostCreated} />
          )}

          {/* Posts Feed */}
          <div className="space-y-4">
            {posts.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <p className="text-sm sm:text-base">No posts yet. Be the first to share something!</p>
              </div>
            ) : (
              posts.map((post) => (
                <PostCard 
                  key={post.id} 
                  post={post} 
                  onComment={(postId) => handleCommentClick(postId)}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Comment Modal */}
      {selectedPostId && (
        <CommentModal
          postId={selectedPostId}
          isOpen={commentModalOpen}
          onClose={() => {
            setCommentModalOpen(false);
            setSelectedPostId(null);
          }}
        />
      )}
    </div>
  );
}

