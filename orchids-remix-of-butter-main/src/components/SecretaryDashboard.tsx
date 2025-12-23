"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { CreateLessonDialog } from '@/components/CreateLessonDialog';
import { CreateExamDialog } from '@/components/CreateExamDialog';
import { CreateHomeworkQuestionDialog } from '@/components/CreateHomeworkQuestionDialog';
import { CreateFlashcardDialog } from '@/components/CreateFlashcardDialog';
import { EditLessonDialog } from '@/components/EditLessonDialog';
import { SecretaryProfilePage } from '@/components/SecretaryProfilePage';
import { SecretarySettings } from '@/components/SecretarySettings';
import { 
  BookOpen, 
  Users, 
  FileText, 
  ClipboardCheck, 
  Settings,
  BarChart3,
  Calendar,
  LogOut,
  UserCircle,
  CheckCircle,
  Clock,
  AlertCircle,
  Loader2,
  Plus,
  Edit,
  Trash2,
  ChevronDown,
  ChevronUp,
  FileQuestion,
  Sparkles,
  GraduationCap,
  Phone,
  Eye,
  FileCheck,
  Key
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { InvitationCodeGenerator } from './InvitationCodeGenerator';

interface TeacherInfo {
  id: number;
  name: string;
  subjects: string[];
  phone: string;
}

interface Permissions {
  canCreateFlashcards: boolean;
  canCreateHomework: boolean;
  canCreateExams: boolean;
  canEditLessons: boolean;
}

interface Task {
  id: number;
  title: string;
  description: string | null;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;
  createdAt: string;
}

interface Folder {
  id: number;
  name: string;
  grade: string;
}

interface Lesson {
  id: number;
  title: string;
  description: string;
  folderId: number;
  grade: string;
}

export function SecretaryDashboard() {
  const [activeView, setActiveView] = useState<'overview' | 'tasks' | 'lessons' | 'students' | 'homework' | 'exams' | 'codes'>('overview');
  const [teacherInfo, setTeacherInfo] = useState<TeacherInfo | null>(null);
  const [permissions, setPermissions] = useState<Permissions | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateLesson, setShowCreateLesson] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [showCreateExam, setShowCreateExam] = useState(false);
  const [showCreateHomework, setShowCreateHomework] = useState(false);
  const [showCreateFlashcard, setShowCreateFlashcard] = useState(false);
  const [showEditLesson, setShowEditLesson] = useState(false);
  const [expandedFolderId, setExpandedFolderId] = useState<number | null>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [homeworkSubmissions, setHomeworkSubmissions] = useState<any[]>([]);
  const [loadingHomework, setLoadingHomework] = useState(false);
  const { user, logout } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (user?.id) {
      fetchTeacherInfo();
      fetchTasks();
    }
  }, [user]);

  useEffect(() => {
    if (teacherInfo?.id && activeView === 'students') {
      fetchStudents(teacherInfo.id);
    }
    if (teacherInfo?.id && activeView === 'homework') {
      fetchHomeworkSubmissions(teacherInfo.id);
    }
  }, [teacherInfo, activeView]);

  const fetchStudents = async (teacherId: number) => {
    setLoadingStudents(true);
    try {
      const response = await fetch(`/api/subscriptions?teacherId=${teacherId}&limit=1000`);
      if (response.ok) {
        const subs = await response.json();
        const studentIds = [...new Set(subs.map((s: any) => s.studentId))];
        const studentsData: any[] = [];
        for (const id of studentIds) {
          const userRes = await fetch(`/api/users/${id}`);
          if (userRes.ok) {
            const userData = await userRes.json();
            studentsData.push(userData);
          }
        }
        setStudents(studentsData);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoadingStudents(false);
    }
  };

  const fetchHomeworkSubmissions = async (teacherId: number) => {
    setLoadingHomework(true);
    try {
      const response = await fetch(`/api/homework-submissions?teacherId=${teacherId}&limit=100`);
      if (response.ok) {
        const data = await response.json();
        setHomeworkSubmissions(data || []);
      }
    } catch (error) {
      console.error('Error fetching homework:', error);
    } finally {
      setLoadingHomework(false);
    }
  };

  useEffect(() => {
    const view = searchParams.get('view');
    if (view === 'profile') {
      setShowProfile(true);
      setShowSettings(false);
    } else if (view === 'settings') {
      setShowSettings(true);
      setShowProfile(false);
    } else {
      setShowProfile(false);
      setShowSettings(false);
    }
  }, [searchParams]);

  const fetchTeacherInfo = async () => {
    try {
      const response = await fetch(`/api/secretary-teacher-info?secretaryId=${user?.id}`);
      if (response.ok) {
        const data = await response.json();
        setTeacherInfo(data.teacher);
        setPermissions(data.permissions);
        if (data.teacher?.id) {
          fetchFolders(data.teacher.id);
        }
      }
    } catch (error) {
      console.error('Error fetching teacher info:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFolders = async (teacherId: number) => {
    try {
      const response = await fetch(`/api/lesson-folders?teacherId=${teacherId}&limit=100`);
      if (response.ok) {
        const data = await response.json();
        setFolders(data || []);
      }
    } catch (error) {
      console.error('Error fetching folders:', error);
    }
  };

  const fetchLessons = async (folderId: number) => {
    try {
      const response = await fetch(`/api/lessons?folderId=${folderId}&limit=100`);
      if (response.ok) {
        const data = await response.json();
        setLessons(prev => {
          const filtered = prev.filter(l => l.folderId !== folderId);
          return [...filtered, ...data];
        });
      }
    } catch (error) {
      console.error('Error fetching lessons:', error);
    }
  };

  const fetchTasks = async () => {
    try {
      const response = await fetch(`/api/secretary-tasks?secretaryId=${user?.id}`);
      if (response.ok) {
        const data = await response.json();
        setTasks(data.tasks || []);
      }
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const handleTaskStatusUpdate = async (taskId: number, newStatus: 'pending' | 'in_progress' | 'completed') => {
    try {
      const response = await fetch('/api/secretary-tasks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, status: newStatus }),
      });

      if (response.ok) {
        await fetchTasks();
      }
    } catch (error) {
      console.error('Error updating task:', error);
    }
  };

  const handleSignOut = async () => {
    await logout();
    router.push('/login');
  };

  const handleExpandFolder = (folderId: number) => {
    if (expandedFolderId === folderId) {
      setExpandedFolderId(null);
    } else {
      setExpandedFolderId(folderId);
      fetchLessons(folderId);
    }
  };

  const handleSelectLesson = (lesson: Lesson, action: 'edit' | 'exam' | 'homework' | 'flashcard') => {
    setSelectedLesson(lesson);
    switch (action) {
      case 'edit':
        setShowEditLesson(true);
        break;
      case 'exam':
        setShowCreateExam(true);
        break;
      case 'homework':
        setShowCreateHomework(true);
        break;
      case 'flashcard':
        setShowCreateFlashcard(true);
        break;
    }
  };

  const pendingTasks = tasks.filter(t => t.status === 'pending');
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#1e1e1e]">
        <Loader2 className="w-8 h-8 animate-spin text-[#007acc]" />
      </div>
    );
  }

  if (showProfile && user?.id) {
    return <SecretaryProfilePage onBack={() => router.push('/dashboard')} secretaryId={user.id} />;
  }

  if (showSettings) {
    return <SecretarySettings onBack={() => router.push('/dashboard')} />;
  }

  return (
    <div className="min-h-screen bg-[#1e1e1e] text-white pb-8">
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#252526]/95 backdrop-blur-xl border-b border-[#3e3e42] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#007acc] flex items-center justify-center shadow-lg shadow-[#007acc]/20 border border-[#007acc]/30">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <h1 className="text-lg font-bold text-white truncate">{user?.name}</h1>
                    <span className="px-1.5 py-0.5 rounded bg-[#3e3e42] text-[10px] font-mono text-gray-400 border border-[#3e3e42]">ID: {user?.id}</span>
                  </div>
                  <p className="text-xs text-gray-400">سكرتير</p>
                </div>
            </div>
            
            <div className="flex items-center gap-2">

            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push('/dashboard?view=profile')}
              className="rounded-xl hover:bg-[#3e3e42] text-gray-400 hover:text-white"
            >
              <UserCircle className="w-6 h-6" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push('/dashboard?view=settings')}
              className="rounded-xl hover:bg-[#3e3e42] text-gray-400 hover:text-white"
            >
              <Settings className="w-6 h-6" />
            </Button>
          </div>
        </div>
      </header>
      
      <main className="max-w-7xl mx-auto px-4 pt-24 space-y-6">
        <div className="flex flex-col gap-2 p-4 bg-[#252526] rounded-2xl border border-[#3e3e42]">
          {teacherInfo && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <UserCircle className="w-5 h-5 text-[#007acc]" />
                <span className="text-gray-400 text-sm">تعمل مع المعلم:</span>
                <span className="font-bold text-[#007acc]">{teacherInfo.name}</span>
              </div>
              {teacherInfo.subjects.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  <BookOpen className="w-4 h-4 text-blue-400" />
                  <span className="text-xs text-gray-400">المواد:</span>
                  {teacherInfo.subjects.map((subject, idx) => (
                    <Badge key={idx} variant="secondary" className="bg-[#3e3e42] text-white text-[10px]">
                      {subject}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card 
            className="p-4 bg-[#252526] border-[#3e3e42] cursor-pointer hover:border-[#007acc]/50 transition-all group"
            onClick={() => setActiveView('tasks')}
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-[#007acc]/10 rounded-xl group-hover:bg-[#007acc]/20 transition-colors">
                <ClipboardCheck className="w-6 h-6 text-[#007acc]" />
              </div>
              <div>
                <p className="text-xs text-gray-500">المهام</p>
                <h3 className="text-xl font-bold">{tasks.length}</h3>
              </div>
            </div>
          </Card>

          <Card 
            className="p-4 bg-[#252526] border-[#3e3e42] cursor-pointer hover:border-[#007acc]/50 transition-all group"
            onClick={() => setActiveView('lessons')}
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-500/10 rounded-xl group-hover:bg-blue-500/20 transition-colors">
                <BookOpen className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500">المواد</p>
                <h3 className="text-xl font-bold">{folders.length}</h3>
              </div>
            </div>
          </Card>

          <Card 
            className="p-4 bg-[#252526] border-[#3e3e42] cursor-pointer hover:border-[#007acc]/50 transition-all group"
            onClick={() => setActiveView('students')}
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-500/10 rounded-xl group-hover:bg-purple-500/20 transition-colors">
                <Users className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500">الطلاب</p>
                <h3 className="text-xl font-bold">{students.length || '...'}</h3>
              </div>
            </div>
          </Card>

          <Card 
            className="p-4 bg-[#252526] border-[#3e3e42] cursor-pointer hover:border-[#007acc]/50 transition-all group"
            onClick={() => setActiveView('codes')}
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-500/10 rounded-xl group-hover:bg-green-500/20 transition-colors">
                <Key className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <p className="text-xs text-gray-500">الأكواد</p>
                <h3 className="text-xl font-bold">إدارة</h3>
              </div>
            </div>
          </Card>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {[
            { id: 'overview', label: 'نظرة عامة', icon: BarChart3 },
            { id: 'tasks', label: 'المهام', icon: ClipboardCheck },
            { id: 'lessons', label: 'الدروس', icon: BookOpen },
            { id: 'students', label: 'الطلاب', icon: Users },
            { id: 'homework', label: 'الواجبات', icon: FileCheck },
            { id: 'codes', label: 'الأكواد', icon: Key }
          ].map((tab) => (
            <Button
              key={tab.id}
              variant={activeView === tab.id ? 'default' : 'outline'}
              onClick={() => setActiveView(tab.id as any)}
              className={`flex-shrink-0 gap-2 rounded-xl transition-all ${activeView === tab.id ? 'bg-[#007acc] hover:bg-[#007acc]/90' : 'bg-[#252526] border-[#3e3e42] hover:bg-[#3e3e42]'}`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6">
          <Card className="p-6 bg-[#252526] border-[#3e3e42]">
            {activeView === 'overview' && (
              <div className="space-y-6">
                <h2 className="text-xl font-bold">نظرة عامة</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-4 bg-[#1e1e1e] border-[#3e3e42]">
                    <div className="flex items-center gap-3 mb-2">
                      <Calendar className="w-5 h-5 text-[#007acc]" />
                      <h3 className="font-semibold">المهام اليوم</h3>
                    </div>
                    <p className="text-sm text-gray-400">
                      لديك {pendingTasks.length} مهمة معلقة تتطلب اهتمامك.
                    </p>
                  </Card>

                  <Card className="p-4 bg-[#1e1e1e] border-[#3e3e42]">
                    <div className="flex items-center gap-3 mb-2">
                      <BookOpen className="w-5 h-5 text-blue-400" />
                      <h3 className="font-semibold">صلاحياتك</h3>
                    </div>
                    <div className="text-sm space-y-1">
                      {permissions?.canEditLessons && <p className="text-green-400">✓ تعديل وإدارة الدروس</p>}
                      {permissions?.canCreateHomework && <p className="text-green-400">✓ إنشاء وتصحيح الواجبات</p>}
                      {permissions?.canCreateExams && <p className="text-green-400">✓ إنشاء الاختبارات</p>}
                      {permissions?.canCreateFlashcards && <p className="text-green-400">✓ إنشاء بطاقات تعليمية</p>}
                    </div>
                  </Card>
                </div>
              </div>
            )}

            {activeView === 'tasks' && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold">قائمة المهام</h2>
                {tasks.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">لا توجد مهام حالياً</p>
                ) : (
                  <div className="space-y-3">
                    {tasks.map((task) => (
                      <Card key={task.id} className="p-4 bg-[#1e1e1e] border-[#3e3e42]">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
                              <h3 className="font-semibold">{task.title}</h3>
                              <Badge className={task.priority === 'high' ? 'bg-red-500/20 text-red-400' : 'bg-[#3e3e42]'}>
                                {task.priority === 'high' ? 'عالية' : task.priority === 'medium' ? 'متوسطة' : 'منخفضة'}
                              </Badge>
                            </div>
                            {task.description && <p className="text-sm text-gray-400">{task.description}</p>}
                          </div>
                          <Button 
                            size="sm" 
                            variant={task.status === 'completed' ? 'ghost' : 'default'}
                            disabled={task.status === 'completed'}
                            onClick={() => handleTaskStatusUpdate(task.id, task.status === 'pending' ? 'in_progress' : 'completed')}
                            className={task.status === 'pending' ? 'bg-[#007acc]' : ''}
                          >
                            {task.status === 'completed' ? 'مكتمل' : task.status === 'in_progress' ? 'إنهاء' : 'بدء'}
                          </Button>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeView === 'lessons' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold">الدروس والمواد</h2>
                  {permissions?.canEditLessons && folders.length > 0 && (
                    <Button onClick={() => setShowCreateLesson(true)} className="bg-[#007acc]">
                      <Plus className="w-4 h-4 ml-2" />
                      إضافة درس
                    </Button>
                  )}
                </div>
                {folders.map((folder) => (
                  <Card key={folder.id} className="bg-[#1e1e1e] border-[#3e3e42] overflow-hidden">
                    <div 
                      className="p-4 flex items-center justify-between cursor-pointer hover:bg-[#252526]"
                      onClick={() => handleExpandFolder(folder.id)}
                    >
                      <div className="flex items-center gap-3">
                        <BookOpen className="w-5 h-5 text-[#007acc]" />
                        <div>
                          <h3 className="font-semibold">{folder.name}</h3>
                          <p className="text-xs text-gray-500">{folder.grade}</p>
                        </div>
                      </div>
                      {expandedFolderId === folder.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                    {expandedFolderId === folder.id && (
                      <div className="p-4 border-t border-[#3e3e42] space-y-2 bg-[#252526]/30">
                        {lessons.filter(l => l.folderId === folder.id).map(lesson => (
                          <div key={lesson.id} className="p-3 bg-[#1e1e1e] rounded-xl flex items-center justify-between">
                            <span className="text-sm">{lesson.title}</span>
                            <div className="flex gap-1">
                              {permissions?.canEditLessons && <Button size="sm" variant="ghost" onClick={() => handleSelectLesson(lesson, 'edit')}><Edit className="w-3 h-3" /></Button>}
                              {permissions?.canCreateExams && <Button size="sm" variant="ghost" className="text-orange-400" onClick={() => handleSelectLesson(lesson, 'exam')}><ClipboardCheck className="w-3 h-3" /></Button>}
                              {permissions?.canCreateHomework && <Button size="sm" variant="ghost" className="text-green-400" onClick={() => handleSelectLesson(lesson, 'homework')}><FileQuestion className="w-3 h-3" /></Button>}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            )}

            {activeView === 'codes' && teacherInfo && (
              <InvitationCodeGenerator creatorId={user?.id!} creatorType="secretary" />
            )}

            {activeView === 'students' && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold">طلاب المعلم</h2>
                {loadingStudents ? <Loader2 className="w-6 h-6 animate-spin mx-auto" /> : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {students.map(student => (
                      <Card key={student.id} className="p-4 bg-[#1e1e1e] border-[#3e3e42]">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#007acc]/10 flex items-center justify-center text-[#007acc]">
                            <Users className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-bold">{student.name}</p>
                            <p className="text-xs text-gray-500">{student.phone}</p>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>
      </main>

      {showCreateLesson && teacherInfo && (
        <CreateLessonDialog
          teacherId={teacherInfo.id}
          folders={folders}
          onClose={() => setShowCreateLesson(false)}
          onSuccess={() => {
            setShowCreateLesson(false);
            if (expandedFolderId) fetchLessons(expandedFolderId);
          }}
        />
      )}

      {showEditLesson && selectedLesson && (
        <EditLessonDialog
          lesson={selectedLesson}
          folders={folders}
          onClose={() => setShowEditLesson(false)}
          onSuccess={() => {
            setShowEditLesson(false);
            if (expandedFolderId) fetchLessons(expandedFolderId);
          }}
        />
      )}

      {showCreateExam && selectedLesson && (
        <CreateExamDialog
          isOpen={showCreateExam}
          lessonId={selectedLesson.id}
          onClose={() => setShowCreateExam(false)}
          onSuccess={() => setShowCreateExam(false)}
        />
      )}

      {showCreateHomework && selectedLesson && (
        <CreateHomeworkQuestionDialog
          lessonId={selectedLesson.id}
          onClose={() => setShowCreateHomework(false)}
          onSuccess={() => setShowCreateHomework(false)}
        />
      )}
    </div>
  );
}
