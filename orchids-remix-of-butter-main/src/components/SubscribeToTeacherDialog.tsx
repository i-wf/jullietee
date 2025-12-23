"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PaymentGatewaySelector } from './PaymentGatewaySelector';
import { User, Key, Globe, AlertCircle, Check, Loader2, BookOpen, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '@/contexts/AuthContext';

interface SubscribeToTeacherDialogProps {
  isOpen: boolean;
  onClose: () => void;
  studentId: number;
  studentName: string;
  studentPhone: string;
  studentGrade: string;
  onSuccess?: () => void;
}

interface TeacherFolder {
  id: number;
  name: string;
  grade: string;
  teacherId: number;
  teacherName: string;
  subscriptionPrice: number;
  coverImage?: string;
}

export function SubscribeToTeacherDialog({ 
  isOpen, 
  onClose, 
  studentId,
  studentName,
  studentPhone,
  studentGrade,
  onSuccess 
}: SubscribeToTeacherDialogProps) {
  const { user, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<'code' | 'online'>('code');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [verifiedFolder, setVerifiedFolder] = useState<TeacherFolder | null>(null);
  const [availableFolders, setAvailableFolders] = useState<TeacherFolder[]>([]);
  const [loadingFolders, setLoadingFolders] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<TeacherFolder | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const handleVerifyCode = async () => {
    if (!code.trim()) {
      toast.error('الرجاء إدخال الكود');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/invitation-codes/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim(), studentId })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'كود غير صالح');
      }

      setVerifiedFolder(data.folder);
      toast.success('تم التحقق من الكود بنجاح!');
    } catch (error: any) {
      toast.error(error.message || 'فشل التحقق من الكود');
    } finally {
      setLoading(false);
    }
  };

  const handleUseCode = async () => {
    if (!verifiedFolder) return;

    setLoading(true);
    try {
      const response = await fetch('/api/invitation-codes/use', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: code.trim(),
          studentId,
          studentName,
          studentPhone
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'فشل استخدام الكود');
      }

      toast.success('تم الاشتراك بنجاح! ✓');
      onSuccess?.();
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'فشل الاشتراك');
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableFolders = async () => {
    setLoadingFolders(true);
    try {
      const response = await fetch(`/api/lesson-folders?grade=${studentGrade}&limit=100`);
      if (response.ok) {
        const folders = await response.json();
        const foldersWithTeachers = await Promise.all(
          folders.map(async (folder: any) => {
            const teacherRes = await fetch(`/api/users?id=${folder.teacherId}`);
            const teacher = teacherRes.ok ? await teacherRes.json() : { name: 'غير معروف' };
            return {
              ...folder,
              teacherName: teacher.name
            };
          })
        );
        setAvailableFolders(foldersWithTeachers);
      }
    } catch (error) {
      console.error('Error fetching folders:', error);
    } finally {
      setLoadingFolders(false);
    }
  };

  const handleSelectOnlineFolder = (folder: TeacherFolder) => {
    setSelectedFolder(folder);
  };

  const handleSubscribeOnline = async () => {
    if (!selectedFolder) return;

    setLoading(true);
    try {
      const response = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          folderId: selectedFolder.id,
          subscriptionType: 'premium',
          paymentMethod: 'online',
          monthlyPrice: selectedFolder.subscriptionPrice || 150
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'فشل الاشتراك');
      }

      toast.success('تم تسجيل طلب الاشتراك! انتظر موافقة المعلم.');
      onSuccess?.();
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'فشل الاشتراك');
    } finally {
      setLoading(false);
    }
  };

  const filteredFolders = availableFolders.filter(f => 
    f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.teacherName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            الاشتراك مع معلم
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={(v) => {
          setActiveTab(v as 'code' | 'online');
          if (v === 'online' && availableFolders.length === 0) {
            fetchAvailableFolders();
          }
        }}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="code" className="flex items-center gap-2">
              <Key className="w-4 h-4" />
              كود من المعلم
            </TabsTrigger>
            <TabsTrigger value="online" className="flex items-center gap-2">
              <Globe className="w-4 h-4" />
              اشتراك أونلاين
            </TabsTrigger>
          </TabsList>

          <TabsContent value="code" className="space-y-4 mt-4">
            <div className="p-4 bg-blue-500/10 rounded-xl border border-blue-500/20">
              <p className="text-sm text-blue-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                أدخل كود الاشتراك الذي حصلت عليه من معلمك
              </p>
            </div>

            {!verifiedFolder ? (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="code">كود الاشتراك</Label>
                  <Input
                    id="code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="أدخل الكود هنا..."
                    className="text-center text-lg tracking-widest font-mono"
                    disabled={loading}
                  />
                </div>

                <Button
                  onClick={handleVerifyCode}
                  disabled={loading || !code.trim()}
                  className="w-full"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                      جاري التحقق...
                    </>
                  ) : (
                    <>
                      <Key className="w-4 h-4 ml-2" />
                      تحقق من الكود
                    </>
                  )}
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <Card className="p-4 bg-green-500/10 border-green-500/30">
                  <div className="flex items-center gap-2 mb-3">
                    <Check className="w-5 h-5 text-green-500" />
                    <span className="font-medium text-green-500">كود صالح!</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">المادة:</span>
                      <span className="font-medium">{verifiedFolder.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">المعلم:</span>
                      <span className="font-medium">{verifiedFolder.teacherName}</span>
                    </div>
                  </div>
                </Card>

                <div className="flex gap-2">
                  <Button
                    onClick={handleUseCode}
                    disabled={loading}
                    className="flex-1 bg-green-500 hover:bg-green-600"
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Check className="w-4 h-4 ml-2" />
                        تأكيد الاشتراك
                      </>
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setVerifiedFolder(null);
                      setCode('');
                    }}
                    disabled={loading}
                  >
                    إلغاء
                  </Button>
                </div>
              </div>
            )}
          </TabsContent>

            <TabsContent value="online" className="space-y-4 mt-4">
              <div className="p-4 bg-[#007acc]/10 rounded-xl border border-[#007acc]/20">
                <p className="text-sm text-[#007acc] flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  اختر مادة من المواد المتاحة لصفك الدراسي للبدء
                </p>
              </div>

              {!selectedFolder ? (
                <div className="space-y-4">
                  <div>
                    <Input
                      placeholder="ابحث عن مادة أو معلم..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="bg-[#1e1e1e] border-[#3e3e42] text-white rounded-xl h-11"
                    />
                  </div>

                  {loadingFolders ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-[#007acc]" />
                    </div>
                  ) : filteredFolders.length === 0 ? (
                    <p className="text-center text-[#cccccc]/50 py-8">
                      لا توجد مواد متاحة لصفك الدراسي حالياً
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto pr-1">
                      {filteredFolders.map((folder) => (
                        <Card
                          key={folder.id}
                          className="p-4 cursor-pointer transition-all bg-[#1e1e1e] border-[#3e3e42] hover:border-[#007acc]/50 hover:bg-[#252526] group"
                          onClick={() => setSelectedFolder(folder)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-xl bg-[#252526] border border-[#3e3e42] flex items-center justify-center group-hover:scale-110 transition-transform">
                                <BookOpen className="w-5 h-5 text-[#007acc]" />
                              </div>
                              <div>
                                <p className="font-black text-sm text-white">{folder.name}</p>
                                <p className="text-[10px] text-gray-500">{folder.teacherName}</p>
                              </div>
                            </div>
                            <div className="text-left">
                              <p className="font-black text-[#007acc]">
                                {folder.subscriptionPrice || 150} ج.م
                              </p>
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6 animate-in fade-in zoom-in-95 duration-300">
                  <div className="p-4 bg-[#1e1e1e] rounded-2xl border border-[#3e3e42] flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-[#252526] border border-[#3e3e42] flex items-center justify-center">
                        <BookOpen className="w-6 h-6 text-[#007acc]" />
                      </div>
                      <div>
                        <p className="font-black text-white">{selectedFolder.name}</p>
                        <p className="text-xs text-gray-500">{selectedFolder.teacherName}</p>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setSelectedFolder(null)}
                      className="text-[#007acc] hover:bg-[#007acc]/10 h-8"
                    >
                      تغيير
                    </Button>
                  </div>

                  <PaymentGatewaySelector
                    studentId={studentId}
                    folderId={selectedFolder.id}
                    amount={selectedFolder.subscriptionPrice || 150}
                    folderName={selectedFolder.name}
                    onSuccess={() => {
                      toast.success('تم تسجيل طلب الاشتراك بنجاح!');
                      onSuccess?.();
                      onClose();
                    }}
                  />
                </div>
              )}
            </TabsContent>

        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
