import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../../components/layouts/Header';
import Footer from '../../components/layouts/Footer';
import useAuthStore from '../../store/useAuthStore';
import { Calendar, Check, Clock, User, FileText, ArrowLeft, MoreVertical, MapPin, Inbox, Heart, Plus, XCircle, AlertCircle, MessageSquare, ChevronLeft, ChevronRight, X, PawPrint } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import BookingModal from '../../components/BookingModal';
import { formatDateOnly } from '../../formats/Date';

const CustomerAppointment = () => {
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const [appointments, setAppointments] = useState([]);

  // Load and manage removed pets
  const [removedPets, setRemovedPets] = useState(() => {
    const stored = localStorage.getItem('removed_pets');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  const [petToRemove, setPetToRemove] = useState(null);
  const [showRemoveConfirmModal, setShowRemoveConfirmModal] = useState(false);
  
  // Reschedule and Booking Modal States
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [appointmentToReschedule, setAppointmentToReschedule] = useState(null);
  const [activeApptTab, setActiveApptTab] = useState('pending');

  // Decline Modal States
  const [showDeclineModal, setShowDeclineModal] = useState(false);
  const [appointmentToDecline, setAppointmentToDecline] = useState(null);
  const [declineReasonText, setDeclineReasonText] = useState('');

  // Trigger loading progress bar when active status tab changes
  useEffect(() => {
    window.dispatchEvent(new Event('triggerLoadingBar'));
  }, [activeApptTab]);

  // Lock body scroll when any modal is open to hide background scrollbar
  useEffect(() => {
    const isAnyModalOpen = showBookingModal || showRescheduleModal || showRemoveConfirmModal || showDeclineModal;
    if (isAnyModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showBookingModal, showRescheduleModal, showRemoveConfirmModal, showDeclineModal]);

  const [rescheduleMonth, setRescheduleMonth] = useState('July');
  const [rescheduleDay, setRescheduleDay] = useState(26);
  const [rescheduleTimeSlot, setRescheduleTimeSlot] = useState('01:00 PM - 02:00 PM');

  // Reschedule Calendar Days Generator
  const rescheduleCalendarDays = useMemo(() => {
    const days = [];
    if (rescheduleMonth === 'July') {
      // July 1, 2026 starts on Wednesday -> 3 empty slots
      days.push({ dayNumber: null, isPast: true });
      days.push({ dayNumber: null, isPast: true });
      days.push({ dayNumber: null, isPast: true });

      for (let i = 1; i <= 31; i++) {
        days.push({
          dayNumber: i,
          isPast: i < 24 // Current day is July 24, 2026
        });
      }
    } else {
      // August 1, 2026 starts on Saturday -> 6 empty slots
      for (let i = 0; i < 6; i++) {
        days.push({ dayNumber: null, isPast: true });
      }

      for (let i = 1; i <= 31; i++) {
        days.push({
          dayNumber: i,
          isPast: false
        });
      }
    }
    return days;
  }, [rescheduleMonth]);

  const handleConfirmRemovePet = () => {
    if (!petToRemove) return;
    const newRemoved = [...removedPets, petToRemove];
    setRemovedPets(newRemoved);
    localStorage.setItem('removed_pets', JSON.stringify(newRemoved));

    // Also remove the appointments for this pet from customer_appointments!
    const storedAppointments = localStorage.getItem('customer_appointments');
    let updatedList = [];
    if (storedAppointments) {
      try {
        const list = JSON.parse(storedAppointments);
        updatedList = list.filter(a => a.petName !== petToRemove);
        localStorage.setItem('customer_appointments', JSON.stringify(updatedList));
      } catch (e) {
        // ignore
      }
    }

    // Update local appointments state to trigger re-render
    setAppointments(updatedList);
    setShowRemoveConfirmModal(false);
    setPetToRemove(null);
  };

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  const loadAppointments = useCallback(() => {
    const stored = localStorage.getItem('customer_appointments');
    let list = [];
    if (stored) {
      try {
        list = JSON.parse(stored);
      } catch (e) {
        list = [];
      }
    }

    // Kung walang laman, mag-mock ng default na pending appointment para maging buhay ang portal
    if (list.length === 0) {
      list = [
        {
          id: 'APT-98213-2026',
          petName: 'Akaka',
          reason: 'Annual vaccination checkup and basic consultation due to minor coughing.',
          service: 'Consultation',
          practitioner: 'Doc. Ryan Apinan',
          date: 'July 24, 2026',
          timeSlot: '03:00 PM - 04:00 PM',
          status: 'Awaiting Approval',
          clinic: 'Pawmera Animal Clinic',
          address: 'Blk. 2B Lot 55, Landmass Park Subdivision, Tanza, 4108 Cavite',
          email: 'kylezkiex09@gmail.com',
          phone: '+63 9167418022'
        }
      ];
      localStorage.setItem('customer_appointments', JSON.stringify(list));
    }
    
    // Filter out removed pets
    const filtered = list.filter(a => !removedPets.includes(a.petName));
    setAppointments(filtered);
  }, [removedPets]);

  useEffect(() => {
    loadAppointments();
    window.addEventListener('storage', loadAppointments);
    window.addEventListener('appointmentsUpdated', loadAppointments);
    return () => {
      window.removeEventListener('storage', loadAppointments);
      window.removeEventListener('appointmentsUpdated', loadAppointments);
    };
  }, [loadAppointments]);

  // Grouping/Filtering lists
  const isPastDate = useCallback((dateStr) => {
    if (!dateStr) return false;
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return false;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return d < today;
    } catch (e) {
      return false;
    }
  }, []);

  const pendingAppts = useMemo(() => {
    return appointments.filter(apt => !isPastDate(apt.date) && (apt.status === 'Awaiting Approval' || apt.status === 'Pending'));
  }, [appointments, isPastDate]);

  const approvedAppts = useMemo(() => {
    return appointments.filter(apt => !isPastDate(apt.date) && (apt.status === 'Approved' || apt.status === 'Accepted'));
  }, [appointments, isPastDate]);

  const declinedAppts = useMemo(() => {
    return appointments.filter(apt => !isPastDate(apt.date) && (apt.status === 'Declined' || apt.status === 'Rejected' || apt.status === 'Cancelled'));
  }, [appointments, isPastDate]);

  const pastAppts = useMemo(() => {
    return appointments.filter(apt => isPastDate(apt.date) || apt.status === 'Completed');
  }, [appointments, isPastDate]);

  const displayAppts = useMemo(() => {
    if (activeApptTab === 'pending') return pendingAppts;
    if (activeApptTab === 'approved') return approvedAppts;
    if (activeApptTab === 'decline') return declinedAppts;
    if (activeApptTab === 'past') return pastAppts;
    return [];
  }, [activeApptTab, pendingAppts, approvedAppts, declinedAppts, pastAppts]);

  // Reschedule Submission confirm callback
  const handleRescheduleSubmitConfirm = useCallback((e) => {
    e.preventDefault();
    if (!appointmentToReschedule) return;

    const stored = localStorage.getItem('customer_appointments');
    if (stored) {
      try {
        const list = JSON.parse(stored);
        const updated = list.map(item => {
          if (item.id === appointmentToReschedule.id) {
            return {
              ...item,
              date: `${rescheduleMonth} ${rescheduleDay}, 2026`,
              timeSlot: rescheduleTimeSlot,
              status: 'Awaiting Approval', // Reset back to Awaiting Approval
              rescheduled: true // Limit to only 1 reschedule
            };
          }
          return item;
        });
        localStorage.setItem('customer_appointments', JSON.stringify(updated));
        loadAppointments();
        window.dispatchEvent(new Event('appointmentsUpdated'));
      } catch (err) {
        console.error("Failed to reschedule: ", err);
      }
    }
    setShowRescheduleModal(false);
    setAppointmentToReschedule(null);
  }, [appointmentToReschedule, rescheduleMonth, rescheduleDay, rescheduleTimeSlot, loadAppointments]);

  // Decline/Cancel submission from modal
  const handleDeclineSubmit = useCallback((e) => {
    e.preventDefault();
    if (!appointmentToDecline) return;

    const stored = localStorage.getItem('customer_appointments');
    if (stored) {
      try {
        const list = JSON.parse(stored);
        const updated = list.map(item => {
          if (item.id === appointmentToDecline.id) {
            return { 
              ...item, 
              status: 'Cancelled',
              declineReason: declineReasonText.trim() || 'No reason provided'
            };
          }
          return item;
        });
        localStorage.setItem('customer_appointments', JSON.stringify(updated));
        loadAppointments();
        window.dispatchEvent(new Event('storage'));
        window.dispatchEvent(new Event('appointmentsUpdated'));
      } catch (err) {
        console.error("Failed to cancel appointment: ", err);
      }
    }
    setShowDeclineModal(false);
    setAppointmentToDecline(null);
    setDeclineReasonText('');
  }, [appointmentToDecline, declineReasonText, loadAppointments]);

  return (
    <div className="min-h-screen bg-[#FCFBFA] font-sans antialiased text-slate-800 flex flex-col justify-between">
      <div>
        <Header />

        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8">

          {/* Left Sidebar Navigation (Personal Info, Appointments, etc.) */}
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
                className="w-full py-3 px-4 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-all"
              >
                <PawPrint className="w-4 h-4" />
                <span>My Pets & Health Status</span>
              </Link>
              <Link
                to="/customer/appointments"
                className="w-full py-3 px-4 rounded-2xl text-xs font-black text-[#063B3F] bg-[#063B3F]/5 flex items-center gap-3 transition-all"
              >
                <Calendar className="w-4 h-4 text-[#063B3F]" />
                <span>Appointments</span>
              </Link>
              <Link
                to="/customer/feedback"
                className="w-full py-3 px-4 rounded-2xl text-xs font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-3 transition-all"
              >
                <MessageSquare className="w-4 h-4 text-slate-400" />
                <span>Give Feedback</span>
              </Link>
            </nav>
          </aside>

          {/* Right Main Content */}
          <main className="lg:col-span-9 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-black text-[#063B3F] tracking-tight">Your Appointments</h1>
                <p className="text-xs text-slate-400 font-semibold tracking-wide mt-0.5">Manage and track your pet wellness appointments</p>
              </div>

              <button
                type="button"
                onClick={() => setShowBookingModal(true)}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#063B3F] hover:bg-[#084c52] text-white text-xs font-black uppercase tracking-wider rounded-2xl shadow-md shadow-[#063B3F]/10 cursor-pointer transition-all shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>ADD NEW APPOINTMENT</span>
              </button>
            </div>

            {/* Sub-tab selection switcher bar */}
            <div className="flex border-b border-slate-100 gap-2 sm:gap-6 overflow-x-auto pb-1 mt-2">
              <button
                type="button"
                onClick={() => setActiveApptTab('pending')}
                className={`pb-3 px-1 text-xs font-black uppercase tracking-wider transition-all border-b-2 cursor-pointer whitespace-nowrap ${
                  activeApptTab === 'pending'
                    ? 'border-[#063B3F] text-[#063B3F]'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                Pending ({pendingAppts.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveApptTab('approved')}
                className={`pb-3 px-1 text-xs font-black uppercase tracking-wider transition-all border-b-2 cursor-pointer whitespace-nowrap ${
                  activeApptTab === 'approved'
                    ? 'border-[#063B3F] text-[#063B3F]'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                Approved ({approvedAppts.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveApptTab('decline')}
                className={`pb-3 px-1 text-xs font-black uppercase tracking-wider transition-all border-b-2 cursor-pointer whitespace-nowrap ${
                  activeApptTab === 'decline'
                    ? 'border-[#063B3F] text-[#063B3F]'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                Declined / Cancelled ({declinedAppts.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveApptTab('past')}
                className={`pb-3 px-1 text-xs font-black uppercase tracking-wider transition-all border-b-2 cursor-pointer whitespace-nowrap ${
                  activeApptTab === 'past'
                    ? 'border-[#063B3F] text-[#063B3F]'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                Past ({pastAppts.length})
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {displayAppts.length === 0 ? (
                <Card className="bg-white border border-slate-100 p-12 text-center text-slate-400 font-medium text-xs italic rounded-[2rem] shadow-sm">
                  No appointments found in this tab.
                </Card>
              ) : (
                displayAppts.map((apt, idx) => {
                  const isApproved = apt.status?.toLowerCase() === 'approved';
                  const isCancelled = apt.status?.toLowerCase() === 'cancelled';
                  const isDeclined = apt.status?.toLowerCase()?.includes('declined') || apt.status?.toLowerCase()?.includes('rejected');

                return (
                  <div
                    key={apt.id || idx}
                    className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-sm flex flex-col md:flex-row justify-between gap-6 relative"
                  >
                    {/* Absolutely positioned Close Button at top-right corner of entire card */}
                    <button
                      type="button"
                      onClick={() => {
                        setPetToRemove(apt.petName);
                        setShowRemoveConfirmModal(true);
                      }}
                      className="absolute top-6 right-6 p-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-xl transition-all cursor-pointer flex items-center justify-center border-none z-10"
                      title="Remove pet and appointments"
                    >
                      <XCircle className="w-5 h-5 stroke-[2]" />
                    </button>

                    {/* Left Side: Summary details */}
                    <div className="space-y-4 flex-grow">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 flex-wrap">
                          {isApproved ? (
                            <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full flex items-center gap-1.5 border border-emerald-100">
                              <Check className="w-3 h-3" />
                              Approved
                            </span>
                          ) : isCancelled ? (
                            <span className="text-[10px] font-black uppercase tracking-wider bg-orange-50 text-orange-600 px-3 py-1 rounded-full flex items-center gap-1.5 border border-orange-100">
                              <XCircle className="w-3 h-3 animate-pulse" />
                              Cancelled
                            </span>
                          ) : isDeclined ? (
                            <span className="text-[10px] font-black uppercase tracking-wider bg-rose-50 text-rose-600 px-3 py-1 rounded-full flex items-center gap-1.5 border border-rose-100">
                              <XCircle className="w-3 h-3" />
                              Declined by Clinic
                            </span>
                          ) : (
                            <span className="text-[10px] font-black uppercase tracking-wider bg-[#FFF7ED] text-[#E06F47] px-3 py-1 rounded-full flex items-center gap-1.5 border border-orange-100">
                              <Clock className="w-3 h-3 animate-pulse" />
                              Pending Approval
                            </span>
                          )}
                          {apt.id && (
                            <span className="text-[9px] font-black uppercase tracking-wider bg-slate-100 text-slate-700 px-3 py-1 rounded-full border border-slate-200 font-mono">
                              REF: {apt.id}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h2 className="text-lg font-black text-[#063B3F] tracking-tight">
                          {apt.service} for <span className="text-[#E06F47]">{apt.petName}</span>
                        </h2>
                        <p className="text-xs text-slate-500 font-semibold leading-relaxed max-w-xl">
                          "{apt.reason}"
                        </p>
                        {(isDeclined || isCancelled) && apt.declineReason && (
                          <p className={`text-[10px] font-bold border rounded-xl px-3 py-2 mt-2 w-fit ${
                            isCancelled 
                              ? 'text-orange-600 bg-orange-50/50 border-orange-100' 
                              : 'text-rose-600 bg-rose-50/50 border-rose-100'
                          }`}>
                            Reason for Cancellation: <span className="font-semibold text-slate-700">"{apt.declineReason}"</span>
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                        <div className="flex items-center gap-2.5 text-slate-600 font-bold">
                          <Calendar className="w-4 h-4 text-[#E06F47]" />
                          <span>{formatDateOnly(apt.date)}</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-slate-600 font-bold">
                          <Clock className="w-4 h-4 text-[#E06F47]" />
                          <span>{apt.timeSlot}</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-slate-600 font-bold">
                          <User className="w-4 h-4 text-[#E06F47]" />
                          <span>{apt.practitioner}</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-slate-600 font-bold">
                          <MapPin className="w-4 h-4 text-[#E06F47]" />
                          <span>{apt.clinic}</span>
                        </div>
                      </div>

                      {/* Reschedule Button */}
                      <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-3">
                        <button
                          type="button"
                          disabled={isApproved || isDeclined || isCancelled || apt.rescheduled === true}
                          onClick={() => {
                            setAppointmentToReschedule(apt);
                            setRescheduleMonth(apt.date.includes('July') ? 'July' : 'August');
                            const dayMatch = apt.date.match(/\d+/);
                            if (dayMatch) setRescheduleDay(parseInt(dayMatch[0]));
                            setRescheduleTimeSlot(apt.timeSlot);
                            setShowRescheduleModal(true);
                          }}
                          className={`px-5 py-2.5 border text-xs font-black uppercase tracking-wider rounded-xl transition-all ${
                            (isApproved || isDeclined || isCancelled || apt.rescheduled === true)
                              ? 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed'
                              : 'bg-[#063B3F] hover:bg-[#063B3F]/90 text-white shadow-md shadow-[#063B3F]/10 border-transparent cursor-pointer'
                          }`}
                        >
                          {apt.rescheduled === true ? "Rescheduled" : "Reschedule Appointment"}
                        </button>
                        {!isApproved && !isDeclined && !isCancelled && (
                          <button
                            type="button"
                            onClick={() => {
                              setAppointmentToDecline(apt);
                              setDeclineReasonText('');
                              setShowDeclineModal(true);
                            }}
                            className="px-5 py-2.5 bg-rose-50 hover:bg-rose-100/80 text-rose-600 border border-rose-100 hover:border-rose-200 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-xs"
                          >
                            Decline Appointment
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Right Side: Timeline steps status */}
                    <div className="w-full md:w-80 border-t md:border-t-0 md:border-l border-slate-100 pt-6 md:pt-0 md:pl-6 shrink-0 flex flex-col justify-center">
                      <h3 className="text-xs font-black text-[#063B3F] uppercase tracking-wider mb-4">Request Timeline</h3>

                      <div className="space-y-4 relative pl-5 border-l border-slate-100 ml-1.5">
                        {/* Step 1: Submitted */}
                        <div className="relative">
                          <div className="absolute -left-[24px] top-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 flex items-center justify-center text-white">
                            <Check className="w-2 h-2 stroke-[3]" />
                          </div>
                          <p className="text-xs font-black text-[#063B3F]">Submitted</p>
                        </div>

                        {/* Step 2: Awaiting clinic's approval */}
                        <div className="relative">
                          {isApproved ? (
                            <div className="absolute -left-[24px] top-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 flex items-center justify-center text-white">
                              <Check className="w-2 h-2 stroke-[3]" />
                            </div>
                          ) : isCancelled ? (
                            <div className="absolute -left-[24px] top-0.5 w-3.5 h-3.5 rounded-full bg-orange-500 flex items-center justify-center text-white text-[9px] font-black">
                              ✕
                            </div>
                          ) : isDeclined ? (
                            <div className="absolute -left-[24px] top-0.5 w-3.5 h-3.5 rounded-full bg-rose-500 flex items-center justify-center text-white text-[9px] font-black">
                              ✕
                            </div>
                          ) : (
                            <div className="absolute -left-[24px] top-0.5 w-3.5 h-3.5 rounded-full bg-amber-500 flex items-center justify-center text-white text-[8px] font-black">
                              !
                            </div>
                          )}
                          <p className={`text-xs font-black ${
                            isCancelled 
                              ? 'text-orange-600' 
                              : isDeclined 
                                ? 'text-rose-600' 
                                : 'text-[#063B3F]'
                          }`}>
                            {isCancelled ? "Cancelled" : isDeclined ? "Declined by Clinic" : "Awaiting clinic's approval"}
                          </p>
                        </div>

                        {/* Step 3: Approved */}
                        <div className={`relative ${isApproved ? '' : 'opacity-60'}`}>
                          {isApproved ? (
                            <div className="absolute -left-[24px] top-0.5 w-3.5 h-3.5 rounded-full bg-emerald-500 flex items-center justify-center text-white">
                              <Check className="w-2 h-2 stroke-[3]" />
                            </div>
                          ) : (isDeclined || isCancelled) ? (
                            <div className={`absolute -left-[24px] top-0.5 w-3.5 h-3.5 rounded-full border flex items-center justify-center text-[8px] font-black ${
                              isCancelled 
                                ? 'bg-orange-100 border-orange-300 text-orange-500' 
                                : 'bg-rose-100 border-rose-300 text-rose-500'
                            }`}>
                              ✕
                            </div>
                          ) : (
                            <div className="absolute -left-[24px] top-0.5 w-3.5 h-3.5 rounded-full border border-slate-300 bg-white" />
                          )}
                          <p className={`text-xs font-black ${
                            isApproved 
                              ? 'text-[#063B3F]' 
                              : (isDeclined || isCancelled) 
                                ? isCancelled 
                                  ? 'text-orange-400 line-through' 
                                  : 'text-rose-400 line-through' 
                                : 'text-slate-400'
                          }`}>
                            {(isDeclined || isCancelled) ? "Not Approved" : "Approved"}
                          </p>
                        </div>
                      </div>
                    </div>

                  </div>
                );
              }))}
            </div>
          </main>

        </div>
      </div>
      <Footer />

      {/* REMOVE PET CONFIRMATION MODAL */}
      {showRemoveConfirmModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
          <Card className="w-full max-w-sm bg-white border border-slate-100/60 rounded-[2rem] shadow-2xl p-6 text-center space-y-6">
            <div className="w-12 h-12 rounded-full bg-red-50 text-red-500 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-black text-[#063B3F] tracking-tight">Remove Pet</h3>
              <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                Are you sure you want to remove <span className="font-black text-[#063B3F]">{petToRemove}</span>? This will hide them and delete all their active appointments.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => {
                  setShowRemoveConfirmModal(false);
                  setPetToRemove(null);
                }}
                className="w-full py-3"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="accent"
                size="sm"
                onClick={handleConfirmRemovePet}
                className="w-full py-3 bg-red-500 hover:bg-red-600 text-white border-none shadow-none"
              >
                Remove
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* REUSABLE BOOKING MODAL */}
      <BookingModal 
        isOpen={showBookingModal}
        onClose={() => setShowBookingModal(false)}
        onBookingComplete={loadAppointments}
      />

      {/* RESCHEDULE MODAL */}
      {showRescheduleModal && appointmentToReschedule && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <Card className="w-full max-w-md bg-white border border-slate-100/60 rounded-[2.5rem] shadow-2xl p-8 relative flex flex-col justify-between max-h-[90vh] overflow-hidden">
            
            {/* Close Button */}
            <button
              type="button"
              onClick={() => {
                setShowRescheduleModal(false);
                setAppointmentToReschedule(null);
              }}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-50 transition-colors cursor-pointer z-10"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Scrollable Form Content (Keeping scrollbar inside Card away from rounded borders) */}
            <div className="overflow-y-auto pr-1.5 max-h-[75vh] space-y-6 custom-scrollbar text-left mt-2">
              <form onSubmit={handleRescheduleSubmitConfirm} className="space-y-6">
              
              {/* Header Title */}
              <div className="space-y-1.5 text-left pr-8">
                <h3 className="text-xl font-black text-[#063B3F] tracking-tight">Reschedule Appointment</h3>
                <p className="text-xs text-slate-400 font-semibold leading-relaxed">
                  Rescheduling {appointmentToReschedule.service} for <span className="font-bold text-[#E06F47]">{appointmentToReschedule.petName}</span>.
                </p>
              </div>

              {/* Month Switcher Banner */}
              <div className="flex justify-between items-center bg-slate-50 border border-slate-100 rounded-2xl px-4 py-2.5">
                <button
                  type="button"
                  onClick={() => setRescheduleMonth('July')}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                    rescheduleMonth === 'July'
                      ? 'bg-[#063B3F] text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100/60'
                  }`}
                >
                  July 2026
                </button>
                <button
                  type="button"
                  onClick={() => setRescheduleMonth('August')}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                    rescheduleMonth === 'August'
                      ? 'bg-[#063B3F] text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100/60'
                  }`}
                >
                  August 2026
                </button>
              </div>

              {/* Monthly Grid Calendar */}
              <div className="border border-slate-100 rounded-2xl p-4 bg-[#FCFBFA] space-y-4">
                <div className="grid grid-cols-7 gap-1 text-center">
                  {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
                    <span key={day} className="text-[10px] font-black text-slate-400 uppercase py-1">{day}</span>
                  ))}
                  {rescheduleCalendarDays.map((d, index) => {
                    if (d.dayNumber === null) {
                      return <div key={`empty-${index}`} />;
                    }

                    const isSelected = rescheduleDay === d.dayNumber;
                    const isDisabled = d.isPast;

                    return (
                      <button
                        key={`day-${d.dayNumber}`}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => setRescheduleDay(d.dayNumber)}
                        className={`w-9 h-9 mx-auto rounded-full flex items-center justify-center text-xs font-black transition-all ${
                          isSelected
                            ? 'bg-[#E06F47] text-white shadow-md shadow-[#E06F47]/20 scale-105'
                            : isDisabled
                            ? 'text-slate-200 cursor-not-allowed'
                            : 'text-[#063B3F] hover:bg-[#063B3F]/5 cursor-pointer'
                        }`}
                      >
                        {d.dayNumber}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Slots Selector Dropdown */}
              <div className="space-y-2 text-left">
                <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                  Available Time Slots
                </label>
                <select
                  value={rescheduleTimeSlot}
                  onChange={(e) => setRescheduleTimeSlot(e.target.value)}
                  className="w-full bg-white border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl p-3.5 text-xs font-semibold focus:outline-none transition-all cursor-pointer"
                >
                  {[
                    '12:00 AM - 02:00 AM',
                    '02:00 AM - 04:00 AM',
                    '04:00 AM - 06:00 AM',
                    '06:00 AM - 08:00 AM',
                    '08:00 AM - 10:00 AM',
                    '10:00 AM - 12:00 PM',
                    '12:00 PM - 02:00 PM',
                    '02:00 PM - 04:00 PM',
                    '04:00 PM - 06:00 PM',
                    '06:00 PM - 08:00 PM',
                    '08:00 PM - 10:00 PM',
                    '10:00 PM - 12:00 AM'
                  ].map((slot) => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>

              {/* Warning notice info message */}
              <div className="flex gap-2.5 p-3.5 bg-amber-50 border border-amber-100 rounded-2xl text-left text-amber-700 animate-pulse">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="text-[10px] font-bold uppercase tracking-wider leading-normal">
                  You can reschedule appointment once, you can't edit it again once you reschedule your appointment.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setShowRescheduleModal(false);
                    setAppointmentToReschedule(null);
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
                  Confirm Reschedule
                </Button>
              </div>

            </form>
            </div>
          </Card>
        </div>
      )}

      {/* DECLINE REASON MODAL */}
      {showDeclineModal && appointmentToDecline && (
        <div className="fixed inset-0 bg-[#063B3F]/40 backdrop-blur-xs flex items-center justify-center p-4 z-[9999]">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl p-6 md:p-8 space-y-6 text-left relative animate-scale-up overflow-hidden">
            
            {/* Modal header */}
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div>
                <h4 className="text-sm font-black text-rose-600 uppercase tracking-wider">Decline Appointment</h4>
                <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">State your reason for declining this request</p>
              </div>
              <button 
                onClick={() => {
                  setShowDeclineModal(false);
                  setAppointmentToDecline(null);
                }}
                className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center border-0 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleDeclineSubmit} className="space-y-5">
              
              {/* Summary of Appointment */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 text-xs">
                <div className="font-black text-[#063B3F] uppercase tracking-wider">Appointment Summary:</div>
                <div className="text-slate-600 font-semibold leading-relaxed">
                  Service: <span className="font-bold text-slate-800">{appointmentToDecline.service}</span> for <span className="font-bold text-slate-800">{appointmentToDecline.petName}</span>
                </div>
                <div className="text-slate-600 font-semibold leading-relaxed">
                  Date/Time: <span className="font-bold text-slate-800">{formatDateOnly(appointmentToDecline.date)}</span> at <span className="font-bold text-slate-800">{appointmentToDecline.timeSlot}</span>
                </div>
                <div className="text-slate-500 italic mt-1 pl-2 border-l-2 border-slate-300">
                  Original Reason: "{appointmentToDecline.reason}"
                </div>
              </div>

              {/* Input for Decline Reason */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">
                  Why are you declining this appointment? <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={declineReasonText}
                  onChange={(e) => setDeclineReasonText(e.target.value)}
                  placeholder="e.g. Schedule conflict, change of mind, double booking, etc."
                  className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all shadow-inner resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setShowDeclineModal(false);
                    setAppointmentToDecline(null);
                  }}
                  className="w-full py-3 cursor-pointer"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  className="w-full py-3 bg-rose-600 hover:bg-rose-700 text-white cursor-pointer shadow-md shadow-rose-600/10 border-none"
                >
                  Confirm Decline
                </Button>
              </div>

            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerAppointment;
