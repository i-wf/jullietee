"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Edit, Trash, Clock, BookOpen } from 'lucide-react';
import { toast } from 'sonner';

interface Chapter {
  id: number;
  title: string;
  timestamp: number;
  description?: string;
}

interface Props {
  lessonId: number;
}

export function VideoChapters({ lessonId }: Props) {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [showDialog, setShowDialog] = useState(false);
  const [editingChapter, setEditingChapter] = useState<Chapter | null>(null);
  const [title, setTitle] = useState('');
  const [timestamp, setTimestamp] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    fetchChapters();
  }, [lessonId]);

  const fetchChapters = async () => {
    try {
      const response = await fetch(`/api/video-chapters?lessonId=${lessonId}`);
      if (response.ok) {
        const data = await response.json();
        setChapters(data);
      }
    } catch (error) {
      console.error('Error fetching chapters:', error);
    }
  };

  const handleSave = async () => {
    if (!title || !timestamp) {
      toast.error('العنوان والوقت مطلوبان');
      return;
    }

    const [minutes, seconds] = timestamp.split(':').map(Number);
    const timestampInSeconds = minutes * 60 + seconds;

    try {
      const method = editingChapter ? 'PUT' : 'POST';
      const response = await fetch('/api/video-chapters', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingChapter?.id,
          lessonId,
          title,
          timestamp: timestampInSeconds,
          description
        })
      });

      if (response.ok) {
        toast.success(editingChapter ? 'تم التحديث' : 'تمت الإضافة');
        setShowDialog(false);
        resetForm();
        fetchChapters();
      }
    } catch (error) {
      toast.error('حدث خطأ');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من الحذف?')) return;

    try {
      const response = await fetch(`/api/video-chapters?id=${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        toast.success('تم الحذف');
        fetchChapters();
      }
    } catch (error) {
      toast.error('حدث خطأ');
    }
  };

  const handleEdit = (chapter: Chapter) => {
    setEditingChapter(chapter);
    setTitle(chapter.title);
    const minutes = Math.floor(chapter.timestamp / 60);
    const seconds = chapter.timestamp % 60;
    setTimestamp(`${minutes}:${seconds.toString().padStart(2, '0')}`);
    setDescription(chapter.description || '');
    setShowDialog(true);
  };

  const resetForm = () => {
    setEditingChapter(null);
    setTitle('');
    setTimestamp('');
    setDescription('');
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <BookOpen className="w-5 h-5" />
          فصول الفيديو
        </h3>
        <Button onClick={() => setShowDialog(true)} size="sm">
          <Plus className="w-4 h-4 mr-2" />
          إضافة فصل
        </Button>
      </div>

      <div className="space-y-2">
        {chapters.map((chapter) => (
          <Card key={chapter.id} className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="w-4 h-4 text-primary" />
                  <span className="text-sm font-mono text-primary">{formatTime(chapter.timestamp)}</span>
                </div>
                <h4 className="font-medium">{chapter.title}</h4>
                {chapter.description && (
                  <p className="text-sm text-muted-foreground mt-1">{chapter.description}</p>
                )}
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => handleEdit(chapter)}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(chapter.id)}>
                  <Trash className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Dialog open={showDialog} onOpenChange={(open) => {
        setShowDialog(open);
        if (!open) resetForm();
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingChapter ? 'تعديل الفصل' : 'إضافة فصل جديد'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>عنوان الفصل</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="مثال: المقدمة"
              />
            </div>
            <div>
              <Label>الوقت (دقيقة:ثانية)</Label>
              <Input
                value={timestamp}
                onChange={(e) => setTimestamp(e.target.value)}
                placeholder="0:00"
              />
            </div>
            <div>
              <Label>الوصف (اختياري)</Label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="وصف قصير للفصل"
              />
            </div>
            <Button onClick={handleSave} className="w-full">
              {editingChapter ? 'تحديث' : 'إضافة'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
