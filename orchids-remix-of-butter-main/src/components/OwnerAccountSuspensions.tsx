"use client";

import React, { useState, useEffect } from 'react';
import { Lock, Unlock, Loader2, Calendar, User, AlertTriangle } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface User {
  id: number;
  name: string;
  phone: string;
  role: string;
  isBanned: boolean;
  bannedUntil: string | null;
  banReason: string | null;
}

interface AccountSuspension {
  id: number;
  userId: number;
  suspendedByOwnerId: number;
  reason: string;
  suspendedAt: string;
  suspendedUntil: string | null;
  isActive: boolean;
  unsuspendedAt: string | null;
}

export function OwnerAccountSuspensions() {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [suspensions, setSuspensions] = useState<AccountSuspension[]>([]);
  const [loading, setLoading] = useState(true);
  const [suspendingUser, setSuspendingUser] = useState<User | null>(null);
  const [reason, setReason] = useState('');
  const [suspendedUntil, setSuspendedUntil] = useState('');
  const [processing, setProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, suspensionsRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/account-suspensions'),
      ]);

      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData.filter((u: User) => u.role !== 'owner'));
      }

      if (suspensionsRes.ok) {
        const suspensionsData = await suspensionsRes.json();
        setSuspensions(suspensionsData);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('حدث خطأ أثناء تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  const handleSuspend = async () => {
    if (!suspendingUser || !reason) {
      toast.error('يرجى إدخال سبب الإيقاف');
      return;
    }

    setProcessing(true);
    try {
      const response = await fetch('/api/account-suspensions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: suspendingUser.id,
          reason,
          suspendedUntil: suspendedUntil || null,
          ownerId: user?.id,
        }),
      });

      if (response.ok) {
        toast.success('تم إيقاف الحساب بنجاح');
        setSuspendingUser(null);
        setReason('');
        setSuspendedUntil('');
        fetchData();
      } else {
        const error = await response.json();
        toast.error(error.error || 'فشل إيقاف الحساب');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء إيقاف الحساب');
    } finally {
      setProcessing(false);
    }
  };

  const handleUnsuspend = async (userId: number) => {
    setProcessing(true);
    try {
      const response = await fetch('/api/account-suspensions', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          ownerId: user?.id,
        }),
      });

      if (response.ok) {
        toast.success('تم إعادة تفعيل الحساب بنجاح');
        fetchData();
      } else {
        const error = await response.json();
        toast.error(error.error || 'فشل إعادة تفعيل الحساب');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء إعادة تفعيل الحساب');
    } finally {
      setProcessing(false);
    }
  };

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      student: 'طالب',
      teacher: 'معلم',
      secretary: 'سكرتير',
    };
    return labels[role] || role;
  };

  const activeSuspensions = suspensions.filter(s => s.isActive);
  const suspensionHistory = suspensions.filter(s => !s.isActive);
  const bannedUsers = users.filter(u => u.isBanned);
  const activeUsers = users.filter(u => !u.isBanned);

  if (loading) {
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
            <Lock className="w-6 h-6 text-red-500" />
            إدارة إيقاف الحسابات
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            إيقاف الحسابات المخالفة وإعادة تفعيلها
          </p>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <Button
          variant={activeTab === 'active' ? 'default' : 'outline'}
          onClick={() => setActiveTab('active')}
        >
          الحسابات الموقوفة ({bannedUsers.length})
        </Button>
        <Button
          variant={activeTab === 'history' ? 'default' : 'outline'}
          onClick={() => setActiveTab('history')}
        >
          سجل الإيقافات ({suspensionHistory.length})
        </Button>
      </div>

      {activeTab === 'active' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <h3 className="text-lg font-bold mb-4">الحسابات النشطة</h3>
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {activeUsers.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-8">
                  لا توجد حسابات نشطة
                </p>
              ) : (
                activeUsers.map((u) => (
                  <div
                    key={u.id}
                    className="p-4 border rounded-lg flex items-center justify-between hover:border-primary/50 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <User className="w-5 h-5 text-muted-foreground" />
                      <div>
                        <p className="font-semibold text-foreground">{u.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {getRoleLabel(u.role)} - {u.phone}
                        </p>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setSuspendingUser(u)}
                    >
                      <Lock className="w-4 h-4 ml-2" />
                      إيقاف
                    </Button>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="p-6 bg-red-50 dark:bg-red-950/20 border-red-200">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              الحسابات الموقوفة
            </h3>
            <div className="space-y-3 max-h-[600px] overflow-y-auto">
              {bannedUsers.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-8">
                  لا توجد حسابات موقوفة
                </p>
              ) : (
                bannedUsers.map((u) => {
                  const suspension = activeSuspensions.find(s => s.userId === u.id);
                  return (
                    <div
                      key={u.id}
                      className="p-4 bg-white dark:bg-gray-900 border border-red-300 rounded-lg"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <Lock className="w-5 h-5 text-red-500" />
                          <div>
                            <p className="font-semibold text-foreground">{u.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {getRoleLabel(u.role)} - {u.phone}
                            </p>
                          </div>
                        </div>
                      </div>
                      {u.banReason && (
                        <p className="text-sm text-red-600 dark:text-red-400 mb-2">
                          السبب: {u.banReason}
                        </p>
                      )}
                      {u.bannedUntil && (
                        <p className="text-xs text-muted-foreground mb-2">
                          حتى: {new Date(u.bannedUntil).toLocaleString('ar-EG')}
                        </p>
                      )}
                      {suspension && (
                        <p className="text-xs text-muted-foreground mb-3">
                          منذ: {new Date(suspension.suspendedAt).toLocaleString('ar-EG')}
                        </p>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUnsuspend(u.id)}
                        disabled={processing}
                        className="w-full"
                      >
                        {processing ? (
                          <>
                            <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                            جارٍ التفعيل...
                          </>
                        ) : (
                          <>
                            <Unlock className="w-4 h-4 ml-2" />
                            إعادة تفعيل
                          </>
                        )}
                      </Button>
                    </div>
                  );
                })
              )}
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'history' && (
        <Card className="p-6">
          <h3 className="text-lg font-bold mb-4">سجل الإيقافات</h3>
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {suspensionHistory.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground py-8">
                لا يوجد سجل إيقافات
              </p>
            ) : (
              suspensionHistory.map((s) => {
                const suspendedUser = users.find(u => u.id === s.userId);
                return (
                  <div key={s.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-semibold">{suspendedUser?.name || 'مستخدم'}</p>
                        <p className="text-xs text-muted-foreground">
                          {suspendedUser && getRoleLabel(suspendedUser.role)}
                        </p>
                      </div>
                      <span className="px-2 py-1 text-xs font-semibold bg-gray-100 text-gray-800 rounded-full">
                        تم الإلغاء
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">السبب: {s.reason}</p>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <p>تم الإيقاف: {new Date(s.suspendedAt).toLocaleString('ar-EG')}</p>
                      {s.unsuspendedAt && (
                        <p>تم التفعيل: {new Date(s.unsuspendedAt).toLocaleString('ar-EG')}</p>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      )}

      {suspendingUser && (
        <Dialog open={true} onOpenChange={() => setSuspendingUser(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>إيقاف حساب {suspendingUser.name}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-4 bg-secondary rounded-lg">
                <p className="text-sm"><span className="font-semibold">الاسم:</span> {suspendingUser.name}</p>
                <p className="text-sm"><span className="font-semibold">النوع:</span> {getRoleLabel(suspendingUser.role)}</p>
                <p className="text-sm"><span className="font-semibold">الهاتف:</span> {suspendingUser.phone}</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="reason">سبب الإيقاف *</Label>
                <Textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="اذكر سبب إيقاف الحساب..."
                  rows={3}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="until">إيقاف حتى (اختياري)</Label>
                <Input
                  id="until"
                  type="datetime-local"
                  value={suspendedUntil}
                  onChange={(e) => setSuspendedUntil(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  اترك فارغاً للإيقاف الدائم
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSuspendingUser(null);
                    setReason('');
                    setSuspendedUntil('');
                  }}
                  disabled={processing}
                  className="flex-1"
                >
                  إلغاء
                </Button>
                <Button
                  onClick={handleSuspend}
                  disabled={processing}
                  variant="destructive"
                  className="flex-1"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                      جارٍ الإيقاف...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 ml-2" />
                      إيقاف الحساب
                    </>
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
