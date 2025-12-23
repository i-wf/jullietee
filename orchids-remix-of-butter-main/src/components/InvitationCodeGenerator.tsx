"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { 
  Plus, 
  Copy, 
  Trash2, 
  Users, 
  Key, 
  Phone 
} from 'lucide-react';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { toast } from 'sonner';

interface InvitationCode {
  id: number;
  code: string;
  creatorId: number;
  creatorType: 'teacher' | 'secretary';
  studentId: number | null;
  studentPhone: string | null;
  redeemedAt: string | null;
  createdAt: string;
}

interface InvitationCodeGeneratorProps {
  creatorId: number;
  creatorType: 'teacher' | 'secretary';
}

export function InvitationCodeGenerator({ creatorId, creatorType }: InvitationCodeGeneratorProps) {
  const [codes, setCodes] = useState<InvitationCode[]>([]);
  const [folders, setFolders] = useState<any[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState<string>('none');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCodes();
    if (creatorType === 'teacher') {
      fetchFolders();
    }
  }, []);

  const fetchFolders = async () => {
    try {
      const response = await fetch(`/api/lesson-folders?teacherId=${creatorId}`);
      if (response.ok) {
        const data = await response.json();
        setFolders(data);
      }
    } catch (error) {
      console.error('Error fetching folders:', error);
    }
  };

  const fetchCodes = async () => {
    try {
      const response = await fetch(`/api/invitation-codes?creatorId=${creatorId}&creatorType=${creatorType}`);
      if (response.ok) {
        const data = await response.json();
        setCodes(data);
      }
    } catch (error) {
      console.error('Error fetching codes:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateCode = async () => {
    try {
      const response = await fetch('/api/invitation-codes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          creatorId, 
          creatorType,
          folderId: selectedFolderId === 'none' ? null : parseInt(selectedFolderId)
        })
      });

      if (response.ok) {
        const newCode = await response.json();
        setCodes([newCode, ...codes]);
        toast.success('تم إنشاء الكود بنجاح!');
      } else {
        toast.error('فشل إنشاء الكود');
      }
    } catch (error) {
      console.error('Error generating code:', error);
      toast.error('خطأ في إنشاء الكود');
    }
  };

  const deleteCode = async (codeId: number) => {
    try {
      const response = await fetch(`/api/invitation-codes?id=${codeId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setCodes(codes.filter(c => c.id !== codeId));
        toast.success('تم حذف الكود');
      } else {
        toast.error('فشل حذف الكود');
      }
    } catch (error) {
      console.error('Error deleting code:', error);
      toast.error('خطأ في حذف الكود');
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success('تم نسخ الكود!');
  };

  const activeCodes = codes.filter(c => !c.redeemedAt);
  const redeemedCodes = codes.filter(c => c.redeemedAt);

  return (
    <div className="space-y-6">
      <Card className="p-6 bg-[#252526] border-[#3e3e42] text-white">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Key className="w-5 h-5 text-[#007acc]" />
            <h3 className="font-semibold">أكواد دعوة الطلاب</h3>
          </div>
          <Button onClick={generateCode} size="sm" className="bg-[#007acc] hover:bg-[#007acc]/90">
            <Plus className="w-4 h-4 ml-2" />
            إنشاء كود جديد
          </Button>
        </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-400 font-bold">المادة الدراسية (لدخول الطالب تلقائياً)</Label>
                <Select value={selectedFolderId} onValueChange={setSelectedFolderId}>
                  <SelectTrigger className="bg-[#1e1e1e] border-[#3e3e42] text-white h-12 rounded-xl">
                    <SelectValue placeholder="اختر المادة" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#252526] border-[#3e3e42] text-white">
                    <SelectItem value="none">دعوة عامة (بدون مادة)</SelectItem>
                    {folders.map(f => (
                      <SelectItem key={f.id} value={f.id.toString()}>{f.name} - {f.grade}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-[10px] text-[#007acc] font-bold">هذا الكود يسمح للطالب بالدخول مجاناً (للمشتركين أوفلاين)</p>
              </div>
              
              <div className="flex items-end">
                <Button 
                  onClick={generateCode} 
                  className="w-full h-12 bg-[#007acc] hover:bg-[#007acc]/90 text-white font-bold rounded-xl shadow-lg shadow-[#007acc]/20 transition-all hover:scale-[1.02] active:scale-95"
                >
                  <Plus className="w-5 h-5 ml-2" />
                  إنشاء كود اشتراك مجاني
                </Button>
              </div>
            </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="p-4 bg-[#007acc]/10 border-[#007acc]/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-white">{activeCodes.length}</p>
                  <p className="text-sm text-gray-400">أكواد متاحة</p>
                </div>
                <Key className="w-8 h-8 text-[#007acc]/50" />
              </div>
            </Card>

            <Card className="p-4 bg-green-500/10 border-green-500/20">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-white">{redeemedCodes.length}</p>
                  <p className="text-sm text-gray-400">طلاب مسجلون</p>
                </div>
                <Users className="w-8 h-8 text-green-500/50" />
              </div>
            </Card>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        <h4 className="font-semibold text-white">الأكواد المتاحة</h4>
        {activeCodes.length === 0 ? (
          <Card className="p-6 text-center bg-[#252526] border-[#3e3e42]">
            <p className="text-gray-500 text-sm">لا توجد أكواد متاحة</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeCodes.map(code => (
              <Card key={code.id} className="p-4 bg-[#252526] border-[#3e3e42]">
                <div className="flex items-center justify-between mb-2">
                  <code className="text-lg font-mono font-bold text-[#007acc]">{code.code}</code>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => copyCode(code.code)} className="border-[#3e3e42] hover:bg-[#3e3e42]">
                      <Copy className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => deleteCode(code.id)} className="text-red-500 hover:bg-red-500/10">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-gray-500">
                  تم الإنشاء: {new Date(code.createdAt).toLocaleDateString('ar-EG')}
                </p>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h4 className="font-semibold text-white">الطلاب المسجلون</h4>
        {redeemedCodes.length === 0 ? (
          <Card className="p-6 text-center bg-[#252526] border-[#3e3e42]">
            <p className="text-gray-500 text-sm">لا يوجد طلاب مسجلون بعد</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {redeemedCodes.map(code => (
              <Card key={code.id} className="p-4 border-green-500/30 bg-green-500/5">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <code className="text-sm font-mono font-semibold text-white">{code.code}</code>
                      <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-xs rounded-full">مستخدم</span>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm text-gray-400">
                        <Phone className="w-4 h-4" />
                        <span>{code.studentPhone || 'لا يوجد رقم'}</span>
                      </div>
                      <p className="text-xs text-gray-500">
                        تم الاستخدام: {code.redeemedAt ? new Date(code.redeemedAt).toLocaleDateString('ar-EG') : '-'}
                      </p>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
