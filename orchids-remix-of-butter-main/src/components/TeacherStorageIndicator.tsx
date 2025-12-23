"use client";

import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { HardDrive, AlertTriangle } from 'lucide-react';

interface StorageData {
  storageUsedGB: number;
  storageLimit: number | null;
  subscriptionTier: string;
  totalFiles: number;
  canUpload: boolean;
}

export function TeacherStorageIndicator({ teacherId }: { teacherId: number }) {
  const [storage, setStorage] = useState<StorageData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStorage();
  }, [teacherId]);

  const fetchStorage = async () => {
    try {
      const res = await fetch(`/api/teacher-uploads/storage?teacherId=${teacherId}`);
      const data = await res.json();
      setStorage(data);
    } catch (error) {
      console.error('Error fetching storage:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return null;
  if (!storage) return null;

  const isPremium = storage.subscriptionTier === 'premium';
  const percentage = isPremium ? 0 : Math.min((storage.storageUsedGB / 10) * 100, 100);
  const isNearLimit = !isPremium && percentage > 80;

  return (
    <Card className="p-4 sm:p-5 bg-[#252526] border-[#3e3e42] shadow-xl">
      <div className="flex items-center justify-between mb-3 sm:mb-4">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="p-1.5 sm:p-2 rounded-lg bg-[#007acc]/10 text-[#007acc]">
            <HardDrive className="w-4 h-4 sm:w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-xs sm:text-sm text-white">مساحة التخزين</h3>
            <p className="text-[9px] sm:text-[10px] text-gray-400">إدارة مساحة الملفات</p>
          </div>
        </div>
        {isPremium ? (
          <span className="px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full bg-green-500/10 text-green-500 text-[9px] sm:text-[10px] font-black uppercase tracking-wider">غير محدود</span>
        ) : (
          <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider ${isNearLimit ? 'bg-red-500/10 text-red-500' : 'bg-[#007acc]/10 text-[#007acc]'}`}>
            {percentage.toFixed(0)}%
          </span>
        )}
      </div>

      {isPremium ? (
        <div className="space-y-3 sm:space-y-4">
          <div className="flex items-end justify-between">
            <p className="text-xl sm:text-2xl font-black text-white">∞ <span className="text-[10px] sm:text-xs font-normal text-gray-400">جيجابايت</span></p>
            <p className="text-[10px] sm:text-xs text-gray-400">{storage.storageUsedGB.toFixed(2)} جيجابايت</p>
          </div>
          <div className="h-1.5 sm:h-2 w-full bg-[#1e1e1e] rounded-full overflow-hidden">
            <div className="h-full bg-green-500 w-full opacity-20" />
          </div>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          <div className="flex items-end justify-between">
            <p className="text-xl sm:text-2xl font-black text-white">{storage.storageUsedGB.toFixed(1)} <span className="text-[10px] sm:text-xs font-normal text-gray-400">/ 10 GB</span></p>
            <p className="text-[10px] sm:text-xs text-gray-400">{storage.totalFiles} ملف</p>
          </div>
          <div className="h-1.5 sm:h-2 w-full bg-[#1e1e1e] rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${isNearLimit ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-[#007acc] shadow-[0_0_8px_rgba(0,122,204,0.5)]'}`}
              style={{ width: `${percentage}%` }}
            />
          </div>
          {isNearLimit && (
            <p className="text-[9px] sm:text-[10px] text-red-400 font-bold animate-pulse">
              ⚠️ شارف على الانتهاء! قم بالترقية
            </p>
          )}
        </div>
      )}
    </Card>
  );
}
