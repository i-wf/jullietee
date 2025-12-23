"use client";

import { BookOpen, Brain, Users, Sparkles, GraduationCap, LayoutDashboard } from 'lucide-react';
import React from 'react';

export function VSCBackground({ opacity = 0.03, showFloatingCards = false }: { opacity?: number, showFloatingCards?: boolean }) {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none bg-[#1e1e1e]">
      {/* Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-10" 
        style={{ 
          backgroundImage: 'radial-gradient(#3e3e42 1px, transparent 1px)', 
          backgroundSize: '40px 40px' 
        }} 
      />
      
      {/* Background Cards Pattern */}
      <div 
        className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-12 p-12 transform -rotate-12 scale-125 transition-opacity duration-1000"
        style={{ opacity: showFloatingCards ? opacity * 2 : opacity }}
      >
        {Array.from({ length: 24 }).map((_, i) => {
          const icons = [BookOpen, Brain, Users, Sparkles, GraduationCap, LayoutDashboard];
          const Icon = icons[i % icons.length];
          
          return (
            <div 
              key={i} 
              className="h-[400px] rounded-[3rem] bg-[#252526] border-4 border-[#3e3e42] shadow-2xl relative overflow-hidden group/bgcard"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-[#007acc]/10 to-transparent" />
              <div className="absolute top-10 left-10 w-20 h-20 rounded-3xl bg-[#1e1e1e] border-2 border-[#3e3e42] flex items-center justify-center">
                <Icon className="w-10 h-10 text-[#007acc]" />
              </div>
              <div className="absolute bottom-10 right-10 w-32 h-4 bg-[#3e3e42]/20 rounded-full" />
              <div className="absolute bottom-20 right-10 w-48 h-4 bg-[#3e3e42]/20 rounded-full" />
            </div>
          );
        })}
      </div>

      {/* Hero Floating Cards Design - SYMMETRICAL ACROSS PAGES */}
      {showFloatingCards && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-60">
          {/* Top Left Card */}
          <div className="absolute top-[5%] left-[-5%] w-80 h-[500px] bg-[#252526] border-4 border-[#3e3e42] rounded-[4rem] rotate-12 shadow-[0_0_50px_rgba(0,0,0,0.5)] flex flex-col p-8 gap-6 group/float">
            <div className="w-16 h-16 rounded-2xl bg-[#1e1e1e] border-2 border-[#3e3e42] flex items-center justify-center">
              <Sparkles className="w-8 h-8 text-[#007acc]" />
            </div>
            <div className="space-y-3">
              <div className="w-48 h-4 bg-[#3e3e42]/40 rounded-full" />
              <div className="w-32 h-4 bg-[#3e3e42]/20 rounded-full" />
            </div>
            <div className="mt-auto flex gap-2">
              <div className="w-10 h-10 rounded-full bg-[#007acc]/20 border border-[#007acc]/30" />
              <div className="w-10 h-10 rounded-full bg-[#3e3e42]/20" />
            </div>
          </div>

          {/* Bottom Right Card */}
          <div className="absolute bottom-[-10%] right-[-5%] w-96 h-[600px] bg-[#2d2d30] border-4 border-[#3e3e42] rounded-[5rem] -rotate-12 shadow-[0_0_60px_rgba(0,0,0,0.6)] flex flex-col p-10 gap-8">
            <div className="flex justify-between items-start">
              <div className="w-20 h-20 rounded-3xl bg-[#1e1e1e] border-2 border-[#3e3e42] flex items-center justify-center">
                <Brain className="w-10 h-10 text-[#007acc]" />
              </div>
              <div className="w-12 h-12 rounded-full bg-[#007acc]/10 border border-[#007acc]/20" />
            </div>
            <div className="space-y-4">
              <div className="w-full h-6 bg-[#3e3e42]/40 rounded-full" />
              <div className="w-3/4 h-6 bg-[#3e3e42]/20 rounded-full" />
              <div className="w-1/2 h-6 bg-[#3e3e42]/10 rounded-full" />
            </div>
          </div>

          {/* Side Floating Element 1 */}
          <div className="absolute top-[40%] right-[5%] w-64 h-80 bg-[#252526] border-4 border-[#3e3e42] rounded-[3rem] rotate-6 blur-[0.5px] shadow-2xl opacity-80 flex flex-col p-6 gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#1e1e1e] border border-[#3e3e42] flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-[#007acc]" />
            </div>
            <div className="w-full h-32 bg-[#1e1e1e] rounded-2xl border border-[#3e3e42]/50" />
          </div>

          {/* Side Floating Element 2 */}
          <div className="absolute bottom-[10%] left-[10%] w-72 h-96 bg-[#2d2d30] border-4 border-[#3e3e42] rounded-[3.5rem] -rotate-6 blur-[0.5px] shadow-2xl opacity-80 flex flex-col p-8 gap-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#007acc]" />
              <div className="w-24 h-3 bg-[#3e3e42] rounded-full" />
            </div>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="h-20 bg-[#1e1e1e] rounded-xl border border-[#3e3e42]" />
              <div className="h-20 bg-[#1e1e1e] rounded-xl border border-[#3e3e42]" />
            </div>
          </div>
          
          {/* Central Glow to highlight content */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-[#007acc]/15 rounded-full blur-[180px]" />
        </div>
      )}

      {/* Visual Depth Glows */}
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[#007acc]/5 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-[700px] h-[700px] bg-[#007acc]/5 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: '1s' }} />
    </div>
  );
}
