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
import { Loader2, UserPlus, Hash, Folder } from 'lucide-react';
import { toast } from 'sonner';

interface ManualSubscriptionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  folders: any[];
}

export function ManualSubscriptionDialog({
  isOpen,
  onClose,
  folders
}: ManualSubscriptionDialogProps) {
  const [studentId, setStudentId] = useState('');
  const [folderId, setFolderId] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId || !folderId) {
      toast.error('يرجى ملء جميع الحقول');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: parseInt(studentId),
          folderId: parseInt(folderId),
          subscriptionType: 'owner_granted',
          paymentMethod: 'offline',
          isActive: true
        })
      });

      if (!response.ok) {
        throw new Error('فشل تفعيل الاشتراك');
      }

      toast.success('تم تفعيل الاشتراك للطالب بنجاح ✓');
      onClose();
      setStudentId('');
      setFolderId('');
    } catch (error) {
      toast.error('فشل تفعيل الاشتراك. تأكد من صحة البيانات.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-[#252526] border-[#3e3e42] text-white" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-orange-400" />
            اشتراك يدوي للطالب
          </DialogTitle>
          <DialogDescription className="text-right text-gray-400">
            قم بتفعيل اشتراك لطالب مشترك معك في السنتر أو أوفلاين
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="studentId" className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-gray-500" />
              رقم تعريف الطالب (ID)
            </Label>
            <Input
              id="studentId"
              type="number"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="مثال: 123"
              className="bg-[#1e1e1e] border-[#3e3e42] text-white"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="folderId" className="flex items-center gap-2">
              <Folder className="w-4 h-4 text-gray-500" />
              رقم تعريف المادة (Folder ID)
            </Label>
            <Input
              id="folderId"
              type="number"
              value={folderId}
              onChange={(e) => setFolderId(e.target.value)}
              placeholder="مثال: 45"
              className="bg-[#1e1e1e] border-[#3e3e42] text-white"
              required
            />
          </div>

          <div className="bg-[#1e1e1e] p-3 rounded-xl border border-[#3e3e42] space-y-2">
            <p className="text-xs text-gray-500 font-bold mb-2">المواد المتاحة لك:</p>
            <div className="max-h-32 overflow-y-auto space-y-1">
              {folders.map(f => (
                <div key={f.id} className="flex justify-between items-center text-xs p-1.5 hover:bg-[#3e3e42] rounded transition-colors">
                  <span className="text-white">{f.name}</span>
                  <span className="text-[#007acc] font-mono">ID: {f.id}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              className="flex-1 bg-[#007acc] hover:bg-[#007acc]/90"
              disabled={loading}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'تفعيل الاشتراك'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="flex-1 border-[#3e3e42] text-white hover:bg-[#3e3e42]"
            >
              إلغاء
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
