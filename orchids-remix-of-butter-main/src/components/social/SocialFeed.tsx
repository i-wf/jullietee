"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Heart, MessageSquare, Share2, Send, Users, TrendingUp,
  Award, Sparkles, ThumbsUp, BookOpen, Video
} from 'lucide-react';
import { toast } from 'sonner';

interface Post {
  id: number;
  userId: number;
  userName: string;
  userImage: string | null;
  userRole: string;
  content: string;
  postType: 'achievement' | 'question' | 'tip' | 'general';
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isLiked: boolean;
  createdAt: string;
  attachments?: string[];
}

interface SocialFeedProps {
  userId: number;
  userName: string;
}

export function SocialFeed({ userId, userName }: SocialFeedProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState('');
  const [postType, setPostType] = useState<'general' | 'achievement' | 'question' | 'tip'>('general');
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/social/posts');
      if (response.ok) {
        const data = await response.json();
        setPosts(data);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async () => {
    if (!newPost.trim()) return;

    setPosting(true);
    try {
      const response = await fetch('/api/social/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          content: newPost,
          postType
        })
      });

      if (response.ok) {
        toast.success('تم نشر المنشور بنجاح!');
        setNewPost('');
        fetchPosts();
      }
    } catch (error) {
      toast.error('فشل نشر المنشور');
    } finally {
      setPosting(false);
    }
  };

  const handleLike = async (postId: number) => {
    try {
      const response = await fetch(`/api/social/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });

      if (response.ok) {
        setPosts(posts.map(post => 
          post.id === postId 
            ? { ...post, likesCount: post.isLiked ? post.likesCount - 1 : post.likesCount + 1, isLiked: !post.isLiked }
            : post
        ));
      }
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const getPostTypeIcon = (type: string) => {
    switch (type) {
      case 'achievement': return <Award className="w-4 h-4 text-yellow-500" />;
      case 'question': return <MessageSquare className="w-4 h-4 text-blue-500" />;
      case 'tip': return <Sparkles className="w-4 h-4 text-purple-500" />;
      default: return null;
    }
  };

  const getPostTypeLabel = (type: string) => {
    switch (type) {
      case 'achievement': return 'إنجاز';
      case 'question': return 'سؤال';
      case 'tip': return 'نصيحة';
      default: return null;
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Create Post Card */}
      <Card className="p-6">
        <div className="space-y-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center text-white font-bold">
              {userName[0]}
            </div>
            <div>
              <p className="font-bold text-foreground">{userName}</p>
              <p className="text-xs text-muted-foreground">شارك أفكارك مع المجتمع</p>
            </div>
          </div>

          <Textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder="ماذا تريد أن تشارك؟"
            rows={3}
            className="text-right"
          />

          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <Button
                variant={postType === 'general' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPostType('general')}
              >
                عام
              </Button>
              <Button
                variant={postType === 'achievement' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPostType('achievement')}
              >
                <Award className="w-4 h-4 ml-1" />
                إنجاز
              </Button>
              <Button
                variant={postType === 'question' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPostType('question')}
              >
                <MessageSquare className="w-4 h-4 ml-1" />
                سؤال
              </Button>
              <Button
                variant={postType === 'tip' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setPostType('tip')}
              >
                <Sparkles className="w-4 h-4 ml-1" />
                نصيحة
              </Button>
            </div>

            <Button onClick={handleCreatePost} disabled={posting || !newPost.trim()}>
              <Send className="w-4 h-4 ml-2" />
              نشر
            </Button>
          </div>
        </div>
      </Card>

      {/* Trending Topics */}
      <Card className="p-4 bg-gradient-to-br from-primary/10 to-purple-500/10 border-primary/20">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-5 h-5 text-primary" />
          <h3 className="font-bold text-foreground">مواضيع رائجة</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="cursor-pointer hover:bg-primary hover:text-primary-foreground">
            #نصائح_دراسية
          </Badge>
          <Badge variant="secondary" className="cursor-pointer hover:bg-primary hover:text-primary-foreground">
            #الرياضيات
          </Badge>
          <Badge variant="secondary" className="cursor-pointer hover:bg-primary hover:text-primary-foreground">
            #التحضير_للامتحانات
          </Badge>
          <Badge variant="secondary" className="cursor-pointer hover:bg-primary hover:text-primary-foreground">
            #إنجازات_اليوم
          </Badge>
        </div>
      </Card>

      {/* Posts Feed */}
      <div className="space-y-4">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <Card key={i} className="p-6 animate-pulse">
                <div className="flex gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-muted" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-1/4" />
                    <div className="h-3 bg-muted rounded w-1/3" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded" />
                  <div className="h-4 bg-muted rounded w-3/4" />
                </div>
              </Card>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <Card className="p-12 text-center">
            <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-bold text-foreground mb-2">لا توجد منشورات بعد</h3>
            <p className="text-muted-foreground">كن أول من يشارك!</p>
          </Card>
        ) : (
          posts.map(post => (
            <Card key={post.id} className="p-6 hover:shadow-lg transition-all">
              {/* Post Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex gap-3">
                  {post.userImage ? (
                    <img src={post.userImage} alt={post.userName} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center text-white font-bold">
                      {post.userName[0]}
                    </div>
                  )}
                  <div>
                    <p className="font-bold text-foreground">{post.userName}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(post.createdAt).toLocaleDateString('ar-EG', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
                {post.postType !== 'general' && (
                  <Badge variant="secondary" className="gap-1">
                    {getPostTypeIcon(post.postType)}
                    {getPostTypeLabel(post.postType)}
                  </Badge>
                )}
              </div>

              {/* Post Content */}
              <p className="text-foreground mb-4 whitespace-pre-wrap">{post.content}</p>

              {/* Post Actions */}
              <div className="flex items-center gap-6 pt-4 border-t border-border">
                <button
                  onClick={() => handleLike(post.id)}
                  className={`flex items-center gap-2 transition-colors ${
                    post.isLiked ? 'text-red-500' : 'text-muted-foreground hover:text-red-500'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${post.isLiked ? 'fill-current' : ''}`} />
                  <span className="text-sm font-medium">{post.likesCount}</span>
                </button>

                <button className="flex items-center gap-2 text-muted-foreground hover:text-blue-500 transition-colors">
                  <MessageSquare className="w-5 h-5" />
                  <span className="text-sm font-medium">{post.commentsCount}</span>
                </button>

                <button className="flex items-center gap-2 text-muted-foreground hover:text-green-500 transition-colors">
                  <Share2 className="w-5 h-5" />
                  <span className="text-sm font-medium">{post.sharesCount}</span>
                </button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
