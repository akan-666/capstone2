import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  PawPrint,
  Star,
  Check,
  User,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  X,
  Plus,
  MapPin,
  Clock,
  Briefcase,
  DollarSign,
  Phone,
  Mail,
  AlertCircle,
  HeartHandshake,
  Activity,
  Heart
} from 'lucide-react';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Header from '../components/layouts/Header';
import Footer from '../components/layouts/Footer';
import { Link, useNavigate } from 'react-router-dom';
import FadeInSection from '../components/ui/FadeInSection';
import ScrollToTop from '../components/ui/ScrollToTop';
import useAuthStore from '../store/useAuthStore';
import PatientSpotlight from './PatientSpotlight';
import catpng1 from '../assets/catpng1.png';
import dogpng1 from '../assets/dogpng1.png';
import taobackground from '../assets/taobackground.jpg';
import julypromo11 from '../assets/julypromo11.jpg';
import julypromo2 from '../assets/julypromo2.jpg';
import julypromo3 from '../assets/julypromo3.jpg';
import julypromo44 from '../assets/julypromo44.jpg';

const Homepage = () => {
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);

  // Helper utility to format YYYY-MM-DD to Month DD, YYYY timezone-safely
  const formatReadableDate = useCallback((dateStr) => {
    if (!dateStr) return '';
    if (!dateStr.includes('-')) return dateStr;
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const year = parts[0];
    const monthIndex = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return `${months[monthIndex]} ${day}, ${year}`;
  }, []);

  // Dynamic Landing Page Settings
  const [settings, setSettings] = useState(() => {
    const stored = localStorage.getItem('landing_page_settings');
    const defaultPromoDescription = `🚨 JULY MEGA PET HEALTH PROMOS ARE HERE! 🐾🌧️
Give your furbaby the care they deserve while enjoying exclusive July savings at Pawmera Animal Clinic!

🌧️ RAINY SEASON PROMO
✅ CBC + Blood Chemistry Bundle – ONLY ₱2,700
✅ FREE Consultation every Friday
✅ 10% OFF Core Vaccines with any Full Grooming Service

✂️ LOW-COST SPAY & NEUTER
🐱 Cats: Spay ₱900 | Neuter ₱600
🐶 Dogs (5kg & below): Spay ₱2,200 | Neuter ₱1,200
Additional ₱100 per excess kilogram.

🦷 DENTAL CLEANING PROMO
🐱 Cats – ₱2,500
🐶 Dogs (10kg & below) – ₱3,500
Additional ₱100 per excess kilogram.

📅 Available from July 1–31, 2026 only!`;

    const defaultSettings = {
      homepageTitle: "Where Every Paw Comes First",
      servicesHeadline: "Providing compassionate, comprehensive, and expert veterinary care for your beloved pets. From routine wellness checkups to emergency care, we ensure your furry family members live happy and healthy lives.",
      promoEnabled: true,
      promoTitle: "JULY MEGA PET HEALTH PROMOS ARE HERE! 🐾🌧️",
      promoSubtitle: "Ensure your pet's health. Valid until July 31, 2026.",
      promoModalDescription: defaultPromoDescription,
      promoPostedDate: "2026-07-27",
      promoStartDate: "2026-07-01",
      promoImages: [
        'julypromo11',
        'julypromo2',
        'julypromo3',
        'julypromo44'
      ]
    };

    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        let changed = false;
        if (!parsed.servicesHeadline || parsed.servicesHeadline.includes("Lorem ipsum")) {
          parsed.servicesHeadline = defaultSettings.servicesHeadline;
          changed = true;
        }
        if (
          !parsed.promoModalDescription || 
          parsed.promoModalDescription === "Book your appointment now to avail our monthly promo!"
        ) {
          parsed.promoModalDescription = defaultPromoDescription;
          changed = true;
        }
        if (!parsed.promoPostedDate) {
          parsed.promoPostedDate = "2026-07-27";
          changed = true;
        }
        if (!parsed.promoStartDate) {
          parsed.promoStartDate = "2026-07-01";
          changed = true;
        }
        if (changed) {
          localStorage.setItem('landing_page_settings', JSON.stringify(parsed));
        }
        return { ...defaultSettings, ...parsed };
      } catch (e) {}
    }
    return defaultSettings;
  });

  const loadSettings = useCallback(() => {
    const stored = localStorage.getItem('landing_page_settings');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (!parsed.servicesHeadline || parsed.servicesHeadline.includes("Lorem ipsum")) {
          parsed.servicesHeadline = "Providing compassionate, comprehensive, and expert veterinary care for your beloved pets. From routine wellness checkups to emergency care, we ensure your furry family members live happy and healthy lives.";
          localStorage.setItem('landing_page_settings', JSON.stringify(parsed));
        }
        setSettings(parsed);
      } catch (e) {}
    }
  }, []);

  useEffect(() => {
    loadSettings();
    window.addEventListener('storage', loadSettings);
    window.addEventListener('landingPageUpdated', loadSettings);
    return () => {
      window.removeEventListener('storage', loadSettings);
      window.removeEventListener('landingPageUpdated', loadSettings);
    };
  }, [loadSettings]);

  // States for Promo Modal
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [promoImageIndex, setPromoImageIndex] = useState(0);
  const [selectedFeedback, setSelectedFeedback] = useState(null);

  const promoImageMap = useMemo(() => ({
    'julypromo11': julypromo11,
    'julypromo2': julypromo2,
    'julypromo3': julypromo3,
    'julypromo44': julypromo44
  }), []);

  // Tagalog Comment: State para sa kasalukuyang index ng pinapakitang image sa carousel
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  const [selectedSpotlightPet, setSelectedSpotlightPet] = useState(null);

  // Tagalog Comment: States para sa multi-step booking modal (9-steps na ngayon)
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingStep, setBookingStep] = useState(1); // 1: Select Pet, 2: New Pet Details, 3: Reason, 4: Service, 5: Practitioner, 6: Schedule, 7: Contact Details, 8: Confirm details, 9: Final Status
  const [selectedPet, setSelectedPet] = useState(null); // 'Akaka' o 'New pet'
  const [newPetName, setNewPetName] = useState('');
  const [newPetType, setNewPetType] = useState('Dog');
  const [newPetGender, setNewPetGender] = useState('Not specified');
  const [bookingReason, setBookingReason] = useState('');
  const [bookingService, setBookingService] = useState('Consultation');
  const [preferredPractitioner, setPreferredPractitioner] = useState('Anyone available'); // 'Anyone available' o 'Doc. Ryan Apinan'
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
  const [contactCountry, setContactCountry] = useState('Philippines (+63)');
  const [contactPhone, setContactPhone] = useState('+63 9167418022');
  const [updateProfileWithPhone, setUpdateProfileWithPhone] = useState(true);
  const [modalErrors, setModalErrors] = useState({});

  const carouselImages = useMemo(() => [
    { src: '/images/gallery_1.png', alt: 'Vet with Golden Retriever' },
    { src: '/images/gallery_2.png', alt: 'Vet with Cat' },
    { src: '/images/gallery_3.png', alt: 'Vet examining kennel' },
    { src: '/images/gallery_4.png', alt: 'Vet with puppy' },
    { src: '/images/gallery_5.png', alt: 'Cat ward recovery' },
    { src: '/images/gallery_6.png', alt: 'Reception lobby desk' }
  ], []);

  // Tagalog Comment: Pinapakinggan ang pagbabago ng laki ng window screen para ma-adjust ang slide sizing
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const maxIndex = isMobile ? 5 : 3;

  const handlePrev = useCallback(() => {
    setCarouselIndex((prev) => (prev === 0 ? maxIndex : prev - 1));
  }, [maxIndex]);

  const handleNext = useCallback(() => {
    setCarouselIndex((prev) => (prev === maxIndex ? 0 : prev + 1));
  }, [maxIndex]);

  // Tagalog Comment: Awtomatikong pinapatakbo ang sliding gallery carousel kapag sarado ang modal
  useEffect(() => {
    if (showBookingModal) return; // Tagalog Comment: Pinapahinto ang slide animation habang nakabukas ang booking modal
    const timer = setInterval(() => {
      handleNext();
    }, 3000);
    return () => clearInterval(timer);
  }, [handleNext, showBookingModal]);

  // Tagalog Comment: Naka-lock ang body scroll ng background page kapag nakabukas ang appointment, promo, feedback detail o patient spotlight modal
  useEffect(() => {
    if (showBookingModal || showPromoModal || selectedFeedback || selectedSpotlightPet) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showBookingModal, showPromoModal, selectedFeedback, selectedSpotlightPet]);

  // Tagalog Comment: Effect hook para pakinggan kung may booking modal trigger na nagmula sa redirection o profile dropdown
  useEffect(() => {
    const checkTrigger = () => {
      const trigger = localStorage.getItem('triggerBookingModal');
      if (trigger === 'true' && token) {
        const storedEmail = localStorage.getItem('bookingEmail');
        const emailCheck = storedEmail || user?.email;
        if (emailCheck === 'kylezkiex09@gmail.com') {
          setBookingStep(1);
          setSelectedPet(null);
        } else {
          setBookingStep(2);
          setSelectedPet('New pet');
        }
        setShowBookingModal(true);
        localStorage.removeItem('triggerBookingModal');
      }
    };

    checkTrigger();

    const handleOpenModalEvent = () => {
      const emailCheck = user?.email || localStorage.getItem('bookingEmail');
      if (emailCheck === 'kylezkiex09@gmail.com') {
        setBookingStep(1);
        setSelectedPet(null);
      } else {
        setBookingStep(2);
        setSelectedPet('New pet');
      }
      setShowBookingModal(true);
    };

    window.addEventListener('open-booking-modal', handleOpenModalEvent);
    return () => window.removeEventListener('open-booking-modal', handleOpenModalEvent);
  }, [token, user]);

  // Action Handler: Pag-scroll nang maayos papunta sa target section pagkatapos ng 1 segundong delay
  const handleScrollWithDelay = useCallback((e, targetId) => {
    e.preventDefault();
    setTimeout(() => {
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 1000);
  }, []);

  // Action Handler: Proseso ng paglipat mula sa select pet step (Step 1)
  const handleSelectPetContinue = useCallback(() => {
    if (!selectedPet) {
      alert('Please select a pet option to continue.');
      return;
    }
    if (selectedPet && selectedPet !== 'New pet') {
      setBookingStep(3); // Laktawan ang Step 2 (New Pet details) at tumuloy sa Step 3 (Reason)
    } else {
      setBookingStep(2); // Ipakita ang form para sa bagong pet details
    }
  }, [selectedPet]);

  // Action Handler: Pagsusumite ng bagong pet details form (Step 2)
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
    setBookingStep(3); // Tumuloy sa Step 3 (Reason)
  }, [newPetName, newPetType, user]);

  // Action Handler: Pagsusumite ng dahilan ng appointment (Step 3)
  const handleReasonSubmit = useCallback((e) => {
    e.preventDefault();
    if (!bookingReason || bookingReason.trim() === '') {
      setModalErrors({ reason: 'Please describe the reason for your appointment.' });
      return;
    }
    setModalErrors({});
    setBookingStep(4); // Tumuloy sa Step 4 (Service)
  }, [bookingReason]);

  // Action Handler: Pagsusumite ng service selection (Step 4)
  const handleServiceSubmit = useCallback((e) => {
    e.preventDefault();
    setBookingStep(5); // Tumuloy sa Step 5 (Practitioner)
  }, []);

  // Action Handler: Pagsusumite ng practitioner choice (Step 5)
  const handlePractitionerSubmit = useCallback((e) => {
    e.preventDefault();
    setBookingStep(6); // Tumuloy sa Step 6 (Schedule selection)
  }, []);

  // Action Handler: Pagsusumite ng schedule selection (Step 6)
  const handleScheduleSubmit = useCallback((e) => {
    e.preventDefault();
    setBookingStep(7); // Tumuloy sa Step 7 (Provide contact details)
  }, []);

  // Action Handler: Pagsusumite ng contact details (Step 7)
  const handleContactDetailsSubmit = useCallback((e) => {
    e.preventDefault();
    if (!contactPhone || contactPhone.trim() === '') {
      setModalErrors({ phone: 'Phone number is required.' });
      return;
    }
    setModalErrors({});
    setBookingStep(8); // Tumuloy sa Step 8 (Confirmation details checking)
  }, [contactPhone]);

  // Action Handler: Pagtatapos ng booking transaction at pagpapakita ng final status screen (Step 8)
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
    list.unshift(newApt);
    localStorage.setItem('customer_appointments', JSON.stringify(list));

    // Dispatch events
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new Event('appointmentsUpdated'));

    setBookingStep(9); // Awaiting approval status screen
  }, [
    selectedPet, newPetName, newPetType, newPetGender, bookingReason,
    bookingService, preferredPractitioner, currentMonth, selectedCalendarDay,
    currentYear, bookingTimeSlot, user, contactPhone
  ]);

  // Tagalog Comment: Listahan ng 24/7 scheduling slots na may 1-oras na pagitan (Philippine Standard Time)
  const hourlySlots = useMemo(() => [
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

  // Dynamic client feedbacks database state
  const [feedbacks, setFeedbacks] = useState([]);

  // Load and cache feedbacks in localStorage
  const loadFeedbacks = useCallback(() => {
    const stored = localStorage.getItem('customer_feedbacks');
    let list = [];
    if (stored) {
      try {
        list = JSON.parse(stored);
      } catch (e) {
        list = [];
      }
    }
    
    const defaults = [
      {
        id: 'f1',
        name: 'Maria Clara',
        email: 'mariaclara@gmail.com',
        rating: 5,
        petName: 'Luna',
        petType: 'Calico Cat',
        comment: 'The team at Pawmera treated my cat, Luna, with such tenderness. Their accurate diagnosis saved us so much worry. Highly recommended!',
        commentImage: '/images/client_pet_luna.png',
        commentImages: ['/images/client_pet_luna.png', '/images/client_pet_barney.png'],
        highlighted: true
      },
      {
        id: 'f2',
        name: 'Juan Dela Cruz',
        email: 'juan@gmail.com',
        rating: 5,
        petName: 'Barney',
        petType: 'Lhasa Apso',
        comment: 'Best vet in Cavite! They really care about the animals. Barney actually enjoys his visits now because of the friendly staff.',
        commentImage: '/images/client_pet_barney.png',
        commentImages: ['/images/client_pet_barney.png'],
        highlighted: true
      },
      {
        id: 'f3',
        name: 'Elena G.',
        email: 'elena@gmail.com',
        rating: 5,
        petName: 'Cooper',
        petType: 'Golden Retriever',
        comment: 'Professional, clean, and compassionate. Service quality here is top notch. I wouldn\'t trust anyone else with my golden retriever.',
        commentImage: '/images/client_pet_cooper.png',
        commentImages: ['/images/client_pet_cooper.png', '/images/client_pet_luna.png', '/images/client_pet_barney.png'],
        highlighted: true
      }
    ];

    // If list is empty or doesn't have the defaults, merge/initialize
    if (list.length === 0) {
      list = defaults;
      localStorage.setItem('customer_feedbacks', JSON.stringify(list));
    } else {
      let changed = false;
      // Auto-highlight existing feedbacks if highlighted is undefined
      list = list.map(item => {
        if (item.highlighted === undefined) {
          changed = true
          return { ...item, highlighted: true };
        }
        return item;
      });

      // Ensure the defaults are present and updated with multi-image arrays
      defaults.forEach(def => {
        const existingIdx = list.findIndex(item => item.id === def.id);
        if (existingIdx === -1) {
          list.push(def);
          changed = true;
        } else if (!list[existingIdx].commentImages) {
          list[existingIdx] = { ...list[existingIdx], ...def };
          changed = true;
        }
      });

      if (changed) {
        localStorage.setItem('customer_feedbacks', JSON.stringify(list));
      }
    }

    // Only display highlighted ones on homepage
    setFeedbacks(list.filter(f => f.highlighted === true));
  }, []);

  // Listen to realtime events and storage mutations to update homepage testimonials
  useEffect(() => {
    loadFeedbacks();
    window.addEventListener('storage', loadFeedbacks);
    window.addEventListener('feedbacksUpdated', loadFeedbacks);
    return () => {
      window.removeEventListener('storage', loadFeedbacks);
      window.removeEventListener('feedbacksUpdated', loadFeedbacks);
    };
  }, [loadFeedbacks]);

  // Feedback Carousel Slide Handlers (safe to reference feedbacks now)
  const handleFeedbackPrev = useCallback(() => {
    const container = document.getElementById('feedback-scroll-container');
    if (container) {
      container.scrollBy({ left: -360, behavior: 'smooth' });
    }
  }, []);

  const handleFeedbackNext = useCallback(() => {
    const container = document.getElementById('feedback-scroll-container');
    if (container) {
      container.scrollBy({ left: 360, behavior: 'smooth' });
    }
  }, []);

  // Continuous slow-motion marquee scroll handler
  useEffect(() => {
    const scrollContainer = document.getElementById('feedback-scroll-container');
    const hoverContainer = scrollContainer?.parentElement; // relative group/feedbacks wrapper holding buttons
    if (!scrollContainer || !hoverContainer || feedbacks.length < 5 || selectedFeedback || showBookingModal || selectedSpotlightPet) return;

    let animationFrameId;
    let scrollSpeed = 0.55; // Pixels per frame (slow-motion)
    let isHovered = false;

    const scroll = () => {
      if (isHovered) return;
      
      scrollContainer.scrollLeft += scrollSpeed;

      // Loop scroll seamlessly: if scrolled past half the width (since we duplicate the items once)
      if (scrollContainer.scrollLeft >= scrollContainer.scrollWidth / 2) {
        scrollContainer.scrollLeft = 0;
      }
      animationFrameId = requestAnimationFrame(scroll);
    };

    const handleMouseEnter = () => {
      isHovered = true;
      cancelAnimationFrame(animationFrameId);
    };

    const handleMouseLeave = () => {
      isHovered = false;
      animationFrameId = requestAnimationFrame(scroll);
    };

    hoverContainer.addEventListener('mouseenter', handleMouseEnter);
    hoverContainer.addEventListener('mouseleave', handleMouseLeave);

    // Start sliding marquee
    animationFrameId = requestAnimationFrame(scroll);

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (hoverContainer) {
        hoverContainer.removeEventListener('mouseenter', handleMouseEnter);
        hoverContainer.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, [feedbacks, selectedFeedback, showBookingModal, selectedSpotlightPet]);

  // Helper to fetch user custom uploaded avatar from registered_users database
  const getUserAvatarByEmail = (email) => {
    if (!email) return null;
    const storedUsers = localStorage.getItem('registered_users');
    if (storedUsers) {
      try {
        const list = JSON.parse(storedUsers);
        const match = list.find(u => u.email.toLowerCase() === email.toLowerCase());
        return match?.avatar || null;
      } catch (e) {
        return null;
      }
    }
    return null;
  };

  // Helper to render half-star scores dynamically
  const renderStars = (ratingScore) => {
    const stars = [];
    const fullStars = Math.floor(ratingScore);
    const hasHalfStar = ratingScore % 1 !== 0;
    
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<Star key={i} className="w-3.5 h-3.5 fill-[#E06F47] text-[#E06F47]" />);
      } else if (i === fullStars + 1 && hasHalfStar) {
        stars.push(
          <div key={i} className="relative w-3.5 h-3.5 inline-block">
            <Star className="w-3.5 h-3.5 text-slate-300 absolute top-0 left-0" />
            <div className="absolute top-0 left-0 overflow-hidden w-1/2">
              <Star className="w-3.5 h-3.5 fill-[#E06F47] text-[#E06F47]" />
            </div>
          </div>
        );
      } else {
        stars.push(<Star key={i} className="w-3.5 h-3.5 text-slate-300" />);
      }
    }
    return stars;
  };

  // Helper to render feedback card body (used in both normal grid and sliding marquee)
  const renderFeedbackCard = (testi) => {
    const userAvatar = getUserAvatarByEmail(testi.email);
    const displayInitial = testi.name ? testi.name[0].toUpperCase() : 'C';

    return (
      <div className="space-y-4 flex flex-col justify-between h-full">
        <div className="space-y-4">
          {/* Top Row: User details with avatar picture and name */}
          <div className="flex items-center gap-3 border-b border-slate-100/60 pb-3 text-left">
            <div className="w-9 h-9 rounded-full bg-[#063B3F]/10 flex items-center justify-center text-[#063B3F] font-black text-xs shrink-0 overflow-hidden">
              {userAvatar ? (
                <img src={userAvatar} className="w-full h-full object-cover" alt="User avatar" />
              ) : (
                displayInitial
              )}
            </div>
            <div>
              <p className="font-black text-[#063B3F] text-[11px] uppercase tracking-wider">{testi.name}</p>
              {testi.petName && (
                <p className="text-[9px] text-slate-400 font-bold block">
                  Pet: {testi.petName} ({testi.petType || 'Dog'})
                </p>
              )}
            </div>
          </div>

          {/* Stars Rating Score (Supports Half Stars) */}
          <div className="flex items-center gap-1.5">
            <div className="flex gap-1">
              {renderStars(testi.rating || 5)}
            </div>
            <span className="text-[10px] font-black text-[#E06F47]">({Number(testi.rating || 5).toFixed(1)})</span>
          </div>

          {/* Healed pet attached status photo (if provided, supports multiple images) */}
          {(() => {
            const imgs = Array.isArray(testi.commentImage) 
              ? testi.commentImage 
              : (Array.isArray(testi.commentImages) 
                  ? testi.commentImages 
                  : (testi.commentImage ? [testi.commentImage] : [])
                );
            
            if (imgs.length === 0) return null;
            
            if (imgs.length === 1) {
              return (
                <div className="w-full h-44 rounded-2xl overflow-hidden bg-slate-50 border border-slate-100/50">
                  <img src={imgs[0]} className="w-full h-full object-cover" alt="Pet attachment" />
                </div>
              );
            }

            if (imgs.length === 2) {
              return (
                <div className="grid grid-cols-2 gap-2 h-44">
                  {imgs.map((img, i) => (
                    <div key={i} className="w-full h-full rounded-2xl overflow-hidden bg-slate-50 border border-slate-100/50">
                      <img src={img} className="w-full h-full object-cover" alt="Pet attachment" />
                    </div>
                  ))}
                </div>
              );
            }

            // If 3 or more images, show a 3-column layout with a "+N More" overlay on the 3rd cell if more than 3
            return (
              <div className="grid grid-cols-3 gap-2 h-44">
                {imgs.slice(0, 3).map((img, i) => {
                  const isLast = i === 2 && imgs.length > 3;
                  return (
                    <div key={i} className="w-full h-full rounded-2xl overflow-hidden bg-slate-50 border border-slate-100/50 relative">
                      <img src={img} className="w-full h-full object-cover" alt="Pet attachment" />
                      {isLast && (
                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white text-[10px] font-black tracking-widest uppercase">
                          +{imgs.length - 3} More
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })()}

          {/* Comment body review text */}
          <p className="text-slate-600 text-xs leading-relaxed italic text-left line-clamp-4">
            "{testi.comment}"
          </p>
        </div>

        {/* Read More Indicator */}
        <div className="pt-2 text-[10px] text-[#E06F47] font-black uppercase tracking-wider flex items-center gap-1 hover:underline select-none">
          Read Review Details &rarr;
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#FCFBFA] font-sans antialiased text-slate-800 relative">

      {/* Tagalog Comment: Awtomatikong nag-scroscroll sa taas ng screen sa pag-mount ng homepage */}
      <ScrollToTop />

      {/* NAVIGATION LAYER */}
      <Header transparent />

      {/* HERO BACKDROP CONTAINER WITH TAOBACKGROUND.JPG */}
      <div 
        className="bg-cover bg-no-repeat bg-center relative -mt-20 pt-20"
        style={{ backgroundImage: `url(${taobackground})` }}
      >

        {/* HERO BANNER BLOCK */}
        <FadeInSection>
          <section className="relative overflow-hidden pt-4 pb-20 lg:pt-6 lg:pb-24">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

            {/* Hero Left Content */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-8">
              <div className="space-y-4">
                {settings.homepageTitle === "Where Every Paw Comes First" ? (
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white leading-[1.15] tracking-tight">
                    Where Every <span className="text-[#E06F47] italic font-serif">Paw</span> <br />
                    Comes <span className="bg-[#E06F47] text-white px-3 py-1 rounded-xl inline-block mt-1">First</span>
                  </h1>
                ) : (
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white leading-[1.15] tracking-tight">
                    {settings.homepageTitle}
                  </h1>
                )}
                <p className="text-slate-100 text-base md:text-lg max-w-xl font-medium leading-relaxed text-left opacity-90">
                  {settings.servicesHeadline}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                {token ? (
                  <button
                    onClick={() => {
                      const emailCheck = user?.email || localStorage.getItem('bookingEmail');
                      if (emailCheck === 'kylezkiex09@gmail.com') {
                        setBookingStep(1);
                        setSelectedPet(null);
                      } else {
                        setBookingStep(2);
                        setSelectedPet('New pet');
                      }
                      setShowBookingModal(true);
                    }}
                    className="w-full sm:w-auto px-8 py-4 bg-[#E06F47] hover:bg-[#d15f3a] text-white rounded-2xl text-xs font-black uppercase tracking-wider shadow-lg shadow-[#E06F47]/10 cursor-pointer"
                  >
                    Book Appointment
                  </button>
                ) : (
                  <Link
                    to="/login?from=book"
                    className="w-full sm:w-auto"
                  >
                    <Button variant="accent" size="lg" className="w-full">
                      Book Appointment
                    </Button>
                  </Link>
                )}
                <a
                  href="#promo"
                  onClick={(e) => handleScrollWithDelay(e, 'promo')}
                  className="w-full sm:w-auto"
                >
                  <Button variant="secondary" size="lg" className="w-full border-2 border-white text-white hover:bg-white/10">
                    View Promo
                  </Button>
                </a>
              </div>
            </div>

            {/* Hero Right side: Directly render the large cat and dog PNGs standing on the bottom floor, overlapping, extending high up */}
            <div className="lg:col-span-6 relative h-[450px] lg:h-[580px] flex items-end justify-center lg:justify-end select-none">
              
              {/* Underlay glow circle utilizing color theme */}
              <div className="absolute top-1/4 right-1/4 w-[350px] h-[350px] rounded-full bg-gradient-to-tr from-[#063B3F]/10 to-[#E06F47]/15 blur-3xl -z-10" />

              {/* Dog Image (Z-20, sits on the left side, slightly larger) */}
              <div className="absolute bottom-0 left-4 w-[60%] lg:w-[65%] z-20 transition-all duration-300 hover:scale-[1.03] origin-bottom transform translate-y-2">
                <img
                  src={dogpng1}
                  alt="Pawmera Dog mascot"
                  className="w-full object-contain filter drop-shadow-[0_20px_20px_rgba(0,0,0,0.2)]"
                />
              </div>

              {/* Cat Image (Z-10, sits on the right side, slightly behind/overlapping the dog) */}
              <div className="absolute bottom-0 right-4 w-[50%] lg:w-[55%] z-10 transition-all duration-300 hover:scale-[1.03] origin-bottom transform translate-x-4 translate-y-2">
                <img
                  src={catpng1}
                  alt="Pawmera Cat mascot"
                  className="w-full object-contain filter drop-shadow-[0_20px_20px_rgba(0,0,0,0.2)]"
                />
              </div>
            </div>

          </div>
        </section>
      </FadeInSection>
      </div>


      {/* GALLERY PHOTO ALBUM CAROUSEL */}
      <FadeInSection>
        <section id="services" className="py-24 bg-[#FCFBFA] scroll-mt-20 relative group">
          <div className="max-w-7xl mx-auto px-6 relative">

            {/* Gallery Section Header */}
            <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
              <h2 className="text-2xl md:text-3xl font-black text-[#063B3F] tracking-tight leading-tight uppercase">
                Our Clinic & Patients Gallery
              </h2>
              <div className="w-12 h-1 bg-[#E06F47] mx-auto rounded-full mt-4 mb-3"></div>
              <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                Take a look at our daily operations, state-of-the-art facilities, and the happy furbabies receiving exceptional veterinary medical, check-up, and grooming care from our compassionate team.
              </p>
            </div>

            {/* Carousel Outer Wrapper */}
            <div className="overflow-hidden rounded-3xl">
              <div
                className="flex transition-transform duration-500 ease-in-out"
                style={{ transform: `translateX(-${carouselIndex * (isMobile ? 100 : 33.3333)}%)` }}
              >
                {carouselImages.map((image, index) => (
                  <div
                    key={index}
                    className="w-full md:w-1/3 shrink-0 px-3 aspect-[4/3]"
                  >
                    <div className="w-full h-full rounded-3xl overflow-hidden shadow-lg border border-slate-100 transform hover:scale-[1.02] hover:shadow-xl transition-all duration-350 relative group/item">
                      <img
                        src={image.src}
                        alt={image.alt}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover/item:opacity-100 transition-opacity duration-300 flex items-end p-6">
                        <span className="text-white text-xs font-bold uppercase tracking-wider">{image.alt}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Left Slide Button */}
            <button
              onClick={handlePrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/95 shadow-xl border border-slate-100 flex items-center justify-center text-[#063B3F] hover:text-[#E06F47] hover:scale-105 transition-all duration-200 cursor-pointer z-10 opacity-0 group-hover:opacity-100 focus:opacity-100"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            {/* Right Slide Button */}
            <button
              onClick={handleNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/95 shadow-xl border border-slate-100 flex items-center justify-center text-[#063B3F] hover:text-[#E06F47] hover:scale-105 transition-all duration-200 cursor-pointer z-10 opacity-0 group-hover:opacity-100 focus:opacity-100"
              aria-label="Next Slide"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Slide Indicators / Dots */}
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCarouselIndex(idx)}
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-300 cursor-pointer ${carouselIndex === idx ? 'bg-[#E06F47] w-6' : 'bg-slate-300 hover:bg-slate-400'
                    }`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>

          </div>
        </section>
      </FadeInSection>

      {/* PROMO OFFERS & CAMPAIGNS (PERMANENT) */}
      <FadeInSection>
        <section id="promo" className="py-12 bg-[#FCFBFA] scroll-mt-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="relative rounded-[2.5rem] bg-[#063B3F] text-white overflow-hidden shadow-xl min-h-[360px] flex items-center">

              <div className="absolute right-0 top-0 h-full w-full md:w-2/3 opacity-20 md:opacity-30">
                <img
                  src="/images/promo_bg.png"
                  alt="Puppy Background"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-[#063B3F] via-[#063B3F]/60 to-transparent" />
              </div>

              <div className="relative z-10 p-8 md:p-16 max-w-2xl space-y-6">
                <span className="inline-block bg-[#E06F47] text-white text-xs font-black uppercase tracking-wider px-3.5 py-1.5 rounded-lg shadow-sm">
                  Limited Time Offer
                </span>

                <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight uppercase text-left">
                  {settings.promoTitle === "JULY PROMO: 20% OFF ALL VACCINATIONS" ? (
                    <>
                      JULY PROMO: <span className="text-[#E06F47]">20% OFF</span> ALL VACCINATIONS
                    </>
                  ) : (
                    settings.promoTitle
                  )}
                </h2>

                <p className="text-slate-300 text-sm md:text-base font-medium text-left">
                  {settings.promoSubtitle}
                </p>

                <div className="text-left">
                  <Button 
                    variant="accent" 
                    size="lg"
                    onClick={() => {
                      setPromoImageIndex(0);
                      setShowPromoModal(true);
                    }}
                  >
                    Read More
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </FadeInSection>

      {/* PATIENT SPOTLIGHT SECTION */}
      <FadeInSection>
        <PatientSpotlight onSelectPet={setSelectedSpotlightPet} />
      </FadeInSection>

      {/* REVIEWS AND TESTIMONIALS SECTION */}
      <FadeInSection>
        <section className="py-24 bg-white border-y border-slate-100">
          <div className="max-w-7xl mx-auto px-6 space-y-16">
            <div className="text-center space-y-3">
              <h2 className="text-3xl font-extrabold text-[#063B3F] tracking-tight">What Our Clients Say</h2>
              <p className="text-slate-500 text-sm max-w-md mx-auto">Heartwarming stories from our community of pet lovers.</p>
            </div>

            {feedbacks.length >= 5 ? (
              <div className="relative group/feedbacks">
                {/* Subtle fade overlays at the edges */}
                <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-white via-white/80 to-transparent z-10 pointer-events-none" />
                <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-white via-white/80 to-transparent z-10 pointer-events-none" />

                {/* Slider Scroll Track Wrapper */}
                <div 
                  id="feedback-scroll-container"
                  className="overflow-x-auto no-scrollbar rounded-[2.5rem] w-full py-4 select-none flex scroll-smooth"
                >
                  {/* First Copy */}
                  {feedbacks.map((testi, idx) => (
                    <div key={`loop1-${testi.id || idx}`} className="w-full md:w-1/3 shrink-0 px-3 flex flex-col">
                      <Card 
                        hoverable 
                        onClick={() => setSelectedFeedback(testi)}
                        className="bg-[#FCFBFA] p-6 rounded-[2rem] border border-slate-100/50 h-full text-left cursor-pointer duration-300 flex flex-col justify-between"
                      >
                        {renderFeedbackCard(testi)}
                      </Card>
                    </div>
                  ))}
                  {/* Second Copy (for infinite seamless marquee) */}
                  {feedbacks.map((testi, idx) => (
                    <div key={`loop2-${testi.id || idx}`} className="w-full md:w-1/3 shrink-0 px-3 flex flex-col">
                      <Card 
                        hoverable 
                        onClick={() => setSelectedFeedback(testi)}
                        className="bg-[#FCFBFA] p-6 rounded-[2rem] border border-slate-100/50 h-full text-left cursor-pointer duration-300 flex flex-col justify-between"
                      >
                        {renderFeedbackCard(testi)}
                      </Card>
                    </div>
                  ))}
                </div>

                {/* Navigation Slide Buttons overlay */}
                <button
                  onClick={handleFeedbackPrev}
                  className="absolute -left-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/95 shadow-xl border border-slate-100 flex items-center justify-center text-[#063B3F] hover:text-[#E06F47] hover:scale-105 transition-all duration-200 cursor-pointer z-10 opacity-0 group-hover/feedbacks:opacity-100 focus:opacity-100"
                  aria-label="Previous Feedback"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  onClick={handleFeedbackNext}
                  className="absolute -right-4 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/95 shadow-xl border border-slate-100 flex items-center justify-center text-[#063B3F] hover:text-[#E06F47] hover:scale-105 transition-all duration-200 cursor-pointer z-10 opacity-0 group-hover/feedbacks:opacity-100 focus:opacity-100"
                  aria-label="Next Feedback"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>
            ) : (
              /* Normal static grid for 4 or fewer reviews */
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {feedbacks.map((testi, idx) => (
                  <Card 
                    key={testi.id || idx} 
                    hoverable 
                    onClick={() => setSelectedFeedback(testi)}
                    className="bg-[#FCFBFA] p-6 rounded-[2rem] border border-slate-100/50 text-left cursor-pointer flex flex-col justify-between"
                  >
                    {renderFeedbackCard(testi)}
                  </Card>
                ))}
              </div>
            )}
          </div>
        </section>
      </FadeInSection>

      {/* FOOTER */}
      <Footer />

      {/* CLIENT FEEDBACK DETAILS MODAL */}
      {selectedFeedback && (
        <div className="fixed inset-0 bg-[#063B3F]/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] shadow-2xl border border-slate-100 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-fade-in">
            
            {/* Modal Header */}
            <div className="py-4 px-6 flex justify-between items-center bg-[#063B3F] shrink-0 text-white">
              <h3 className="text-sm font-black uppercase tracking-widest">Client Review Details</h3>
              <button
                type="button"
                onClick={() => setSelectedFeedback(null)}
                className="text-white hover:text-white/85 cursor-pointer transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1 custom-scrollbar space-y-6 text-left">
              
              {/* User details and rating score */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-[#063B3F]/10 flex items-center justify-center text-[#063B3F] font-black text-sm overflow-hidden shrink-0">
                    {getUserAvatarByEmail(selectedFeedback.email) ? (
                      <img src={getUserAvatarByEmail(selectedFeedback.email)} className="w-full h-full object-cover" alt="User avatar" />
                    ) : (
                      selectedFeedback.name ? selectedFeedback.name[0].toUpperCase() : 'C'
                    )}
                  </div>
                  <div>
                    <h4 className="font-black text-[#063B3F] text-sm uppercase tracking-wider leading-tight">{selectedFeedback.name}</h4>
                    {selectedFeedback.petName && (
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-1">
                        Pet: {selectedFeedback.petName} ({selectedFeedback.petType || 'Dog'})
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-100/50 px-3 py-1.5 rounded-xl w-fit shrink-0">
                  <div className="flex gap-1">
                    {renderStars(selectedFeedback.rating || 5)}
                  </div>
                  <span className="text-[10px] font-black text-[#E06F47]">({Number(selectedFeedback.rating || 5).toFixed(1)})</span>
                </div>
              </div>

              {/* Attached images stack */}
              {(() => {
                const imgs = Array.isArray(selectedFeedback.commentImage) 
                  ? selectedFeedback.commentImage 
                  : (Array.isArray(selectedFeedback.commentImages) 
                      ? selectedFeedback.commentImages 
                      : (selectedFeedback.commentImage ? [selectedFeedback.commentImage] : [])
                    );

                if (imgs.length === 0) return null;

                return (
                  <div className="space-y-3">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Attached Photos ({imgs.length})</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {imgs.map((img, i) => (
                        <div key={i} className="rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 shadow-sm relative group">
                          <img src={img} className="w-full h-auto object-cover max-h-60 mx-auto" alt={`Attachment ${i + 1}`} />
                          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Full review description body */}
              <div className="space-y-2">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Review Comments</span>
                <div className="bg-slate-50/50 border border-slate-100/60 rounded-2xl p-4">
                  <p className="text-slate-700 text-xs leading-relaxed font-medium whitespace-pre-wrap">
                    "{selectedFeedback.comment}"
                  </p>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 shrink-0 flex justify-end">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedFeedback(null)}
                className="rounded-xl px-5 font-black uppercase tracking-wider text-xs"
              >
                Close Review
              </Button>
            </div>

          </div>
        </div>
      )}

      {/* DETAILED PATIENT SPOTLIGHT POPUP MODAL */}
      {selectedSpotlightPet && (
        <div className="fixed inset-0 bg-[#063B3F]/40 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-fade-in text-left">
            
            {/* Modal Header */}
            <div className="py-4 px-6 flex justify-between items-center bg-[#063B3F] shrink-0 text-white">
              <div className="flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-[#E06F47]" />
                <h3 className="text-sm font-black uppercase tracking-widest">Brave Patient Recovery Case</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSpotlightPet(null)}
                className="text-white hover:text-white/80 cursor-pointer transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1 custom-scrollbar space-y-6">
              
              {/* Pet Overview Header block */}
              <div className="flex flex-col md:flex-row gap-6 border-b border-slate-100 pb-5">
                <div className="w-full md:w-1/3 aspect-[4/3] rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
                  <img src={selectedSpotlightPet.image} className="w-full h-full object-cover" alt={selectedSpotlightPet.name} />
                </div>
                <div className="flex-1 space-y-2.5">
                  <span className="px-2.5 py-0.5 rounded-full text-[9px] text-[#E06F47] bg-[#E06F47]/5 border border-[#E06F47]/15 font-black uppercase tracking-wider block w-fit">
                    {selectedSpotlightPet.petType} Patient
                  </span>
                  <h4 className="font-black text-[#063B3F] text-lg leading-tight uppercase tracking-tight">
                    {selectedSpotlightPet.title}
                  </h4>
                  <p className="text-xs text-[#E06F47] font-bold italic leading-relaxed">
                    "{selectedSpotlightPet.subtitle}"
                  </p>
                  
                  <div className="grid grid-cols-2 gap-4 pt-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <div>
                      <span className="text-slate-400 block font-semibold">Diagnosis / Condition</span>
                      <span className="text-[#063B3F] font-black">{selectedSpotlightPet.condition}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-semibold">Procedures Performed</span>
                      <span className="text-[#063B3F] font-black">{selectedSpotlightPet.procedures}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Initial & Surgical Findings Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Initial Findings */}
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col space-y-3">
                  <div className="flex items-center gap-1.5 border-b border-slate-200/50 pb-2">
                    <span className="w-2 h-2 rounded-full bg-[#E06F47]"></span>
                    <span className="text-[10px] text-[#063B3F] font-black uppercase tracking-wider">Initial Findings</span>
                  </div>
                  {selectedSpotlightPet.initialFindingsImg ? (
                    <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                      <img 
                        src={selectedSpotlightPet.initialFindingsImg} 
                        className="w-full h-full object-cover animate-fade-in" 
                        alt="Initial Findings" 
                      />
                    </div>
                  ) : (
                    <div className="aspect-[4/3] rounded-xl bg-slate-200/50 border border-slate-200/60 flex flex-col items-center justify-center p-4 text-center">
                      <Activity className="w-6 h-6 text-slate-400 mb-2" />
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Clinical Diagnostic Scan</span>
                      <span className="text-[8px] text-slate-400 font-semibold italic mt-0.5">X-Ray / Ultrasound unavailable</span>
                    </div>
                  )}
                  {selectedSpotlightPet.initialFindingsDesc && (
                    <p className="text-[11px] text-slate-600 font-semibold leading-relaxed">
                      {selectedSpotlightPet.initialFindingsDesc}
                    </p>
                  )}
                </div>

                {/* Surgical Findings */}
                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-col space-y-3">
                  <div className="flex items-center gap-1.5 border-b border-slate-200/50 pb-2">
                    <span className="w-2 h-2 rounded-full bg-[#063B3F]"></span>
                    <span className="text-[10px] text-[#063B3F] font-black uppercase tracking-wider">Surgical Findings</span>
                  </div>
                  {selectedSpotlightPet.surgicalFindingsImg ? (
                    <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                      <img 
                        src={selectedSpotlightPet.surgicalFindingsImg} 
                        className="w-full h-full object-cover animate-fade-in" 
                        alt="Surgical Findings" 
                      />
                    </div>
                  ) : (
                    <div className="aspect-[4/3] rounded-xl bg-slate-200/50 border border-slate-200/60 flex flex-col items-center justify-center p-4 text-center">
                      <Heart className="w-6 h-6 text-slate-400 mb-2" />
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Intra-Operative Result</span>
                      <span className="text-[8px] text-slate-400 font-semibold italic mt-0.5">Surgical photo unavailable</span>
                    </div>
                  )}
                  {selectedSpotlightPet.surgicalFindingsDesc && (
                    <p className="text-[11px] text-slate-600 font-semibold leading-relaxed">
                      {selectedSpotlightPet.surgicalFindingsDesc}
                    </p>
                  )}
                </div>
              </div>

              {/* Case Story Paragraphs */}
              <div className="space-y-2">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Case History & Surgical Intervention</span>
                <div className="bg-slate-50/50 border border-slate-100/60 rounded-2xl p-5">
                  <p className="text-slate-700 text-xs leading-relaxed font-medium whitespace-pre-wrap">
                    {selectedSpotlightPet.content}
                  </p>
                </div>
              </div>

              {/* Health Reminders Box */}
              {selectedSpotlightPet.reminder && (
                <div className="space-y-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Clinical Reminders & Recovery Outcome</span>
                  <div className="bg-[#FDF2EC] border border-[#E06F47]/15 rounded-2xl p-5 flex items-start gap-3">
                    <Activity className="w-5 h-5 text-[#E06F47] shrink-0 mt-0.5" />
                    <p className="text-slate-700 text-xs leading-relaxed font-medium whitespace-pre-wrap">
                      {selectedSpotlightPet.reminder}
                    </p>
                  </div>
                </div>
              )}

              {/* Thank you note */}
              {selectedSpotlightPet.footerNote && (
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-center font-bold text-xs text-[#063B3F]">
                  {selectedSpotlightPet.footerNote}
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 shrink-0 flex justify-end">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setSelectedSpotlightPet(null)}
                className="rounded-xl px-5 font-black uppercase tracking-wider text-xs"
              >
                Close Case Details
              </Button>
            </div>

          </div>
        </div>
      )}

      {/* MULTI-STEP BOOKING WIZARD MODAL DIALOG - Centered and set to a fixed height of 560px to prevent jumping */}
      {showBookingModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/35 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 overflow-hidden flex flex-col relative font-sans h-[560px] max-h-[90vh]">

            {/* Modal Header (Fixed) */}
            <div className="border-b border-slate-100 p-5 flex justify-between items-center relative shrink-0">
              <button
                type="button"
                onClick={() => setShowBookingModal(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1 cursor-pointer"
                aria-label="Close booking modal"
              >
                <X className="w-5 h-5 stroke-[2.5]" />
              </button>
              <h3 className="text-sm font-black text-[#063B3F] tracking-widest uppercase mx-auto">
                Book appointment
              </h3>
            </div>

            {/* Steps Progress Bar Indicator (Fixed) */}
            <div className="w-full px-6 py-2.5 bg-slate-50/50 border-b border-slate-100 shrink-0">
              <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden relative">
                <div
                  className="absolute left-0 top-0 h-full bg-[#E06F47] transition-all duration-300 rounded-full"
                  style={{
                    width: `${(bookingStep / 9) * 100}%`
                  }}
                />
              </div>
            </div>

            {/* Scrollable Step Contents Wrapper */}
            <div className="flex-grow overflow-y-auto p-6 md:p-8 space-y-6">

              {/* Step 1: Select Pet */}
              {bookingStep === 1 && (
                <div className="space-y-6">
                  <h4 className="text-base font-black text-[#063B3F] text-center tracking-tight leading-snug">
                    For which pet are you booking this appointment?
                  </h4>

                  <div className="space-y-4 w-full">
                    <button
                      type="button"
                      onClick={() => setSelectedPet('Akaka')}
                      className={`w-full py-4 px-5 border-2 rounded-2xl text-left font-black text-xs uppercase tracking-wider transition-all flex items-center justify-between cursor-pointer ${selectedPet === 'Akaka'
                          ? 'border-[#063B3F] bg-[#063B3F]/5 text-[#063B3F]'
                          : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-white'
                        }`}
                    >
                      <span>Akaka</span>
                      <span className="text-[9px] bg-[#E06F47] text-white px-2 py-0.5 rounded-md font-black uppercase tracking-wider">Existing Pet</span>
                    </button>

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
                    <h4 className="text-base font-black text-[#063B3F] tracking-tight">
                      New pet details
                    </h4>
                    <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                      Please complete the fields below.
                    </p>
                  </div>

                  <div className="space-y-4 w-full">
                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                        Name
                      </label>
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
                      <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                        Type of animal
                      </label>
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

              {/* Step 3: Reason for Appointment */}
              {bookingStep === 3 && (
                <div className="space-y-5 text-left">
                  <div className="space-y-1">
                    <h4 className="text-base font-black text-[#063B3F] tracking-tight leading-tight">
                      Briefly describe the reason for your appointment.
                    </h4>
                    <p className="text-xs text-slate-400 font-semibold leading-relaxed">
                      This ensures the shop is well-prepared with the necessary resources and staff for your appointment.
                    </p>
                  </div>

                  <div className="space-y-2 w-full">
                    <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                      Reason for appointment
                    </label>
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
                    <p className="text-[10px] text-slate-400 font-semibold italic">
                      Example: Annual check-up, feeling sick, routine vaccination
                    </p>
                    {modalErrors.reason && (
                      <p className="text-[10px] text-red-500 font-semibold px-1">{modalErrors.reason}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Step 4: Choose Service */}
              {bookingStep === 4 && (
                <div className="space-y-5 text-left">
                  <div className="space-y-1">
                    <h4 className="text-base font-black text-[#063B3F] tracking-tight">
                      Choose the service you would like to book.
                    </h4>
                    <p className="text-xs text-slate-400 font-semibold leading-relaxed">
                      If you're uncertain, feel free to leave the chosen service as it is.
                    </p>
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

              {/* Step 5: Preferred Practitioner */}
              {bookingStep === 5 && (
                <div className="space-y-5 text-left">
                  <div className="space-y-1">
                    <h4 className="text-base font-black text-[#063B3F] tracking-tight">
                      Choose your preferred practitioner.
                    </h4>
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

              {/* Step 6: Preferred Schedule */}
              {bookingStep === 6 && (
                <div className="space-y-5 text-left">
                  <div className="space-y-1">
                    <h4 className="text-base font-black text-[#063B3F] tracking-tight">
                      Choose your preferred schedule.
                    </h4>
                    <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
                      Displaying schedule in Philippine Standard Time (PST, GMT+8)
                    </p>
                  </div>

                  {/* Interactive Month Calendar Grid */}
                  <div className="border border-slate-100 rounded-2xl p-4 bg-[#FCFBFA] w-full">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-xs font-black text-[#063B3F] uppercase tracking-wider">
                        {currentMonth} {currentYear}
                      </span>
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
                          className="p-1 rounded-lg transition-colors text-slate-400 hover:text-[#063B3F] hover:bg-slate-100 cursor-pointer"
                          aria-label="Previous month"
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
                          className="p-1 rounded-lg transition-colors text-slate-400 hover:text-[#063B3F] hover:bg-slate-100 cursor-pointer"
                          aria-label="Next month"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Weekdays Row */}
                    <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-black text-slate-400 uppercase mb-2">
                      <span>Su</span>
                      <span>Mo</span>
                      <span>Tu</span>
                      <span>We</span>
                      <span>Th</span>
                      <span>Fr</span>
                      <span>Sa</span>
                    </div>

                    {/* Days grid */}
                    <div className="grid grid-cols-7 gap-1">
                      {calendarDays.map((day, idx) => {
                        if (day.dayNumber === null) {
                          return <div key={`empty-${idx}`} />;
                        }

                        const isSelected = selectedCalendarDay === day.dayNumber;
                        return (
                          <button
                            key={`day-${day.dayNumber}`}
                            type="button"
                            disabled={day.isPast}
                            onClick={() => setSelectedCalendarDay(day.dayNumber)}
                            className={`h-7 rounded-lg flex items-center justify-center text-xs transition-all ${day.isPast
                                ? 'text-slate-200 cursor-not-allowed font-semibold'
                                : isSelected
                                  ? 'bg-[#E06F47] text-white font-black shadow-md'
                                  : 'text-[#063B3F] hover:bg-slate-100 font-bold cursor-pointer'
                              }`}
                          >
                            {day.dayNumber}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Custom styled time dropdown */}
                  <div className="space-y-2 w-full relative">
                    <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                      Available Time Slots (24/7)
                    </label>

                    <button
                      type="button"
                      onClick={() => setShowTimeDropdown(prev => !prev)}
                      className="w-full bg-white border border-slate-200 text-[#063B3F] rounded-xl px-4 py-3 text-xs font-black uppercase tracking-wider focus:outline-none focus:border-[#063B3F] transition-all flex justify-between items-center cursor-pointer"
                    >
                      <span>{bookingTimeSlot}</span>
                      <ChevronRight className={`w-4 h-4 text-slate-400 transition-transform ${showTimeDropdown ? 'rotate-90' : ''}`} />
                    </button>

                    {showTimeDropdown && (
                      <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-100 rounded-xl shadow-xl max-h-40 overflow-y-auto z-50 py-1 border-t-0 rounded-t-none">
                        {hourlySlots.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => {
                              setBookingTimeSlot(slot);
                              setShowTimeDropdown(false);
                            }}
                            className={`w-full text-left px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-colors hover:bg-slate-50 cursor-pointer ${bookingTimeSlot === slot ? 'text-[#E06F47] bg-[#E06F47]/5 font-black' : 'text-slate-700'
                              }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Step 7: Provide Contact Details */}
              {bookingStep === 7 && (
                <div className="space-y-5 text-left animate-fade-in">
                  <div className="space-y-1">
                    <h4 className="text-base font-black text-[#063B3F] tracking-tight leading-tight">
                      Provide your contact details in case the shop needs to contact you.
                    </h4>
                  </div>

                  <div className="space-y-4 w-full">

                    {/* Phone field */}
                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                        Phone number
                      </label>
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

                    {/* Checkbox */}
                    <label className="flex items-center gap-3.5 cursor-pointer pt-2 select-none">
                      <input
                        type="checkbox"
                        checked={updateProfileWithPhone}
                        onChange={(e) => setUpdateProfileWithPhone(e.target.checked)}
                        className="w-4 h-4 text-[#063B3F] border-slate-300 rounded focus:ring-[#063B3F] cursor-pointer"
                      />
                      <span className="text-xs font-bold text-slate-600">
                        Update my profile with this phone number.
                      </span>
                    </label>
                  </div>
                </div>
              )}

              {/* Step 8: Confirmation details checking - Made text larger and more spacious */}
              {bookingStep === 8 && (
                <div className="space-y-5 text-left animate-fade-in">
                  <div className="space-y-1">
                    <h4 className="text-base font-black text-[#063B3F] tracking-tight">
                      Are these details correct?
                    </h4>
                  </div>

                  <div className="border border-slate-100 rounded-2xl p-6 bg-[#FCFBFA] space-y-6">
                    {/* Row 1: Clinic details */}
                    <div className="flex gap-4 items-start">
                      <div className="w-10 h-10 rounded-full bg-[#063B3F]/10 flex items-center justify-center text-[#063B3F] shrink-0">
                        <MapPin className="w-5 h-5" />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Clinic Location</p>
                        <p className="text-sm font-black text-[#063B3F] uppercase tracking-wider">Pawmera Animal Clinic</p>
                        <p className="text-xs text-slate-500 font-bold">Blk. 2B Lot 55, Landmass Park Subdivision, Tanza, 4108 Cavite</p>
                      </div>
                    </div>

                    {/* Row 2: Date details */}
                    <div className="flex gap-4 items-start">
                      <div className="w-10 h-10 rounded-full bg-[#063B3F]/10 flex items-center justify-center text-[#063B3F] shrink-0">
                        <CalendarIcon className="w-5 h-5" />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Selected Schedule</p>
                        <p className="text-sm font-black text-[#063B3F] uppercase tracking-wider">
                          {currentMonth} {selectedCalendarDay}, {currentYear}
                        </p>
                        <p className="text-xs text-[#E06F47] font-black uppercase tracking-wider">{bookingTimeSlot}</p>
                      </div>
                    </div>

                    {/* Row 3: Practitioner details */}
                    <div className="flex gap-4 items-start">
                      <div className="w-10 h-10 rounded-full bg-[#063B3F]/10 flex items-center justify-center text-[#063B3F] shrink-0">
                        <User className="w-5 h-5" />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Assigned Doctor & Service</p>
                        <p className="text-sm font-black text-[#063B3F] uppercase tracking-wider">{preferredPractitioner}</p>
                        <p className="text-xs text-slate-500 font-bold">{bookingService}, Day</p>
                      </div>
                    </div>

                    {/* Row 4: Price Info */}
                    <div className="flex gap-4 items-start">
                      <div className="w-10 h-10 rounded-full bg-[#063B3F]/10 flex items-center justify-center text-[#063B3F] shrink-0">
                        <DollarSign className="w-5 h-5" />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Consultation Pricing</p>
                        <p className="text-sm font-black text-emerald-600 uppercase tracking-wider">Pricing details</p>
                        <p className="text-xs text-slate-500 font-semibold leading-relaxed">Price subject to change based on actual services that will be received</p>
                      </div>
                    </div>

                    {/* Row 5: Pet details */}
                    <div className="flex gap-4 items-start">
                      <div className="w-10 h-10 rounded-full bg-[#063B3F]/10 flex items-center justify-center text-[#063B3F] shrink-0">
                        <PawPrint className="w-5 h-5" />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Patient Pet & Symptoms</p>
                        <p className="text-sm font-black text-[#063B3F] uppercase tracking-wider">{selectedPet === 'Akaka' ? 'Akaka' : newPetName}</p>
                        <p className="text-xs text-slate-500 font-bold italic">"{bookingReason}"</p>
                      </div>
                    </div>

                    {/* Row 6: Contact Email */}
                    <div className="flex gap-4 items-start">
                      <div className="w-10 h-10 rounded-full bg-[#063B3F]/10 flex items-center justify-center text-[#063B3F] shrink-0">
                        <Mail className="w-5 h-5" />
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Registered Contact info</p>
                        <p className="text-sm font-black text-[#063B3F]">{user?.email || 'kylezkiex09@gmail.com'}</p>
                        <p className="text-xs text-slate-500 font-bold">{contactPhone}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 9: Final waiting for approval timeline - Made text larger and more spacious */}
              {bookingStep === 9 && (
                <div className="space-y-5 text-left animate-fade-in">

                  {/* Warning/Alert box */}
                  <div className="bg-[#EBF7FC] border border-[#BCE1F2] rounded-xl p-4.5 flex gap-3.5 text-xs text-[#2A7596] font-bold leading-relaxed">
                    <AlertCircle className="w-5 h-5 shrink-0 text-[#2A7596]" />
                    <div>
                      <p>Your appointment is not approved yet. To check the latest status, view the appointment details page. Thank you for your patience.</p>
                    </div>
                  </div>

                  <div className="space-y-1 pt-1">
                    <h4 className="text-base font-black text-[#063B3F] tracking-tight">
                      Appointment at Pawmera Animal Clinic
                    </h4>
                  </div>

                  <div className="border border-slate-100 rounded-2xl p-6 bg-[#FCFBFA] space-y-6 text-sm font-bold text-slate-600">

                    {/* Time slot row */}
                    <div className="flex gap-3.5 items-center text-sm font-black text-[#063B3F]">
                      <CalendarIcon className="w-5 h-5 text-slate-400" />
                      <span className="uppercase tracking-wider">{currentMonth} {selectedCalendarDay}, {currentYear} at {bookingTimeSlot}</span>
                    </div>

                    {/* Timeline status list */}
                    <div className="space-y-7 relative pl-6 border-l-2 border-slate-100 ml-3">

                      {/* Step A: Submitted */}
                      <div className="relative">
                        <div className="absolute -left-[30px] top-0.5 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                        <div className="space-y-0.5">
                          <p className="font-black text-[#063B3F] text-sm">Submitted</p>
                          <p className="text-xs text-slate-500 font-semibold leading-relaxed">You have successfully submitted your appointment request.</p>
                        </div>
                      </div>

                      {/* Step B: Awaiting shop's approval */}
                      <div className="relative">
                        <div className="absolute -left-[30px] top-0.5 w-5 h-5 rounded-full bg-amber-500 flex items-center justify-center text-white text-[10px] font-black">
                          !
                        </div>
                        <div className="space-y-0.5">
                          <p className="font-black text-[#063B3F] text-sm">Awaiting shop's approval</p>
                          <p className="text-xs text-slate-500 font-semibold leading-relaxed">The shop is currently reviewing your appointment details.</p>
                        </div>
                      </div>

                      {/* Step C: Approved */}
                      <div className="relative opacity-60">
                        <div className="absolute -left-[30px] top-0.5 w-5 h-5 rounded-full border-2 border-slate-300 bg-white flex items-center justify-center text-slate-400 text-[10px] font-black">

                        </div>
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

            {/* Modal Footer (Fixed bottom action buttons) */}
            <div className="border-t border-slate-100 p-5 bg-white flex justify-end gap-3 shrink-0">

              {/* Back Button */}
              {bookingStep > 1 && bookingStep < 9 && (
                <button
                  type="button"
                  onClick={() => {
                    if (bookingStep === 2) setBookingStep(1);
                    else if (bookingStep === 3) {
                      if (selectedPet && selectedPet !== 'New pet') setBookingStep(1);
                      else setBookingStep(2);
                    }
                    else setBookingStep(bookingStep - 1);
                  }}
                  className="px-6 py-2.5 border border-slate-200 hover:bg-slate-50 text-xs font-black uppercase tracking-wider text-slate-500 rounded-xl cursor-pointer"
                >
                  {bookingStep === 8 ? 'No, go back' : 'Go back'}
                </button>
              )}

              {/* Action/Submit Button */}
              {bookingStep === 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setShowBookingModal(false)}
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
                  onClick={() => setShowBookingModal(false)}
                  className="w-full py-3.5 bg-[#063B3F] hover:bg-[#063B3F]/90 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-[#063B3F]/10 cursor-pointer"
                >
                  Close & return to Home
                </button>
              )}

            </div>

          </div>
        </div>
      )}

      {/* PROMO DETAILS VIEW MODAL (CvSU News & Updates Style) */}
      {showPromoModal && (
        <div className="fixed inset-0 bg-[#063B3F]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] shadow-2xl border border-slate-100 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-fade-in">
            
            {/* Modal Header */}
            <div className="py-4 px-6 flex justify-between items-center bg-[#063B3F] shrink-0">
              <h3 className="text-sm font-black text-white uppercase tracking-widest">Promo Deals</h3>
              <button
                type="button"
                onClick={() => setShowPromoModal(false)}
                className="text-white hover:text-white/80 cursor-pointer transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto flex-1 custom-sidebar-scrollbar flex flex-col text-left">
              
              {/* Event Date badge */}
              <div className="bg-sky-50 text-sky-700 border border-sky-100/50 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider w-fit flex items-center gap-1.5 select-none mb-3">
                <CalendarIcon className="w-3.5 h-3.5" />
                Promo Date Starts: {formatReadableDate(settings.promoStartDate)}
              </div>

              {/* Title */}
              <h1 className="text-xl md:text-2xl font-black text-[#063B3F] tracking-tight leading-tight mb-4 uppercase">
                {settings.promoTitle}
              </h1>

              {/* Separator */}
              <div className="border-t border-slate-100 mb-6" />

              {/* Promo description text with pre-wrap support for custom lists and emoji */}
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 md:p-6 mb-2">
                <p className="text-slate-600 text-xs sm:text-sm font-semibold leading-relaxed whitespace-pre-wrap">
                  {settings.promoModalDescription}
                </p>
              </div>

            </div>

            {/* Modal Footer CTA */}
            <div className="p-6 border-t border-slate-100 bg-white shrink-0">
              <button
                type="button"
                onClick={() => {
                  setShowPromoModal(false);
                  if (token) {
                    const emailCheck = user?.email || localStorage.getItem('bookingEmail');
                    if (emailCheck === 'kylezkiex09@gmail.com') {
                      setBookingStep(1);
                      setSelectedPet(null);
                    } else {
                      setBookingStep(2);
                      setSelectedPet('New pet');
                    }
                    setShowBookingModal(true);
                  } else {
                    navigate('/login?from=book');
                  }
                }}
                className="w-full bg-[#E06F47] hover:bg-[#d15f3a] text-white py-3.5 rounded-xl text-xs font-black uppercase tracking-wider shadow-lg shadow-[#E06F47]/10 cursor-pointer text-center select-none duration-250 transition-colors"
              >
                Book Appointment Now
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default Homepage;
