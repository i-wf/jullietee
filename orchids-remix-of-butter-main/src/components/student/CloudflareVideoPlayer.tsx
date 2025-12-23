"use client";

import { useEffect, useRef, useState } from 'react';
import { Play, Pause, Loader2 } from 'lucide-react';

export interface CloudflareVideoPlayerProps {
  streamId?: string;
  videoId?: string;
  playbackUrl?: string;
  poster?: string;
  autoPlay?: boolean;
  onProgress?: (currentTime: number, duration: number) => void;
  title?: string;
}

function extractCloudflareStreamId(input?: string | null): string | null {
  if (!input) return null;
  if (/^[0-9a-f]{32}$/i.test(input)) return input;
  const match = input.match(/\/([0-9a-f]{32})(?:[/?#]|$)/i);
  return match?.[1] ?? null;
}

export default function CloudflareVideoPlayer({
  streamId,
  videoId,
  playbackUrl,
  poster,
  autoPlay = false,
  onProgress,
}: CloudflareVideoPlayerProps) {
  const resolvedStreamId =
    extractCloudflareStreamId(streamId) ||
    extractCloudflareStreamId(videoId) ||
    extractCloudflareStreamId(playbackUrl);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [showCenterButton, setShowCenterButton] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<any>(null);

  useEffect(() => {
    if (!resolvedStreamId) {
      setError('معرف الفيديو غير موجود');
      setLoading(false);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://embed.cloudflarestream.com/embed/sdk.latest.js';
    script.async = true;

    script.onload = () => {
      setLoading(false);
      initializePlayer();
    };

    script.onerror = () => {
      setError('فشل تحميل مشغل الفيديو');
      setLoading(false);
    };

    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedStreamId]);

  const initializePlayer = () => {
    if (!containerRef.current) return;

    const player = containerRef.current.querySelector('stream') as any;
    playerRef.current = player;

    if (!player) return;

    player.addEventListener('play', () => setIsPlaying(true));
    player.addEventListener('pause', () => setIsPlaying(false));

    if (onProgress) {
      player.addEventListener('timeupdate', () => {
        onProgress(player.currentTime, player.duration);
      });
    }
  };

  const togglePlayPause = () => {
    if (!playerRef.current) return;

    if (isPlaying) {
      playerRef.current.pause();
    } else {
      playerRef.current.play();
    }

    setShowCenterButton(true);
    setTimeout(() => setShowCenterButton(false), 600);
  };

  if (loading) {
    return (
      <div className="w-full aspect-video bg-gray-900 rounded-lg flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-white mx-auto mb-2" />
          <p className="text-white text-sm">جارٍ تحميل الفيديو...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full aspect-video bg-red-50 border-2 border-red-200 rounded-lg flex items-center justify-center">
        <div className="text-center p-4">
          <p className="text-red-600 font-medium">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="relative w-full rounded-lg overflow-hidden shadow-2xl group">
      {/* @ts-ignore */}
      <stream
        src={resolvedStreamId || ''}
        controls
        autoplay={autoPlay}
        poster={poster}
        preload="auto"
        className="w-full aspect-video"
        primary-color="#007acc"
        default-speed="1"
        control-bar-buttons="play-large,play,progress,current-time,duration,mute,volume,speed,settings,pip,fullscreen"
      />

      <div
        className="absolute inset-0 flex items-center justify-center cursor-pointer"
        onClick={togglePlayPause}
      >
        <div
          className={`transition-all duration-300 ${showCenterButton || !isPlaying
            ? 'opacity-100 scale-100'
            : 'opacity-0 scale-75 group-hover:opacity-90 group-hover:scale-90'
            }`}
        >
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-black/70 hover:bg-black/90 backdrop-blur-sm flex items-center justify-center border-4 border-white/30 shadow-2xl transition-all duration-200">
            {isPlaying ? (
              <Pause className="w-10 h-10 sm:w-12 sm:h-12 text-white" style={{ fill: 'white' }} />
            ) : (
              <Play className="w-10 h-10 sm:w-12 sm:h-12 text-white ml-1" style={{ fill: 'white' }} />
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
          stream {
            --stream-controls-background-color: rgba(0, 0, 0, 0.7);
            --stream-controls-text-color: white;
            --stream-primary-color: #007acc;
          }
          stream::part(play-button),
          stream::part(pause-button),
          stream::part(mute-button),
          stream::part(fullscreen-button),
          stream::part(volume-slider),
          stream::part(progress-bar),
          stream::part(speed-button),
          stream::part(settings-button) {
            color: white !important;
            fill: white !important;
          }
          /* Ensure pause button is more visible and persistent */
          .group:hover stream::part(pause-button),
          stream:focus stream::part(pause-button) {
            opacity: 1 !important;
          }
        `}</style>
    </div>
  );
}

export { CloudflareVideoPlayer };
