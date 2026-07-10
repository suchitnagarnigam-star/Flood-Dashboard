import React from 'react';

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  statusColor?: 'red' | 'yellow' | 'green' | 'blue' | 'gray';
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  statusColor = 'gray',
}) => {
  const getBorderColor = () => {
    switch (statusColor) {
      case 'green': return 'border-emerald-500/30 shadow-emerald-950/10';
      case 'yellow': return 'border-amber-500/30 shadow-amber-950/10';
      case 'red': return 'border-rose-500/30 shadow-rose-950/10';
      case 'blue': return 'border-sky-500/30 shadow-sky-950/10';
      default: return 'border-slate-800 shadow-black/10';
    }
  };

  const getIndicatorColor = () => {
    switch (statusColor) {
      case 'green': return 'bg-emerald-400';
      case 'yellow': return 'bg-amber-400';
      case 'red': return 'bg-rose-400';
      case 'blue': return 'bg-sky-400';
      default: return 'bg-slate-400';
    }
  };

  return (
    <div className={`relative overflow-hidden bg-slate-900/50 backdrop-blur-md border ${getBorderColor()} rounded-xl p-5 shadow-lg transition-all duration-300 hover:scale-[1.02]`}>
      {/* Glow effect for status */}
      <div className={`absolute top-0 right-0 w-24 h-24 rounded-full opacity-[0.03] blur-xl ${getIndicatorColor()}`} />
      
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-400 uppercase tracking-wider">{title}</p>
          <h3 className="mt-2 text-3xl font-bold text-slate-100 tracking-tight">{value}</h3>
          {subtitle && (
            <p className="mt-1.5 text-xs text-slate-400 flex items-center gap-1.5">
              <span className={`inline-block w-1.5 h-1.5 rounded-full ${getIndicatorColor()}`} />
              {subtitle}
            </p>
          )}
        </div>
        {icon && (
          <div className="p-3 bg-slate-800/80 rounded-lg text-slate-400 border border-slate-700/50 shadow-inner">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};
