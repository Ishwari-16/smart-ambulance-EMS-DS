import React, { useState } from 'react';
import { Patient, PriorityLevel, EmergencyType } from '../../types';
import { CITY_NODES } from '../../data/graphNetwork';
import { PRIORITY_CONFIG } from '../../utils/storage';
import {
  ShieldAlert,
  User,
  Phone,
  Calendar,
  MapPin,
  FileText,
  AlertTriangle,
  Flame,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

interface EmergencyRegistrationProps {
  existingPatients: Patient[];
  onRegisterEmergency: (data: {
    patientId: string;
    patientName: string;
    age: number;
    gender: 'Male' | 'Female' | 'Other';
    contact: string;
    emergencyType: EmergencyType;
    locationId: string;
    locationName: string;
    priority: PriorityLevel;
    notes: string;
    bloodGroup?: string;
  }) => void;
}

export const EmergencyRegistration: React.FC<EmergencyRegistrationProps> = ({
  existingPatients,
  onRegisterEmergency,
}) => {
  // Mode: select existing or new patient
  const [patientMode, setPatientMode] = useState<'existing' | 'new'>('new');
  const [selectedExistingId, setSelectedExistingId] = useState<string>('');

  // Form Fields
  const [patientId, setPatientId] = useState<string>(`PAT-${Math.floor(108 + Math.random() * 800)}`);
  const [patientName, setPatientName] = useState<string>('');
  const [age, setAge] = useState<string>('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [contact, setContact] = useState<string>('');
  const [emergencyType, setEmergencyType] = useState<EmergencyType>('Cardiac Arrest');
  const [locationId, setLocationId] = useState<string>('N1'); // default Central Square
  const [priority, setPriority] = useState<PriorityLevel>('P1');
  const [bloodGroup, setBloodGroup] = useState<string>('O+');
  const [notes, setNotes] = useState<string>('');

  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);

  // Auto-adjust priority suggestion based on emergency type
  const handleEmergencyTypeChange = (type: EmergencyType) => {
    setEmergencyType(type);
    if (type === 'Cardiac Arrest' || type === 'Acute Stroke' || type === 'Major Trauma / Bleeding') {
      setPriority('P1');
    } else if (type === 'Severe Road Accident' || type === 'Respiratory Distress' || type === 'Severe Burn') {
      setPriority('P2');
    } else if (type === 'Unconscious / Seizure' || type === 'Fracture / Fall') {
      setPriority('P3');
    } else {
      setPriority('P4');
    }
  };

  const handleSelectExistingPatient = (id: string) => {
    setSelectedExistingId(id);
    const found = existingPatients.find((p) => p.id === id);
    if (found) {
      setPatientId(found.id);
      setPatientName(found.name);
      setAge(found.age.toString());
      setGender(found.gender);
      setContact(found.contact);
      setBloodGroup(found.bloodGroup);
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!patientName.trim()) newErrors.patientName = 'Patient name is required';
    if (!age || isNaN(Number(age)) || Number(age) <= 0 || Number(age) > 125) {
      newErrors.age = 'Please enter a valid age (1-125)';
    }
    if (!contact.trim() || contact.length < 7) {
      newErrors.contact = 'Valid contact number is required';
    }
    if (!locationId) newErrors.locationId = 'Please select incident location';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setShowConfirmModal(true);
    }
  };

  const confirmRegistration = () => {
    const loc = CITY_NODES.find((n) => n.id === locationId);
    onRegisterEmergency({
      patientId: patientId.trim() || `PAT-${Date.now().toString().slice(-4)}`,
      patientName: patientName.trim(),
      age: Number(age),
      gender,
      contact: contact.trim(),
      emergencyType,
      locationId,
      locationName: loc ? loc.name : 'Unknown Location',
      priority,
      notes: notes.trim(),
      bloodGroup,
    });

    // Reset form
    setShowConfirmModal(false);
    setPatientId(`PAT-${Math.floor(100 + Math.random() * 899)}`);
    setPatientName('');
    setAge('');
    setContact('');
    setNotes('');
  };

  // Preset quick fill for test demo
  const handleQuickDemoFill = (type: 'cardiac' | 'accident' | 'trauma') => {
    if (type === 'cardiac') {
      setPatientMode('new');
      setPatientName('Alexander Wright');
      setAge('64');
      setGender('Male');
      setContact('+1 (555) 712-9900');
      setEmergencyType('Cardiac Arrest');
      setPriority('P1');
      setLocationId('N1'); // Central Square
      setBloodGroup('A+');
      setNotes('Sudden chest tightness and collapse reported by bystander inside shopping atrium.');
    } else if (type === 'accident') {
      setPatientMode('new');
      setPatientName('Elena Rostova');
      setAge('28');
      setGender('Female');
      setContact('+1 (555) 440-2391');
      setEmergencyType('Severe Road Accident');
      setPriority('P2');
      setLocationId('N5'); // Highway Interchange
      setBloodGroup('O-');
      setNotes('High-speed collision at Expressway slipway. Multiple abrasions, conscious.');
    } else {
      setPatientMode('new');
      setPatientName('David Miller');
      setAge('45');
      setGender('Male');
      setContact('+1 (555) 301-8899');
      setEmergencyType('Respiratory Distress');
      setPriority('P2');
      setLocationId('N3'); // Tech Park
      setBloodGroup('B+');
      setNotes('Acute bronchospasm, oxygen saturation falling, needs oxygen delivery en-route.');
    }
    setErrors({});
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-extrabold text-[#0F2042] tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-600" />
            Emergency Intake & Triage Registration
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Log incoming 911/dispatch calls and push directly into the priority triage queue
          </p>
        </div>

        {/* Quick Demo Pre-fill buttons */}
        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-slate-400 font-medium hidden md:inline">Faculty Demo Auto-fill:</span>
          <button
            type="button"
            onClick={() => handleQuickDemoFill('cardiac')}
            className="px-2.5 py-1 rounded bg-red-100 hover:bg-red-200 text-red-800 text-[11px] font-semibold transition-colors"
          >
            P1 Cardiac
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemoFill('accident')}
            className="px-2.5 py-1 rounded bg-amber-100 hover:bg-amber-200 text-amber-800 text-[11px] font-semibold transition-colors"
          >
            P2 Accident
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemoFill('trauma')}
            className="px-2.5 py-1 rounded bg-sky-100 hover:bg-sky-200 text-sky-800 text-[11px] font-semibold transition-colors"
          >
            P2 Respiratory
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Container (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-slate-200 shadow-xs p-5">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Patient Mode Toggle */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Patient Origin
              </span>
              <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md">
                <button
                  type="button"
                  onClick={() => setPatientMode('new')}
                  className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                    patientMode === 'new'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  New Emergency Patient
                </button>
                <button
                  type="button"
                  onClick={() => setPatientMode('existing')}
                  className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                    patientMode === 'existing'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Existing Hospital Record
                </button>
              </div>
            </div>

            {patientMode === 'existing' && (
              <div className="p-3 bg-sky-50 border border-sky-200 rounded-md">
                <label className="block text-xs font-semibold text-sky-900 mb-1">
                  Select Existing Patient from Linked List Directory:
                </label>
                <select
                  value={selectedExistingId}
                  onChange={(e) => handleSelectExistingPatient(e.target.value)}
                  className="w-full text-xs p-2 bg-white border border-sky-300 rounded focus:ring-2 focus:ring-sky-500 focus:outline-none"
                >
                  <option value="">-- Choose registered patient record --</option>
                  {existingPatients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.id} - {p.name} ({p.age}y, {p.gender}) · {p.bloodGroup} · Contact: {p.contact}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Row 1: Patient ID & Name */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Patient ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  placeholder="PAT-101"
                  className="w-full text-xs font-mono p-2.5 bg-slate-50 border border-slate-200 rounded focus:bg-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                  <span>Patient Name <span className="text-red-500">*</span></span>
                  {errors.patientName && (
                    <span className="text-red-600 font-normal text-[11px]">{errors.patientName}</span>
                  )}
                </label>
                <div className="relative">
                  <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="e.g. Eleanor Vance"
                    className={`w-full text-xs p-2.5 pl-8 border rounded focus:ring-2 focus:outline-none ${
                      errors.patientName
                        ? 'border-red-300 bg-red-50 focus:ring-red-500'
                        : 'border-slate-200 focus:ring-sky-500'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Row 2: Age, Gender, Contact */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                  <span>Age <span className="text-red-500">*</span></span>
                  {errors.age && (
                    <span className="text-red-600 font-normal text-[11px]">{errors.age}</span>
                  )}
                </label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="number"
                    min="1"
                    max="125"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="e.g. 58"
                    className="w-full text-xs p-2.5 pl-8 border border-slate-200 rounded focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value as any)}
                  className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded focus:ring-2 focus:ring-sky-500 focus:outline-none"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                  <span>Contact Number <span className="text-red-500">*</span></span>
                  {errors.contact && (
                    <span className="text-red-600 font-normal text-[11px]">{errors.contact}</span>
                  )}
                </label>
                <div className="relative">
                  <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full text-xs p-2.5 pl-8 border border-slate-200 rounded focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Row 3: Emergency Type & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Emergency Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={emergencyType}
                  onChange={(e) => handleEmergencyTypeChange(e.target.value as EmergencyType)}
                  className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded focus:ring-2 focus:ring-sky-500 focus:outline-none"
                >
                  <option value="Cardiac Arrest">Cardiac Arrest (Life Threatening)</option>
                  <option value="Severe Road Accident">Severe Road Accident / Vehicular Crash</option>
                  <option value="Acute Stroke">Acute Stroke / Cerebrovascular Attack</option>
                  <option value="Major Trauma / Bleeding">Major Trauma / Hemorrhagic Shock</option>
                  <option value="Respiratory Distress">Respiratory Distress / Severe Asphyxia</option>
                  <option value="Severe Burn">Severe Burn Injury (2nd/3rd Degree)</option>
                  <option value="Unconscious / Seizure">Unconscious / Prolonged Seizure</option>
                  <option value="Fracture / Fall">Fracture / Orthopedic Fall Injury</option>
                  <option value="Other Emergency">Other Acute Emergency</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Incident Location (Graph Node) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <select
                    value={locationId}
                    onChange={(e) => setLocationId(e.target.value)}
                    className="w-full text-xs p-2.5 pl-8 bg-white border border-slate-200 rounded focus:ring-2 focus:ring-sky-500 focus:outline-none"
                  >
                    {CITY_NODES.map((node) => (
                      <option key={node.id} value={node.id}>
                        {node.name} [{node.shortCode}] - {node.type.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Priority Level Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                <span>Priority Level (Triage Key) <span className="text-red-500">*</span></span>
                <span className="text-[11px] text-slate-400 font-normal">
                  Determines position in Min-Heap Priority Queue
                </span>
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(['P1', 'P2', 'P3', 'P4'] as PriorityLevel[]).map((pLevel) => {
                  const cfg = PRIORITY_CONFIG[pLevel];
                  const isSelected = priority === pLevel;
                  return (
                    <button
                      key={pLevel}
                      type="button"
                      onClick={() => setPriority(pLevel)}
                      className={`p-2.5 rounded-lg border text-left transition-all ${
                        isSelected
                          ? `${cfg.bgClass} ${cfg.borderClass} ring-2 ring-offset-1 ring-sky-500 shadow-xs`
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-bold ${cfg.textClass}`}>{pLevel}</span>
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-sky-600" />}
                      </div>
                      <p className="text-[11px] font-semibold text-slate-800 mt-1 leading-tight">
                        {pLevel === 'P1'
                          ? 'Critical (P1)'
                          : pLevel === 'P2'
                          ? 'High (P2)'
                          : pLevel === 'P3'
                          ? 'Moderate (P3)'
                          : 'Low (P4)'}
                      </p>
                      <p className="text-[10px] text-slate-500 mt-0.5 leading-tight line-clamp-2">
                        {pLevel === 'P1'
                          ? '< 8 min response'
                          : pLevel === 'P2'
                          ? '< 15 min response'
                          : pLevel === 'P3'
                          ? '< 30 min response'
                          : 'Non-urgent'}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clinical Notes / Symptoms */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Emergency Notes / Observed Symptoms
              </label>
              <div className="relative">
                <FileText className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Conscious status, vital signs, vehicle trapped, bleeding severity..."
                  className="w-full text-xs p-2.5 pl-8 border border-slate-200 rounded focus:ring-2 focus:ring-sky-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Submit Action */}
            <div className="pt-2 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">
                Data persists in local storage & logs to System Operation Stack
              </span>
              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-md shadow-xs transition-colors"
              >
                <Flame className="w-4 h-4" />
                <span>Register Emergency Now</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Info: Triage Guidance & DSA Logic (1 col) */}
        <div className="space-y-4">
          {/* Active Triage Summary Card */}
          <div className="bg-white rounded-lg border border-slate-200 shadow-xs p-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-sky-600" />
              Triage Protocol Advisory
            </h3>

            <div className={`p-3 rounded-md border mb-3 ${PRIORITY_CONFIG[priority].bgClass} ${PRIORITY_CONFIG[priority].borderClass}`}>
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold ${PRIORITY_CONFIG[priority].textClass}`}>
                  {PRIORITY_CONFIG[priority].label}
                </span>
                <span className="text-[10.5px] font-mono px-1.5 py-0.5 rounded bg-white/70 border border-slate-200">
                  Heap Key = {priority === 'P1' ? '1' : priority === 'P2' ? '2' : priority === 'P3' ? '3' : '4'}
                </span>
              </div>
              <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">
                {PRIORITY_CONFIG[priority].description}
              </p>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Recommended Vehicle:</span>
                <span className="font-semibold text-slate-800">
                  {priority === 'P1' ? 'ALS (Advanced Life Support)' : 'BLS / ALS Standard'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500">Dispatch Policy:</span>
                <span className="font-semibold text-slate-800">Immediate Pre-emption</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Target Hospital:</span>
                <span className="font-semibold text-slate-800">Nearest Trauma Facility</span>
              </div>
            </div>
          </div>

          {/* DSA Technical Concept Box */}
          <div className="bg-[#0F2042] text-white rounded-lg p-4 shadow-xs text-xs">
            <div className="flex items-center gap-2 mb-2 text-sky-300 font-bold">
              <AlertTriangle className="w-4 h-4 text-sky-400" />
              <span>DSA: Priority Queue Insertion</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              When this emergency is submitted, it performs an <span className="text-sky-300 font-mono">insert()</span> operation into the Min-Heap tree in <span className="text-sky-300 font-mono">O(log N)</span> time. Critical cases (<span className="text-red-400 font-mono">P1</span>) bubble up to the root to ensure immediate dispatch.
            </p>
            <div className="mt-3 p-2 rounded bg-black/30 border border-blue-900/60 font-mono text-[10.5px] text-sky-200">
              Heap.insert({'{'} id: "{patientId}", priority: "{priority}" {'}'});
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-5 border border-slate-200 shadow-xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Confirm Emergency Registration</h3>
                <p className="text-xs text-slate-500">Please review triage details before dispatching</p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded border border-slate-200 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Patient:</span>
                <span className="font-bold text-slate-800">{patientName} ({age} yrs)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Emergency:</span>
                <span className="font-semibold text-red-700">{emergencyType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Location:</span>
                <span className="font-medium text-slate-800">
                  {CITY_NODES.find((n) => n.id === locationId)?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Triage Priority:</span>
                <span className={`font-bold ${PRIORITY_CONFIG[priority].textClass}`}>
                  {PRIORITY_CONFIG[priority].label}
                </span>
              </div>
              {notes && (
                <div className="pt-1 text-[11px] text-slate-600 italic">
                  "{notes}"
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded transition-colors"
              >
                Back to Edit
              </button>
              <button
                type="button"
                onClick={confirmRegistration}
                className="px-4 py-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded transition-colors"
              >
                Confirm & Push to Heap
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
