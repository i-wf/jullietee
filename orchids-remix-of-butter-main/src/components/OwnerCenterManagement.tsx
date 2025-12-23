"use client";

import React, { useState, useEffect } from 'react';
import { Building2, UserMinus, Loader2, Users, GraduationCap, UserCog } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface User {
  id: number;
  name: string;
  phone: string;
  role: string;
  centerName: string | null;
}

interface CenterMembership {
  id: number;
  centerId: number;
  userId: number;
  role: string;
  isActive: boolean;
  joinedAt: string;
  removedAt: string | null;
  removedByUserId: number | null;
  removalReason: string | null;
}

export function OwnerCenterManagement() {
  const { user } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [memberships, setMemberships] = useState<CenterMembership[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingMember, setRemovingMember] = useState<{ membership: CenterMembership; user: User } | null>(null);
  const [removalReason, setRemovalReason] = useState('');
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, membershipsRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/center-memberships'),
      ]);

      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData);
      }

      if (membershipsRes.ok) {
        const membershipsData = await membershipsRes.json();
        setMemberships(membershipsData);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('حدث خطأ أثناء تحميل البيانات');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveMember = async () => {
    if (!removingMember || !removalReason) {
      toast.error('يرجى إدخال سبب الإزالة');
      return;
    }

    setProcessing(true);
    try {
      const response = await fetch('/api/center-memberships', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          membershipId: removingMember.membership.id,
          removalReason,
          removedByUserId: user?.id,
        }),
      });

      if (response.ok) {
        toast.success('تم إزالة العضو من السنتر بنجاح');
        setRemovingMember(null);
        setRemovalReason('');
        fetchData();
      } else {
        const error = await response.json();
        toast.error(error.error || 'فشل إزالة العضو');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء إزالة العضو');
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

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'teacher':
        return <GraduationCap className="w-5 h-5 text-green-500" />;
      case 'student':
        return <Users className="w-5 h-5 text-blue-500" />;
      case 'secretary':
        return <UserCog className="w-5 h-5 text-purple-500" />;
      default:
        return <Users className="w-5 h-5 text-gray-500" />;
    }
  };

  const centers = users.filter(u => u.role === 'teacher' && u.centerName);
  const activeMemberships = memberships.filter(m => m.isActive);
  const removedMemberships = memberships.filter(m => !m.isActive);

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
            <Building2 className="w-6 h-6 text-primary" />
            إدارة السنترات
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            إدارة أعضاء السنترات (المعلمين، الطلاب، السكرتاريا)
          </p>
        </div>
      </div>

      {centers.length === 0 ? (
        <Card className="p-8 text-center">
          <Building2 className="w-12 h-12 mx-auto mb-3 text-muted-foreground opacity-50" />
          <p className="text-sm text-muted-foreground">لا توجد سنترات مسجلة</p>
        </Card>
      ) : (
        <div className="space-y-6">
          {centers.map((center) => {
            const centerMembers = activeMemberships.filter(m => m.centerId === center.id);
            const memberUsers = centerMembers.map(m => {
              const memberUser = users.find(u => u.id === m.userId);
              return { membership: m, user: memberUser };
            }).filter(item => item.user);

            return (
              <Card key={center.id} className="p-6">
                <div className="flex items-center gap-3 mb-4 pb-4 border-b">
                  <Building2 className="w-8 h-8 text-primary" />
                  <div>
                    <h3 className="text-xl font-bold text-foreground">{center.centerName}</h3>
                    <p className="text-sm text-muted-foreground">
                      {center.name} - {center.phone}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {centerMembers.length} عضو نشط
                    </p>
                  </div>
                </div>

                {memberUsers.length === 0 ? (
                  <p className="text-center text-sm text-muted-foreground py-8">
                    لا يوجد أعضاء في هذا السنتر
                  </p>
                ) : (
                  <div className="space-y-3">
                    {memberUsers.map(({ membership, user }) => (
                      <div
                        key={membership.id}
                        className="p-4 border rounded-lg flex items-center justify-between hover:border-primary/50 transition-all"
                      >
                        <div className="flex items-center gap-3">
                          {getRoleIcon(user!.role)}
                          <div>
                            <p className="font-semibold text-foreground">{user!.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {getRoleLabel(user!.role)} - {user!.phone}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              انضم: {new Date(membership.joinedAt).toLocaleDateString('ar-EG')}
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setRemovingMember({ membership, user: user! })}
                        >
                          <UserMinus className="w-4 h-4 ml-2" />
                          إزالة
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {removedMemberships.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-bold mb-4">الأعضاء المحذوفين</h3>
          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {removedMemberships.map((membership) => {
              const memberUser = users.find(u => u.id === membership.userId);
              const centerUser = users.find(u => u.id === membership.centerId);
              return (
                <div key={membership.id} className="p-4 border rounded-lg bg-gray-50 dark:bg-gray-900">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold">{memberUser?.name || 'مستخدم'}</p>
                      <p className="text-xs text-muted-foreground">
                        {memberUser && getRoleLabel(memberUser.role)} - السنتر: {centerUser?.centerName}
                      </p>
                    </div>
                    <span className="px-2 py-1 text-xs font-semibold bg-red-100 text-red-800 rounded-full">
                      محذوف
                    </span>
                  </div>
                  {membership.removalReason && (
                    <p className="text-sm text-muted-foreground mb-1">
                      السبب: {membership.removalReason}
                    </p>
                  )}
                  {membership.removedAt && (
                    <p className="text-xs text-muted-foreground">
                      تم الحذف: {new Date(membership.removedAt).toLocaleString('ar-EG')}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {removingMember && (
        <Dialog open={true} onOpenChange={() => setRemovingMember(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>إزالة {removingMember.user.name} من السنتر</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-4 bg-secondary rounded-lg">
                <p className="text-sm"><span className="font-semibold">الاسم:</span> {removingMember.user.name}</p>
                <p className="text-sm"><span className="font-semibold">النوع:</span> {getRoleLabel(removingMember.user.role)}</p>
                <p className="text-sm"><span className="font-semibold">الهاتف:</span> {removingMember.user.phone}</p>
              </div>

              <div className="p-4 bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                <p className="text-sm text-yellow-800 dark:text-yellow-200">
                  ⚠️ سيتم إزالة العضو من السنتر فقط، ولن يتم حذف حسابه من المنصة
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="removalReason">سبب الإزالة *</Label>
                <Textarea
                  id="removalReason"
                  value={removalReason}
                  onChange={(e) => setRemovalReason(e.target.value)}
                  placeholder="اذكر سبب إزالة العضو من السنتر..."
                  rows={3}
                  required
                />
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setRemovingMember(null);
                    setRemovalReason('');
                  }}
                  disabled={processing}
                  className="flex-1"
                >
                  إلغاء
                </Button>
                <Button
                  onClick={handleRemoveMember}
                  disabled={processing}
                  variant="destructive"
                  className="flex-1"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                      جارٍ الإزالة...
                    </>
                  ) : (
                    <>
                      <UserMinus className="w-4 h-4 ml-2" />
                      إزالة من السنتر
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
