'use client';

import { useState, useRef } from 'react';
import { Image as ImageIcon, MapPin, X } from 'lucide-react';
import { getCurrentUser } from '@/lib/firebase/auth';
import { createDocument, COLLECTIONS } from '@/lib/firebase/firestore';
import { uploadFile } from '@/lib/firebase/storage';
import { useRouter } from 'next/navigation';

interface CreatePostProps {
  circleId: string;
  onPostCreated?: () => void;
}

export default function CreatePost({ circleId, onPostCreated }: CreatePostProps) {
  const [content, setContent] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMediaFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeMedia = () => {
    setMediaFile(null);
    setMediaPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !mediaFile) return;

    setLoading(true);
    try {
      const user = getCurrentUser();
      if (!user) throw new Error('Not authenticated');

      let mediaUrl = null;
      let mediaType: 'image' | 'video' | null = null;

      if (mediaFile) {
        // Upload to Firebase Storage
        const fileExt = mediaFile.name.split('.').pop();
        const storagePath = `posts/${user.uid}/${Date.now()}.${fileExt}`;
        mediaType = mediaFile.type.startsWith('image/') ? 'image' : 'video';

        mediaUrl = await uploadFile(storagePath, mediaFile, {
          contentType: mediaFile.type,
        });
      }

      // Create post in Firestore
      const postId = await createDocument(COLLECTIONS.POSTS, {
        circle_id: circleId,
        user_id: user.uid,
        content: content.trim() || null,
        media_url: mediaUrl,
        media_type: mediaType,
      });

      console.log('Post created with ID:', postId);

      // Reset form
      setContent('');
      setMediaFile(null);
      setMediaPreview(null);
      
      // Callback to reload posts - add delay to ensure post is indexed
      if (onPostCreated) {
        setTimeout(() => {
          onPostCreated();
        }, 500);
      }
    } catch (error: any) {
      console.error('Error creating post:', error);
      alert('Failed to create post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl md:rounded-2xl shadow-sm border border-gray-100 p-3 md:p-4 mb-4">
      <div className="flex items-start space-x-2 md:space-x-3">
        <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-primary flex items-center justify-center text-white font-semibold flex-shrink-0 text-sm md:text-base">
          U
        </div>
        <div className="flex-1 min-w-0">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write something here..."
            className="w-full px-3 md:px-4 py-2 md:py-3 text-sm md:text-base border border-gray-200 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none text-gray-900 bg-white placeholder:text-gray-400"
            rows={3}
          />
          
          {mediaPreview && (
            <div className="mt-3 relative">
              <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-gray-100">
                {mediaFile?.type.startsWith('image/') ? (
                  <img src={mediaPreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <video src={mediaPreview} controls className="w-full h-full object-cover" />
                )}
                <button
                  type="button"
                  onClick={removeMedia}
                  className="absolute top-2 right-2 p-1.5 md:p-2 bg-black/50 rounded-full text-white hover:bg-black/70 transition"
                >
                  <X size={14} className="md:w-4 md:h-4" />
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
            <div className="flex items-center space-x-2 md:space-x-4">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center space-x-1.5 md:space-x-2 text-gray-600 hover:text-purple-600 transition"
              >
                <ImageIcon size={18} className="md:w-5 md:h-5" />
                <span className="text-xs md:text-sm">Photo/Video</span>
              </button>
              <button
                type="button"
                className="hidden md:flex items-center space-x-2 text-gray-600 hover:text-purple-600 transition"
              >
                <MapPin size={20} />
                <span className="text-sm">Location</span>
              </button>
            </div>
            <button
              type="submit"
              disabled={loading || (!content.trim() && !mediaFile)}
              className="gradient-primary text-white px-4 md:px-6 py-1.5 md:py-2 rounded-lg text-sm md:text-base font-medium hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Sharing...' : 'Share'}
            </button>
          </div>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        onChange={handleFileSelect}
        className="hidden"
      />
    </form>
  );
}

