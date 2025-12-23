"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { 
  Video, FileText, ClipboardList, Sparkles, BookOpen, Loader2, 
  Star, MessageSquare, Send, X, Play, Pause, Volume2, VolumeX,
  Maximize, SkipBack, SkipForward, Settings, Clock
} from 'lucide-react';
import { FlashcardViewer } from '../FlashcardViewer';
import { HomeworkQuiz } from '../HomeworkQuiz';
import { toast } from 'sonner';
import { Slider } from '@/components/ui/slider';
import CloudflareVideoPlayer from './CloudflareVideoPlayer';

interface Lesson {
  id: number;
  title: string;
  description: string;
  videoUrl: string | null;
  cloudflareStreamId: string | null;
  cloudflarePlaybackUrl: string | null;
  studyPdfUrl: string | null;
  homeworkPdfUrl: string | null;
  lessonNotes: string | null;
  grade: string;
  createdAt?: string;
}

interface Chapter {
  id: number;
  title: string;
  timestamp: number;
  description: string | null;
}

interface Comment {
  id: number;
  studentName: string | null;
  commentText: string;
  createdAt: string;
}

interface EnhancedLessonViewProps {
  lesson: Lesson;
  studentId?: number;
  onClose: () => void;
}

export function EnhancedLessonView({ lesson, studentId, onClose }: EnhancedLessonViewProps) {
  const [activeTab, setActiveTab] = useState('video');
  const [summary, setSummary] = useState<string | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [rating, setRating] = useState(0);
  const [submittingRating, setSubmittingRating] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isSeen, setIsSeen] = useState(false);
    const [markingSeen, setMarkingSeen] = useState(false);
  
    useEffect(() => {
      fetchSummary();
      fetchChapters();
      fetchComments();
      checkIfSeen();
    }, [lesson.id]);
  
    const checkIfSeen = async () => {
      if (!studentId) return;
      try {
        const response = await fetch(`/api/student-progress?studentId=${studentId}&lessonId=${lesson.id}`);
        if (response.ok) {
          const data = await response.json();
          if (data && data.length > 0) {
            setIsSeen(data[0].isSeen);
          }
        }
      } catch (error) {
        console.error('Error checking seen status:', error);
      }
    };
  
    const handleMarkAsSeen = async () => {
      if (!studentId) return;
      setMarkingSeen(true);
      try {
        const response = await fetch('/api/student-progress/seen', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ studentId, lessonId: lesson.id, isSeen: true })
        });
        if (response.ok) {
          setIsSeen(true);
          toast.success('تم تحديد الدرس كمشاهد ✓');
        }
      } catch (error) {
        toast.error('فشل تحديث الحالة');
      } finally {
        setMarkingSeen(false);
      }
    };

  const fetchSummary = async () => {
    try {
      const response = await fetch(`/api/ai-summaries?lessonId=${lesson.id}`);
      if (response.ok) {
        const data = await response.json();
        setSummary(data.summaryText);
      }
    } catch (error) {
      console.error('Error fetching summary:', error);
    }
  };

  const fetchChapters = async () => {
    try {
      const response = await fetch(`/api/video-chapters?lessonId=${lesson.id}`);
      if (response.ok) {
        const data = await response.json();
        setChapters(data);
      }
    } catch (error) {
      console.error('Error fetching chapters:', error);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await fetch(`/api/lesson-comments?lessonId=${lesson.id}`);
      if (response.ok) {
        const data = await response.json();
        setComments(data);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const handleSubmitComment = async () => {
    if (!studentId || !newComment.trim()) return;
    
    setSubmittingComment(true);
    try {
      const response = await fetch('/api/lesson-comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonId: lesson.id,
          studentId,
          commentText: newComment.trim()
        })
      });

      if (response.ok) {
        toast.success('تم إضافة التعليق بنجاح');
        setNewComment('');
        fetchComments();
      }
    } catch (error) {
      toast.error('فشل إضافة التعليق');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleSubmitRating = async (ratingValue: number) => {
    if (!studentId) return;
    
    setSubmittingRating(true);
    setRating(ratingValue);
    
    try {
      const lessonResponse = await fetch(`/api/lessons?id=${lesson.id}`);
      if (lessonResponse.ok) {
        const lessonData = await lessonResponse.json();
        
        const response = await fetch('/api/ratings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentId,
            teacherId: lessonData.teacherId,
            folderId: lessonData.folderId,
            rating: ratingValue
          })
        });

        if (response.ok) {
          toast.success('شكراً لتقييمك! 🎉');
        }
      }
    } catch (error) {
      toast.error('فشل إرسال التقييم');
    } finally {
      setSubmittingRating(false);
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl h-[90vh] p-0 gap-0 bg-background/95 backdrop-blur-xl">
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between p-4 sm:p-6 border-b border-border/50">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-lg sm:text-2xl font-bold text-foreground">{lesson.title}</h2>
                  {studentId && (
                    <Button
                      size="sm"
                      variant={isSeen ? "ghost" : "outline"}
                      onClick={handleMarkAsSeen}
                      disabled={markingSeen || isSeen}
                      className={`h-7 px-3 rounded-full text-[10px] font-black transition-all ${
                        isSeen 
                          ? 'bg-green-500/10 text-green-500 border-green-500/20' 
                          : 'bg-[#007acc]/10 text-[#007acc] border-[#007acc]/30 hover:bg-[#007acc] hover:text-white'
                      }`}
                    >
                      {markingSeen ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : isSeen ? (
                        <>تمت المشاهدة ✓</>
                      ) : (
                        <>تحديد كمشاهد</>
                      )}
                    </Button>
                  )}
                </div>
                {lesson.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">{lesson.description}</p>
                )}
              </div>
              <Button variant="ghost" size="icon" onClick={onClose} className="ml-4 flex-shrink-0">
                <X className="w-5 h-5" />
              </Button>
            </div>

            {/* Navbar with chapter bubbles */}
            <div className="border-b border-border/50 bg-card/50 p-3">
              <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
                <button
                  onClick={() => setActiveTab('video')}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full transition-all ${
                    activeTab === 'video' ? 'bg-primary text-primary-foreground shadow-lg' : 'bg-secondary hover:bg-secondary/80'
                  }`}
                >
                  <Video className="w-4 h-4" />
                  <span className="text-sm font-medium">الفيديو</span>
                </button>

                {chapters.length > 0 && chapters.map((chapter, idx) => (
                  <button
                    key={chapter.id}
                    onClick={() => setActiveTab('video')}
                    className="flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full bg-primary/10 hover:bg-primary/20 transition-all"
                  >
                    <Clock className="w-3.5 h-3.5 text-primary" />
                    <span className="text-xs font-medium">{chapter.title}</span>
                  </button>
                ))}

                <button
                  onClick={() => setActiveTab('notes')}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full transition-all ${
                    activeTab === 'notes' ? 'bg-primary text-primary-foreground shadow-lg' : 'bg-secondary hover:bg-secondary/80'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span className="text-sm font-medium">المذاكرة</span>
                </button>

                <button
                  onClick={() => setActiveTab('homework')}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full transition-all ${
                    activeTab === 'homework' ? 'bg-primary text-primary-foreground shadow-lg' : 'bg-secondary hover:bg-secondary/80'
                  }`}
                >
                  <ClipboardList className="w-4 h-4" />
                  <span className="text-sm font-medium">الواجب</span>
                </button>

                <button
                  onClick={() => setActiveTab('summary')}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full transition-all ${
                    activeTab === 'summary' ? 'bg-primary text-primary-foreground shadow-lg' : 'bg-secondary hover:bg-secondary/80'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span className="text-sm font-medium">الملخص</span>
                </button>

                <button
                  onClick={() => setActiveTab('cards')}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full transition-all ${
                    activeTab === 'cards' ? 'bg-primary text-primary-foreground shadow-lg' : 'bg-secondary hover:bg-secondary/80'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  <span className="text-sm font-medium">بطاقات</span>
                </button>

                <button
                  onClick={() => setActiveTab('comments')}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full transition-all ${
                    activeTab === 'comments' ? 'bg-primary text-primary-foreground shadow-lg' : 'bg-secondary hover:bg-secondary/80'
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span className="text-sm font-medium">التعليقات</span>
                </button>
              </div>
            </div>

            {/* Content */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
              <div className="hidden"></div>

            <div className="flex-1 overflow-y-auto">
                {/* Video Tab */}
                <TabsContent value="video" className="m-0 p-4 space-y-4">
                  {lesson.cloudflarePlaybackUrl || lesson.videoUrl ? (
                    <>
                      <div className="aspect-video bg-black rounded-xl overflow-hidden">
                        {lesson.cloudflarePlaybackUrl ? (
                          <CloudflareVideoPlayer
                            playbackUrl={lesson.cloudflarePlaybackUrl}
                            streamId={lesson.cloudflareStreamId || ''}
                            title={lesson.title}
                          />
                          ) : lesson.videoUrl ? (
                            <video 
                              key={lesson.videoUrl}
                              src={lesson.videoUrl} 
                              controls 
                              controlsList="nodownload" 
                              className="w-full h-full"
                              onError={(e) => {
                                console.error("Video error:", e);
                                const video = e.target as HTMLVideoElement;
                                if (video.src) {
                                  toast.error("فشل تحميل الفيديو. يرجى التأكد من الرابط.");
                                }
                              }}
                            />
                          ) : (
                          <div className="w-full h-full flex items-center justify-center bg-muted">
                            <p className="text-muted-foreground">عذراً، الفيديو غير متوفر</p>
                          </div>
                        )}
                      </div>


                    {/* Video Chapters */}
                    {chapters.length > 0 && (
                      <Card className="p-4">
                        <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
                          <Clock className="w-5 h-5 text-primary" />
                          فهرس الدرس
                        </h3>
                        <div className="space-y-2">
                          {chapters.map((chapter) => (
                            <button
                              key={chapter.id}
                              className="w-full text-right p-3 rounded-lg border border-border hover:bg-secondary/50 transition-colors"
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <p className="font-medium text-foreground">{chapter.title}</p>
                                  {chapter.description && (
                                    <p className="text-sm text-muted-foreground mt-1">{chapter.description}</p>
                                  )}
                                </div>
                                <span className="text-sm text-primary font-mono flex-shrink-0 mr-3">
                                  {formatTime(chapter.timestamp)}
                                </span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </Card>
                    )}

                    {lesson.lessonNotes && (
                      <Card className="p-4 bg-primary/5">
                        <h4 className="font-bold text-foreground mb-2">ملاحظات المعلم</h4>
                        <p className="text-sm text-foreground whitespace-pre-wrap">{lesson.lessonNotes}</p>
                      </Card>
                    )}
                  </>
                ) : (
                  <Card className="p-12 text-center">
                    <Video className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">لا يوجد فيديو لهذا الدرس</p>
                  </Card>
                )}
              </TabsContent>

              {/* Notes Tab */}
              <TabsContent value="notes" className="m-0 p-4">
                {lesson.studyPdfUrl ? (
                  <div className="space-y-4">
                    <iframe 
                      src={lesson.studyPdfUrl} 
                      className="w-full h-[70vh] rounded-lg border-2 border-border" 
                      title="Study PDF" 
                    />
                    <Button className="w-full" asChild>
                      <a href={lesson.studyPdfUrl} target="_blank" rel="noopener noreferrer">
                        فتح في نافذة جديدة
                      </a>
                    </Button>
                  </div>
                ) : (
                  <Card className="p-12 text-center">
                    <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">لا توجد مذاكرة لهذا الدرس</p>
                  </Card>
                )}
              </TabsContent>

              {/* Homework Tab */}
              <TabsContent value="homework" className="m-0 p-4">
                {lesson.homeworkPdfUrl ? (
                  <div className="space-y-4">
                    <iframe 
                      src={lesson.homeworkPdfUrl} 
                      className="w-full h-[60vh] rounded-lg border-2 border-border" 
                      title="Homework PDF" 
                    />
                    <HomeworkQuiz lessonId={lesson.id} studentId={studentId} />
                  </div>
                ) : (
                  <Card className="p-12 text-center">
                    <ClipboardList className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">لا يوجد واجب لهذا الدرس</p>
                  </Card>
                )}
              </TabsContent>

              {/* Summary Tab */}
              <TabsContent value="summary" className="m-0 p-4">
                {summary ? (
                  <Card className="p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Sparkles className="w-5 h-5 text-primary" />
                      <h3 className="font-bold text-lg">ملخص الدرس</h3>
                    </div>
                    <div className="prose prose-invert max-w-none">
                      <p className="text-foreground whitespace-pre-wrap leading-relaxed">{summary}</p>
                    </div>
                  </Card>
                ) : (
                  <Card className="p-12 text-center">
                    <Sparkles className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">لم يتم إنشاء ملخص لهذا الدرس بعد</p>
                  </Card>
                )}
              </TabsContent>

              {/* Flashcards Tab */}
              <TabsContent value="cards" className="m-0 p-4">
                <FlashcardViewer lessonId={lesson.id} />
              </TabsContent>

              {/* Comments Tab */}
              <TabsContent value="comments" className="m-0 p-4 space-y-4">
                {studentId && (
                  <Card className="p-4">
                    <Textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="اكتب تعليقك على الحصة..."
                      className="mb-3 text-right"
                      rows={3}
                    />
                    <Button 
                      onClick={handleSubmitComment} 
                      disabled={submittingComment || !newComment.trim()} 
                      className="w-full"
                    >
                      {submittingComment ? <Loader2 className="w-4 h-4 ml-2 animate-spin" /> : <Send className="w-4 h-4 ml-2" />}
                      إرسال التعليق
                    </Button>
                  </Card>
                )}

                <div className="space-y-3">
                  {comments.map((comment) => (
                    <Card key={comment.id} className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-foreground">{comment.studentName || 'طالب'}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(comment.createdAt).toLocaleDateString('ar-EG')}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{comment.commentText}</p>
                    </Card>
                  ))}
                  {comments.length === 0 && (
                    <Card className="p-12 text-center">
                      <MessageSquare className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">لا توجد تعليقات بعد</p>
                    </Card>
                  )}
                </div>
              </TabsContent>
            </div>
          </Tabs>

          {/* Rating Footer */}
          {studentId && (
            <div className="border-t border-border/50 bg-card/50 p-4">
              <div className="max-w-4xl mx-auto">
                <p className="text-sm text-center text-muted-foreground mb-3">قيّم تجربتك</p>
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => handleSubmitRating(star)}
                      disabled={submittingRating}
                      className="transition-all hover:scale-125 disabled:opacity-50"
                    >
                      <Star
                        className={`w-8 h-8 sm:w-10 sm:h-10 transition-colors ${
                          star <= rating
                            ? 'fill-yellow-500 text-yellow-500'
                            : 'text-muted-foreground hover:text-yellow-400'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
