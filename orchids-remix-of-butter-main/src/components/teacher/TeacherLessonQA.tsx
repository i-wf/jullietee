"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ArrowRight, Plus, Edit, Trash2, Loader2, HelpCircle, MessageCircle } from 'lucide-react';
import { toast } from 'sonner';

interface QAItem {
  id: number;
  lessonId: number;
  teacherId: number;
  question: string;
  answer: string;
  orderIndex: number;
  isActive: boolean;
  createdAt: string;
}

interface Props {
  lessonId: number;
  teacherId: number;
  onBack: () => void;
}

const MAX_QA_PER_LESSON = 50;

export function TeacherLessonQA({ lessonId, teacherId, onBack }: Props) {
  const [qaItems, setQaItems] = useState<QAItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [editingItem, setEditingItem] = useState<QAItem | null>(null);
  const [formQuestion, setFormQuestion] = useState('');
  const [formAnswer, setFormAnswer] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchQAItems();
  }, [lessonId]);

  const fetchQAItems = async () => {
    try {
      const response = await fetch(`/api/lesson-qa?lessonId=${lessonId}`);
      if (response.ok) {
        const data = await response.json();
        setQaItems(data);
      }
    } catch (error) {
      console.error('Error fetching Q&A:', error);
      toast.error('فشل تحميل الأسئلة والأجوبة');
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async () => {
    if (!formQuestion.trim() || !formAnswer.trim()) {
      toast.error('يرجى ملء جميع الحقول');
      return;
    }

    if (qaItems.length >= MAX_QA_PER_LESSON) {
      toast.error(`وصلت للحد الأقصى (${MAX_QA_PER_LESSON} سؤال)`);
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('/api/lesson-qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lessonId,
          teacherId,
          question: formQuestion.trim(),
          answer: formAnswer.trim(),
        }),
      });

      if (response.ok) {
        toast.success('تمت إضافة السؤال بنجاح');
        setShowAddDialog(false);
        setFormQuestion('');
        setFormAnswer('');
        fetchQAItems();
      } else {
        const error = await response.json();
        toast.error(error.error || 'فشل إضافة السؤال');
      }
    } catch (error) {
      toast.error('حدث خطأ');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async () => {
    if (!editingItem || !formQuestion.trim() || !formAnswer.trim()) {
      toast.error('يرجى ملء جميع الحقول');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('/api/lesson-qa', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingItem.id,
          teacherId,
          question: formQuestion.trim(),
          answer: formAnswer.trim(),
        }),
      });

      if (response.ok) {
        toast.success('تم تحديث السؤال بنجاح');
        setEditingItem(null);
        setFormQuestion('');
        setFormAnswer('');
        fetchQAItems();
      } else {
        const error = await response.json();
        toast.error(error.error || 'فشل تحديث السؤال');
      }
    } catch (error) {
      toast.error('حدث خطأ');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(`/api/lesson-qa?id=${id}&teacherId=${teacherId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('تم حذف السؤال');
        fetchQAItems();
      } else {
        const error = await response.json();
        toast.error(error.error || 'فشل حذف السؤال');
      }
    } catch (error) {
      toast.error('حدث خطأ');
    }
  };

  const openEditDialog = (item: QAItem) => {
    setEditingItem(item);
    setFormQuestion(item.question);
    setFormAnswer(item.answer);
  };

  return (
    <div className="min-h-screen bg-background pb-8">
      <header className="sticky top-0 z-50 bg-card border-b border-border px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowRight className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-xl font-bold">أسئلة وأجوبة الدرس</h1>
            <p className="text-sm text-muted-foreground">
              {qaItems.length} / {MAX_QA_PER_LESSON} سؤال
            </p>
          </div>
          <Button 
            onClick={() => setShowAddDialog(true)}
            disabled={qaItems.length >= MAX_QA_PER_LESSON}
          >
            <Plus className="w-4 h-4 ml-2" />
            إضافة سؤال
          </Button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : qaItems.length === 0 ? (
          <Card className="p-8 text-center">
            <MessageCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-lg font-semibold mb-2">لا توجد أسئلة وأجوبة</h3>
            <p className="text-muted-foreground mb-4">
              أضف أسئلة وأجوبة لمساعدة الطلاب على فهم الدرس بشكل أفضل
            </p>
            <Button onClick={() => setShowAddDialog(true)}>
              <Plus className="w-4 h-4 ml-2" />
              إضافة سؤال
            </Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {qaItems.map((item, index) => (
              <Card key={item.id} className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-bold text-primary">{index + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-semibold text-primary">{item.question}</h3>
                      <div className="flex gap-1 flex-shrink-0">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => openEditDialog(item)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-muted-foreground text-sm">{item.answer}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>

      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>إضافة سؤال جديد</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>السؤال</Label>
              <Textarea
                value={formQuestion}
                onChange={(e) => setFormQuestion(e.target.value)}
                placeholder="اكتب السؤال هنا..."
                className="min-h-[80px]"
              />
            </div>
            <div className="space-y-2">
              <Label>الإجابة</Label>
              <Textarea
                value={formAnswer}
                onChange={(e) => setFormAnswer(e.target.value)}
                placeholder="اكتب الإجابة هنا..."
                className="min-h-[100px]"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setShowAddDialog(false);
                  setFormQuestion('');
                  setFormAnswer('');
                }}
                className="flex-1"
                disabled={saving}
              >
                إلغاء
              </Button>
              <Button onClick={handleAdd} className="flex-1" disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'إضافة'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingItem} onOpenChange={() => setEditingItem(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>تعديل السؤال</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>السؤال</Label>
              <Textarea
                value={formQuestion}
                onChange={(e) => setFormQuestion(e.target.value)}
                placeholder="اكتب السؤال هنا..."
                className="min-h-[80px]"
              />
            </div>
            <div className="space-y-2">
              <Label>الإجابة</Label>
              <Textarea
                value={formAnswer}
                onChange={(e) => setFormAnswer(e.target.value)}
                placeholder="اكتب الإجابة هنا..."
                className="min-h-[100px]"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setEditingItem(null);
                  setFormQuestion('');
                  setFormAnswer('');
                }}
                className="flex-1"
                disabled={saving}
              >
                إلغاء
              </Button>
              <Button onClick={handleUpdate} className="flex-1" disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : 'حفظ'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
