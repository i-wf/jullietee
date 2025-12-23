"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Video, FileText, BookOpen, Loader2, FolderOpen, Lock, Gift, Eye, Check, Wallet } from 'lucide-react';
import { LessonDetailModal } from './LessonDetailModal';
import { TeacherInfoBar } from './TeacherInfoBar';
import { SubscriptionDialog } from './SubscriptionDialog';
import { toast } from 'sonner';

interface Lesson {
  id: number;
  title: string;
  description: string;
  videoUrl: string | null;
  studyPdfUrl: string | null;
  homeworkPdfUrl: string | null;
  grade: string;
  isFree: boolean;
  coverImage?: string | null;
}

interface Folder {
  id: number;
  name: string;
  grade: string;
  teacherId: number;
}

interface StudentFolderViewProps {
  folder: Folder;
  studentId?: number;
  onBack: () => void;
}

export function StudentFolderView({ folder, studentId, onBack }: StudentFolderViewProps) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [hasSubscription, setHasSubscription] = useState(false);
  const [subscriptionData, setSubscriptionData] = useState<any>(null);
  const [showSubscriptionDialog, setShowSubscriptionDialog] = useState(false);
  const [seenLessons, setSeenLessons] = useState<Set<number>>(new Set());
  const [markingSeen, setMarkingSeen] = useState<number | null>(null);

  useEffect(() => {
    fetchLessons();
    checkSubscription();
    if (studentId) {
      fetchProgress();
    }
  }, [folder.id]);

  const fetchProgress = async () => {
    try {
      const response = await fetch(`/api/student-progress/analytics?studentId=${studentId}`);
      if (response.ok) {
        const data = await response.json();
        const seen = new Set<number>(data.filter((p: any) => p.isSeen).map((p: any) => p.lessonId));
        setSeenLessons(seen);
      }
    } catch (error) {
      console.error('Error fetching progress:', error);
    }
  };

  const handleMarkAsSeen = async (e: React.MouseEvent, lessonId: number) => {
    e.stopPropagation();
    if (!studentId) return;

    setMarkingSeen(lessonId);
    try {
      const isAlreadySeen = seenLessons.has(lessonId);
      const response = await fetch('/api/student-progress/seen', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          lessonId,
          isSeen: !isAlreadySeen
        })
      });

      if (response.ok) {
        const newSeen = new Set(seenLessons);
        if (isAlreadySeen) {
          newSeen.delete(lessonId);
          toast.success('تم إلغاء علامة المشاهدة');
        } else {
          newSeen.add(lessonId);
          toast.success('تم تحديد الدرس كمشاهد ✓');
        }
        setSeenLessons(newSeen);
      }
    } catch (error) {
      toast.error('فشل تحديث الحالة');
    } finally {
      setMarkingSeen(null);
    }
  };

  const fetchLessons = async () => {
    try {
      const response = await fetch(`/api/lessons?folderId=${folder.id}&limit=100`);
      if (response.ok) {
        const data = await response.json();
        setLessons(data);
      }
    } catch (error) {
      console.error('Error fetching lessons:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkSubscription = async () => {
    if (!studentId) return;

    try {
      const response = await fetch(`/api/subscriptions/check?studentId=${studentId}&folderId=${folder.id}`);
      if (response.ok) {
        const data = await response.json();
        setHasSubscription(data.hasAccess);
        setSubscriptionData(data.subscription);
      }
    } catch (error) {
      console.error('Error checking subscription:', error);
    }
  };

  const handleLessonClick = (lesson: Lesson) => {
    if (lesson.isFree || hasSubscription) {
      setSelectedLesson(lesson);
    } else {
      toast.error('يجب الاشتراك للوصول إلى هذا الدرس');
      setShowSubscriptionDialog(true);
    }
  };

  const freeLessons = lessons.filter(l => l.isFree);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-[#252526]/95 backdrop-blur-md border-b border-[#3e3e42] px-3 sm:px-6 py-2.5 sm:py-4 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Button
              variant="ghost"
              onClick={onBack}
              className="gap-1 sm:gap-2 hover:bg-white/10 shrink-0 text-white px-2 sm:px-3 h-8 sm:h-10 rounded-xl border border-[#3e3e42] bg-[#1e1e1e] shadow-lg"
            >
              <ArrowRight className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
              <span className="font-bold text-[10px] sm:text-sm">رجوع</span>
            </Button>
            <div className="flex items-center gap-1.5 min-w-0 overflow-hidden">
              <h1 className="text-[11px] xs:text-sm sm:text-2xl font-black text-white truncate leading-tight">{folder.name}</h1>
            </div>
          </div>
          <div className="shrink-0 flex items-center gap-1.5 sm:gap-2">
            <div className="flex items-center gap-1 px-1.5 sm:px-2.5 py-1 bg-[#1e1e1e] rounded-lg border border-[#3e3e42]">
              <Wallet className="w-3 h-3 sm:w-4 sm:h-4 text-[#007acc]" />
              <span className="text-[10px] sm:text-sm font-black text-white whitespace-nowrap">
                {typeof window !== 'undefined' ? (window as any).__USER_BALANCE__ || 0 : 0} ج.م
              </span>
            </div>
          </div>
        </div>
      </header>


      {/* Main Content */}
      <main className="max-w-7xl mx-auto pt-24 p-6">
        {/* Teacher Info Bar */}
        {studentId && (
          <TeacherInfoBar
            teacherId={folder.teacherId}
            folderId={folder.id}
            studentId={studentId}
            grade={folder.grade}
          />
        )}

        {/* Subscription Status Removed as requested */}


        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : lessons.length === 0 ? (
          <Card className="p-12 text-center">
            <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">لا توجد دروس</h3>
            <p className="text-muted-foreground">لم يتم إضافة دروس في هذا المجلد بعد</p>
          </Card>
        ) : (
          <div className="flex flex-col gap-4">
            {lessons.map((lesson) => {
              const isLocked = !lesson.isFree && !hasSubscription;
              const defaultHeroImage = "https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/project-uploads/8d99043c-25ea-4e96-aa89-af09482cbae3/generated_images/professional-egyptian-male-teacher-in-fo-bd52e167-20251208031722.jpg";
              const heroImage = lesson.coverImage || defaultHeroImage;

              return (
                <Card
                  key={lesson.id}
                  className={`group relative overflow-hidden bg-[#252526] border-[#3e3e42] transition-all hover:border-[#007acc]/50 hover:shadow-lg hover:shadow-[#007acc]/5 ${isLocked ? 'opacity-75' : 'cursor-pointer'
                    }`}
                  onClick={() => handleLessonClick(lesson)}
                >
                  <div className="flex flex-col sm:flex-row gap-4 p-4">
                    {/* Image Section */}
                    <div className="w-full sm:w-64 h-48 sm:h-40 shrink-0 relative rounded-xl overflow-hidden bg-[#1e1e1e]">
                      <img
                        src={heroImage}
                        alt={lesson.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                      {/* Floating Badges */}
                      <div className="absolute top-2 right-2 flex flex-col gap-2">
                        {lesson.isFree && (
                          <span className="px-2 py-1 bg-green-500 text-white text-[10px] font-bold rounded-lg shadow-lg flex items-center gap-1 animate-pulse">
                            <Gift className="w-3 h-3" />
                            مجاني
                          </span>
                        )}
                        {isLocked && (
                          <span className="px-2 py-1 bg-red-500/90 text-white text-[10px] font-bold rounded-lg shadow-lg flex items-center gap-1 backdrop-blur-sm">
                            <Lock className="w-3 h-3" />
                            اشتراك
                          </span>
                        )}
                      </div>

                      {/* Video Duration placeholder since we don't have it in DB yet */}
                      <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/60 backdrop-blur-sm rounded-lg text-white text-[10px] font-bold flex items-center gap-1">
                        <Video className="w-3 h-3" />
                        45:00
                      </div>
                    </div>

                    {/* Content Section */}
                    <div className="flex-1 min-w-0 flex flex-col">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <div className="space-y-1">
                          <h3 className="text-lg sm:text-xl font-black text-white group-hover:text-[#007acc] transition-colors line-clamp-2">
                            {lesson.title}
                          </h3>
                          <div className="flex items-center gap-2 text-gray-400 text-xs font-bold">
                            <span className="flex items-center gap-1">
                              <BookOpen className="w-3.5 h-3.5 text-[#007acc]" />
                              {folder.name}
                            </span>
                            <span className="w-1 h-1 rounded-full bg-gray-600" />
                            <span>{lesson.grade}</span>
                          </div>
                        </div>

                        {!isLocked && (
                          <button
                            onClick={(e) => handleMarkAsSeen(e, lesson.id)}
                            disabled={markingSeen === lesson.id}
                            className={`shrink-0 px-3 py-1.5 rounded-lg border transition-all flex items-center gap-1.5 ${seenLessons.has(lesson.id)
                                ? 'bg-green-500/10 text-green-400 border-green-500/30 hover:bg-green-500/20'
                                : 'bg-[#1e1e1e] text-gray-400 border-[#3e3e42] hover:bg-[#007acc]/10 hover:text-[#007acc] hover:border-[#007acc]/30'
                              }`}
                          >
                            {markingSeen === lesson.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : seenLessons.has(lesson.id) ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                            <span className="text-[10px] font-black hidden sm:inline">
                              {seenLessons.has(lesson.id) ? 'تمت المشاهدة' : 'مشاهدة'}
                            </span>
                          </button>
                        )}
                      </div>

                      <p className="text-gray-400 text-sm leading-relaxed line-clamp-2 mb-4">
                        {lesson.description || 'لا يوجد وصف لهذا الدرس'}
                      </p>

                      <div className="mt-auto flex flex-wrap items-center gap-3 pt-4 border-t border-[#3e3e42]/50">
                        {/* Resources Badges */}
                        <div className="flex items-center gap-2">
                          {lesson.videoUrl && (
                            <div className="w-8 h-8 rounded-full bg-[#1e1e1e] border border-[#3e3e42] flex items-center justify-center" title="فيديو">
                              <Video className="w-4 h-4 text-[#007acc]" />
                            </div>
                          )}
                          {lesson.studyPdfUrl && (
                            <div className="w-8 h-8 rounded-full bg-[#1e1e1e] border border-[#3e3e42] flex items-center justify-center" title="ملف الشرح">
                              <FileText className="w-4 h-4 text-orange-400" />
                            </div>
                          )}
                          {lesson.homeworkPdfUrl && (
                            <div className="w-8 h-8 rounded-full bg-[#1e1e1e] border border-[#3e3e42] flex items-center justify-center" title="الواجب">
                              <BookOpen className="w-4 h-4 text-purple-400" />
                            </div>
                          )}
                        </div>

                        {/* Action Button */}
                        <div className="mr-auto">
                          <span className={`text-xs font-black flex items-center gap-1 ${isLocked ? 'text-gray-500' : 'text-[#007acc]'
                            }`}>
                            {isLocked ? 'محتوى مغلق' : 'ابدأ الدرس'}
                            {!isLocked && <ArrowRight className="w-3.5 h-3.5 animate-pulse" />}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      {/* Lesson Detail Modal */}
      {selectedLesson && (
        <LessonDetailModal
          lesson={selectedLesson}
          studentId={studentId}
          onClose={() => setSelectedLesson(null)}
        />
      )}

      {/* Subscription Dialog */}
      {showSubscriptionDialog && studentId && (
        <SubscriptionDialog
          isOpen={showSubscriptionDialog}
          onClose={() => setShowSubscriptionDialog(false)}
          folderId={folder.id}
          folderName={folder.name}
          studentId={studentId}
          onSubscriptionSuccess={checkSubscription}
        />
      )}
    </div>
  );
}

