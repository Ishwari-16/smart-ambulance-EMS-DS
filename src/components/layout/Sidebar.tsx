import React from 'react';
import {
  LayoutDashboard,
  UserPlus,
  AlertOctagon,
  Ambulance as AmbulanceIcon,
  Route,
  Users,
  History,
  BarChart3,
  ChevronRight,
  X,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import type { AuthUser } from '../../types';

export type ActiveTab =
  | 'dashboard'
  | 'register'
  | 'emergencies'
  | 'ambulances'
  | 'routes'
  | 'patients'
  | 'history'
  | 'analytics';

interface SidebarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  pendingEmergencyCount: number;
  criticalEmergencyCount: number;
  availableAmbulanceCount: number;
  totalPatientCount: number;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  currentUser: AuthUser;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  pendingEmergencyCount,
  criticalEmergencyCount,
  availableAmbulanceCount,
  totalPatientCount,
  isOpenMobile,
  onCloseMobile,
  currentUser,
  onLogout,
}) => {
  // 8 Core modules requested

  const allNavItems: Array<{
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    badge?: number | string;
    badgeColor?: string;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
    { id: 'register', label: 'Emergency Registration', icon: <UserPlus className="w-4 h-4 shrink-0" /> },
    {
      id: 'emergencies',
      label: 'Emergency Management',
      icon: <AlertOctagon className="w-4 h-4 shrink-0" />,
      badge: pendingEmergencyCount > 0 ? pendingEmergencyCount : undefined,
      badgeColor: criticalEmergencyCount > 0 ? 'bg-red-600 text-white' : 'bg-sky-600 text-white',
    },
    {
      id: 'ambulances',
      label: 'Ambulance Management',
      icon: <AmbulanceIcon className="w-4 h-4 shrink-0" />,
      badge: availableAmbulanceCount,
      badgeColor: 'bg-emerald-600 text-white',
    },
    { id: 'routes', label: 'Route Management', icon: <Route className="w-4 h-4 shrink-0" /> },
    {
      id: 'patients',
      label: 'Patient Records',
      icon: <Users className="w-4 h-4 shrink-0" />,
      badge: totalPatientCount,
      badgeColor: 'bg-slate-700 text-white',
    },
    { id: 'history', label: 'Emergency History', icon: <History className="w-4 h-4 shrink-0" /> },
    { id: 'analytics', label: 'Reports and Analytics', icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
  ];

  const navItems = allNavItems.filter((item) => {
    if (currentUser.role === 'Hospital Staff') {
      return item.id !== 'register';
    }
    return true;
  });


  const handleNavClick = (tabId: ActiveTab) => {
    onSelectTab(tabId);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container: Fixed on Desktop, Slide-over Drawer on Mobile */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-[#0A192F] text-slate-300 border-r border-blue-900/50 flex flex-col shrink-0 select-none transition-transform duration-300 ease-in-out ${
          isOpenMobile ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Module Title & Mobile Close Button */}
        <div className="px-4 py-3.5 border-b border-blue-900/40 flex items-center justify-between">
          <p className="text-[11px] font-bold tracking-wider text-sky-300/80 uppercase">
            Command Modules
          </p>
          <button
            onClick={onCloseMobile}
            className="md:hidden text-slate-400 hover:text-white p-1 rounded hover:bg-blue-900/60"
            aria-label="Close Sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav List */}
        <nav className="p-2.5 space-y-1.5 flex-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium transition-colors text-left group ${
                  isActive
                    ? 'bg-sky-600 text-white font-semibold shadow-sm'
                    : 'text-slate-300 hover:bg-[#132A4A] hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={
                      isActive ? 'text-white' : 'text-sky-300/80 group-hover:text-white'
                    }
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                  {item.badge !== undefined && (
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10.5px] font-bold tabular-nums ${
                        item.badgeColor || 'bg-slate-700 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-80" />}
                </div>
              </button>
            );
          })}
        </nav>

        {/* Signed-in Operator Footer & Logout */}
        <div className="p-3 border-t border-blue-900/50 bg-[#081427] space-y-2.5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-300 shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
              <p className="text-[10.5px] text-sky-300/90 truncate">{currentUser.role}</p>
            </div>
          </div>

          <button
            onClick={() => {
              onCloseMobile();
              onLogout();
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-[#132A4A] hover:bg-red-600/90 text-slate-200 hover:text-white border border-blue-900/60 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};
