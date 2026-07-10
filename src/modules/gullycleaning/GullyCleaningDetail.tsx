import React, { useMemo } from 'react';
import { KpiCard } from '../../components/KpiCard';
import { CategorySplitChart } from '../../components/CategorySplitChart';
import { TrendLineChart } from '../../components/TrendLineChart';
import { SegmentTable } from '../../components/SegmentTable';
import type { ColumnConfig } from '../../components/SegmentTable';
import { STATUS_COLORS } from '../../config/constants';
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import {
  ShieldCheck,
  Activity,
  CheckCircle,
  Calendar,
  AlertTriangle,
  RotateCcw,
  Flame
} from 'lucide-react';

interface GullyCleaningDetailProps {
  liveData: Record<string, any>[];
  historyData: Record<string, any>[];
  daysRemaining: number;
}

export const GullyCleaningDetail: React.FC<GullyCleaningDetailProps> = ({
  liveData,
  historyData,
  daysRemaining,
}) => {
  // 1. EXTRACT SNAPSHOT DATE (Metadata from first row with a date value)
  const snapshotDate = useMemo(() => {
    const rowWithDate = liveData.find((r) => r.Date && r.Date.trim() !== '');
    return rowWithDate ? rowWithDate.Date : 'N/A';
  }, [liveData]);

  // 2. CALCULATE HEADER KPIs
  const kpis = useMemo(() => {
    let totalGullies = 0;
    let cleanedGullies = 0;
    let totalRecleaning = 0;

    liveData.forEach((row) => {
      totalGullies += Number(row.Total_Gullies) || 0;
      cleanedGullies += Number(row.Gullies_Cleaned) || 0;
      totalRecleaning += Number(row.Total_Recleaning) || 0;
    });

    const percent = totalGullies > 0 ? Math.round((cleanedGullies / totalGullies) * 100) : 0;

    return {
      totalGullies,
      cleanedGullies,
      percent,
      totalRecleaning,
    };
  }, [liveData]);

  // 3. SUB-ZONE PROGRESS CHART DATA (Percentage Progress by Sub-Zone)
  const subZoneChartData = useMemo(() => {
    return liveData
      .map((row) => {
        const subZone = row.Sub_Zone || 'Unknown';
        const total = Number(row.Total_Gullies) || 0;
        const cleaned = Number(row.Gullies_Cleaned) || 0;
        const pct = total > 0 ? Math.round((cleaned / total) * 100) : 0;
        
        // Extract parent zone (A/B/C/D)
        const parentZone = subZone.charAt(0).toUpperCase();

        return {
          subZone,
          parentZone,
          percentage: pct,
          total,
          cleaned,
        };
      })
      .sort((a, b) => a.subZone.localeCompare(b.subZone));
  }, [liveData]);

  // Define Zone Color Codes for compatibility elsewhere (parent zone mapping)
  const zoneColors: Record<string, string> = {
    A: '#38bdf8', // sky-400
    B: '#818cf8', // indigo-400
    C: '#a78bfa', // violet-400
    D: '#e879f9', // fuchsia-400
  };

  // 4. BALANCE SORTED DATA (For Balance Table - highest balance first)
  const balanceSortedData = useMemo(() => {
    return [...liveData]
      .map((row) => {
        const total = Number(row.Total_Gullies) || 0;
        const cleaned = Number(row.Gullies_Cleaned) || 0;
        const balance = Math.max(0, total - cleaned);
        const percentage = total > 0 ? Math.round((cleaned / total) * 100) : 0;
        return {
          ...row,
          Balance: balance,
          Percent_Progress: percentage,
        };
      })
      .sort((a, b) => b.Balance - a.Balance);
  }, [liveData]);

  // Extract unique zones list for dropdown filters
  const zones = useMemo(() => {
    return Array.from(new Set(liveData.map((row) => row.Zone).filter(Boolean))).sort();
  }, [liveData]);

  // 5. RECLEANING HOTSPOT RANKING DATA (Desc of Recleanings)
  const recleaningHotspots = useMemo(() => {
    return [...liveData]
      .map((row) => {
        const subZone = row.Sub_Zone || 'Unknown';
        const recleaning = Number(row.Total_Recleaning) || 0;
        const total = Number(row.Total_Gullies) || 0;
        // Intensity index: recleanings compared to the segment size
        const ratio = total > 0 ? Math.round((recleaning / total) * 10) / 10 : 0;
        
        return {
          subZone,
          recleaning,
          total,
          ratio,
        };
      })
      .sort((a, b) => b.recleaning - a.recleaning);
  }, [liveData]);

  // 6. ZONE-WISE METRICS ROLLUP (Category split list)
  const zoneSplitData = useMemo(() => {
    const splitMap: Record<string, { completed: number; total: number }> = {};

    liveData.forEach((row) => {
      const zone = row.Zone || 'Other';
      const total = Number(row.Total_Gullies) || 0;
      const cleaned = Number(row.Gullies_Cleaned) || 0;

      if (!splitMap[zone]) {
        splitMap[zone] = { completed: 0, total: 0 };
      }
      splitMap[zone].completed += cleaned;
      splitMap[zone].total += total;
    });

    return Object.entries(splitMap)
      .map(([category, metrics]) => {
        const percentage = metrics.total > 0 ? Math.round((metrics.completed / metrics.total) * 100) : 0;
        return {
          category,
          completed: metrics.completed,
          total: metrics.total,
          percentage,
        };
      })
      .sort((a, b) => a.category.localeCompare(b.category));
  }, [liveData]);

  // 7. HISTORICAL TREND DATA (Cumulative % over time)
  const historyTrendData = useMemo(() => {
    const dailyDataMap: Record<string, { completed: number; total: number }> = {};

    historyData.forEach((row) => {
      const date = row.Date;
      if (!date) return;

      const total = Number(row.Total_Gullies) || 0;
      const cleaned = Number(row.Gullies_Cleaned) || 0;

      if (!dailyDataMap[date]) {
        dailyDataMap[date] = { completed: 0, total: 0 };
      }
      dailyDataMap[date].completed += cleaned;
      dailyDataMap[date].total += total;
    });

    return Object.entries(dailyDataMap)
      .map(([date, metrics]) => ({
        date,
        percentage: metrics.total > 0 ? Math.round((metrics.completed / metrics.total) * 100) : 0,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [historyData]);

  // 8. BALANCE TABLE COLUMN DEFINITIONS
  const balanceTableColumns: ColumnConfig[] = [
    {
      key: 'Sr_No',
      header: 'Sr. No.',
      align: 'center',
    },
    {
      key: 'Sub_Zone',
      header: 'Sub Zone',
      isSortable: true,
      align: 'center',
    },
    {
      key: 'Zone',
      header: 'Zone',
      isSortable: true,
      align: 'center',
      render: (val) => {
        const zoneChar = String(val).replace('Zone ', '');
        const color = zoneColors[zoneChar] || '#64748b';
        return (
          <span
            className="px-2 py-0.5 rounded-full text-[10px] font-bold border"
            style={{ color, borderColor: `${color}40`, backgroundColor: `${color}10` }}
          >
            {val}
          </span>
        );
      },
    },
    {
      key: 'Name_of_Locality',
      header: 'Locality Name',
      isSortable: true,
      render: (val) => val || <span className="text-slate-500 italic">Entire Sub Zone</span>,
    },
    {
      key: 'Total_Gullies',
      header: 'Gullies Count',
      isSortable: true,
      align: 'right',
      render: (val) => <span className="font-mono">{Number(val).toLocaleString()}</span>,
    },
    {
      key: 'Gullies_Cleaned',
      header: 'Cleaned',
      isSortable: true,
      align: 'right',
      render: (val) => <span className="font-mono text-emerald-400">{Number(val).toLocaleString()}</span>,
    },
    {
      key: 'Balance',
      header: 'Balance',
      isSortable: true,
      align: 'right',
      render: (val) => (
        <span className={`font-mono font-bold ${Number(val) > 0 ? 'text-rose-400' : 'text-slate-400'}`}>
          {Number(val).toLocaleString()}
        </span>
      ),
    },
    {
      key: 'Percent_Progress',
      header: '% Cleaned',
      isSortable: true,
      align: 'right',
      render: (val) => <span className="font-mono font-bold text-slate-100">{val}%</span>,
    },
    {
      key: 'status',
      header: 'Status',
      isSortable: true,
      align: 'center',
      render: (val) => {
        const status = val as 'Completed' | 'In Progress' | 'Not Started';
        const colors = STATUS_COLORS[status];
        return (
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${colors.bg} ${colors.text} ${colors.border}`}>
            {status}
          </span>
        );
      },
    },
  ];

  // Custom tooltip for Sub-zone Bar Chart
  const CustomBarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      // Get traffic color based on percentage progress
      let statusColor = STATUS_COLORS['Not Started'].hex;
      if (data.percentage >= 100) {
        statusColor = STATUS_COLORS.Completed.hex;
      } else if (data.percentage > 0) {
        statusColor = STATUS_COLORS['In Progress'].hex;
      }

      return (
        <div className="bg-slate-950/90 border border-slate-800 rounded-lg p-3 shadow-xl backdrop-blur-md">
          <p className="font-bold text-xs text-slate-100 flex items-center gap-1.5">
            <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ backgroundColor: statusColor }} />
            Sub Zone {data.subZone}
          </p>
          <div className="space-y-1 text-xs mt-1.5">
            <div className="flex justify-between gap-4">
              <span className="text-slate-400">Progress:</span>
              <span className="font-bold text-sky-400 font-mono">{data.percentage}%</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-slate-400">Cleaned:</span>
              <span className="font-mono text-slate-200">{data.cleaned.toLocaleString()} / {data.total.toLocaleString()}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Detail Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/40 border border-slate-800 p-5 rounded-xl backdrop-blur-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Road Gully Cleaning Details</h2>
          <p className="text-sm text-slate-400 mt-1">
            Ludhiana Municipal Corporation road gully grating and drainage sync board.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <div className="px-4 py-2 bg-slate-800/80 border border-slate-700/50 rounded-lg text-xs font-mono text-slate-400">
            Snapshot Date: <span className="text-emerald-400 font-semibold">{snapshotDate}</span>
          </div>
          <div className="px-4 py-2 bg-slate-800/80 border border-slate-700/50 rounded-lg text-xs font-mono text-slate-400">
            Sync Tab: <span className="text-sky-400 font-semibold">GullyCleaning_Live</span>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard
          title="Total Gullies Target"
          value={`${kpis.totalGullies.toLocaleString()} units`}
          subtitle="Assigned road gullies"
          icon={<ShieldCheck className="w-5 h-5 text-sky-400" />}
          statusColor="blue"
        />
        <KpiCard
          title="Cleaned Road Gullies"
          value={`${kpis.cleanedGullies.toLocaleString()} units`}
          subtitle="Initial cleaning done"
          icon={<Activity className="w-5 h-5 text-emerald-400" />}
          statusColor="green"
        />
        <KpiCard
          title="Overall Progress"
          value={`${kpis.percent}%`}
          subtitle={`${kpis.cleanedGullies.toLocaleString()} of ${kpis.totalGullies.toLocaleString()}`}
          icon={<CheckCircle className="w-5 h-5 text-amber-400" />}
          statusColor={kpis.percent >= 80 ? 'green' : kpis.percent >= 40 ? 'yellow' : 'red'}
        />
        <KpiCard
          title="Total Recleaning"
          value={`${kpis.totalRecleaning.toLocaleString()} units`}
          subtitle="Re-cleaned to till date"
          icon={<RotateCcw className="w-5 h-5 text-fuchsia-400" />}
          statusColor="blue"
        />
        <KpiCard
          title="Monsoon Countdown"
          value={daysRemaining > 0 ? `${daysRemaining} Days` : daysRemaining === 0 ? 'Today' : 'Overdue'}
          subtitle={`Target: 10 July 2026`}
          icon={<Calendar className="w-5 h-5 text-rose-400" />}
          statusColor={daysRemaining > 30 ? 'green' : daysRemaining > 10 ? 'yellow' : 'red'}
        />
      </div>

      {/* Recharts Sub-zone Progress Bar Chart */}
      <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col h-[380px]">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800/80 pb-3 mb-4">
          <h4 className="font-semibold text-slate-100 uppercase tracking-wider text-sm">
            Sub-Zone Initial Cleaning Progress (% Cleaned)
          </h4>
          {/* Traffic light color code legend */}
          <div className="flex flex-wrap gap-3 text-[10px] uppercase font-bold tracking-wider">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-400" />
              Completed (100%)
            </span>
            <span className="flex items-center gap-1.5 text-amber-400">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-amber-400" />
              In Progress (1-99%)
            </span>
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-rose-400" />
              Not Started (0%)
            </span>
          </div>
        </div>

        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={subZoneChartData}
              margin={{ top: 10, right: 10, left: -25, bottom: 5 }}
            >
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="subZone"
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
              <Tooltip content={<CustomBarTooltip />} cursor={{ fill: '#334155', opacity: 0.15 }} />
              <Bar dataKey="percentage" radius={[4, 4, 0, 0]}>
                {subZoneChartData.map((entry, index) => {
                  // Traffic light color mapping
                  let barColor = STATUS_COLORS['Not Started'].hex;
                  if (entry.percentage >= 100) {
                    barColor = STATUS_COLORS.Completed.hex;
                  } else if (entry.percentage > 0) {
                    barColor = STATUS_COLORS['In Progress'].hex;
                  }
                  return (
                    <Cell
                      key={`cell-${index}`}
                      fill={barColor}
                    />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Split Row: Balance Table & Recleaning Hotspots */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Main Balance Table */}
        <SegmentTable
          data={balanceSortedData}
          columns={balanceTableColumns}
          searchKey="Name_of_Locality"
          searchPlaceholder="Search by locality..."
          filterOptions={zones}
          filterKey="Zone"
          filterLabel="Zone"
        />

        {/* Recleaning Hotspot Ranking */}
        <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-xl p-5 shadow-lg flex flex-col h-[525px]">
          <div className="flex justify-between items-center pb-3 border-b border-slate-800/80 mb-4">
            <h4 className="font-semibold text-slate-100 uppercase tracking-wider text-sm flex items-center gap-2">
              <Flame className="w-4 h-4 text-rose-500 animate-pulse" /> Recleaning Hotspot Ranking
            </h4>
            <span className="px-2 py-0.5 bg-rose-500/10 border border-rose-500/20 text-[10px] font-bold text-rose-400 uppercase rounded-full">
              Silting risk index
            </span>
          </div>

          <p className="text-xs text-slate-400 mb-4 leading-relaxed">
            Ranked list of sub-zones by cumulative recleaning count. Sub-zones showing high recleanings compared to total size indicate chronic silt blockages requiring drainage design reviews.
          </p>

          <div className="flex-1 overflow-y-auto pr-1 space-y-3.5 custom-scrollbar">
            {recleaningHotspots.map((item, idx) => {
              const zoneChar = item.subZone.charAt(0);
              const color = zoneColors[zoneChar] || '#64748b';
              const isCritical = item.recleaning > 100;

              return (
                <div
                  key={idx}
                  className={`p-3 bg-slate-950/40 rounded-lg border transition-all ${
                    isCritical
                      ? 'border-rose-500/20 hover:bg-rose-500/[0.02]'
                      : 'border-slate-800 hover:bg-slate-800/30'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold font-mono text-slate-500">#{idx + 1}</span>
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-bold border"
                        style={{ color, borderColor: `${color}40`, backgroundColor: `${color}10` }}
                      >
                        Sub-Zone {item.subZone}
                      </span>
                      {isCritical && (
                        <span className="flex items-center gap-1 text-[9px] font-bold text-rose-400 bg-rose-950/30 px-1.5 py-0.5 rounded border border-rose-800/30 animate-pulse">
                          <AlertTriangle className="w-2.5 h-2.5" /> High Risk
                        </span>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-extrabold font-mono text-slate-50">{item.recleaning.toLocaleString()}</span>
                      <span className="text-[10px] text-slate-500 ml-1">recleanings</span>
                    </div>
                  </div>

                  {/* Meter Track */}
                  <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden relative">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        isCritical ? 'bg-gradient-to-r from-rose-500 to-rose-400' : 'bg-slate-500'
                      }`}
                      style={{ width: `${Math.min(100, (item.recleaning / Math.max(1, item.total)) * 100)}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center mt-1.5 text-[9px] text-slate-500 font-mono">
                    <span>Total Grates: {item.total}</span>
                    <span>Recleaning Ratio: {item.ratio}x size</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        
      </div>

      {/* Bottom Layout: Historical Split & Trend Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div>
          <CategorySplitChart
            title="Zone-wise Progress splits"
            data={zoneSplitData}
            metricUnit="units"
            completedLabel="Cleaned"
          />
        </div>
        <div className="lg:col-span-2">
          <TrendLineChart
            title="Gully Cleaning Preparedness Trend (Cumulative % over time)"
            data={historyTrendData}
          />
        </div>
      </div>
    </div>
  );
};
