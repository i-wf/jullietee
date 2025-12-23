"use client";

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, UserPlus, Copy, Check, Hash } from 'lucide-react';
import { toast } from 'sonner';

interface StudentJoinCodeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  teacherId: number;
  folders: any[];
}

export function StudentJoinCodeDialog({
  isOpen,
  onClose,
  teacherId,
  folders
}: StudentJoinCodeDialogProps) {
  const [folderId, setFolderId] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [studentName, setStudentName] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderId) {
      toast.error('يرجى اختيار المادة');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/invitation-codes/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacherId,
          folderId: parseInt(folderId),
          studentPhone,
          studentName
        })
      });

      if (!response.ok) {
        throw new Error('فشل إنشاء الكود');
      }

      const data = await response.json();
      setGeneratedCode(data.code);
      toast.success('تم إنشاء كود الانضمام بنجاح ✓');
    } catch (error) {
      toast.error('فشل إنشاء الكود. حاول مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopied(true);
    toast.success('تم نسخ الكود');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-[#252526] border-[#3e3e42] text-white" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-[#007acc]" />
            إنشاء كود انضمام للطالب
          </DialogTitle>
          <DialogDescription className="text-right text-gray-400">
            أنشئ كوداً خاصاً ليتمكن الطالب من الانضمام للمادة بدون دفع (للاشتراكات الأوفلاين)
          </DialogDescription>
        </DialogHeader>

        {!generatedCode ? (
          <form onSubmit={handleGenerate} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="folder" className="text-gray-300 font-bold">المادة الدراسية</Label>
              <Select value={folderId} onValueChange={setFolderId}>
                <SelectTrigger className="bg-[#1e1e1e] border-[#3e3e42] text-white">
                  <SelectValue placeholder="اختر المادة" />
                </SelectTrigger>
                <SelectContent className="bg-[#252526] border-[#3e3e42]">
                  {folders.map(f => (
                    <SelectItem key={f.id} value={f.id.toString()}>{f.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="studentName" className="text-gray-300 font-bold">اسم الطالب (اختياري)</Label>
              <Input
                id="studentName"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="اسم الطالب للتذكير"
                className="bg-[#1e1e1e] border-[#3e3e42] text-white"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="studentPhone" className="text-gray-300 font-bold">رقم هاتف الطالب (اختياري)</Label>
              <Input
                id="studentPhone"
                value={studentPhone}
                onChange={(e) => setStudentPhone(e.target.value)}
                placeholder="رقم هاتف الطالب"
                className="bg-[#1e1e1e] border-[#3e3e42] text-white"
                dir="ltr"
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-[#007acc] hover:bg-[#007acc]/90 font-bold h-12"
              disabled={loading || !folderId}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'إنشاء كود الانضمام'}
            </Button>
          </form>
        ) : (
          <div className="py-8 flex flex-col items-center gap-6">
            <div className="w-full bg-[#1e1e1e] p-6 rounded-2xl border-2 border-dashed border-[#007acc] text-center">
              <span className="text-xs text-gray-500 font-bold uppercase tracking-widest block mb-2">كود الانضمام</span>
              <span className="text-4xl font-black text-[#007acc] tracking-[0.5em] mr-[0.5em]">
                {generatedCode}
              </span>
            </div>
            
            <div className="flex gap-3 w-full">
              <Button
                onClick={copyToClipboard}
                className="flex-1 bg-[#007acc] hover:bg-[#007acc]/90 gap-2 h-12 font-bold"
              >
                {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                {copied ? 'تم النسخ' : 'نسخ الكود'}
              </Button>
              <Button
                variant="outline"
                onClick={() => setGeneratedCode('')}
                className="flex-1 border-[#3e3e42] text-white hover:bg-[#3e3e42] h-12 font-bold"
              >
                إنشاء كود آخر
              </Button>
            </div>
            
            <p className="text-xs text-center text-gray-500 leading-relaxed">
              أرسل هذا الكود للطالب. يمكنه استخدامه في لوحة التحكم الخاصة به بالضغط على "اشترك مع معلم" ثم "استخدام كود انضمام".
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
