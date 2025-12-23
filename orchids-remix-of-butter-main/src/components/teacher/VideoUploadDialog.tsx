"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { X, Upload, Loader2, Video } from 'lucide-react';
import { toast } from 'sonner';

interface Folder {
  id: number;
  name: string;
  grade: string;
}

interface VideoUploadDialogProps {
  teacherId: number;
  folders: Folder[];
  onClose: () => void;
  onSuccess: () => void;
}

export function VideoUploadDialog({ teacherId, folders, onClose, onSuccess }: VideoUploadDialogProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [folderId, setFolderId] = useState<string>('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type.startsWith('video/')) {
        setVideoFile(file);
      } else {
        toast.error('يرجى اختيار ملف فيديو');
      }
    }
  };

  const handleUpload = async () => {
    if (!title || !folderId || !videoFile) {
      toast.error('يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', videoFile);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('teacherId', teacherId.toString());
      formData.append('folderId', folderId);

      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100;
          setUploadProgress(percentComplete);
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          toast.success('تم رفع الفيديو بنجاح! ✓');
          onSuccess();
        } else {
          const errorData = JSON.parse(xhr.responseText);
          toast.error(errorData.error || 'فشل رفع الفيديو');
          setUploading(false);
        }
      });

      xhr.addEventListener('error', () => {
        toast.error('حدث خطأ أثناء رفع الفيديو');
        setUploading(false);
      });

      xhr.open('POST', '/api/videos/upload');
      xhr.send(formData);

    } catch (error) {
      console.error('Upload error:', error);
      toast.error('حدث خطأ أثناء رفع الفيديو');
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-lg p-6 animate-scale-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Video className="w-6 h-6 text-primary" />
            رفع فيديو جديد
          </h2>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={uploading}>
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="space-y-4">
          <div>
            <Label htmlFor="title">عنوان الفيديو *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: شرح الدرس الأول"
              disabled={uploading}
            />
          </div>

          <div>
            <Label htmlFor="description">وصف الفيديو</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="وصف مختصر عن محتوى الفيديو"
              rows={3}
              disabled={uploading}
            />
          </div>

          <div>
            <Label htmlFor="folder">المادة *</Label>
            <Select value={folderId} onValueChange={setFolderId} disabled={uploading}>
              <SelectTrigger>
                <SelectValue placeholder="اختر المادة" />
              </SelectTrigger>
              <SelectContent>
                {folders.map((folder) => (
                  <SelectItem key={folder.id} value={folder.id.toString()}>
                    {folder.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="video">ملف الفيديو *</Label>
            <div className="mt-2">
              <label
                htmlFor="video"
                className={`flex items-center justify-center w-full px-4 py-8 border-2 border-dashed rounded-lg cursor-pointer transition-colors ${
                  videoFile
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                } ${uploading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="text-center">
                  {videoFile ? (
                    <>
                      <Video className="w-12 h-12 text-primary mx-auto mb-2" />
                      <p className="text-sm font-medium text-foreground">{videoFile.name}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {(videoFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </>
                  ) : (
                    <>
                      <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">انقر لاختيار فيديو</p>
                      <p className="text-xs text-muted-foreground mt-1">MP4, MOV, AVI</p>
                    </>
                  )}
                </div>
              </label>
              <input
                id="video"
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                className="hidden"
                disabled={uploading}
              />
            </div>
          </div>

          {uploading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">جاري الرفع...</span>
                <span className="text-foreground font-medium">{uploadProgress.toFixed(0)}%</span>
              </div>
              <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
                <div
                  className="bg-primary h-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleUpload}
              disabled={!title || !folderId || !videoFile || uploading}
              className="flex-1"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                  جاري الرفع...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 ml-2" />
                  رفع الفيديو
                </>
              )}
            </Button>
            <Button variant="outline" onClick={onClose} disabled={uploading}>
              إلغاء
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}