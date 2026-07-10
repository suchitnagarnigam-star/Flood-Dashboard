import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useDashboard } from '../context/DashboardContext';
import { MODULE_REGISTRY } from '../config/registry';
import {
  LayoutDashboard,
  RefreshCw,
  Calendar,
  AlertTriangle,
  Database,
  Menu,
  X,
  Clock,
  Settings,
  Waves,
  Ruler,
  Droplet
} from 'lucide-react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    isLoadingAll,
    isRefreshing,
    lastUpdated,
    isMockFallback,
    targetDate,
    setTargetDate,
    refreshAllData,
  } = useDashboard();

  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Dynamic icon selector based on module type
  const getModuleIcon = (id: string) => {
    switch (id) {
      case 'desilting':
        return <Ruler className="w-4 h-4" />;
      case 'gully-cleaning':
        return <Droplet className="w-4 h-4" />;
      default:
        return <Waves className="w-4 h-4" />;
    }
  };

  const handleRefresh = async () => {
    if (isRefreshing || isLoadingAll) return;
    await refreshAllData();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      
      {/* Top Banner for Mock Data Mode */}
      {isMockFallback && (
        <div className="bg-gradient-to-r from-amber-600/90 to-amber-700/90 border-b border-amber-500/30 text-white px-4 py-2 text-center text-xs font-semibold tracking-wide flex items-center justify-center gap-2 shadow-inner">
          <AlertTriangle className="w-4 h-4 animate-bounce" />
          <span>Demo Mode Active: Falling back to local mock data. Set up VITE_GOOGLE_SHEETS_API_KEY and VITE_MASTER_SHEET_ID to connect your live sheets.</span>
        </div>
      )}

      {/* Main Container */}
      <div className="flex flex-1 flex-col md:flex-row relative">
        
        {/* Sidebar Nav (Desktop) */}
        <aside className="hidden md:flex flex-col w-64 bg-slate-900 border-r border-slate-800 shadow-2xl relative z-10">
          {/* Brand header */}
          <div className="p-6 border-b border-slate-800/80 flex items-center gap-3">
            <div className="p-2 bg-sky-500/10 border border-sky-500/20 text-sky-400 rounded-lg shadow-inner">
              <Waves className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="font-extrabold text-sm tracking-wide text-slate-100 uppercase">Monsoon Prep</h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">MC Ludhiana</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
            <Link
              to="/"
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
                location.pathname === '/'
                  ? 'bg-sky-500/10 text-sky-400 border-l-2 border-sky-400 shadow-md shadow-sky-950/25'
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Overview Dashboard
            </Link>

            <div className="pt-4 pb-2 px-4">
              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">
                Preparedness Modules
              </span>
            </div>

            {MODULE_REGISTRY.map((module) => {
              const url = `/module/${module.id}`;
              const isActive = location.pathname === url;
              return (
                <Link
                  key={module.id}
                  to={url}
                  className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-sky-500/10 text-sky-400 border-l-2 border-sky-400 shadow-md shadow-sky-950/25'
                      : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {getModuleIcon(module.id)}
                    <span className="truncate max-w-[140px]">{module.name}</span>
                  </div>
                </Link>
              );
            })}
          </nav>

          {/* Sidebar Footer info */}
          <div className="p-4 border-t border-slate-800 bg-slate-950/20 text-[10px] text-slate-500 space-y-1">
            <p className="font-semibold uppercase tracking-wider">Sync Details:</p>
            <div className="flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-slate-400" />
              <span>Sync {lastUpdated ? `at ${lastUpdated}` : 'Loading...'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Database className="w-3 h-3 text-slate-400" />
              <span>Mode: {isMockFallback ? 'Local Mock' : 'Google Sheets API'}</span>
            </div>
          </div>
        </aside>

        {/* Mobile Header */}
        <header className="flex md:hidden items-center justify-between bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-20 shadow-lg">
          <div className="flex items-center gap-2.5">
            <Waves className="w-5 h-5 text-sky-400" />
            <div>
              <h1 className="font-bold text-xs tracking-wide uppercase text-slate-100">Monsoon Prep</h1>
              <p className="text-[9px] font-bold text-slate-500 uppercase">MC Ludhiana</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRefresh}
              className={`p-2 bg-slate-800 border border-slate-700/50 rounded-lg text-slate-300 transition ${
                isRefreshing ? 'opacity-50' : 'hover:bg-slate-700'
              }`}
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 bg-slate-800 border border-slate-700/50 rounded-lg text-slate-300 hover:bg-slate-700"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 top-[61px] bg-slate-950/95 backdrop-blur-md z-20 flex flex-col border-b border-slate-800 animate-fadeIn">
            <nav className="flex-1 p-6 space-y-3">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-lg text-base font-semibold transition-all ${
                  location.pathname === '/'
                    ? 'bg-sky-500/10 text-sky-400 border-l-4 border-sky-400'
                    : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                <LayoutDashboard className="w-5 h-5" />
                Overview Dashboard
              </Link>

              <div className="pt-6 pb-2 border-b border-slate-800/80">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                  Preparedness Modules
                </span>
              </div>

              {MODULE_REGISTRY.map((module) => {
                const url = `/module/${module.id}`;
                const isActive = location.pathname === url;
                return (
                  <Link
                    key={module.id}
                    to={url}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3.5 rounded-lg text-base font-semibold transition-all ${
                      isActive
                        ? 'bg-sky-500/10 text-sky-400 border-l-4 border-sky-400'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {getModuleIcon(module.id)}
                    {module.name}
                  </Link>
                );
              })}
            </nav>

            <div className="p-6 border-t border-slate-800 bg-slate-900 flex justify-between items-center text-xs text-slate-400">
              <div className="space-y-1">
                <p>Sync: {lastUpdated ? lastUpdated : 'Loading'}</p>
                <p>Source: {isMockFallback ? 'Mock Data' : 'Sheets API'}</p>
              </div>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowSettings(true);
                }}
                className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 border border-slate-700/50 rounded-lg"
              >
                <Settings className="w-3.5 h-3.5" />
                Configure Date
              </button>
            </div>
          </div>
        )}

        {/* Content Area */}
        <main className="flex-1 flex flex-col min-w-0 p-4 md:p-8 space-y-6">
          {/* Top Control Bar (Desktop Only) */}
          <div className="hidden md:flex justify-between items-center bg-slate-900/40 border border-slate-800/80 px-6 py-3.5 rounded-xl backdrop-blur-sm">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Commissioner, Municipal Corporation, Ludhiana — Flood Preparedness Portal
              </span>
            </div>

            <div className="flex items-center gap-4">
              {/* Target Date Selector */}
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Calendar className="w-4 h-4 text-sky-400" />
                <span>Monsoon Target:</span>
                <span className="font-bold text-slate-200 bg-slate-850 px-2 py-1 rounded border border-slate-800">
                  {targetDate}
                </span>
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  className="p-1.5 hover:bg-slate-800 rounded transition text-slate-400 hover:text-slate-200 border border-transparent hover:border-slate-700"
                  title="Configure target date"
                >
                  <Settings className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Refresh Trigger */}
              <div className="h-4 w-[1px] bg-slate-800" />
              <button
                onClick={handleRefresh}
                disabled={isRefreshing || isLoadingAll}
                className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:border-slate-700 text-slate-950 font-bold px-4 py-1.5 rounded-lg text-xs transition duration-200 border border-sky-400/20 shadow-md shadow-sky-950/20 cursor-pointer disabled:cursor-not-allowed"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                {isRefreshing ? 'Refreshing...' : 'Sync Live Data'}
              </button>
            </div>
          </div>

          {/* Quick Config Modal (Floating settings panel) */}
          {showSettings && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 animate-slideDown">
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-slate-200 flex items-center gap-2">
                  <Settings className="w-4 h-4 text-sky-400" /> Configure Operations Parameters
                </h3>
                <p className="text-xs text-slate-400">
                  Update the target completion date to calculate accurate countdown limits across all department modules.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="bg-slate-950 border border-slate-800 text-sm rounded-lg px-3 py-1.5 text-slate-200 font-mono focus:border-sky-500 focus:ring-1 focus:ring-sky-500/50 outline-none"
                />
                <button
                  onClick={() => setShowSettings(false)}
                  className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg border border-slate-700/50"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {/* Main App Content View */}
          {isLoadingAll ? (
            <div className="flex-1 flex flex-col items-center justify-center py-24 space-y-4">
              <div className="relative flex items-center justify-center">
                <div className="w-16 h-16 rounded-full border-4 border-slate-800 border-t-sky-400 animate-spin" />
                <Waves className="w-6 h-6 text-sky-400 absolute animate-pulse" />
              </div>
              <div className="text-center">
                <h3 className="font-bold text-base text-slate-200">Loading Prep Portals</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-[280px]">
                  Downloading and parsing live Google Sheets snapshot for all preparedness segments.
                </p>
              </div>
            </div>
          ) : (
            <div className="animate-fadeIn">{children}</div>
          )}
        </main>
      </div>
    </div>
  );
};
