"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ArrowRight, Loader2, BookOpen, CheckCircle, Clock, Sparkles, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';

interface FlashcardProgress {
  id: number;
  flashcardId: number;
  viewedAt: string;
  timesViewed: number;
  lastViewedAt: string;
}

interface Flashcard {
  id: number;
  question: string;
  answer: string;
  explanation?: string;
}

interface Props {
  studentId: number;
  lessonId: number;
  lessonTitle: string;
  onBack: () => void;
}

export function StudentFlashcardTracker({ studentId, lessonId, lessonTitle, onBack }: Props) {
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [progress, setProgress] = useState<FlashcardProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [studyMode, setStudyMode] = useState(false);

  useEffect(() => {
    fetchData();
  }, [lessonId, studentId]);

  const fetchData = async () => {
    try {
      const [flashcardsRes, progressRes] = await Promise.all([
        fetch(`/api/flashcards?lessonId=${lessonId}&limit=100`),
        fetch(`/api/student-flashcard-progress?studentId=${studentId}`)
      ]);

      if (flashcardsRes.ok) {
        const flashcardsData = await flashcardsRes.json();
        setFlashcards(flashcardsData);
      }

      if (progressRes.ok) {
        const progressData = await progressRes.json();
        setProgress(progressData);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('فشل تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  const recordView = async (flashcardId: number) => {
    try {
      await fetch('/api/student-flashcard-progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          flashcardId,
          notifyTeacher: true,
        }),
      });
      fetchData();
    } catch (error) {
      console.error('Error recording view:', error);
    }
  };

  const getProgressForCard = (flashcardId: number) => {
    return progress.find(p => p.flashcardId === flashcardId);
  };

  const viewedCount = flashcards.filter(f => getProgressForCard(f.id)).length;
  const progressPercentage = flashcards.length > 0 ? (viewedCount / flashcards.length) * 100 : 0;

  const handleNext = () => {
    if (currentIndex < flashcards.length - 1) {
      recordView(flashcards[currentIndex].id);
      setCurrentIndex(currentIndex + 1);
      setShowAnswer(false);
    } else {
      recordView(flashcards[currentIndex].id);
      setStudyMode(false);
      toast.success('أحسنت! أكملت جميع البطاقات');
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setShowAnswer(false);
    }
  };

  const startStudy = () => {
    setStudyMode(true);
    setCurrentIndex(0);
    setShowAnswer(false);
  };

  const currentCard = flashcards[currentIndex];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-8">
      <header className="sticky top-0 z-50 bg-card border-b border-border px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={studyMode ? () => setStudyMode(false) : onBack}>
            <ArrowRight className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-xl font-bold">{studyMode ? 'وضع الدراسة' : 'البطاقات التعليمية'}</h1>
            <p className="text-sm text-muted-foreground">{lessonTitle}</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-6">
        {!studyMode ? (
          <>
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">تقدمك في البطاقات</h2>
                <div className="flex items-center gap-2 text-primary">
                  <Sparkles className="w-5 h-5" />
                  <span className="font-bold">{viewedCount}/{flashcards.length}</span>
                </div>
              </div>
              <Progress value={progressPercentage} className="h-3 mb-4" />
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="p-3 bg-green-500/10 rounded-lg">
                  <CheckCircle className="w-6 h-6 mx-auto mb-1 text-green-500" />
                  <p className="text-sm text-muted-foreground">مكتملة</p>
                  <p className="text-xl font-bold text-green-500">{viewedCount}</p>
                </div>
                <div className="p-3 bg-orange-500/10 rounded-lg">
                  <Clock className="w-6 h-6 mx-auto mb-1 text-orange-500" />
                  <p className="text-sm text-muted-foreground">متبقية</p>
                  <p className="text-xl font-bold text-orange-500">{flashcards.length - viewedCount}</p>
                </div>
                <div className="p-3 bg-primary/10 rounded-lg">
                  <BookOpen className="w-6 h-6 mx-auto mb-1 text-primary" />
                  <p className="text-sm text-muted-foreground">الإجمالي</p>
                  <p className="text-xl font-bold text-primary">{flashcards.length}</p>
                </div>
              </div>
            </Card>

            {flashcards.length === 0 ? (
              <Card className="p-8 text-center">
                <Sparkles className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">لا توجد بطاقات تعليمية</h3>
                <p className="text-muted-foreground">لم يضف المعلم بطاقات تعليمية لهذا الدرس بعد</p>
              </Card>
            ) : (
              <>
                <Button onClick={startStudy} className="w-full" size="lg">
                  <Sparkles className="w-5 h-5 ml-2" />
                  ابدأ الدراسة
                </Button>

                <div className="space-y-3">
                  <h3 className="font-semibold">جميع البطاقات</h3>
                  {flashcards.map((card, index) => {
                    const cardProgress = getProgressForCard(card.id);
                    return (
                      <Card 
                        key={card.id} 
                        className={`p-4 ${cardProgress ? 'border-green-500/50 bg-green-500/5' : ''}`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                            cardProgress ? 'bg-green-500/20 text-green-500' : 'bg-primary/10 text-primary'
                          }`}>
                            {cardProgress ? <CheckCircle className="w-4 h-4" /> : index + 1}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium mb-1">{card.question}</p>
                            {cardProgress && (
                              <p className="text-xs text-muted-foreground">
                                شوهدت {cardProgress.timesViewed} مرة
                              </p>
                            )}
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </>
            )}
          </>
        ) : (
          <div className="space-y-4">
            <div className="text-center text-sm text-muted-foreground">
              {currentIndex + 1} / {flashcards.length}
            </div>
            
            <Card 
              className="p-8 min-h-[300px] flex flex-col items-center justify-center cursor-pointer transition-all hover:shadow-lg"
              onClick={() => setShowAnswer(!showAnswer)}
            >
              {!showAnswer ? (
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-4">السؤال</p>
                  <h2 className="text-xl font-bold">{currentCard?.question}</h2>
                  <p className="text-sm text-primary mt-6">اضغط لرؤية الإجابة</p>
                </div>
              ) : (
                <div className="text-center">
                  <p className="text-xs text-muted-foreground mb-4">الإجابة</p>
                  <h2 className="text-xl font-bold text-primary">{currentCard?.answer}</h2>
                  {currentCard?.explanation && (
                    <p className="text-sm text-muted-foreground mt-4 p-3 bg-secondary rounded-lg">
                      {currentCard.explanation}
                    </p>
                  )}
                </div>
              )}
            </Card>

            <div className="flex gap-3">
              <Button 
                variant="outline" 
                onClick={handlePrevious}
                disabled={currentIndex === 0}
                className="flex-1"
              >
                السابق
              </Button>
              <Button 
                onClick={handleNext}
                className="flex-1"
              >
                {currentIndex === flashcards.length - 1 ? 'إنهاء' : 'التالي'}
              </Button>
            </div>

            <Button 
              variant="ghost" 
              onClick={() => {
                setCurrentIndex(0);
                setShowAnswer(false);
              }}
              className="w-full"
            >
              <RotateCcw className="w-4 h-4 ml-2" />
              إعادة من البداية
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
