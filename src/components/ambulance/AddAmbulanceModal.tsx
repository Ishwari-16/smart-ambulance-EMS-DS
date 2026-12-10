import React, { useState } from 'react';
import { Ambulance, VehicleType, AmbulanceStatus } from '../../types';
import { CITY_NODES } from '../../data/graphNetwork';
import { Ambulance as AmbulanceIcon, X, Plus } from 'lucide-react';

interface AddAmbulanceModalProps {
  onClose: () => void;
  onAddAmbulance: (ambulance: Ambulance) => void;
  existingCount: number;
}

export const AddAmbulanceModal: React.FC<AddAmbulanceModalProps> = ({
  onClose,
  onAddAmbulance,
  existingCount,
}) => {
  const [id, setId] = useState<string>(`AMB-0${existingCount + 1}`);
  const [plateNumber, setPlateNumber] = useState<string>(
    `MED-${Math.floor(9000 + Math.random() * 900)}`
  );
  const [driverName, setDriverName] = useState<string>('');
  const [driverContact, setDriverContact] = useState<string>('');
  const [vehicleType, setVehicleType] = useState<VehicleType>('ALS (Advanced Life Support)');
  const [locationId, setLocationId] = useState<string>('H1');
  const [status, setStatus] = useState<AmbulanceStatus>('Available');
  const [equipmentInput, setEquipmentInput] = useState<string>(
    'Defibrillator (AED), Oxygen Delivery, Multi-param Monitor, Trauma Kit'
  );
  const [error, setError] = useState<string>('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!id.trim() || !driverName.trim() || !driverContact.trim()) {
      setError('Please provide Ambulance ID, Driver Name, and Contact Number.');
      return;
    }

    const loc = CITY_NODES.find((n) => n.id === locationId);
    const equipment = equipmentInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const newAmbulance: Ambulance = {
      id: id.trim().toUpperCase(),
      plateNumber: plateNumber.trim().toUpperCase(),
      driverName: driverName.trim(),
      driverContact: driverContact.trim(),
      vehicleType,
      currentLocationId: locationId,
      currentLocationName: loc ? loc.name : 'Central City Hospital',
      status,
      equipment,
      totalTripsCompleted: 0,
      joinedAt: new Date().toISOString().split('T')[0],
    };

    onAddAmbulance(newAmbulance);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="bg-[#0F2042] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AmbulanceIcon className="w-5 h-5 text-emerald-400" />
            <h3 className="text-sm font-bold tracking-tight">Register New Ambulance Unit</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-white p-1 rounded hover:bg-blue-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {error && (
            <div className="p-2.5 bg-red-50 border border-red-200 rounded text-red-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Ambulance ID *</label>
              <input
                type="text"
                value={id}
                onChange={(e) => setId(e.target.value)}
                placeholder="AMB-07"
                className="w-full p-2 border border-slate-200 rounded font-mono font-bold"
                required
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Vehicle License Plate</label>
              <input
                type="text"
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value)}
                placeholder="MED-9080"
                className="w-full p-2 border border-slate-200 rounded font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Driver Name *</label>
              <input
                type="text"
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                placeholder="e.g. Liam Anderson"
                className="w-full p-2 border border-slate-200 rounded"
                required
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Driver Contact *</label>
              <input
                type="text"
                value={driverContact}
                onChange={(e) => setDriverContact(e.target.value)}
                placeholder="+1 (555) 880-1007"
                className="w-full p-2 border border-slate-200 rounded"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Vehicle Type</label>
              <select
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value as VehicleType)}
                className="w-full p-2 border border-slate-200 rounded bg-white"
              >
                <option value="ALS (Advanced Life Support)">ALS (Advanced Life Support)</option>
                <option value="BLS (Basic Life Support)">BLS (Basic Life Support)</option>
                <option value="MICU (Mobile ICU)">MICU (Mobile ICU)</option>
                <option value="First Responder">First Responder Unit</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Current Base Station</label>
              <select
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded bg-white"
              >
                {CITY_NODES.map((node) => (
                  <option key={node.id} value={node.id}>
                    {node.shortCode} - {node.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Initial Status</label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value="Available"
                  checked={status === 'Available'}
                  onChange={() => setStatus('Available')}
                  className="text-emerald-600"
                />
                <span className="text-emerald-700 font-bold">Available (Ready for Dispatch)</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="status"
                  value="Assigned"
                  checked={status === 'Assigned'}
                  onChange={() => setStatus('Assigned')}
                  className="text-sky-600"
                />
                <span className="text-sky-700 font-medium">Assigned</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Medical Equipment (Comma separated)</label>
            <input
              type="text"
              value={equipmentInput}
              onChange={(e) => setEquipmentInput(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-slate-700 hover:bg-slate-100 rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded flex items-center gap-1.5 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Enroll Ambulance</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
