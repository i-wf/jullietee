"use client";

import { Suspense, useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { GraduationCap, Home, User, Settings, LayoutDashboard, Crown, UserCircle, CreditCard } from 'lucide-react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';

function NavbarContent() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [scrolled, setScrolled] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  
  const currentView = searchParams.get('view');

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (pathname === '/') setActiveIndex(0);
    else if (pathname === '/dashboard') setActiveIndex(1);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (user && user.role === 'student') {
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchUnreadCount = async () => {
    try {
      const response = await fetch(`/api/notifications/unread-count?studentId=${user?.id}`);
      if (response.ok) {
        const data = await response.json();
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

    const isHomePage = pathname === '/';
    const isDashboardPage = pathname?.startsWith('/dashboard') || 
                            pathname?.startsWith('/admin-portal-secret') || 
                            pathname?.startsWith('/admin-view-only') ||
                            pathname?.startsWith('/teacher-checkout');

    if (isDashboardPage) return null;

    return (
      <>
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-[#1e1e1e]/80 backdrop-blur-2xl shadow-lg border-b border-[#3e3e42]' 
            : 'bg-transparent'
        }`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <button
                onClick={() => router.push('/')}
                className="flex items-center gap-2 hover:opacity-80 transition-all duration-300 group">
                <div className="w-8 h-8 rounded-lg bg-[#007acc] flex items-center justify-center shadow-lg group-hover:scale-110 transition-all duration-300 border border-[#007acc]/30">
                  <GraduationCap className="w-4 h-4 text-white" />
                </div>
                <span className="text-base font-black text-white">معلمينك</span>
              </button>

                <div className="flex items-center gap-3">
                  {user ? (
                    <div className="flex items-center gap-2">
                      <div className="hidden md:flex flex-col items-end">
                        <span className="text-xs font-black text-white">{user.name}</span>
                        <span className="text-[10px] text-gray-500 font-mono">ID: {user.id}</span>
                      </div>
                      {user.role === 'student' && (
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#252526] border border-[#3e3e42] text-[#007acc] text-sm font-bold">
                          <CreditCard className="w-3.5 h-3.5" />
                          <span>{user.walletBalance || 0} ج.م</span>
                        </div>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => router.push('/dashboard')}
                        className={`text-white hover:bg-white/10 gap-2 ${pathname === '/dashboard' ? 'bg-[#007acc]/10 text-[#007acc]' : ''}`}
                      >
                        <LayoutDashboard className="w-4 h-4 text-[#007acc]" />
                        <span className="hidden sm:inline">لوحة التحكم</span>
                      </Button>
                    </div>
                  ) : (

                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => router.push('/login')}
                      className="text-white hover:bg-white/10">
                      دخول
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => router.push('/register')}
                      className="bg-[#007acc] hover:bg-[#007acc]/90 text-white font-bold rounded-xl px-6 transition-all hover:scale-105">
                      ابدأ الآن
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </nav>

        {!isHomePage && <div className="h-16" />}
      </>
    );
}

export function Navbar() {
  return (
    <Suspense fallback={
      <nav className="fixed top-0 left-0 right-0 z-50 bg-transparent h-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="w-10 h-10 rounded-full bg-primary/20 animate-pulse" />
          </div>
        </div>
      </nav>
    }>
      <NavbarContent />
    </Suspense>
  );
}
