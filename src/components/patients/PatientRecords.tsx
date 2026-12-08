import React, { useState } from 'react';
import { AuthUser, Patient } from '../../types';
import { EditPatientModal } from './EditPatientModal';
import {
  Users,
  Search,
  Edit,
  Trash2,
  Heart,
  AlertCircle,
  Phone,
  MapPin,
  GitCommit,
  ArrowRight,
  ShieldAlert,
} from 'lucide-react';

interface PatientRecordsProps {
  patients: Patient[];
  onUpdatePatient: (patient: Patient) => void;
  onDeletePatient: (patientId: string) => void;
  currentUser: AuthUser;
}

export const PatientRecords: React.FC<PatientRecordsProps> = ({
  patients,
  onUpdatePatient,
  onDeletePatient,
  currentUser,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedPatientForEdit, setSelectedPatientForEdit] = useState<Patient | null>(null);
  const [patientToDelete, setPatientToDelete] = useState<Patient | null>(null);
  const [inspectedNodeId, setInspectedNodeId] = useState<string | null>(patients[0]?.id || null);

  const canEdit = currentUser.role === 'Admin' || currentUser.role === 'Dispatcher';
  const canDelete = currentUser.role === 'Admin';
  // Search filter
  const filtered = patients.filter((p) => {
    return (
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.contact.includes(searchTerm) ||
      p.bloodGroup.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.medicalHistory.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const inspectedPatient = patients.find((p) => p.id === inspectedNodeId) || patients[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-extrabold text-[#0F2042] tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-sky-600" />
            Patient Health Records & Linked List Archive
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Maintain clinical triage history, allergy profiles, and emergency contacts
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-mono text-[11px] bg-slate-100 text-slate-700 px-2.5 py-1 rounded border border-slate-200 font-bold">
            Total Records: {patients.length} Nodes
          </span>
        </div>
      </div>

      {/* College DSA Concept Box: Singly Linked List Representation */}
      <div className="bg-[#0F2042] text-white p-4 rounded-lg shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-blue-900/60 pb-2">
          <div className="flex items-center gap-2">
            <GitCommit className="w-4 h-4 text-sky-400" />
            <h3 className="text-xs font-bold text-sky-200 uppercase tracking-wider">
              Data Structure: Singly Linked List of Patients (C struct Node)
            </h3>
          </div>
          <span className="text-[11px] font-mono text-sky-300">
            Head Pointer → Node [Data | Next*] → NULL
          </span>
        </div>

        {/* Visual Linked List Chain */}
        <div className="p-3 bg-black/25 rounded-md border border-blue-900/50 overflow-x-auto">
          <div className="flex items-center gap-2 py-1 min-w-max">
            <div className="px-2 py-1 bg-sky-600 text-white rounded text-[10px] font-bold font-mono">
              HEAD*
            </div>
            <ArrowRight className="w-4 h-4 text-sky-400" />

            {patients.map((pat, idx) => {
              const isSelected = inspectedPatient?.id === pat.id;
              return (
                <React.Fragment key={pat.id}>
                  <button
                    onClick={() => setInspectedNodeId(pat.id)}
                    className={`p-2.5 rounded-lg border text-left transition-all ${
                      isSelected
                        ? 'bg-blue-900 border-sky-400 ring-2 ring-sky-400/30'
                        : 'bg-blue-950/60 border-blue-900 hover:border-sky-500'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-sky-300 gap-3">
                      <span className="font-bold">{pat.id}</span>
                      <span className="text-slate-400">Node #{idx + 1}</span>
                    </div>
                    <p className="font-bold text-xs text-white truncate max-w-[110px] mt-0.5">
                      {pat.name.split(' ')[0]}
                    </p>
                    <div className="mt-1 pt-1 border-t border-blue-900/70 flex items-center justify-between text-[9.5px] font-mono text-slate-300">
                      <span>{pat.bloodGroup}</span>
                      <span className="text-emerald-400">next*</span>
                    </div>
                  </button>
                  <ArrowRight className="w-4 h-4 text-sky-400 shrink-0" />
                </React.Fragment>
              );
            })}

            <div className="px-2 py-1 bg-red-950/80 border border-red-800 text-red-300 rounded text-[10px] font-bold font-mono">
              NULL
            </div>
          </div>
        </div>

        {/* Node Pointer Inspector */}
        {inspectedPatient && (
          <div className="p-2.5 rounded bg-blue-950/40 border border-blue-900/60 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-sky-300 font-bold">{inspectedPatient.id}:</span>
              <span className="text-white font-medium">{inspectedPatient.name}</span>
              <span className="text-slate-400">· {inspectedPatient.age} yrs · Blood: {inspectedPatient.bloodGroup}</span>
            </div>
            <div className="font-mono text-[10.5px] text-slate-300">
              Address: <span className="text-sky-300">0x{inspectedPatient.id.replace('PAT-', '7FA')}</span> · Next: <span className="text-emerald-400">0x{Math.floor(1000 + Math.random() * 8000).toString(16).toUpperCase()}</span>
            </div>
          </div>
        )}
      </div>

      {/* Search Bar */}
      <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-xs flex items-center justify-between gap-3 text-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Patient ID, Name, Blood Group, or Medical Condition..."
            className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
        </div>
        <span className="text-slate-500 text-xs">
          Showing {filtered.length} of {patients.length} records
        </span>
      </div>

      {/* Patients Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0F2042] text-white font-semibold">
              <tr>
                <th className="py-3 px-3.5">Patient ID</th>
                <th className="py-3 px-3.5">Full Name & Demographics</th>
                <th className="py-3 px-3.5">Blood Group</th>
                <th className="py-3 px-3.5">Primary Contact</th>
                <th className="py-3 px-3.5">Medical History & Allergies</th>
                <th className="py-3 px-3.5">Kin Emergency Contact</th>
                <th className="py-3 px-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No patient records found matching your search term.
                  </td>
                </tr>
              ) : (
                filtered.map((pat) => (
                  <tr key={pat.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* ID */}
                    <td className="py-3.5 px-3.5">
                      <span className="font-mono font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                        {pat.id}
                      </span>
                    </td>

                    {/* Name & Demographics */}
                    <td className="py-3.5 px-3.5">
                      <p className="font-bold text-slate-900">{pat.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {pat.age} yrs · {pat.gender}
                      </p>
                      <div className="flex items-center gap-1 text-[10.5px] text-slate-400 mt-0.5">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate max-w-[140px]">{pat.address}</span>
                      </div>
                    </td>

                    {/* Blood Group */}
                    <td className="py-3.5 px-3.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono font-bold text-red-700 bg-red-50 border border-red-200">
                        <Heart className="w-3 h-3 text-red-500 fill-red-500" />
                        {pat.bloodGroup}
                      </span>
                    </td>

                    {/* Contact */}
                    <td className="py-3.5 px-3.5">
                      <div className="flex items-center gap-1 font-mono text-slate-700">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{pat.contact}</span>
                      </div>
                    </td>

                    {/* Medical & Allergies */}
                    <td className="py-3.5 px-3.5 max-w-[200px]">
                      <p className="text-slate-800 font-medium truncate">{pat.medicalHistory}</p>
                      {pat.allergies && (
                        <p className="text-[10.5px] text-red-600 flex items-center gap-1 mt-0.5">
                          <AlertCircle className="w-3 h-3 shrink-0" />
                          <span>Allergies: {pat.allergies}</span>
                        </p>
                      )}
                    </td>

                    {/* Kin Contact */}
                    <td className="py-3.5 px-3.5 text-slate-600 text-[11px] max-w-[160px]">
                      {pat.emergencyContact}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {canEdit && (
                          <button
                          onClick={() => setSelectedPatientForEdit(pat)}
                          className="p-1.5 text-sky-700 hover:bg-sky-50 rounded border border-sky-200 transition-colors"
                          title="Edit patient record"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        )}
                        {canDelete && (
                        <button
                          onClick={() => setPatientToDelete(pat)}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded border border-red-200 transition-colors"
                          title="Delete patient node from linked list"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {canEdit && selectedPatientForEdit && (
        <EditPatientModal
          patient={selectedPatientForEdit}
          onClose={() => setSelectedPatientForEdit(null)}
          onSave={(updated) => {
            onUpdatePatient(updated);
            setSelectedPatientForEdit(null);
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {canDelete && patientToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-5 border border-slate-200 shadow-xl space-y-4 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 shrink-0">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Delete Patient Record ({patientToDelete.id})
                </h3>
                <p className="text-slate-500">
                  This will remove the node from the Linked List and local storage.
                </p>
              </div>
            </div>

            <p className="p-3 bg-slate-50 rounded border text-slate-700">
              Are you sure you want to permanently delete record for{' '}
              <span className="font-bold">{patientToDelete.name}</span>?
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPatientToDelete(null)}
                className="px-3 py-1.5 text-slate-700 hover:bg-slate-100 rounded"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeletePatient(patientToDelete.id);
                  setPatientToDelete(null);
                }}
                className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded"
              >
                Confirm Delete Node
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
