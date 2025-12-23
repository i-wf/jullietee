"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowRight, Loader2, BookOpen, Users, Eye, Clock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

interface StudentProgress {
  studentId: number;
  studentName: string;
  viewedCount: number;
  totalFlashcards: number;
  lastViewed: string;
  flashcardsViewed: Array<{
    flashcardId: number;
    timesViewed: number;
    lastViewedAt: string;
  }>;
}

interface Props {
  lessonId: number;
  teacherId: number;
  lessonTitle?: string;
  onBack: () => void;
}

export function StudentFlashcardProgress({ lessonId, teacherId, lessonTitle, onBack }: Props) {
  const [progress, setProgress] = useState<StudentProgress[]>([]);
  const [totalFlashcards, setTotalFlashcards] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProgress();
  }, [lessonId, teacherId]);

  const fetchProgress = async () => {
    try {
      const response = await fetch(`/api/student-flashcard-progress?teacherId=${teacherId}&lessonId=${lessonId}`);
      if (response.ok) {
        const data = await response.json();
        setProgress(data.progress || []);
        setTotalFlashcards(data.totalFlashcards || 0);
      }
    } catch (error) {
      console.error('Error fetching progress:', error);
      toast.error('فشل تحميل تقدم الطلاب');
    } finally {
      setLoading(false);
    }
  };

  const getProgressPercentage = (viewed: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((viewed / total) * 100);
  };

  return (
    <div className="min-h-screen bg-background pb-8">
      <header className="sticky top-0 z-50 bg-card border-b border-border px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowRight className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-xl font-bold">تقدم الطلاب في البطاقات التعليمية</h1>
            {lessonTitle && (
              <p className="text-sm text-muted-foreground">{lessonTitle}</p>
            )}
          </div>
          <Badge variant="outline" className="gap-2">
            <BookOpen className="w-4 h-4" />
            {totalFlashcards} بطاقة
          </Badge>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : totalFlashcards === 0 ? (
          <Card className="p-8 text-center">
            <BookOpen className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">لا توجد بطاقات تعليمية</h3>
            <p className="text-muted-foreground">
              أضف بطاقات تعليمية للدرس لتتبع تقدم الطلاب
            </p>
          </Card>
        ) : progress.length === 0 ? (
          <Card className="p-8 text-center">
            <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">لم يشاهد أي طالب البطاقات بعد</h3>
            <p className="text-muted-foreground">
              سيظهر هنا تقدم الطلاب عندما يبدأون بمشاهدة البطاقات التعليمية
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            <Card className="p-4 bg-primary/5 border-primary/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Users className="w-6 h-6 text-primary" />
                  <div>
                    <p className="font-semibold">{progress.length} طالب</p>
                    <p className="text-sm text-muted-foreground">شاهدوا البطاقات</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={fetchProgress}>
                  تحديث
                </Button>
              </div>
            </Card>

            {progress.map((student) => {
              const percentage = getProgressPercentage(student.viewedCount, student.totalFlashcards);
              
              return (
                <Card key={student.studentId} className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Users className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold">{student.studentName}</p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" />
                            آخر مشاهدة: {new Date(student.lastViewed).toLocaleDateString('ar-EG')}
                          </div>
                        </div>
                      </div>
                      <div className="text-left">
                        <Badge 
                          variant={percentage === 100 ? 'default' : percentage > 50 ? 'secondary' : 'outline'}
                          className={percentage === 100 ? 'bg-green-500' : ''}
                        >
                          {student.viewedCount}/{student.totalFlashcards}
                        </Badge>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Progress value={percentage} className="h-2" />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>التقدم</span>
                        <span>{percentage}%</span>
                      </div>
                    </div>

                    {student.flashcardsViewed.length > 0 && (
                      <div className="pt-2 border-t border-border">
                        <p className="text-xs text-muted-foreground mb-2">تفاصيل المشاهدة:</p>
                        <div className="flex flex-wrap gap-2">
                          {student.flashcardsViewed.slice(0, 5).map((fc) => (
                            <Badge key={fc.flashcardId} variant="outline" className="text-xs">
                              <Eye className="w-3 h-3 ml-1" />
                              {fc.timesViewed} مرة
                            </Badge>
                          ))}
                          {student.flashcardsViewed.length > 5 && (
                            <Badge variant="outline" className="text-xs">
                              +{student.flashcardsViewed.length - 5} أخرى
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
