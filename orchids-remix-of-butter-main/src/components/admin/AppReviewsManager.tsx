"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Video, Edit, Trash2, Eye, EyeOff, Plus, Loader2, Save, X } from 'lucide-react';
import { toast } from 'sonner';

interface AppReview {
  id: number;
  videoUrl: string;
  cloudflareStreamId: string | null;
  cloudflarePlaybackUrl: string | null;
  cloudflareUploadStatus: string | null;
  title: string;
  description: string | null;
  isActive: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export function AppReviewsManager() {
  const [reviews, setReviews] = useState<AppReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingReview, setEditingReview] = useState<AppReview | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    videoUrl: '',
    order: 0,
  });

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const response = await fetch('/api/app-reviews');
      if (response.ok) {
        const data = await response.json();
        setReviews(data);
      }
    } catch (error) {
      console.error('Error fetching app reviews:', error);
      toast.error('فشل تحميل المراجعات');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.videoUrl) {
      toast.error('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/app-reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success('تم إضافة المراجعة بنجاح');
        setFormData({ title: '', description: '', videoUrl: '', order: 0 });
        setIsCreating(false);
        fetchReviews();
      } else {
        const error = await response.json();
        toast.error(error.error || 'فشل إضافة المراجعة');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء الإضافة');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (review: AppReview) => {
    setLoading(true);
    try {
      const response = await fetch('/api/app-reviews', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: review.id,
          title: review.title,
          description: review.description,
          videoUrl: review.videoUrl,
          order: review.order,
          isActive: review.isActive,
        }),
      });

      if (response.ok) {
        toast.success('تم تحديث المراجعة بنجاح');
        setEditingReview(null);
        fetchReviews();
      } else {
        const error = await response.json();
        toast.error(error.error || 'فشل تحديث المراجعة');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء التحديث');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleActive = async (review: AppReview) => {
    setLoading(true);
    try {
      const response = await fetch('/api/app-reviews', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: review.id,
          isActive: !review.isActive,
        }),
      });

      if (response.ok) {
        toast.success(review.isActive ? 'تم إخفاء المراجعة' : 'تم إظهار المراجعة');
        fetchReviews();
      } else {
        const error = await response.json();
        toast.error(error.error || 'فشل تغيير حالة المراجعة');
      }
    } catch (error) {
      toast.error('حدث خطأ');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذه المراجعة؟')) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/app-reviews?id=${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        toast.success('تم حذف المراجعة بنجاح');
        fetchReviews();
      } else {
        const error = await response.json();
        toast.error(error.error || 'فشل حذف المراجعة');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء الحذف');
    } finally {
      setLoading(false);
    }
  };

  if (loading && reviews.length === 0) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">إدارة فيديوهات التقييمات</h2>
        <Button
          onClick={() => setIsCreating(!isCreating)}
          className="flex items-center gap-2"
        >
          {isCreating ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {isCreating ? 'إلغاء' : 'إضافة فيديو'}
        </Button>
      </div>

      {isCreating && (
        <Card className="p-6">
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <Label htmlFor="title">العنوان *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="مثال: تقييم الطالب أحمد"
                required
              />
            </div>

            <div>
              <Label htmlFor="description">الوصف</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="وصف مختصر للفيديو"
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="videoUrl">رابط الفيديو *</Label>
              <Input
                id="videoUrl"
                value={formData.videoUrl}
                onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                placeholder="https://..."
                required
              />
            </div>

            <div>
              <Label htmlFor="order">الترتيب</Label>
              <Input
                id="order"
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                placeholder="0"
              />
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'إضافة'}
            </Button>
          </form>
        </Card>
      )}

      <div className="grid gap-4">
        {reviews.length === 0 ? (
          <Card className="p-8 text-center">
            <Video className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">لا توجد فيديوهات حتى الآن</p>
          </Card>
        ) : (
          reviews.map((review) => (
            <Card key={review.id} className="p-6">
              {editingReview?.id === review.id ? (
                <div className="space-y-4">
                  <div>
                    <Label>العنوان</Label>
                    <Input
                      value={editingReview.title}
                      onChange={(e) =>
                        setEditingReview({ ...editingReview, title: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <Label>الوصف</Label>
                    <Textarea
                      value={editingReview.description || ''}
                      onChange={(e) =>
                        setEditingReview({ ...editingReview, description: e.target.value })
                      }
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label>رابط الفيديو</Label>
                    <Input
                      value={editingReview.videoUrl}
                      onChange={(e) =>
                        setEditingReview({ ...editingReview, videoUrl: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <Label>الترتيب</Label>
                    <Input
                      type="number"
                      value={editingReview.order}
                      onChange={(e) =>
                        setEditingReview({ ...editingReview, order: parseInt(e.target.value) })
                      }
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleUpdate(editingReview)}
                      disabled={loading}
                      className="flex-1"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      حفظ
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setEditingReview(null)}
                      className="flex-1"
                    >
                      إلغاء
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-foreground mb-2">
                        {review.title}
                      </h3>
                      {review.description && (
                        <p className="text-sm text-muted-foreground mb-2">
                          {review.description}
                        </p>
                      )}
                      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                        <span>الترتيب: {review.order}</span>
                        <span>•</span>
                        <span>
                          {review.isActive ? (
                            <span className="text-green-500">نشط</span>
                          ) : (
                            <span className="text-red-500">مخفي</span>
                          )}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleToggleActive(review)}
                        disabled={loading}
                      >
                        {review.isActive ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditingReview(review)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(review.id)}
                        disabled={loading}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                    {review.cloudflarePlaybackUrl ? (
                      <iframe
                        src={review.cloudflarePlaybackUrl}
                        allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
                        allowFullScreen
                        className="w-full h-full"
                      />
                    ) : (
                      <video
                        src={review.videoUrl}
                        controls
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
