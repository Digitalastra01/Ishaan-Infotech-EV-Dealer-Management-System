import React from 'react';
import { Zap } from 'lucide-react';

interface LogoProps {
  variant?: 'light' | 'dark';
  collapsed?: boolean;
  subtitle?: string;
}

export const BrandLogo: React.FC<LogoProps> = ({ variant = 'dark', collapsed = false, subtitle }) => {
  const titleColor = variant === 'light' ? 'text-white' : 'text-navy';
  const subColor = variant === 'light' ? 'text-slate-400' : 'text-brand-muted';

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-brand-blue to-brand-green flex items-center justify-center shrink-0 shadow-sm">
        <Zap className="w-5 h-5 text-white fill-white/20" />
      </div>
      {!collapsed && (
        <div className="leading-tight min-w-0">
          <div className={`font-extrabold text-[15px] tracking-tight truncate ${titleColor}`}>
            ISHAAN <span className="text-brand-green">INFOTECH</span>
          </div>
          <div className={`text-[10.5px] font-medium tracking-wide uppercase truncate ${subColor}`}>
            {subtitle || 'EV Dealer DMS'}
          </div>
        </div>
      )}
    </div>
  );
};
