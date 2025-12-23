"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Upload, Video, CheckCircle, XCircle, Loader2 } from 'lucide-react';

interface CloudflareVideoUploadProps {
  onUploadComplete: (streamId: string, playbackUrl: string) => void;
  maxDurationSeconds?: number;
}

export default function CloudflareVideoUpload({ 
  onUploadComplete,
  maxDurationSeconds = 3600 
}: CloudflareVideoUploadProps) {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'processing' | 'success' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [streamId, setStreamId] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type.startsWith('video/')) {
        setFile(selectedFile);
        setStatus('idle');
        setError(null);
      } else {
        setError('يرجى اختيار ملف فيديو');
      }
    }
  };

  const uploadToCloudflare = async () => {
    if (!file) return;

    try {
      setUploading(true);
      setStatus('uploading');
      setError(null);
      setProgress(0);

      const uploadResponse = await fetch('/api/cloudflare-stream/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ maxDurationSeconds }),
      });

      if (!uploadResponse.ok) {
        throw new Error('فشل في إنشاء رابط الرفع');
      }

      const { uploadUrl, uid } = await uploadResponse.json();
      setStreamId(uid);

      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const percentComplete = (e.loaded / e.total) * 100;
          setProgress(Math.round(percentComplete));
        }
      });

      xhr.addEventListener('load', async () => {
        if (xhr.status === 200) {
          setStatus('processing');
          await pollVideoStatus(uid);
        } else {
          throw new Error('فشل رفع الفيديو');
        }
      });

      xhr.addEventListener('error', () => {
        throw new Error('حدث خطأ أثناء رفع الفيديو');
      });

      xhr.open('POST', uploadUrl);
      const formData = new FormData();
      formData.append('file', file);
      xhr.send(formData);

    } catch (err: any) {
      setStatus('error');
      setError(err.message || 'حدث خطأ أثناء رفع الفيديو');
      setUploading(false);
    }
  };

  const pollVideoStatus = async (uid: string) => {
    let attempts = 0;
    const maxAttempts = 60;

    const checkStatus = async () => {
      try {
        const response = await fetch(`/api/cloudflare-stream/status?uid=${uid}`);
        
        if (!response.ok) {
          throw new Error('فشل في التحقق من حالة الفيديو');
        }

        const data = await response.json();

        if (data.readyToStream) {
          setStatus('success');
          setUploading(false);
          const playbackUrl = data.playback?.hls || '';
          onUploadComplete(uid, playbackUrl);
          return;
        }

        if (data.status === 'error') {
          throw new Error('فشلت معالجة الفيديو');
        }

        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(checkStatus, 2000);
        } else {
          throw new Error('انتهت مهلة معالجة الفيديو');
        }
      } catch (err: any) {
        setStatus('error');
        setError(err.message);
        setUploading(false);
      }
    };

    checkStatus();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <input
          type="file"
          accept="video/*"
          onChange={handleFileChange}
          disabled={uploading}
          className="hidden"
          id="video-upload"
        />
        <label
          htmlFor="video-upload"
          className="flex-1 cursor-pointer"
        >
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary transition-colors">
            <Video className="w-12 h-12 mx-auto mb-2 text-gray-400" />
            <p className="text-sm text-gray-600">
              {file ? file.name : 'اضغط لاختيار فيديو'}
            </p>
            {file && (
              <p className="text-xs text-gray-500 mt-1">
                الحجم: {(file.size / (1024 * 1024)).toFixed(2)} MB
              </p>
            )}
          </div>
        </label>
      </div>

      {file && status === 'idle' && (
        <Button
          onClick={uploadToCloudflare}
          disabled={uploading}
          className="w-full"
        >
          <Upload className="w-4 h-4 ml-2" />
          رفع الفيديو إلى Cloudflare Stream
        </Button>
      )}

      {status === 'uploading' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>جارٍ رفع الفيديو...</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} className="w-full" />
        </div>
      )}

      {status === 'processing' && (
        <div className="flex items-center gap-2 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
          <span className="text-sm text-blue-900">
            جارٍ معالجة الفيديو... قد يستغرق هذا بضع دقائق
          </span>
        </div>
      )}

      {status === 'success' && (
        <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-lg">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <span className="text-sm text-green-900">
            تم رفع الفيديو بنجاح! Stream ID: {streamId}
          </span>
        </div>
      )}

      {status === 'error' && error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg">
          <XCircle className="w-5 h-5 text-red-600" />
          <span className="text-sm text-red-900">{error}</span>
        </div>
      )}
    </div>
  );
}
