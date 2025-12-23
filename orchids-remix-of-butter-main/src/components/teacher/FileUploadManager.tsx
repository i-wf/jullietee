"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowRight, Loader2, Upload, File, Video, FileText, Copy, Trash2, Check, X } from 'lucide-react';
import { toast } from 'sonner';

interface FileUpload {
  id: number;
  fileName: string;
  fileType: string;
  fileSize: number;
  fileUrl: string;
  createdAt: string;
}

interface FileUploadManagerProps {
  onBack: () => void;
  teacherId: number;
}

export function FileUploadManager({ onBack, teacherId }: FileUploadManagerProps) {
  const [uploads, setUploads] = useState<FileUpload[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedType, setSelectedType] = useState<'video' | 'pdf' | 'homework'>('pdf');
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchUploads();
  }, [teacherId]);

  const fetchUploads = async () => {
    try {
      const response = await fetch(`/api/teacher-uploads?teacherId=${teacherId}`);
      if (response.ok) {
        const data = await response.json();
        setUploads(data);
      }
    } catch (error) {
      console.error('Error fetching uploads:', error);
      toast.error('فشل تحميل الملفات');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const maxSize = selectedType === 'video' ? 500 * 1024 * 1024 : 50 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error(`حجم الملف كبير جداً. الحد الأقصى: ${selectedType === 'video' ? '500' : '50'} ميجابايت`);
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('teacherId', teacherId.toString());
      formData.append('fileType', selectedType);

      const response = await fetch('/api/teacher-uploads', {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const newUpload = await response.json();
        setUploads([newUpload, ...uploads]);
        toast.success('تم رفع الملف بنجاح');
        if (fileInputRef.current) fileInputRef.current.value = '';
      } else {
        const error = await response.json();
        toast.error(error.error || 'فشل رفع الملف');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('حدث خطأ أثناء رفع الملف');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا الملف؟')) return;

    try {
      const response = await fetch(`/api/teacher-uploads?id=${id}&teacherId=${teacherId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setUploads(uploads.filter(u => u.id !== id));
        toast.success('تم حذف الملف');
      } else {
        toast.error('فشل حذف الملف');
      }
    } catch (error) {
      toast.error('حدث خطأ أثناء حذف الملف');
    }
  };

  const copyToClipboard = async (url: string, id: number) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      toast.success('تم نسخ الرابط');
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      toast.error('فشل نسخ الرابط');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const getFileIcon = (fileType: string) => {
    if (fileType === 'video') return <Video className="w-5 h-5 text-red-500" />;
    if (fileType === 'pdf') return <FileText className="w-5 h-5 text-blue-500" />;
    if (fileType === 'homework') return <File className="w-5 h-5 text-green-500" />;
    return <File className="w-5 h-5 text-gray-500" />;
  };

  const filterUploads = (type?: string) => {
    if (!type) return uploads;
    return uploads.filter(u => u.fileType === type);
  };

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="bg-card border-b border-border px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <Button variant="ghost" onClick={onBack} className="mb-4">
            <ArrowRight className="w-4 h-4 ml-2" />
            رجوع
          </Button>
          <h1 className="text-xl sm:text-2xl font-bold text-foreground">إدارة الملفات المرفوعة</h1>
          <p className="text-sm text-muted-foreground mt-1">ارفع ملفات PDF وفيديوهات واحصل على روابط لاستخدامها في الدروس</p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Upload className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">رفع ملف جديد</h2>
              <p className="text-sm text-muted-foreground">اختر نوع الملف ثم ارفعه</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <Label className="mb-2 block">نوع الملف</Label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => setSelectedType('pdf')}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    selectedType === 'pdf'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10'
                      : 'border-border hover:border-blue-300'
                  }`}
                >
                  <FileText className="w-6 h-6 mx-auto mb-2 text-blue-500" />
                  <span className="text-sm font-medium">PDF مذاكرة</span>
                </button>
                <button
                  onClick={() => setSelectedType('homework')}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    selectedType === 'homework'
                      ? 'border-green-500 bg-green-50 dark:bg-green-500/10'
                      : 'border-border hover:border-green-300'
                  }`}
                >
                  <File className="w-6 h-6 mx-auto mb-2 text-green-500" />
                  <span className="text-sm font-medium">PDF واجب</span>
                </button>
                <button
                  onClick={() => setSelectedType('video')}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    selectedType === 'video'
                      ? 'border-red-500 bg-red-50 dark:bg-red-500/10'
                      : 'border-border hover:border-red-300'
                  }`}
                >
                  <Video className="w-6 h-6 mx-auto mb-2 text-red-500" />
                  <span className="text-sm font-medium">فيديو (MP4)</span>
                </button>
              </div>
            </div>

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept={selectedType === 'video' ? 'video/*' : 'application/pdf'}
                onChange={handleFileUpload}
                disabled={uploading}
                className="hidden"
                id="file-upload"
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="w-full"
                size="lg"
              >
                {uploading ? (
                  <>
                    <Loader2 className="w-5 h-5 ml-2 animate-spin" />
                    جارٍ الرفع...
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5 ml-2" />
                    اختر ملف للرفع
                  </>
                )}
              </Button>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                الحد الأقصى: {selectedType === 'video' ? '500' : '50'} ميجابايت
              </p>
            </div>
          </div>
        </Card>

        <div className="space-y-4">
          <h2 className="text-lg font-bold text-foreground">الملفات المرفوعة ({uploads.length})</h2>
          
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : uploads.length === 0 ? (
            <Card className="p-12 text-center">
              <Upload className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-semibold text-foreground mb-2">لا توجد ملفات</h3>
              <p className="text-muted-foreground">ابدأ برفع ملفات لتظهر هنا</p>
            </Card>
          ) : (
            <div className="space-y-3">
              {uploads.map((upload) => (
                <Card key={upload.id} className="p-4 hover:shadow-lg transition-shadow">
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0">
                      {getFileIcon(upload.fileType)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground truncate">{upload.fileName}</h3>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                        <span>{formatFileSize(upload.fileSize)}</span>
                        <span>•</span>
                        <span>{new Date(upload.createdAt).toLocaleDateString('ar-EG')}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => copyToClipboard(upload.fileUrl, upload.id)}
                      >
                        {copiedId === upload.id ? (
                          <Check className="w-4 h-4 text-green-500" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleDelete(upload.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-3 p-2 bg-muted rounded text-xs font-mono break-all">
                    {upload.fileUrl}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
