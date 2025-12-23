"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { 
  Search, Star, Users, BookOpen, Video, Filter,
  TrendingUp, Award, MapPin, GraduationCap, Eye
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface MarketplaceCourse {
  id: number;
  teacherId: number;
  teacherName: string;
  teacherImage: string | null;
  folderName: string;
  description: string;
  grade: string;
  subject: string;
  price: number;
  rating: number;
  studentsCount: number;
  lessonsCount: number;
  coverImage: string | null;
  isFeatured: boolean;
}

export function TeacherMarketplace() {
  const [courses, setCourses] = useState<MarketplaceCourse[]>([]);
  const [filteredCourses, setFilteredCourses] = useState<MarketplaceCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [sortBy, setSortBy] = useState('popular');

  const grades = [
    { value: 'all', label: 'جميع المراحل' },
    { value: '4-primary', label: 'الصف الرابع الابتدائي' },
    { value: '5-primary', label: 'الصف الخامس الابتدائي' },
    { value: '6-primary', label: 'الصف السادس الابتدائي' },
    { value: '1-preparatory', label: 'الصف الأول الإعدادي' },
    { value: '2-preparatory', label: 'الصف الثاني الإعدادي' },
    { value: '3-preparatory', label: 'الصف الثالث الإعدادي' },
    { value: '1-secondary', label: 'الصف الأول الثانوي' },
    { value: '2-secondary', label: 'الصف الثاني الثانوي' },
    { value: '3-secondary', label: 'الصف الثالث الثانوي' },
  ];

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    filterAndSortCourses();
  }, [courses, searchQuery, gradeFilter, subjectFilter, sortBy]);

  const fetchCourses = async () => {
    try {
      const response = await fetch('/api/marketplace-courses');
      if (response.ok) {
        const data = await response.json();
        setCourses(data);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortCourses = () => {
    let filtered = [...courses];

    if (searchQuery) {
      filtered = filtered.filter(
        course =>
          course.teacherName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          course.folderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          course.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (gradeFilter !== 'all') {
      filtered = filtered.filter(course => course.grade === gradeFilter);
    }

    if (subjectFilter !== 'all') {
      filtered = filtered.filter(course => course.subject === subjectFilter);
    }

    switch (sortBy) {
      case 'popular':
        filtered.sort((a, b) => b.studentsCount - a.studentsCount);
        break;
      case 'rating':
        filtered.sort((a, b) => b.rating - a.rating);
        break;
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'recent':
        filtered.sort((a, b) => b.id - a.id);
        break;
    }

    setFilteredCourses(filtered);
  };

  const handleCourseClick = (teacherId: number, folderId: number) => {
    window.location.href = `/dashboard?teacher=${teacherId}&folder=${folderId}`;
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Card key={i} className="p-4 animate-pulse">
              <div className="aspect-video bg-muted rounded-lg mb-4" />
              <div className="h-6 bg-muted rounded mb-2" />
              <div className="h-4 bg-muted rounded w-2/3" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2 flex items-center gap-3">
            <GraduationCap className="w-10 h-10 text-primary" />
            سوق الدورات التعليمية
          </h1>
          <p className="text-muted-foreground text-lg">
            اكتشف أفضل المعلمين والدورات في جميع المواد والمراحل الدراسية
          </p>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="md:col-span-2">
            <div className="relative">
              <Search className="absolute right-3 top-3 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="ابحث عن معلم أو دورة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
          </div>

          <Select value={gradeFilter} onValueChange={setGradeFilter}>
            <SelectTrigger>
              <SelectValue placeholder="المرحلة الدراسية" />
            </SelectTrigger>
            <SelectContent>
              {grades.map(grade => (
                <SelectItem key={grade.value} value={grade.value}>
                  {grade.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger>
              <SelectValue placeholder="ترتيب حسب" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="popular">الأكثر شهرة</SelectItem>
              <SelectItem value="rating">الأعلى تقييماً</SelectItem>
              <SelectItem value="price-low">السعر (الأقل)</SelectItem>
              <SelectItem value="price-high">السعر (الأعلى)</SelectItem>
              <SelectItem value="recent">الأحدث</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Featured Courses */}
        {filteredCourses.some(c => c.isFeatured) && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-foreground mb-4 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-yellow-500" />
              دورات مميزة
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredCourses
                .filter(c => c.isFeatured)
                .slice(0, 2)
                .map(course => (
                  <Card
                    key={course.id}
                    className="overflow-hidden hover:shadow-xl transition-all cursor-pointer border-2 border-yellow-500/30 bg-gradient-to-br from-yellow-500/5 to-orange-500/5"
                    onClick={() => handleCourseClick(course.teacherId, course.id)}
                  >
                    <div className="relative">
                      <div className="aspect-video bg-gradient-to-br from-yellow-500 to-orange-500">
                        {course.coverImage ? (
                          <img
                            src={course.coverImage}
                            alt={course.folderName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <BookOpen className="w-16 h-16 text-white/50" />
                          </div>
                        )}
                      </div>
                      <Badge className="absolute top-3 right-3 bg-yellow-500 text-white">
                        <Award className="w-3 h-3 ml-1" />
                        مميز
                      </Badge>
                    </div>
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          {course.teacherImage ? (
                            <img
                              src={course.teacherImage}
                              alt={course.teacherName}
                              className="w-12 h-12 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                              <GraduationCap className="w-6 h-6 text-primary" />
                            </div>
                          )}
                          <div>
                            <h3 className="font-bold text-lg text-foreground">{course.folderName}</h3>
                            <p className="text-sm text-muted-foreground">{course.teacherName}</p>
                          </div>
                        </div>
                        <div className="text-left">
                          <p className="text-2xl font-bold text-primary">{course.price} ج.م</p>
                          <p className="text-xs text-muted-foreground">شهرياً</p>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                        {course.description}
                      </p>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1 text-yellow-500">
                          <Star className="w-4 h-4 fill-current" />
                          <span className="font-bold">{course.rating.toFixed(1)}</span>
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Users className="w-4 h-4" />
                          <span>{course.studentsCount} طالب</span>
                        </div>
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Video className="w-4 h-4" />
                          <span>{course.lessonsCount} درس</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
            </div>
          </div>
        )}

        {/* All Courses */}
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-4">
            جميع الدورات ({filteredCourses.length})
          </h2>
          {filteredCourses.length === 0 ? (
            <Card className="p-12 text-center">
              <Search className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-bold text-foreground mb-2">لا توجد نتائج</h3>
              <p className="text-muted-foreground">جرّب تغيير خيارات البحث أو الفلاتر</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map(course => (
                <Card
                  key={course.id}
                  className="overflow-hidden hover:shadow-lg transition-all cursor-pointer group"
                  onClick={() => handleCourseClick(course.teacherId, course.id)}
                >
                  <div className="relative">
                    <div className="aspect-video bg-gradient-to-br from-primary/20 to-purple-500/20 group-hover:scale-105 transition-transform">
                      {course.coverImage ? (
                        <img
                          src={course.coverImage}
                          alt={course.folderName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <BookOpen className="w-12 h-12 text-muted-foreground" />
                        </div>
                      )}
                    </div>
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                      <Eye className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-bold text-foreground group-hover:text-primary transition-colors">
                          {course.folderName}
                        </h3>
                        <p className="text-sm text-muted-foreground">{course.teacherName}</p>
                      </div>
                      <p className="text-xl font-bold text-primary">{course.price} ج.م</p>
                    </div>
                    <div className="flex items-center gap-3 text-sm mb-3">
                      <div className="flex items-center gap-1 text-yellow-500">
                        <Star className="w-3 h-3 fill-current" />
                        <span>{course.rating.toFixed(1)}</span>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Users className="w-3 h-3" />
                        <span>{course.studentsCount}</span>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Video className="w-3 h-3" />
                        <span>{course.lessonsCount}</span>
                      </div>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {grades.find(g => g.value === course.grade)?.label}
                    </Badge>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
