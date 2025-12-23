"use client";

import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  Search, Filter, X, User, GraduationCap, BookOpen, Calendar,
  Phone, Mail, MapPin, TrendingUp
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface SearchResult {
  type: 'user' | 'lesson' | 'folder';
  id: number;
  name: string;
  description: string;
  metadata: any;
}

export function AdvancedSearch() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState<'all' | 'users' | 'lessons' | 'folders'>('all');
  const [userRole, setUserRole] = useState('all');
  const [grade, setGrade] = useState('all');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    try {
      const params = new URLSearchParams({
        query: searchQuery,
        type: searchType,
        ...(userRole !== 'all' && { role: userRole }),
        ...(grade !== 'all' && { grade }),
      });

      const response = await fetch(`/api/search?${params}`);
      if (response.ok) {
        const data = await response.json();
        setResults(data);
      }
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const getResultIcon = (type: string) => {
    switch (type) {
      case 'user': return <User className="w-5 h-5" />;
      case 'lesson': return <BookOpen className="w-5 h-5" />;
      case 'folder': return <GraduationCap className="w-5 h-5" />;
      default: return <Search className="w-5 h-5" />;
    }
  };

  const getResultColor = (type: string) => {
    switch (type) {
      case 'user': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      case 'lesson': return 'text-green-500 bg-green-500/10 border-green-500/20';
      case 'folder': return 'text-purple-500 bg-purple-500/10 border-purple-500/20';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Search className="w-6 h-6 text-primary" />
            بحث متقدم
          </h2>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(!showFilters)}
            className="gap-2"
          >
            <Filter className="w-4 h-4" />
            فلاتر
          </Button>
        </div>

        {/* Main Search */}
        <div className="flex gap-2 mb-4">
          <Input
            placeholder="ابحث عن أي شيء... (مستخدمين، دروس، مجلدات)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-1"
          />
          <Button onClick={handleSearch} disabled={loading || !searchQuery.trim()}>
            <Search className="w-4 h-4 ml-2" />
            بحث
          </Button>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-secondary/50 rounded-lg mb-4">
            <div>
              <Label className="mb-2 block text-sm">نوع البحث</Label>
              <Select value={searchType} onValueChange={(v: any) => setSearchType(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">الكل</SelectItem>
                  <SelectItem value="users">المستخدمين</SelectItem>
                  <SelectItem value="lessons">الدروس</SelectItem>
                  <SelectItem value="folders">المجلدات</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-2 block text-sm">دور المستخدم</Label>
              <Select value={userRole} onValueChange={setUserRole}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">الكل</SelectItem>
                  <SelectItem value="student">طالب</SelectItem>
                  <SelectItem value="teacher">معلم</SelectItem>
                  <SelectItem value="owner">مالك</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-2 block text-sm">الصف الدراسي</Label>
              <Select value={grade} onValueChange={setGrade}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">الكل</SelectItem>
                  <SelectItem value="4-primary">الرابع الابتدائي</SelectItem>
                  <SelectItem value="5-primary">الخامس الابتدائي</SelectItem>
                  <SelectItem value="6-primary">السادس الابتدائي</SelectItem>
                  <SelectItem value="1-preparatory">الأول الإعدادي</SelectItem>
                  <SelectItem value="2-preparatory">الثاني الإعدادي</SelectItem>
                  <SelectItem value="3-preparatory">الثالث الإعدادي</SelectItem>
                  <SelectItem value="1-secondary">الأول الثانوي</SelectItem>
                  <SelectItem value="2-secondary">الثاني الثانوي</SelectItem>
                  <SelectItem value="3-secondary">الثالث الثانوي</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}

        {/* Quick Stats */}
        {results.length > 0 && (
          <div className="flex items-center gap-4 mb-4 text-sm">
            <span className="text-muted-foreground">
              <TrendingUp className="w-4 h-4 inline ml-1" />
              {results.length} نتيجة
            </span>
            <Badge variant="secondary">
              {results.filter(r => r.type === 'user').length} مستخدمين
            </Badge>
            <Badge variant="secondary">
              {results.filter(r => r.type === 'lesson').length} دروس
            </Badge>
            <Badge variant="secondary">
              {results.filter(r => r.type === 'folder').length} مجلدات
            </Badge>
          </div>
        )}
      </Card>

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-3">
          {results.map((result) => (
            <Card
              key={`${result.type}-${result.id}`}
              className="p-4 hover:shadow-lg transition-all cursor-pointer"
              onClick={() => {
                if (result.type === 'user') {
                  window.location.href = `/admin-portal-secret?view=user&id=${result.id}`;
                } else if (result.type === 'lesson') {
                  window.location.href = `/dashboard?lesson=${result.id}`;
                } else if (result.type === 'folder') {
                  window.location.href = `/dashboard?folder=${result.id}`;
                }
              }}
            >
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-lg ${getResultColor(result.type)} flex items-center justify-center flex-shrink-0`}>
                  {getResultIcon(result.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="font-bold text-foreground">{result.name}</h3>
                      <p className="text-sm text-muted-foreground">{result.description}</p>
                    </div>
                    <Badge variant="secondary">{result.type === 'user' ? 'مستخدم' : result.type === 'lesson' ? 'درس' : 'مجلد'}</Badge>
                  </div>
                  
                  {/* Metadata */}
                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    {result.metadata.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {result.metadata.phone}
                      </span>
                    )}
                    {result.metadata.grade && (
                      <span className="flex items-center gap-1">
                        <GraduationCap className="w-3 h-3" />
                        {result.metadata.grade}
                      </span>
                    )}
                    {result.metadata.createdAt && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {new Date(result.metadata.createdAt).toLocaleDateString('ar-EG')}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && searchQuery && results.length === 0 && (
        <Card className="p-12 text-center">
          <Search className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-bold text-foreground mb-2">لا توجد نتائج</h3>
          <p className="text-muted-foreground">جرّب البحث بكلمات مختلفة أو تغيير الفلاتر</p>
        </Card>
      )}
    </div>
  );
}
