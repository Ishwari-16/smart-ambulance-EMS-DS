import React, { useState } from 'react';
import { EmergencyRequest, Ambulance, RouteResult } from '../../types';
import { CITY_NODES, calculateDijkstraShortestPath } from '../../data/graphNetwork';
import { PRIORITY_CONFIG } from '../../utils/storage';
import {
  Ambulance as AmbulanceIcon,
  MapPin,
  Clock,
  Route,
  ArrowRight,
  Send,
  X,
  CheckCircle2,
} from 'lucide-react';

interface DispatchModalProps {
  emergency: EmergencyRequest;
  availableAmbulances: Ambulance[];
  onClose: () => void;
  onConfirmDispatch: (
    emergencyId: string,
    ambulanceId: string,
    hospitalId: string,
    routeResult: RouteResult
  ) => void;
}

export const DispatchModal: React.FC<DispatchModalProps> = ({
  emergency,
  availableAmbulances,
  onClose,
  onConfirmDispatch,
}) => {
  // Hospitals available as destination
  const hospitals = CITY_NODES.filter((n) => n.type === 'hospital');

  // Pre-select first available ambulance from FIFO queue
  const [selectedAmbulanceId, setSelectedAmbulanceId] = useState<string>(
    availableAmbulances[0]?.id || ''
  );

  // Pre-select nearest hospital (default Central City Hospital)
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>(hospitals[0]?.id || 'H1');

  const selectedAmbulance = availableAmbulances.find((a) => a.id === selectedAmbulanceId);
  const selectedHospital = hospitals.find((h) => h.id === selectedHospitalId);

  // Calculate Dijkstra path from incident location to selected hospital
  const routeResult = calculateDijkstraShortestPath(
    emergency.locationId,
    selectedHospitalId
  );

  const priorityCfg = PRIORITY_CONFIG[emergency.priority];

  const handleDispatch = () => {
    if (!selectedAmbulanceId || !selectedHospitalId) return;
    onConfirmDispatch(
      emergency.id,
      selectedAmbulanceId,
      selectedHospitalId,
      routeResult
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-[#0F2042] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <AmbulanceIcon className="w-5 h-5 text-sky-400" />
            <div>
              <h3 className="text-sm font-bold tracking-tight">
                Dispatch Ambulance & Plan Shortest Route
              </h3>
              <p className="text-[11px] text-sky-200">
                Case {emergency.id} · {emergency.patientName} ({emergency.emergencyType})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-sky-300 hover:text-white p-1 rounded hover:bg-blue-900 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto text-xs">
          {/* Emergency Summary Badge */}
          <div className="flex items-center justify-between p-3 rounded-md bg-slate-50 border border-slate-200">
            <div>
              <span className="text-slate-500 text-[11px]">Triage Priority:</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`px-2 py-0.5 rounded text-[11px] font-bold border ${priorityCfg.badgeClass}`}>
                  {priorityCfg.label}
                </span>
                <span className="font-semibold text-slate-800">{emergency.emergencyType}</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-slate-500 text-[11px]">Pickup Location:</span>
              <p className="font-bold text-slate-800 flex items-center justify-end gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-red-600" />
                {emergency.locationName}
              </p>
            </div>
          </div>

          {/* Section 1: Select Ambulance from FIFO Queue */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center justify-between">
              <span>1. Allocate Available Ambulance (FIFO Order)</span>
              <span className="text-emerald-700 font-semibold normal-case text-[11px]">
                {availableAmbulances.length} Units Available
              </span>
            </label>

            {availableAmbulances.length === 0 ? (
              <div className="p-3 bg-red-50 border border-red-200 rounded text-red-800">
                Warning: No ambulances currently marked as Available in the fleet! Please set an ambulance to available or mark ongoing cases as completed.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {availableAmbulances.map((amb, idx) => {
                  const isSelected = selectedAmbulanceId === amb.id;
                  return (
                    <button
                      key={amb.id}
                      type="button"
                      onClick={() => setSelectedAmbulanceId(amb.id)}
                      className={`p-3 rounded-lg border text-left transition-all relative ${
                        isSelected
                          ? 'border-sky-500 bg-sky-50/80 ring-2 ring-sky-500/20'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {idx === 0 && (
                        <span className="absolute top-2 right-2 px-1.5 py-0.2 bg-emerald-600 text-white rounded text-[9.5px] font-bold">
                          FIFO HEAD
                        </span>
                      )}
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900">{amb.id}</span>
                        <span className="text-slate-400">·</span>
                        <span className="text-[11px] font-semibold text-slate-700">{amb.plateNumber}</span>
                      </div>
                      <p className="font-medium text-slate-800 mt-1">{amb.driverName}</p>
                      <p className="text-[10.5px] text-slate-500 mt-0.5">
                        Base: {amb.currentLocationName.split('(')[0]}
                      </p>
                      <span className="inline-block mt-1 text-[10px] text-sky-700 font-medium">
                        {amb.vehicleType.split('(')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Section 2: Destination Hospital */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              2. Destination Trauma Hospital
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {hospitals.map((hosp) => {
                const isSelected = selectedHospitalId === hosp.id;
                return (
                  <button
                    key={hosp.id}
                    type="button"
                    onClick={() => setSelectedHospitalId(hosp.id)}
                    className={`p-2.5 rounded-lg border text-left transition-all ${
                      isSelected
                        ? 'border-sky-500 bg-sky-50/80 ring-2 ring-sky-500/20'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <p className="font-bold text-slate-800 leading-snug">{hosp.shortCode}</p>
                    <p className="text-[10.5px] text-slate-600 mt-0.5 leading-snug truncate">
                      {hosp.name}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">{hosp.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3: Dijkstra Algorithm Shortest Route Calculation Preview */}
          <div className="p-3.5 bg-slate-900 text-white rounded-lg space-y-2">
            <div className="flex items-center justify-between text-sky-300">
              <span className="font-bold flex items-center gap-1.5 text-xs">
                <Route className="w-4 h-4 text-sky-400" />
                Dijkstra Shortest Route Calculation
              </span>
              <span className="font-mono text-[10.5px] text-emerald-400 bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-800">
                Optimal Path Found
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 py-1 border-y border-slate-800 text-xs">
              <div>
                <span className="text-slate-400 text-[11px]">Total Transit Distance:</span>
                <p className="text-base font-bold font-mono text-white mt-0.5">
                  {routeResult.totalDistanceKm} km
                </p>
              </div>
              <div>
                <span className="text-slate-400 text-[11px]">Estimated Emergency Arrival:</span>
                <p className="text-base font-bold font-mono text-emerald-300 mt-0.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  ~{routeResult.totalTimeMins} minutes
                </p>
              </div>
            </div>

            <div className="pt-1">
              <span className="text-[10.5px] text-slate-400">Road Path Traversed:</span>
              <div className="flex items-center gap-1.5 flex-wrap mt-1">
                {routeResult.path.map((nodeId, idx) => {
                  const node = CITY_NODES.find((n) => n.id === nodeId);
                  const isLast = idx === routeResult.path.length - 1;
                  return (
                    <React.Fragment key={nodeId}>
                      <span className="px-1.5 py-0.5 rounded bg-blue-950 border border-blue-800 text-[10.5px] font-mono text-sky-200">
                        {node?.shortCode || nodeId}
                      </span>
                      {!isLast && <ArrowRight className="w-3 h-3 text-slate-500" />}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!selectedAmbulanceId || !selectedHospitalId}
            onClick={handleDispatch}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-md shadow-xs transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Confirm Ambulance Dispatch</span>
          </button>
        </div>
      </div>
    </div>
  );
};
