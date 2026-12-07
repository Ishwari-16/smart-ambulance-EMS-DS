import React, { useState } from 'react';
import { Ambulance, AmbulanceStatus } from '../../types';
import { AMBULANCE_STATUS_CONFIG } from '../../utils/storage';
import { AddAmbulanceModal } from './AddAmbulanceModal';
import {
  Ambulance as AmbulanceIcon,
  Plus,
  Phone,
  MapPin,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  Layers,
  ArrowRight,
  Radio,
  Navigation,
} from 'lucide-react';

interface AmbulanceManagementProps {
  ambulances: Ambulance[];
  onAddAmbulance: (ambulance: Ambulance) => void;
  onUpdateAmbulanceStatus: (ambulanceId: string, newStatus: AmbulanceStatus) => void;
}

export const AmbulanceManagement: React.FC<AmbulanceManagementProps> = ({
  ambulances,
  onAddAmbulance,
  onUpdateAmbulanceStatus,
}) => {
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Stats
  const total = ambulances.length;
  const availableCount = ambulances.filter((a) => a.status === 'Available').length;
  const assignedCount = ambulances.filter((a) => a.status === 'Assigned').length;
  const onTheWayCount = ambulances.filter((a) => a.status === 'On the Way').length;
  const busyCount = ambulances.filter((a) => a.status === 'Busy').length;
  const completedCount = ambulances.filter((a) => a.status === 'Completed').length;
  const inServiceTotal = assignedCount + onTheWayCount + busyCount;

  // Filtered ambulances
  const filtered = ambulances.filter((a) => {
    const matchesSearch =
      a.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.driverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.plateNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.currentLocationName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (a.assignedEmergencyId && a.assignedEmergencyId.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus = statusFilter === 'ALL' || a.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const availableQueue = ambulances.filter((a) => a.status === 'Available');

  // Status cycle options
  const statusCycleList: AmbulanceStatus[] = [
    'Available',
    'Assigned',
    'On the Way',
    'Busy',
    'Completed',
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-extrabold text-[#0F2042] tracking-tight flex items-center gap-2">
            <AmbulanceIcon className="w-5 h-5 text-emerald-600" />
            Ambulance Fleet & Dispatch Status Console
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor real-time fleet availability, track active dispatches, and manage the FIFO ready queue
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-md shadow-xs transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Ambulance</span>
        </button>
      </div>

      {/* KPI Cards (5 status categories) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {/* Available */}
        <div className="bg-emerald-50/80 p-3.5 rounded-lg border border-emerald-200 shadow-xs">
          <span className="text-xs font-bold text-emerald-800 uppercase flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Available (Green)
          </span>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-700 mt-1">
            {availableCount}
          </p>
          <span className="text-[11px] text-emerald-600">Ready in FIFO Queue</span>
        </div>

        {/* Assigned */}
        <div className="bg-sky-50/80 p-3.5 rounded-lg border border-sky-200 shadow-xs">
          <span className="text-xs font-bold text-sky-800 uppercase flex items-center gap-1">
            <Radio className="w-3.5 h-3.5 text-sky-600" />
            Assigned
          </span>
          <p className="text-2xl font-bold font-mono tabular-nums text-sky-800 mt-1">
            {assignedCount}
          </p>
          <span className="text-[11px] text-sky-700">Triage Allocated</span>
        </div>

        {/* On the Way */}
        <div className="bg-blue-50/80 p-3.5 rounded-lg border border-blue-200 shadow-xs">
          <span className="text-xs font-bold text-blue-800 uppercase flex items-center gap-1">
            <Navigation className="w-3.5 h-3.5 text-blue-600" />
            On the Way
          </span>
          <p className="text-2xl font-bold font-mono tabular-nums text-blue-800 mt-1">
            {onTheWayCount}
          </p>
          <span className="text-[11px] text-blue-700">En-Route to Scene</span>
        </div>

        {/* Busy */}
        <div className="bg-amber-50/80 p-3.5 rounded-lg border border-amber-200 shadow-xs">
          <span className="text-xs font-bold text-amber-800 uppercase flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            Busy
          </span>
          <p className="text-2xl font-bold font-mono tabular-nums text-amber-800 mt-1">
            {busyCount}
          </p>
          <span className="text-[11px] text-amber-700">Patient Transport</span>
        </div>

        {/* Completed / Total */}
        <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs col-span-2 sm:col-span-1">
          <span className="text-xs font-medium text-slate-500 uppercase flex items-center justify-between">
            <span>Completed / Total</span>
            <span className="text-xs font-mono font-bold text-indigo-600">{completedCount}</span>
          </span>
          <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">{total}</p>
          <span className="text-[11px] text-slate-500">Fleet Active: {inServiceTotal}</span>
        </div>
      </div>

      {/* FIFO Dispatch Queue Visualizer */}
      <div className="bg-[#0F2042] text-white p-4 rounded-lg shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-blue-900/60 pb-2">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-bold text-sky-200 uppercase tracking-wider">
              Ambulance Availability Queue (FIFO Readiness Line)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-emerald-300">
            Enqueue at Rear · Dequeue at Front for Emergency Dispatch
          </span>
        </div>

        <div className="p-3 bg-black/25 rounded-md border border-blue-900/50">
          {availableQueue.length === 0 ? (
            <p className="text-xs text-amber-300 py-1">
              Queue is currently empty! All units are currently assigned, on the way, or transporting patients.
            </p>
          ) : (
            <div className="flex items-center gap-2.5 overflow-x-auto py-1">
              {availableQueue.map((amb, index) => {
                const isFront = index === 0;
                const isRear = index === availableQueue.length - 1;
                return (
                  <div key={amb.id} className="flex items-center gap-2 shrink-0">
                    <div className="p-2.5 rounded-lg bg-blue-950/80 border border-sky-600/50 min-w-[130px] text-center shadow-xs">
                      <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                        <span
                          className={`px-1.5 py-0.2 rounded font-bold ${
                            isFront
                              ? 'bg-emerald-500 text-black'
                              : isRear
                              ? 'bg-sky-500 text-black'
                              : 'text-slate-400'
                          }`}
                        >
                          {isFront ? 'FRONT' : isRear ? 'REAR' : `POS #${index + 1}`}
                        </span>
                        <span className="text-slate-400">{amb.plateNumber}</span>
                      </div>
                      <p className="font-mono text-sm font-bold text-white">{amb.id}</p>
                      <p className="text-[11px] text-sky-200 truncate mt-0.5">{amb.driverName}</p>
                      <p className="text-[10px] text-slate-400 mt-1 truncate">
                        {amb.currentLocationName.split('(')[0]}
                      </p>
                    </div>

                    {!isRear && (
                      <ArrowRight className="w-4 h-4 text-sky-400/60 shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by ID, Driver, Plate, Location or Assigned Emergency..."
            className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="p-1.5 bg-white border border-slate-200 rounded text-slate-700 focus:outline-none"
          >
            <option value="ALL">All Statuses ({total})</option>
            <option value="Available">Available ({availableCount})</option>
            <option value="Assigned">Assigned ({assignedCount})</option>
            <option value="On the Way">On the Way ({onTheWayCount})</option>
            <option value="Busy">Busy ({busyCount})</option>
            <option value="Completed">Completed ({completedCount})</option>
          </select>
        </div>
      </div>

      {/* Ambulance Grid Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((amb) => {
          const cfg = AMBULANCE_STATUS_CONFIG[amb.status] || AMBULANCE_STATUS_CONFIG.Available;

          return (
            <div
              key={amb.id}
              className={`bg-white rounded-lg border p-4 shadow-xs flex flex-col justify-between transition-all ${
                amb.status === 'Available'
                  ? 'border-emerald-200 hover:border-emerald-300'
                  : amb.status === 'Assigned'
                  ? 'border-sky-200 hover:border-sky-300'
                  : amb.status === 'On the Way'
                  ? 'border-blue-200 hover:border-blue-300'
                  : amb.status === 'Busy'
                  ? 'border-amber-200 hover:border-amber-300'
                  : 'border-indigo-200'
              }`}
            >
              <div>
                {/* Header row */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-base font-extrabold text-slate-900">
                        {amb.id}
                      </span>
                      <span className="text-xs font-mono text-slate-500 px-1.5 py-0.5 bg-slate-100 rounded">
                        {amb.plateNumber}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700 mt-1">{amb.driverName}</p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-bold border ${cfg.bg} ${cfg.text} ${cfg.border}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                    {amb.status}
                  </span>
                </div>

                {/* Details */}
                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{amb.driverContact}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{amb.currentLocationName}</span>
                  </div>
                  <div className="flex items-center justify-between pt-1 text-[11px]">
                    <span className="text-slate-500">Type:</span>
                    <span className="font-semibold text-slate-800">
                      {amb.vehicleType.split('(')[0]}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Trips Completed:</span>
                    <span className="font-mono font-bold text-slate-800">
                      {amb.totalTripsCompleted}
                    </span>
                  </div>

                  {/* Active Mission Display */}
                  {amb.assignedEmergencyId && (
                    <div className="p-2 bg-amber-50 border border-amber-200 rounded text-[11px] text-amber-900 mt-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold">Mission: {amb.assignedEmergencyId}</span>
                        <span className="font-mono text-[10px] text-amber-700">{amb.status}</span>
                      </div>
                      {amb.assignedPatientName && (
                        <p className="text-[10.5px] text-amber-800 mt-0.5">
                          Patient: {amb.assignedPatientName}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* Equipment Badges */}
                <div className="mt-3 pt-2.5 border-t border-slate-100">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold block mb-1">
                    Equipped:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {amb.equipment.slice(0, 3).map((eq, i) => (
                      <span
                        key={i}
                        className="text-[10px] px-1.5 py-0.5 rounded bg-slate-50 border border-slate-200 text-slate-600"
                      >
                        {eq}
                      </span>
                    ))}
                    {amb.equipment.length > 3 && (
                      <span className="text-[10px] text-slate-400 font-mono self-center">
                        +{amb.equipment.length - 3}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Status Change Workflow Controls */}
              <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-[11px]">
                <div className="flex items-center justify-between text-slate-400 text-[10.5px]">
                  <span>Cycle Status:</span>
                  <span className="font-mono">{amb.status}</span>
                </div>
                <div className="grid grid-cols-3 gap-1">
                  <button
                    disabled={amb.status === 'Available'}
                    onClick={() => onUpdateAmbulanceStatus(amb.id, 'Available')}
                    className={`px-1.5 py-1 rounded text-[10px] font-bold transition-colors ${
                      amb.status === 'Available'
                        ? 'opacity-40 cursor-not-allowed bg-slate-100 text-slate-400'
                        : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                    }`}
                  >
                    Available
                  </button>
                  <button
                    disabled={amb.status === 'On the Way'}
                    onClick={() => onUpdateAmbulanceStatus(amb.id, 'On the Way')}
                    className={`px-1.5 py-1 rounded text-[10px] font-bold transition-colors ${
                      amb.status === 'On the Way'
                        ? 'opacity-40 cursor-not-allowed bg-slate-100 text-slate-400'
                        : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
                    }`}
                  >
                    On the Way
                  </button>
                  <button
                    disabled={amb.status === 'Completed'}
                    onClick={() => onUpdateAmbulanceStatus(amb.id, 'Completed')}
                    className={`px-1.5 py-1 rounded text-[10px] font-bold transition-colors ${
                      amb.status === 'Completed'
                        ? 'opacity-40 cursor-not-allowed bg-slate-100 text-slate-400'
                        : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200'
                    }`}
                  >
                    Completed
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showAddModal && (
        <AddAmbulanceModal
          onClose={() => setShowAddModal(false)}
          onAddAmbulance={(newAmb) => {
            onAddAmbulance(newAmb);
            setShowAddModal(false);
          }}
          existingCount={ambulances.length}
        />
      )}
    </div>
  );
};
