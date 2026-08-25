import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  PawPrint, 
  Search, 
  Plus, 
  Activity, 
  Calendar, 
  User, 
  Thermometer, 
  FileText, 
  AlertCircle, 
  X,
  Syringe,
  Filter
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import { formatDateOnly } from '../../formats/Date';

const AdminPetMedicalRecords = ({ onSelectPet }) => {
  const [pets, setPets] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals visibility toggles
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [isAddRecordModalOpen, setIsAddRecordModalOpen] = useState(false);
  
  // Selected pet for editing/viewing
  const [selectedPet, setSelectedPet] = useState(null);
  const [selectedPetIdForRecord, setSelectedPetIdForRecord] = useState('');
  
  // Add New Patient Flow States
  const [selectedOwnerEmail, setSelectedOwnerEmail] = useState('');
  const [isCreatingNewPet, setIsCreatingNewPet] = useState(false);
  const [newPetNameInput, setNewPetNameInput] = useState('');
  const [newPetBreedInput, setNewPetBreedInput] = useState('');
  
  // Unified Update Status Form State
  const [statusVal, setStatusVal] = useState('Home / Healthy');
  const [progressNote, setProgressNote] = useState('');
  const [weight, setWeight] = useState('');
  const [temp, setTemp] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [attendingVet, setAttendingVet] = useState('Doc. Belle Peralta');
  const [prescription, setPrescription] = useState('None');
  const [vaccineName, setVaccineName] = useState('None');
  const [vaccineStatus, setVaccineStatus] = useState('Completed');
  const [nextVaccineDate, setNextVaccineDate] = useState('');

  // Load pets database
  const loadPets = useCallback(() => {
    // Clean old records once if flag is missing
    const cleanedFlag = localStorage.getItem('pawmera_vitals_cleaned_v4');
    if (!cleanedFlag) {
      const stored = localStorage.getItem('customer_pets');
      if (stored) {
        try {
          const list = JSON.parse(stored);
          const cleanedList = list.map(p => ({
            ...p,
            confinement: null,
            history: [],
            vitalsList: []
          }));
          localStorage.setItem('customer_pets', JSON.stringify(cleanedList));
        } catch (e) {}
      }
      localStorage.setItem('pawmera_vitals_cleaned_v4', 'true');
    }

    const stored = localStorage.getItem('customer_pets');
    let list = [];
    if (stored) {
      try {
        list = JSON.parse(stored);
        // Migrate 'Ready for Pick-up' to 'Ready for Discharge'
        let changed = false;
        list = list.map(p => {
          if (p.status === 'Ready for Pick-up' || p.status === 'Ready for pickup') {
            changed = true;
            return { ...p, status: 'Ready for Discharge' };
          }
          return p;
        });
        if (changed) {
          localStorage.setItem('customer_pets', JSON.stringify(list));
        }
      } catch (e) {
        list = [];
      }
    }

    // Default mock data if empty
    if (list.length === 0) {
      list = [
        {
          id: 'pet-1',
          ownerEmail: 'kylezkiex09@gmail.com',
          name: 'Akaka',
          type: 'Dog',
          breed: 'Golden Retriever',
          age: '2 Years Old',
          gender: 'Male',
          status: 'Confined / Admitted',
          confinement: null,
          vaccines: [
            { name: 'Rabies Vaccine', date: 'June 10, 2026', status: 'Completed' },
            { name: 'DHPPi Vaccine', date: 'May 12, 2026', status: 'Completed' },
            { name: 'Deworming (Regular)', date: 'July 15, 2026', status: 'Completed' }
          ],
          nextDueAlert: 'Rabies Booster Due: August 15, 2026',
          history: [],
          vitalsList: []
        },
        {
          id: 'pet-2',
          ownerEmail: 'kylezkiex09@gmail.com',
          name: 'Dave',
          type: 'Dog',
          breed: 'Lhasa Apso',
          age: '3 Years Old',
          gender: 'Male',
          status: 'Ready for Discharge',
          confinement: null,
          vaccines: [
            { name: 'Rabies Vaccine', date: 'April 05, 2026', status: 'Completed' },
            { name: '5-in-1 Vaccine', date: 'March 12, 2026', status: 'Completed' },
            { name: 'Deworming (Regular)', date: 'June 20, 2026', status: 'Completed' }
          ],
          nextDueAlert: '5-in-1 Booster Due: September 12, 2026',
          history: [],
          vitalsList: []
        }
      ];
      localStorage.setItem('customer_pets', JSON.stringify(list));
    }

    setPets(list);
  }, []);

  useEffect(() => {
    loadPets();
    window.addEventListener('storage', loadPets);
    window.addEventListener('appointmentsUpdated', loadPets);
    return () => {
      window.removeEventListener('storage', loadPets);
      window.removeEventListener('appointmentsUpdated', loadPets);
    };
  }, [loadPets]);

  const isPetDeclined = (petName) => {
    const storedAppts = localStorage.getItem('customer_appointments');
    if (storedAppts) {
      try {
        const list = JSON.parse(storedAppts);
        const matched = list.filter(a => a.petName?.toLowerCase() === petName?.toLowerCase());
        if (matched.length > 0) {
          const hasActive = matched.some(a => {
            const status = a.status?.toLowerCase();
            return status === 'approved' || status === 'accepted' || status === 'pending' || status?.includes('await');
          });
          return !hasActive;
        }
      } catch (e) {}
    }
    return false;
  };

  // Handle View Details Dossier Action
  const handleOpenViewDetails = (pet) => {
    setSelectedPet(pet);
    setShowViewModal(true);
  };

  // Handle Open Update Status & Record Action
  const handleOpenUpdate = (pet = null) => {
    if (pet) {
      setSelectedPet(pet);
      setStatusVal(pet.status || 'Home / Healthy');
      setProgressNote(pet.confinement?.latestLog || '');
      setWeight(pet.history?.[0]?.weight?.replace(' kg', '') || '');
      setTemp('');
      setDiagnosis('');
      setPrescription('None');
      setVaccineName('None');
      setVaccineStatus('Completed');
      setNextVaccineDate('');
    } else if (pets.length > 0) {
      setSelectedPet(pets[0]);
      setStatusVal(pets[0].status || 'Home / Healthy');
      setProgressNote(pets[0].confinement?.latestLog || '');
      setWeight('');
      setTemp('');
      setDiagnosis('');
      setPrescription('None');
      setVaccineName('None');
      setVaccineStatus('Completed');
      setNextVaccineDate('');
    }
    setShowUpdateModal(true);
  };

  const handleSaveUpdate = (e) => {
    e.preventDefault();
    if (!selectedPet) return;

    const todayString = new Date().toISOString().split('T')[0];

    const updated = pets.map(p => {
      if (p.id === selectedPet.id) {
        // 1. Visit History update
        let newHistory = p.history || [];
        if (diagnosis || weight || temp || prescription !== 'None') {
          newHistory = [
            {
              date: todayString,
              reason: diagnosis || 'Clinical Health Status Update',
              weight: weight ? `${weight} kg` : (p.history?.[0]?.weight || 'Not recorded'),
              vet: attendingVet,
              prescription: prescription || 'None'
            },
            ...newHistory
          ];
        }

        // 2. Confinement Care log update
        let confinementDetails = p.confinement;
        if (statusVal === 'Confined / Admitted' || statusVal === 'In-Clinic / Under Observation') {
          confinementDetails = {
            diagnosis: diagnosis || p.confinement?.diagnosis || p.history?.[0]?.reason || 'Clinical Observation',
            attendingVet: attendingVet,
            latestLog: progressNote || 'Under observation.'
          };
        } else if (statusVal === 'Ready for Discharge' || statusVal === 'Ready for Pick-up') {
          confinementDetails = {
            diagnosis: diagnosis || p.confinement?.diagnosis || p.history?.[0]?.reason || 'Treatment Completed',
            attendingVet: attendingVet,
            latestLog: progressNote || 'Completed treatment. Ready for discharge.'
          };
        } else {
          // Home / Healthy
          confinementDetails = null;
        }

        // 3. Vaccines / Immunization update
        let newVaccines = p.vaccines || [];
        if (vaccineName && vaccineName !== 'None') {
          const vaccineDateFormatted = new Date().toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
          });
          newVaccines = [
            {
              name: vaccineName,
              date: vaccineDateFormatted,
              status: vaccineStatus
            },
            ...newVaccines
          ];
        }

        // 4. Next Vaccine Due
        let nextDue = p.nextDueAlert;
        if (nextVaccineDate) {
          const dateFormatted = new Date(nextVaccineDate).toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
          });
          nextDue = `Follow-up Booster Due: ${dateFormatted}`;
        }

        return {
          ...p,
          status: statusVal,
          confinement: confinementDetails,
          history: newHistory,
          vaccines: newVaccines,
          nextDueAlert: nextDue
        };
      }
      return p;
    });

    localStorage.setItem('customer_pets', JSON.stringify(updated));
    setPets(updated);

    // Audit logs reports
    addAuditLog('Pet Record Update', `Updated status and medical record of ${selectedPet.name} to ${statusVal}`);

    // Dispatches
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new Event('appointmentsUpdated'));

    setShowUpdateModal(false);
    setSelectedPet(null);
  };

  // Helper to log audit actions to Reports Log
  const addAuditLog = (type, desc) => {
    const stored = localStorage.getItem('reports_logs');
    let logs = [];
    if (stored) {
      try {
        logs = JSON.parse(stored);
      } catch (e) {}
    }
    const today = new Date();
    const timeFormatted = today.toISOString().replace('T', ' ').substring(0, 19);
    logs.unshift({
      time: timeFormatted,
      type: type,
      desc: desc,
      operator: 'Doc. Peralta'
    });
    localStorage.setItem('reports_logs', JSON.stringify(logs));
  };

  // Helper to get owner name by email (from registered_users)
  const getOwnerName = (email) => {
    if (!email) return 'Valued Customer';
    if (email === 'kylezkiex09@gmail.com') return 'Juan Dela Cruz';
    const stored = localStorage.getItem('registered_users');
    if (stored) {
      try {
        const usersList = JSON.parse(stored);
        const matched = usersList.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (matched) {
          return `${matched.firstName} ${matched.lastName}`;
        }
      } catch (err) {}
    }
    return email.split('@')[0];
  };

  // Helper to retrieve all registered client owners
  const getRegisteredOwners = useCallback(() => {
    let usersList = [];
    const storedUsers = localStorage.getItem('registered_users');
    if (storedUsers) {
      try {
        usersList = JSON.parse(storedUsers).filter(u => !u.role || u.role === 'Customer');
      } catch (e) {}
    }

    const ownersMap = new Map();
    usersList.forEach(u => {
      ownersMap.set(u.email.toLowerCase(), {
        name: u.name || `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.email,
        email: u.email
      });
    });

    pets.forEach(p => {
      if (p.ownerEmail && !ownersMap.has(p.ownerEmail.toLowerCase())) {
        ownersMap.set(p.ownerEmail.toLowerCase(), {
          name: getOwnerName(p.ownerEmail),
          email: p.ownerEmail
        });
      }
    });

    return Array.from(ownersMap.values());
  }, [pets]);

  // Open modal and initialize owner-pet dependent selection
  const handleOpenAddPatientModal = () => {
    const owners = getRegisteredOwners();
    if (owners.length > 0) {
      const firstOwnerEmail = owners[0].email;
      setSelectedOwnerEmail(firstOwnerEmail);

      const ownerPets = pets.filter(p => p.ownerEmail?.toLowerCase() === firstOwnerEmail.toLowerCase());
      if (ownerPets.length > 0) {
        setSelectedPetIdForRecord(ownerPets[0].id);
        setIsCreatingNewPet(false);
      } else {
        setSelectedPetIdForRecord('NEW_PET');
        setIsCreatingNewPet(true);
      }
    } else {
      setSelectedOwnerEmail('');
      setSelectedPetIdForRecord('NEW_PET');
      setIsCreatingNewPet(true);
    }
    setNewPetNameInput('');
    setNewPetBreedInput('');
    setIsAddRecordModalOpen(true);
  };

  const handleOwnerChange = (email) => {
    setSelectedOwnerEmail(email);
    const ownerPets = pets.filter(p => p.ownerEmail?.toLowerCase() === email.toLowerCase());
    if (ownerPets.length > 0) {
      setSelectedPetIdForRecord(ownerPets[0].id);
      setIsCreatingNewPet(false);
    } else {
      setSelectedPetIdForRecord('NEW_PET');
      setIsCreatingNewPet(true);
    }
  };

  const handlePetSelectionChange = (petId) => {
    setSelectedPetIdForRecord(petId);
    if (petId === 'NEW_PET') {
      setIsCreatingNewPet(true);
    } else {
      setIsCreatingNewPet(false);
    }
  };

  const handleConfirmAddPatient = () => {
    if (isCreatingNewPet || selectedPetIdForRecord === 'NEW_PET') {
      if (!newPetNameInput.trim()) {
        alert("Please enter the new pet's name.");
        return;
      }
      const newPetObj = {
        id: `pet-${Date.now()}`,
        name: newPetNameInput.trim(),
        breed: newPetBreedInput.trim() || 'General Pet',
        ownerEmail: selectedOwnerEmail || 'client@pawmera.com',
        birthdate: '2024-01-01',
        gender: 'Not specified',
        status: 'Home / Healthy',
        confinement: null,
        history: [],
        vitalsList: [],
        vaccines: []
      };

      const stored = localStorage.getItem('customer_pets');
      let currentList = [];
      if (stored) {
        try {
          currentList = JSON.parse(stored);
        } catch (e) {}
      }
      const updatedList = [newPetObj, ...currentList];
      localStorage.setItem('customer_pets', JSON.stringify(updatedList));
      setPets(updatedList);

      if (onSelectPet) {
        onSelectPet(newPetObj);
      }
      setIsAddRecordModalOpen(false);
    } else {
      const matched = pets.find(p => p.id === selectedPetIdForRecord);
      if (matched) {
        if (onSelectPet) {
          onSelectPet(matched);
        }
        setIsAddRecordModalOpen(false);
      }
    }
  };

  const [statusFilter, setStatusFilter] = useState('All');

  // Filtered pets list based on search query and status filter
  const filteredPets = useMemo(() => {
    return pets.filter(p => {
      const q = searchQuery.toLowerCase();
      const ownerName = getOwnerName(p.ownerEmail).toLowerCase();
      const breed = (p.breed || '').toLowerCase();
      const petName = p.name.toLowerCase();
      const diagnosisText = p.history?.[0]?.reason?.toLowerCase() || '';
      const petStatus = (p.status || 'Home / Healthy').toLowerCase();

      const matchesSearch = petName.includes(q) || ownerName.includes(q) || breed.includes(q) || diagnosisText.includes(q);

      let matchesStatus = true;
      if (statusFilter !== 'All') {
        const target = statusFilter.toLowerCase();
        if (target.includes('healthy') || target.includes('home')) {
          matchesStatus = petStatus.includes('healthy') || petStatus.includes('home');
        } else if (target.includes('clinic') || target.includes('observation')) {
          matchesStatus = petStatus.includes('clinic') || petStatus.includes('observation');
        } else if (target.includes('confined') || target.includes('admitted')) {
          matchesStatus = petStatus.includes('confined') || petStatus.includes('admitted');
        } else if (target.includes('discharge')) {
          matchesStatus = petStatus.includes('discharge') || petStatus.includes('pick-up');
        } else {
          matchesStatus = petStatus === target;
        }
      }

      return matchesSearch && matchesStatus;
    });
  }, [pets, searchQuery, statusFilter]);

  // Health Badges Styles
  const getBadgeStyle = (status) => {
    const s = status ? status.toLowerCase() : '';
    if (s.includes('confined') || s.includes('admitted')) {
      return 'text-rose-700 bg-rose-50 border border-rose-200';
    }
    if (s.includes('discharge') || s.includes('pick-up') || s.includes('pickup')) {
      return 'text-blue-700 bg-blue-50 border border-blue-200';
    }
    if (s.includes('clinic') || s.includes('observation')) {
      return 'text-amber-700 bg-amber-50 border border-amber-200';
    }
    return 'text-emerald-700 bg-emerald-50 border border-emerald-200';
  };

  return (
    <Card className="bg-white border border-slate-100 p-6 overflow-hidden">
      
      {/* Tab Header bar with Search and Add Entry Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4 mb-4">
        <div>
          <h3 className="text-base font-black text-[#063B3F] tracking-tight">Patient Care Directory</h3>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Manage health status and consult files</p>
        </div>
        
        <div className="flex flex-wrap sm:flex-nowrap gap-2 w-full sm:w-auto items-center">
          <div className="relative flex-grow sm:flex-grow-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search records..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="border border-slate-200 rounded-xl pl-10 pr-4 py-2 w-full sm:w-52 text-xs focus:outline-none focus:border-[#063B3F] font-semibold"
            />
          </div>

          <div className="relative flex items-center">
            <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none z-10" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-slate-50 hover:bg-slate-100/70 border border-slate-200 text-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#063B3F] transition-all cursor-pointer shadow-xs"
            >
              <option value="All">All Status</option>
              <option value="Home / Healthy">Home / Healthy</option>
              <option value="In-Clinic / Under Observation">In-Clinic / Under Observation</option>
              <option value="Confined / Admitted">Confined / Admitted</option>
              <option value="Ready for Discharge">Ready for Discharge</option>
            </select>
          </div>
          
          <Button 
            variant="primary" 
            size="sm" 
            onClick={handleOpenAddPatientModal}
            className="rounded-xl flex items-center gap-1 py-2 cursor-pointer shrink-0 bg-[#063B3F]"
          >
            <Plus className="w-3.5 h-3.5" /> 
            <span>Add New Patient</span>
          </Button>
        </div>
      </div>

      {/* Main Table Directory */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-bold text-slate-600">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 uppercase text-[9px] tracking-wider">
              <th className="pb-3">Pet & Owner Name</th>
              <th className="pb-3">Last Visit Date</th>
              <th className="pb-3">Reason for Visit</th>
              <th className="pb-3">Attending Vet</th>
              <th className="pb-3">Pet Status</th>
              <th className="pb-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredPets.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-8 text-center text-slate-400 font-medium italic">
                  No records found matching search or status filter criteria.
                </td>
              </tr>
            ) : (
              filteredPets.map((p) => {
                const latestHistory = p.history?.[0];
                return (
                  <tr key={p.id} className="hover:bg-slate-50/50">
                    <td 
                      className="py-4 cursor-pointer group"
                      onClick={() => {
                        if (isPetDeclined(p.name)) {
                          alert(`Cannot view folder: The appointment for ${p.name} has been declined.`);
                          return;
                        }
                        if (onSelectPet) onSelectPet(p);
                        else handleOpenViewDetails(p);
                      }}
                      title="Click to view full medical history dossier"
                    >
                      <span className="text-[#063B3F] font-black block group-hover:text-[#E06F47] group-hover:underline transition-all">{p.name}</span>
                      <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block mt-0.5">
                        {p.breed} • Owner: {getOwnerName(p.ownerEmail)}
                      </span>
                    </td>
                    <td className="py-4 text-slate-500 font-medium">
                      {latestHistory?.date ? formatDateOnly(latestHistory.date) : 'No visit yet'}
                    </td>
                    <td className="py-4 text-slate-500 font-medium max-w-xs truncate">
                      {latestHistory?.reason || 'Healthy checkup'}
                    </td>
                    <td className="py-4 text-slate-500 font-medium">
                      {latestHistory?.vet || (p.confinement && p.confinement.attendingVet) || 'N/A'}
                    </td>
                    <td className="py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${getBadgeStyle(p.status)}`}>
                        {p.status || 'Home / Healthy'}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <button
                        onClick={() => {
                          if (isPetDeclined(p.name)) {
                            alert(`Cannot view folder: The appointment for ${p.name} has been declined.`);
                            return;
                          }
                          if (onSelectPet) onSelectPet(p);
                          else handleOpenUpdate(p);
                        }}
                        className="px-4 py-2 rounded-xl bg-[#063B3F]/5 hover:bg-[#063B3F]/10 text-[#063B3F] text-[10px] uppercase font-black tracking-wider transition-all cursor-pointer border border-[#063B3F]/10"
                      >
                        VIEW FOLDER
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* UNIFIED MODAL: UPDATE PET STATUS & RECORD */}
      {showUpdateModal && selectedPet && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <Card className="w-full max-w-lg bg-white border border-slate-100/60 rounded-[2.5rem] shadow-2xl p-8 relative flex flex-col justify-between max-h-[90vh] overflow-hidden">
            
            {/* Close Trigger Button */}
            <button
              type="button"
              onClick={() => {
                setShowUpdateModal(false);
                setSelectedPet(null);
              }}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50 transition-colors cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Scrollable Container Wrapper */}
            <div className="overflow-y-auto pr-1.5 max-h-[75vh] space-y-5 custom-scrollbar text-left mt-2 pb-2">
              <form onSubmit={handleSaveUpdate} className="space-y-5">
                
                {/* Modal Title Header */}
                <div className="space-y-1.5">
                  <h3 className="text-xl font-black text-[#063B3F] tracking-tight">Update Pet Status & File</h3>
                  <p className="text-xs text-slate-400 font-semibold leading-relaxed">
                    Update current care status, vital records, vaccine logs, and prescriptions for <span className="font-bold text-[#E06F47]">{selectedPet.name}</span>.
                  </p>
                </div>

                {/* Form Input: Selected Pet selector (useful when opened from top-right header button) */}
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                    Patient Pet File
                  </label>
                  <select
                    value={selectedPet.id}
                    onChange={(e) => {
                      const matched = pets.find(p => p.id === e.target.value);
                      if (matched) handleOpenUpdate(matched);
                    }}
                    className="w-full bg-white border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl p-3.5 text-xs font-semibold focus:outline-none transition-all cursor-pointer"
                  >
                    {pets.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({getOwnerName(p.ownerEmail)})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Pet Status Details Section */}
                <div className="border-t border-slate-100 pt-4 space-y-4">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Status & Care log details</span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                        Pet Status
                      </label>
                      <select
                        value={statusVal}
                        onChange={(e) => setStatusVal(e.target.value)}
                        className="w-full bg-white border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl p-3.5 text-xs font-semibold focus:outline-none transition-all cursor-pointer"
                      >
                        <option value="Home / Healthy">🟢 Home / Healthy</option>
                        <option value="In-Clinic / Under Observation">🟡 In-Clinic / Under Observation</option>
                        <option value="Confined / Admitted">🔴 Confined / Admitted</option>
                        <option value="Ready for Discharge">🔵 Ready for Discharge</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                        Attending Practitioner
                      </label>
                      <select
                        value={attendingVet}
                        onChange={(e) => setAttendingVet(e.target.value)}
                        className="w-full bg-white border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl p-3.5 text-xs font-semibold focus:outline-none transition-all cursor-pointer"
                      >
                        <option value="Doc. Belle Peralta">Doc. Belle Peralta</option>
                        <option value="Doc. Ryan Apinan">Doc. Ryan Apinan</option>
                        <option value="Doc. Almelor">Doc. Almelor</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                      Care Log progress notes (For confined pets)
                    </label>
                    <textarea
                      rows="2"
                      value={progressNote}
                      onChange={(e) => setProgressNote(e.target.value)}
                      placeholder="e.g. Temperature stabilized, vital signs stable, IV drip administered..."
                      className="w-full bg-white border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl p-3.5 text-xs font-semibold focus:outline-none transition-all resize-none"
                    />
                  </div>
                </div>

                {/* Vitals & Diagnosis Section */}
                <div className="border-t border-slate-100 pt-4 space-y-4">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Clinical Consult Details</span>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                        Weight (kg)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="e.g. 12.5"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        className="w-full bg-white border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl p-3.5 text-xs font-semibold focus:outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                        Body Temp (°C)
                      </label>
                      <input
                        type="number"
                        step="0.1"
                        placeholder="e.g. 38.5"
                        value={temp}
                        onChange={(e) => setTemp(e.target.value)}
                        className="w-full bg-white border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl p-3.5 text-xs font-semibold focus:outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                      Diagnosis / Consult Findings
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Routine vaccination, ear mite cleaning..."
                      value={diagnosis}
                      onChange={(e) => setDiagnosis(e.target.value)}
                      className="w-full bg-white border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl p-3.5 text-xs font-semibold focus:outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                      Home Care Instructions
                    </label>
                    <select
                      value={prescription}
                      onChange={(e) => setPrescription(e.target.value)}
                      className="w-full bg-white border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl p-3.5 text-xs font-semibold focus:outline-none transition-all cursor-pointer"
                    >
                      <option value="None">None / Discharged</option>
                      <option value="Anti-Rabies Vaccines (10ml)">Anti-Rabies Vaccines (10ml)</option>
                      <option value="Paracetamol Vet Syrup">Paracetamol Vet Syrup</option>
                      <option value="Otic Ear Drops (15ml)">Otic Ear Drops (15ml)</option>
                      <option value="Deworming Paste (5g)">Deworming Paste (5g)</option>
                    </select>
                  </div>
                </div>

                {/* Immunization Files & Future Date Section */}
                <div className="border-t border-slate-100 pt-4 space-y-4">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Immunization & Vaccine Record</span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                        Vaccine Administered
                      </label>
                      <select
                        value={vaccineName}
                        onChange={(e) => setVaccineName(e.target.value)}
                        className="w-full bg-white border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl p-3.5 text-xs font-semibold focus:outline-none transition-all cursor-pointer"
                      >
                        <option value="None">None / No Vaccine Given</option>
                        <option value="Rabies Vaccine">Rabies Vaccine</option>
                        <option value="DHPPi Vaccine">DHPPi Vaccine</option>
                        <option value="5-in-1 Vaccine">5-in-1 Vaccine</option>
                        <option value="Deworming (Regular)">Deworming (Regular)</option>
                        <option value="Deworming (Heartworm)">Deworming (Heartworm)</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                        Vaccination Status
                      </label>
                      <select
                        value={vaccineStatus}
                        onChange={(e) => setVaccineStatus(e.target.value)}
                        className="w-full bg-white border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl p-3.5 text-xs font-semibold focus:outline-none transition-all cursor-pointer"
                      >
                        <option value="Completed">Completed</option>
                        <option value="Scheduled">Scheduled / Pending</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                      Next Booster / Follow-up Due Date
                    </label>
                    <input
                      type="date"
                      value={nextVaccineDate}
                      onChange={(e) => setNextVaccineDate(e.target.value)}
                      className="w-full bg-white border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl p-3.5 text-xs font-semibold focus:outline-none transition-all cursor-pointer"
                    />
                  </div>
                </div>

                {/* Actions row */}
                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setShowUpdateModal(false);
                      setSelectedPet(null);
                    }}
                    className="w-full py-3 cursor-pointer"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    className="w-full py-3 cursor-pointer shadow-md"
                  >
                    Save All Updates
                  </Button>
                </div>

              </form>
            </div>

          </Card>
        </div>
      )}

      {/* MODAL 3: VIEW FULL DOSSIER DETAILS */}
      {showViewModal && selectedPet && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <Card className="w-full max-w-2xl bg-white border border-slate-100/60 rounded-[2.5rem] shadow-2xl p-8 relative flex flex-col justify-between max-h-[90vh] overflow-hidden">
            
            {/* Close Button */}
            <button
              type="button"
              onClick={() => {
                setShowViewModal(false);
                setSelectedPet(null);
              }}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50 transition-colors cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Scrollable Container Wrapper */}
            <div className="overflow-y-auto pr-1.5 max-h-[75vh] space-y-6 custom-scrollbar text-left mt-2">
              
              {/* Header Title Section */}
              <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
                <div className="w-12 h-12 rounded-xl bg-[#063B3F]/5 flex items-center justify-center text-[#E06F47] border border-[#063B3F]/10">
                  <PawPrint className="w-6 h-6 fill-current" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-[#063B3F] tracking-tight">{selectedPet.name}'s Medical Folder</h3>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Comprehensive Clinical Records File</p>
                </div>
              </div>

              {/* Pet Info Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs font-bold text-slate-600">
                <div>
                  <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Type</span>
                  <span className="text-[#063B3F] font-black">{selectedPet.type || 'Dog'}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Breed</span>
                  <span className="text-[#063B3F] font-black">{selectedPet.breed || 'Registered Breed'}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Age & Gender</span>
                  <span className="text-[#063B3F] font-black">{selectedPet.age || 'Not specified'} ({selectedPet.gender || 'Not specified'})</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Owner Name</span>
                  <span className="text-[#063B3F] font-black">{getOwnerName(selectedPet.ownerEmail)}</span>
                </div>
              </div>

              {/* Status & Alerts Row */}
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div>
                  <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Clinic Care Status</span>
                  <span className={`inline-block px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider mt-1 ${getBadgeStyle(selectedPet.status)}`}>
                    {selectedPet.status || 'Home / Healthy'}
                  </span>
                </div>
                {selectedPet.nextDueAlert && (
                  <div className="bg-amber-50 border border-amber-100 text-amber-700 px-3 py-2 rounded-xl text-xs flex items-center gap-1.5 font-bold">
                    <AlertCircle className="w-4 h-4 text-[#E06F47]" />
                    <span>{selectedPet.nextDueAlert}</span>
                  </div>
                )}
              </div>

              {/* Confinement logs updates */}
              {selectedPet.confinement && (
                <div className="p-4 bg-rose-50/40 border border-rose-100 rounded-2xl space-y-2">
                  <span className="text-[10px] font-black text-rose-800 uppercase tracking-wider block">Active Care & Observation Notes</span>
                  <p className="text-xs text-slate-700 italic font-semibold leading-relaxed">
                    "{selectedPet.confinement.latestLog}"
                  </p>
                </div>
              )}

              {/* Vaccine Records List */}
              <div className="space-y-2">
                <h4 className="text-xs font-black text-[#063B3F] uppercase tracking-wider border-b border-slate-100 pb-1.5">Immunization Files</h4>
                {selectedPet.vaccines && selectedPet.vaccines.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selectedPet.vaccines.map((v, idx) => (
                      <div key={idx} className="p-2.5 border border-slate-100 rounded-xl bg-white flex items-center justify-between text-xs font-bold text-slate-700">
                        <div className="flex items-center gap-2.5">
                          <Syringe className="w-4 h-4 text-[#E06F47] shrink-0" />
                          <div>
                            <span className="text-[#063B3F] block">{v.name}</span>
                            <span className="text-[9px] text-slate-400 font-normal block">Administered: {v.date}</span>
                          </div>
                        </div>
                        <span className="text-[9px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-100">
                          {v.status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No vaccines recorded in this folder.</p>
                )}
              </div>

              {/* Visit History Logs Timeline */}
              <div className="space-y-3">
                <h4 className="text-xs font-black text-[#063B3F] uppercase tracking-wider border-b border-slate-100 pb-1.5">Clinical Consult Logs</h4>
                {selectedPet.history && selectedPet.history.length > 0 ? (
                  <div className="space-y-3">
                    {selectedPet.history.map((h, idx) => (
                      <div key={idx} className="p-4 border border-slate-100 rounded-xl bg-[#FCFBFA] space-y-2.5 text-xs font-bold text-slate-600">
                        <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                          <span className="text-[#E06F47] text-xs font-black">{h.date}</span>
                          <span className="text-[9px] text-slate-400 uppercase tracking-wider">Attending Vet: {h.vet}</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Diagnosis / Symptoms</span>
                            <span className="text-[#063B3F] font-semibold block mt-0.5">"{h.reason}"</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Vitals (Weight & Temp)</span>
                            <span className="text-slate-700 block mt-0.5">{h.weight}</span>
                          </div>
                          <div>
                            <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Home Care Instructions</span>
                            <span className="text-slate-700 block mt-0.5">{h.prescription || 'None'}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No clinical consult files in this folder.</p>
                )}
              </div>

              {/* Close footer button */}
              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setShowViewModal(false);
                    setSelectedPet(null);
                  }}
                  className="px-6 py-2.5 cursor-pointer"
                >
                  Close Folder
                </Button>
              </div>

            </div>

          </Card>
        </div>
      )}

      {/* ADD NEW PATIENT MODAL */}
      {isAddRecordModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <Card className="w-full max-w-md bg-white border border-slate-100/60 rounded-[2.5rem] shadow-2xl p-8 relative flex flex-col justify-between text-left">
            
            {/* Close Trigger Button */}
            <button
              type="button"
              onClick={() => setIsAddRecordModalOpen(false)}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50 transition-colors cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-5">
              {/* Header */}
              <div className="space-y-1">
                <h3 className="text-xl font-black text-[#063B3F] tracking-tight">Add New Patient</h3>
                <p className="text-xs text-slate-400 font-semibold leading-relaxed">
                  Select a registered owner to view their registered pets and open or create their patient folder.
                </p>
              </div>

              {/* 1. SELECT REGISTERED OWNER */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                  Select Registered Owner
                </label>
                <select
                  value={selectedOwnerEmail}
                  onChange={(e) => handleOwnerChange(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl p-3 text-xs font-semibold focus:outline-none transition-all cursor-pointer"
                >
                  {getRegisteredOwners().map(o => (
                    <option key={o.email} value={o.email}>
                      {o.name} ({o.email})
                    </option>
                  ))}
                </select>
              </div>

              {/* 2. SELECT OWNER'S PET */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                  Select Registered Pet
                </label>
                <select
                  value={selectedPetIdForRecord}
                  onChange={(e) => handlePetSelectionChange(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl p-3 text-xs font-semibold focus:outline-none transition-all cursor-pointer"
                >
                  {pets.filter(p => p.ownerEmail?.toLowerCase() === selectedOwnerEmail?.toLowerCase()).map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {p.breed || 'Registered Pet'} ({p.status || 'Home / Healthy'})
                    </option>
                  ))}
                  <option value="NEW_PET">+ Register New Pet for this Owner</option>
                </select>
              </div>

              {/* IF NEW PET SELECTED, SHOW NAME & BREED INPUTS */}
              {isCreatingNewPet && (
                <div className="space-y-3 p-3.5 bg-slate-50 border border-slate-100 rounded-2xl animate-fade-in">
                  <span className="text-[10px] font-black text-[#E06F47] uppercase tracking-wider block">New Pet Details</span>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Pet Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Milo, Bella..."
                      value={newPetNameInput}
                      onChange={(e) => setNewPetNameInput(e.target.value)}
                      className="w-full bg-white border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl p-2.5 text-xs font-semibold focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Species / Breed</label>
                    <input
                      type="text"
                      placeholder="e.g. Dog (Shih Tzu), Cat (Persian)..."
                      value={newPetBreedInput}
                      onChange={(e) => setNewPetBreedInput(e.target.value)}
                      className="w-full bg-white border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl p-2.5 text-xs font-semibold focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 flex gap-2.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setIsAddRecordModalOpen(false)}
                  className="flex-1 py-3 text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={handleConfirmAddPatient}
                  className="flex-1 py-3 text-xs font-bold uppercase tracking-wider cursor-pointer bg-[#063B3F]"
                >
                  Add New Folder
                </Button>
              </div>

            </div>

          </Card>
        </div>
      )}

    </Card>
  );
};

export default AdminPetMedicalRecords;
