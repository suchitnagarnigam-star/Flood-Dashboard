import React, { useMemo } from 'react';
import { KpiCard } from '../../components/KpiCard';
import { StatusDonut } from '../../components/StatusDonut';
import { ContractorBarChart } from '../../components/ContractorBarChart';
import { CategorySplitChart } from '../../components/CategorySplitChart';
import { TrendLineChart } from '../../components/TrendLineChart';
import { SegmentTable } from '../../components/SegmentTable';
import type { ColumnConfig } from '../../components/SegmentTable';
import { STATUS_COLORS } from '../../config/constants';
import { Ruler, Activity, CheckCircle, Calendar } from 'lucide-react';

interface DesiltingDetailProps {
  liveData: Record<string, any>[];
  historyData: Record<string, any>[];
  daysRemaining: number;
}

export const DesiltingDetail: React.FC<DesiltingDetailProps> = ({
  liveData,
  historyData,
  daysRemaining,
}) => {
  // 1. CALCULATE HEADER KPIs
  const kpis = useMemo(() => {
    let totalLength = 0;
    let completedLength = 0;

    liveData.forEach((row) => {
      const length = Number(row.Length) || 0;
      const cumulative = Number(row.Cumulative_Progress) || 0;
      totalLength += length;
      completedLength += cumulative;
    });

    const percent = totalLength > 0 ? Math.round((completedLength / totalLength) * 100) : 0;

    return {
      totalLength,
      completedLength,
      percent,
    };
  }, [liveData]);

  // 2. STATUS BREAKDOWNS (Donut charts)
  const statusDonutData = useMemo(() => {
    let counts = { Completed: 0, 'In Progress': 0, 'Not Started': 0 };
    let lengths = { Completed: 0, 'In Progress': 0, 'Not Started': 0 };

    liveData.forEach((row) => {
      const status = row.status as 'Completed' | 'In Progress' | 'Not Started';
      const length = Number(row.Length) || 0;

      if (counts[status] !== undefined) {
        counts[status]++;
        lengths[status] += length;
      }
    });

    const countSeries = Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      color: STATUS_COLORS[name as keyof typeof STATUS_COLORS].hex,
    }));

    const lengthSeries = Object.entries(lengths).map(([name, value]) => ({
      name,
      value,
      color: STATUS_COLORS[name as keyof typeof STATUS_COLORS].hex,
    }));

    return {
      countSeries,
      lengthSeries,
    };
  }, [liveData]);

  // 3. CONTRACTOR PROGRESS
  const contractorChartData = useMemo(() => {
    const contractorMap: Record<string, { completed: number; total: number }> = {};

    liveData.forEach((row) => {
      const contractor = row.Contractor || 'Unknown';
      const length = Number(row.Length) || 0;
      const completed = Number(row.Cumulative_Progress) || 0;

      if (!contractorMap[contractor]) {
        contractorMap[contractor] = { completed: 0, total: 0 };
      }
      contractorMap[contractor].completed += completed;
      contractorMap[contractor].total += length;
    });

    return Object.entries(contractorMap).map(([contractor, metrics]) => {
      const remaining = Math.max(0, metrics.total - metrics.completed);
      const percentage = metrics.total > 0 ? Math.round((metrics.completed / metrics.total) * 100) : 0;
      return {
        contractor,
        completed: metrics.completed,
        remaining,
        total: metrics.total,
        percentage,
      };
    });
  }, [liveData]);

  // Extract unique contractor list for filters
  const contractors = useMemo(() => {
    return Array.from(new Set(liveData.map((row) => row.Contractor).filter(Boolean)));
  }, [liveData]);

  // 4. MAIN VS BRANCH SPLIT
  const typeSplitData = useMemo(() => {
    const splitMap: Record<string, { completed: number; total: number }> = {
      Main: { completed: 0, total: 0 },
      Branch: { completed: 0, total: 0 },
    };

    liveData.forEach((row) => {
      const type = row.Type === 'Main' ? 'Main' : 'Branch';
      const length = Number(row.Length) || 0;
      const completed = Number(row.Cumulative_Progress) || 0;

      splitMap[type].completed += completed;
      splitMap[type].total += length;
    });

    return Object.entries(splitMap).map(([category, metrics]) => {
      const percentage = metrics.total > 0 ? Math.round((metrics.completed / metrics.total) * 100) : 0;
      return {
        category,
        completed: metrics.completed,
        total: metrics.total,
        percentage,
      };
    });
  }, [liveData]);

  // 5. HISTORY TREND (Cumulative % over time)
  const historyTrendData = useMemo(() => {
    const dailyDataMap: Record<string, { completed: number; total: number }> = {};

    historyData.forEach((row) => {
      const date = row.Date;
      if (!date) return;

      const length = Number(row.Length) || 0;
      const completed = Number(row.Cumulative_Progress) || 0;

      if (!dailyDataMap[date]) {
        dailyDataMap[date] = { completed: 0, total: 0 };
      }
      dailyDataMap[date].completed += completed;
      dailyDataMap[date].total += length;
    });

    // Map to array and sort chronologically by date
    return Object.entries(dailyDataMap)
      .map(([date, metrics]) => ({
        date,
        percentage: metrics.total > 0 ? Math.round((metrics.completed / metrics.total) * 100) : 0,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [historyData]);

  // 6. TABLE COLUMNS SETUP
  const tableColumns: ColumnConfig[] = [
    {
      key: 'Sr_No',
      header: 'Sr. No.',
      align: 'center',
    },
    {
      key: 'Line',
      header: 'Line Segment Description',
      isSortable: true,
    },
    {
      key: 'Type',
      header: 'Type',
      isSortable: true,
      align: 'center',
      render: (val) => (
        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
          val === 'Main' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
        }`}>
          {val}
        </span>
      ),
    },
    {
      key: 'Length',
      header: 'Length (m)',
      isSortable: true,
      align: 'right',
      render: (val) => <span className="font-mono">{Number(val).toLocaleString()}</span>,
    },
    {
      key: 'Size',
      header: 'Size',
      align: 'center',
      render: (val) => <span className="font-mono text-slate-400">{val || '-'}</span>,
    },
    {
      key: 'Contractor',
      header: 'Contractor',
      isSortable: true,
    },
    {
      key: 'Cumulative_Progress',
      header: 'Completed (m)',
      isSortable: true,
      align: 'right',
      render: (val) => <span className="font-mono">{Number(val).toLocaleString()}</span>,
    },
    {
      key: 'Percent_Progress',
      header: 'Progress %',
      isSortable: true,
      align: 'right',
      render: (_, row) => {
        const length = Number(row.Length) || 0;
        const comp = Number(row.Cumulative_Progress) || 0;
        const pct = length > 0 ? Math.round((comp / length) * 100) : 0;
        return <span className="font-mono font-bold text-slate-100">{pct}%</span>;
      },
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

  return (
    <div className="space-y-6">
      {/* Detail Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/40 border border-slate-800 p-5 rounded-xl backdrop-blur-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Desilting Operations Details</h2>
          <p className="text-sm text-slate-400 mt-1">
            Ludhiana MC sewer line cleaning and desilting progress dashboard.
          </p>
        </div>
        <div className="px-4 py-2 bg-slate-800/80 border border-slate-700/50 rounded-lg text-xs font-mono text-slate-400">
          Sync Tab: <span className="text-sky-400 font-semibold">Desilting_Live</span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Target Length"
          value={`${kpis.totalLength.toLocaleString()} m`}
          subtitle="Assigned sewer lines"
          icon={<Ruler className="w-5 h-5 text-sky-400" />}
          statusColor="blue"
        />
        <KpiCard
          title="Completed Desilting"
          value={`${kpis.completedLength.toLocaleString()} m`}
          subtitle="Sewer cleaned to date"
          icon={<Activity className="w-5 h-5 text-emerald-400" />}
          statusColor="green"
        />
        <KpiCard
          title="Overall Progress Rate"
          value={`${kpis.percent}%`}
          subtitle={`${Math.round(kpis.completedLength).toLocaleString()} of ${Math.round(kpis.totalLength).toLocaleString()} m`}
          icon={<CheckCircle className="w-5 h-5 text-amber-400" />}
          statusColor={kpis.percent >= 80 ? 'green' : kpis.percent >= 40 ? 'yellow' : 'red'}
        />
        <KpiCard
          title="Monsoon Countdown"
          value={daysRemaining > 0 ? `${daysRemaining} Days` : daysRemaining === 0 ? 'Today' : 'Overdue'}
          subtitle={`Target: 10 July 2026`}
          icon={<Calendar className="w-5 h-5 text-rose-400" />}
          statusColor={daysRemaining > 30 ? 'green' : daysRemaining > 10 ? 'yellow' : 'red'}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <StatusDonut
          title="Status Distribution"
          countData={statusDonutData.countSeries}
          metricData={statusDonutData.lengthSeries}
          countLabel="By Segments"
          metricLabel="By Length (m)"
          centerPercentage={kpis.percent}
        />
        <div className="lg:col-span-2">
          <ContractorBarChart
            title="Contractor Performance (m completed vs assigned)"
            data={contractorChartData}
            metricUnit="m"
          />
        </div>
      </div>

      {/* Categorical & Historical Chart Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div>
          <CategorySplitChart
            title="Sewer Type Analysis"
            data={typeSplitData}
            metricUnit="m"
          />
        </div>
        <div className="lg:col-span-2">
          <TrendLineChart
            title="Desilting Preparedness Trend (Cumulative % over time)"
            data={historyTrendData}
          />
        </div>
      </div>

      {/* Main Segment Table */}
      <SegmentTable
        data={liveData}
        columns={tableColumns}
        searchKey="Line"
        searchPlaceholder="Search by segment description..."
        contractors={contractors}
      />
    </div>
  );
};
