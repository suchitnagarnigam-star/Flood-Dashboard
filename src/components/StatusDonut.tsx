import React, { useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { STATUS_COLORS } from '../config/constants';

interface DonutData {
  name: string;
  value: number;
  color: string;
}

interface StatusDonutProps {
  title: string;
  countData: DonutData[];
  metricData: DonutData[];
  countLabel: string;
  metricLabel: string;
  centerPercentage: number;
  centerLabel?: string;
}

export const StatusDonut: React.FC<StatusDonutProps> = ({
  title,
  countData,
  metricData,
  countLabel,
  metricLabel,
  centerPercentage,
  centerLabel = 'Complete',
}) => {
  const [viewMode, setViewMode] = useState<'count' | 'metric'>('count');
  
  const currentData = viewMode === 'count' ? countData : metricData;

  // Filter out zero values so they don't render empty sections/labels
  const activeData = currentData.filter(item => item.value > 0);

  // Custom tooltips matching the premium dark theme
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const unit = viewMode === 'count' ? '' : ' m'; // generic fallback, can customize
      const colorClass = STATUS_COLORS[data.name as keyof typeof STATUS_COLORS]?.text || 'text-slate-100';
      return (
        <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-2.5 shadow-xl backdrop-blur-md">
          <p className={`font-semibold text-xs ${colorClass}`}>{data.name}</p>
          <p className="text-slate-300 font-mono text-sm mt-0.5">
            Value: {data.value.toLocaleString()}{unit}
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col h-[380px]">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800/80 pb-3 mb-4">
        <h4 className="font-semibold text-slate-100 uppercase tracking-wider text-sm">{title}</h4>
        
        {/* Toggle Button Group */}
        <div className="inline-flex rounded-lg p-0.5 bg-slate-800 border border-slate-700/50">
          <button
            onClick={() => setViewMode('count')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all duration-200 ${
              viewMode === 'count'
                ? 'bg-slate-700 text-slate-100 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {countLabel}
          </button>
          <button
            onClick={() => setViewMode('metric')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-all duration-200 ${
              viewMode === 'metric'
                ? 'bg-slate-700 text-slate-100 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {metricLabel}
          </button>
        </div>
      </div>

      <div className="relative flex-1 min-h-0 flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={activeData}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={90}
              paddingAngle={4}
              dataKey="value"
            >
              {activeData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconSize={8}
              iconType="circle"
              formatter={(value) => <span className="text-xs text-slate-400 font-medium">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Text inside Donut Hole */}
        <div className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
          <p className="text-3xl font-extrabold text-slate-50 tracking-tight font-mono">
            {centerPercentage}%
          </p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
            {centerLabel}
          </p>
        </div>
      </div>
    </div>
  );
};
