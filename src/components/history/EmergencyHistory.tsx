import React, { useState } from 'react';
import { CompletedEmergency, PriorityLevel } from '../../types';
import { PRIORITY_CONFIG } from '../../utils/storage';
import {
  History,
  Search,
  Download,
  CheckCircle2,
  Clock,
  MapPin,
  Ambulance,
  FileText,
  Filter,
} from 'lucide-react';

interface EmergencyHistoryProps {
  completedCases: CompletedEmergency[];
}

export const EmergencyHistory: React.FC<EmergencyHistoryProps> = ({ completedCases }) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [selectedCase, setSelectedCase] = useState<CompletedEmergency | null>(null);

  // Filtered cases
  const filtered = completedCases.filter((c) => {
    const matchesSearch =
      c.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.caseId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.ambulanceId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.emergencyType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.hospitalName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesPriority = priorityFilter === 'ALL' || c.priority === priorityFilter;

    return matchesSearch && matchesPriority;
  });

  // Export to CSV function
  const handleExportCSV = () => {
    const headers = [
      'Case ID',
      'Emergency ID',
      'Patient ID',
      'Patient Name',
      'Emergency Type',
      'Priority',
      'Ambulance ID',
      'Driver Name',
      'Pickup Location',
      'Hospital Name',
      'Distance (km)',
      'Response Time (min)',
      'Completed Timestamp',
      'Outcome Notes',
    ];

    const rows = filtered.map((c) => [
      c.caseId,
      c.emergencyId,
      c.patientId,
      `"${c.patientName}"`,
      `"${c.emergencyType}"`,
      c.priority,
      c.ambulanceId,
      `"${c.driverName}"`,
      `"${c.pickupLocation}"`,
      `"${c.hospitalName}"`,
      c.totalDistanceKm,
      c.responseTimeMins,
      `"${c.completedAt}"`,
      `"${c.outcomeNote.replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `emergency_history_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-extrabold text-[#0F2042] tracking-tight flex items-center gap-2">
            <History className="w-5 h-5 text-sky-600" />
            Emergency Resolution History & Archives
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit log of completed dispatches, response durations, and patient transfer outcomes
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-md border border-slate-200 shadow-xs transition-colors self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5 text-sky-600" />
          <span>Export History CSV</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Case ID, Patient Name, Ambulance, or Hospital..."
            className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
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
      </div>

      {/* Table of Completed Cases */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0F2042] text-white font-semibold">
              <tr>
                <th className="py-3 px-3.5">Case / Incident ID</th>
                <th className="py-3 px-3.5">Patient Details</th>
                <th className="py-3 px-3.5">Emergency Type & Priority</th>
                <th className="py-3 px-3.5">Dispatched Ambulance</th>
                <th className="py-3 px-3.5">Transit Route & Hospital</th>
                <th className="py-3 px-3.5">Response Time & Status</th>
                <th className="py-3 px-3.5 text-right">Summary</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No completed emergency cases match the search criteria.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const cfg = PRIORITY_CONFIG[item.priority];
                  return (
                    <tr key={item.caseId} className="hover:bg-slate-50/80 transition-colors">
                      {/* Case ID */}
                      <td className="py-3.5 px-3.5">
                        <span className="font-mono font-bold text-slate-900 block">
                          {item.caseId}
                        </span>
                        <span className="font-mono text-[10.5px] text-slate-400">
                          {item.emergencyId}
                        </span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          {item.completedAt}
                        </span>
                      </td>

                      {/* Patient */}
                      <td className="py-3.5 px-3.5">
                        <p className="font-bold text-slate-900">{item.patientName}</p>
                        <span className="font-mono text-[11px] text-slate-500">
                          {item.patientId}
                        </span>
                      </td>

                      {/* Type & Priority */}
                      <td className="py-3.5 px-3.5">
                        <span className="font-semibold text-slate-800 block">
                          {item.emergencyType}
                        </span>
                        <span
                          className={`inline-block mt-0.5 px-1.5 py-0.2 rounded text-[10px] font-bold border ${cfg.badgeClass}`}
                        >
                          {cfg.label}
                        </span>
                      </td>

                      {/* Ambulance */}
                      <td className="py-3.5 px-3.5">
                        <div className="flex items-center gap-1 font-mono font-bold text-slate-800">
                          <Ambulance className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{item.ambulanceId}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{item.driverName}</p>
                      </td>

                      {/* Route & Hospital */}
                      <td className="py-3.5 px-3.5 max-w-[200px]">
                        <div className="flex items-center gap-1 text-[11px] text-slate-700">
                          <MapPin className="w-3 h-3 text-red-500 shrink-0" />
                          <span className="truncate">{item.pickupLocation}</span>
                        </div>
                        <p className="text-[11px] text-sky-800 font-medium truncate mt-0.5">
                          → {item.hospitalName}
                        </p>
                        <span className="text-[10px] font-mono text-slate-400">
                          {item.totalDistanceKm} km traversed
                        </span>
                      </td>

                      {/* Response Time & Status */}
                      <td className="py-3.5 px-3.5">
                        <div className="flex items-center gap-1 font-mono font-bold text-slate-800">
                          <Clock className="w-3.5 h-3.5 text-sky-600" />
                          <span>{item.responseTimeMins} min response</span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[10.5px] font-bold mt-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Resolved
                        </span>
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-3.5 text-right">
                        <button
                          onClick={() => setSelectedCase(item)}
                          className="px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:text-sky-700 hover:bg-slate-100 rounded border border-slate-200 transition-colors inline-flex items-center gap-1"
                        >
                          <FileText className="w-3 h-3" />
                          <span>Details</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Case Details Modal */}
      {selectedCase && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-lg w-full border border-slate-200 shadow-2xl p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-sm font-bold text-[#0F2042]">
                  Emergency Resolution Report - {selectedCase.caseId}
                </h3>
                <p className="text-slate-500 text-[11px]">
                  Completed on {selectedCase.completedAt}
                </p>
              </div>
              <button
                onClick={() => setSelectedCase(null)}
                className="text-slate-400 hover:text-slate-700 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded border border-slate-200">
              <div>
                <span className="text-slate-500 text-[11px]">Patient Name:</span>
                <p className="font-bold text-slate-900 mt-0.5">{selectedCase.patientName}</p>
                <span className="text-slate-400 text-[10.5px]">ID: {selectedCase.patientId}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[11px]">Condition:</span>
                <p className="font-bold text-red-700 mt-0.5">{selectedCase.emergencyType}</p>
                <span className="text-slate-500 text-[10.5px]">Priority: {selectedCase.priority}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[11px]">Ambulance Assigned:</span>
                <p className="font-bold font-mono text-slate-800 mt-0.5">{selectedCase.ambulanceId}</p>
                <span className="text-slate-500 text-[10.5px]">Driver: {selectedCase.driverName}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[11px]">Transit Metrics:</span>
                <p className="font-bold text-emerald-700 mt-0.5">
                  {selectedCase.responseTimeMins} min ({selectedCase.totalDistanceKm} km)
                </p>
              </div>
            </div>

            <div>
              <span className="text-slate-500 font-semibold uppercase text-[10.5px]">
                Hospital Admission
              </span>
              <p className="font-bold text-slate-900 mt-0.5">{selectedCase.hospitalName}</p>
              <p className="text-slate-600">Pickup Origin: {selectedCase.pickupLocation}</p>
            </div>

            <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded">
              <span className="text-emerald-900 font-bold uppercase text-[10.5px]">
                Clinical Outcome Note
              </span>
              <p className="text-emerald-950 mt-1 italic leading-relaxed">
                "{selectedCase.outcomeNote}"
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedCase(null)}
                className="px-4 py-1.5 bg-[#0F2042] text-white rounded font-semibold hover:bg-blue-900"
              >
                Close Summary
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
