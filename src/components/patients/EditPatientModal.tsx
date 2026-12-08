import React, { useState } from 'react';
import { Patient, AuthUser } from '../../types';
import { Users, X, Save } from 'lucide-react';

interface EditPatientModalProps {
  patient: Patient;
  onClose: () => void;
  onSave: (updated: Patient) => void;
}

export const EditPatientModal: React.FC<EditPatientModalProps> = ({
  patient,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState<string>(patient.name);
  const [age, setAge] = useState<number>(patient.age);
  const [gender, setGender] = useState<Patient['gender']>(patient.gender);
  const [contact, setContact] = useState<string>(patient.contact);
  const [bloodGroup, setBloodGroup] = useState<string>(patient.bloodGroup);
  const [address, setAddress] = useState<string>(patient.address);
  const [medicalHistory, setMedicalHistory] = useState<string>(patient.medicalHistory);
  const [allergies, setAllergies] = useState<string>(patient.allergies || '');
  const [emergencyContact, setEmergencyContact] = useState<string>(patient.emergencyContact);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...patient,
      name: name.trim(),
      age: Number(age),
      gender,
      contact: contact.trim(),
      bloodGroup: bloodGroup.trim(),
      address: address.trim(),
      medicalHistory: medicalHistory.trim(),
      allergies: allergies.trim(),
      emergencyContact: emergencyContact.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-lg w-full border border-slate-200 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="bg-[#0F2042] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-sky-400" />
            <h3 className="text-sm font-bold tracking-tight">
              Edit Patient Record ({patient.id})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-300 hover:text-white p-1 rounded hover:bg-blue-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Patient Name *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded"
                required
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Age *</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(Number(e.target.value))}
                className="w-full p-2 border border-slate-200 rounded"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as any)}
                className="w-full p-2 border border-slate-200 rounded bg-white"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Blood Group</label>
              <input
                type="text"
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Contact Number *</label>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded"
                required
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Emergency Kin Contact</label>
              <input
                type="text"
                value={emergencyContact}
                onChange={(e) => setEmergencyContact(e.target.value)}
                className="w-full p-2 border border-slate-200 rounded"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Address / Sector</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Medical History</label>
            <textarea
              rows={2}
              value={medicalHistory}
              onChange={(e) => setMedicalHistory(e.target.value)}
              className="w-full p-2 border border-slate-200 rounded"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Known Allergies</label>
            <input
              type="text"
              value={allergies}
              onChange={(e) => setAllergies(e.target.value)}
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
              className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded flex items-center gap-1.5 shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
