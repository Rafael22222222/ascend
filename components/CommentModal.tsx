'use client';

import { useState, useEffect, useRef } from 'react';
import { X, Send } from 'lucide-react';
import { getCurrentUser } from '@/lib/firebase/auth';
import { getDocuments, getDocument, createDocument, subscribeToCollection, COLLECTIONS, queryHelpers } from '@/lib/firebase/firestore';
import { formatTimeAgo } from '@/lib/utils';
import { Timestamp } from 'firebase/firestore';

interface CommentModalProps {
  postId: string;
  isOpen: boolean;
  onClose: () => void;
}

interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: Timestamp | string;
  user?: {
    username: string;
    full_name: string | null;
    avatar_url: string | null;
  };
}

export default function CommentModal({ postId, isOpen, onClose }: CommentModalProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const commentsEndRef = useRef<HTMLDivElement>(null);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (isOpen && postId) {
      loadComments();
      subscribeToComments();
    }
    return () => {
      if (unsubscribeRef.current) {
        unsubscribeRef.current();
      }
    };
  }, [isOpen, postId]);

  useEffect(() => {
    scrollToBottom();
  }, [comments]);

  const scrollToBottom = () => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadComments = async () => {
    try {
      setLoading(true);
      let commentsData = await getDocuments(
        COLLECTIONS.COMMENTS,
        [
          queryHelpers.where('post_id', '==', postId),
          queryHelpers.orderBy('created_at', 'asc'),
        ]
      );

      // Sort in memory as fallback
      commentsData.sort((a: any, b: any) => {
        const aTime = a.created_at instanceof Timestamp 
          ? a.created_at.toMillis() 
          : a.created_at?.toMillis?.() || new Date(a.created_at || 0).getTime();
        const bTime = b.created_at instanceof Timestamp 
          ? b.created_at.toMillis() 
          : b.created_at?.toMillis?.() || new Date(b.created_at || 0).getTime();
        return aTime - bTime;
      });

      // Get user profiles for each comment
      const commentsWithUsers = await Promise.all(
        commentsData.map(async (comment: any) => {
          const userProfile = await getDocument(COLLECTIONS.PROFILES, comment.user_id);
          return {
            ...comment,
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

      setComments(commentsWithUsers);
    } catch (error: any) {
      console.error('Error loading comments:', error);
      // Try fallback without orderBy
      try {
        let commentsData = await getDocuments(
          COLLECTIONS.COMMENTS,
          [queryHelpers.where('post_id', '==', postId)]
        );

        commentsData.sort((a: any, b: any) => {
          const aTime = a.created_at instanceof Timestamp 
            ? a.created_at.toMillis() 
            : a.created_at?.toMillis?.() || new Date(a.created_at || 0).getTime();
          const bTime = b.created_at instanceof Timestamp 
            ? b.created_at.toMillis() 
            : b.created_at?.toMillis?.() || new Date(b.created_at || 0).getTime();
          return aTime - bTime;
        });

        const commentsWithUsers = await Promise.all(
          commentsData.map(async (comment: any) => {
            const userProfile = await getDocument(COLLECTIONS.PROFILES, comment.user_id);
            return {
              ...comment,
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

        setComments(commentsWithUsers);
      } catch (fallbackError) {
        console.error('Fallback also failed:', fallbackError);
      }
    } finally {
      setLoading(false);
    }
  };

  const subscribeToComments = () => {
    const unsubscribe = subscribeToCollection(
      COLLECTIONS.COMMENTS,
      async (commentsData) => {
        const postComments = commentsData.filter((c: any) => c.post_id === postId);
        
        const commentsWithUsers = await Promise.all(
          postComments.map(async (comment: any) => {
            const userProfile = await getDocument(COLLECTIONS.PROFILES, comment.user_id);
            return {
              ...comment,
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

        commentsWithUsers.sort((a, b) => {
          const aTime = a.created_at instanceof Timestamp 
            ? a.created_at.toMillis() 
            : a.created_at?.toMillis?.() || new Date(a.created_at || 0).getTime();
          const bTime = b.created_at instanceof Timestamp 
            ? b.created_at.toMillis() 
            : b.created_at?.toMillis?.() || new Date(b.created_at || 0).getTime();
          return aTime - bTime;
        });

        setComments(commentsWithUsers);
      },
      [
        queryHelpers.where('post_id', '==', postId),
      ]
    );

    unsubscribeRef.current = unsubscribe;
  };

  const handleSendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const commentContent = newComment.trim();
    setNewComment('');
    setSending(true);

    try {
      const user = getCurrentUser();
      if (!user) throw new Error('Not authenticated');

      // Get post to find owner
      const post = await getDocument(COLLECTIONS.POSTS, postId);
      
      await createDocument(COLLECTIONS.COMMENTS, {
        post_id: postId,
        user_id: user.uid,
        content: commentContent,
      });

      // Create notification for post owner (if not commenting on own post)
      if (post && post.user_id !== user.uid) {
        const userProfile = await getDocument(COLLECTIONS.PROFILES, user.uid);
        await createDocument(COLLECTIONS.NOTIFICATIONS, {
          user_id: post.user_id,
          type: 'comment',
          title: 'New comment on your post',
          message: `${userProfile?.full_name || userProfile?.username || 'Someone'} commented on your post`,
          post_id: postId,
          from_user_id: user.uid,
          read: false,
        });
      }

      // Reload comments after a delay
      setTimeout(() => {
        loadComments();
      }, 500);
    } catch (error: any) {
      console.error('Error sending comment:', error);
      setNewComment(commentContent);
      alert(`Failed to send comment: ${error.message || 'Unknown error'}`);
    } finally {
      setSending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl md:rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h2 className="text-lg md:text-xl font-bold text-gray-900">Comments</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition"
          >
            <X size={20} className="text-gray-600" />
          </button>
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {loading && comments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">Loading comments...</div>
          ) : comments.length === 0 ? (
            <div className="text-center py-8 text-gray-500">No comments yet. Be the first to comment!</div>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="flex items-start space-x-3">
                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-primary flex items-center justify-center text-white font-semibold flex-shrink-0 text-sm">
                  {comment.user?.full_name?.[0] || comment.user?.username[0].toUpperCase() || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="font-semibold text-gray-900 text-sm mb-1">
                      {comment.user?.full_name || comment.user?.username || 'Unknown'}
                    </p>
                    <p className="text-sm text-gray-700 break-words">{comment.content}</p>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {formatTimeAgo(
                      comment.created_at instanceof Timestamp
                        ? comment.created_at.toDate().toISOString()
                        : comment.created_at
                    )}
                  </p>
                </div>
              </div>
            ))
          )}
          <div ref={commentsEndRef} />
        </div>

        {/* Comment Input */}
        <form onSubmit={handleSendComment} className="p-4 border-t border-gray-200">
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write a comment..."
              className="flex-1 px-3 md:px-4 py-2 text-sm md:text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none text-gray-900 bg-white placeholder:text-gray-400"
            />
            <button
              type="submit"
              disabled={sending || !newComment.trim()}
              className="gradient-primary text-white p-2 rounded-lg hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
            >
              <Send size={18} className="md:w-5 md:h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

