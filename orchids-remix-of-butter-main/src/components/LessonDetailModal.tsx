"use client";

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Video, FileText, ClipboardList, Sparkles, BookOpen, Loader2, Calendar, Copy, CheckCircle, FileCheck2, Star, MessageSquare, Send, PenLine, Play, Pause, Volume2, VolumeX, Maximize, Minimize, HelpCircle } from 'lucide-react';
import { FlashcardViewer } from './FlashcardViewer';
import { HomeworkQuiz } from './HomeworkQuiz';
import { HomeworkPdfSubmission } from './HomeworkPdfSubmission';
import CloudflareVideoPlayer from './student/CloudflareVideoPlayer';
import { toast } from 'sonner';

interface Lesson {
  id: number;
  title: string;
  description: string;
  videoUrl: string | null;
  studyPdfUrl: string | null;
  homeworkPdfUrl: string | null;
  lessonNotes: string | null;
  grade: string;
  createdAt?: string;
  coverImage?: string | null;
  teacherId?: number;
}

interface Comment {
  id: number;
  lessonId: number;
  studentId: number;
  commentText: string;
  createdAt: string;
  studentName: string | null;
}

interface LessonDetailModalProps {
  lesson: Lesson;
  studentId?: number;
  onClose: () => void;
  isTeacher?: boolean;
}

function getYouTubeEmbedUrl(url: string): string | null {
  if (!url) return null;
  if (url.includes('youtube.com/embed/')) return url;
  
  let videoId = null;
  const watchMatch = url.match(/[?&]v=([^&]+)/);
  if (watchMatch) videoId = watchMatch[1];
  
  const shortMatch = url.match(/youtu\.be\/([^?&]+)/);
  if (shortMatch) videoId = shortMatch[1];
  
  const embedMatch = url.match(/youtube\.com\/embed\/([^?&]+)/);
  if (embedMatch) videoId = embedMatch[1];
  
  if (videoId) return `https://www.youtube.com/embed/${videoId}`;
  return null;
}

function isYouTubeUrl(url: string): boolean {
  return url.includes('youtube.com') || url.includes('youtu.be');
}

function CustomVideoPlayer({ videoUrl }: { videoUrl: string }) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const [isMuted, setIsMuted] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [showControls, setShowControls] = React.useState(true);
  const [isFullscreen, setIsFullscreen] = React.useState(false);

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

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

    const toggleFullscreen = async () => {
      if (containerRef.current) {
        try {
          if (!isFullscreen) {
            if (containerRef.current.requestFullscreen) {
              await containerRef.current.requestFullscreen();
            } else if ((containerRef.current as any).webkitRequestFullscreen) {
              await (containerRef.current as any).webkitRequestFullscreen();
            } else if ((containerRef.current as any).msRequestFullscreen) {
              await (containerRef.current as any).msRequestFullscreen();
            }
          } else {
            if (document.exitFullscreen) {
              await document.exitFullscreen();
            } else if ((document as any).webkitExitFullscreen) {
              await (document as any).webkitExitFullscreen();
            } else if ((document as any).msExitFullscreen) {
              await (document as any).msExitFullscreen();
            }
          }
          setIsFullscreen(!isFullscreen);
        } catch (error) {
          console.error('Fullscreen error:', error);
          toast.error('عذراً، لا يمكن تشغيل وضع ملء الشاشة في هذا المتصفح');
        }
      }
    };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime;
      const dur = videoRef.current.duration;
      setCurrentTime(current);
      setDuration(dur);
      setProgress((current / dur) * 100);
    }
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (videoRef.current) {
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const percentage = clickX / rect.width;
      videoRef.current.currentTime = percentage * videoRef.current.duration;
    }
  };

  const formatTime = (time: number) => {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full bg-black group"
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => isPlaying && setShowControls(false)}
    >
      <video
        ref={videoRef}
        src={videoUrl}
        className="w-full h-full"
        preload="metadata"
        onTimeUpdate={handleTimeUpdate}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onLoadedMetadata={() => setDuration(videoRef.current?.duration || 0)}
        onClick={togglePlay}
      >
        <source src={videoUrl} type="video/mp4" />
        <source src={videoUrl} type="video/webm" />
        متصفحك لا يدعم تشغيل الفيديو
      </video>

      {/* Center Play/Pause Button */}
      <div 
        className={`absolute inset-0 flex items-center justify-center cursor-pointer transition-opacity duration-300 ${
          showControls || !isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
        onClick={togglePlay}
      >
        <div className="w-20 h-20 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center border-2 border-white/40 hover:bg-black/80 transition-all hover:scale-110">
          {isPlaying ? (
            <Pause className="w-10 h-10 text-white" fill="white" />
          ) : (
            <Play className="w-10 h-10 text-white ml-1" fill="white" />
          )}
        </div>
      </div>

      {/* Bottom Controls */}
      <div 
        className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-4 transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
      >
        {/* Progress Bar */}
        <div 
          className="w-full h-1.5 bg-white/30 rounded-full cursor-pointer mb-3 group/progress"
          onClick={handleProgressClick}
        >
          <div 
            className="h-full bg-white rounded-full relative transition-all"
            style={{ width: `${progress}%` }}
          >
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover/progress:opacity-100 transition-opacity" />
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={togglePlay} className="text-white hover:text-white/80 transition-colors">
              {isPlaying ? <Pause className="w-6 h-6" fill="white" /> : <Play className="w-6 h-6" fill="white" />}
            </button>
            <button onClick={toggleMute} className="text-white hover:text-white/80 transition-colors">
              {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
            </button>
            <span className="text-white text-sm font-medium">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>
          <button onClick={toggleFullscreen} className="text-white hover:text-white/80 transition-colors">
            {isFullscreen ? <Minimize className="w-6 h-6" /> : <Maximize className="w-6 h-6" />}
          </button>
        </div>
      </div>
    </div>
  );
}

function formatTimeSince(dateString: string): string {
  const now = new Date();
  const createdDate = new Date(dateString);
  const diffTime = Math.abs(now.getTime() - createdDate.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'اليوم';
  if (diffDays === 1) return 'منذ يوم واحد';
  if (diffDays === 2) return 'منذ يومين';
  if (diffDays <= 10) return `منذ ${diffDays} أيام`;
  return `منذ ${diffDays} يوم`;
}

export function LessonDetailModal({ lesson, studentId, onClose, isTeacher = false }: LessonDetailModalProps) {
  const [summary, setSummary] = useState<string | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [generatingSummary, setGeneratingSummary] = useState(false);
  const [activeTab, setActiveTab] = useState('video');
  const [copied, setCopied] = useState(false);
  const [ratings, setRatings] = useState<any[]>([]);
  const [loadingRatings, setLoadingRatings] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [manualSummary, setManualSummary] = useState('');
  const [savingManualSummary, setSavingManualSummary] = useState(false);
  const [showManualInput, setShowManualInput] = useState(false);
  const [qaList, setQaList] = useState<any[]>([]);
    const [loadingQA, setLoadingQA] = useState(false);
    const [isSeen, setIsSeen] = useState(false);
    const [markingSeen, setMarkingSeen] = useState(false);
  
    useEffect(() => {
      fetchSummary();
      fetchRatings();
      fetchComments();
      fetchQA();
      checkSeenStatus();
    }, [lesson.id]);
  
    const checkSeenStatus = async () => {
      if (!studentId || isTeacher) return;
      try {
        const response = await fetch(`/api/student-progress/seen?studentId=${studentId}&lessonId=${lesson.id}`);
        if (response.ok) {
          const data = await response.json();
          setIsSeen(data.isSeen);
        }
      } catch (error) {
        console.error('Error checking seen status:', error);
      }
    };
  
    const handleMarkSeen = async () => {
      if (!studentId || isTeacher || isSeen) return;
      setMarkingSeen(true);
      try {
        const response = await fetch('/api/student-progress/seen', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ studentId, lessonId: lesson.id, isSeen: true })
        });
        if (response.ok) {
          setIsSeen(true);
          toast.success('تم تحديد الدرس كتمت المشاهدة');
        }
      } catch (error) {
        toast.error('حدث خطأ أثناء تحديث الحالة');
      } finally {
        setMarkingSeen(false);
      }
    };
  
    const fetchQA = async () => {

    setLoadingQA(true);
    try {
      const response = await fetch(`/api/lesson-qa?lessonId=${lesson.id}`);
      if (response.ok) {
        const data = await response.json();
        setQaList(data);
      }
    } catch (error) {
      console.error('Error fetching QA:', error);
    } finally {
      setLoadingQA(false);
    }
  };

  const fetchSummary = async () => {
    setLoadingSummary(true);
    try {
      const response = await fetch(`/api/ai-summaries?lessonId=${lesson.id}`);
      if (response.ok) {
        const data = await response.json();
        setSummary(data.summaryText);
      }
    } catch (error) {
      console.error('Error fetching summary:', error);
    } finally {
      setLoadingSummary(false);
    }
  };

  const fetchRatings = async () => {
    setLoadingRatings(true);
    try {
      const lessonResponse = await fetch(`/api/lessons?id=${lesson.id}`);
      if (lessonResponse.ok) {
        const lessonData = await lessonResponse.json();
        const response = await fetch(`/api/ratings?teacherId=${lessonData.teacherId}&limit=50`);
        if (response.ok) {
          const data = await response.json();
          setRatings(data);
        }
      }
    } catch (error) {
      console.error('Error fetching ratings:', error);
    } finally {
      setLoadingRatings(false);
    }
  };

  const fetchComments = async () => {
    setLoadingComments(true);
    try {
      const response = await fetch(`/api/lesson-comments?lessonId=${lesson.id}`);
      if (response.ok) {
        const data = await response.json();
        setComments(data);
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleSubmitComment = async () => {
    if (!studentId || !newComment.trim()) {
      toast.error('يرجى كتابة تعليق');
      return;
    }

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
      } else {
        toast.error('فشل إضافة التعليق');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء إضافة التعليق');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleSaveManualSummary = async () => {
    if (!manualSummary.trim()) {
      toast.error('يرجى كتابة الملخص');
      return;
    }

    setSavingManualSummary(true);
    try {
      const response = await fetch('/api/ai-summaries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonId: lesson.id,
          summaryText: manualSummary.trim()
        })
      });

      if (response.ok) {
        toast.success('تم حفظ الملخص بنجاح');
        setSummary(manualSummary.trim());
        setShowManualInput(false);
        setManualSummary('');
      } else {
        toast.error('فشل حفظ الملخص');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء حفظ الملخص');
    } finally {
      setSavingManualSummary(false);
    }
  };

  const handleSubmitRating = async () => {
    if (!studentId || userRating === 0) {
      toast.error('يرجى اختيار تقييم');
      return;
    }

    setSubmittingRating(true);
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
            rating: userRating,
            reviewText: reviewText || null,
          }),
        });

        if (response.ok) {
          toast.success('تم إضافة التقييم بنجاح');
          setUserRating(0);
          setReviewText('');
          fetchRatings();
        } else {
          toast.error('فشل إضافة التقييم');
        }
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء إضافة التقييم');
    } finally {
      setSubmittingRating(false);
    }
  };

  const handleGenerateSummary = async () => {
    setGeneratingSummary(true);
    try {
      const response = await fetch('/api/ai-process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId: lesson.id, action: 'process-all' })
      });

      if (response.ok) {
        toast.success('تم إنشاء الملخص بنجاح!');
        await fetchSummary();
      } else {
        const error = await response.json();
        toast.error(error.error || 'فشل إنشاء الملخص');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء إنشاء الملخص');
    } finally {
      setGeneratingSummary(false);
    }
  };

  const handleCopySummary = async () => {
    if (!summary) return;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      toast.success('تم نسخ الملخص بنجاح');
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error('فشل نسخ الملخص');
    }
  };

  const videoEmbedUrl = lesson.videoUrl && isYouTubeUrl(lesson.videoUrl) 
    ? getYouTubeEmbedUrl(lesson.videoUrl) 
    : null;

  const averageRating = ratings.length > 0 
    ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length 
    : 0;

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[95vh] overflow-hidden flex flex-col p-0">
        <div className="flex h-full">
          {/* Sidebar Navigation */}
          <div className="w-16 bg-gradient-to-b from-primary/10 via-primary/5 to-background border-r border-border flex flex-col items-center py-4 gap-3">
            <button
              onClick={onClose}
              className="group relative flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all hover:bg-primary/10 text-muted-foreground hover:text-foreground cursor-pointer mb-2"
              title="رجوع"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span className="absolute right-full mr-2 px-2 py-1 bg-popover text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                رجوع
              </span>
            </button>

            <div className="w-10 h-px bg-border my-1" />

            <button
              onClick={() => setActiveTab('video')}
              disabled={!lesson.videoUrl}
              className={`group relative flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
                activeTab === 'video'
                  ? 'bg-primary text-primary-foreground shadow-lg scale-110'
                  : 'hover:bg-primary/10 text-muted-foreground hover:text-foreground'
              } ${!lesson.videoUrl ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <Video className="w-5 h-5" />
              <span className="absolute right-full mr-2 px-2 py-1 bg-popover text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                الفيديو
              </span>
            </button>

            <button
              onClick={() => setActiveTab('study')}
              disabled={!lesson.studyPdfUrl}
              className={`group relative flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
                activeTab === 'study'
                  ? 'bg-primary text-primary-foreground shadow-lg scale-110'
                  : 'hover:bg-primary/10 text-muted-foreground hover:text-foreground'
              } ${!lesson.studyPdfUrl ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <FileText className="w-5 h-5" />
              <span className="absolute right-full mr-2 px-2 py-1 bg-popover text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                المذاكرة
              </span>
            </button>

            <button
              onClick={() => setActiveTab('homework')}
              disabled={!lesson.homeworkPdfUrl}
              className={`group relative flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
                activeTab === 'homework'
                  ? 'bg-primary text-primary-foreground shadow-lg scale-110'
                  : 'hover:bg-primary/10 text-muted-foreground hover:text-foreground'
              } ${!lesson.homeworkPdfUrl ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <ClipboardList className="w-5 h-5" />
              <span className="absolute right-full mr-2 px-2 py-1 bg-popover text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                الواجب
              </span>
            </button>

            <button
              onClick={() => setActiveTab('summary')}
              className={`group relative flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
                activeTab === 'summary'
                  ? 'bg-primary text-primary-foreground shadow-lg scale-110'
                  : 'hover:bg-primary/10 text-muted-foreground hover:text-foreground'
              } cursor-pointer`}
            >
              <Sparkles className="w-5 h-5" />
              <span className="absolute right-full mr-2 px-2 py-1 bg-popover text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                الملخص
              </span>
            </button>

            <button
              onClick={() => setActiveTab('flashcards')}
              className={`group relative flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
                activeTab === 'flashcards'
                  ? 'bg-primary text-primary-foreground shadow-lg scale-110'
                  : 'hover:bg-primary/10 text-muted-foreground hover:text-foreground'
              } cursor-pointer`}
            >
              <BookOpen className="w-5 h-5" />
              <span className="absolute right-full mr-2 px-2 py-1 bg-popover text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                بطاقات
              </span>
            </button>

            <button
              onClick={() => setActiveTab('comments')}
              className={`group relative flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
                activeTab === 'comments'
                  ? 'bg-primary text-primary-foreground shadow-lg scale-110'
                  : 'hover:bg-primary/10 text-muted-foreground hover:text-foreground'
              } cursor-pointer`}
            >
              <MessageSquare className="w-5 h-5" />
              <span className="absolute right-full mr-2 px-2 py-1 bg-popover text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                التعليقات
              </span>
            </button>

            <button
              onClick={() => setActiveTab('qa')}
              className={`group relative flex flex-col items-center justify-center w-12 h-12 rounded-xl transition-all ${
                activeTab === 'qa'
                  ? 'bg-primary text-primary-foreground shadow-lg scale-110'
                  : 'hover:bg-primary/10 text-muted-foreground hover:text-foreground'
              } cursor-pointer`}
            >
              <HelpCircle className="w-5 h-5" />
              <span className="absolute right-full mr-2 px-2 py-1 bg-popover text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                الأسئلة والأجوبة
              </span>
            </button>
          </div>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Header */}
              {lesson.coverImage ? (
                <div className="relative h-32 overflow-hidden">
                  <img src={lesson.coverImage} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
                  <div className="absolute bottom-3 right-4 left-4 flex items-end justify-between">
                    <div>
                      <h2 className="text-xl font-bold text-foreground drop-shadow-lg">{lesson.title}</h2>
                      {lesson.createdAt && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                          <CheckCircle className={`w-4 h-4 ${isSeen ? 'text-green-500' : 'text-muted-foreground/30'}`} />
                          <Calendar className="w-4 h-4" />
                          <span>{formatTimeSince(lesson.createdAt)}</span>
                        </div>
                      )}
                    </div>
                    {studentId && !isTeacher && (
                      <Button
                        size="sm"
                        variant={isSeen ? "ghost" : "default"}
                        onClick={handleMarkSeen}
                        disabled={markingSeen || isSeen}
                        className={`gap-2 rounded-full ${isSeen ? 'text-green-500' : 'bg-primary hover:bg-primary/90'}`}
                      >
                        {markingSeen ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                        {isSeen ? 'تمت المشاهدة' : 'تحديد كمشاهدة'}
                      </Button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="px-6 py-4 border-b border-border flex items-center justify-between">
                  {studentId && !isTeacher && (
                      <Button
                        size="sm"
                        variant={isSeen ? "ghost" : "default"}
                        onClick={handleMarkSeen}
                        disabled={markingSeen || isSeen}
                        className={`gap-2 rounded-full ${isSeen ? 'text-green-500' : 'bg-primary hover:bg-primary/90'}`}
                      >
                        {markingSeen ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                        {isSeen ? 'تمت المشاهدة' : 'تحديد كمشاهدة'}
                      </Button>
                    )}
                  <div className="text-right">
                    <h2 className="text-xl font-bold">{lesson.title}</h2>
                    {lesson.createdAt && (
                      <div className="flex items-center justify-end gap-2 text-sm text-muted-foreground mt-1">
                        <span>({formatTimeSince(lesson.createdAt)})</span>
                        <Calendar className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                </div>
              )}
  
              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 overflow-hidden flex flex-col">
                <div className="flex-1 overflow-y-auto px-6 py-4 scrollbar-hide">

              <TabsContent value="video" className="mt-0">
                {lesson.videoUrl ? (
                  <div className="space-y-4">
                        <div className="aspect-video bg-secondary rounded-lg overflow-hidden">
                          {isYouTubeUrl(lesson.videoUrl!) ? (
                            <iframe
                              src={videoEmbedUrl!}
                              className="w-full h-full"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                              allowFullScreen
                              title={lesson.title}
                            />
                          ) : lesson.videoUrl!.includes('cloudflarestream.com') || lesson.videoUrl!.includes('customer-') ? (
                            <CloudflareVideoPlayer videoId={lesson.videoUrl!} />
                            ) : (
                              <CustomVideoPlayer videoUrl={lesson.videoUrl!} />
                            )}
                      </div>
                  
                  {lesson.lessonNotes && (
                    <Card className="p-4 bg-card/50 border-primary/20">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <FileCheck2 className="w-4 h-4 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-foreground mb-2">ملاحظات المعلم</h4>
                          <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">
                            {lesson.lessonNotes}
                          </p>
                        </div>
                      </div>
                    </Card>
                  )}

                  {/* Ratings Section */}
                  <Card className="p-4 sm:p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <MessageSquare className="w-5 h-5 text-primary" />
                      <h3 className="font-bold text-lg">التقييمات والمراجعات</h3>
                    </div>

                    {/* Average Rating */}
                    {ratings.length > 0 && (
                      <div className="flex items-center gap-4 mb-6 p-4 bg-primary/5 rounded-lg">
                        <div className="text-center">
                          <div className="text-3xl font-bold text-primary">{averageRating.toFixed(1)}</div>
                          <div className="flex items-center gap-1 mt-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-4 h-4 ${
                                  star <= Math.round(averageRating)
                                    ? 'fill-yellow-500 text-yellow-500'
                                    : 'text-muted-foreground'
                                }`}
                              />
                            ))}
                          </div>
                          <p className="text-xs text-muted-foreground mt-1">{ratings.length} تقييم</p>
                        </div>
                      </div>
                    )}

                    {/* Add Rating */}
                    {studentId && (
                      <div className="mb-6 p-4 border border-border rounded-lg">
                        <h4 className="font-medium mb-3">قيّم تجربتك</h4>
                        <div className="flex items-center gap-2 mb-3">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              onClick={() => setUserRating(star)}
                              className="transition-transform hover:scale-110"
                            >
                              <Star
                                className={`w-6 h-6 ${
                                  star <= userRating
                                    ? 'fill-yellow-500 text-yellow-500'
                                    : 'text-muted-foreground'
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                        <Textarea
                          value={reviewText}
                          onChange={(e) => setReviewText(e.target.value)}
                          placeholder="اكتب تعليقك (اختياري)"
                          className="mb-3 text-right"
                          rows={3}
                        />
                        <Button
                          onClick={handleSubmitRating}
                          disabled={submittingRating || userRating === 0}
                          className="w-full"
                        >
                          {submittingRating ? (
                            <>
                              <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                              جارٍ الإرسال...
                            </>
                          ) : (
                            'إرسال التقييم'
                          )}
                        </Button>
                      </div>
                    )}

                    {/* Ratings List */}
                    {loadingRatings ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                      </div>
                    ) : ratings.length > 0 ? (
                      <div className="space-y-4">
                        {ratings.slice(0, 5).map((rating) => (
                          <div key={rating.id} className="p-4 border border-border rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <Star
                                    key={star}
                                    className={`w-4 h-4 ${
                                      star <= rating.rating
                                        ? 'fill-yellow-500 text-yellow-500'
                                        : 'text-muted-foreground'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-sm text-muted-foreground">
                                {new Date(rating.createdAt).toLocaleDateString('ar-EG')}
                              </span>
                            </div>
                            {rating.reviewText && (
                              <p className="text-sm text-foreground">{rating.reviewText}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center text-muted-foreground py-8">
                        لا توجد تقييمات بعد. كن أول من يقيّم!
                      </p>
                    )}
                  </Card>
                </div>
              ) : (
                <Card className="p-8 sm:p-12 text-center">
                  <Video className="w-12 h-12 sm:w-16 sm:h-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm sm:text-base text-muted-foreground">لا يوجد فيديو لهذا الدرس</p>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="study" className="mt-0">
              {lesson.studyPdfUrl ? (
                <div className="space-y-4">
                  <iframe src={lesson.studyPdfUrl} className="w-full h-[400px] sm:h-[600px] rounded-lg border border-border" title="Study PDF" />
                  <Button className="w-full transition-all hover:scale-105" asChild>
                    <a href={lesson.studyPdfUrl} target="_blank" rel="noopener noreferrer">فتح في نافذة جديدة</a>
                  </Button>
                </div>
              ) : (
                <Card className="p-8 sm:p-12 text-center">
                  <FileText className="w-12 h-12 sm:w-16 sm:h-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm sm:text-base text-muted-foreground">لا يوجد ملف مذاكرة لهذا الدرس</p>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="homework" className="mt-0">
              {lesson.homeworkPdfUrl ? (
                <div className="space-y-4">
                  <HomeworkQuiz lessonId={lesson.id} studentId={studentId} />
                  {studentId && lesson.teacherId && (
                    <HomeworkPdfSubmission
                      lessonId={lesson.id}
                      studentId={studentId}
                      teacherId={lesson.teacherId}
                      homeworkPdfUrl={lesson.homeworkPdfUrl}
                    />
                  )}
                </div>
              ) : (
                <Card className="p-8 sm:p-12 text-center">
                  <ClipboardList className="w-12 h-12 sm:w-16 sm:h-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm sm:text-base text-muted-foreground">لا يوجد واجب لهذا الدرس</p>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="summary" className="mt-0">
              {loadingSummary ? (
                <Card className="p-8 sm:p-12 text-center">
                  <Loader2 className="w-6 h-6 sm:w-8 sm:h-8 animate-spin text-primary mx-auto mb-4" />
                  <p className="text-sm sm:text-base text-muted-foreground">جارٍ تحميل الملخص...</p>
                </Card>
              ) : summary ? (
                <Card className="p-4 sm:p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                      <h3 className="font-bold text-base sm:text-lg">ملخص الدرس</h3>
                    </div>
                    <Button variant="outline" size="sm" onClick={handleCopySummary} className="gap-2">
                      {copied ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                      <span className="text-xs sm:text-sm">{copied ? 'تم' : 'نسخ'}</span>
                    </Button>
                  </div>
                  <div className="prose prose-invert max-w-none">
                    <p className="text-sm sm:text-base text-foreground whitespace-pre-wrap leading-relaxed">{summary}</p>
                  </div>
                </Card>
              ) : (
                <Card className="p-8 sm:p-12 text-center">
                  <div className="max-w-md mx-auto space-y-4">
                    <Sparkles className="w-12 h-12 sm:w-16 sm:h-16 text-muted-foreground mx-auto" />
                    <h3 className="text-base sm:text-lg font-semibold text-foreground">لم يتم إنشاء ملخص لهذا الدرس بعد</h3>
                    
                    {isTeacher && showManualInput ? (
                      <div className="space-y-3">
                        <Textarea
                          value={manualSummary}
                          onChange={(e) => setManualSummary(e.target.value)}
                          placeholder="اكتب ملخص الدرس هنا..."
                          rows={6}
                          className="text-right"
                        />
                        <div className="flex gap-2">
                          <Button onClick={handleSaveManualSummary} disabled={savingManualSummary} className="flex-1">
                            {savingManualSummary ? <Loader2 className="w-4 h-4 ml-2 animate-spin" /> : <CheckCircle className="w-4 h-4 ml-2" />}
                            حفظ الملخص
                          </Button>
                          <Button variant="outline" onClick={() => setShowManualInput(false)}>إلغاء</Button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <Button onClick={handleGenerateSummary} disabled={generatingSummary} className="w-full" size="lg">
                          {generatingSummary ? <Loader2 className="w-4 h-4 ml-2 animate-spin" /> : <Sparkles className="w-4 h-4 ml-2" />}
                          إنشاء ملخص بالذكاء الاصطناعي
                        </Button>
                        {isTeacher && (
                          <Button variant="outline" onClick={() => setShowManualInput(true)} className="w-full">
                            <PenLine className="w-4 h-4 ml-2" />
                            كتابة ملخص يدوي
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="flashcards" className="mt-0">
              <FlashcardViewer lessonId={lesson.id} />
            </TabsContent>

            {/* Comments Tab */}
            <TabsContent value="comments" className="mt-0">
              <Card className="p-4 sm:p-6">
                <div className="flex items-center gap-2 mb-4">
                  <MessageSquare className="w-5 h-5 text-primary" />
                  <h3 className="font-bold text-lg">تعليقات الطلاب ({comments.length})</h3>
                </div>

                {/* Add Comment */}
                {studentId && !isTeacher && (
                  <div className="mb-6 p-4 border border-border rounded-lg bg-secondary/20">
                    <Textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="اكتب تعليقك على الحصة..."
                      className="mb-3 text-right"
                      rows={3}
                    />
                    <Button onClick={handleSubmitComment} disabled={submittingComment || !newComment.trim()} className="w-full">
                      {submittingComment ? <Loader2 className="w-4 h-4 ml-2 animate-spin" /> : <Send className="w-4 h-4 ml-2" />}
                      إرسال التعليق
                    </Button>
                  </div>
                )}

                {/* Comments List */}
                {loadingComments ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                  </div>
                ) : comments.length > 0 ? (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {comments.map((comment) => (
                      <div key={comment.id} className="p-4 border border-border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-foreground">{comment.studentName || 'طالب'}</span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(comment.createdAt).toLocaleDateString('ar-EG')}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">{comment.commentText}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    لا توجد تعليقات بعد. {studentId && !isTeacher && 'كن أول من يعلق!'}
                  </p>
                )}
                </Card>
              </TabsContent>

              {/* Q&A Tab */}
              <TabsContent value="qa" className="mt-0">
                <Card className="p-4 sm:p-6">
                  <div className="flex items-center gap-2 mb-6">
                    <HelpCircle className="w-6 h-6 text-primary" />
                    <h3 className="font-bold text-lg">الأسئلة والأجوبة المتكررة ({qaList.length})</h3>
                  </div>

                  {loadingQA ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                    </div>
                  ) : qaList.length > 0 ? (
                    <div className="space-y-4">
                      {qaList.map((qa) => (
                        <div key={qa.id} className="p-5 bg-secondary/20 border border-primary/10 rounded-2xl hover:bg-secondary/30 transition-colors">
                          <h4 className="font-bold text-foreground flex items-start gap-2 text-base mb-3">
                            <span className="text-primary text-lg">Q:</span>
                            {qa.question}
                          </h4>
                          <div className="flex items-start gap-2 text-muted-foreground bg-background/50 p-4 rounded-xl border border-primary/5">
                            <span className="text-green-500 font-bold text-lg">A:</span>
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">{qa.answer}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <HelpCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-20" />
                      <p className="text-muted-foreground">لا توجد أسئلة وأجوبة لهذا الدرس بعد.</p>
                    </div>
                  )}
                </Card>
              </TabsContent>
                </div>
              </Tabs>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
