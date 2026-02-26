import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../types';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  icon?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ children, className, title, icon }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className={cn(
      "bg-card-black border border-white/5 rounded-xl p-6 card-shadow",
      className
    )}
  >
    {(title || icon) && (
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-xs font-mono uppercase tracking-widest text-white/40">{title}</h3>
        <div className="text-gold/60">{icon}</div>
      </div>
    )}
    {children}
  </motion.div>
);

export const Badge: React.FC<{ children: React.ReactNode; variant?: 'gold' | 'outline' }> = ({ children, variant = 'outline' }) => (
  <span className={cn(
    "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tighter",
    variant === 'gold' ? "gold-gradient text-black" : "border border-gold/30 text-gold"
  )}>
    {children}
  </span>
);

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' }> = ({ 
  children, className, variant = 'primary', ...props 
}) => (
  <button 
    className={cn(
      "px-6 py-3 rounded-lg font-bold text-sm transition-all active:scale-95 disabled:opacity-50",
      variant === 'primary' && "gold-gradient text-black hover:brightness-110",
      variant === 'secondary' && "bg-white/5 text-white hover:bg-white/10 border border-white/10",
      variant === 'ghost' && "text-white/60 hover:text-white hover:bg-white/5",
      className
    )}
    {...props}
  >
    {children}
  </button>
);

export const ProgressRing: React.FC<{ 
  progress: number; 
  size?: number; 
  strokeWidth?: number; 
  label?: string;
  icon?: React.ReactNode;
}> = ({ progress, size = 60, strokeWidth = 4, label, icon }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (Math.min(progress, 1) * circumference);

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg className="transform -rotate-90" width={size} height={size}>
          <circle
            className="text-white/5"
            strokeWidth={strokeWidth}
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          <motion.circle
            className="text-gold"
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1, ease: "easeOut" }}
            strokeLinecap="round"
            stroke="currentColor"
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-gold/60">
          {icon}
        </div>
      </div>
      {label && <span className="text-[8px] font-mono uppercase tracking-widest text-white/40">{label}</span>}
    </div>
  );
};
