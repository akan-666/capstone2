import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  X,
  Plus,
  User,
  MapPin,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  Mail,
  AlertCircle,
  Check,
  PawPrint
} from 'lucide-react';
import useAuthStore from '../store/useAuthStore';

const BookingModal = ({ isOpen, onClose, onBookingComplete, preselectedPetName }) => {
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);

  // States para sa multi-step booking modal
  const [bookingStep, setBookingStep] = useState(1);
  const [selectedPet, setSelectedPet] = useState(null);
  const [newPetName, setNewPetName] = useState('');
  const [newPetType, setNewPetType] = useState('Dog');
  const [newPetGender, setNewPetGender] = useState('Not specified');
  const [bookingReason, setBookingReason] = useState('');
  const [bookingService, setBookingService] = useState('Consultation');
  const [preferredPractitioner, setPreferredPractitioner] = useState('Anyone available');
  const [currentMonthIndex, setCurrentMonthIndex] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [selectedCalendarDay, setSelectedCalendarDay] = useState(new Date().getDate());

  const monthNames = useMemo(() => [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ], []);

  const currentMonth = monthNames[currentMonthIndex];
  const [bookingTimeSlot, setBookingTimeSlot] = useState('12:00 PM - 02:00 PM');
  const [showTimeDropdown, setShowTimeDropdown] = useState(false);
  const [contactPhone, setContactPhone] = useState('+63 9167418022');
  const [updateProfileWithPhone, setUpdateProfileWithPhone] = useState(true);
  const [modalErrors, setModalErrors] = useState({});

  // Removed pets state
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

  // Dynamic list of unique pet names that the customer has registered/appointed
  const existingCustomerPets = useMemo(() => {
    const stored = localStorage.getItem('customer_appointments');
    let pets = ['Akaka'];
    if (stored) {
      try {
        const list = JSON.parse(stored);
        const names = list.map(a => a.petName).filter(Boolean);
        if (names.length > 0) {
          pets = Array.from(new Set(names));
        }
      } catch (e) {
        // ignore
      }
    }
    return pets.filter(name => !removedPets.includes(name));
  }, [isOpen, removedPets]);

  useEffect(() => {
    if (isOpen) {
      const emailCheck = user?.email || localStorage.getItem('bookingEmail');
      if (preselectedPetName) {
        setSelectedPet(preselectedPetName);
        setBookingStep(3);
      } else {
        if (emailCheck === 'kylezkiex09@gmail.com') {
          setBookingStep(1);
          setSelectedPet(null);
        } else {
          setBookingStep(2);
          setSelectedPet('New pet');
        }
      }
      setNewPetName('');
      setBookingReason('');
      setModalErrors({});
      
      // Pre-populate contactPhone with user's profile phone if it is set
      if (user?.phone && user.phone !== 'N/A' && user.phone.trim() !== '') {
        setContactPhone(user.phone);
      } else {
        setContactPhone('');
      }
    }
  }, [isOpen, user, preselectedPetName]);

  const handleSelectPetContinue = useCallback(() => {
    if (!selectedPet) {
      alert('Please select a pet option to continue.');
      return;
    }
    if (selectedPet && selectedPet !== 'New pet') {
      setBookingStep(3);
    } else {
      setBookingStep(2);
    }
  }, [selectedPet]);

  const handleNewPetSubmit = useCallback((e) => {
    e.preventDefault();
    if (!newPetName || newPetName.trim() === '') {
      setModalErrors({ petName: 'Pet name is required.' });
      return;
    }

    const userEmail = user?.email || localStorage.getItem('bookingEmail') || '';
    const storedPets = localStorage.getItem('customer_pets');
    if (storedPets) {
      try {
        const list = JSON.parse(storedPets);
        const exists = list.some(p => 
          p.ownerEmail?.toLowerCase() === userEmail.toLowerCase() &&
          p.name?.toLowerCase() === newPetName.trim().toLowerCase() &&
          (p.type || 'Dog').toLowerCase() === newPetType.toLowerCase()
        );
        if (exists) {
          setModalErrors({ petName: 'This pet is already registered.' });
          return;
        }
      } catch (err) {}
    }

    setModalErrors({});
    setBookingStep(3);
  }, [newPetName, newPetType, user]);

  const handleReasonSubmit = useCallback((e) => {
    e.preventDefault();
    if (!bookingReason || bookingReason.trim() === '') {
      setModalErrors({ reason: 'Please describe the reason for your appointment.' });
      return;
    }
    setModalErrors({});
    setBookingStep(4);
  }, [bookingReason]);

  const handleServiceSubmit = useCallback((e) => {
    e.preventDefault();
    setBookingStep(5);
  }, []);

  const handlePractitionerSubmit = useCallback((e) => {
    e.preventDefault();
    setBookingStep(6);
  }, []);

  const handleScheduleSubmit = useCallback((e) => {
    e.preventDefault();
    if (user?.phone && user.phone !== 'N/A' && user.phone.trim() !== '') {
      setContactPhone(user.phone);
      setBookingStep(8); // Skip contact step (step 7) and go straight to confirm (step 8)
    } else {
      setBookingStep(7);
    }
  }, [user]);

  const handleContactDetailsSubmit = useCallback((e) => {
    e.preventDefault();
    if (!contactPhone || contactPhone.trim() === '') {
      setModalErrors({ phone: 'Phone number is required.' });
      return;
    }
    setModalErrors({});
    setBookingStep(8);
  }, [contactPhone]);

  const handleFinalBookingConfirm = useCallback((e) => {
    e.preventDefault();

    const newApt = {
      id: 'APT-2026-' + Math.floor(10000 + Math.random() * 90000),
      petName: selectedPet === 'New pet' ? newPetName : selectedPet,
      petType: selectedPet === 'New pet' ? newPetType : undefined,
      petGender: selectedPet === 'New pet' ? newPetGender : undefined,
      reason: bookingReason,
      service: bookingService,
      practitioner: preferredPractitioner,
      date: `${currentMonth} ${selectedCalendarDay}, ${currentYear}`,
      timeSlot: bookingTimeSlot,
      status: 'Awaiting Approval',
      clinic: 'Pawmera Animal Clinic',
      address: 'Blk. 2B Lot 55, Landmass Park Subdivision, Tanza, 4108 Cavite',
      email: user?.email || localStorage.getItem('bookingEmail') || 'customer@email.com',
      phone: contactPhone
    };

    const stored = localStorage.getItem('customer_appointments');
    let list = [];
    if (stored) {
      try {
        list = JSON.parse(stored);
      } catch (err) {
        list = [];
      }
    }
    list.push(newApt);
    localStorage.setItem('customer_appointments', JSON.stringify(list));

    // Update user profile with phone number if selected
    if (updateProfileWithPhone && contactPhone && user?.email) {
      updateUser({ phone: contactPhone });

      // Update in registered_users in localStorage
      const usersStored = localStorage.getItem('registered_users');
      if (usersStored) {
        try {
          let usersList = JSON.parse(usersStored);
          usersList = usersList.map(u => {
            if (u.email.toLowerCase() === user.email.toLowerCase()) {
              return { ...u, phone: contactPhone };
            }
            return u;
          });
          localStorage.setItem('registered_users', JSON.stringify(usersList));
        } catch (err) {
          console.error("Failed to update user profile phone number: ", err);
        }
      }
      window.dispatchEvent(new Event('storage'));
    }

    // Dispatch system-wide change
    window.dispatchEvent(new Event('appointmentsUpdated'));

    setBookingStep(9);
  }, [
    selectedPet,
    newPetName,
    newPetType,
    newPetGender,
    bookingReason,
    bookingService,
    preferredPractitioner,
    currentMonth,
    selectedCalendarDay,
    bookingTimeSlot,
    user,
    contactPhone,
    updateProfileWithPhone,
    updateUser
  ]);

  const hourlySlots = useMemo(() => [
    '12:00 AM - 02:00 AM', '02:00 AM - 04:00 AM', '04:00 AM - 06:00 AM', '06:00 AM - 08:00 AM',
    '08:00 AM - 10:00 AM', '10:00 AM - 12:00 PM', '12:00 PM - 02:00 PM', '02:00 PM - 04:00 PM',
    '04:00 PM - 06:00 PM', '06:00 PM - 08:00 PM', '08:00 PM - 10:00 PM', '10:00 PM - 12:00 AM'
  ], []);

  const calendarDays = useMemo(() => {
    const days = [];
    const firstDayIndex = new Date(currentYear, currentMonthIndex, 1).getDay();
    const totalDays = new Date(currentYear, currentMonthIndex + 1, 0).getDate();

    for (let i = 0; i < firstDayIndex; i++) {
      days.push({ dayNumber: null, isPast: true });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 1; i <= totalDays; i++) {
      const cellDate = new Date(currentYear, currentMonthIndex, i);
      cellDate.setHours(0, 0, 0, 0);
      const isPast = cellDate < today;
      days.push({ dayNumber: i, isPast });
    }
    return days;
  }, [currentMonthIndex, currentYear]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden flex flex-col relative font-sans h-[560px] max-h-[90vh]">

        {/* Modal Header */}
        <div className="border-b border-slate-100 p-5 flex justify-between items-center relative shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              if (bookingStep === 9 && onBookingComplete) {
                onBookingComplete();
              }
            }}
            className="text-slate-400 hover:text-slate-600 transition-colors p-1 cursor-pointer"
            aria-label="Close booking modal"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
          <h3 className="text-sm font-black text-[#063B3F] tracking-widest uppercase mx-auto">
            Book appointment
          </h3>
        </div>

        {/* Progress bar */}
        <div className="w-full px-6 py-2.5 bg-slate-50/50 border-b border-slate-100 shrink-0">
          <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden relative">
            <div
              className="absolute left-0 top-0 h-full bg-[#E06F47] transition-all duration-300 rounded-full"
              style={{ width: `${(bookingStep / 9) * 100}%` }}
            />
          </div>
        </div>

        {/* Scrollable content */}
        <div className="flex-grow overflow-y-auto p-6 md:p-8 space-y-6">

          {/* Step 1: Select Pet */}
          {bookingStep === 1 && (
            <div className="space-y-6">
              <h4 className="text-base font-black text-[#063B3F] text-center tracking-tight leading-snug">
                For which pet are you booking this appointment?
              </h4>

              <div className="space-y-4 w-full">
                {existingCustomerPets.map((petName) => (
                  <button
                    key={petName}
                    type="button"
                    onClick={() => setSelectedPet(petName)}
                    className={`w-full py-4 px-5 border-2 rounded-2xl text-left font-black text-xs uppercase tracking-wider transition-all flex items-center justify-between cursor-pointer ${selectedPet === petName
                        ? 'border-[#063B3F] bg-[#063B3F]/5 text-[#063B3F]'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-white'
                      }`}
                  >
                    <span>{petName}</span>
                    <span className="text-[9px] bg-[#E06F47] text-white px-2 py-0.5 rounded-md font-black uppercase tracking-wider">Existing Pet</span>
                  </button>
                ))}

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-slate-100"></div>
                  <span className="flex-shrink mx-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">or</span>
                  <div className="flex-grow border-t border-slate-100"></div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedPet('New pet')}
                  className={`w-full py-4 px-5 border-2 rounded-2xl text-left font-black text-xs uppercase tracking-wider transition-all flex items-center justify-between cursor-pointer ${selectedPet === 'New pet'
                      ? 'border-[#063B3F] bg-[#063B3F]/5 text-[#063B3F]'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-white'
                    }`}
                >
                  <span>New pet</span>
                  <Plus className="w-4 h-4 text-slate-400" />
                </button>
              </div>
            </div>
          )}

          {/* Step 2: New Pet Details */}
          {bookingStep === 2 && (
            <div className="space-y-5 text-left">
              <div className="space-y-1">
                <h4 className="text-base font-black text-[#063B3F] tracking-tight">New pet details</h4>
                <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Please complete the fields below.</p>
              </div>

              <div className="space-y-4 w-full">
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">Name</label>
                  <input
                    type="text"
                    value={newPetName}
                    onChange={(e) => {
                      setNewPetName(e.target.value);
                      if (modalErrors.petName) setModalErrors({});
                    }}
                    placeholder="Pet Name"
                    className={`w-full bg-white border ${modalErrors.petName ? 'border-red-500' : 'border-slate-200'} text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F] transition-all`}
                  />
                  {modalErrors.petName && (
                    <p className="text-[10px] text-red-500 font-semibold px-1">{modalErrors.petName}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">Type of animal</label>
                  <select
                    value={newPetType}
                    onChange={(e) => setNewPetType(e.target.value)}
                    className="w-full bg-white border border-slate-200 text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F] transition-all cursor-pointer"
                  >
                    <option value="Dog">Dog</option>
                    <option value="Cat">Cat</option>
                    <option value="Rabbit">Rabbit</option>
                    <option value="Bird">Bird</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                {/* Gender selector removed */}
              </div>
            </div>
          )}

          {/* Step 3: Reason */}
          {bookingStep === 3 && (
            <div className="space-y-5 text-left">
              <div className="space-y-1">
                <h4 className="text-base font-black text-[#063B3F] tracking-tight leading-tight">
                  Briefly describe the reason for your appointment.
                </h4>
                <p className="text-xs text-slate-400 font-semibold leading-relaxed">
                  This ensures the shop is well-prepared with the necessary resources and staff.
                </p>
              </div>

              <div className="space-y-2 w-full">
                <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">Reason for appointment</label>
                <textarea
                  rows={3}
                  value={bookingReason}
                  onChange={(e) => {
                    setBookingReason(e.target.value);
                    if (modalErrors.reason) setModalErrors({});
                  }}
                  placeholder="Describe symptoms, vaccine requirements, or checkup reason here..."
                  className={`w-full bg-white border ${modalErrors.reason ? 'border-red-500' : 'border-slate-200'} text-slate-800 rounded-xl p-4 text-xs font-semibold focus:outline-none focus:border-[#063B3F] transition-all resize-none`}
                />
                <p className="text-[10px] text-slate-400 font-semibold italic">Example: Annual check-up, feeling sick</p>
                {modalErrors.reason && (
                  <p className="text-[10px] text-red-500 font-semibold px-1">{modalErrors.reason}</p>
                )}
              </div>
            </div>
          )}

          {/* Step 4: Service */}
          {bookingStep === 4 && (
            <div className="space-y-5 text-left">
              <div className="space-y-1">
                <h4 className="text-base font-black text-[#063B3F] tracking-tight">Choose the service you would like to book.</h4>
              </div>
              <div className="space-y-3 w-full pr-1">
                {[
                  { name: 'Consultation', label: 'Consultation' },
                  { name: 'Grooming', label: 'Grooming' },
                  { name: 'Surgery', label: 'Surgery' },
                  { name: 'Vaccine', label: 'Vaccine' },
                  { name: 'Wellness', label: 'Wellness' }
                ].map((s) => (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => setBookingService(s.name)}
                    className={`w-full py-3.5 px-5 border-2 rounded-2xl text-center font-black text-xs uppercase tracking-wider transition-all cursor-pointer ${
                      bookingService.toLowerCase() === s.name.toLowerCase()
                        ? 'border-[#063B3F] bg-[#063B3F]/5 text-[#063B3F]'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 5: Practitioner */}
          {bookingStep === 5 && (
            <div className="space-y-5 text-left">
              <div className="space-y-1">
                <h4 className="text-base font-black text-[#063B3F] tracking-tight">Choose your preferred practitioner.</h4>
              </div>
              <div className="space-y-4 w-full">
                <button
                  type="button"
                  onClick={() => setPreferredPractitioner('Anyone available')}
                  className={`w-full py-4 px-5 border-2 rounded-2xl text-center font-black text-xs uppercase tracking-wider transition-all cursor-pointer ${preferredPractitioner === 'Anyone available'
                      ? 'border-[#063B3F] bg-[#063B3F]/5 text-[#063B3F]'
                      : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-white'
                    }`}
                >
                  Anyone available
                </button>
                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-slate-100"></div>
                  <span className="flex-shrink mx-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">or</span>
                  <div className="flex-grow border-t border-slate-100"></div>
                </div>
                {[
                  { name: 'Doc. Isabel Gawan', specialty: 'Veterinarian Specialist' },
                  { name: 'Doc. Hansel Cruz', specialty: 'Veterinarian Specialist' },
                  { name: 'Doc. Levi Santos', specialty: 'Veterinarian Specialist' }
                ].map((doc) => (
                  <button
                    key={doc.name}
                    type="button"
                    onClick={() => setPreferredPractitioner(doc.name)}
                    className={`w-full py-3.5 px-5 border-2 rounded-2xl text-left transition-all flex items-center gap-4 cursor-pointer ${preferredPractitioner === doc.name
                        ? 'border-[#063B3F] bg-[#063B3F]/5 text-[#063B3F]'
                        : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-white'
                      }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-[#063B3F]/10 flex items-center justify-center text-[#063B3F]">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-xs font-black uppercase tracking-wider block">{doc.name}</span>
                      <span className="text-[10px] font-semibold text-slate-400">{doc.specialty}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 6: Schedule */}
          {bookingStep === 6 && (
            <div className="space-y-5 text-left">
              <div className="space-y-1">
                <h4 className="text-base font-black text-[#063B3F] tracking-tight">Choose your preferred schedule.</h4>
              </div>

              <div className="border border-slate-100 rounded-2xl p-4 bg-[#FCFBFA] w-full">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-black text-[#063B3F] uppercase tracking-wider">{currentMonth} {currentYear}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        let newMonth = currentMonthIndex - 1;
                        let newYear = currentYear;
                        if (currentMonthIndex === 0) {
                          newMonth = 11;
                          newYear = currentYear - 1;
                        }
                        setCurrentMonthIndex(newMonth);
                        setCurrentYear(newYear);
                        setSelectedCalendarDay(1);
                      }}
                      className="p-1 rounded-lg transition-colors text-slate-400 hover:bg-slate-100 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        let newMonth = currentMonthIndex + 1;
                        let newYear = currentYear;
                        if (currentMonthIndex === 11) {
                          newMonth = 0;
                          newYear = currentYear + 1;
                        }
                        setCurrentMonthIndex(newMonth);
                        setCurrentYear(newYear);
                        setSelectedCalendarDay(1);
                      }}
                      className="p-1 rounded-lg transition-colors text-slate-400 hover:bg-slate-100 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-black text-slate-400 uppercase mb-2">
                  <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
                </div>
                <div className="grid grid-cols-7 gap-1">
                  {calendarDays.map((day, idx) => {
                    if (day.dayNumber === null) return <div key={`empty-${idx}`} />;
                    const isSelected = selectedCalendarDay === day.dayNumber;
                    return (
                      <button
                        key={`day-${day.dayNumber}`}
                        type="button"
                        disabled={day.isPast}
                        onClick={() => setSelectedCalendarDay(day.dayNumber)}
                        className={`h-7 rounded-lg flex items-center justify-center text-xs transition-all ${day.isPast ? 'text-slate-200 font-semibold' : isSelected ? 'bg-[#E06F47] text-white font-black' : 'text-[#063B3F] hover:bg-slate-100 font-bold'
                          }`}
                      >
                        {day.dayNumber}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2 w-full relative">
                <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">Available Time Slots</label>
                <button
                  type="button"
                  onClick={() => setShowTimeDropdown(prev => !prev)}
                  className="w-full bg-white border border-slate-200 text-[#063B3F] rounded-xl px-4 py-3 text-xs font-black uppercase tracking-wider flex justify-between items-center"
                >
                  <span>{bookingTimeSlot}</span>
                  <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${showTimeDropdown ? 'rotate-90' : ''}`} />
                </button>
                {showTimeDropdown && (
                  <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-100 rounded-xl shadow-xl max-h-40 overflow-y-auto z-50 py-1">
                    {hourlySlots.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => {
                          setBookingTimeSlot(slot);
                          setShowTimeDropdown(false);
                        }}
                        className="w-full text-left px-4 py-2 text-xs font-bold uppercase transition-colors hover:bg-slate-50 text-slate-700"
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 7: Contact */}
          {bookingStep === 7 && (
            <div className="space-y-5 text-left">
              <div className="space-y-1">
                <h4 className="text-base font-black text-[#063B3F] tracking-tight">Provide your contact details.</h4>
              </div>
              <div className="space-y-4 w-full">
                <div className="space-y-2">
                  <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">Phone number</label>
                  <input
                    type="text"
                    value={contactPhone}
                    onChange={(e) => {
                      setContactPhone(e.target.value);
                      if (modalErrors.phone) setModalErrors({});
                    }}
                    placeholder="+63 9167418022"
                    className={`w-full bg-white border ${modalErrors.phone ? 'border-red-500' : 'border-slate-200'} text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F] transition-all`}
                  />
                  {modalErrors.phone && (
                    <p className="text-[10px] text-red-500 font-semibold px-1">{modalErrors.phone}</p>
                  )}
                </div>
                <label className="flex items-center gap-3.5 cursor-pointer pt-2 select-none">
                  <input
                    type="checkbox"
                    checked={updateProfileWithPhone}
                    onChange={(e) => setUpdateProfileWithPhone(e.target.checked)}
                    className="w-4 h-4 text-[#063B3F] border-slate-300 rounded focus:ring-[#063B3F]"
                  />
                  <span className="text-xs font-bold text-slate-600">Update my profile with this phone number.</span>
                </label>
              </div>
            </div>
          )}

          {/* Step 8: Confirm */}
          {bookingStep === 8 && (
            <div className="space-y-5 text-left">
              <div className="space-y-1">
                <h4 className="text-base font-black text-[#063B3F] tracking-tight">Are these details correct?</h4>
              </div>

              <div className="border border-slate-100 rounded-2xl p-6 bg-[#FCFBFA] space-y-6">
                <div className="flex gap-4 items-start">
                  <MapPin className="w-5 h-5 text-[#063B3F] shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Clinic Location</p>
                    <p className="text-sm font-black text-[#063B3F] uppercase tracking-wider">Pawmera Animal Clinic</p>
                    <p className="text-xs text-slate-500 font-bold">Blk. 2B Lot 55, Landmass Park Subdivision, Tanza, 4108 Cavite</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <CalendarIcon className="w-5 h-5 text-[#063B3F] shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Selected Schedule</p>
                    <p className="text-sm font-black text-[#063B3F] uppercase tracking-wider">{currentMonth} {selectedCalendarDay}, {currentYear}</p>
                    <p className="text-xs text-[#E06F47] font-black uppercase tracking-wider">{bookingTimeSlot}</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <User className="w-5 h-5 text-[#063B3F] shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Assigned Doctor & Service</p>
                    <p className="text-sm font-black text-[#063B3F] uppercase tracking-wider">{preferredPractitioner}</p>
                    <p className="text-xs text-slate-500 font-bold">{bookingService}</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <PawPrint className="w-5 h-5 text-[#063B3F] shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Patient Pet & Symptoms</p>
                    <p className="text-sm font-black text-[#063B3F] uppercase tracking-wider">{selectedPet === 'Akaka' ? 'Akaka' : newPetName}</p>
                    <p className="text-xs text-slate-500 font-bold italic">"{bookingReason}"</p>
                  </div>
                </div>

                <div className="flex gap-4 items-start">
                  <Mail className="w-5 h-5 text-[#063B3F] shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Registered Contact info</p>
                    <p className="text-sm font-black text-[#063B3F]">{user?.email || 'customer@email.com'}</p>
                    <p className="text-xs text-slate-500 font-bold">{contactPhone}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 9: Final Success */}
          {bookingStep === 9 && (
            <div className="space-y-5 text-left">
              <div className="bg-[#EBF7FC] border border-[#BCE1F2] rounded-xl p-4.5 flex gap-3.5 text-xs text-[#2A7596] font-bold leading-relaxed">
                <AlertCircle className="w-5 h-5 shrink-0 text-[#2A7596]" />
                <div>
                  <p>Your appointment is not approved yet. To check the latest status, view the appointments list page. Thank you.</p>
                </div>
              </div>

              <div className="space-y-1 pt-1">
                <h4 className="text-base font-black text-[#063B3F] tracking-tight">Appointment at Pawmera Animal Clinic</h4>
              </div>

              <div className="border border-slate-100 rounded-2xl p-6 bg-[#FCFBFA] space-y-6 text-sm font-bold text-slate-600">
                <div className="flex gap-3.5 items-center text-sm font-black text-[#063B3F]">
                  <CalendarIcon className="w-5 h-5 text-slate-400" />
                  <span className="uppercase tracking-wider">{currentMonth} {selectedCalendarDay}, {currentYear} at {bookingTimeSlot}</span>
                </div>

                <div className="space-y-7 relative pl-6 border-l-2 border-slate-100 ml-3">
                  <div className="relative">
                    <div className="absolute -left-[30px] top-0.5 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                    <div className="space-y-0.5">
                      <p className="font-black text-[#063B3F] text-sm">Submitted</p>
                      <p className="text-xs text-slate-500 font-semibold leading-relaxed">Appointment request submitted successfully.</p>
                    </div>
                  </div>

                  <div className="relative">
                    <div className="absolute -left-[30px] top-0.5 w-5 h-5 rounded-full bg-amber-500 flex items-center justify-center text-white text-[10px] font-black">!</div>
                    <div className="space-y-0.5">
                      <p className="font-black text-[#063B3F] text-sm">Awaiting shop's approval</p>
                      <p className="text-xs text-slate-500 font-semibold leading-relaxed">The clinic is reviewing your details.</p>
                    </div>
                  </div>

                  <div className="relative opacity-60">
                    <div className="absolute -left-[30px] top-0.5 w-5 h-5 rounded-full border-2 border-slate-300 bg-white" />
                    <div className="space-y-0.5">
                      <p className="font-black text-[#063B3F] text-sm">Approved</p>
                      <p className="text-xs text-slate-400 font-semibold leading-relaxed">Your appointment has been successfully booked.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="border-t border-slate-100 p-5 bg-white flex justify-end gap-3 shrink-0">
          {bookingStep > 1 && bookingStep < 9 && (
            <button
              type="button"
              onClick={() => {
                if (bookingStep === 2) setBookingStep(1);
                else if (bookingStep === 3) {
                  if (selectedPet && selectedPet !== 'New pet') setBookingStep(1);
                  else setBookingStep(2);
                }
                else if (bookingStep === 8) {
                  // If the user skipped step 7 because they already had a phone number, go back to step 6
                  if (user?.phone && user.phone !== 'N/A' && user.phone.trim() !== '') {
                    setBookingStep(6);
                  } else {
                    setBookingStep(7);
                  }
                }
                else setBookingStep(bookingStep - 1);
              }}
              className="px-6 py-2.5 border border-slate-200 hover:bg-slate-50 text-xs font-black uppercase tracking-wider text-slate-500 rounded-xl cursor-pointer"
            >
              {bookingStep === 8 ? 'No, go back' : 'Go back'}
            </button>
          )}

          {bookingStep === 1 && (
            <>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 border border-slate-200 hover:bg-slate-50 text-xs font-black uppercase tracking-wider text-slate-500 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSelectPetContinue}
                className="px-8 py-2.5 bg-[#063B3F] hover:bg-[#063B3F]/90 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer"
              >
                Continue
              </button>
            </>
          )}

          {bookingStep === 2 && (
            <button
              type="button"
              onClick={handleNewPetSubmit}
              className="px-8 py-2.5 bg-[#063B3F] hover:bg-[#063B3F]/90 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer"
            >
              Save details
            </button>
          )}

          {bookingStep === 3 && (
            <button
              type="button"
              onClick={handleReasonSubmit}
              className="px-8 py-2.5 bg-[#063B3F] hover:bg-[#063B3F]/90 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer"
            >
              Continue
            </button>
          )}

          {bookingStep === 4 && (
            <button
              type="button"
              onClick={handleServiceSubmit}
              className="px-8 py-2.5 bg-[#063B3F] hover:bg-[#063B3F]/90 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer"
            >
              Continue
            </button>
          )}

          {bookingStep === 5 && (
            <button
              type="button"
              onClick={handlePractitionerSubmit}
              className="px-8 py-2.5 bg-[#063B3F] hover:bg-[#063B3F]/90 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer"
            >
              Continue
            </button>
          )}

          {bookingStep === 6 && (
            <button
              type="button"
              onClick={handleScheduleSubmit}
              className="px-8 py-2.5 bg-[#063B3F] hover:bg-[#063B3F]/90 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer"
            >
              Continue
            </button>
          )}

          {bookingStep === 7 && (
            <button
              type="button"
              onClick={handleContactDetailsSubmit}
              className="px-8 py-2.5 bg-[#063B3F] hover:bg-[#063B3F]/90 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer"
            >
              Continue
            </button>
          )}

          {bookingStep === 8 && (
            <button
              type="button"
              onClick={handleFinalBookingConfirm}
              className="px-8 py-2.5 bg-[#063B3F] hover:bg-[#063B3F]/90 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer"
            >
              Yes, proceed
            </button>
          )}

          {bookingStep === 9 && (
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onBookingComplete) onBookingComplete();
              }}
              className="w-full py-3.5 bg-[#063B3F] hover:bg-[#063B3F]/90 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-[#063B3F]/10 cursor-pointer"
            >
              Close & Done
            </button>
          )}
        </div>

      </div>
    </div>
  );
};

export default BookingModal;