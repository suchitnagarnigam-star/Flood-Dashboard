import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDashboard } from '../context/DashboardContext';
import { MODULE_REGISTRY } from '../config/registry';
import { ArrowLeft, AlertCircle } from 'lucide-react';

export const ModuleDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { modulesData, daysRemaining } = useDashboard();

  // Find the module configuration by id
  const moduleConfig = MODULE_REGISTRY.find((m) => m.id === id);

  if (!moduleConfig) {
    return (
      <div className="py-12 text-center space-y-4 max-w-md mx-auto">
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-full inline-block">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-100">Module Not Found</h3>
        <p className="text-xs text-slate-400">
          The requested module ID <code className="text-slate-200 bg-slate-900 px-1 py-0.5 rounded font-mono">"{id}"</code> is not registered in the system config.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-sky-400 hover:text-sky-300 mt-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Overview Dashboard
        </Link>
      </div>
    );
  }

  const moduleState = modulesData[moduleConfig.id];

  // Loading state
  if (!moduleState || moduleState.isLoading) {
    return (
      <div className="py-24 text-center space-y-4">
        <div className="w-12 h-12 border-4 border-slate-800 border-t-sky-400 rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-500">Loading {moduleConfig.name} operations data...</p>
      </div>
    );
  }

  // Error state
  if (moduleState.error) {
    return (
      <div className="py-12 text-center space-y-4 max-w-md mx-auto">
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-full inline-block">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-slate-100">Data Fetching Failed</h3>
        <p className="text-xs text-rose-400 font-semibold">{moduleState.error}</p>
        <p className="text-xs text-slate-400">
          Please check your sheet config and ensure the tab <code className="text-slate-200 bg-slate-900 px-1 py-0.5 rounded font-mono">"{moduleConfig.liveTab}"</code> exists.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-sky-400 hover:text-sky-300 mt-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Overview Dashboard
        </Link>
      </div>
    );
  }

  const { DetailView } = moduleConfig;

  return (
    <div className="space-y-6">
      {/* Navigation breadcrumbs */}
      <div className="flex items-center">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-sky-400 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Overview
        </Link>
        <span className="text-slate-600 mx-2 text-xs">/</span>
        <span className="text-xs text-slate-500">{moduleConfig.name}</span>
      </div>

      {/* Render the Custom Module detail view */}
      <DetailView
        liveData={moduleState.live}
        historyData={moduleState.history}
        daysRemaining={daysRemaining}
      />
    </div>
  );
};
