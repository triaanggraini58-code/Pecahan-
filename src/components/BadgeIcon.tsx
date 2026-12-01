import React from 'react';
import { Award, Compass, Crown, Flame, Medal, Palette, Star } from 'lucide-react';

interface BadgeIconProps {
  badgeId: string;
  unlocked?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const BadgeIcon: React.FC<BadgeIconProps> = ({
  badgeId,
  unlocked = true,
  size = 'md',
}) => {
  const dim =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-14 h-14' : 'w-10 h-10';
  const iconSize = size === 'sm' ? 14 : size === 'lg' ? 28 : 20;

  const getStyle = () => {
    if (!unlocked) {
      return 'bg-slate-100 text-slate-400 border border-slate-200';
    }
    switch (badgeId) {
      case 'juara-1':
        return 'bg-amber-100 text-amber-700 border border-amber-300';
      case 'podium-top3':
        return 'bg-sky-100 text-sky-700 border border-sky-300';
      case 'nilai-sempurna':
        return 'bg-emerald-100 text-emerald-700 border border-emerald-300';
      case 'kombo-5':
        return 'bg-orange-100 text-orange-700 border border-orange-300';
      case 'penakluk-bab3':
        return 'bg-indigo-100 text-indigo-700 border border-indigo-300';
      case 'ahli-kpk':
        return 'bg-cyan-100 text-cyan-700 border border-cyan-300';
      default:
        return 'bg-teal-100 text-teal-700 border border-teal-300';
    }
  };

  const renderIcon = () => {
    switch (badgeId) {
      case 'juara-1':
        return <Crown size={iconSize} strokeWidth={2.2} />;
      case 'podium-top3':
        return <Medal size={iconSize} strokeWidth={2.2} />;
      case 'nilai-sempurna':
        return <Star size={iconSize} strokeWidth={2.2} />;
      case 'penjelajah-visual':
        return <Palette size={iconSize} strokeWidth={2.2} />;
      case 'ahli-kpk':
        return <Compass size={iconSize} strokeWidth={2.2} />;
      case 'kombo-5':
        return <Flame size={iconSize} strokeWidth={2.2} />;
      case 'penakluk-bab3':
      default:
        return <Award size={iconSize} strokeWidth={2.2} />;
    }
  };

  return (
    <div
      className={`${dim} rounded-xl flex items-center justify-center shrink-0 transition-transform ${getStyle()}`}
    >
      {renderIcon()}
    </div>
  );
};
