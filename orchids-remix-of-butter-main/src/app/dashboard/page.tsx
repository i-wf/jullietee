"use client";

import { useAuth } from '@/contexts/AuthContext';
import { StudentDashboard } from '@/components/StudentDashboard';
import { TeacherDashboard } from '@/components/TeacherDashboard';
import { SecretaryDashboard } from '@/components/SecretaryDashboard';
import { OwnerDashboard } from '@/components/OwnerDashboard';
import { CenterDashboard } from '@/components/CenterDashboard';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export const dynamic = 'force-dynamic';

export default function Dashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">جاري تحميل البيانات...</p>
        </div>
      </div>
    );
  }

  // Differentiate between owner (platform admin) and center (teacher management)
  const isCenter = user.role === 'owner' && user.centerName;
  const isPlatformOwner = user.role === 'owner' && !user.centerName;

  return (
    <>
      {user.role === 'student' && <StudentDashboard />}
      {user.role === 'teacher' && <TeacherDashboard />}
      {user.role === 'secretary' && <SecretaryDashboard />}
      {isPlatformOwner && <OwnerDashboard />}
      {isCenter && <CenterDashboard />}
    </>
  );
}