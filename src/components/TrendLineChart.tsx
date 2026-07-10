import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { Database } from 'lucide-react';

interface HistoryPoint {
  date: string;
  percentage: number;
}

interface TrendLineChartProps {
  title: string;
  data: HistoryPoint[];
}

export const TrendLineChart: React.FC<TrendLineChartProps> = ({ title, data }) => {
  const hasEnoughData = data && data.length >= 2;

  // Custom tooltips matching the premium dark theme
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      return (
        <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-2.5 shadow-xl backdrop-blur-md">
          <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">{dataPoint.date}</p>
          <p className="text-sm font-bold text-sky-400 font-mono mt-0.5">
            Progress: {dataPoint.percentage}%
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col h-[320px]">
      <div className="border-b border-slate-800/80 pb-3 mb-4">
        <h4 className="font-semibold text-slate-100 uppercase tracking-wider text-sm">{title}</h4>
      </div>

      {!hasEnoughData ? (
        /* Collecting Data Placeholder */
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-800 rounded-lg bg-slate-950/20">
          <div className="p-3 bg-slate-800/50 rounded-full border border-slate-700/50 animate-pulse text-sky-400 mb-3">
            <Database className="w-6 h-6" />
          </div>
          <h5 className="font-semibold text-slate-300 text-sm">Collecting Historical Data</h5>
          <p className="text-xs text-slate-400 mt-1 max-w-[280px]">
            The daily background sync needs at least 2 days of records to generate a trend analysis.
          </p>
        </div>
      ) : (
        /* Recharts Gradient Area Chart */
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{ top: 10, right: 10, left: -25, bottom: 5 }}
            >
              <defs>
                <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#38bdf8" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="date"
                stroke="#64748b"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                dy={8}
              />
              <YAxis
                stroke="#64748b"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                domain={[0, 100]}
                tickFormatter={(value) => `${value}%`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="percentage"
                stroke="#38bdf8"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#trendGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};
