"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Users, TrendingUp, Ban, CheckCircle2, Search, Filter, 
  ShieldAlert, ShieldCheck, Loader2, ArrowLeft, BarChart3,
  DollarSign, Activity, AlertTriangle
} from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface User {
  id: number;
  name: string;
  phone: string;
  role: string;
  isBanned: boolean;
  banReason: string | null;
  createdAt: string;
}

interface Stats {
  totalUsers: number;
  students: number;
  teachers: number;
  bannedUsers: number;
  totalRevenue: number;
  recentUsers: number;
}

export default function OwnerAnalysisPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    if (user?.role !== 'owner') {
      router.push('/dashboard');
      return;
    }
    fetchData();
  }, [user, roleFilter]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([
        fetch('/api/admin/analysis'),
        fetch(`/api/admin/users?role=${roleFilter}&search=${search}`)
      ]);
      
      if (statsRes.ok && usersRes.ok) {
        const statsData = await statsRes.json();
        const usersData = await usersRes.json();
        setStats(statsData.stats);
        setUsers(usersData);
      }
    } catch (error) {
      toast.error('فشل تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBan = async (userId: number, currentStatus: boolean) => {
    const reason = !currentStatus ? prompt('سبب إيقاف الحساب:') : null;
    if (!currentStatus && reason === null) return;

    setActionLoading(userId);
    try {
      const response = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          isBanned: !currentStatus,
          banReason: reason
        })
      });

      if (response.ok) {
        toast.success(currentStatus ? 'تم تفعيل الحساب' : 'تم إيقاف الحساب');
        fetchData();
      }
    } catch (error) {
      toast.error('فشل تنفيذ العملية');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading && !stats) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <Button variant="ghost" onClick={() => router.push('/admin-portal-secret')} className="mb-2">
              <ArrowLeft className="w-4 h-4 ml-2" />
              لوحة التحكم الرئيسية
            </Button>
            <h1 className="text-3xl font-bold text-foreground">تحليلات المالك والنظام</h1>
            <p className="text-muted-foreground">مراقبة أداء المنصة والتحكم في الحسابات</p>
          </div>
          <div className="bg-primary/10 px-4 py-2 rounded-xl border border-primary/20 flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary animate-pulse" />
            <span className="text-sm font-medium text-primary">النظام يعمل بشكل طبيعي</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6 space-y-2 bg-gradient-to-br from-primary/5 to-transparent border-primary/20">
            <div className="flex items-center justify-between">
              <Users className="w-5 h-5 text-primary" />
              <span className="text-xs font-medium text-green-500">+{stats?.recentUsers} جديد</span>
            </div>
            <p className="text-2xl font-bold">{stats?.totalUsers}</p>
            <p className="text-sm text-muted-foreground">إجمالي المستخدمين</p>
          </Card>

          <Card className="p-6 space-y-2 bg-gradient-to-br from-green-500/5 to-transparent border-green-500/20">
            <div className="flex items-center justify-between">
              <DollarSign className="w-5 h-5 text-green-500" />
              <TrendingUp className="w-4 h-4 text-green-500" />
            </div>
            <p className="text-2xl font-bold">{stats?.totalRevenue.toLocaleString()} ج.م</p>
            <p className="text-sm text-muted-foreground">إجمالي الإيرادات</p>
          </Card>

          <Card className="p-6 space-y-2 bg-gradient-to-br from-blue-500/5 to-transparent border-blue-500/20">
            <div className="flex items-center justify-between">
              <BarChart3 className="w-5 h-5 text-blue-500" />
              <CheckCircle2 className="w-4 h-4 text-blue-500" />
            </div>
            <p className="text-2xl font-bold">{stats?.students}</p>
            <p className="text-sm text-muted-foreground">عدد الطلاب</p>
          </Card>

          <Card className="p-6 space-y-2 bg-gradient-to-br from-red-500/5 to-transparent border-red-500/20">
            <div className="flex items-center justify-between">
              <Ban className="w-5 h-5 text-red-500" />
              <AlertTriangle className="w-4 h-4 text-red-500" />
            </div>
            <p className="text-2xl font-bold">{stats?.bannedUsers}</p>
            <p className="text-sm text-muted-foreground">حسابات متوقفة</p>
          </Card>
        </div>

        {/* User Management */}
        <Card className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-primary" />
              إدارة الحسابات والقوى القصوى
            </h2>
            <div className="flex flex-wrap gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input 
                  placeholder="بحث بالاسم أو الهاتف..." 
                  className="pr-10"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && fetchData()}
                />
              </div>
              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="w-[140px]">
                  <Filter className="w-4 h-4 ml-2" />
                  <SelectValue placeholder="الدور" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">الكل</SelectItem>
                  <SelectItem value="student">طلاب</SelectItem>
                  <SelectItem value="teacher">مدرسين</SelectItem>
                  <SelectItem value="secretary">سكرتارية</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-border text-muted-foreground text-sm">
                  <th className="py-4 font-medium">المستخدم</th>
                  <th className="py-4 font-medium">الدور</th>
                  <th className="py-4 font-medium">الهاتف</th>
                  <th className="py-4 font-medium">الحالة</th>
                  <th className="py-4 font-medium">تاريخ الانضمام</th>
                  <th className="py-4 font-medium">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/50 transition-colors">
                    <td className="py-4">
                      <div className="font-bold">{u.name}</div>
                      <div className="text-xs text-muted-foreground">#{u.id}</div>
                    </td>
                    <td className="py-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        u.role === 'teacher' ? 'bg-purple-500/10 text-purple-500' :
                        u.role === 'student' ? 'bg-blue-500/10 text-blue-500' :
                        'bg-gray-500/10 text-gray-500'
                      }`}>
                        {u.role === 'teacher' ? 'مدرس' : u.role === 'student' ? 'طالب' : 'سكرتير'}
                      </span>
                    </td>
                    <td className="py-4 font-mono text-sm">{u.phone}</td>
                    <td className="py-4">
                      {u.isBanned ? (
                        <div className="flex flex-col">
                          <span className="text-red-500 text-xs font-bold flex items-center gap-1">
                            <Ban className="w-3 h-3" />
                            متوقف
                          </span>
                          {u.banReason && <span className="text-[10px] text-muted-foreground">{u.banReason}</span>}
                        </div>
                      ) : (
                        <span className="text-green-500 text-xs font-bold flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" />
                          نشط
                        </span>
                      )}
                    </td>
                    <td className="py-4 text-xs text-muted-foreground">
                      {new Date(u.createdAt).toLocaleDateString('ar-EG')}
                    </td>
                    <td className="py-4">
                      <Button
                        size="sm"
                        variant={u.isBanned ? "default" : "destructive"}
                        className="h-8 rounded-lg"
                        onClick={() => handleToggleBan(u.id, u.isBanned)}
                        disabled={actionLoading === u.id}
                      >
                        {actionLoading === u.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : u.isBanned ? (
                          'تفعيل الحساب'
                        ) : (
                          'إيقاف إجباري'
                        )}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users.length === 0 && (
              <div className="py-20 text-center text-muted-foreground">
                <Search className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>لا يوجد مستخدمين مطابقين للبحث</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
