'use client';

import Image from 'next/image';
import { Heart, MessageCircle, Bookmark, Send, MoreVertical } from 'lucide-react';
import { formatTimeAgo } from '@/lib/utils';
import { useState } from 'react';
import { Timestamp } from 'firebase/firestore';

interface PostCardProps {
  post: {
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
  };
  onReact?: (postId: string) => void;
  onComment?: (postId: string) => void;
}

export default function PostCard({ post, onReact, onComment }: PostCardProps) {
  const [isLiked, setIsLiked] = useState(false);

  const handleReact = () => {
    setIsLiked(!isLiked);
    onReact?.(post.id);
  };

  return (
    <div className="bg-white rounded-xl md:rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-3 md:p-4">
        <div className="flex items-center space-x-2 md:space-x-3 min-w-0 flex-1">
          <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-primary flex items-center justify-center text-white font-semibold flex-shrink-0 text-sm md:text-base">
            {post.user.full_name?.[0] || post.user.username[0].toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-gray-900 text-sm md:text-base truncate">{post.user.full_name || post.user.username}</p>
            <p className="text-xs text-gray-500">
              {formatTimeAgo(
                post.created_at instanceof Timestamp
                  ? post.created_at.toDate().toISOString()
                  : post.created_at
              )}
            </p>
          </div>
        </div>
        <button className="p-1 md:p-2 hover:bg-gray-100 rounded-full transition flex-shrink-0">
          <MoreVertical size={16} className="md:w-[18px] md:h-[18px] text-gray-600" />
        </button>
      </div>

      {/* Content */}
      {post.content && (
        <div className="px-3 md:px-4 pb-2 md:pb-3">
          <p className="text-gray-900 text-sm md:text-base break-words">{post.content}</p>
        </div>
      )}

      {/* Media */}
      {post.media_url && (
        <div className="relative w-full aspect-square bg-gray-100">
          {post.media_type === 'image' ? (
            <Image
              src={post.media_url}
              alt={post.content || 'Post image'}
              fill
              className="object-cover"
              unoptimized
            />
          ) : (
            <video
              src={post.media_url}
              controls
              className="w-full h-full object-cover"
            />
          )}
        </div>
      )}

      {/* Actions */}
      <div className="px-3 md:px-4 py-2 md:py-3 flex items-center justify-between border-t border-gray-100">
        <div className="flex items-center space-x-3 md:space-x-6">
          <button
            onClick={handleReact}
            className={`flex items-center space-x-1.5 md:space-x-2 transition ${
              isLiked ? 'text-red-500' : 'text-gray-600 hover:text-red-500'
            }`}
          >
            <Heart size={18} className="md:w-5 md:h-5" fill={isLiked ? 'currentColor' : 'none'} />
            <span className="text-xs md:text-sm font-medium hidden sm:inline">React</span>
          </button>
          <button
            onClick={() => onComment?.(post.id)}
            className="flex items-center space-x-1.5 md:space-x-2 text-gray-600 hover:text-purple-600 transition"
          >
            <MessageCircle size={18} className="md:w-5 md:h-5" />
            <span className="text-xs md:text-sm font-medium hidden sm:inline">Comment</span>
          </button>
          <button className="flex items-center space-x-1.5 md:space-x-2 text-gray-600 hover:text-purple-600 transition hidden md:flex">
            <Bookmark size={18} className="md:w-5 md:h-5" />
            <span className="text-xs md:text-sm font-medium">Save</span>
          </button>
        </div>
        <button className="text-gray-600 hover:text-purple-600 transition p-1">
          <Send size={18} className="md:w-5 md:h-5" />
        </button>
      </div>
    </div>
  );
}

