"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Users, GraduationCap, BookOpen, TrendingUp, 
  DollarSign, Activity, Brain, AlertTriangle, 
  CheckCircle, XCircle, Loader2, RefreshCw,
  BarChart3, Clock, Shield
} from 'lucide-react';
import { toast } from 'sonner';

interface AnalyticsData {
  totalUsers: number;
  students: number;
  teachers: number;
  secretaries: number;
  centers: number;
  totalLessons: number;
  totalFolders: number;
  activeSubscriptions: number;
  pendingPayments: number;
  totalRevenue: number;
  suspendedAccounts: number;
  recentActivity: {
    newUsersToday: number;
    newUsersWeek: number;
    lessonsCreatedToday: number;
  };
}

interface AIHealthResult {
  checkType: string;
  status: 'success' | 'warning' | 'error';
  message: string;
  responseTime?: number;
}

interface AIHealthData {
  overallStatus: 'success' | 'warning' | 'error';
  results: AIHealthResult[];
  checkedAt: string;
}

export function OwnerAnalyticsDashboard() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [aiHealth, setAIHealth] = useState<AIHealthData | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [loadingAI, setLoadingAI] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchAnalytics();
    fetchAIHealth();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const [usersRes, foldersRes, lessonsRes, subsRes, paymentsRes, suspensionsRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/lesson-folders?limit=1000'),
        fetch('/api/lessons?limit=1000'),
        fetch('/api/subscriptions?limit=1000'),
        fetch('/api/payment-requests'),
        fetch('/api/account-suspensions'),
      ]);

      const users = usersRes.ok ? await usersRes.json() : [];
      const folders = foldersRes.ok ? await foldersRes.json() : [];
      const lessons = lessonsRes.ok ? await lessonsRes.json() : [];
      const subs = subsRes.ok ? await subsRes.json() : [];
      const payments = paymentsRes.ok ? await paymentsRes.json() : [];
      const suspensions = suspensionsRes.ok ? await suspensionsRes.json() : [];

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const weekAgo = new Date(today);
      weekAgo.setDate(weekAgo.getDate() - 7);

      setAnalytics({
        totalUsers: users.length,
        students: users.filter((u: any) => u.role === 'student').length,
        teachers: users.filter((u: any) => u.role === 'teacher').length,
        secretaries: users.filter((u: any) => u.role === 'secretary').length,
        centers: users.filter((u: any) => u.centerName).length,
        totalLessons: lessons.length,
        totalFolders: folders.length,
        activeSubscriptions: subs.filter((s: any) => s.isActive).length,
        pendingPayments: payments.filter((p: any) => p.status === 'pending').length,
        totalRevenue: subs
          .filter((s: any) => s.isActive)
          .reduce((sum: number, s: any) => sum + (s.monthlyPrice || 0), 0),
        suspendedAccounts: suspensions.filter((s: any) => s.isActive).length,
        recentActivity: {
          newUsersToday: users.filter((u: any) => new Date(u.createdAt) >= today).length,
          newUsersWeek: users.filter((u: any) => new Date(u.createdAt) >= weekAgo).length,
          lessonsCreatedToday: lessons.filter((l: any) => new Date(l.createdAt) >= today).length,
        },
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast.error('فشل تحميل الإحصائيات');
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const fetchAIHealth = async () => {
    setLoadingAI(true);
    try {
      const response = await fetch('/api/ai-diagnostics');
      if (response.ok) {
        const data = await response.json();
        setAIHealth(data);
      }
    } catch (error) {
      console.error('Error fetching AI health:', error);
    } finally {
      setLoadingAI(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([fetchAnalytics(), fetchAIHealth()]);
    toast.success('تم تحديث البيانات');
    setRefreshing(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Activity className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success':
        return 'bg-green-500/10 border-green-500/30 text-green-500';
      case 'warning':
        return 'bg-yellow-500/10 border-yellow-500/30 text-yellow-500';
      case 'error':
        return 'bg-red-500/10 border-red-500/30 text-red-500';
      default:
        return 'bg-gray-500/10 border-gray-500/30 text-gray-500';
    }
  };

  const getCheckTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      gemini_api: 'Gemini API',
      summary: 'إنشاء الملخصات',
      flashcard: 'إنشاء البطاقات',
      chatbot: 'المساعد الذكي',
    };
    return labels[type] || type;
  };

  if (loadingAnalytics) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-primary" />
            لوحة التحليلات الشاملة
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            نظرة عامة على أداء المنصة
          </p>
        </div>
        <Button onClick={handleRefresh} disabled={refreshing} variant="outline">
          <RefreshCw className={`w-4 h-4 ml-2 ${refreshing ? 'animate-spin' : ''}`} />
          تحديث
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{analytics?.totalUsers || 0}</p>
              <p className="text-xs text-muted-foreground">إجمالي المستخدمين</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{analytics?.teachers || 0}</p>
              <p className="text-xs text-muted-foreground">معلمين</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{analytics?.totalLessons || 0}</p>
              <p className="text-xs text-muted-foreground">درس</p>
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-yellow-500/10 to-yellow-500/5 border-yellow-500/20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-yellow-500/20 flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-yellow-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{analytics?.totalRevenue || 0} ج.م</p>
              <p className="text-xs text-muted-foreground">الإيرادات</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            إحصائيات سريعة
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-secondary rounded-lg">
              <span className="text-sm">الطلاب المسجلين</span>
              <span className="font-bold text-primary">{analytics?.students || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-secondary rounded-lg">
              <span className="text-sm">السكرتارية</span>
              <span className="font-bold text-indigo-500">{analytics?.secretaries || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-secondary rounded-lg">
              <span className="text-sm">المواد الدراسية</span>
              <span className="font-bold text-purple-500">{analytics?.totalFolders || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-secondary rounded-lg">
              <span className="text-sm">الاشتراكات النشطة</span>
              <span className="font-bold text-green-500">{analytics?.activeSubscriptions || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-secondary rounded-lg">
              <span className="text-sm">طلبات دفع معلقة</span>
              <span className="font-bold text-orange-500">{analytics?.pendingPayments || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-red-500/10 rounded-lg border border-red-500/20">
              <span className="text-sm flex items-center gap-2">
                <Shield className="w-4 h-4 text-red-500" />
                حسابات موقوفة
              </span>
              <span className="font-bold text-red-500">{analytics?.suspendedAccounts || 0}</span>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            النشاط الأخير
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-green-500/10 rounded-lg border border-green-500/20">
              <span className="text-sm">مستخدمين جدد اليوم</span>
              <span className="font-bold text-green-500">{analytics?.recentActivity.newUsersToday || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
              <span className="text-sm">مستخدمين جدد هذا الأسبوع</span>
              <span className="font-bold text-blue-500">{analytics?.recentActivity.newUsersWeek || 0}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-purple-500/10 rounded-lg border border-purple-500/20">
              <span className="text-sm">دروس مضافة اليوم</span>
              <span className="font-bold text-purple-500">{analytics?.recentActivity.lessonsCreatedToday || 0}</span>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Brain className="w-5 h-5 text-primary" />
            حالة أنظمة الذكاء الاصطناعي
          </h3>
          <Button onClick={fetchAIHealth} disabled={loadingAI} size="sm" variant="outline">
            {loadingAI ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
          </Button>
        </div>

        {aiHealth ? (
          <div className="space-y-4">
            <div className={`p-4 rounded-lg border ${getStatusColor(aiHealth.overallStatus)}`}>
              <div className="flex items-center gap-3">
                {getStatusIcon(aiHealth.overallStatus)}
                <div>
                  <p className="font-semibold">
                    {aiHealth.overallStatus === 'success' && 'جميع الأنظمة تعمل بشكل طبيعي'}
                    {aiHealth.overallStatus === 'warning' && 'بعض الأنظمة تعمل ببطء'}
                    {aiHealth.overallStatus === 'error' && 'يوجد مشاكل في بعض الأنظمة'}
                  </p>
                  <p className="text-xs opacity-70">
                    آخر فحص: {new Date(aiHealth.checkedAt).toLocaleString('ar-EG')}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {aiHealth.results.map((result, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${getStatusColor(result.status)}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium">{getCheckTypeLabel(result.checkType)}</span>
                    {getStatusIcon(result.status)}
                  </div>
                  <p className="text-sm opacity-80">{result.message}</p>
                  {result.responseTime && (
                    <p className="text-xs mt-1 opacity-60">
                      وقت الاستجابة: {result.responseTime}ms
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            <Brain className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>لا توجد بيانات حالة الذكاء الاصطناعي</p>
            <Button onClick={fetchAIHealth} variant="link" className="mt-2">
              فحص الآن
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
