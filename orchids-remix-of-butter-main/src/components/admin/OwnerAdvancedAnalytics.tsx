"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { 
  Users, DollarSign, TrendingUp, Activity, Shield, 
  AlertTriangle, CheckCircle, XCircle, Ban, Unlock,
  Search, RefreshCw, Loader2, Brain, CreditCard,
  Eye, BarChart3, Zap, UserX, UserCheck, Building2,
  GraduationCap, Clock, Filter
} from 'lucide-react';
import { toast } from 'sonner';

interface User {
  id: number;
  name: string;
  phone: string;
  role: string;
  grade?: string;
  isBanned: boolean;
  banReason?: string;
  createdAt: string;
  teacherSubscriptionType?: string;
  centerName?: string;
}

interface AIStatus {
  overallStatus: 'success' | 'warning' | 'error';
  results: Array<{
    checkType: string;
    status: string;
    message: string;
    responseTime?: number;
  }>;
  checkedAt: string;
}

interface PaymentStats {
  totalPayments: number;
  pendingPayments: number;
  completedPayments: number;
  failedPayments: number;
  totalRevenue: number;
}

export function OwnerAdvancedAnalytics({ ownerId }: { ownerId: number }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [aiStatus, setAiStatus] = useState<AIStatus | null>(null);
  const [checkingAI, setCheckingAI] = useState(false);
  const [paymentStats, setPaymentStats] = useState<PaymentStats | null>(null);
  
  const [forceStopDialog, setForceStopDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [suspendReason, setSuspendReason] = useState('');
  const [suspending, setSuspending] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, paymentsRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/payments')
      ]);
      
      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData);
      }
      
      if (paymentsRes.ok) {
        const paymentsResponse = await paymentsRes.json();
        const paymentsData = paymentsResponse.payments || paymentsResponse || [];
        const stats: PaymentStats = {
          totalPayments: Array.isArray(paymentsData) ? paymentsData.length : 0,
          pendingPayments: Array.isArray(paymentsData) ? paymentsData.filter((p: any) => p.status === 'pending').length : 0,
          completedPayments: Array.isArray(paymentsData) ? paymentsData.filter((p: any) => p.status === 'paid' || p.status === 'approved').length : 0,
          failedPayments: Array.isArray(paymentsData) ? paymentsData.filter((p: any) => p.status === 'failed').length : 0,
          totalRevenue: Array.isArray(paymentsData) ? paymentsData.filter((p: any) => p.status === 'paid' || p.status === 'approved').reduce((sum: number, p: any) => sum + (p.amountEGP || p.amount / 100 || 0), 0) : 0
        };
        setPaymentStats(stats);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const checkAIHealth = async () => {
    setCheckingAI(true);
    try {
      const res = await fetch('/api/ai-diagnostics');
      if (res.ok) {
        const data = await res.json();
        setAiStatus(data);
        if (data.overallStatus === 'success') {
          toast.success('جميع أنظمة الذكاء الاصطناعي تعمل بشكل سليم');
        } else if (data.overallStatus === 'warning') {
          toast.warning('بعض أنظمة الذكاء الاصطناعي تحتاج مراجعة');
        } else {
          toast.error('توجد مشاكل في أنظمة الذكاء الاصطناعي');
        }
      }
    } catch (error) {
      toast.error('فشل فحص أنظمة الذكاء الاصطناعي');
    } finally {
      setCheckingAI(false);
    }
  };

  const handleForceStop = async () => {
    if (!selectedUser || !suspendReason.trim()) {
      toast.error('يرجى إدخال سبب الإيقاف');
      return;
    }

    setSuspending(true);
    try {
      const res = await fetch('/api/account-suspensions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: selectedUser.id,
          reason: suspendReason,
          ownerId
        })
      });

      if (res.ok) {
        toast.success(`تم إيقاف حساب ${selectedUser.name} بنجاح`);
        setForceStopDialog(false);
        setSelectedUser(null);
        setSuspendReason('');
        fetchData();
      } else {
        const error = await res.json();
        toast.error(error.error || 'فشل إيقاف الحساب');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء إيقاف الحساب');
    } finally {
      setSuspending(false);
    }
  };

  const handleUnforce = async (userId: number) => {
    try {
      const res = await fetch('/api/account-suspensions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          ownerId
        })
      });

      if (res.ok) {
        toast.success('تم إعادة تفعيل الحساب بنجاح');
        fetchData();
      } else {
        const error = await res.json();
        toast.error(error.error || 'فشل إعادة تفعيل الحساب');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء إعادة تفعيل الحساب');
    }
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         user.phone.includes(searchQuery);
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const stats = {
    totalUsers: users.length,
    students: users.filter(u => u.role === 'student').length,
    teachers: users.filter(u => u.role === 'teacher').length,
    secretaries: users.filter(u => u.role === 'secretary').length,
    bannedUsers: users.filter(u => u.isBanned).length,
    activeTeachers: users.filter(u => u.role === 'teacher' && u.teacherSubscriptionType).length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-foreground">لوحة التحكم المتقدمة</h2>
        <Button variant="outline" onClick={fetchData}>
          <RefreshCw className="w-4 h-4 ml-2" />
          تحديث
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{stats.totalUsers}</p>
                <p className="text-xs text-muted-foreground">إجمالي المستخدمين</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <GraduationCap className="w-8 h-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{stats.teachers}</p>
                <p className="text-xs text-muted-foreground">معلم</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 border-purple-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-purple-500" />
              <div>
                <p className="text-2xl font-bold">{stats.students}</p>
                <p className="text-xs text-muted-foreground">طالب</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-yellow-500/10 to-yellow-500/5 border-yellow-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <DollarSign className="w-8 h-8 text-yellow-500" />
              <div>
                <p className="text-2xl font-bold">{paymentStats?.totalRevenue.toLocaleString() || 0}</p>
                <p className="text-xs text-muted-foreground">جنيه إيرادات</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-500/10 to-red-500/5 border-red-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Ban className="w-8 h-8 text-red-500" />
              <div>
                <p className="text-2xl font-bold">{stats.bannedUsers}</p>
                <p className="text-xs text-muted-foreground">حساب موقوف</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-cyan-500/10 to-cyan-500/5 border-cyan-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Activity className="w-8 h-8 text-cyan-500" />
              <div>
                <p className="text-2xl font-bold">{stats.activeTeachers}</p>
                <p className="text-xs text-muted-foreground">معلم مشترك</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4 mb-4">
          <TabsTrigger value="overview">
            <BarChart3 className="w-4 h-4 ml-2" />
            نظرة عامة
          </TabsTrigger>
          <TabsTrigger value="accounts">
            <Shield className="w-4 h-4 ml-2" />
            التحكم بالحسابات
          </TabsTrigger>
          <TabsTrigger value="ai">
            <Brain className="w-4 h-4 ml-2" />
            حالة الذكاء الاصطناعي
          </TabsTrigger>
          <TabsTrigger value="payments">
            <CreditCard className="w-4 h-4 ml-2" />
            المدفوعات
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  إحصائيات سريعة
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-secondary rounded-lg">
                  <span>نسبة المعلمين المشتركين</span>
                  <Badge variant="outline">
                    {stats.teachers > 0 ? Math.round((stats.activeTeachers / stats.teachers) * 100) : 0}%
                  </Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-secondary rounded-lg">
                  <span>نسبة الطلاب للمعلمين</span>
                  <Badge variant="outline">
                    {stats.teachers > 0 ? Math.round(stats.students / stats.teachers) : 0}:1
                  </Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-secondary rounded-lg">
                  <span>نسبة الحسابات النشطة</span>
                  <Badge variant="outline" className="bg-green-500/10 text-green-500">
                    {stats.totalUsers > 0 ? Math.round(((stats.totalUsers - stats.bannedUsers) / stats.totalUsers) * 100) : 100}%
                  </Badge>
                </div>
                <div className="flex justify-between items-center p-3 bg-secondary rounded-lg">
                  <span>المدفوعات المكتملة</span>
                  <Badge variant="outline" className="bg-blue-500/10 text-blue-500">
                    {paymentStats?.completedPayments || 0}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-500" />
                  تنبيهات النظام
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {stats.bannedUsers > 0 && (
                  <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                    <p className="text-sm text-red-500">
                      ⚠️ يوجد {stats.bannedUsers} حساب موقوف
                    </p>
                  </div>
                )}
                {paymentStats && paymentStats.pendingPayments > 0 && (
                  <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                    <p className="text-sm text-yellow-600 dark:text-yellow-400">
                      💳 يوجد {paymentStats.pendingPayments} مدفوعات معلقة
                    </p>
                  </div>
                )}
                {paymentStats && paymentStats.failedPayments > 0 && (
                  <div className="p-3 bg-orange-500/10 border border-orange-500/30 rounded-lg">
                    <p className="text-sm text-orange-600 dark:text-orange-400">
                      ❌ يوجد {paymentStats.failedPayments} مدفوعات فاشلة
                    </p>
                  </div>
                )}
                {aiStatus?.overallStatus === 'error' && (
                  <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                    <p className="text-sm text-red-500">
                      🤖 مشاكل في أنظمة الذكاء الاصطناعي
                    </p>
                  </div>
                )}
                {stats.bannedUsers === 0 && (!paymentStats?.pendingPayments || paymentStats.pendingPayments === 0) && aiStatus?.overallStatus !== 'error' && (
                  <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                    <p className="text-sm text-green-500">
                      ✅ كل شيء يعمل بشكل طبيعي
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="accounts">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                إدارة الحسابات - إيقاف وتفعيل
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      placeholder="بحث بالاسم أو رقم الهاتف..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pr-10"
                    />
                  </div>
                </div>
                <Select value={roleFilter} onValueChange={setRoleFilter}>
                  <SelectTrigger className="w-[180px]">
                    <Filter className="w-4 h-4 ml-2" />
                    <SelectValue placeholder="فلترة حسب الدور" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع الأدوار</SelectItem>
                    <SelectItem value="student">طلاب</SelectItem>
                    <SelectItem value="teacher">معلمين</SelectItem>
                    <SelectItem value="secretary">سكرتارية</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {filteredUsers.map((user) => (
                  <div
                    key={user.id}
                    className={`flex items-center justify-between p-4 rounded-lg border ${
                      user.isBanned 
                        ? 'bg-red-500/5 border-red-500/30' 
                        : 'bg-secondary border-border'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        user.role === 'student' ? 'bg-blue-500/20' :
                        user.role === 'teacher' ? 'bg-green-500/20' :
                        'bg-purple-500/20'
                      }`}>
                        {user.role === 'student' ? <Users className="w-5 h-5 text-blue-500" /> :
                         user.role === 'teacher' ? <GraduationCap className="w-5 h-5 text-green-500" /> :
                         <Building2 className="w-5 h-5 text-purple-500" />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold">{user.name}</p>
                          {user.isBanned && (
                            <Badge variant="destructive" className="text-xs">موقوف</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground" dir="ltr">{user.phone}</p>
                        {user.banReason && (
                          <p className="text-xs text-red-500 mt-1">سبب الإيقاف: {user.banReason}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {user.isBanned ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="bg-green-500/10 border-green-500/30 text-green-500 hover:bg-green-500/20"
                          onClick={() => handleUnforce(user.id)}
                        >
                          <Unlock className="w-4 h-4 ml-2" />
                          إعادة تفعيل
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          className="bg-red-500/10 border-red-500/30 text-red-500 hover:bg-red-500/20"
                          onClick={() => {
                            setSelectedUser(user);
                            setForceStopDialog(true);
                          }}
                        >
                          <Ban className="w-4 h-4 ml-2" />
                          إيقاف فوري
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ai">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Brain className="w-5 h-5 text-primary" />
                  حالة أنظمة الذكاء الاصطناعي
                </CardTitle>
                <Button onClick={checkAIHealth} disabled={checkingAI}>
                  {checkingAI ? (
                    <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                  ) : (
                    <Zap className="w-4 h-4 ml-2" />
                  )}
                  فحص الأنظمة
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {aiStatus ? (
                <div className="space-y-4">
                  <div className={`p-4 rounded-lg ${
                    aiStatus.overallStatus === 'success' ? 'bg-green-500/10 border border-green-500/30' :
                    aiStatus.overallStatus === 'warning' ? 'bg-yellow-500/10 border border-yellow-500/30' :
                    'bg-red-500/10 border border-red-500/30'
                  }`}>
                    <div className="flex items-center gap-2">
                      {aiStatus.overallStatus === 'success' ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : aiStatus.overallStatus === 'warning' ? (
                        <AlertTriangle className="w-5 h-5 text-yellow-500" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-500" />
                      )}
                      <span className="font-semibold">
                        {aiStatus.overallStatus === 'success' ? 'جميع الأنظمة تعمل بشكل سليم' :
                         aiStatus.overallStatus === 'warning' ? 'بعض الأنظمة تحتاج مراجعة' :
                         'توجد مشاكل تحتاج إصلاح'}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      آخر فحص: {new Date(aiStatus.checkedAt).toLocaleString('ar-EG')}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {aiStatus.results.map((result, index) => (
                      <div
                        key={index}
                        className={`p-4 rounded-lg border ${
                          result.status === 'success' ? 'border-green-500/30 bg-green-500/5' :
                          result.status === 'warning' ? 'border-yellow-500/30 bg-yellow-500/5' :
                          'border-red-500/30 bg-red-500/5'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium">
                            {result.checkType === 'gemini_api' ? 'Gemini API' :
                             result.checkType === 'summary' ? 'توليد الملخصات' :
                             result.checkType === 'flashcard' ? 'توليد البطاقات' :
                             result.checkType === 'chatbot' ? 'المساعد الذكي' : result.checkType}
                          </span>
                          {result.status === 'success' ? (
                            <CheckCircle className="w-4 h-4 text-green-500" />
                          ) : result.status === 'warning' ? (
                            <AlertTriangle className="w-4 h-4 text-yellow-500" />
                          ) : (
                            <XCircle className="w-4 h-4 text-red-500" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{result.message}</p>
                        {result.responseTime && (
                          <p className="text-xs text-muted-foreground mt-1">
                            وقت الاستجابة: {result.responseTime}ms
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <Brain className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">اضغط على &quot;فحص الأنظمة&quot; لبدء الفحص</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />
                إحصائيات المدفوعات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="p-4 bg-blue-500/10 rounded-lg border border-blue-500/30">
                  <p className="text-2xl font-bold text-blue-500">{paymentStats?.totalPayments || 0}</p>
                  <p className="text-sm text-muted-foreground">إجمالي المدفوعات</p>
                </div>
                <div className="p-4 bg-yellow-500/10 rounded-lg border border-yellow-500/30">
                  <p className="text-2xl font-bold text-yellow-500">{paymentStats?.pendingPayments || 0}</p>
                  <p className="text-sm text-muted-foreground">معلقة</p>
                </div>
                <div className="p-4 bg-green-500/10 rounded-lg border border-green-500/30">
                  <p className="text-2xl font-bold text-green-500">{paymentStats?.completedPayments || 0}</p>
                  <p className="text-sm text-muted-foreground">مكتملة</p>
                </div>
                <div className="p-4 bg-red-500/10 rounded-lg border border-red-500/30">
                  <p className="text-2xl font-bold text-red-500">{paymentStats?.failedPayments || 0}</p>
                  <p className="text-sm text-muted-foreground">فاشلة</p>
                </div>
              </div>

              <div className="p-4 bg-gradient-to-br from-green-500/10 to-green-500/5 rounded-lg border border-green-500/30">
                <div className="flex items-center gap-3">
                  <DollarSign className="w-10 h-10 text-green-500" />
                  <div>
                    <p className="text-3xl font-bold text-green-500">
                      {(paymentStats?.totalRevenue || 0).toLocaleString()} جنيه
                    </p>
                    <p className="text-sm text-muted-foreground">إجمالي الإيرادات</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={forceStopDialog} onOpenChange={setForceStopDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-500">
              <Ban className="w-5 h-5" />
              إيقاف حساب {selectedUser?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              هذا الإجراء سيمنع المستخدم من الوصول إلى حسابه. يمكنك إعادة تفعيله لاحقاً.
            </p>
            <div className="space-y-2">
              <label className="text-sm font-medium">سبب الإيقاف</label>
              <Textarea
                placeholder="أدخل سبب إيقاف الحساب..."
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setForceStopDialog(false)}>
              إلغاء
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleForceStop}
              disabled={suspending}
            >
              {suspending ? (
                <Loader2 className="w-4 h-4 ml-2 animate-spin" />
              ) : (
                <Ban className="w-4 h-4 ml-2" />
              )}
              إيقاف الحساب
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
