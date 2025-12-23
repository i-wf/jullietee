"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Navbar } from '@/components/Navbar';
import { 
  User, 
  Mail, 
  Phone, 
  Video, 
  Upload, 
  Save, 
  Loader2,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';

interface ProfileData {
  name: string;
  email: string;
  phone: string;
  parentPhone?: string;
  parentPhone2?: string;
  bio?: string;
  introVideoUrl?: string;
  subscriptionPlan?: string;
  storageUsed?: number;
  role: string;
}

export function ProfilePage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [profileData, setProfileData] = useState<ProfileData>({
    name: '',
    email: '',
    phone: '',
    role: user?.role || ''
  });

  useEffect(() => {
    fetchProfileData();
  }, [user]);

  const fetchProfileData = async () => {
    if (!user) return;
    
    try {
      const response = await fetch('/api/users');
      const data = await response.json();
      
      if (data.success) {
        const currentUser = data.users.find((u: any) => u.id === user.id);
        if (currentUser) {
          setProfileData({
            name: currentUser.name || '',
            email: currentUser.email || '',
            phone: currentUser.phone || '',
            parentPhone: currentUser.parentPhone || '',
            parentPhone2: currentUser.parentPhone2 || '',
            bio: currentUser.bio || '',
            introVideoUrl: currentUser.introVideoUrl || '',
            subscriptionPlan: currentUser.subscriptionPlan || '',
            storageUsed: currentUser.storageUsed || 0,
            role: currentUser.role || ''
          });
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast.error('فشل في تحميل بيانات الملف الشخصي');
    } finally {
      setLoading(false);
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('video/')) {
      toast.error('يجب اختيار ملف فيديو صالح');
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      toast.error('حجم الفيديو يجب أن يكون أقل من 100 ميجابايت');
      return;
    }

    setUploadingVideo(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', 'video');

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (data.success) {
        setProfileData(prev => ({ ...prev, introVideoUrl: data.fileUrl }));
        toast.success('تم رفع الفيديو بنجاح');
      } else {
        toast.error(data.error || 'فشل في رفع الفيديو');
      }
    } catch (error) {
      console.error('Error uploading video:', error);
      toast.error('فشل في رفع الفيديو');
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/users', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user?.id,
          ...profileData
        }),
      });

      const data = await response.json();
      if (data.success) {
        toast.success('تم حفظ التغييرات بنجاح');
      } else {
        toast.error(data.error || 'فشل في حفظ التغييرات');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      toast.error('فشل في حفظ التغييرات');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex items-center gap-3 mb-6">
            <User className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold">الملف الشخصي</h1>
              <p className="text-muted-foreground">إدارة معلوماتك الشخصية</p>
            </div>
          </div>

          <Card className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name" className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  الاسم الكامل
                </Label>
                <Input
                  id="name"
                  value={profileData.name}
                  onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="أدخل اسمك الكامل"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  البريد الإلكتروني
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="email@example.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  رقم الهاتف
                </Label>
                <Input
                  id="phone"
                  value={profileData.phone}
                  onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="01XXXXXXXXX"
                  dir="ltr"
                />
              </div>

              {profileData.role === 'student' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="parentPhone" className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      رقم ولي الأمر (1)
                    </Label>
                    <Input
                      id="parentPhone"
                      value={profileData.parentPhone || ''}
                      onChange={(e) => setProfileData(prev => ({ ...prev, parentPhone: e.target.value }))}
                      placeholder="01XXXXXXXXX"
                      dir="ltr"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="parentPhone2" className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      رقم ولي الأمر (2) - اختياري
                    </Label>
                    <Input
                      id="parentPhone2"
                      value={profileData.parentPhone2 || ''}
                      onChange={(e) => setProfileData(prev => ({ ...prev, parentPhone2: e.target.value }))}
                      placeholder="01XXXXXXXXX"
                      dir="ltr"
                    />
                  </div>
                </>
              )}
            </div>

            {(profileData.role === 'teacher' || profileData.role === 'owner') && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="bio">السيرة الذاتية</Label>
                  <Textarea
                    id="bio"
                    value={profileData.bio || ''}
                    onChange={(e) => setProfileData(prev => ({ ...prev, bio: e.target.value }))}
                    placeholder="اكتب نبذة عنك وخبراتك التعليمية..."
                    rows={4}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Video className="w-4 h-4" />
                    فيديو تعريفي
                  </Label>
                  
                  {profileData.introVideoUrl ? (
                    <div className="space-y-2">
                      <video 
                        src={profileData.introVideoUrl} 
                        controls 
                        className="w-full rounded-lg"
                      />
                      <Button
                        variant="outline"
                        onClick={() => setProfileData(prev => ({ ...prev, introVideoUrl: '' }))}
                        className="w-full"
                      >
                        حذف الفيديو
                      </Button>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed rounded-lg p-8 text-center">
                      <Input
                        type="file"
                        accept="video/*"
                        onChange={handleVideoUpload}
                        disabled={uploadingVideo}
                        className="hidden"
                        id="video-upload"
                      />
                      <Label 
                        htmlFor="video-upload" 
                        className="cursor-pointer flex flex-col items-center gap-2"
                      >
                        {uploadingVideo ? (
                          <Loader2 className="w-8 h-8 animate-spin text-primary" />
                        ) : (
                          <Upload className="w-8 h-8 text-muted-foreground" />
                        )}
                        <span className="text-sm text-muted-foreground">
                          {uploadingVideo ? 'جاري الرفع...' : 'اضغط لرفع فيديو تعريفي (حد أقصى 100 ميجابايت)'}
                        </span>
                      </Label>
                    </div>
                  )}
                </div>
              </>
            )}

            {profileData.role === 'teacher' && profileData.subscriptionPlan && (
              <Card className="p-4 bg-primary/5 border-primary/20">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">خطة الاشتراك</h3>
                    <p className="text-sm text-muted-foreground">
                      {profileData.subscriptionPlan === 'basic' ? 'أساسي' : 'مميز'}
                    </p>
                  </div>
                  {profileData.subscriptionPlan === 'basic' && (
                    <div className="text-left">
                      <p className="text-xs text-muted-foreground">المساحة المستخدمة</p>
                      <p className="font-semibold">
                        {((profileData.storageUsed || 0) / (1024 * 1024 * 1024)).toFixed(2)} GB / 10 GB
                      </p>
                    </div>
                  )}
                </div>
              </Card>
            )}

            <div className="flex gap-3">
              <Button 
                onClick={handleSaveProfile}
                disabled={saving}
                className="flex-1 flex items-center gap-2"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    حفظ التغييرات
                  </>
                )}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
