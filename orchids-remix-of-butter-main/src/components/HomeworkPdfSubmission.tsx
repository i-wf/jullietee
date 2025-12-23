"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Upload, FileText, Download, Loader2, CheckCircle2, 
  XCircle, Clock, Star, AlertCircle 
} from 'lucide-react';
import { toast } from 'sonner';

interface HomeworkPdfSubmissionProps {
  lessonId: number;
  studentId: number;
  teacherId: number;
  homeworkPdfUrl: string | null;
}

interface Submission {
  id: number;
  submissionPdfUrl: string;
  notes: string | null;
  status: 'submitted' | 'graded' | 'rejected';
  grade: number | null;
  teacherFeedback: string | null;
  correctedPdfUrl: string | null;
  submittedAt: string;
  gradedAt: string | null;
}

export function HomeworkPdfSubmission({ 
  lessonId, 
  studentId, 
  teacherId,
  homeworkPdfUrl 
}: HomeworkPdfSubmissionProps) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    fetchSubmissions();
  }, [lessonId, studentId]);

  const fetchSubmissions = async () => {
    try {
      const response = await fetch(
        `/api/homework-submissions?studentId=${studentId}&lessonId=${lessonId}`
      );
      if (response.ok) {
        const data = await response.json();
        setSubmissions(data.submissions || []);
      }
    } catch (error) {
      console.error('Error fetching submissions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file);
    } else {
      toast.error('يرجى اختيار ملف PDF فقط');
    }
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      toast.error('يرجى اختيار ملف PDF');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('teacherId', teacherId.toString());
      formData.append('fileType', 'homework');

      const uploadResponse = await fetch('/api/teacher-uploads', {
        method: 'POST',
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error('فشل رفع الملف');
      }

      const uploadData = await uploadResponse.json();

      const submissionResponse = await fetch('/api/homework-submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          lessonId,
          teacherId,
          submissionPdfUrl: uploadData.fileUrl,
          notes: notes.trim() || null,
        }),
      });

      if (submissionResponse.ok) {
        toast.success('تم رفع الواجب بنجاح!');
        setSelectedFile(null);
        setNotes('');
        fetchSubmissions();
      } else {
        throw new Error('فشل إرسال الواجب');
      }
    } catch (error) {
      console.error('Error submitting homework:', error);
      toast.error('حدث خطأ أثناء رفع الواجب');
    } finally {
      setUploading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'graded':
        return 'text-green-500';
      case 'rejected':
        return 'text-red-500';
      default:
        return 'text-yellow-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'graded':
        return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-500" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'graded':
        return 'تم التصحيح';
      case 'rejected':
        return 'مرفوض';
      default:
        return 'قيد المراجعة';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {homeworkPdfUrl && (
        <Card className="p-4 bg-blue-500/10 border-blue-500/20">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center flex-shrink-0">
              <FileText className="w-5 h-5 text-blue-500" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-foreground mb-1">ملف الواجب الأصلي</h3>
              <p className="text-sm text-muted-foreground mb-3">
                قم بتحميل ملف الواجب، وقم بتعديله وكتابة الإجابات، ثم ارفعه مرة أخرى
              </p>
              <a
                href={homeworkPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-blue-500 hover:text-blue-600"
              >
                <Download className="w-4 h-4" />
                تحميل ملف الواجب
              </a>
            </div>
          </div>
        </Card>
      )}

      <Card className="p-6">
        <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
          <Upload className="w-5 h-5 text-primary" />
          رفع الواجب المحلول
        </h3>

        <div className="space-y-4">
          <div>
            <Label htmlFor="homework-file">اختر ملف PDF المحلول</Label>
            <Input
              id="homework-file"
              type="file"
              accept=".pdf"
              onChange={handleFileSelect}
              className="mt-2"
            />
            {selectedFile && (
              <p className="text-sm text-muted-foreground mt-2">
                الملف المحدد: {selectedFile.name}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="notes">ملاحظات (اختياري)</Label>
            <Textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="أضف أي ملاحظات أو أسئلة للمعلم..."
              className="mt-2"
              rows={3}
            />
          </div>

          <Button
            onClick={handleSubmit}
            disabled={!selectedFile || uploading}
            className="w-full"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 ml-2 animate-spin" />
                جاري الرفع...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 ml-2" />
                إرسال الواجب
              </>
            )}
          </Button>
        </div>
      </Card>

      {submissions.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-bold text-foreground mb-4">واجباتي المرفوعة</h3>
          <div className="space-y-4">
            {submissions.map((submission) => (
              <div
                key={submission.id}
                className="border border-border rounded-lg p-4 hover:border-primary/50 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {getStatusIcon(submission.status)}
                    <span className={`font-semibold ${getStatusColor(submission.status)}`}>
                      {getStatusText(submission.status)}
                    </span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(submission.submittedAt).toLocaleDateString('ar-EG')}
                  </span>
                </div>

                {submission.notes && (
                  <div className="mb-3 p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">ملاحظاتك:</p>
                    <p className="text-sm text-foreground">{submission.notes}</p>
                  </div>
                )}

                {submission.status === 'graded' && (
                  <div className="space-y-3">
                    {submission.grade !== null && (
                      <div className="flex items-center gap-2 p-3 bg-green-500/10 rounded-lg">
                        <Star className="w-5 h-5 text-yellow-500" />
                        <span className="font-bold text-foreground">
                          الدرجة: {submission.grade} / 100
                        </span>
                      </div>
                    )}
                    {submission.teacherFeedback && (
                      <div className="p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                        <p className="text-sm text-muted-foreground mb-1">ملاحظات المعلم:</p>
                        <p className="text-sm text-foreground">{submission.teacherFeedback}</p>
                      </div>
                    )}
                    {submission.correctedPdfUrl && (
                      <a
                        href={submission.correctedPdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm text-green-500 hover:text-green-600"
                      >
                        <Download className="w-4 h-4" />
                        تحميل الواجب المصحح
                      </a>
                    )}
                  </div>
                )}

                {submission.status === 'rejected' && submission.teacherFeedback && (
                  <div className="p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-500 mt-0.5" />
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">سبب الرفض:</p>
                        <p className="text-sm text-foreground">{submission.teacherFeedback}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-3 pt-3 border-t border-border">
                  <a
                    href={submission.submissionPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80"
                  >
                    <FileText className="w-4 h-4" />
                    عرض الواجب المرفوع
                  </a>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
