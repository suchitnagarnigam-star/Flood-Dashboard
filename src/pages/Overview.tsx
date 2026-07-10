import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDashboard } from '../context/DashboardContext';
import { MODULE_REGISTRY } from '../config/registry';
import { STATUS_COLORS } from '../config/constants';
import {
  ChevronRight,
  TrendingUp,
  AlertOctagon,
  CheckCircle2,
  Clock,
  Shield,
  Waves
} from 'lucide-react';

export const Overview: React.FC = () => {
  const { modulesData, daysRemaining } = useDashboard();

  // 1. CALCULATE OVERALL SUMMARY
  const summary = useMemo(() => {
    let totalModules = MODULE_REGISTRY.length;
    let completedModulesCount = 0;
    let totalPctSum = 0;
    let hasRedStatus = false;
    let parsedCount = 0;

    const moduleStats = MODULE_REGISTRY.map((module) => {
      const state = modulesData[module.id];
      if (!state || state.live.length === 0) {
        return {
          ...module,
          metrics: null,
          error: state?.error || 'No data loaded',
        };
      }

      const metrics = module.getOverviewMetrics(state.live, daysRemaining);
      totalPctSum += metrics.percentComplete;
      parsedCount++;

      if (metrics.statusColor === 'red') {
        hasRedStatus = true;
      }
      if (metrics.percentComplete === 100) {
        completedModulesCount++;
      }

      return {
        ...module,
        metrics,
        error: null,
      };
    });

    const averageProgress = parsedCount > 0 ? Math.round(totalPctSum / parsedCount) : 0;
    
    // Overall readiness rating
    let readinessRating: 'Critical' | 'Warning' | 'Prepared' = 'Warning';
    let ratingColorClass = 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    
    if (averageProgress === 100 || (!hasRedStatus && averageProgress >= 80)) {
      readinessRating = 'Prepared';
      ratingColorClass = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    } else if (hasRedStatus || daysRemaining <= 15) {
      readinessRating = 'Critical';
      ratingColorClass = 'text-rose-400 bg-rose-500/10 border-rose-500/20';
    }

    return {
      totalModules,
      completedModulesCount,
      averageProgress,
      readinessRating,
      ratingColorClass,
      moduleStats,
    };
  }, [modulesData, daysRemaining]);

  return (
    <div className="space-y-8">
      {/* Upper Layout: Countdown Hero & District Stat Rollups */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Countdown Hero Banner */}
        <div className="lg:col-span-2 relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950/40 border border-slate-800 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          {/* Subtle wave ambient vector background */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <path d="M 0 100 Q 250 50 500 100 T 1000 100" fill="none" stroke="white" strokeWidth="4" />
              <path d="M 0 150 Q 250 100 500 150 T 1000 150" fill="none" stroke="white" strokeWidth="2" />
            </svg>
          </div>

          <div className="space-y-4 text-center md:text-left relative">
            <div className="inline-flex items-center gap-2 bg-sky-500/10 border border-sky-500/20 text-sky-400 px-3 py-1 rounded-full text-xs font-semibold">
              <Waves className="w-3.5 h-3.5" /> Operations Target Window
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight leading-tight">
              Monsoon Preparedness Tracker
            </h2>
          </div>

          {/* Large Countdown Badge */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl px-8 py-6 text-center shadow-inner min-w-[180px] hover:border-slate-700/60 transition-all duration-300">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest block mb-1">
              Days Remaining
            </span>
            <span className={`text-6xl font-black font-mono tracking-tighter ${
              daysRemaining > 30 ? 'text-emerald-400' : daysRemaining > 10 ? 'text-amber-400' : 'text-rose-400 animate-pulse'
            }`}>
              {daysRemaining}
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mt-2">
              to Monsoon Date
            </span>
          </div>
        </div>

        {/* Global System Readiness Card */}
        <div className="bg-slate-900/50 backdrop-blur-md border border-slate-800 rounded-2xl p-6 flex flex-col justify-between shadow-xl">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">
              MC Preparedness
            </span>
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 border rounded-full text-[10px] font-bold uppercase tracking-wider ${summary.ratingColorClass}`}>
              {summary.readinessRating === 'Critical' && <AlertOctagon className="w-3 h-3" />}
              {summary.readinessRating === 'Prepared' && <CheckCircle2 className="w-3 h-3" />}
              {summary.readinessRating} Rating
            </span>
          </div>

          <div className="my-5 text-center">
            <div className="inline-block relative">
              <span className="text-5xl font-black font-mono tracking-tight text-slate-50">
                {summary.averageProgress}%
              </span>
              <span className="text-slate-400 text-sm font-semibold ml-0.5">Avg</span>
            </div>
            
            {/* Horizontal progress bar */}
            <div className="w-full h-2 bg-slate-950 rounded-full mt-4 overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-sky-500 to-sky-400 rounded-full transition-all duration-1000"
                style={{ width: `${summary.averageProgress}%` }}
              />
            </div>
          </div>

          <div className="flex justify-between text-xs text-slate-400 border-t border-slate-800/80 pt-4 font-mono">
            <span>Modules: <strong className="text-slate-200">{summary.totalModules}</strong></span>
            <span>Completed: <strong className="text-slate-200">{summary.completedModulesCount}</strong></span>
          </div>
        </div>

      </div>

      {/* Operations Grid: Module summary cards */}
      <div>
        <div className="flex items-center justify-between pb-4 border-b border-slate-800/80 mb-6">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
            <Shield className="w-4 h-4 text-sky-400" /> Active Preparedness Operations
          </h3>
          <span className="text-xs text-slate-500 font-mono">Driven dynamically by Registry</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {summary.moduleStats.map((module) => {
            const metrics = module.metrics;
            const hasError = !!module.error;

            // Status Config definitions
            const isRed = metrics?.statusColor === 'red';
            const isGreen = metrics?.statusColor === 'green';
            const statusLabel = isGreen ? 'Ready' : isRed ? 'Action Needed' : 'In Progress';
            const colorClass = isGreen ? STATUS_COLORS.Completed : isRed ? STATUS_COLORS['Not Started'] : STATUS_COLORS['In Progress'];

            return (
              <div
                key={module.id}
                className="bg-slate-900/50 backdrop-blur-md border border-slate-800/80 rounded-2xl p-6 shadow-lg flex flex-col justify-between transition-all duration-300 hover:border-slate-700/60 hover:shadow-2xl group"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h4 className="text-lg font-bold text-slate-100 group-hover:text-sky-400 transition-colors">
                        {module.name}
                      </h4>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">
                        {module.department}
                      </p>
                    </div>
                    {metrics && (
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${colorClass.bg} ${colorClass.text} ${colorClass.border}`}>
                        {statusLabel}
                      </span>
                    )}
                  </div>

                  {/* Card Metrics Info */}
                  {hasError ? (
                    <div className="my-6 py-4 px-4 bg-rose-500/5 border border-rose-500/10 rounded-xl text-center">
                      <p className="text-xs text-rose-400 font-medium">Failed to sync: {module.error}</p>
                    </div>
                  ) : !metrics ? (
                    <div className="my-6 py-4 px-4 bg-slate-800/20 border border-slate-800/50 rounded-xl text-center">
                      <div className="w-5 h-5 border-2 border-slate-700 border-t-sky-400 rounded-full animate-spin mx-auto mb-2" />
                      <p className="text-xs text-slate-500">Loading module status...</p>
                    </div>
                  ) : (
                    <div className="my-6 space-y-4">
                      {/* Percent & Progress Bar */}
                      <div className="flex justify-between items-end">
                        <div>
                          <span className="text-3xl font-extrabold text-slate-50 font-mono">
                            {metrics.percentComplete}%
                          </span>
                          <span className="text-slate-400 text-xs ml-1 font-semibold">complete</span>
                        </div>
                        <div className="text-right text-xs font-mono text-slate-400">
                          <span>{metrics.completedValue.toLocaleString()}</span>
                          <span className="text-slate-500"> / {metrics.totalValue.toLocaleString()}</span>
                        </div>
                      </div>

                      <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-850">
                        <div
                          className={`h-full rounded-full transition-all duration-1000 ${
                            isGreen ? 'bg-emerald-400' : isRed ? 'bg-rose-400' : 'bg-amber-400'
                          }`}
                          style={{ width: `${metrics.percentComplete}%` }}
                        />
                      </div>

                      {/* Not Started Warning Callout */}
                      {metrics.notStartedCount > 0 && (
                        <div className="p-3 bg-slate-950/40 border border-slate-800/80 rounded-lg flex items-center justify-between text-xs text-slate-400">
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-rose-400" /> Not Started segments:
                          </span>
                          <span className="font-bold font-mono text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded">
                            {metrics.notStartedCount} ({metrics.notStartedPercent}%)
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Card CTA Link */}
                <Link
                  to={`/module/${module.id}`}
                  className="mt-2 flex items-center justify-between w-full bg-slate-850 hover:bg-slate-800 border border-slate-800 hover:border-slate-700/60 rounded-xl px-4 py-3 text-xs font-bold text-slate-300 hover:text-sky-400 transition duration-200 shadow-sm"
                >
                  <span className="flex items-center gap-2">
                    <TrendingUp className="w-3.5 h-3.5 text-sky-400" /> View Detail Operations
                  </span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
