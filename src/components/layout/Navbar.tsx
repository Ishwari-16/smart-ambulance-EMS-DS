import React, { useState, useEffect } from 'react';
import {
  Siren,
  Clock,
  Activity,
  RotateCcw,
  Menu,
  X,
  Play,
  Pause,
  Radio,
  LogOut,
} from 'lucide-react';
import type { AuthUser } from '../../types';

interface NavbarProps {
  currentUser: AuthUser;
  onLogout: () => void;
  onResetData: () => void;
  onQuickRegister: () => void;
  criticalCount: number;
  availableAmbulanceCount: number;
  isMobileMenuOpen: boolean;
  onToggleMobileMenu: () => void;
  isSimulationActive: boolean;
  onToggleSimulation: () => void;
  lastSimulatedTime: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onLogout,
  onResetData,
  onQuickRegister,
  criticalCount,
  availableAmbulanceCount,
  isMobileMenuOpen,
  onToggleMobileMenu,
  isSimulationActive,
  onToggleSimulation,
}) => {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const isAdmin = currentUser.role === 'Admin';
const isHospitalStaff = currentUser.role === 'Hospital Staff';
const canOperate = currentUser.role === 'Admin' || currentUser.role === 'Dispatcher';
  return (
    <header className="sticky top-0 z-40 bg-[#0F2042] text-white border-b border-blue-900/60 shadow-sm">
      <div className="flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-4 lg:px-6 h-16">
        {/* Left: Mobile Hamburger & Brand Wordmark */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Hamburger button on mobile / tablet */}
          <button
            onClick={onToggleMobileMenu}
            className="md:hidden p-2 rounded-md text-sky-200 hover:text-white hover:bg-blue-900/60 transition-colors"
            aria-label="Toggle Navigation Drawer"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-400 shrink-0">
            <Siren className="w-4 h-4 sm:w-5 sm:h-5 text-sky-400 animate-pulse" />
          </div>

          <div>
            <h1 className="text-sm sm:text-base font-bold tracking-tight text-white leading-tight whitespace-nowrap">
              Smart Ambulance & EMS
            </h1>
            <p className="text-[10px] sm:text-[11px] text-sky-200/80 hidden sm:block">
              Hospital Emergency Priority & Fleet Command Console
            </p>
          </div>
        </div>

        {/* Center: Live Simulation Status & Real-time Telemetry (Desktop/Tablet) */}
        {canOperate && (
        <div className="hidden xl:flex items-center gap-4 text-xs text-sky-100"> 
          {/* Simulation Toggle & Live Badge */}
          <button
            onClick={onToggleSimulation}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-bold border transition-colors ${
              isSimulationActive
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50 hover:bg-emerald-900'
                : 'bg-slate-800 text-slate-300 border-slate-600 hover:bg-slate-700'
            }`}
            title={isSimulationActive ? 'Click to Pause live simulation' : 'Click to Resume live simulation'}
          >
            {isSimulationActive ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span>LIVE SIMULATION</span>
                <Pause className="w-3 h-3 text-emerald-400 ml-0.5" />
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-slate-400" />
                <span>PAUSED</span>
                <Play className="w-3 h-3 text-sky-400 ml-0.5" />
              </>
            )}
          </button>

          {/* Critical Triage Count */}
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="font-semibold text-red-300 tabular-nums">
              {criticalCount} Critical (P1)
            </span>
          </div>

          <span className="text-sky-400/50">|</span>

          {/* Available Ambulances */}
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="text-emerald-300 font-medium tabular-nums">
              {availableAmbulanceCount} Available
            </span>
          </div>

          <span className="text-sky-400/50">|</span>

          {/* Clock */}
          <div className="flex items-center gap-1.5 font-mono text-sky-200">
            <Clock className="w-3.5 h-3.5 text-sky-400" />
            <span className="tabular-nums">{time}</span>
          </div>
        </div>
        )}

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Compact Simulation Indicator on Small/Medium Screens */}
          <button
            onClick={onToggleSimulation}
            className={`xl:hidden flex items-center gap-1 px-2 py-1 rounded text-[10px] font-bold border ${
              isSimulationActive
                ? 'bg-emerald-950 text-emerald-300 border-emerald-500/50'
                : 'bg-slate-800 text-slate-300 border-slate-600'
            }`}
            title="Toggle Live Simulation"
          >
            <Radio className={`w-3 h-3 ${isSimulationActive ? 'text-emerald-400 animate-pulse' : 'text-slate-400'}`} />
            <span>{isSimulationActive ? 'LIVE' : 'PAUSED'}</span>
          </button>

          {/* Authenticated Operator Identity */}
          <div className="hidden md:flex flex-col items-end leading-tight pr-1.5 border-r border-blue-800/70">
            <span className="text-[11px] font-bold text-white max-w-[140px] truncate">
              {currentUser.name}
            </span>
            <span className="text-[10px] text-sky-300 font-medium">{currentUser.role}</span>
          </div>

          {/* Reset Demo Data Button (Admin Only) */}
          <button
            onClick={onResetData}
            disabled={!isAdmin}
            className={`p-2 rounded-md border border-blue-900 transition-colors ${
              isAdmin
                ? 'text-sky-300 hover:text-white hover:bg-blue-900/60'
                : 'text-slate-500 opacity-45 cursor-not-allowed'
            }`}
            title={
              isAdmin
                ? 'Reset system database to default sample data'
                : 'Admin role required to reset system data'
            }
            aria-label="Reset sample data"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Quick 911 Call Register Button */}
          <button
            onClick={onQuickRegister}
            className="flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs font-bold rounded-md bg-red-600 hover:bg-red-500 text-white shadow-sm transition-colors whitespace-nowrap"
          >
            <Activity className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Emergency Intake</span>
            <span className="sm:hidden">911</span>
          </button>

          {/* Logout Button */}
          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 text-xs font-semibold rounded-md bg-blue-900/60 hover:bg-blue-800 text-sky-100 border border-blue-800 transition-colors whitespace-nowrap"
            title="Sign out of command console"
            aria-label="Logout"
          >
            <LogOut className="w-3.5 h-3.5 text-sky-300" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};
