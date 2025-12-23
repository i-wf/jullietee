"use client";

import { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ArrowLeft, User, Phone, GraduationCap, Calendar, Save, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface StudentProfilePageProps {
  onBack: () => void;
  studentId: number;
}

export function StudentProfilePage({ onBack, studentId }: StudentProfilePageProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [profileData, setProfileData] = useState({
    name: '',
    phone: '',
    grade: '',
    age: '',
    parentPhone: '',
    parentPhone2: '',
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        phone: user.phone || '',
        grade: user.grade || '',
        age: user.age?.toString() || '',
        parentPhone: user.parentPhone || '',
        parentPhone2: user.parentPhone2 || '',
      });
    }
  }, [user]);

  const getGradeLabel = (grade: string) => {
    const labels: Record<string, string> = {
      '4-primary': 'الرابع الابتدائي',
      '5-primary': 'الخامس الابتدائي',
      '6-primary': 'السادس الابتدائي',
      '1-preparatory': 'الأول الإعدادي',
      '2-preparatory': 'الثاني الإعدادي',
      '3-preparatory': 'الثالث الإعدادي',
      '1-secondary': 'الأول الثانوي',
      '2-secondary': 'الثاني الثانوي',
      '3-secondary': 'الثالث الثانوي'
    };
    return labels[grade] || grade;
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch(`/api/users/${studentId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: profileData.name,
          age: parseInt(profileData.age) || null,
          parentPhone: profileData.parentPhone,
          parentPhone2: profileData.parentPhone2,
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
              <p className="text-muted-foreground">طالب</p>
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

            <div className="space-y-2">
              <Label>الصف الدراسي</Label>
              <div className="flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-muted-foreground" />
                <Input value={getGradeLabel(profileData.grade)} disabled className="bg-muted" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>العمر</Label>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <Input
                  type="number"
                  value={profileData.age}
                  onChange={(e) => setProfileData({ ...profileData, age: e.target.value })}
                  placeholder="العمر"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>رقم ولي الأمر (1)</Label>
              <Input
                value={profileData.parentPhone}
                onChange={(e) => setProfileData({ ...profileData, parentPhone: e.target.value })}
                placeholder="رقم ولي الأمر"
              />
            </div>

            <div className="space-y-2">
              <Label>رقم ولي الأمر (2) - اختياري</Label>
              <Input
                value={profileData.parentPhone2}
                onChange={(e) => setProfileData({ ...profileData, parentPhone2: e.target.value })}
                placeholder="رقم ولي الأمر الثاني (اختياري)"
              />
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
