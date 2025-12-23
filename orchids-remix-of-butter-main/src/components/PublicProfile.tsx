"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    ArrowRight,
    Star,
    BookOpen,
    Users,
    Calendar,
    Video,
    BadgeCheck,
    Shield,
    Sparkles,
    UserCircle,
    MapPin,
    Mail,
    Phone,
    GraduationCap
} from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';

interface PublicProfileProps {
    userId: number;
}

interface Rating {
    id: number;
    rating: number;
    reviewText: string | null;
    studentId: number;
    createdAt: string;
}

interface Folder {
    id: number;
    name: string;
    grade: string;
    coverImage?: string;
}

interface UserInfo {
    id: number;
    name: string;
    role: string;
    grade: string | null;
    subjects: string | null;
    centerName: string | null;
    groupName: string | null;
    profileImage: string | null;
    heroImage: string | null;
    bio: string | null;
    introVideoUrl: string | null;
    createdAt: string;
}

export function PublicProfile({ userId }: PublicProfileProps) {
    const { user: currentUser } = useAuth();
    const [profileUser, setProfileUser] = useState<UserInfo | null>(null);
    const [ratings, setRatings] = useState<Rating[]>([]);
    const [folders, setFolders] = useState<Folder[]>([]);
    const [averageRating, setAverageRating] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProfileData();
    }, [userId]);

    const fetchProfileData = async () => {
        try {
            setLoading(true);
            const [userRes, ratingsRes, foldersRes] = await Promise.all([
                fetch(`/api/users?id=${userId}`),
                fetch(`/api/ratings?teacherId=${userId}&limit=50`),
                fetch(`/api/lesson-folders?teacherId=${userId}&limit=50`)
            ]);

            if (userRes.ok) {
                const userData = await userRes.json();
                setProfileUser(userData);
            }

            if (ratingsRes.ok) {
                const ratingsData = await ratingsRes.json();
                setRatings(ratingsData);
                if (ratingsData.length > 0) {
                    const total = ratingsData.reduce((sum: number, r: Rating) => sum + r.rating, 0);
                    setAverageRating(total / ratingsData.length);
                }
            }

            if (foldersRes.ok) {
                const foldersData = await foldersRes.json();
                setFolders(foldersData);
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
            toast.error('فشل تحميل بيانات الملف الشخصي');
        } finally {
            setLoading(false);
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

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#1e1e1e]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#007acc]"></div>
            </div>
        );
    }

    if (!profileUser) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#1e1e1e] text-white">
                <div className="text-center">
                    <h2 className="text-2xl font-bold mb-2">المستخدم غير موجود</h2>
                    <Button onClick={() => window.history.back()}>العودة</Button>
                </div>
            </div>
        );
    }

    const isTeacher = profileUser.role === 'teacher';
    const subjectsArray = profileUser.subjects ? profileUser.subjects.split(',').map(s => s.trim()) : [];

    return (
        <div className="min-h-screen bg-[#1e1e1e] text-white pb-20">
            {/* Hero Section */}
            <div className="relative h-[250px] sm:h-[350px] w-full">
                {profileUser.heroImage ? (
                    <Image
                        src={profileUser.heroImage}
                        alt="Cover"
                        fill
                        className="object-cover"
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-r from-[#007acc] to-[#005a9e]" />
                )}
                <div className="absolute inset-0 bg-black/30" />
            </div>

            {/* Profile Info Overlay */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-20 relative z-10">
                <div className="bg-[#252526] rounded-3xl p-6 sm:p-8 border border-[#3e3e42] shadow-2xl">
                    <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-end">
                        <div className="relative">
                            <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-3xl overflow-hidden border-4 border-[#007acc] shadow-xl bg-[#1e1e1e]">
                                {profileUser.profileImage ? (
                                    <Image
                                        src={profileUser.profileImage}
                                        alt={profileUser.name}
                                        fill
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-[#2d2d30]">
                                        <UserCircle className="w-20 h-20 text-gray-600" />
                                    </div>
                                )}
                            </div>
                            {isTeacher && (
                                <div className="absolute -bottom-2 -right-2 bg-[#007acc] p-2 rounded-xl border-4 border-[#252526]">
                                    <BadgeCheck className="w-6 h-6 text-white" />
                                </div>
                            )}
                        </div>

                        <div className="flex-1 space-y-2">
                            <div className="flex flex-wrap items-center gap-3">
                                <h1 className="text-2xl sm:text-4xl font-bold text-white">{profileUser.name}</h1>
                                <span className="px-3 py-1 rounded-full bg-[#007acc]/20 text-[#007acc] text-xs font-bold border border-[#007acc]/30">
                                    {isTeacher ? 'معلم معتمد' : 'طالب'}
                                </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-4 text-gray-400 text-sm">
                                {isTeacher && profileUser.centerName && (
                                    <div className="flex items-center gap-1.5">
                                        <Shield className="w-4 h-4 text-[#007acc]" />
                                        <span>{profileUser.centerName}</span>
                                    </div>
                                )}
                                {!isTeacher && profileUser.grade && (
                                    <div className="flex items-center gap-1.5">
                                        <GraduationCap className="w-4 h-4 text-[#007acc]" />
                                        <span>{getGradeLabel(profileUser.grade)}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-1.5">
                                    <Calendar className="w-4 h-4" />
                                    <span>انضم {new Date(profileUser.createdAt).toLocaleDateString('ar-EG')}</span>
                                </div>
                            </div>
                            {isTeacher && ratings.length > 0 && (
                                <div className="flex items-center gap-2 pt-2">
                                    <div className="flex gap-0.5">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <Star key={star} className={`w-4 h-4 ${star <= Math.round(averageRating) ? 'fill-yellow-500 text-yellow-500' : 'text-gray-600'}`} />
                                        ))}
                                    </div>
                                    <span className="text-yellow-500 font-bold">{averageRating.toFixed(1)}</span>
                                    <span className="text-gray-400 text-sm">({ratings.length} تقييم)</span>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-3 w-full sm:w-auto">
                            <Button className="flex-1 sm:flex-none bg-[#007acc] hover:bg-[#007acc]/90 text-white rounded-xl">
                                متابعة
                            </Button>
                            <Button variant="outline" className="flex-1 sm:flex-none bg-transparent border-[#3e3e42] text-white hover:bg-[#3e3e42] rounded-xl">
                                رسالة
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Sidebar Info */}
                <div className="space-y-6">
                    <Card className="p-6 bg-[#252526] border-[#3e3e42]">
                        <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-[#007acc]" />
                            عن {isTeacher ? 'المعلم' : 'الطالب'}
                        </h3>
                        <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
                            {profileUser.bio || 'لا توجد نبذة شخصية حتى الآن.'}
                        </p>
                    </Card>

                    {isTeacher && subjectsArray.length > 0 && (
                        <Card className="p-6 bg-[#252526] border-[#3e3e42]">
                            <h3 className="text-lg font-bold mb-4">المواد الدراسية</h3>
                            <div className="flex flex-wrap gap-2">
                                {subjectsArray.map((sub, i) => (
                                    <span key={i} className="px-3 py-1.5 rounded-lg bg-[#2d2d30] border border-[#3e3e42] text-sm text-[#007acc]">
                                        {sub}
                                    </span>
                                ))}
                            </div>
                        </Card>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <Card className="p-4 bg-[#252526] border-[#3e3e42] text-center">
                            <p className="text-2xl font-bold text-white">{isTeacher ? folders.length : '0'}</p>
                            <p className="text-xs text-gray-400 mt-1">{isTeacher ? 'دورة تدريبية' : 'دورات مشتركة'}</p>
                        </Card>
                        <Card className="p-4 bg-[#252526] border-[#3e3e42] text-center">
                            <p className="text-2xl font-bold text-white">{isTeacher ? ratings.length : '0'}</p>
                            <p className="text-xs text-gray-400 mt-1">{isTeacher ? 'تقييم' : 'إنجاز'}</p>
                        </Card>
                    </div>
                </div>

                {/* Right Column: Main Feed/Activity */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Intro Video for Teachers */}
                    {isTeacher && profileUser.introVideoUrl && (
                        <Card className="p-6 bg-[#252526] border-[#3e3e42] overflow-hidden">
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <Video className="w-5 h-5 text-[#007acc]" />
                                فيديو تعريفي
                            </h3>
                            <div className="rounded-2xl overflow-hidden aspect-video bg-black relative">
                                <video
                                    src={profileUser.introVideoUrl}
                                    controls
                                    className="w-full h-full object-contain"
                                />
                            </div>
                        </Card>
                    )}

                    {/* Teacher's Folders/Courses */}
                    {isTeacher && folders.length > 0 && (
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold flex items-center gap-2">
                                <BookOpen className="w-5 h-5 text-[#007acc]" />
                                المواد المتاحة
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                {folders.map((folder) => (
                                    <Card key={folder.id} className="bg-[#252526] border-[#3e3e42] overflow-hidden hover:border-[#007acc]/50 transition-all group">
                                        <div className="aspect-video relative overflow-hidden">
                                            {folder.coverImage ? (
                                                <Image src={folder.coverImage} alt={folder.name} fill className="object-cover group-hover:scale-110 transition-transform duration-500" />
                                            ) : (
                                                <div className="w-full h-full bg-[#2d2d30] flex items-center justify-center">
                                                    <BookOpen className="w-10 h-10 text-gray-600" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="p-4">
                                            <h4 className="font-bold text-white mb-1">{folder.name}</h4>
                                            <p className="text-xs text-gray-400">{getGradeLabel(folder.grade)}</p>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Recent Ratings for Teachers */}
                    {isTeacher && ratings.length > 0 && (
                        <div className="space-y-4">
                            <h3 className="text-xl font-bold flex items-center gap-2">
                                <Star className="w-5 h-5 text-yellow-500" />
                                آخر التقييمات
                            </h3>
                            <div className="space-y-4">
                                {ratings.slice(0, 5).map((rating) => (
                                    <Card key={rating.id} className="p-4 bg-[#252526] border-[#3e3e42]">
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex gap-0.5">
                                                {[1, 2, 3, 4, 5].map((s) => (
                                                    <Star key={s} className={`w-3 h-3 ${s <= rating.rating ? 'fill-yellow-500 text-yellow-500' : 'text-gray-600'}`} />
                                                ))}
                                            </div>
                                            <span className="text-[10px] text-gray-500">{new Date(rating.createdAt).toLocaleDateString('ar-EG')}</span>
                                        </div>
                                        {rating.reviewText && (
                                            <p className="text-sm text-gray-300 line-clamp-2">{rating.reviewText}</p>
                                        )}
                                    </Card>
                                ))}
                            </div>
                        </div>
                    )}

                    {!isTeacher && (
                        <div className="flex flex-col items-center justify-center py-20 text-gray-500 space-y-4">
                            <Users className="w-16 h-16 opacity-20" />
                            <p>هذا الملف الشخصي خاص بطالب.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
