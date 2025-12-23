"use client";
import { motion } from 'framer-motion';
import { useMemo, useEffect, useState } from 'react';

const FlipCard = ({ 
  delay = 0, 
  x, 
  y, 
  index 
}: { 
  delay: number; 
  x: number; 
  y: number; 
  index: number;
}) => {
  const colors = [
    'from-sky-300/70 to-sky-500/50 border-sky-300/60',
    'from-cyan-300/70 to-cyan-500/50 border-cyan-300/60',
    'from-blue-300/70 to-blue-500/50 border-blue-300/60',
    'from-teal-300/60 to-teal-500/40 border-teal-300/50',
    'from-sky-200/60 to-sky-400/40 border-sky-200/50',
    'from-cyan-200/60 to-cyan-400/40 border-cyan-200/50',
    'from-blue-200/60 to-blue-400/40 border-blue-200/50',
  ];
  
  const color = colors[index % colors.length];
  const width = 60 + Math.random() * 40;
  const height = 100 + Math.random() * 60;

  return (
    <motion.div
      className={`absolute rounded-lg bg-gradient-to-br ${color} border-2 backdrop-blur-sm shadow-xl`}
      style={{
        width: width,
        height: height,
        left: `${x}%`,
        top: `${y}%`,
        transformStyle: 'preserve-3d',
      }}
      initial={{ 
        opacity: 0, 
        rotateY: -90,
        rotateX: 20,
        scale: 0.5,
      }}
      animate={{ 
        opacity: [0.4, 0.8, 0.6, 0.8, 0.4],
        rotateY: [-20, 20, -10, 15, -20],
        rotateX: [10, -5, 15, -10, 10],
        rotateZ: [-5, 5, -3, 3, -5],
        z: [0, 50, 20, 40, 0],
      }}
      transition={{
        duration: 8 + delay * 2,
        delay: delay,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-lg" />
      <div className="absolute top-2 left-2 right-2 h-1 bg-white/30 rounded-full" />
      <div className="absolute top-5 left-2 right-4 h-0.5 bg-white/20 rounded-full" />
      <div className="absolute top-7 left-2 right-6 h-0.5 bg-white/15 rounded-full" />
    </motion.div>
  );
};

const CardStack = ({ 
  baseX, 
  baseY, 
  count = 4,
  stackIndex 
}: { 
  baseX: number; 
  baseY: number; 
  count?: number;
  stackIndex: number;
}) => {
  return (
    <motion.div
      className="absolute"
      style={{
        left: `${baseX}%`,
        top: `${baseY}%`,
        transformStyle: 'preserve-3d',
        perspective: '1000px',
      }}
      initial={{ opacity: 0, x: -100 }}
      animate={{ 
        opacity: 1, 
        x: 0,
        rotateY: [0, 10, -5, 0],
      }}
      transition={{
        duration: 15,
        delay: stackIndex * 0.3,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <FlipCard 
          key={i} 
          delay={i * 0.5 + stackIndex * 0.2} 
          x={i * 8} 
          y={i * -15}
          index={stackIndex * count + i}
        />
      ))}
    </motion.div>
  );
};

const GlowEffect = () => {
  return (
    <>
      <motion.div
        className="absolute w-[600px] h-[600px] rounded-full bg-sky-400/30 blur-[120px]"
        style={{ left: '10%', top: '20%' }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.4, 0.6, 0.4],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className="absolute w-[500px] h-[500px] rounded-full bg-cyan-400/25 blur-[100px]"
        style={{ right: '10%', bottom: '20%' }}
        animate={{
          scale: [1.1, 0.9, 1.1],
          opacity: [0.35, 0.5, 0.35],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className="absolute w-[400px] h-[400px] rounded-full bg-blue-400/25 blur-[80px]"
        style={{ left: '50%', top: '50%', transform: 'translate(-50%, -50%)' }}
        animate={{
          scale: [0.9, 1.15, 0.9],
          opacity: [0.3, 0.45, 0.3],
        }}
        transition={{
          duration: 12,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </>
  );
};

const Scene3D = () => {
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  const cardStacks = useMemo(() => [
    { baseX: -5, baseY: 30, count: 5, stackIndex: 0 },
    { baseX: 5, baseY: 50, count: 4, stackIndex: 1 },
    { baseX: -10, baseY: 70, count: 6, stackIndex: 2 },
    { baseX: 80, baseY: 25, count: 5, stackIndex: 3 },
    { baseX: 85, baseY: 45, count: 4, stackIndex: 4 },
    { baseX: 75, baseY: 65, count: 5, stackIndex: 5 },
    { baseX: 90, baseY: 80, count: 3, stackIndex: 6 },
  ], []);

  if (!mounted) {
    return (
      <div className="w-full h-full relative overflow-hidden bg-gradient-to-br from-sky-100 via-cyan-50 to-blue-100 dark:from-slate-900 dark:via-sky-950 dark:to-slate-900" />
    );
  }

  return (
    <div 
      className="w-full h-full relative overflow-hidden" 
      style={{ 
        perspective: '2000px',
        background: 'linear-gradient(135deg, #e0f2fe 0%, #cffafe 25%, #e0f7fa 50%, #bae6fd 75%, #e0f2fe 100%)'
      }}
    >
      <div className="dark:hidden absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-sky-200/40 via-transparent to-transparent" />
      <div className="hidden dark:block absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-cyan-900/30 via-transparent to-transparent" />
      
      <GlowEffect />
      
      <div 
        className="absolute inset-0"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {cardStacks.map((stack, i) => (
          <CardStack key={i} {...stack} />
        ))}
      </div>
      
      <div className="absolute inset-0 bg-gradient-to-r from-sky-100/60 via-transparent to-sky-100/60 dark:from-slate-900/80 dark:via-transparent dark:to-slate-900/80" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-white/40 dark:to-slate-900/60" />
    </div>
  );
};

export const Scene = () => {
  return <Scene3D />;
};
