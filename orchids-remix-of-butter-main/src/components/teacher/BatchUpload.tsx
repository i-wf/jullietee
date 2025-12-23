"use client";

import React, { useState } from 'react';
import { ArrowLeft, Upload, File } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from 'sonner';

interface Props {
  teacherId: number;
  folders: Array<{ id: number; name: string }>;
  onBack: () => void;
  onSuccess: () => void;
}

export function BatchUpload({ teacherId, folders, onBack, onSuccess }: Props) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedFiles(Array.from(e.target.files));
    }
  };

  const handleUpload = async () => {
    if (selectedFiles.length === 0) {
      toast.error('الرجاء اختيار ملفات للرفع');
      return;
    }

    setUploading(true);
    toast.info('جاري رفع الملفات...');

    try {
      for (const file of selectedFiles) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('teacherId', teacherId.toString());

        await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
      }

      toast.success('تم رفع جميع الملفات بنجاح');
      setSelectedFiles([]);
      onSuccess();
    } catch (error) {
      toast.error('حدث خطأ أثناء رفع الملفات');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="icon" onClick={onBack} className="rounded-full">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">رفع متعدد</h1>
        </div>

        <Card className="p-6">
          <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 text-center">
            <Upload className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-lg font-semibold text-gray-900 dark:text-white mb-2">اسحب الملفات هنا أو اضغط للاختيار</p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">يمكنك رفع عدة ملفات في نفس الوقت</p>
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              className="hidden"
              id="batch-upload"
              accept="video/*,application/pdf"
            />
            <label htmlFor="batch-upload">
              <Button as="span" className="cursor-pointer">
                اختر الملفات
              </Button>
            </label>
          </div>

          {selectedFiles.length > 0 && (
            <div className="mt-6 space-y-2">
              <h3 className="font-semibold text-gray-900 dark:text-white">الملفات المحددة ({selectedFiles.length}):</h3>
              {selectedFiles.map((file, index) => (
                <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <File className="w-5 h-5 text-primary" />
                  <span className="text-sm text-gray-900 dark:text-white">{file.name}</span>
                  <span className="text-xs text-gray-500 mr-auto">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                </div>
              ))}
              
              <Button
                onClick={handleUpload}
                disabled={uploading}
                className="w-full mt-4 bg-gradient-to-r from-primary to-primary/80"
              >
                {uploading ? 'جاري الرفع...' : 'رفع جميع الملفات'}
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
