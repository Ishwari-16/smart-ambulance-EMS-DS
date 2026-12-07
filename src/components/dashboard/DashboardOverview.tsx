import React from 'react';
import {
  EmergencyRequest,
  Ambulance,
  CompletedEmergency,
  PriorityLevel,
} from '../../types';
import { PRIORITY_CONFIG, AMBULANCE_STATUS_CONFIG } from '../../utils/storage';
import {
  AlertOctagon,
  Ambulance as AmbulanceIcon,
  CheckCircle2,
  Clock,
  ArrowRight,
  ShieldAlert,
  Flame,
  Radio,
  MapPin,
  Send,
  Binary,
  Info,
  TrendingUp,
} from 'lucide-react';

interface DashboardOverviewProps {
  emergencies: EmergencyRequest[];
  ambulances: Ambulance[];
  completedCases: CompletedEmergency[];
  onNavigate: (tab: any) => void;
  onDispatch: (emergency: EmergencyRequest) => void;
  onViewRoute: (sourceId?: string, destId?: string) => void;
  isSimulationActive: boolean;
  lastSimulatedTime: string;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  emergencies,
  ambulances,
  completedCases,
  onNavigate,
  onDispatch,
  onViewRoute,
  isSimulationActive,
  lastSimulatedTime,
}) => {
  // Statistics calculations
  const totalEmergencyRequests = emergencies.length + completedCases.length;
  const criticalEmergencies = emergencies.filter(
    (e) => e.priority === 'P1' && e.status !== 'Completed'
  ).length;

  const availableAmbulances = ambulances.filter((a) => a.status === 'Available').length;
  const busyAmbulances = ambulances.filter(
    (a) => a.status === 'Busy' || a.status === 'On the Way' || a.status === 'Assigned'
  ).length;
  const completedCount = completedCases.length;

  // Average response time calculation
  const avgResponseTime =
    completedCases.length > 0
      ? (
          completedCases.reduce((acc, c) => acc + c.responseTimeMins, 0) / completedCases.length
        ).toFixed(1)
      : '5.8';

  // Active emergencies sorted by priority (Min-Heap triage order)
  const activePending = emergencies
    .filter((e) => e.status === 'Pending')
    .sort((a, b) => {
      const pOrder: Record<PriorityLevel, number> = { P1: 1, P2: 2, P3: 3, P4: 4 };
      return pOrder[a.priority] - pOrder[b.priority];
    });

  const activeAssigned = emergencies.filter((e) => e.status === 'Assigned');

  // Next available ambulance in FIFO queue
  const nextAvailableAmbulance = ambulances.find((a) => a.status === 'Available');

  return (
    <div className="space-y-6">
      {/* Simulation Disclaimer & Live Status Banner */}
      <div className="p-3 rounded-lg bg-blue-50/90 border border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-blue-900">
          <Info className="w-4 h-4 text-blue-600 shrink-0" />
          <span>
            <strong className="font-bold">Real-Time Simulation Mode:</strong> Telemetry updates are simulated for academic demonstration and do not represent actual emergency dispatch data.
          </span>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 font-mono text-[11px] text-blue-800">
          <span className="flex items-center gap-1 font-bold">
            <span
              className={`w-2 h-2 rounded-full ${
                isSimulationActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
              }`}
            />
            {isSimulationActive ? 'LIVE ACTIVE' : 'PAUSED'}
          </span>
          <span>· Last sync: {lastSimulatedTime || 'Just now'}</span>
        </div>
      </div>

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-extrabold text-[#0F2042] tracking-tight">
            Central Emergency Command Dashboard
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time emergency prioritization, fleet status, and rapid route coordination
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onNavigate('register')}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-md bg-red-600 hover:bg-red-700 text-white shadow-sm transition-colors"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Register Emergency</span>
          </button>
          <button
            onClick={() => onNavigate('routes')}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 shadow-sm transition-colors"
          >
            <MapPin className="w-3.5 h-3.5 text-sky-600" />
            <span>Interactive Road Graph</span>
          </button>
        </div>
      </div>

      {/* 5 Core Statistics Cards + Avg Response Time (Responsive: 1-col mobile, 2-col tablet, 5-col desktop) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* Card 1: Total Emergency Requests */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between transition-all hover:border-slate-300">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Total Requests</span>
            <AlertOctagon className="w-4 h-4 text-slate-400" />
          </div>
          <div>
            <span className="text-3xl font-extrabold font-mono tabular-nums text-slate-900 transition-all">
              {totalEmergencyRequests}
            </span>
            <span className="text-xs text-slate-500 ml-1.5 font-normal">all logged</span>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>In Queue / En-Route:</span>
            <span className="font-semibold text-slate-800 tabular-nums">
              {emergencies.filter((e) => e.status !== 'Completed').length}
            </span>
          </div>
        </div>

        {/* Card 2: Critical Emergencies (Red) */}
        <div className="bg-red-50/80 p-4 rounded-xl border border-red-200 shadow-xs flex flex-col justify-between transition-all hover:border-red-300">
          <div className="flex items-center justify-between text-red-700 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-red-600" />
              Critical (P1)
            </span>
            <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse" />
          </div>
          <div>
            <span className="text-3xl font-extrabold font-mono tabular-nums text-red-700 transition-all">
              {criticalEmergencies}
            </span>
            <span className="text-xs text-red-600/80 ml-1.5 font-medium">immediate triage</span>
          </div>
          <div className="mt-3 pt-2 border-t border-red-200/60 flex items-center justify-between text-[11px] text-red-800">
            <span>Min-Heap Root:</span>
            <span className="font-bold">
              {criticalEmergencies > 0 ? 'Urgent Dispatch' : 'Normal'}
            </span>
          </div>
        </div>

        {/* Card 3: Available Ambulances (Green) */}
        <div className="bg-emerald-50/80 p-4 rounded-xl border border-emerald-200 shadow-xs flex flex-col justify-between transition-all hover:border-emerald-300">
          <div className="flex items-center justify-between text-emerald-800 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1">
              <AmbulanceIcon className="w-3.5 h-3.5 text-emerald-600" />
              Available Fleet
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <div>
            <span className="text-3xl font-extrabold font-mono tabular-nums text-emerald-700 transition-all">
              {availableAmbulances}
            </span>
            <span className="text-xs text-emerald-600/80 ml-1.5 font-medium">ready on standby</span>
          </div>
          <div className="mt-3 pt-2 border-t border-emerald-200/60 flex items-center justify-between text-[11px] text-emerald-800">
            <span>FIFO Front:</span>
            <span className="font-mono font-semibold">
              {nextAvailableAmbulance ? nextAvailableAmbulance.id : 'None'}
            </span>
          </div>
        </div>

        {/* Card 4: Busy Ambulances (Amber) */}
        <div className="bg-amber-50/80 p-4 rounded-xl border border-amber-200 shadow-xs flex flex-col justify-between transition-all hover:border-amber-300">
          <div className="flex items-center justify-between text-amber-800 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider flex items-center gap-1">
              <Radio className="w-3.5 h-3.5 text-amber-600" />
              Busy / In Transit
            </span>
            <Clock className="w-3.5 h-3.5 text-amber-600" />
          </div>
          <div>
            <span className="text-3xl font-extrabold font-mono tabular-nums text-amber-800 transition-all">
              {busyAmbulances}
            </span>
            <span className="text-xs text-amber-700/80 ml-1.5 font-medium">active mission</span>
          </div>
          <div className="mt-3 pt-2 border-t border-amber-200/60 flex items-center justify-between text-[11px] text-amber-800">
            <span>Assigned / On Way:</span>
            <span className="font-semibold">{busyAmbulances}</span>
          </div>
        </div>

        {/* Card 5: Completed Emergencies */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between transition-all hover:border-slate-300">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium uppercase tracking-wider flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />
              Completed Cases
            </span>
            <span className="text-[10px] font-mono text-slate-400">Total</span>
          </div>
          <div>
            <span className="text-3xl font-extrabold font-mono tabular-nums text-slate-900 transition-all">
              {completedCount}
            </span>
            <span className="text-xs text-slate-500 ml-1.5 font-normal">resolved</span>
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Avg Response:</span>
            <span className="font-mono font-semibold text-slate-800">{avgResponseTime} min</span>
          </div>
        </div>
      </div>

      {/* Main Content Split: Recent Emergency Requests + Live Fleet Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2 Cols): Live Emergency Requests */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col">
          <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-red-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Recent Emergency Requests (Priority Queue)
              </h3>
            </div>
            <button
              onClick={() => onNavigate('emergencies')}
              className="text-xs text-sky-600 hover:text-sky-800 font-semibold flex items-center gap-1 transition-colors"
            >
              <span>Manage All ({emergencies.length})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 overflow-x-auto flex-1">
            {activePending.length === 0 && activeAssigned.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm font-semibold">No active pending emergency requests</p>
                <p className="text-xs text-slate-400 mt-1">
                  All requests have been successfully dispatched or completed.
                </p>
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3">Priority / ID</th>
                    <th className="py-2.5 px-3">Patient & Condition</th>
                    <th className="py-2.5 px-3">Location</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[...activePending, ...activeAssigned].slice(0, 6).map((req) => {
                    const priorityCfg = PRIORITY_CONFIG[req.priority];
                    const isPending = req.status === 'Pending';
                    return (
                      <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-3">
                          <div className="flex flex-col gap-1">
                            <span
                              className={`inline-block px-1.5 py-0.5 rounded text-[10.5px] font-bold border ${priorityCfg.badgeClass}`}
                            >
                              {req.priority}
                            </span>
                            <span className="font-mono text-[11px] text-slate-500">{req.id}</span>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-bold text-slate-900">{req.patientName}</p>
                          <p className="text-[11px] text-slate-500 font-medium">{req.emergencyType}</p>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {req.patientId} · {req.age} yrs
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <div className="flex items-center gap-1 text-slate-700">
                            <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="font-medium truncate max-w-[140px]">
                              {req.locationName}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {req.reportedAt}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          {isPending ? (
                            <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded text-[11px] font-semibold">
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                              Pending Dispatch
                            </span>
                          ) : (
                            <div className="space-y-0.5">
                              <span className="inline-flex items-center gap-1 text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded text-[11px] font-semibold">
                                On Route ({req.assignedAmbulanceId})
                              </span>
                              <p className="text-[10px] text-slate-500 truncate max-w-[130px]">
                                Hosp: {req.destinationHospitalName?.split('(')[0]}
                              </p>
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right">
                          {isPending ? (
                            <button
                              onClick={() => onDispatch(req)}
                              className="px-2.5 py-1.5 rounded text-[11px] font-bold bg-[#0F2042] text-white hover:bg-blue-900 transition-colors shadow-xs inline-flex items-center gap-1"
                            >
                              <Send className="w-3 h-3 text-sky-400" />
                              <span>Dispatch</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => onViewRoute(req.assignedAmbulanceId, req.locationId)}
                              className="px-2.5 py-1.5 rounded text-[11px] font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors inline-flex items-center gap-1"
                            >
                              <MapPin className="w-3 h-3 text-slate-500" />
                              <span>Route</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right Column (1 Col): Ambulance Fleet Availability & FIFO Queue */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col">
          <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AmbulanceIcon className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">Fleet Availability</h3>
            </div>
            <button
              onClick={() => onNavigate('ambulances')}
              className="text-xs text-sky-600 hover:text-sky-800 font-semibold flex items-center gap-1"
            >
              <span>Manage Fleet</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="p-3 bg-slate-50 border-b border-slate-200 text-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="font-semibold text-slate-700">Dispatch Ready Line (FIFO)</span>
              <span className="text-[10px] text-slate-500 font-mono">First-In First-Out</span>
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto py-1">
              {ambulances
                .filter((a) => a.status === 'Available')
                .map((a, idx) => (
                  <div
                    key={a.id}
                    className="shrink-0 px-2.5 py-1 bg-white border border-emerald-300 rounded text-center shadow-2xs"
                  >
                    <div className="text-[10px] text-emerald-700 font-bold">
                      {idx === 0 ? 'FRONT' : `#${idx + 1}`}
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-800">{a.id}</div>
                  </div>
                ))}
              {ambulances.filter((a) => a.status === 'Available').length === 0 && (
                <span className="text-xs text-red-600 font-medium">
                  Queue empty - all ambulances dispatched or in transit.
                </span>
              )}
            </div>
          </div>

          <div className="p-3 divide-y divide-slate-100 flex-1 overflow-y-auto max-h-[360px]">
            {ambulances.map((amb) => {
              const cfg = AMBULANCE_STATUS_CONFIG[amb.status] || AMBULANCE_STATUS_CONFIG.Available;
              return (
                <div key={amb.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-slate-900">{amb.id}</span>
                      <span className="text-slate-400">·</span>
                      <span className="font-medium text-slate-700">{amb.driverName}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[170px]">
                      {amb.currentLocationName}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10.5px] font-bold border ${cfg.bg} ${cfg.text} ${cfg.border}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                      {amb.status}
                    </span>
                    <p className="text-[10px] text-slate-400 mt-0.5">{amb.vehicleType.split('(')[0]}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
            <span>Fleet Total: {ambulances.length} Units</span>
            <span className="text-emerald-700 font-semibold">{availableAmbulances} Standby Ready</span>
          </div>
        </div>
      </div>
    </div>
  );
};
