import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../../components/layouts/Header';
import Footer from '../../components/layouts/Footer';
import useAuthStore from '../../store/useAuthStore';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import BookingModal from '../../components/BookingModal';
import { 
  User, 
  Calendar, 
  MessageSquare, 
  PawPrint, 
  Heart, 
  Activity, 
  Clock, 
  ShieldAlert, 
  Plus, 
  Info,
  ChevronDown,
  ChevronUp,
  FileText
} from 'lucide-react';

const CustomerPets = () => {
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  const getTodayFormattedDate = () => {
    const today = new Date();
    return `${today.getMonth() + 1}/${today.getDate()}/${today.getFullYear()}`;
  };

  const formatDisplayDate = (dateStr) => {
    if (!dateStr) return '';
    try {
      if (dateStr.includes('-')) {
        const parts = dateStr.split('-');
        if (parts.length === 3 && parts[0].length === 4) {
          // YYYY-MM-DD -> MM/DD/YYYY format: "8/5/2026"
          return `${parseInt(parts[1], 10)}/${parseInt(parts[2], 10)}/${parts[0]}`;
        }
      }
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
      }
    } catch (e) {}
    return dateStr;
  };

  const [pets, setPets] = useState([]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [preselectedPet, setPreselectedPet] = useState(null);

  // States to track collapsible sub-tabs for each pet: { [petId]: 'vaccines' | 'history' | null }
  const [activeSubTab, setActiveSubTab] = useState({});

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  // Load and cache customer pets from local database
  const loadPetsData = useCallback(() => {
    if (!user?.email) return;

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
      } catch (e) {
        list = [];
      }
    }

    // Default mock data for kylezkiex09@gmail.com
    const defaults = [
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

    const userEmail = user?.email ? user.email.trim().toLowerCase() : 'kylezkiex09@gmail.com';

    // Siguruhing nandito ang default pets para sa kylezkiex09@gmail.com o anumang logged-in user kung wala pa siyang pets
    let changed = false;
    if (list.length === 0) {
      list = defaults.map(d => ({ ...d, ownerEmail: userEmail }));
      changed = true;
    } else {
      defaults.forEach(def => {
        const existing = list.find(p => p.name.toLowerCase() === def.name.toLowerCase());
        if (!existing) {
          list.push({ ...def, ownerEmail: userEmail });
          changed = true;
        } else if (userEmail === 'kylezkiex09@gmail.com' || !list.some(p => p.ownerEmail?.toLowerCase() === userEmail)) {
          existing.ownerEmail = userEmail;
          changed = true;
        }
      });
    }

    if (changed) {
      localStorage.setItem('customer_pets', JSON.stringify(list));
    }

    // Migrate any 'Ready for Pick-up' status to 'Ready for Discharge'
    let migratedStatus = false;
    list = list.map(p => {
      if (p.status === 'Ready for Pick-up' || p.status === 'Ready for pickup') {
        migratedStatus = true;
        return { ...p, status: 'Ready for Discharge' };
      }
      return p;
    });
    if (migratedStatus) {
      localStorage.setItem('customer_pets', JSON.stringify(list));
    }

    // I-filter ayon sa kasalukuyang logged-in user
    let userPets = list.filter(p => p.ownerEmail && p.ownerEmail.trim().toLowerCase() === userEmail);
    if (userPets.length === 0) {
      // Fallback: If still 0 pets, assign default pets to current user
      list = list.map(p => ({ ...p, ownerEmail: userEmail }));
      localStorage.setItem('customer_pets', JSON.stringify(list));
      userPets = list;
    }
    
    // I-sync din kung may nadagdag na pet sa local appointments na wala pa sa customer_pets list
    const storedAppts = localStorage.getItem('customer_appointments');
    if (storedAppts) {
      try {
        const apptsList = JSON.parse(storedAppts);
        const myAppts = apptsList.filter(a => a.email.toLowerCase() === userEmail && a.status === 'Approved');
        let updatedList = [...list];
        let wasUpdated = false;

        myAppts.forEach(appt => {
          const petName = appt.petName;
          if (petName && !updatedList.some(p => p.name.toLowerCase() === petName.toLowerCase() && p.ownerEmail.toLowerCase() === userEmail)) {
            // Magdagdag ng bagong basic pet record para sa newly appointed pet
            const newPetObj = {
              id: `pet-auto-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              ownerEmail: user.email,
              name: petName,
              type: appt.petType || 'Dog',
              breed: 'Registered Pet',
              age: 'Not specified',
              gender: 'Not specified',
              status: 'In-Clinic / Under Observation',
              confinement: null,
              vaccines: [],
              nextDueAlert: '',
              history: [
                { date: appt.date, reason: appt.reason, weight: 'Not recorded', vet: appt.practitioner, prescription: 'None' }
              ]
            };
            updatedList.push(newPetObj);
            wasUpdated = true;
          }
        });

        if (wasUpdated) {
          localStorage.setItem('customer_pets', JSON.stringify(updatedList));
          setPets(updatedList.filter(p => p.ownerEmail.toLowerCase() === userEmail));
          return;
        }
      } catch (err) {}
    }

    // Filter out removed pets if any
    const removedPetsStored = localStorage.getItem('removed_pets');
    let removed = [];
    if (removedPetsStored) {
      try {
        removed = JSON.parse(removedPetsStored);
      } catch (e) {}
    }

    let finalFiltered = userPets.filter(p => !removed.includes(p.name));
    if (finalFiltered.length === 0 && userPets.length > 0) {
      finalFiltered = userPets;
    }
    setPets(finalFiltered);
  }, [user]);

  useEffect(() => {
    loadPetsData();
    window.addEventListener('storage', loadPetsData);
    window.addEventListener('appointmentsUpdated', loadPetsData);
    return () => {
      window.removeEventListener('storage', loadPetsData);
      window.removeEventListener('appointmentsUpdated', loadPetsData);
    };
  }, [loadPetsData]);

  // Handler para mag-book ng appointment na pre-selected ang pet name
  const handleQuickBook = (petName) => {
    setPreselectedPet(petName);
    setShowBookingModal(true);
  };

  // Toggle collapsible sub-tabs
  const handleToggleSubTab = (petId, tabName) => {
    setActiveSubTab(prev => {
      const current = prev[petId];
      return {
        ...prev,
        [petId]: current === tabName ? null : tabName
      };
    });
  };

  // Helper para sa color-coding ng health badges
  const getHealthBadgeStyle = (status) => {
    const s = status ? status.toLowerCase() : '';
    if (s.includes('confined') || s.includes('admitted')) {
      return {
        dot: 'bg-rose-500',
        wrapper: 'bg-rose-50 text-rose-700 border-rose-200'
      };
    }
    if (s.includes('discharge') || s.includes('pick-up') || s.includes('pickup')) {
      return {
        dot: 'bg-blue-500',
        wrapper: 'bg-blue-50 text-blue-700 border-blue-200'
      };
    }
    if (s.includes('clinic') || s.includes('observation')) {
      return {
        dot: 'bg-amber-500',
        wrapper: 'bg-amber-50 text-amber-700 border-amber-200'
      };
    }
    return {
      dot: 'bg-emerald-500',
      wrapper: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    };
  };

  return (
    <div className="min-h-screen bg-[#FCFBFA] font-sans antialiased text-slate-800 flex flex-col justify-between">
      <div>
        <Header />

        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Sidebar Navigation */}
          <aside className="lg:col-span-3 space-y-6">
            <nav className="bg-white rounded-3xl p-3 border border-slate-100 shadow-sm flex flex-col space-y-1">
              <Link
                to="/customer/profile"
                className="w-full py-3 px-4 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-all"
              >
                <User className="w-4 h-4" />
                <span>Personal Information</span>
              </Link>
              <Link
                to="/customer/pets"
                className="w-full py-3 px-4 rounded-2xl text-xs font-black text-[#063B3F] bg-[#063B3F]/5 flex items-center gap-3 transition-all"
              >
                <PawPrint className="w-4 h-4 text-[#063B3F]" />
                <span>My Pets & Health Status</span>
              </Link>
              <Link
                to="/customer/appointments"
                className="w-full py-3 px-4 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-all"
              >
                <Calendar className="w-4 h-4" />
                <span>Appointments</span>
              </Link>
              <Link
                to="/customer/feedback"
                className="w-full py-3 px-4 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-all"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Give Feedback</span>
              </Link>
            </nav>
          </aside>

          {/* Right Main Content */}
          <main className="lg:col-span-9 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
              <div>
                <h1 className="text-2xl font-black text-[#063B3F] tracking-tight">My Pets & Health Status</h1>
                <p className="text-xs text-slate-400 font-semibold tracking-wide mt-0.5">
                  View health records, confinement logs, vaccine updates, and book direct visits for your pet status
                </p>
              </div>
            </div>

            {pets.length === 0 ? (
              <Card className="p-12 text-center border border-dashed border-slate-200 rounded-[2rem] bg-white space-y-4">
                <div className="w-16 h-16 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center mx-auto">
                  <PawPrint className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-black text-[#063B3F]">No pets registered yet</h3>
                  <p className="text-xs text-slate-400 font-bold max-w-sm mx-auto">
                    You haven't booked any appointments or added pet details. Once you schedule a booking, your pet will appear here.
                  </p>
                </div>
              </Card>
            ) : (
              <div className="space-y-6">
                {pets.map((pet) => {
                  const badge = getHealthBadgeStyle(pet.status);
                  const isTabActive = activeSubTab[pet.id] || null;

                  return (
                    <Card 
                      key={pet.id} 
                      className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm space-y-6"
                    >
                      {/* Top Header Row: Icon, Breed Details, Health status tag, Book button */}
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="flex items-center gap-4 text-left">
                          <div className="w-14 h-14 rounded-2xl bg-[#063B3F]/5 flex items-center justify-center text-[#E06F47] border border-[#063B3F]/10 shadow-inner">
                            <PawPrint className="w-7 h-7 fill-current" />
                          </div>
                          <div>
                            <h2 className="text-xl font-black text-[#063B3F] tracking-tight flex items-center gap-2">
                              {pet.name}
                              <span className="text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-500 px-2 py-0.5 rounded">
                                {pet.gender || 'Not specified'}
                              </span>
                            </h2>
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                               {pet.type || 'Dog'} • {pet.breed || 'Registered Breed'}
                             </p>
                          </div>
                        </div>

                        {/* Status Badge Container (Removed Book Visit button) */}
                        <div className="flex items-center gap-3 w-full sm:w-auto justify-end shrink-0">
                          {/* Live health status badge */}
                          {pet.status && (
                            <span className={`text-[10px] font-black uppercase tracking-wider px-3.5 py-1.5 rounded-full flex items-center gap-1.5 border transition-all ${badge.wrapper}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`} />
                              {pet.status}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Clinic Update / Discharge Notes Section - Shows latest notes or active confinement logs */}
                      {(() => {
                        const statusLower = pet.status ? pet.status.toLowerCase() : '';
                        const isActiveVisit = statusLower.includes('confined') || 
                                              statusLower.includes('admitted') || 
                                              statusLower.includes('observation') || 
                                              statusLower.includes('clinic') || 
                                              statusLower.includes('discharge');

                        // If pet is active in-clinic: show active updates
                        if (isActiveVisit) {
                          return (
                            <div className="p-4 bg-rose-50/50 border border-rose-100 rounded-2xl text-left space-y-3">
                              <div className="flex items-center justify-between gap-2 text-rose-800 border-b border-rose-100/50 pb-2">
                                <div className="flex items-center gap-2">
                                  <Activity className="w-4 h-4 shrink-0 text-[#E06F47]" />
                                  <span className="text-xs font-black uppercase tracking-wider">Live Pet Care & Status Updates</span>
                                </div>
                                <span className="text-[10px] font-black text-[#E06F47] uppercase tracking-wider">
                                  Date: {getTodayFormattedDate()}
                                </span>
                              </div>
                              
                              <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-white/50 px-3 py-1.5 rounded-xl border border-rose-100/20">
                                <span>Attending Practitioner: <span className="text-[#063B3F] font-black ml-1">{pet.confinement?.attendingVet || 'Doc. Isabel Gawan'}</span></span>
                                {pet.confinement?.lastUpdated && (
                                  <span className="text-[#E06F47] font-black">LAST UPDATED: {pet.confinement.lastUpdated}</span>
                                )}
                              </div>

                              <div className="pt-2">
                                <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Doctor's Note / Reminder</span>
                                <p className="text-xs text-slate-700 italic font-semibold leading-relaxed mt-1 bg-white/70 p-3 rounded-xl border border-rose-100/30">
                                  "{pet.confinement?.latestLog || 'No active care update logged for today.'}"
                                </p>
                              </div>
                              <div className="pt-2 border-t border-rose-100/50">
                                <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Home Care Instructions</span>
                                <p className="text-xs text-slate-800 font-bold leading-relaxed mt-1 bg-white/70 p-3 rounded-xl border border-rose-100/30">
                                  {pet.confinement?.prescription || 'No active prescription provided'}
                                </p>
                              </div>
                            </div>
                          );
                        }

                        // If pet is not active, but has past history: show the latest visit notes here so it doesn't disappear!
                        if (pet.history && pet.history.length > 0) {
                          const latestVisit = pet.history[0];
                          return (
                            <div className="p-4 bg-[#063B3F]/5 border border-[#063B3F]/10 rounded-2xl text-left space-y-3">
                              <div className="flex items-center justify-between gap-2 text-[#063B3F] border-b border-[#063B3F]/10 pb-2">
                                <div className="flex items-center gap-2">
                                  <FileText className="w-4 h-4 shrink-0 text-[#E06F47]" />
                                  <span className="text-xs font-black uppercase tracking-wider">Latest Clinic Visit Update & Summary</span>
                                </div>
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                                  Date: {formatDisplayDate(latestVisit.date)}
                                </span>
                              </div>
                              
                              <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-white/50 px-3 py-1.5 rounded-xl border border-slate-100">
                                <span>Attending Practitioner: <span className="text-[#063B3F] font-black ml-1">{latestVisit.vet || 'Doc. Isabel Gawan'}</span></span>
                              </div>

                              <div className="pt-2">
                                <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Doctor's Note / Reminder</span>
                                <p className="text-xs text-slate-700 italic font-semibold leading-relaxed mt-1 bg-white/70 p-3 rounded-xl border border-slate-100/80">
                                  "{latestVisit.notes || latestVisit.note || 'No notes logged.'}"
                                </p>
                              </div>
                              <div className="pt-2 border-t border-slate-100">
                                <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Home Care Instructions</span>
                                <p className="text-xs text-slate-800 font-bold leading-relaxed mt-1 bg-white/70 p-3 rounded-xl border border-slate-100/80">
                                  {latestVisit.prescription || 'N/A'}
                                </p>
                              </div>
                            </div>
                          );
                        }

                        return null;
                      })()}

                      {/* Expandable Tabs Controls: Visit History */}
                      <div className="pt-4 border-t border-slate-100 flex flex-col space-y-4">
                        <button
                          type="button"
                          onClick={() => handleToggleSubTab(pet.id, 'history')}
                          className={`w-full py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5 border transition-all cursor-pointer select-none ${
                            isTabActive === 'history'
                              ? 'bg-[#063B3F] text-white border-[#063B3F]'
                              : 'bg-slate-50 border-slate-100 hover:bg-slate-100 text-[#063B3F]'
                          }`}
                        >
                          <FileText className="w-3.5 h-3.5 text-[#E06F47]" />
                          <span>Visit History</span>
                          {isTabActive === 'history' ? <ChevronUp className="w-3.5 h-3.5 ml-auto" /> : <ChevronDown className="w-3.5 h-3.5 ml-auto" />}
                        </button>

                        {/* SUB-TAB: PAST VISIT HISTORY */}
                        {isTabActive === 'history' && (
                          <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-3 text-left animate-fade-in">
                            {pet.history && pet.history.length > 0 ? (
                              <div className="space-y-3">
                                {pet.history.map((h, i) => (
                                  <div key={i} className="p-4 bg-white border border-slate-100 rounded-xl space-y-2.5 text-xs font-bold text-slate-600 shadow-xs">
                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1 border-b border-slate-50 pb-2">
                                      <span className="text-[#E06F47] text-xs font-black">{formatDisplayDate(h.date)}</span>
                                      <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Vet: {h.vet}</span>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
                                      <div>
                                        <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Service / Reason</span>
                                        <span className="text-[#063B3F] font-black block mt-0.5">{h.reason || 'Consultation'}</span>
                                      </div>
                                      <div>
                                        <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Doctor's Note</span>
                                        <span className="text-slate-600 font-semibold block mt-0.5 italic">"{h.notes || h.note || 'No notes recorded.'}"</span>
                                      </div>
                                      <div>
                                        <span className="text-[9px] text-slate-400 uppercase tracking-widest block">Home Care Instructions</span>
                                        <span className="text-slate-700 font-semibold block mt-0.5">{h.prescription || 'N/A'}</span>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p className="text-xs text-slate-400 font-bold italic py-2 text-left">No clinical visit entries recorded for this pet.</p>
                            )}
                          </div>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>
      <Footer />

      {/* REUSABLE BOOKING MODAL */}
      <BookingModal 
        isOpen={showBookingModal}
        onClose={() => {
          setShowBookingModal(false);
          setPreselectedPet(null);
        }}
        onBookingComplete={loadPetsData}
        preselectedPetName={preselectedPet}
      />
    </div>
  );
};

export default CustomerPets;
