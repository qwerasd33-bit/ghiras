import React from 'react';
import {
  Award,
  BookOpenCheck,
  Compass,
  Handshake,
  ShieldCheck,
  Sprout,
  Star,
  Sun,
  Trophy,
} from 'lucide-react';
import { BadgeId } from '../types/ghiras';

interface BadgeIconProps {
  badgeId: BadgeId;
  size?: number;
  className?: string;
}

export const BadgeIcon: React.FC<BadgeIconProps> = ({ badgeId, size = 22, className = '' }) => {
  switch (badgeId) {
    case 'honesty':
      return <Sun size={size} className={className} />;
    case 'trust':
      return <ShieldCheck size={size} className={className} />;
    case 'cooperation':
      return <Handshake size={size} className={className} />;
    case 'memorization':
      return <BookOpenCheck size={size} className={className} />;
    case 'initiative':
      return <Sprout size={size} className={className} />;
    case 'leadership':
      return <Compass size={size} className={className} />;
    default:
      return <Award size={size} className={className} />;
  }
};

interface MemoryArtProps {
  theme: 'emerald' | 'amber' | 'sky' | 'lime';
  metric: string;
}

export const MemoryArtwork: React.FC<MemoryArtProps> = ({ theme, metric }) => {
  const palette = {
    emerald: {
      bg: 'from-emerald-600/18 via-teal-500/12 to-emerald-300/20',
      stroke: '#059669',
      accent: '#10b981',
      Icon: Sprout,
    },
    amber: {
      bg: 'from-amber-500/18 via-yellow-400/12 to-emerald-400/15',
      stroke: '#d97706',
      accent: '#f59e0b',
      Icon: Trophy,
    },
    sky: {
      bg: 'from-sky-500/16 via-teal-400/12 to-emerald-300/18',
      stroke: '#0284c7',
      accent: '#0ea5e9',
      Icon: Compass,
    },
    lime: {
      bg: 'from-lime-500/18 via-emerald-400/12 to-amber-300/16',
      stroke: '#65a30d',
      accent: '#84cc16',
      Icon: Star,
    },
  }[theme];

  const IconComp = palette.Icon;

  return (
    <div
      className={`relative h-32 rounded-2xl overflow-hidden bg-gradient-to-br ${palette.bg} border border-white/60 flex items-center justify-between px-5`}
    >
      {/* Clean Botanical Geometric Linework */}
      <svg
        viewBox="0 0 220 120"
        className="absolute inset-0 w-full h-full opacity-35 pointer-events-none"
        aria-hidden="true"
      >
        <circle cx="34" cy="96" r="52" fill="none" stroke={palette.stroke} strokeWidth="1.2" />
        <circle cx="34" cy="96" r="32" fill="none" stroke={palette.accent} strokeWidth="1" strokeDasharray="4 4" />
        <path
          d="M150 120 C150 65, 195 30, 220 20"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="1.4"
        />
        <path
          d="M175 120 C175 82, 200 54, 220 46"
          fill="none"
          stroke={palette.accent}
          strokeWidth="1.2"
        />
      </svg>

      <div className="relative z-10 w-12 h-12 rounded-2xl bg-white/75 backdrop-blur-md border border-white/80 flex items-center justify-center shadow-sm">
        <IconComp size={24} style={{ color: palette.stroke }} />
      </div>

      <div className="relative z-10 text-left">
        <span className="font-display font-bold text-lg text-[#0b261d] tabular-nums block">
          {metric}
        </span>
      </div>
    </div>
  );
};
