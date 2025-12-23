"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  LogOut, 
  Key, 
  Copy, 
  CheckCircle2, 
  XCircle, 
  Loader2, 
  Users, 
  GraduationCap, 
  BookOpen, 
  Trash2, 
  Edit, 
  CreditCard, 
  Crown, 
  Lock, 
  Building2, 
  UserCog, 
  BarChart3, 
  Shield, 
  Video, 
  AlertTriangle, 
  TrendingUp, 
  DollarSign, 
  UserCircle 
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { OwnerPaymentRequests } from './OwnerPaymentRequests';
import { OwnerWalletRequests } from './OwnerWalletRequests';
import { OwnerSubscriptionsManager } from './OwnerSubscriptionsManager';
import { AppReviewsManager } from './admin/AppReviewsManager';
import { OwnerAccountSuspensions } from './OwnerAccountSuspensions';
import { OwnerAnalyticsDashboard } from './admin/OwnerAnalyticsDashboard';
import { toast } from 'sonner';

interface AccessCode {
  id: number;
  code: string;
  teacherName: string;
  used: boolean;
  usedByUserId: number | null;
  createdAt: string;
}

interface CenterCode {
  id: number;
  code: string;
  centerName: string;
  used: boolean;
  usedByUserId: number | null;
  createdAt: string;
}

interface SecretaryCode {
  id: number;
  code: string;
  secretaryName: string;
  teacherId: number;
  used: boolean;
  usedByUserId: number | null;
  createdAt: string;
}

interface User {
  id: number;
  phone: string;
  role: string;
  grade: string | null;
  name: string;
  centerName: string | null;
  teacherId: number | null;
  createdAt: string;
}

const GRADES = [
  { value: '4-primary', label: 'الصف الرابع الابتدائي' },
  { value: '5-primary', label: 'الصف الخامس الابتدائي' },
  { value: '6-primary', label: 'الصف السادس الابتدائي' },
  { value: '1-preparatory', label: 'الصف الأول الإعدادي' },
  { value: '2-preparatory', label: 'الصف الثاني الإعدادي' },
  { value: '3-preparatory', label: 'الصف الثالث الإعدادي' },
  { value: '1-secondary', label: 'الصف الأول الثانوي' },
  { value: '2-secondary', label: 'الصف الثاني الثانوي' },
  { value: '3-secondary', label: 'الصف الثالث الثانوي' },
];

export function OwnerDashboard() {
  const { user, logout } = useAuth();
  const [accessCodes, setAccessCodes] = useState<AccessCode[]>([]);
  const [centerCodes, setCenterCodes] = useState<CenterCode[]>([]);
  const [secretaryCodes, setSecretaryCodes] = useState<SecretaryCode[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState('analytics');
  
  const [codePurpose, setCodePurpose] = useState<'teacher' | 'center'>('teacher');
  const [entityName, setEntityName] = useState('');
  
  const [students, setStudents] = useState<User[]>([]);
  const [teachers, setTeachers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editName, setEditName] = useState('');
  const [editGrade, setEditGrade] = useState('');
  const [editPhone, setEditPhone] = useState('');
  
  const [changingPasswordUser, setChangingPasswordUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  useEffect(() => {
    fetchAccessCodes();
    fetchCenterCodes();
    fetchSecretaryCodes();
    fetchAllUsers();
  }, []);

  const fetchAccessCodes = async () => {
    try {
      const response = await fetch('/api/teacher-access-codes?limit=100');
      if (response.ok) {
        const data = await response.json();
        setAccessCodes(data);
      }
    } catch (error) {
      console.error('Error fetching access codes:', error);
    }
  };

  const fetchCenterCodes = async () => {
    try {
      const response = await fetch('/api/center-access-codes?limit=100');
      if (response.ok) {
        const data = await response.json();
        setCenterCodes(data);
      }
    } catch (error) {
      console.error('Error fetching center codes:', error);
    }
  };

  const fetchSecretaryCodes = async () => {
    try {
      const response = await fetch('/api/secretary-access-codes?limit=100');
      if (response.ok) {
        const data = await response.json();
        setSecretaryCodes(data);
      }
    } catch (error) {
      console.error('Error fetching secretary codes:', error);
    }
  };

  const fetchAllUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        setStudents(data.filter((u: User) => u.role === 'student'));
        setTeachers(data.filter((u: User) => u.role === 'teacher'));
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoadingUsers(false);
    }
  };

  const generateRandomCode = (): string => {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += letters.charAt(Math.floor(Math.random() * letters.length));
    }
    return code;
  };

  const handleCreateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const generatedCode = generateRandomCode();

    try {
      if (codePurpose === 'teacher') {
        const response = await fetch('/api/teacher-access-codes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: generatedCode,
            teacherName: entityName,
            createdByOwnerId: user?.id,
          }),
        });

        if (response.ok) {
          setEntityName('');
          fetchAccessCodes();
          toast.success(`تم إنشاء كود المعلم: ${generatedCode}`);
        }
      } else {
        const response = await fetch('/api/center-access-codes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: generatedCode,
            centerName: entityName,
            createdByOwnerId: user?.id,
          }),
        });

        if (response.ok) {
          setEntityName('');
          fetchCenterCodes();
          toast.success(`تم إنشاء كود السنتر: ${generatedCode}`);
        }
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء إنشاء الكود');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (codeText: string, id: number) => {
    navigator.clipboard.writeText(codeText);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDeleteCode = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا الكود؟')) return;
    try {
      const response = await fetch(`/api/teacher-access-codes?id=${id}`, {
        method: 'DELETE',
      });
      if (response.ok) fetchAccessCodes();
    } catch (error) {
      toast.error('حدث خطأ أثناء حذف الكود');
    }
  };

  const handleDeleteCenterCode = async (id: number) => {
    try {
      const response = await fetch(`/api/center-access-codes?id=${id}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchCenterCodes();
        toast.success('تم حذف الكود بنجاح');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء حذف الكود');
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا المستخدم؟ سيتم حذف جميع بياناته بشكل نهائي.')) return;
    try {
      const response = await fetch(`/api/users?id=${userId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        fetchAllUsers();
        toast.success('تم حذف المستخدم بنجاح');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء حذف المستخدم');
    }
  };

  const handleEditUser = (userToEdit: User) => {
    setEditingUser(userToEdit);
    setEditName(userToEdit.name);
    setEditGrade(userToEdit.grade || '');
    setEditPhone(userToEdit.phone);
  };

  const handleSaveEdit = async () => {
    if (!editingUser) return;
    try {
      const response = await fetch(`/api/users?id=${editingUser.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editName,
          grade: editGrade || null,
          phone: editPhone,
        }),
      });
      if (response.ok) {
        setEditingUser(null);
        fetchAllUsers();
        toast.success('تم تحديث بيانات المستخدم بنجاح');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء تحديث المستخدم');
    }
  };

  const handleChangeUserPassword = async () => {
    if (!changingPasswordUser) return;
    if (newPassword !== confirmNewPassword) {
      toast.error('كلمات المرور غير متطابقة');
      return;
    }
    setChangingPassword(true);
    try {
      const response = await fetch('/api/users/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: changingPasswordUser.id,
          newPassword,
          ownerId: user?.id,
        }),
      });
      if (response.ok) {
        toast.success('تم تغيير كلمة المرور بنجاح');
        setChangingPasswordUser(null);
        setNewPassword('');
        setConfirmNewPassword('');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء تغيير كلمة المرور');
    } finally {
      setChangingPassword(false);
    }
  };

  const getGradeLabel = (grade: string | null) => {
    if (!grade) return '-';
    const gradeObj = GRADES.find(g => g.value === grade);
    return gradeObj ? gradeObj.label : grade;
  };

  return (
    <div className="min-h-screen bg-[#1e1e1e] text-white">
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#252526]/95 backdrop-blur-xl border-b border-[#3e3e42] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#007acc] flex items-center justify-center shadow-lg shadow-[#007acc]/20 border border-[#007acc]/30">
              <Key className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-white truncate">{user?.name}</h1>
                <span className="px-1.5 py-0.5 rounded bg-[#3e3e42] text-[10px] font-mono text-gray-400 border border-[#3e3e42]">ID: {user?.id}</span>
              </div>
              <p className="text-xs text-gray-400">مالك المنصة</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={logout} className="rounded-xl hover:bg-[#3e3e42] text-gray-400 hover:text-white">
            <LogOut className="w-4 h-4 ml-2" />
            تسجيل الخروج
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 sm:p-6 pt-24 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 bg-[#252526] border-[#3e3e42] flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#007acc]/10 flex items-center justify-center">
              <Users className="w-6 h-6 text-[#007acc]" />
            </div>
            <div>
              <p className="text-2xl font-black">{students.length}</p>
              <p className="text-xs text-gray-500">طالب</p>
            </div>
          </Card>
          <Card className="p-4 bg-[#252526] border-[#3e3e42] flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-500/10 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-black">{teachers.length}</p>
              <p className="text-xs text-gray-500">معلم</p>
            </div>
          </Card>
          <Card className="p-4 bg-[#252526] border-[#3e3e42] flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-yellow-500/10 flex items-center justify-center">
              <Key className="w-6 h-6 text-yellow-500" />
            </div>
            <div>
              <p className="text-2xl font-black">{accessCodes.length + centerCodes.length}</p>
              <p className="text-xs text-gray-500">أكواد</p>
            </div>
          </Card>
          <Card className="p-4 bg-[#252526] border-[#3e3e42] flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-purple-500" />
            </div>
            <div>
              <p className="text-2xl font-black">AI</p>
              <p className="text-xs text-gray-500">تحليلات</p>
            </div>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="bg-[#252526] border border-[#3e3e42] p-1 rounded-xl w-full grid grid-cols-5 md:grid-cols-9 overflow-x-auto">
              <TabsTrigger value="analytics" className="text-xs data-[state=active]:bg-[#007acc] rounded-lg">التحليلات</TabsTrigger>
              <TabsTrigger value="codes" className="text-xs data-[state=active]:bg-[#007acc] rounded-lg">الأكواد</TabsTrigger>
              <TabsTrigger value="students" className="text-xs data-[state=active]:bg-[#007acc] rounded-lg">الطلاب</TabsTrigger>
              <TabsTrigger value="teachers" className="text-xs data-[state=active]:bg-[#007acc] rounded-lg">المعلمين</TabsTrigger>
              <TabsTrigger value="wallet" className="text-xs data-[state=active]:bg-[#007acc] rounded-lg">طلبات الشحن</TabsTrigger>
              <TabsTrigger value="payments" className="text-xs data-[state=active]:bg-[#007acc] rounded-lg">المدفوعات</TabsTrigger>
              <TabsTrigger value="subscriptions" className="text-xs data-[state=active]:bg-[#007acc] rounded-lg">الاشتراكات</TabsTrigger>
              <TabsTrigger value="suspensions" className="text-xs data-[state=active]:bg-[#007acc] rounded-lg">الحسابات</TabsTrigger>
              <TabsTrigger value="advanced" className="text-xs data-[state=active]:bg-[#007acc] rounded-lg">متقدم</TabsTrigger>
            </TabsList>

            <TabsContent value="analytics"><OwnerAnalyticsDashboard /></TabsContent>
            <TabsContent value="advanced"><OwnerAnalyticsDashboard /></TabsContent>
            <TabsContent value="suspensions"><OwnerAccountSuspensions /></TabsContent>
            <TabsContent value="payments"><OwnerPaymentRequests /></TabsContent>
            <TabsContent value="wallet"><OwnerWalletRequests /></TabsContent>
            <TabsContent value="subscriptions"><OwnerSubscriptionsManager /></TabsContent>


          <TabsContent value="codes">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6 bg-[#252526] border-[#3e3e42]">
                <h2 className="text-xl font-bold mb-4">إنشاء كود جديد</h2>
                <form onSubmit={handleCreateCode} className="space-y-4">
                  <div className="space-y-2">
                    <Label>نوع الكود</Label>
                    <Select value={codePurpose} onValueChange={(v) => setCodePurpose(v as any)}>
                      <SelectTrigger className="bg-[#1e1e1e] border-[#3e3e42]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#252526] border-[#3e3e42]">
                        <SelectItem value="teacher">معلم</SelectItem>
                        <SelectItem value="center">سنتر</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>{codePurpose === 'teacher' ? 'اسم المعلم' : 'اسم السنتر'}</Label>
                    <Input
                      value={entityName}
                      onChange={(e) => setEntityName(e.target.value)}
                      placeholder="أدخل الاسم"
                      className="bg-[#1e1e1e] border-[#3e3e42]"
                    />
                  </div>
                  <Button type="submit" className="w-full bg-[#007acc] hover:bg-[#007acc]/90" disabled={loading}>
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'إنشاء الكود'}
                  </Button>
                </form>
              </Card>

              <Card className="p-6 bg-[#252526] border-[#3e3e42]">
                <h2 className="text-xl font-bold mb-4">الأكواد الحالية</h2>
                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                  {[...accessCodes, ...centerCodes].map((item: any) => (
                    <div key={item.id} className="p-3 bg-[#1e1e1e] border border-[#3e3e42] rounded-xl flex items-center justify-between">
                      <div>
                        <code className="text-[#007acc] font-mono font-bold">{item.code}</code>
                        <p className="text-xs text-gray-500 mt-1">{item.teacherName || item.centerName}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="ghost" onClick={() => handleCopy(item.code, item.id)} className="hover:bg-[#3e3e42]">
                          {copiedId === item.id ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => item.teacherName ? handleDeleteCode(item.id) : handleDeleteCenterCode(item.id)} className="text-red-500 hover:bg-red-500/10">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="students">
            <Card className="p-6 bg-[#252526] border-[#3e3e42]">
              <h2 className="text-xl font-bold mb-4">إدارة الطلاب</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto pr-2">
                {students.map(s => (
                  <div key={s.id} className="p-4 bg-[#1e1e1e] border border-[#3e3e42] rounded-xl flex items-center justify-between">
                    <div>
                      <p className="font-bold">{s.name} <span className="text-[10px] text-gray-500">(ID: {s.id})</span></p>
                      <p className="text-xs text-gray-500">{s.phone}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => handleEditUser(s)} className="border-[#3e3e42] hover:bg-[#3e3e42]">
                        <Edit className="w-3 h-3" />
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDeleteUser(s.id)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="teachers">
            <Card className="p-6 bg-[#252526] border-[#3e3e42]">
              <h2 className="text-xl font-bold mb-4">إدارة المعلمين</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[600px] overflow-y-auto pr-2">
                {teachers.map(t => (
                  <div key={t.id} className="p-4 bg-[#1e1e1e] border border-[#3e3e42] rounded-xl flex items-center justify-between">
                    <div>
                      <p className="font-bold">{t.name} <span className="text-[10px] text-gray-500">(ID: {t.id})</span></p>
                      <p className="text-xs text-gray-500">{t.phone}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => handleEditUser(t)} className="border-[#3e3e42] hover:bg-[#3e3e42]">
                        <Edit className="w-3 h-3" />
                      </Button>
                      <Button size="sm" variant="destructive" onClick={() => handleDeleteUser(t.id)}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
        <DialogContent className="bg-[#252526] border-[#3e3e42] text-white">
          <DialogHeader><DialogTitle>تعديل المستخدم</DialogTitle></DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>الاسم</Label>
              <Input value={editName} onChange={(e) => setEditName(e.target.value)} className="bg-[#1e1e1e] border-[#3e3e42]" />
            </div>
            <div className="space-y-2">
              <Label>رقم الهاتف</Label>
              <Input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} className="bg-[#1e1e1e] border-[#3e3e42]" />
            </div>
            <Button onClick={handleSaveEdit} className="w-full bg-[#007acc] hover:bg-[#007acc]/90">حفظ التغييرات</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
