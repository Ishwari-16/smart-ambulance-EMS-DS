import React, { useState } from 'react';
import { EmergencyRequest, PriorityLevel, EmergencyStatus, Ambulance } from '../../types';
import { PRIORITY_CONFIG } from '../../utils/storage';
import {
  AlertOctagon,
  Search,
  Filter,
  ArrowUpDown,
  Send,
  CheckCircle2,
  MapPin,
  Flame,
  Phone,
  Eye,
  Trash2,
  Plus,
} from 'lucide-react';

interface EmergencyManagementProps {
  emergencies: EmergencyRequest[];
  ambulances: Ambulance[];
  onOpenDispatch: (emergency: EmergencyRequest) => void;
  onCompleteEmergency: (emergencyId: string) => void;
  onDeleteEmergency: (emergencyId: string) => void;
  onViewRoute: (sourceId?: string, destId?: string) => void;
  onInsertSampleEmergency?: () => void;
}

export const EmergencyManagement: React.FC<EmergencyManagementProps> = ({
  emergencies,
  ambulances,
  onOpenDispatch,
  onCompleteEmergency,
  onDeleteEmergency,
  onViewRoute,
  onInsertSampleEmergency,
}) => {
  // Search & Filters
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'priority' | 'time' | 'status'>('priority');

  // Selected emergency for detail drawer/modal
  const [selectedEmergency, setSelectedEmergency] = useState<EmergencyRequest | null>(null);

  // Extract min handler: finds root of Min-Heap (first pending highest priority item)
  const handleExtractMin = () => {
    const pendingCases = emergencies.filter((e) => e.status === 'Pending');
    const sortedPending = [...pendingCases].sort((a, b) => {
      const pOrder: Record<PriorityLevel, number> = { P1: 1, P2: 2, P3: 3, P4: 4 };
      if (pOrder[a.priority] !== pOrder[b.priority]) {
        return pOrder[a.priority] - pOrder[b.priority];
      }
      return a.id.localeCompare(b.id);
    });

    if (sortedPending.length > 0) {
      onOpenDispatch(sortedPending[0]);
    }
  };

  // Filter logic
  const filtered = emergencies.filter((item) => {
    const matchesSearch =
      item.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.locationName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.emergencyType.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesPriority = priorityFilter === 'ALL' || item.priority === priorityFilter;
    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;

    return matchesSearch && matchesPriority && matchesStatus;
  });

  // Sort logic (Priority queue Min-Heap vs Reporting Time)
  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'priority') {
      const pOrder: Record<PriorityLevel, number> = { P1: 1, P2: 2, P3: 3, P4: 4 };
      if (pOrder[a.priority] !== pOrder[b.priority]) {
        return pOrder[a.priority] - pOrder[b.priority];
      }
      return a.status === 'Pending' ? -1 : 1;
    } else if (sortBy === 'status') {
      const statusOrder: Record<EmergencyStatus, number> = {
        Pending: 1,
        Assigned: 2,
        Completed: 3,
        Cancelled: 4,
      };
      return statusOrder[a.status] - statusOrder[b.status];
    } else {
      return b.id.localeCompare(a.id);
    }
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-extrabold text-[#0F2042] tracking-tight flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-red-600" />
            Emergency Requests & Triage Management
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Review incoming emergency calls sorted by urgency and manage ambulance dispatch
          </p>
        </div>

        {/* Priority Quick Badges & Actions */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-2 py-1 rounded bg-red-100 text-red-800 font-bold border border-red-200">
            {emergencies.filter((e) => e.priority === 'P1').length} Critical (P1)
          </span>
          <span className="px-2 py-1 rounded bg-amber-100 text-amber-800 font-bold border border-amber-200">
            {emergencies.filter((e) => e.priority === 'P2').length} High (P2)
          </span>
          <span className="px-2 py-1 rounded bg-sky-100 text-sky-800 font-bold border border-sky-200">
            {emergencies.filter((e) => e.priority === 'P3' || e.priority === 'P4').length} Moderate/Low
          </span>
          {onInsertSampleEmergency && (
            <button
              type="button"
              onClick={onInsertSampleEmergency}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold border border-slate-300 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Simulate Call</span>
            </button>
          )}
          <button
            type="button"
            disabled={emergencies.filter((e) => e.status === 'Pending').length === 0}
            onClick={handleExtractMin}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0F2042] hover:bg-blue-900 disabled:opacity-45 disabled:cursor-not-allowed text-white font-bold shadow-xs transition-colors"
          >
            <Send className="w-3.5 h-3.5 text-sky-400" />
            <span>Dispatch Next Urgent</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3.5 rounded-lg border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Patient name, Case ID, Type, or Location..."
            className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
        </div>

        {/* Controls Cluster */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Priority Filter */}
          <div className="flex items-center gap-1">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="p-1.5 bg-white border border-slate-200 rounded text-slate-700 focus:outline-none"
            >
              <option value="ALL">All Priorities</option>
              <option value="P1">P1 - Critical</option>
              <option value="P2">P2 - High</option>
              <option value="P3">P3 - Moderate</option>
              <option value="P4">P4 - Low</option>
            </select>
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="p-1.5 bg-white border border-slate-200 rounded text-slate-700 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="Pending">Pending Dispatch</option>
            <option value="Assigned">Assigned & En-Route</option>
            <option value="Completed">Completed</option>
          </select>

          {/* Sort By Toggle */}
          <div className="flex items-center gap-1">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="p-1.5 bg-white border border-slate-200 rounded text-slate-700 font-medium focus:outline-none"
            >
              <option value="priority">Sort: Priority (P1 → P4)</option>
              <option value="status">Sort: Status (Pending First)</option>
              <option value="time">Sort: Case ID / Recent</option>
            </select>
          </div>
        </div>
      </div>

      {/* Emergencies Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0F2042] text-white font-semibold">
              <tr>
                <th className="py-3 px-3.5">Priority / Case ID</th>
                <th className="py-3 px-3.5">Patient Details</th>
                <th className="py-3 px-3.5">Condition & Symptoms</th>
                <th className="py-3 px-3.5">Incident Location</th>
                <th className="py-3 px-3.5">Current Status</th>
                <th className="py-3 px-3.5">Assigned Unit</th>
                <th className="py-3 px-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No emergency requests match the selected filters.
                  </td>
                </tr>
              ) : (
                sorted.map((item) => {
                  const cfg = PRIORITY_CONFIG[item.priority];
                  const isPending = item.status === 'Pending';
                  const isAssigned = item.status === 'Assigned';
                  const isCompleted = item.status === 'Completed';

                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        item.priority === 'P1' && isPending ? 'bg-red-50/30' : ''
                      }`}
                    >
                      {/* Priority & Case ID */}
                      <td className="py-3.5 px-3.5">
                        <div className="flex flex-col gap-1 items-start">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold border ${cfg.badgeClass}`}
                          >
                            {item.priority === 'P1' && <Flame className="w-3 h-3 text-red-600" />}
                            {item.priority}
                          </span>
                          <span className="font-mono text-[11px] font-bold text-slate-700">
                            {item.id}
                          </span>
                        </div>
                      </td>

                      {/* Patient Details */}
                      <td className="py-3.5 px-3.5">
                        <p className="font-bold text-slate-900">{item.patientName}</p>
                        <p className="text-[11px] text-slate-500 font-mono">
                          ID: {item.patientId} · {item.age} yrs
                        </p>
                        <p className="text-[10.5px] text-slate-600 flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3 text-slate-400" />
                          {item.contact}
                        </p>
                      </td>

                      {/* Condition & Notes */}
                      <td className="py-3.5 px-3.5 max-w-[220px]">
                        <span className="font-semibold text-slate-800 block">
                          {item.emergencyType}
                        </span>
                        {item.notes ? (
                          <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 italic">
                            "{item.notes}"
                          </p>
                        ) : (
                          <span className="text-[10px] text-slate-400">No extra notes</span>
                        )}
                      </td>

                      {/* Location */}
                      <td className="py-3.5 px-3.5">
                        <div className="flex items-center gap-1 font-medium text-slate-800">
                          <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                          <span>{item.locationName}</span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono mt-0.5 block">
                          Reported: {item.reportedAt}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-3.5">
                        {isPending && (
                          <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 border border-amber-300 px-2.5 py-0.5 rounded text-[11px] font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                            Pending Dispatch
                          </span>
                        )}
                        {isAssigned && (
                          <span className="inline-flex items-center gap-1 text-sky-700 bg-sky-50 border border-sky-300 px-2.5 py-0.5 rounded text-[11px] font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" />
                            Dispatched / On Route
                          </span>
                        )}
                        {isCompleted && (
                          <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-300 px-2.5 py-0.5 rounded text-[11px] font-bold">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Completed
                          </span>
                        )}
                      </td>

                      {/* Assigned Ambulance */}
                      <td className="py-3.5 px-3.5">
                        {item.assignedAmbulanceId ? (
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1 font-mono font-bold text-slate-800">
                              <span>{item.assignedAmbulanceId}</span>
                              <span className="text-slate-400 text-[10px]">({item.assignedAmbulancePlate})</span>
                            </div>
                            <p className="text-[10.5px] text-slate-500">Dr: {item.driverName}</p>
                            {item.destinationHospitalName && (
                              <p className="text-[10px] text-sky-700 truncate max-w-[150px]">
                                Dest: {item.destinationHospitalName.split('(')[0]}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">Unassigned</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Dispatch button */}
                          {isPending && (
                            <button
                              onClick={() => onOpenDispatch(item)}
                              className="px-2.5 py-1.5 rounded text-[11px] font-bold bg-[#0F2042] text-white hover:bg-blue-900 transition-colors shadow-xs flex items-center gap-1"
                              title="Assign available ambulance"
                            >
                              <Send className="w-3 h-3 text-sky-400" />
                              <span>Dispatch</span>
                            </button>
                          )}

                          {/* Complete button */}
                          {isAssigned && (
                            <button
                              onClick={() => onCompleteEmergency(item.id)}
                              className="px-2.5 py-1.5 rounded text-[11px] font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-xs flex items-center gap-1"
                              title="Mark emergency as resolved and free ambulance"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Complete</span>
                            </button>
                          )}

                          {/* View Route on Road Graph */}
                          {item.assignedAmbulanceId && (
                            <button
                              onClick={() =>
                                onViewRoute(item.locationId, item.destinationHospitalId || 'H1')
                              }
                              className="p-1.5 text-slate-600 hover:text-sky-700 hover:bg-slate-100 rounded transition-colors"
                              title="View hospital route"
                            >
                              <MapPin className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {/* Details drawer button */}
                          <button
                            onClick={() => setSelectedEmergency(item)}
                            className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded transition-colors"
                            title="View case details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete button */}
                          <button
                            onClick={() => onDeleteEmergency(item.id)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                            title="Delete emergency record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info strip */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs text-slate-500 gap-2">
          <span>
            Displaying {sorted.length} of {emergencies.length} emergency requests
          </span>
          <span className="text-[11px]">
            Triage order: Critical (P1) emergencies appear first
          </span>
        </div>
      </div>

      {/* Case Details Drawer / Modal */}
      {selectedEmergency && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-lg w-full border border-slate-200 shadow-xl overflow-hidden text-xs">
            <div className="bg-[#0F2042] text-white p-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold">Emergency Case {selectedEmergency.id}</h3>
                <p className="text-[11px] text-sky-200">
                  Patient {selectedEmergency.patientName} (ID: {selectedEmergency.patientId})
                </p>
              </div>
              <button
                onClick={() => setSelectedEmergency(null)}
                className="text-slate-300 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-3">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded border border-slate-200">
                <div>
                  <span className="text-slate-500 text-[11px]">Priority:</span>
                  <p className={`font-bold ${PRIORITY_CONFIG[selectedEmergency.priority].textClass}`}>
                    {PRIORITY_CONFIG[selectedEmergency.priority].label}
                  </p>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px]">Status:</span>
                  <p className="font-bold text-slate-800">{selectedEmergency.status}</p>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px]">Reported Time:</span>
                  <p className="font-medium text-slate-700">{selectedEmergency.reportedAt}</p>
                </div>
                <div>
                  <span className="text-slate-500 text-[11px]">Age & Gender:</span>
                  <p className="font-medium text-slate-700">{selectedEmergency.age} years</p>
                </div>
              </div>

              <div>
                <span className="text-slate-500 font-semibold uppercase text-[10.5px]">
                  Emergency Condition
                </span>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  {selectedEmergency.emergencyType}
                </p>
                {selectedEmergency.notes && (
                  <p className="mt-1 p-2 bg-slate-100 rounded text-slate-700 italic">
                    "{selectedEmergency.notes}"
                  </p>
                )}
              </div>

              <div>
                <span className="text-slate-500 font-semibold uppercase text-[10.5px]">
                  Location & Contact
                </span>
                <p className="font-medium text-slate-800 mt-0.5">
                  Location: {selectedEmergency.locationName}
                </p>
                <p className="text-slate-600">Contact: {selectedEmergency.contact}</p>
              </div>

              {selectedEmergency.assignedAmbulanceId && (
                <div className="p-3 bg-sky-50 border border-sky-200 rounded">
                  <span className="text-sky-900 font-bold uppercase text-[10.5px]">
                    Ambulance Dispatch Info
                  </span>
                  <div className="mt-1 grid grid-cols-2 gap-2 text-slate-700">
                    <div>Unit: {selectedEmergency.assignedAmbulanceId}</div>
                    <div>Driver: {selectedEmergency.driverName}</div>
                    <div>Hospital: {selectedEmergency.destinationHospitalName}</div>
                    <div>Arrival ETA: ~{selectedEmergency.estimatedArrivalMins || 6} min</div>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedEmergency(null)}
                className="px-4 py-1.5 bg-slate-800 text-white rounded text-xs font-semibold hover:bg-slate-700"
              >
                Close Case
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
