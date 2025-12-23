"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Video, ArrowLeft, Trash2, Loader2, Play } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';

interface Video {
  id: string;
  title: string;
  description: string | null;
  video_url: string;
  thumbnail_url: string | null;
  teacher_id: number;
  folder_id: number;
  folder_name: string;
  created_at: string;
  duration: number | null;
}

interface TeacherVideosViewProps {
  onBack: () => void;
  teacherId: number;
}

export function TeacherVideosView({ onBack, teacherId }: TeacherVideosViewProps) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    fetchVideos();
  }, [teacherId]);

  const fetchVideos = async () => {
    try {
      const { data, error } = await supabase
        .from('videos')
        .select(`
          *,
          folder:lesson_folders(name)
        `)
        .eq('teacher_id', teacherId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const videosWithFolderName = data.map((v: any) => ({
        ...v,
        folder_name: v.folder?.name || 'غير محدد'
      }));

      setVideos(videosWithFolderName);
    } catch (error) {
      console.error('Error fetching videos:', error);
      toast.error('فشل تحميل الفيديوهات');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (videoId: string, videoUrl: string) => {
    if (!confirm('هل أنت متأكد من حذف هذا الفيديو؟')) return;

    setDeleting(videoId);

    try {
      const filePath = videoUrl.split('/').pop();
      if (filePath) {
        await supabase.storage.from('teacher-videos').remove([`${teacherId}/${filePath}`]);
      }

      const { error } = await supabase.from('videos').delete().eq('id', videoId);

      if (error) throw error;

      toast.success('تم حذف الفيديو بنجاح');
      fetchVideos();
    } catch (error) {
      console.error('Error deleting video:', error);
      toast.error('فشل حذف الفيديو');
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeft className="w-5 h-5 ml-2" />
            رجوع
          </Button>
          <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Video className="w-6 h-6 text-primary" />
            فيديوهاتي
          </h1>
          <div className="w-20" />
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 sm:p-6">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : videos.length === 0 ? (
          <Card className="p-12 text-center">
            <Video className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">لا توجد فيديوهات</h3>
            <p className="text-muted-foreground">ابدأ برفع أول فيديو من لوحة التحكم</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {videos.map((video) => (
              <Card key={video.id} className="overflow-hidden hover:shadow-lg transition-all">
                <div className="relative h-48 bg-gradient-to-br from-primary/20 to-purple-500/20">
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

                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="px-2 py-1 bg-primary/10 text-primary rounded">{video.folder_name}</span>
                    <span>{new Date(video.created_at).toLocaleDateString('ar-EG')}</span>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => window.open(video.video_url, '_blank')}
                    >
                      <Play className="w-4 h-4 ml-2" />
                      مشاهدة
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(video.id, video.video_url)}
                      disabled={deleting === video.id}
                    >
                      {deleting === video.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
