"use client";

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Video, Play, Loader2, Lock, Crown, Settings, Volume2, VolumeX, Maximize, Pause, SkipBack, SkipForward, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import { Slider } from '@/components/ui/slider';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

interface Video {
  id: string;
  title: string;
  description: string | null;
  video_url: string;
  thumbnail_url: string | null;
  folder_id: number;
  folder_name: string;
  teacher_name: string;
  teacher_id: number;
  created_at: string;
  duration: number | null;
}

interface Subscription {
  folderId: number;
  isActive: boolean;
}

interface StudentVideosViewProps {
  studentId: number;
  studentGrade: string;
}

export function StudentVideosView({ studentId, studentGrade }: StudentVideosViewProps) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [markingAsSeen, setMarkingAsSeen] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const speedOptions = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

  useEffect(() => {
    fetchVideos();
    fetchSubscriptions();
  }, [studentId, studentGrade]);

  const fetchVideos = async () => {
    try {
      const { data, error } = await supabase
        .from('videos')
        .select(`
          *,
          folder:lesson_folders!inner(name, grade, teacher_id),
          teacher:users!videos_teacher_id_fkey(name)
        `)
        .eq('folder.grade', studentGrade)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const videosWithDetails = data.map((v: any) => ({
        ...v,
        folder_name: v.folder?.name || 'غير محدد',
        teacher_name: v.teacher?.name || 'غير معروف',
        teacher_id: v.folder?.teacher_id || null
      }));

      setVideos(videosWithDetails);
    } catch (error) {
      console.error('Error fetching videos:', error);
      toast.error('فشل تحميل الفيديوهات');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubscriptions = async () => {
    try {
      const response = await fetch(`/api/subscriptions?studentId=${studentId}`);
      if (response.ok) {
        const data = await response.json();
        setSubscriptions(data);
      }
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
    }
  };

  const isSubscribed = (folderId: number) => {
    return subscriptions.some(s => s.folderId === folderId && s.isActive);
  };

  const handlePlayVideo = (video: Video) => {
    if (!isSubscribed(video.folder_id)) {
      toast.error('يجب الاشتراك في المادة لمشاهدة الفيديو');
      return;
    }
    setPlayingVideo(video.id);
    setIsPlaying(true);
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleSeek = (value: number[]) => {
    if (videoRef.current) {
      videoRef.current.currentTime = value[0];
      setCurrentTime(value[0]);
    }
  };

  const handleVolumeChange = (value: number[]) => {
    if (videoRef.current) {
      videoRef.current.volume = value[0];
      setVolume(value[0]);
      setIsMuted(value[0] === 0);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleSpeedChange = (speed: number) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
      setPlaybackSpeed(speed);
    }
  };

  const skipForward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.min(videoRef.current.currentTime + 10, duration);
    }
  };

  const skipBackward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(videoRef.current.currentTime - 10, 0);
    }
  };

  const handleFullscreen = () => {
    if (videoRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        videoRef.current.requestFullscreen();
      }
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleMarkAsSeen = async (video: Video) => {
    setMarkingAsSeen(true);
    try {
      const response = await fetch('/api/student-progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          videoId: video.id,
          teacherId: video.teacher_id,
          type: 'video_seen'
        })
      });

      if (response.ok) {
        toast.success('تم إعلام المعلم بمشاهدتك للدرس ✅');
      } else {
        throw new Error('Failed to mark as seen');
      }
    } catch (error) {
      toast.error('فشل إرسال الإشعار');
    } finally {
      setMarkingAsSeen(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (playingVideo) {
    const video = videos.find(v => v.id === playingVideo);
    if (!video) return null;

    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-5xl mx-auto p-4">
          <Button variant="ghost" onClick={() => setPlayingVideo(null)} className="mb-4">
            رجوع
          </Button>

          <Card className="overflow-hidden bg-black">
            <div className="relative">
              {video.video_url ? (
                <video
                  ref={videoRef}
                  src={video.video_url}
                  className="w-full aspect-video"
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={handleLoadedMetadata}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  controlsList="nodownload"
                  onContextMenu={(e) => e.preventDefault()}
                  autoPlay
                />
              ) : (
                <div className="w-full aspect-video flex items-center justify-center bg-muted">
                  <p className="text-muted-foreground">عذراً، هذا الفيديو غير متوفر حالياً</p>
                </div>
              )}

              {video.video_url && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-4">
                  <Slider
                    value={[currentTime]}
                    max={duration || 100}
                    step={0.1}
                    onValueChange={handleSeek}
                    className="mb-3"
                  />

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={skipBackward}
                        className="text-white hover:bg-white/20"
                      >
                        <SkipBack className="w-4 h-4" />
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={togglePlay}
                        className="text-white hover:bg-white/20"
                      >
                        {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={skipForward}
                        className="text-white hover:bg-white/20"
                      >
                        <SkipForward className="w-4 h-4" />
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={toggleMute}
                        className="text-white hover:bg-white/20"
                      >
                        {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      </Button>

                      <div className="w-20">
                        <Slider
                          value={[isMuted ? 0 : volume]}
                          max={1}
                          step={0.01}
                          onValueChange={handleVolumeChange}
                        />
                      </div>

                      <span className="text-white text-xs">
                        {formatTime(currentTime)} / {formatTime(duration)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-white hover:bg-white/20"
                          >
                            <Settings className="w-4 h-4 ml-1" />
                            {playbackSpeed}x
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-32 p-2">
                          <div className="space-y-1">
                            {speedOptions.map((speed) => (
                              <button
                                key={speed}
                                onClick={() => handleSpeedChange(speed)}
                                className={`w-full px-3 py-1 text-sm rounded hover:bg-secondary ${
                                  playbackSpeed === speed ? 'bg-primary text-primary-foreground' : ''
                                }`}
                              >
                                {speed}x
                              </button>
                            ))}
                          </div>
                        </PopoverContent>
                      </Popover>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={handleFullscreen}
                        className="text-white hover:bg-white/20"
                      >
                        <Maximize className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 space-y-4 bg-card">
              <h1 className="text-2xl font-bold text-foreground">{video.title}</h1>
              
              {video.description && (
                <p className="text-muted-foreground">{video.description}</p>
              )}

              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="px-3 py-1 bg-primary/10 text-primary rounded-full">
                  {video.folder_name}
                </span>
                <span>{video.teacher_name}</span>
                <span>{new Date(video.created_at).toLocaleDateString('ar-EG')}</span>
              </div>

              <Button
                onClick={() => handleMarkAsSeen(video)}
                disabled={markingAsSeen}
                className="w-full bg-green-500 hover:bg-green-600 transition-all"
              >
                {markingAsSeen ? (
                  <>
                    <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                    جارٍ الإرسال...
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4 ml-2" />
                    شاهدت الدرس - إعلام المعلم
                  </>
                )}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
        <Video className="w-6 h-6 text-primary" />
        الفيديوهات التعليمية
      </h2>

      {videos.length === 0 ? (
        <Card className="p-12 text-center">
          <Video className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">لا توجد فيديوهات</h3>
          <p className="text-muted-foreground">لم يتم رفع فيديوهات لصفك الدراسي بعد</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {videos.map((video) => {
            const subscribed = isSubscribed(video.folder_id);

            return (
              <Card key={video.id} className="overflow-hidden hover:shadow-lg transition-all">
                <div className="relative h-48 bg-gradient-to-br from-primary/20 to-purple-500/20 group">
                  {video.thumbnail_url ? (
                    <img
                      src={video.thumbnail_url}
                      alt={video.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Play className="w-16 h-16 text-primary/50" />
                    </div>
                  )}

                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      size="lg"
                      onClick={() => handlePlayVideo(video)}
                      disabled={!subscribed}
                      className="rounded-full"
                    >
                      {subscribed ? (
                        <Play className="w-6 h-6" />
                      ) : (
                        <Lock className="w-6 h-6" />
                      )}
                    </Button>
                  </div>

                  {subscribed && (
                    <div className="absolute top-2 right-2 px-2 py-1 bg-yellow-500 text-black text-xs font-bold rounded-full flex items-center gap-1">
                      <Crown className="w-3 h-3" />
                      مشترك
                    </div>
                  )}

                  {!subscribed && (
                    <div className="absolute top-2 right-2 px-2 py-1 bg-red-500/90 text-white text-xs font-bold rounded-full flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      اشتراك مطلوب
                    </div>
                  )}

                  {video.duration && (
                    <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/70 text-white text-xs rounded">
                      {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
                    </div>
                  )}
                </div>

                <div className="p-4 space-y-3">
                  <h3 className="font-bold text-foreground line-clamp-2">{video.title}</h3>
                  
                  {video.description && (
                    <p className="text-sm text-muted-foreground line-clamp-2">{video.description}</p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="px-2 py-1 bg-primary/10 text-primary rounded">{video.folder_name}</span>
                    <span>{video.teacher_name}</span>
                  </div>

                  <Button
                    variant={subscribed ? "default" : "outline"}
                    size="sm"
                    className="w-full"
                    onClick={() => handlePlayVideo(video)}
                    disabled={!subscribed}
                  >
                    {subscribed ? (
                      <>
                        <Play className="w-4 h-4 ml-2" />
                        مشاهدة
                      </>
                    ) : (
                      <>
                        <Lock className="w-4 h-4 ml-2" />
                        اشترك للمشاهدة
                      </>
                    )}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
