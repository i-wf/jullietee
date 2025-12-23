"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  FolderOpen,
  Search,
  Settings,
  LogOut,
  UserCircle,
  GraduationCap,
  BookOpen,
  Clock,
  Calendar,
  ChevronRight,
  Sparkles,
  Zap,
  Layout,
  Star,
  User,
  Bell,
  Wallet,
  ShoppingBag,
  Library,
  ClipboardList,
  Gift,
  Plus,
  Filter,
  LayoutGrid,
  ArrowRight,
  Loader2,
  MessageCircle,
  UserPlus,
  Check,
  Share2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ReferralSystem } from './student/ReferralSystem';
import { StudentFolderView } from './StudentFolderView';
import { StudentNotificationBell } from './student/StudentNotificationBell';
import { StudentProfileView } from './StudentProfileView';
import { StudentSettings } from './StudentSettings';
import { StudentStatsPage } from './StudentStatsPage';
import { SubscribeToTeacherDialog as SubscribeToTeacherModal } from './SubscribeToTeacherDialog';
import { WalletRefillModal as WalletModal } from './student/WalletRefillModal';
import { StudentShop } from './student/StudentShop';
import { StudentScheduleView } from './student/StudentScheduleView';

const SUBJECTS_BY_GRADE: Record<string, string[]> = {
  '4-primary': ['اللغة العربية', 'اللغة الإنجليزية', 'الرياضيات', 'العلوم', 'الدراسات الاجتماعية', 'تكنولوجيا المعلومات', 'المهارات المهنية', 'التربية الدينية'],
  '5-primary': ['اللغة العربية', 'اللغة الإنجليزية', 'الالرياضيات', 'العلوم', 'الدراسات الاجتماعية', 'تكنولوجيا المعلومات', 'المهارات المهنية', 'التربية الدينية'],
  '6-primary': ['اللغة العربية', 'اللغة الإنجليزية', 'الرياضيات', 'العلوم', 'الدراسات الاجتماعية', 'تكنولوجيا المعلومات', 'المهارات المهنية', 'التربية الدينية'],
  '1-preparatory': ['اللغة العربية', 'اللغة الإنجليزية', 'الرياضيات', 'العلوم', 'الدراسات الاجتماعية', 'التربية الدينية'],
  '2-preparatory': ['اللغة العربية', 'اللغة الإنجليزية', 'الرياضيات', 'العلوم', 'الدراسات الاجتماعية', 'التربية الدينية'],
  '3-preparatory': ['اللغة العربية', 'اللغة الإنجليزية', 'الرياضيات', 'العلوم', 'الدراسات الاجتماعية', 'التربية الدينية'],
  '1-secondary': ['اللغة العربية', 'اللغة الإنجليزية', 'اللغة الثانية', 'الرياضيات', 'الفيزياء', 'الكيمياء', 'الأحياء', 'التاريخ', 'الجغرافيا', 'الفلسفة'],
  '2-secondary': ['اللغة العربية', 'اللغة الإنجليزية', 'اللغة الثانية', 'الرياضيات', 'الفيزياء', 'الكيمياء', 'الأحياء', 'التاريخ', 'الجغرافيا', 'الفلسفة', 'علم النفس'],
  '3-secondary': ['اللغة العربية', 'اللغة الإنجليزية', 'اللغة الثانية', 'الرياضيات البحتة', 'الرياضيات التطبيقية', 'الفيزياء', 'الكيمياء', 'الأحياء', 'التاريخ', 'الجغرافيا', 'الفلسفة', 'علم النفس'],
};

interface Folder {
  id: number;
  name: string;
  teacherId: number;
  grade: string;
  createdAt: string;
  itemCount: number;
}

interface TeacherInfo {
  id: number;
  name: string;
  subjects: string;
  averageRating: number;
  totalStudents: number;
}

interface Subscription {
  id: number;
  folderId: number;
  isActive: boolean;
}

export function StudentDashboard() {
  const { user, logout, refreshUser } = useAuth();
  const router = useRouter();
  const [folders, setFolders] = useState<Folder[]>([]);
  const [teachersInfo, setTeachersInfo] = useState<Map<number, TeacherInfo>>(new Map());
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('folders');
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [showProfile, setShowProfile] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [showSubscribeToTeacher, setShowSubscribeToTeacher] = useState(false);
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [sortBy, setSortBy] = useState('all');
  const [filterTeacher, setFilterTeacher] = useState('all');
  const [filterSubject, setFilterSubject] = useState('all');
  const [filteredFolders, setFilteredFolders] = useState<Folder[]>([]);

  useEffect(() => {
    fetchFolders();
    fetchSubscriptions();
    refreshUser();
  }, [user?.id]);

  const fetchFolders = async () => {
    try {
      const response = await fetch('/api/lesson-folders');
      if (response.ok) {
        const data = await response.json();
        const studentGradeFolders = data.filter((f: Folder) => f.grade === user?.grade);
        setFolders(studentGradeFolders);

        const teacherIds = Array.from(new Set(studentGradeFolders.map((f: Folder) => f.teacherId)));
        await fetchTeachersInfo(teacherIds as number[]);
      }
    } catch (error) {
      console.error('Error fetching folders:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubscriptions = async () => {
    try {
      const response = await fetch('/api/subscriptions/check');
      if (response.ok) {
        const data = await response.json();
        setSubscriptions(data);
      }
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
    }
  };

  const fetchTeachersInfo = async (ids: number[]) => {
    try {
      const infoMap = new Map();
      await Promise.all(ids.map(async (id) => {
        const response = await fetch(`/api/users/${id}`);
        if (response.ok) {
          const data = await response.json();
          infoMap.set(id, {
            id: data.id,
            name: data.name,
            subjects: data.subjects || '',
            averageRating: data.averageRating || 0,
            totalStudents: data.totalStudents || 0
          });
        }
      }));
      setTeachersInfo(infoMap);
    } catch (error) {
      console.error('Error fetching teachers info:', error);
    }
  };

  useEffect(() => {
    let filtered = [...folders];

    if (filterTeacher !== 'all') {
      filtered = filtered.filter(f => f.teacherId.toString() === filterTeacher);
    }

    if (filterSubject !== 'all') {
      filtered = filtered.filter(f => {
        const teacherInfo = teachersInfo.get(f.teacherId);
        if (!teacherInfo?.subjects) return false;
        return teacherInfo.subjects.toLowerCase().includes(filterSubject.toLowerCase());
      });
    }

    if (sortBy === 'rating') {
      filtered.sort((a, b) => {
        const ratingA = teachersInfo.get(a.teacherId)?.averageRating || 0;
        const ratingB = teachersInfo.get(b.teacherId)?.averageRating || 0;
        return ratingB - ratingA;
      });
    } else if (sortBy === 'newest') {
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    setFilteredFolders(filtered);
  }, [sortBy, filterTeacher, filterSubject, folders, teachersInfo]);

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
      '3-secondary': 'الثالث الثانوي',
    };
    return labels[grade] || grade;
  };

  const isSubscribed = (folderId: number) => {
    return subscriptions.some(s => s.folderId === folderId && s.isActive);
  };

  const handleWhatsAppClick = (teacherInfo: TeacherInfo, hasSubscription: boolean) => {
    if (!hasSubscription) {
      toast.error('يجب الاشتراك أولاً للتواصل مع المعلم');
      return;
    }
    const message = encodeURIComponent(`مرحباً أستاذ ${teacherInfo.name}، أنا ${user?.name} من طلابك`);
    window.open(`https://wa.me/?text=${message}`, '_blank');
  };

  const availableSubjects = user?.grade ? SUBJECTS_BY_GRADE[user.grade] || [] : [];
  const uniqueTeachers = Array.from(teachersInfo.values());

  const handleBackFromView = () => {
    router.push('/dashboard');
    setShowStats(false);
    setShowSettings(false);
    setShowProfile(false);
  };

  if (showStats) {
    return <StudentStatsPage onBack={handleBackFromView} />;
  }

  if (showSettings) {
    return <StudentSettings onBack={handleBackFromView} />;
  }

  if (showProfile && user) {
    return (
      <div className="min-h-screen bg-[#1e1e1e] text-white">
        <main className="max-w-4xl mx-auto">
          <StudentProfileView
            studentId={user.id}
            onBack={handleBackFromView}
            studentData={{
              name: user.name,
              phone: user.phone || '',
              parentPhone: user.parentPhone,
              grade: user.grade || '',
              email: user.email || '',
              profileImage: user.profileImage,
            }}
          />
        </main>
      </div>
    );
  }

  if (selectedFolder) {
    return (
      <div className="min-h-screen bg-[#1e1e1e]">
        <StudentFolderView
          folder={selectedFolder}
          studentId={user?.id}
          onBack={() => setSelectedFolder(null)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1e1e1e]">
      {/* Fixed Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#252526]/95 backdrop-blur-md border-b border-[#3e3e42] shadow-xl">
        <div className="max-w-[1600px] mx-auto px-4 lg:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-shrink-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-[#007acc] flex items-center justify-center shadow-lg shadow-[#007acc]/20 shrink-0">
              <GraduationCap className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
            </div>
            {/* User Info - Fixed Visibility */}
            <div className="flex flex-col min-w-0 mr-1 sm:mr-0">
              <h1 className="text-[10px] sm:text-base font-black text-white truncate">معلمينك</h1>
              <div className="flex items-center gap-1 text-[9px] sm:text-xs font-bold uppercase tracking-wider text-gray-200">
                <span className="truncate max-w-[80px] sm:max-w-[150px]">{user?.name || 'طالب'}</span>
                <span className="text-[#007acc] font-black shrink-0">|</span>
                <span className="text-gray-400 shrink-0">{user?.grade ? getGradeLabel(user.grade) : '---'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <StudentNotificationBell studentId={user?.id!} />

            {/* Wallet & Subscribe - Refined position and colors */}
            <div className="flex items-center bg-[#1e1e1e] rounded-full border border-[#3e3e42] p-1 shadow-inner h-9 px-1">
              <div
                className="flex items-center gap-2 px-2 h-7 rounded-full hover:bg-yellow-500/10 transition-all cursor-pointer relative group/wallet shrink"
                onClick={() => setShowWalletModal(true)}
              >
                <Wallet className="w-3.5 h-3.5 text-yellow-500" />
                <span className="text-[12px] font-black text-yellow-500 truncate">{user?.walletBalance || 0} ج.م</span>
              </div>
              <div className="w-[1px] h-3 bg-[#3e3e42] mx-0.5" />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSubscribeToTeacher(true)}
                className="bg-[#007acc]/10 text-[#007acc] hover:bg-[#007acc]/20 rounded-full w-7 h-7 p-0 transition-all active:scale-95"
              >
                <UserPlus className="w-3.5 h-3.5" />
              </Button>
            </div>

            <div className="flex items-center">
              <div className="flex items-center bg-[#1e1e1e] rounded-xl border border-[#3e3e42] overflow-hidden ml-1 sm:ml-2">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => router.push(`/profiles/${user?.id}`)}
                  className="text-gray-400 hover:text-white hover:bg-[#3e3e42] rounded-none h-8 w-8 overflow-hidden relative group border-r border-[#3e3e42]"
                >
                  {user?.profileImage ? (
                    <img src={user.profileImage} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <UserCircle className="w-5 h-5 transition-all group-hover:scale-110" />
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
                  className="text-gray-400 hover:text-[#007acc] hover:bg-[#3e3e42] rounded-none h-8 w-8 flex items-center justify-center transition-colors"
                  title="نسخ رابط الملف الشخصي"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </Button>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setShowSettings(true)} className="text-gray-400 hover:text-white hover:bg-[#3e3e42] rounded-xl h-8 w-8 hidden md:flex">
                <Settings className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => logout()} className="text-red-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl h-8 w-8">
                <LogOut className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1600px] mx-auto p-4 lg:p-8 space-y-4 pt-20 pb-8 sm:pb-32">
        {/* Separator Line */}
        <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#3e3e42] to-transparent mt-4" />
        {/* Desktop Tab Bar - Centered */}
        <div className="hidden sm:flex justify-center w-full mb-4">
          <div className="flex flex-wrap items-center justify-center gap-3 p-2 bg-[#2d2d30] border border-[#3e3e42] rounded-2xl shadow-2xl max-w-full">
            {[
              { id: 'folders', label: 'المواد', icon: FolderOpen, color: 'text-[#007acc]', bg: 'bg-[#007acc]/10', border: 'border-[#007acc]/20' },
              { id: 'homework', label: 'الواجبات', icon: ClipboardList, color: 'text-orange-400', bg: 'bg-orange-400/10', border: 'border-orange-400/20' },
              { id: 'summaries', label: 'الملخصات', icon: Sparkles, color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/20' },
              { id: 'flashcards', label: 'البطاقات', icon: Library, color: 'text-pink-400', bg: 'bg-pink-400/10', border: 'border-pink-400/20' },
              { id: 'schedule', label: 'الجدول', icon: Calendar, color: 'text-orange-400', bg: 'bg-orange-400/10', border: 'border-orange-400/20' },
              { id: 'referral', label: 'المكافآت', icon: Gift, color: 'text-cyan-400', bg: 'bg-cyan-400/10', border: 'border-cyan-400/20' },
              { id: 'shop', label: 'المتجر', icon: ShoppingBag, color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all group hover:scale-105 min-w-[80px] lg:min-w-[100px] h-20 lg:h-24 ${activeTab === item.id
                  ? 'bg-[#007acc] border-[#007acc] text-white shadow-xl shadow-[#007acc]/20'
                  : 'bg-[#252526] border-[#3e3e42] text-gray-400 hover:bg-[#3e3e42] hover:text-white'
                  }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${activeTab === item.id ? 'bg-white/20 border-white/30' : 'bg-[#2d2d30] border-[#3e3e42] group-hover:bg-[#3e3e42]'
                  }`}>
                  <item.icon className={`w-4 h-4 ${activeTab === item.id ? 'text-white' : item.color}`} />
                </div>
                <span className="text-[10px] lg:text-xs font-black tracking-wide whitespace-nowrap">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Separator Line Top */}
        <div className="hidden sm:block w-full h-[1px] bg-gradient-to-r from-transparent via-[#3e3e42] to-transparent my-2" />

        {activeTab === 'folders' && (
          <div className="space-y-6 animate-in fade-in duration-500">
            {/* Filter Bar */}
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-white hidden xs:block">المواد الدراسية</h2>
                <div className="flex flex-wrap gap-3">
                  {/* Teacher Filter */}
                  <Select value={filterTeacher} onValueChange={setFilterTeacher}>
                    <SelectTrigger className="w-[130px] bg-[#252526] border-[#3e3e42] rounded-xl h-10 text-xs font-bold hover:border-[#007acc]/50 transition-colors">
                      <User className="w-3.5 h-3.5 ml-2 text-[#007acc]" />
                      <SelectValue placeholder="المعلمون" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#252526] border-[#3e3e42]">
                      <SelectItem value="all">كل المعلمين</SelectItem>
                      {uniqueTeachers.map(teacher => (
                        <SelectItem key={teacher.id} value={teacher.id.toString()}>{teacher.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Sort Filter */}
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-[110px] bg-[#252526] border-[#3e3e42] rounded-xl h-10 text-xs font-bold hover:border-[#007acc]/50 transition-colors">
                      <Filter className="w-3.5 h-3.5 ml-2 text-[#007acc]" />
                      <SelectValue placeholder="الترتيب" />
                    </SelectTrigger>
                    <SelectContent className="bg-[#252526] border-[#3e3e42]">
                      <SelectItem value="all">تلقائي</SelectItem>
                      <SelectItem value="rating">بالتقييم</SelectItem>
                      <SelectItem value="newest">الأحدث</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            {/* Separator Line */}
            {/* Mobile Tab Navigation - Positioned after filters */}
            <div className="sm:hidden flex items-center justify-start gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-2 px-2">
              {[
                { id: 'folders', label: 'المواد', icon: FolderOpen, color: 'text-[#007acc]' },
                { id: 'homework', label: 'الواجبات', icon: ClipboardList, color: 'text-orange-400' },
                { id: 'summaries', label: 'الملخصات', icon: Sparkles, color: 'text-purple-400' },
                { id: 'flashcards', label: 'البطاقات', icon: Library, color: 'text-pink-400' },
                { id: 'schedule', label: 'الجدول', icon: Calendar, color: 'text-orange-400' },
                { id: 'shop', label: 'المتجر', icon: ShoppingBag, color: 'text-emerald-400' },
                { id: 'referral', label: 'الهدايا', icon: Gift, color: 'text-cyan-400' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`flex flex-col items-center justify-center gap-2 p-3 rounded-xl border transition-all min-w-[80px] h-20 ${activeTab === item.id
                    ? 'bg-[#007acc] border-[#007acc] text-white shadow-lg shadow-[#007acc]/20'
                    : 'bg-[#252526] border-[#3e3e42] text-gray-400'
                    }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${activeTab === item.id ? 'bg-white/20' : 'bg-[#1e1e1e]'}`}>
                    <item.icon className={`w-4 h-4 ${activeTab === item.id ? 'text-white' : item.color}`} />
                  </div>
                  <span className="text-[10px] font-bold whitespace-nowrap">{item.label}</span>
                </button>
              ))}
            </div>

            {/* Separator Line */}
            <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-[#3e3e42] to-transparent mt-4" />

            {loading ? (
              <div className="flex items-center justify-center py-24">
                <Loader2 className="w-10 h-10 animate-spin text-[#007acc]" />
              </div>
            ) : filteredFolders.length === 0 ? (
              <Card className="p-12 text-center bg-[#252526] border-2 border-dashed border-[#3e3e42] rounded-[2rem]">
                <FolderOpen className="w-16 h-16 text-gray-700 mx-auto mb-4" />
                <h3 className="text-xl font-black text-white mb-2">لا توجد مواد دراسية حالياً</h3>
                <p className="text-gray-500 max-w-xs mx-auto">سيظهر محتوى المعلمين الذين تتابعهم هنا</p>
              </Card>
            ) : (
              <div className="flex flex-col gap-4">
                {filteredFolders.map((folder) => {
                  const teacherInfo = teachersInfo.get(folder.teacherId);
                  const hasSubscription = isSubscribed(folder.id);
                  const defaultCover = "https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/object/public/project-uploads/8d99043c-25ea-4e96-aa89-af09482cbae3/generated_images/modern-educational-background-physics-chemistry-ma-4e4f2d7a-20251218152010.jpg";
                  const coverImage = (folder as any).coverImage || defaultCover;

                  return (
                    <Card
                      key={folder.id}
                      onClick={() => setSelectedFolder(folder)}
                      className="group relative overflow-hidden bg-[#252526] border-[#3e3e42] hover:border-[#007acc]/50 transition-all duration-300 rounded-2xl shadow-lg hover:shadow-[#007acc]/10 cursor-pointer"
                    >
                      <div className="flex flex-col sm:flex-row gap-4 p-4">
                        {/* Image Section - Matched with lesson cards */}
                        <div className="w-full sm:w-64 h-48 sm:h-40 shrink-0 relative rounded-xl overflow-hidden bg-[#1e1e1e]">
                          <img
                            src={coverImage}
                            alt={folder.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                          {/* Floating Badges */}
                          <div className="absolute top-2 right-2 flex flex-col gap-2">
                            {hasSubscription ? (
                              <span className="px-2 py-1 bg-green-500 text-white text-[10px] font-bold rounded-lg shadow-lg flex items-center gap-1">
                                <Check className="w-3 h-3" />
                                مشترك
                              </span>
                            ) : (
                              <span className="px-2 py-1 bg-[#007acc] text-white text-[10px] font-bold rounded-lg shadow-lg flex items-center gap-1">
                                <Sparkles className="w-3 h-3" />
                                متاح
                              </span>
                            )}
                          </div>

                          {/* Teacher Badge Bottom - Over Image */}
                          <div className="absolute bottom-2 left-2 flex items-center gap-2 bg-black/40 backdrop-blur-md px-2 py-1 rounded-lg border border-white/10">
                            {teacherInfo?.name ? (
                              <div className="w-5 h-5 rounded-full bg-[#007acc] text-white flex items-center justify-center text-[10px] font-black">
                                {teacherInfo.name.charAt(0)}
                              </div>
                            ) : <User className="w-4 h-4 text-white" />}
                            <span className="text-[10px] font-bold text-white truncate max-w-[100px]">
                              {teacherInfo?.name}
                            </span>
                          </div>
                        </div>

                        {/* Content Section - Matched with lesson cards */}
                        <div className="flex-1 min-w-0 flex flex-col pt-1">
                          <div className="flex items-start justify-between gap-4 mb-3">
                            <div className="space-y-1">
                              <h3 className="text-xl sm:text-2xl font-black text-white group-hover:text-[#007acc] transition-colors line-clamp-1">
                                {folder.name}
                              </h3>
                              <div className="flex items-center gap-3 text-gray-500 text-xs font-black uppercase tracking-wider">
                                <span className="flex items-center gap-1.5">
                                  <LayoutGrid className="w-3.5 h-3.5 text-[#007acc]" />
                                  {teacherInfo?.subjects || 'منهج عام'}
                                </span>
                                <span>•</span>
                                <span className="flex items-center gap-1.5">
                                  <BookOpen className="w-3.5 h-3.5 text-orange-400" />
                                  {folder.itemCount || 0} درس
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="mt-auto flex items-center justify-between">
                            <div className="flex items-center gap-2 text-xs font-bold text-[#007acc]">
                              <span className="group-hover:translate-x-[-4px] transition-transform duration-300">
                                {hasSubscription ? 'ابدأ الدراسة الآن' : 'اضغط للاشتراك في المادة'}
                              </span>
                              <ArrowRight className="w-4 h-4" />
                            </div>

                            {hasSubscription && (
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-9 w-9 rounded-xl border-[#3e3e42] text-gray-400 hover:text-green-400 hover:bg-green-400/5 hover:border-green-400/30 transition-all"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  teacherInfo && handleWhatsAppClick(teacherInfo, true);
                                }}
                              >
                                <MessageCircle className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'homework' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="p-12 text-center bg-[#252526] border-[#3e3e42] rounded-[2rem]">
              <ClipboardList className="w-16 h-16 text-orange-400/20 mx-auto mb-4" />
              <h3 className="text-xl font-black text-white mb-2">الواجبات والمهام</h3>
              <p className="text-gray-500 max-w-xs mx-auto">سيتم عرض جميع الواجبات الموكلة إليك هنا قريباً</p>
            </Card>
          </div>
        )}

        {activeTab === 'summaries' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="p-12 text-center bg-[#252526] border-[#3e3e42] rounded-[2rem]">
              <Sparkles className="w-16 h-16 text-purple-400/20 mx-auto mb-4" />
              <h3 className="text-xl font-black text-white mb-2">الملخصات الذكية</h3>
              <p className="text-gray-500 max-w-xs mx-auto">الملخصات والمراجعات النهائية ستتوفر هنا</p>
            </Card>
          </div>
        )}

        {activeTab === 'flashcards' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="p-12 text-center bg-[#252526] border-[#3e3e42] rounded-[2rem]">
              <Library className="w-16 h-16 text-pink-400/20 mx-auto mb-4" />
              <h3 className="text-xl font-black text-white mb-2">بطاقات الذاكرة</h3>
              <p className="text-gray-500 max-w-xs mx-auto">استخدم البطاقات الذكية للمراجعة السريعة وتثبيت المعلومات</p>
            </Card>
          </div>
        )}

        {activeTab === 'schedule' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <StudentScheduleView userId={user?.id!} />
          </div>
        )}

        {activeTab === 'shop' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <StudentShop teacherId={user?.id} />
          </div>
        )}

        {activeTab === 'referral' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <ReferralSystem userId={user?.id!} userName={user?.name || ''} />
          </div>
        )}
      </main>


      <SubscribeToTeacherModal
        isOpen={showSubscribeToTeacher}
        onClose={() => setShowSubscribeToTeacher(false)}
        studentId={user?.id!}
        studentName={user?.name || ''}
        studentPhone={user?.phone || ''}
        studentGrade={user?.grade || ''}
        onSuccess={() => {
          fetchFolders();
          setShowSubscribeToTeacher(false);
        }}
      />

      <WalletModal
        isOpen={showWalletModal}
        onClose={() => setShowWalletModal(false)}
        userId={user?.id!}
        currentBalance={user?.walletBalance || 0}
        onSuccess={() => {
          refreshUser();
        }}
      />
    </div>
  );
}
