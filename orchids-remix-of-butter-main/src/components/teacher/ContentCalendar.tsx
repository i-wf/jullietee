"use client";

import React, { useState, useEffect } from 'react';
import { ArrowLeft, Calendar as CalendarIcon, Plus, Clock, Bell, Trash2, Loader2, CalendarDays, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

interface Schedule {
  id: number;
  title: string;
  description: string | null;
  scheduledAt: string;
  type: 'announcement' | 'live' | 'lesson';
  createdAt: string;
}

interface Props {
  teacherId: number;
  folders: Array<{ id: number; name: string }>;
  onBack: () => void;
}

export function ContentCalendar({ teacherId, folders, onBack }: Props) {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('12:00');
  const [type, setType] = useState<'announcement' | 'live' | 'lesson'>('announcement');

  useEffect(() => {
    fetchSchedules();
  }, [teacherId]);

  const fetchSchedules = async () => {
    try {
      const res = await fetch(`/api/schedules?teacherId=${teacherId}`);
      if (res.ok) {
        const data = await res.json();
        setSchedules(data);
      }
    } catch (error) {
      console.error('Fetch schedules error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const scheduledAt = new Date(`${date}T${time}`).toISOString();
      const res = await fetch('/api/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          scheduledAt,
          type,
        }),
      });

      if (res.ok) {
        toast.success('تمت إضافة الجدول بنجاح');
        setShowAdd(false);
        fetchSchedules();
        // Reset
        setTitle('');
        setDescription('');
        setDate('');
      } else {
        toast.error('فشل في إضافة الجدول');
      }
    } catch (error) {
      toast.error('حدث خطأ ما');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا الموعد؟')) return;
    try {
      const res = await fetch(`/api/schedules/${id}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('تم الحذف بنجاح');
        fetchSchedules();
      }
    } catch (error) {
      toast.error('فشل في الحذف');
    }
  };

  return (
    <div className="bg-transparent text-white p-1 sm:p-2">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full hover:bg-white/10">
              <ArrowLeft className="w-5 h-5 text-gray-400" />
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                <CalendarDays className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-white">تقويم المحتوى</h1>
                <p className="text-gray-400 text-xs font-bold">نظّم مواعيد دروسك ومنشوراتك</p>
              </div>
            </div>
          </div>
          <Button
            onClick={() => setShowAdd(!showAdd)}
            className="bg-[#007acc] hover:bg-[#007acc]/90 text-white font-black rounded-xl"
          >
            {showAdd ? 'إلغاء' : <><Plus className="w-4 h-4 ml-2" /> موعد جديد</>}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {showAdd && (
              <Card className="p-6 bg-[#252526] border-[#3e3e42] shadow-2xl animate-in fade-in slide-in-from-top-4">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-gray-400">عنوان الموعد أو الإعلان</Label>
                    <Input
                      value={title}
                      onChange={e => setTitle(e.target.value)}
                      placeholder="مثال: بث مباشر للمراجعة النهائية"
                      className="bg-[#1e1e1e] border-[#3e3e42]"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-gray-400">التاريخ</Label>
                      <Input
                        type="date"
                        value={date}
                        onChange={e => setDate(e.target.value)}
                        className="bg-[#1e1e1e] border-[#3e3e42]"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-gray-400">الوقت</Label>
                      <Input
                        type="time"
                        value={time}
                        onChange={e => setTime(e.target.value)}
                        className="bg-[#1e1e1e] border-[#3e3e42]"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-400">النوع</Label>
                    <Select value={type} onValueChange={(val: any) => setType(val)}>
                      <SelectTrigger className="bg-[#1e1e1e] border-[#3e3e42]">
                        <SelectValue placeholder="اختر النوع" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#1e1e1e] border-[#3e3e42] text-white">
                        <SelectItem value="announcement">إعلان عام</SelectItem>
                        <SelectItem value="live">بث مباشر</SelectItem>
                        <SelectItem value="lesson">نشر درس</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-gray-400">التفاصيل</Label>
                    <Textarea
                      value={description}
                      onChange={e => setDescription(e.target.value)}
                      placeholder="اكتب تفاصيل إضافية للطلاب..."
                      className="bg-[#1e1e1e] border-[#3e3e42] h-24"
                    />
                  </div>

                  <Button type="submit" disabled={submitting} className="w-full bg-[#007acc] hover:bg-[#007acc]/90 text-white font-black h-12">
                    {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'حفظ ونشر'}
                  </Button>
                </form>
              </Card>
            )}

            <div className="space-y-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Clock className="w-5 h-5 text-gray-500" />
                المواعيد القادمة
              </h2>

              {loading ? (
                Array(3).fill(0).map((_, i) => <Card key={i} className="h-24 bg-[#252526] animate-pulse border-[#3e3e42]" />)
              ) : schedules.length === 0 ? (
                <Card className="p-12 text-center bg-[#252526] border border-[#3e3e42]">
                  <CalendarIcon className="w-12 h-12 text-gray-700 mx-auto mb-4" />
                  <p className="text-gray-500 font-bold">لا توجد مواعيد مجدولة حالياً</p>
                </Card>
              ) : (
                schedules.map(schedule => (
                  <Card key={schedule.id} className="p-5 bg-[#252526] border-[#3e3e42] group hover:border-blue-500/50 transition-all">
                    <div className="flex items-start justify-between">
                      <div className="flex gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${schedule.type === 'live' ? 'bg-red-500/10 text-red-500' :
                          schedule.type === 'lesson' ? 'bg-green-500/10 text-green-500' :
                            'bg-blue-500/10 text-blue-500'
                          }`}>
                          {schedule.type === 'live' ? <Clock className="w-6 h-6" /> :
                            schedule.type === 'lesson' ? <Bell className="w-6 h-6" /> :
                              <CalendarIcon className="w-6 h-6" />}
                        </div>
                        <div>
                          <h3 className="font-bold text-lg mb-1">{schedule.title}</h3>
                          <div className="flex items-center gap-4 text-xs text-gray-400">
                            <span className="flex items-center gap-1">
                              <CalendarIcon className="w-3 h-3" />
                              {new Date(schedule.scheduledAt).toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' })}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {new Date(schedule.scheduledAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          {schedule.description && (
                            <p className="mt-2 text-sm text-gray-500 line-clamp-1">{schedule.description}</p>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(schedule.id)}
                        className="text-gray-500 hover:text-red-500 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>

          <div className="space-y-6">
            <Card className="p-6 bg-gradient-to-br from-blue-500/10 to-purple-500/10 border-blue-500/20">
              <Sparkles className="w-8 h-8 text-blue-400 mb-4" />
              <h3 className="font-bold text-lg mb-2 text-white">نظام التنبيهات الذكي</h3>
              <p className="text-sm text-gray-400 font-medium">
                عند إضافة موعد جديد، سيصل تنبيه لجميع الطلاب المشتركين معك تلقائياً.
              </p>
            </Card>

            <Card className="p-6 bg-[#252526] border-[#3e3e42]">
              <h3 className="font-bold text-white mb-4">إحصائيات التقويم</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">إجمالي المواعيد</span>
                  <span className="text-sm font-bold">{schedules.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-500">هذا الأسبوع</span>
                  <span className="text-sm font-bold">
                    {schedules.filter(s => {
                      const d = new Date(s.scheduledAt);
                      const now = new Date();
                      const nextWeek = new Date();
                      nextWeek.setDate(now.getDate() + 7);
                      return d >= now && d <= nextWeek;
                    }).length}
                  </span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
