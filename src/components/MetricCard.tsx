import React from 'react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string;
  subtitle?: string;
  badge?: string;
  badgeType?: 'success' | 'warning' | 'neutral';
  icon: LucideIcon;
  iconBg?: string;
  iconColor?: string;
  onClick?: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  badge,
  badgeType = 'success',
  icon: Icon,
  iconBg = 'bg-neutral-100',
  iconColor = 'text-neutral-900',
  onClick,
}) => {
  const getBadgeStyle = () => {
    switch (badgeType) {
      case 'success':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/60';
      case 'warning':
        return 'bg-amber-50 text-amber-700 border-amber-200/60';
      case 'neutral':
      default:
        return 'bg-neutral-100 text-neutral-600 border-neutral-200/60';
    }
  };

  return (
    <div 
      onClick={onClick}
      className={`
        bg-white rounded-3xl p-5 border border-neutral-200/80 shadow-soft
        transition-all duration-200 hover:shadow-soft-lg hover:-translate-y-0.5
        ${onClick ? 'cursor-pointer' : ''}
        flex flex-col justify-between
      `}
    >
      <div className="flex items-start justify-between">
        <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">
          {title}
        </span>
        <div className={`w-9 h-9 rounded-2xl ${iconBg} ${iconColor} flex items-center justify-center shrink-0`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl lg:text-3xl font-extrabold text-neutral-900 tracking-tight">
            {value}
          </span>
        </div>

        {(subtitle || badge) && (
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            {badge && (
              <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${getBadgeStyle()}`}>
                {badge}
              </span>
            )}
            {subtitle && (
              <span className="text-xs text-neutral-400 font-medium">
                {subtitle}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
