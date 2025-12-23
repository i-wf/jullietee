"use client";

import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ArrowLeft, User, Phone, UserCircle, Save, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface SecretaryProfilePageProps {
  onBack: () => void;
  secretaryId: number;
}

export function SecretaryProfilePage({ onBack, secretaryId }: SecretaryProfilePageProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [teacherName, setTeacherName] = useState('');
  const [profileData, setProfileData] = useState({
    name: '',
    phone: '',
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        phone: user.phone || '',
      });
      if (user.teacherId) {
        fetchTeacherInfo(user.teacherId);
      }
    }
  }, [user]);

  const fetchTeacherInfo = async (teacherId: number) => {
    try {
      const response = await fetch(`/api/users/${teacherId}`);
      if (response.ok) {
        const data = await response.json();
        setTeacherName(data.name);
      }
    } catch (error) {
      console.error('Error fetching teacher info:', error);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch(`/api/users/${secretaryId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: profileData.name,
        }),
      });

      if (response.ok) {
        alert('تم حفظ التغييرات بنجاح');
      } else {
        alert('فشل في حفظ التغييرات');
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      alert('حدث خطأ أثناء حفظ التغييرات');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">الملف الشخصي</h1>
            <p className="text-sm text-muted-foreground">عرض وتعديل معلوماتك الشخصية</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6">
        <Card className="p-6 space-y-6">
          <div className="flex items-center gap-4 pb-4 border-b">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-10 h-10 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{profileData.name}</h2>
              <p className="text-muted-foreground">سكرتير</p>
              {teacherName && (
                <div className="flex items-center gap-2 mt-1 text-sm">
                  <UserCircle className="w-4 h-4 text-primary" />
                  <span className="text-muted-foreground">يعمل مع:</span>
                  <span className="font-semibold text-primary">{teacherName}</span>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>الاسم</Label>
              <Input
                value={profileData.name}
                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                placeholder="الاسم الكامل"
              />
            </div>

            <div className="space-y-2">
              <Label>رقم الهاتف</Label>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <Input value={profileData.phone} disabled className="bg-muted" />
              </div>
              <p className="text-xs text-muted-foreground">لا يمكن تغيير رقم الهاتف</p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button variant="outline" onClick={onBack}>
              إلغاء
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                  جاري الحفظ...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 ml-2" />
                  حفظ التغييرات
                </>
              )}
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}
