"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  FolderPlus,
  FilePlus,
  BookOpen,
  Download,
  Settings,
  Star,
  UserPlus,
  Users,
  Key,
  BarChart3,
  Bell,
  Moon,
  Sun,
  Plus,
  Calendar,
  Upload,
  FileText,
  MessageCircle,
  TrendingUp,
  AlertCircle,
  Eye,
  UserCircle,
  CreditCard,
  Package,
  Share2
} from 'lucide-react';
import { StudentFolderView } from './StudentFolderView';
import { CreateFolderDialog } from './CreateFolderDialog';
import { CreateLessonDialog } from './CreateLessonDialog';
import { CreateLiveSessionDialog } from './CreateLiveSessionDialog';
import { LessonManagementView } from './LessonManagementView';
import { TeacherDownloadsView } from './TeacherDownloadsView';
import { TeacherSettings } from './TeacherSettings';
import { TeacherProfilePage } from './TeacherProfilePage';
import { SecretaryManagement } from './SecretaryManagement';
import { TeacherSubscriptionCodes } from './TeacherSubscriptionCodes';
import { TeacherStudentTracking } from './TeacherStudentTracking';
import { TeacherSubscriptionStatus } from './TeacherSubscriptionStatus';
import { TeacherNotificationBell } from './teacher/TeacherNotificationBell';
import { TeacherAnalyticsDashboard } from './teacher/TeacherAnalyticsDashboard';
import { QuickActionsMenu } from './teacher/QuickActionsMenu';
import { ManualSubscriptionDialog } from './ManualSubscriptionDialog';
import { StudentEngagementMetrics } from './teacher/StudentEngagementMetrics';
import { ContentCalendar } from './teacher/ContentCalendar';
import { BatchUpload } from './teacher/BatchUpload';
import { StudentProgressReports } from './teacher/StudentProgressReports';
import { LiveChatSupport } from './teacher/LiveChatSupport';
import { FileUploadManager } from './teacher/FileUploadManager';
import { MarketplaceItemsManager } from './teacher/MarketplaceItemsManager';
import { VideoUploadDialog } from './teacher/VideoUploadDialog';
import { WalletRefillModal } from './student/WalletRefillModal';
import { StudentJoinCodeDialog } from './teacher/StudentJoinCodeDialog';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';

interface Folder {
  id: number;
  name: string;
  grade: string;
  teacherId: number;
  coverImage?: string;
  createdAt: string;
}

interface Rating {
  id: number;
  rating: number;
  reviewText: string | null;
  studentName: string;
  createdAt: string;
}

export function TeacherDashboard() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [folders, setFolders] = useState<Folder[]>([]);
  type View = 'dashboard' | 'marketplace' | 'downloads' | 'settings' | 'profile' | 'secretary' | 'subscription-codes' | 'student-tracking' | 'analytics' | 'engagement' | 'calendar' | 'batch-upload' | 'reports' | 'chat' | 'file-upload' | 'manual-subscribe' | 'invite-codes';
  const [view, setView] = useState<View>('dashboard');
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [showCreateLesson, setShowCreateLesson] = useState(false);
  const [showCreateLive, setShowCreateLive] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);
  const [showVideoUpload, setShowVideoUpload] = useState(false);
  const [showManualSubscribe, setShowManualSubscribe] = useState(false);

  const [refreshing, setRefreshing] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [ratings, setRatings] = useState<Rating[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [showStudentPreview, setShowStudentPreview] = useState(false);
  const [previewFolder, setPreviewFolder] = useState<Folder | null>(null);

  useEffect(() => {
    if (user) {
      fetchFolders();
      fetchRatings();
    }
  }, [user]);

  const handlePreviewAsStudent = (folder: Folder) => {
    setPreviewFolder(folder);
    setShowStudentPreview(true);
  };

  const fetchFolders = async () => {
    try {
      const response = await fetch(`/api/lesson-folders?teacherId=${user?.id}&limit=100`);
      if (response.ok) {
        const data = await response.json();
        setFolders(data);
      }
    } catch (error) {
      console.error('Error fetching folders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRatings = async () => {
    try {
      const response = await fetch(`/api/ratings?teacherId=${user?.id}&limit=100`);
      if (response.ok) {
        const data = await response.json();
        setRatings(data);
        if (data.length > 0) {
          const total = data.reduce((sum: number, r: Rating) => sum + r.rating, 0);
          setAverageRating(total / data.length);
        }
      }
    } catch (error) {
      console.error('Error fetching ratings:', error);
    }
  };

  const getGradeLabel = (grade: string) => {
    const labels: Record<string, string> = {
      '4-primary': 'الرابع الابتدائي',
      '5-primary': 'الخامس الابتدائي',
      '6-primary': 'السادس الابتدائي',
      '1-preparatory': 'الأول الإعدادي',
      '2-preparatory': 'الثاني الإعدادي',
      '3-preparatory': 'الثالث الإعدادي',
      '1-secondary': 'الأول الثانوي',
      '2-secondary': 'الثاني الثانوي',
      '3-secondary': 'الثالث الثانوي'
    };
    return labels[grade] || grade;
  };

  const renderView = () => {
    switch (view) {
      case 'settings': return <TeacherSettings onBack={() => setView('dashboard')} />;
      case 'downloads': return <TeacherDownloadsView onBack={() => setView('dashboard')} />;
      case 'profile': return <TeacherProfilePage onBack={() => setView('dashboard')} teacherId={user?.id!} />;
      case 'secretary': return <SecretaryManagement onBack={() => setView('dashboard')} teacherId={user?.id!} />;
      case 'subscription-codes': return <TeacherSubscriptionCodes onBack={() => setView('dashboard')} teacherId={user?.id!} />;
      case 'student-tracking': return <TeacherStudentTracking onBack={() => setView('dashboard')} teacherId={user?.id!} />;
      case 'analytics': return <TeacherAnalyticsDashboard onBack={() => setView('dashboard')} teacherId={user?.id!} />;
      case 'engagement': return <StudentEngagementMetrics onBack={() => setView('dashboard')} teacherId={user?.id!} />;
      case 'calendar': return <ContentCalendar onBack={() => setView('dashboard')} teacherId={user?.id!} folders={folders} />;
      case 'batch-upload': return <BatchUpload onBack={() => setView('dashboard')} teacherId={user?.id!} folders={folders} onSuccess={fetchFolders} />;
      case 'reports': return <StudentProgressReports onBack={() => setView('dashboard')} teacherId={user?.id!} />;
      case 'chat': return <LiveChatSupport onBack={() => setView('dashboard')} teacherId={user?.id!} />;
      case 'file-upload': return <FileUploadManager onBack={() => setView('dashboard')} teacherId={user?.id!} />;
      case 'marketplace': return <MarketplaceItemsManager teacherId={user?.id!} />;
      default:
        if (selectedFolder) return <LessonManagementView folder={selectedFolder} onBack={() => setSelectedFolder(null)} onRefresh={fetchFolders} />;
        return (
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-white">موادي الدراسية</h2>
              <Button onClick={() => setShowCreateFolder(true)} className="bg-[#007acc] hover:bg-[#007acc]/90 text-white shadow-lg shadow-[#007acc]/20">
                <Plus className="w-4 h-4 ml-2" />
                إضافة مادة جديدة
              </Button>
            </div>

            {folders.length === 0 ? (
              <Card className="p-8 sm:p-12 text-center bg-[#252526] border-2 border-dashed border-[#3e3e42] shadow-xl">
                <FolderPlus className="w-12 sm:w-16 h-12 sm:h-16 text-gray-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">لا توجد مواد</h3>
                <p className="text-gray-400 mb-4 text-sm sm:text-base">ابدأ بإنشاء مادة جديدة لتنظيم دروسك</p>
                <Button onClick={() => setShowCreateFolder(true)} className="bg-[#007acc] hover:bg-[#007acc]/90">
                  <FolderPlus className="w-4 h-4 ml-2" />
                  إنشاء مادة
                </Button>
              </Card>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {folders.map((folder) => (
                  <Card
                    key={folder.id}
                    className="group relative overflow-hidden bg-[#252526] border border-[#3e3e42] hover:border-[#007acc]/50 transition-all hover:shadow-2xl hover:shadow-[#007acc]/10 cursor-pointer rounded-2xl"
                  >
                    <div className="aspect-video relative overflow-hidden" onClick={() => setSelectedFolder(folder)}>
                      {folder.coverImage ? (
                        <img
                          src={folder.coverImage}
                          alt={folder.name}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full bg-[#1e1e1e] flex items-center justify-center">
                          <BookOpen className="w-12 h-12 text-[#3e3e42]" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1e1e1e] via-transparent to-transparent opacity-60" />
                    </div>

                    <div className="p-4 flex flex-col gap-3">
                      <div onClick={() => setSelectedFolder(folder)}>
                        <h3 className="text-lg font-bold text-white group-hover:text-[#007acc] transition-colors">{folder.name}</h3>
                        <p className="text-sm text-gray-400">{getGradeLabel(folder.grade)}</p>
                      </div>

                      <div className="pt-3 border-t border-[#3e3e42] flex items-center justify-between">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePreviewAsStudent(folder);
                          }}
                          className="text-[#007acc] hover:bg-[#007acc]/10 hover:text-[#007acc] h-8 text-xs gap-1"
                        >
                          <Eye className="w-4 h-4" />
                          معاينة كطالب
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedFolder(folder)}
                          className="text-gray-400 hover:text-white h-8 text-xs gap-1"
                        >
                          إدارة الدروس
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        );
    }
  };

  // Student Dashboard Preview for Teachers
  if (showStudentPreview && !previewFolder && user) {
    return (
      <div className="min-h-screen bg-[#1e1e1e] relative">
        <div className="absolute top-4 left-4 z-50">
          <Button variant="secondary" onClick={() => setShowStudentPreview(false)} className="bg-[#007acc] text-white hover:bg-[#007acc]/90 shadow-xl">
            إنهاء المعاينة
          </Button>
        </div>
        <iframe
          src="/dashboard"
          className="w-full h-screen border-none"
          title="Student Dashboard Preview"
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1e1e1e] text-white flex flex-col transition-colors duration-300">

      <header className="fixed top-0 left-0 right-0 z-50 bg-[#252526]/95 backdrop-blur-xl border-b border-[#3e3e42] shadow-sm">
        <div className="px-2 lg:px-4 py-1 lg:py-1.5">
          <div className="flex items-center justify-between mb-2 lg:mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-xl bg-[#007acc] flex items-center justify-center shadow-lg shadow-[#007acc]/20 border border-[#007acc]/30">
                <BookOpen className="w-5 h-5 lg:w-6 lg:h-6 text-white" />
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-base lg:text-lg font-bold text-white truncate max-w-[120px] sm:max-w-[200px] lg:max-w-none">{user?.name}</h1>
                  <span className="px-1.5 py-0.5 rounded bg-[#3e3e42] text-[10px] font-mono text-gray-400 border border-[#3e3e42] shrink-0">ID: {user?.id}</span>
                </div>
                <div className="flex items-center gap-1 mt-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className={`w-2.5 h-2.5 lg:w-3 lg:h-3 ${star <= Math.round(averageRating) ? 'fill-yellow-500 text-yellow-500' : 'text-[#3e3e42]'}`} />
                  ))}
                  {ratings.length > 0 && <span className="text-xs text-yellow-500 mr-1">({averageRating.toFixed(1)})</span>}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowWalletModal(true)}
                className="bg-[#252526] border border-[#3e3e42] text-white hover:bg-[#3e3e42] rounded-xl flex items-center gap-1.5 sm:gap-2 px-2 sm:px-4 h-9 sm:h-10"
              >
                <CreditCard className="w-3.5 h-3.5 sm:w-4 h-4 text-[#007acc]" />
                <span className="text-[10px] sm:text-sm font-bold truncate max-w-[60px] sm:max-w-none">
                  {user?.walletBalance || 0} ج.م
                </span>
              </Button>
              <TeacherNotificationBell teacherId={user?.id!} />

              <div className="flex items-center bg-[#252526] border border-[#3e3e42] rounded-xl overflow-hidden">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setView('profile')}
                  className="rounded-none hover:bg-[#3e3e42] relative group overflow-hidden h-9 w-9 sm:h-10 sm:w-10 border-r border-[#3e3e42]"
                >
                  {user?.profileImage ? (
                    <img src={user.profileImage} alt={user?.name || ''} className="w-full h-full object-cover" />
                  ) : (
                    <UserCircle className="w-5 h-5 sm:w-6 h-6 text-gray-400 group-hover:text-white transition-all" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    const fullUrl = `${window.location.origin}/profiles/${user?.id}`;
                    navigator.clipboard.writeText(fullUrl);
                    toast.success('تم نسخ رابط ملفك الشخصي!');
                  }}
                  className="rounded-none hover:bg-[#3e3e42] h-9 w-9 sm:h-10 sm:w-10 text-gray-400 hover:text-[#007acc] transition-colors"
                  title="نسخ رابط الملف الشخصي"
                >
                  <Share2 className="w-3.5 h-3.5 sm:w-4 h-4" />
                </Button>
              </div>
              <div className="hidden xs:block">
                {user && <TeacherSubscriptionStatus user={user as any} />}
              </div>
            </div>
          </div>

          <div className="bg-[#2d2d30] border border-[#3e3e42] rounded-2xl p-1.5 lg:p-2 mt-2.5 shadow-2xl overflow-x-auto overflow-y-hidden scrollbar-hide">
            <nav className="flex items-center justify-start sm:justify-center gap-2 lg:gap-3 px-2">
              <button
                onClick={() => setView('dashboard')}
                className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all group hover:scale-105 min-w-[80px] lg:min-w-[100px] h-20 lg:h-24 ${view === 'dashboard' ? 'bg-[#007acc] border-[#007acc] text-white shadow-[#007acc]/20' : 'bg-[#252526] hover:bg-[#3e3e42] border-[#3e3e42] text-white'}`}
              >
                <div className={`w-8 h-8 lg:w-10 lg:h-10 rounded-lg flex items-center justify-center border ${view === 'dashboard' ? 'bg-white/20 border-white/30' : 'bg-[#007acc]/10 border-[#007acc]/30'}`}>
                  <BookOpen className={`w-4 h-4 lg:w-5 lg:h-5 ${view === 'dashboard' ? 'text-white' : 'text-[#007acc]'}`} />
                </div>
                <span className="text-[10px] lg:text-xs font-bold whitespace-nowrap">المواد</span>
              </button>

              <button
                onClick={() => setView('marketplace')}
                className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all group hover:scale-105 min-w-[80px] lg:min-w-[100px] h-20 lg:h-24 ${view === 'marketplace' ? 'bg-[#007acc] border-[#007acc] text-white shadow-[#007acc]/20' : 'bg-[#252526] hover:bg-[#3e3e42] border-[#3e3e42] text-white'}`}
              >
                <div className={`w-8 h-8 lg:w-10 lg:h-10 rounded-lg flex items-center justify-center border ${view === 'marketplace' ? 'bg-white/20 border-white/30' : 'bg-emerald-500/10 border-emerald-500/30'}`}>
                  <Package className={`w-4 h-4 lg:w-5 lg:h-5 ${view === 'marketplace' ? 'text-white' : 'text-emerald-500'}`} />
                </div>
                <span className="text-[10px] lg:text-xs font-bold whitespace-nowrap">كتب وملازم</span>
              </button>

              <button
                onClick={() => setView('downloads')}
                className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all group hover:scale-105 min-w-[80px] lg:min-w-[100px] h-20 lg:h-24 ${view === 'downloads' ? 'bg-[#007acc] border-[#007acc] text-white shadow-[#007acc]/20' : 'bg-[#252526] hover:bg-[#3e3e42] border-[#3e3e42] text-white'}`}
              >
                <div className={`w-8 h-8 lg:w-10 lg:h-10 rounded-lg flex items-center justify-center border ${view === 'downloads' ? 'bg-white/20 border-white/30' : 'bg-teal-500/10 border-teal-500/30'}`}>
                  <Download className={`w-4 h-4 lg:w-5 lg:h-5 ${view === 'downloads' ? 'text-white' : 'text-teal-400'}`} />
                </div>
                <span className="text-[10px] lg:text-xs font-bold whitespace-nowrap">تنزيلاتي</span>
              </button>

              <button
                onClick={() => setView('calendar')}
                className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all group hover:scale-105 min-w-[80px] lg:min-w-[100px] h-20 lg:h-24 ${view === 'calendar' ? 'bg-[#007acc] border-[#007acc] text-white shadow-[#007acc]/20' : 'bg-[#252526] hover:bg-[#3e3e42] border-[#3e3e42] text-white'}`}
              >
                <div className={`w-8 h-8 lg:w-10 lg:h-10 rounded-lg flex items-center justify-center border ${view === 'calendar' ? 'bg-white/20 border-white/30' : 'bg-blue-500/10 border-blue-500/30'}`}>
                  <Calendar className={`w-4 h-4 lg:w-5 lg:h-5 ${view === 'calendar' ? 'text-white' : 'text-blue-400'}`} />
                </div>
                <span className="text-[10px] lg:text-xs font-bold whitespace-nowrap">التقويم</span>
              </button>

              <button
                onClick={() => setView('analytics')}
                className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all group hover:scale-105 min-w-[80px] lg:min-w-[100px] h-20 lg:h-24 ${view === 'analytics' ? 'bg-[#007acc] border-[#007acc] text-white shadow-[#007acc]/20' : 'bg-[#252526] hover:bg-[#3e3e42] border-[#3e3e42] text-white'}`}
              >
                <div className={`w-8 h-8 lg:w-10 lg:h-10 rounded-lg flex items-center justify-center border ${view === 'analytics' ? 'bg-white/20 border-white/30' : 'bg-blue-500/10 border-blue-500/30'}`}>
                  <TrendingUp className={`w-4 h-4 lg:w-5 lg:h-5 ${view === 'analytics' ? 'text-white' : 'text-blue-400'}`} />
                </div>
                <span className="text-[10px] lg:text-xs font-bold whitespace-nowrap">التحليلات</span>
              </button>

              <button
                onClick={() => setView('student-tracking')}
                className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all group hover:scale-105 min-w-[80px] lg:min-w-[100px] h-20 lg:h-24 ${view === 'student-tracking' ? 'bg-[#007acc] border-[#007acc] text-white shadow-[#007acc]/20' : 'bg-[#252526] hover:bg-[#3e3e42] border-[#3e3e42] text-white'}`}
              >
                <div className={`w-8 h-8 lg:w-10 lg:h-10 rounded-lg flex items-center justify-center border ${view === 'student-tracking' ? 'bg-white/20 border-white/30' : 'bg-cyan-500/10 border-cyan-500/30'}`}>
                  <BarChart3 className={`w-4 h-4 lg:w-5 lg:h-5 ${view === 'student-tracking' ? 'text-white' : 'text-cyan-400'}`} />
                </div>
                <span className="text-[10px] lg:text-xs font-bold whitespace-nowrap">متابعة</span>
              </button>

              <button
                onClick={() => setView('engagement')}
                className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all group hover:scale-105 min-w-[80px] lg:min-w-[100px] h-20 lg:h-24 ${view === 'engagement' ? 'bg-[#007acc] border-[#007acc] text-white shadow-[#007acc]/20' : 'bg-[#252526] hover:bg-[#3e3e42] border-[#3e3e42] text-white'}`}
              >
                <div className={`w-8 h-8 lg:w-10 lg:h-10 rounded-lg flex items-center justify-center border ${view === 'engagement' ? 'bg-white/20 border-white/30' : 'bg-purple-500/10 border-purple-500/30'}`}>
                  <Users className={`w-4 h-4 lg:w-5 lg:h-5 ${view === 'engagement' ? 'text-white' : 'text-purple-400'}`} />
                </div>
                <span className="text-[10px] lg:text-xs font-bold whitespace-nowrap">التفاعل</span>
              </button>

              <button
                onClick={() => setView('invite-codes')}
                className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all group hover:scale-105 min-w-[80px] lg:min-w-[100px] h-20 lg:h-24 ${view === 'invite-codes' ? 'bg-[#007acc] border-[#007acc] text-white shadow-[#007acc]/20' : 'bg-[#252526] hover:bg-[#3e3e42] border-[#3e3e42] text-white'}`}
              >
                <div className={`w-8 h-8 lg:w-10 lg:h-10 rounded-lg flex items-center justify-center border ${view === 'invite-codes' ? 'bg-white/20 border-white/30' : 'bg-orange-500/10 border-orange-500/30'}`}>
                  <UserPlus className={`w-4 h-4 lg:w-5 lg:h-5 ${view === 'invite-codes' ? 'text-white' : 'text-orange-400'}`} />
                </div>
                <span className="text-[10px] lg:text-xs font-bold whitespace-nowrap">كود انضمام</span>
              </button>

              <button
                onClick={() => setView('secretary')}
                className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all group hover:scale-105 min-w-[80px] lg:min-w-[100px] h-20 lg:h-24 ${view === 'secretary' ? 'bg-[#007acc] border-[#007acc] text-white shadow-[#007acc]/20' : 'bg-[#252526] hover:bg-[#3e3e42] border-[#3e3e42] text-white'}`}
              >
                <div className={`w-8 h-8 lg:w-10 lg:h-10 rounded-lg flex items-center justify-center border ${view === 'secretary' ? 'bg-white/20 border-white/30' : 'bg-indigo-500/10 border-indigo-500/30'}`}>
                  <Users className={`w-4 h-4 lg:w-5 lg:h-5 ${view === 'secretary' ? 'text-white' : 'text-indigo-400'}`} />
                </div>
                <span className="text-[10px] lg:text-xs font-bold whitespace-nowrap">السكرتير</span>
              </button>

              <button
                onClick={() => setView('settings')}
                className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all group hover:scale-105 min-w-[80px] lg:min-w-[100px] h-20 lg:h-24 ${view === 'settings' ? 'bg-[#007acc] border-[#007acc] text-white shadow-[#007acc]/20' : 'bg-[#252526] hover:bg-[#3e3e42] border-[#3e3e42] text-white'}`}
              >
                <div className={`w-8 h-8 lg:w-10 lg:h-10 rounded-lg flex items-center justify-center border ${view === 'settings' ? 'bg-white/20 border-white/30' : 'bg-gray-500/10 border-gray-500/30'}`}>
                  <Settings className={`w-4 h-4 lg:w-5 lg:h-5 ${view === 'settings' ? 'text-white' : 'text-gray-400'}`} />
                </div>
                <span className="text-[10px] lg:text-xs font-bold whitespace-nowrap">الإعدادات</span>
              </button>
            </nav>
          </div>


        </div>
      </header>

      <main className="flex-1 p-4 sm:p-6 mt-[170px] sm:mt-[210px] lg:mt-[240px]">
        {renderView()}
      </main>

      <QuickActionsMenu
        onCreateFolder={() => setShowCreateFolder(true)}
        onCreateLesson={() => setShowCreateLesson(true)}
        onUploadVideo={() => setShowVideoUpload(true)}
        onBatchUpload={() => setView('batch-upload')}
        onCreateLive={() => setShowCreateLive(true)}
        onViewReports={() => setView('reports')}
      />

      {
        showCreateFolder && (
          <CreateFolderDialog
            teacherId={user?.id!}
            onClose={() => setShowCreateFolder(false)}
            onSuccess={() => {
              setShowCreateFolder(false);
              fetchFolders();
            }}
          />
        )
      }

      {
        showCreateLesson && (
          <CreateLessonDialog
            teacherId={user?.id!}
            folders={folders}
            onClose={() => setShowCreateLesson(false)}
            onSuccess={() => {
              setShowCreateLesson(false);
              fetchFolders();
            }}
          />
        )
      }

      {
        showCreateLive && (
          <CreateLiveSessionDialog
            teacherId={user?.id!}
            folders={folders}
            onClose={() => setShowCreateLive(false)}
            onSuccess={() => {
              setShowCreateLive(false);
            }}
          />
        )
      }

      {
        showVideoUpload && (
          <VideoUploadDialog
            teacherId={user?.id!}
            folders={folders}
            onClose={() => setShowVideoUpload(false)}
            onSuccess={() => {
              setShowVideoUpload(false);
              fetchFolders();
            }}
          />
        )
      }
      {
        showManualSubscribe && (
          <ManualSubscriptionDialog
            isOpen={showManualSubscribe}
            onClose={() => setShowManualSubscribe(false)}
            folders={folders}
          />
        )
      }
      {
        view === 'invite-codes' && user && (
          <StudentJoinCodeDialog
            isOpen={view === 'invite-codes'}
            onClose={() => setView('dashboard')}
            teacherId={user.id}
            folders={folders}
          />
        )
      }
      {showWalletModal && (
        <WalletRefillModal
          isOpen={showWalletModal}
          userId={user?.id!}
          currentBalance={user?.walletBalance || 0}
          onClose={() => setShowWalletModal(false)}
          onSuccess={() => {
            // Re-fetch folders purely to trigger a state update if balance needs refreshing
            fetchFolders();
          }}
        />
      )}
    </div >
  );
};
