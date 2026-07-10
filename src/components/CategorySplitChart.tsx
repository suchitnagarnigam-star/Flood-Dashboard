import React from 'react';

interface SplitData {
  category: string;
  completed: number;
  total: number;
  percentage: number;
}

interface CategorySplitChartProps {
  title: string;
  data: SplitData[];
  metricUnit?: string;
  completedLabel?: string;
}

export const CategorySplitChart: React.FC<CategorySplitChartProps> = ({
  title,
  data,
  metricUnit = 'm',
  completedLabel = 'Completed',
}) => {
  return (
    <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col h-[380px]">
      <div className="border-b border-slate-800/80 pb-3 mb-4">
        <h4 className="font-semibold text-slate-100 uppercase tracking-wider text-sm">{title}</h4>
      </div>

      <div className="flex-1 overflow-y-auto pr-1 space-y-5 custom-scrollbar">
        {data.map((item, index) => {
          const remaining = Math.max(0, item.total - item.completed);
          
          let progressColorClass = 'bg-rose-400';
          if (item.percentage >= 100) {
            progressColorClass = 'bg-emerald-400';
          } else if (item.percentage > 0) {
            progressColorClass = 'bg-amber-400';
          }

          return (
            <div key={index} className="group p-3.5 bg-slate-800/30 rounded-lg border border-slate-800/60 transition-all hover:bg-slate-800/50">
              <div className="flex justify-between items-center mb-1.5">
                <span className="font-semibold text-sm text-slate-200 group-hover:text-slate-100 transition-colors">
                  {item.category}
                </span>
                <span className="text-sm font-bold font-mono text-slate-50">
                  {item.percentage}%
                </span>
              </div>

              {/* Progress Bar Track */}
              <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800/50 relative">
                <div
                  className={`h-full ${progressColorClass} rounded-full transition-all duration-1000 ease-out`}
                  style={{ width: `${item.percentage}%` }}
                />
              </div>

              <div className="flex justify-between items-center mt-2.5 text-xs text-slate-400 font-mono">
                <div>
                  <span className="text-slate-500">{completedLabel}:</span>{' '}
                  <span className="font-semibold text-slate-300">
                    {item.completed.toLocaleString()} {metricUnit}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Remaining:</span>{' '}
                  <span className="font-semibold text-slate-300">
                    {remaining.toLocaleString()} {metricUnit}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Total:</span>{' '}
                  <span className="font-semibold text-slate-300">
                    {item.total.toLocaleString()} {metricUnit}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
