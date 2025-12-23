"use client";

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Copy, Check, UserPlus, Key } from 'lucide-react';
import { toast } from 'sonner';

interface Folder {
  id: number;
  name: string;
  grade: string;
}

interface StudentJoinCodeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  teacherId: number;
  folders: Folder[];
}

export function StudentJoinCodeDialog({ isOpen, onClose, teacherId, folders }: StudentJoinCodeDialogProps) {
  const [selectedFolderId, setSelectedFolderId] = useState<string>('');
  const [studentPhone, setStudentPhone] = useState('');
  const [studentName, setStudentName] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!selectedFolderId) {
      toast.error('يرجى اختيار مادة دراسية');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/invitation-codes/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teacherId,
          folderId: parseInt(selectedFolderId),
          studentPhone,
          studentName
        })
      });

      if (!response.ok) throw new Error('فشل إنشاء الكود');

      const data = await response.json();
      setGeneratedCode(data.code);
      toast.success('تم إنشاء كود الانضمام بنجاح');
    } catch (error) {
      toast.error('حدث خطأ أثناء إنشاء الكود');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (generatedCode) {
      navigator.clipboard.writeText(generatedCode);
      setCopied(true);
      toast.success('تم نسخ الكود');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const reset = () => {
    setGeneratedCode(null);
    setStudentName('');
    setStudentPhone('');
    setSelectedFolderId('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) {
        onClose();
        reset();
      }
    }}>
      <DialogContent className="sm:max-w-md bg-[#252526] border-[#3e3e42] text-white rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-black flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-[#007acc]" />
            إنشاء كود انضمام مباشر
          </DialogTitle>
          <DialogDescription className="text-gray-400 font-bold">
            يمكنك إنشاء كود انضمام للطالب ليتمكن من الدخول للمادة مباشرة بدون دفع (للاشتراكات اليدوية).
          </DialogDescription>
        </DialogHeader>

        {!generatedCode ? (
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-gray-300 font-bold">المادة الدراسية</Label>
              <Select value={selectedFolderId} onValueChange={setSelectedFolderId}>
                <SelectTrigger className="bg-[#1e1e1e] border-[#3e3e42] text-white rounded-xl h-11">
                  <SelectValue placeholder="اختر المادة" />
                </SelectTrigger>
                <SelectContent className="bg-[#252526] border-[#3e3e42]">
                  {folders.map(folder => (
                    <SelectItem key={folder.id} value={folder.id.toString()}>{folder.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300 font-bold">اسم الطالب (اختياري)</Label>
              <Input
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="اسم الطالب للتذكير"
                className="bg-[#1e1e1e] border-[#3e3e42] text-white rounded-xl h-11"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-gray-300 font-bold">رقم هاتف الطالب (اختياري)</Label>
              <Input
                value={studentPhone}
                onChange={(e) => setStudentPhone(e.target.value)}
                placeholder="رقم الهاتف"
                className="bg-[#1e1e1e] border-[#3e3e42] text-white rounded-xl h-11"
              />
            </div>

            <Button
              onClick={handleGenerate}
              className="w-full bg-[#007acc] hover:bg-[#007acc]/90 text-white font-black h-12 rounded-xl mt-4"
              disabled={loading}
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'إنشاء كود الانضمام'}
            </Button>
          </div>
        ) : (
          <div className="space-y-6 py-6 text-center animate-scale-in">
            <div className="p-8 bg-[#1e1e1e] rounded-3xl border-2 border-dashed border-[#007acc]/30">
              <Key className="w-12 h-12 text-[#007acc] mx-auto mb-4 animate-bounce" />
              <div className="text-4xl font-mono font-black text-white tracking-widest uppercase">
                {generatedCode}
              </div>
            </div>
            
            <p className="text-gray-400 text-sm font-bold">
              أعطِ هذا الكود للطالب ليتمكن من تفعيله في لوحة التحكم الخاصة به.
            </p>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={reset}
                className="flex-1 border-[#3e3e42] bg-transparent text-white hover:bg-[#3e3e42] rounded-xl h-12"
              >
                إنشاء كود آخر
              </Button>
              <Button
                onClick={copyToClipboard}
                className="flex-1 bg-[#007acc] hover:bg-[#007acc]/90 text-white font-black rounded-xl h-12 gap-2"
              >
                {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                {copied ? 'تم النسخ' : 'نسخ الكود'}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
