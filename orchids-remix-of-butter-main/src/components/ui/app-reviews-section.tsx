"use client";

import { useEffect, useState } from 'react';
import { SpotlightCard } from '@/components/ui/spotlight-card';
import { Play, Video as VideoIcon } from 'lucide-react';

interface AppReview {
  id: number;
  videoUrl: string;
  cloudflareStreamId: string | null;
  cloudflarePlaybackUrl: string | null;
  cloudflareUploadStatus: string | null;
  title: string;
  description: string | null;
  isActive: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export function AppReviewsSection() {
  const [reviews, setReviews] = useState<AppReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [playingVideo, setPlayingVideo] = useState<number | null>(null);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await fetch('/api/app-reviews?activeOnly=true');
      if (response.ok) {
        const data = await response.json();
        setReviews(data);
      }
    } catch (error) {
      console.error('Error fetching app reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || reviews.length === 0) {
    return null;
  }

  return (
    <div className="w-full flex items-center justify-center bg-transparent p-4 sm:p-10 py-16">
      <div className="max-w-7xl w-full">
        <div className="text-center mb-12 animate-in fade-in duration-700">
          <h2 className="text-3xl md:text-4xl font-light text-foreground mb-4">
            آراء المستخدمين
          </h2>
          <p className="text-muted-foreground text-lg">
            شاهد تجارب الطلاب والمدرسين مع المنصة
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((review, index) => (
            <SpotlightCard
              key={review.id}
              className={`p-6 h-full flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-${index * 100}`}
              spotlightColor="rgba(0, 122, 204, 0.15)"
            >
              <div className="relative aspect-video rounded-lg overflow-hidden bg-[#1e1e1e] border border-[#007acc]/30">
                {playingVideo === review.id ? (
                  review.cloudflarePlaybackUrl ? (
                    <iframe
                      src={review.cloudflarePlaybackUrl}
                      allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
                      allowFullScreen
                      className="w-full h-full"
                    />
                  ) : (
                    <video
                      src={review.videoUrl}
                      controls
                      autoPlay
                      className="w-full h-full object-cover"
                    />
                  )
                ) : (
                  <button
                    onClick={() => setPlayingVideo(review.id)}
                    className="w-full h-full flex items-center justify-center group cursor-pointer"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-[#007acc]/20 to-transparent" />
                    <div className="relative z-10 w-16 h-16 rounded-full bg-[#007acc] flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Play className="w-8 h-8 text-white fill-white ml-1" />
                    </div>
                    <VideoIcon className="absolute top-4 right-4 w-6 h-6 text-[#007acc]" />
                  </button>
                )}
              </div>

              <div>
                <h3 className="text-xl font-semibold text-gray-100 mb-2">
                  {review.title}
                </h3>
                {review.description && (
                  <p className="text-sm text-gray-300 leading-relaxed">
                    {review.description}
                  </p>
                )}
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>
    </div>
  );
}
