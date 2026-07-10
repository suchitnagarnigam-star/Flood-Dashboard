import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { STATUS_COLORS } from '../config/constants';

interface ContractorProgress {
  contractor: string;
  completed: number;
  remaining: number;
  total: number;
  percentage: number;
}

interface ContractorBarChartProps {
  title: string;
  data: ContractorProgress[];
  metricUnit?: string;
  completedLabel?: string;
  remainingLabel?: string;
}

export const ContractorBarChart: React.FC<ContractorBarChartProps> = ({
  title,
  data,
  metricUnit = 'm',
  completedLabel = 'Completed',
  remainingLabel = 'Remaining',
}) => {
  // Custom tooltips matching the premium dark theme
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      // payload[0] is Completed, payload[1] is Remaining (or vice versa based on stack)
      const completedVal = payload.find((p: any) => p.dataKey === 'completed')?.value || 0;
      const remainingVal = payload.find((p: any) => p.dataKey === 'remaining')?.value || 0;
      const totalVal = completedVal + remainingVal;
      const pct = totalVal > 0 ? Math.round((completedVal / totalVal) * 100) : 0;
      const contractorName = payload[0].payload.contractor;

      return (
        <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3 shadow-xl backdrop-blur-md">
          <p className="font-bold text-xs text-slate-100 mb-1.5">{contractorName}</p>
          <div className="space-y-1 text-xs">
            <div className="flex justify-between gap-4">
              <span className="text-emerald-400 font-medium">{completedLabel}:</span>
              <span className="text-slate-200 font-mono">{completedVal.toLocaleString()} {metricUnit}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-rose-400 font-medium">{remainingLabel}:</span>
              <span className="text-slate-200 font-mono">{remainingVal.toLocaleString()} {metricUnit}</span>
            </div>
            <div className="border-t border-slate-800 pt-1 mt-1 flex justify-between gap-4 font-semibold">
              <span className="text-slate-300">Total Assigned:</span>
              <span className="text-slate-100 font-mono">{totalVal.toLocaleString()} {metricUnit}</span>
            </div>
            <div className="flex justify-between gap-4 text-[10px] text-slate-400">
              <span>Completion Rate:</span>
              <span className="font-mono">{pct}%</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col h-[380px]">
      <div className="border-b border-slate-800/80 pb-3 mb-4">
        <h4 className="font-semibold text-slate-100 uppercase tracking-wider text-sm">{title}</h4>
      </div>

      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
            barGap={0}
          >
            <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="contractor"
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
              tickFormatter={(value) => `${value.toLocaleString()}`}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#334155', opacity: 0.15 }} />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconSize={8}
              iconType="circle"
              formatter={(value) => <span className="text-xs text-slate-400 font-medium">{value}</span>}
            />
            <Bar
              dataKey="completed"
              name={completedLabel}
              stackId="a"
              fill={STATUS_COLORS.Completed.hex}
              radius={[0, 0, 4, 4]}
            />
            <Bar
              dataKey="remaining"
              name={remainingLabel}
              stackId="a"
              fill={STATUS_COLORS['Not Started'].hex}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
