"use client";

import { usePathname } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { useAuth } from '@/contexts/AuthContext';

export function ConditionalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user } = useAuth();
  
  const isAuthPage = pathname === '/login' || pathname === '/register';
  const isDashboardPage = pathname?.startsWith('/dashboard') || 
                          pathname?.startsWith('/admin-portal-secret') || 
                          pathname?.startsWith('/admin-view-only') ||
                          pathname?.startsWith('/teacher-checkout');

  
  const hideAll = isAuthPage || isDashboardPage;
  const hideFooter = hideAll;
  const hideNavbar = hideAll;

  if (hideNavbar && hideFooter) {
      return (
        <main className="flex-1">
          {children}
        </main>
      );
    }

    return (
      <>
        {!hideNavbar && <Navbar />}
        <main className="flex-1">
          {children}
        </main>
        {!hideFooter && <Footer />}
      </>
    );
}