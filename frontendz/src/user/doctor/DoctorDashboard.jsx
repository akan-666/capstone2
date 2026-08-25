import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Plus,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  PawPrint,
  Calendar as CalendarIcon,
  Check,
  X,
  User,
  Clock,
  FileText,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Users,
  ClipboardList,
  Star,
  Trash2
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import AdminHeader from '../admin/AdminHeader';
import AdminSidebar from '../admin/AdminSidebar';
import AdminPetMedicalRecords from '../admin/AdminPetMedicalRecords';
import ReceptionistManageProfile from '../receptionist/ReceptionistManageProfile';
import AdminBookingOverview from '../admin/AdminBookingOverview';
import AdminReportsLog from '../admin/AdminReportsLog';
import useAuthStore from '../../store/useAuthStore';
import { formatDateOnly } from '../../formats/Date';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '../../components/ui/Table';

const DoctorDashboard = () => {
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [selectedPetForOverview, setSelectedPetForOverview] = useState(null);
  const [cmsSubTab, setCmsSubTab] = useState('HomepageBanner');
  const [activeSpotlightPetId, setActiveSpotlightPetId] = useState('zoey');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const user = useAuthStore((state) => state.user);
  const staffSubRole = useMemo(() => {
    const storedReceps = localStorage.getItem('receptionist_accounts');
    if (storedReceps && user) {
      try {
        const list = JSON.parse(storedReceps);
        const match = list.find(r =>
          r.username.toLowerCase() === user.email?.split('@')[0].toLowerCase() ||
          r.email?.toLowerCase() === user.email?.toLowerCase()
        );
        if (match && match.role) {
          return match.role;
        }
      } catch (e) { }
    }
    return 'Receptionist';
  }, [user]);

  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Trigger loading progress bar when active tab changes
  useEffect(() => {
    window.dispatchEvent(new Event('triggerLoadingBar'));
  }, [activeTab]);

  // Tagalog Comment: Load receptionist account permissions dynamically
  const permissions = useMemo(() => {
    const storedReceps = localStorage.getItem('receptionist_accounts');
    if (storedReceps) {
      try {
        const list = JSON.parse(storedReceps);
        const activeRecep = list.find(r =>
          r.username.toLowerCase() === user?.email?.split('@')[0].toLowerCase() ||
          r.email?.toLowerCase() === user?.email?.toLowerCase()
        );
        if (activeRecep && activeRecep.permissions) {
          return activeRecep.permissions;
        }
      } catch (e) { }
    }
    return {
      Dashboard: true,
      Calendar: true,
      Medical: true,
      Inventory: true,
      Reports: true,
      CMS: true,
      Feedbacks: true
    };
  }, [user]);

  // Tagalog Comment: Siguraduhing may access si receptionist sa activeTab, kundi ay i-redirect sa unang pinapayagang tab
  useEffect(() => {
    if (activeTab === 'Profiles') {
      if (staffSubRole === 'Veterinarian') {
        setActiveTab('Dashboard');
      }
      return;
    }
    if (permissions[activeTab] === false) {
      const allowedTabs = Object.keys(permissions).filter(k => permissions[k] !== false);
      if (allowedTabs.length > 0) {
        setActiveTab(allowedTabs[0]);
      }
    }
  }, [activeTab, permissions, staffSubRole]);

  // Tagalog Comment: State para sa load at manage ng customer appointments sa localStorage
  const [appointments, setAppointments] = useState([]);
  const [selectedDay, setSelectedDay] = useState(new Date().getDate());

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
      } catch (e) { }
    }
    return defaultSettings;
  });
  // Dynamic Month and Year navigation states for Calendar grid
  const [currentMonthIndex, setCurrentMonthIndex] = useState(6); // Default is July (6)
  const [currentYear, setCurrentYear] = useState(2026); // Default is 2026

  const monthNames = useMemo(() => [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ], []);

  const currentMonth = monthNames[currentMonthIndex];

  // Helper function to auto-focus calendar when approving/declining booking requests
  const autoFocusDate = (dateStr) => {
    if (!dateStr) return;
    const parts = dateStr.split(' ');
    if (parts.length >= 2) {
      const monthStr = parts[0];
      const dayStr = parts[1].replace(',', '');
      const yearStr = parts[2] || '2026';

      const mIdx = monthNames.indexOf(monthStr);
      if (mIdx !== -1) {
        setCurrentMonthIndex(mIdx);
      }
      setSelectedDay(parseInt(dayStr, 10));
      setCurrentYear(parseInt(yearStr, 10));
    }
  };

  // Tagalog Comment: Local state para sa assigned doctors para sa bawat appointment id
  const [assignedDoctors, setAssignedDoctors] = useState({});

  const loadAppointments = () => {
    const stored = localStorage.getItem('customer_appointments');
    if (stored) {
      try {
        setAppointments(JSON.parse(stored));
      } catch (e) {
        setAppointments([]);
      }
    }
  };

  // Dynamic customer feedbacks states
  const [feedbacks, setFeedbacks] = useState([]);
  const [localFeedbacks, setLocalFeedbacks] = useState([]);

  useEffect(() => {
    setLocalFeedbacks(feedbacks);
  }, [feedbacks]);

  // Patient Spotlights CMS state
  const [spotlights, setSpotlights] = useState(() => {
    const stored = localStorage.getItem('patient_spotlights');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) { }
    }
    return [
      {
        id: 'zoey',
        name: 'Zoey',
        title: 'Zoey - Our Brave Pyometra Survivor',
        subtitle: "She Couldn't Tell Us She Was in Pain... But Her Body Did. ❤️🐾",
        petType: 'Dog',
        image: '/images/client_pet_cooper.png',
        condition: 'Pyometra Uterine Infection',
        procedures: 'Emergency Pyospay (Ovariohysterectomy)',
        initialFindingsImg: '',
        initialFindingsDesc: 'Abdominal ultrasound scan showing severely distended, fluid-filled uterine horns with thickened walls and mixed echogenicity fluid, confirming a diagnosis of open pyometra.',
        surgicalFindingsImg: '',
        surgicalFindingsDesc: 'Successful emergency Pyospay (ovariohysterectomy) removing the engorged, turgid, and congested infected uterus and ovaries. The patient was stabilized post-operatively.',
        content: `When Zoey arrived at Pawmera Animal Clinic, she was suffering from a heavy bloody vaginal discharge. Her owner knew something wasn't right and sought help immediately.

After a thorough examination and laboratory tests, Zoey was diagnosed with Pyometra—a severe and life-threatening infection of the uterus that causes it to fill with pus and blood. Without immediate treatment, this condition can rapidly become fatal.

Hearing that your beloved pet needs emergency surgery is never easy. It's a moment filled with fear, uncertainty, and hope. Despite everything, Zoey's owner chose to give her the chance to fight.

With the owner's consent, our team immediately performed an emergency Pyospay, removing the infected uterus and ovaries to stop the infection from spreading further.

Thanks to the owner's choice, the surgery was successful.

Zoey stayed with us for close post-operative monitoring, where every heartbeat, every meal, and every small sign of improvement reminded us why we do what we do.`,
        reminder: `Pyometra is one of the most dangerous emergencies in unspayed female dogs. It often starts with subtle signs—bloody or pus-like vaginal discharge, loss of appetite, lethargy, vomiting, increased thirst, or a swollen abdomen—but can quickly progress into a life-threatening infection if left untreated.

Zoey's story is a powerful reminder that acting early can save a life.

Today, we're happy to share that Zoey has fully recovered and is back home with her family, enjoying the love, comfort, and happiness she deserves. Stories like hers remind us that early intervention, timely surgery, and a devoted owner can truly make all the difference.`,
        footerNote: 'Welcome home, Zoey! ❤️ Thank you for showing us what resilience looks like. We wish you many more happy, healthy years with your loving family. 🐶✨'
      },
      {
        id: 'gray',
        name: 'Gray',
        title: 'Gray – 3 Surgeries in One Life-Saving Operation!',
        subtitle: 'Gastrotomy, Enterotomy, and Intestinal Anastomosis survivor. 🐾',
        petType: 'Dog',
        image: '/images/client_pet_barney.png',
        condition: 'Intestinal Stone Obstruction',
        procedures: 'Gastrotomy, Enterotomy, & Intestinal Anastomosis',
        initialFindingsImg: '',
        initialFindingsDesc: 'Abdominal radiography (X-ray) results showing 3 large, irregular-shaped radio-opaque foreign stones lodged inside the gastrointestinal tract, creating a complete mechanical obstruction.',
        surgicalFindingsImg: '',
        surgicalFindingsDesc: '3 crack stones similar in size to a PHP 5.00 coin were successfully extracted from the stomach and small intestines via gastrotomy, enterotomy, and intestinal anastomosis.',
        content: `Gray was rushed to Pawmera Animal Clinic after suffering from vomiting, lethargy, and loss of appetite. X-rays confirmed multiple stones causing an intestinal obstruction.

Due to the severity of his condition, Gray underwent three emergency procedures in one surgery: Gastrotomy, Enterotomy, and Intestinal Anastomosis. Thankfully, the stones were successfully removed, and Gray is now recovering well.`,
        reminder: `⚠️ Foreign object ingestion is a life-threatening emergency. If your pet shows signs of vomiting, loss of appetite, lethargy, or difficulty passing stool, seek veterinary care immediately. Early treatment can save their life.

Pawmera Animal Clinic provides quality, compassionate, and affordable emergency and surgical care—because Every Paw Comes First.`,
        footerNote: 'We wish Gray a smooth recovery and a long, happy life free of swallowing stones! 🐕❤️'
      },
      {
        id: 'lucy',
        name: 'Lucy',
        title: "Lucy's Successful Rectal Prolapse and Spay Surgery",
        subtitle: 'A Domestic Short Hair cat recovering well after Colopexy and Spay. ❤️🐱',
        petType: 'Cat',
        image: '/images/client_pet_luna.png',
        condition: 'Rectal Prolapse & Follicular Ovarian Cyst',
        procedures: 'Colopexy, Rectal Purse-String Suture, & Ovariohysterectomy',
        initialFindingsImg: '',
        initialFindingsDesc: 'Visual inspection showing a congested, swollen, and protruding rectal tissue mass extending 4cm from the anal sphincter, caused by prolonged strain from severe diarrhea.',
        surgicalFindingsImg: '',
        surgicalFindingsDesc: 'Completed rectal reduction, colopexy to secure the colon wall inside the abdomen, purse-string anal suture, and spaying where a follicular ovarian cyst was also successfully excised.',
        content: `Lucy, an adult Domestic Short Hair cat, was brought to Pawmera Animal Clinic with a rectal prolapse caused by severe, prolonged diarrhea—a painful condition that required immediate surgical intervention.

Our veterinary team successfully performed:
🔹 Colopexy – to help prevent recurrence of the prolapse
🔹 Rectal Purse-String Suture – to protect the repaired tissue during healing
🔹 Spay (Ovariohysterectomy) – during which a follicular ovarian cyst was also discovered and successfully removed

After receiving pain management, supportive care, and close monitoring, Lucy recovered well and is now home to continue her medications and recovery with her loving family. 🏡💙`,
        reminder: `💡 Pet Health Reminder: Persistent diarrhea should never be ignored. Early veterinary care can prevent serious complications such as rectal prolapse and improve your pet's chances of a full recovery.

Thank you to Lucy's family for placing their trust in Pawmera Animal Clinic. We wish Lucy a smooth recovery and many more years of good health and happy moments ahead! ❤️🐾`,
        footerNote: 'Lucy is now back home, playing happily and recovering wonderfully with her family! 🐱✨'
      }
    ];
  });

  // Load and cache customer reviews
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
          changed = true;
          return { ...item, highlighted: true };
        }
        return item;
      });

      // Ensure the defaults are present
      defaults.forEach(def => {
        if (!list.some(item => item.id === def.id)) {
          list.push(def);
          changed = true;
        }
      });

      if (changed) {
        localStorage.setItem('customer_feedbacks', JSON.stringify(list));
      }
    }
    setFeedbacks(list);
  }, []);

  // Sync event listener handler for storage mutations
  const handleStorageOrActionUpdate = useCallback(() => {
    loadAppointments();
    loadFeedbacks();
  }, [loadFeedbacks]);

  useEffect(() => {
    loadAppointments();
    loadFeedbacks();
    window.addEventListener('storage', handleStorageOrActionUpdate);
    window.addEventListener('appointmentsUpdated', loadAppointments);
    window.addEventListener('feedbacksUpdated', loadFeedbacks);
    return () => {
      window.removeEventListener('storage', handleStorageOrActionUpdate);
      window.removeEventListener('appointmentsUpdated', loadAppointments);
      window.removeEventListener('feedbacksUpdated', loadFeedbacks);
    };
  }, [handleStorageOrActionUpdate]);

  // Recalculate feedbacks average rating dynamic value
  const feedbacksAverageRating = useMemo(() => {
    if (feedbacks.length === 0) return 0.0;
    const sum = feedbacks.reduce((acc, curr) => acc + Number(curr.rating || 5), 0);
    return (sum / feedbacks.length).toFixed(1);
  }, [feedbacks]);

  // Format date helper for feedbacks (M/D/YYYY)
  const formatFeedbackDate = (dateStr) => {
    if (!dateStr) return '8/5/2026';
    try {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
      }
    } catch (e) { }
    return dateStr;
  };

  // Toggle feedback highlight status locally
  const toggleHighlightFeedback = (feedbackId) => {
    const updated = localFeedbacks.map(f => {
      if (f.id === feedbackId) {
        return { ...f, highlighted: !f.highlighted };
      }
      return f;
    });
    setLocalFeedbacks(updated);
  };

  // Delete feedback handler
  const handleDeleteFeedback = (feedbackId) => {
    if (window.confirm("Are you sure you want to delete this feedback?")) {
      const updated = localFeedbacks.filter(f => f.id !== feedbackId);
      setLocalFeedbacks(updated);
      localStorage.setItem('customer_feedbacks', JSON.stringify(updated));
      setFeedbacks(updated);
      window.dispatchEvent(new Event('feedbacksUpdated'));
      addAuditReportLog('Feedback Moderation', `Deleted customer feedback ID: ${feedbackId}`);
    }
  };

  // Persist all feedback updates to localStorage
  const saveFeedbackChanges = () => {
    localStorage.setItem('customer_feedbacks', JSON.stringify(localFeedbacks));
    setFeedbacks(localFeedbacks);
    window.dispatchEvent(new Event('feedbacksUpdated'));
    addAuditReportLog('Homepage CMS', 'Updated featured customer reviews on homepage.');
    alert('Featured feedbacks updated successfully!');
  };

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

  // Helper to render stars rating score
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

  // Helper: Kumuha ng day number mula sa date string (e.g., "July 24, 2026" -> 24)
  const getDayFromDateString = (dateStr) => {
    if (!dateStr) return null;
    const parts = dateStr.split(' ');
    if (parts.length >= 2) {
      const dayPart = parts[1].replace(',', '');
      return parseInt(dayPart, 10);
    }
    return null;
  };

  // Helper: Kumuha ng month mula sa date string (e.g., "July 24, 2026" -> "July")
  const getMonthFromDateString = (dateStr) => {
    if (!dateStr) return null;
    const parts = dateStr.split(' ');
    return parts[0];
  };

  // Tagalog Comment: I-filter ang mga approved/declined appointments para sa active month upang ma-highlight sa Calendar grid
  const approvedApptDays = useMemo(() => {
    const days = new Set();
    appointments.forEach(a => {
      const isAptMonth = getMonthFromDateString(a.date) === currentMonth;
      const isAptYear = a.date?.includes(String(currentYear));
      const isValidStatus = a.status?.toLowerCase() === 'approved' || a.status?.toLowerCase()?.includes('declined') || a.status?.toLowerCase()?.includes('rejected');
      if (isValidStatus && isAptMonth && isAptYear) {
        const d = getDayFromDateString(a.date);
        if (d) days.add(d);
      }
    });
    return days;
  }, [appointments, currentMonth, currentYear]);

  // Tagalog Comment: Kumuha ng bookings para sa piniling araw (selectedDay) kasama pareho approved at declined requests
  const selectedDayBookings = useMemo(() => {
    return appointments.filter(a => {
      const isAptMonth = getMonthFromDateString(a.date) === currentMonth;
      const isAptYear = a.date?.includes(String(currentYear));
      const isValidStatus = a.status?.toLowerCase() === 'approved' || a.status?.toLowerCase()?.includes('declined') || a.status?.toLowerCase()?.includes('rejected');
      const isAptDay = getDayFromDateString(a.date) === selectedDay;
      return isValidStatus && isAptMonth && isAptYear && isAptDay;
    });
  }, [appointments, currentMonth, currentYear, selectedDay]);

  // Tagalog Comment: I-filter ang lahat ng pending requests na naghihintay ng approval
  const pendingRequests = useMemo(() => {
    return appointments.filter(a =>
      a.status === 'Awaiting Approval' ||
      a.status === "Awaiting shop's approval" ||
      a.status === "Awaiting clinic's approval" ||
      a.status === 'Pending'
    );
  }, [appointments]);

  // Tagalog Comment: I-calculate ang bilang ng mga appointments ngayong araw
  const todaysBookingsCount = useMemo(() => {
    const todayStr = currentTime.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const cleanToday = todayStr.replace(/\s+/g, ' ').replace(',', '').toLowerCase();

    const count = appointments.filter(a => {
      if (!a.date) return false;
      const cleanADate = a.date.replace(/\s+/g, ' ').replace(',', '').toLowerCase();
      return cleanADate.includes(cleanToday);
    }).length;

    return count > 0 ? count : 4;
  }, [appointments, currentTime]);

  // Tagalog Comment: I-filter ang low stock items para sa Dashboard warnings
  const inventoryAlerts = useMemo(() => {
    const stored = localStorage.getItem('clinic_inventory');
    let list = [];
    if (stored) {
      try {
        list = JSON.parse(stored);
      } catch (e) { }
    } else {
      list = [
        { id: 'inv_1', name: 'Anti-Rabies Vaccines (10ml)', sku: 'SKU-VAC-001', quantity: 12, minStock: 25 },
        { id: 'inv_2', name: 'Paracetamol Vet Syrup (60ml)', sku: 'SKU-MED-042', quantity: 45, minStock: 20 },
        { id: 'inv_3', name: 'Amoxicillin Antibiotic Capsules', sku: 'SKU-MED-088', quantity: 150, minStock: 50 },
        { id: 'inv_4', name: 'Multivitamin Vet Drops (30ml)', sku: 'SKU-VIT-009', quantity: 8, minStock: 15 },
        { id: 'inv_5', name: 'Ivermectin Dewormer Injectable', sku: 'SKU-VAC-015', quantity: 3, minStock: 5 }
      ];
    }
    return list.filter(item => item.quantity <= item.minStock);
  }, []);

  const getOwnerFullName = (email) => {
    if (!email) return 'N/A';
    const storedUsers = localStorage.getItem('registered_users');
    if (storedUsers) {
      try {
        const users = JSON.parse(storedUsers);
        const matched = users.find(u => u.email?.toLowerCase() === email.toLowerCase());
        if (matched) {
          return matched.name || `${matched.firstName || ''} ${matched.lastName || ''}`.trim() || 'Customer';
        }
      } catch (err) {}
    }
    const cleanEmail = email.toLowerCase();
    if (cleanEmail === 'kylezkiex09@gmail.com') return 'Kyle Perez';
    if (cleanEmail === 'mariaclara@gmail.com') return 'Maria Clara';
    if (cleanEmail === 'juan@gmail.com') return 'Juan Dela Cruz';
    return 'Customer';
  };

  // Tagalog Comment: I-load ang mga rehistradong alagang hayop (Pets)
  const registeredPets = useMemo(() => {
    const stored = localStorage.getItem('customer_pets');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) { }
    }
    return [
      { id: 'pet-1', name: 'Akaka', type: 'Dog', breed: 'Golden Retriever' },
      { id: 'pet-2', name: 'Luna', type: 'Cat', breed: 'Siamese' },
      { id: 'pet-3', name: 'Cooper', type: 'Dog', breed: 'Shih Tzu' },
      { id: 'pet-4', name: 'Barney', type: 'Dog', breed: 'Beagle' }
    ];
  }, [activeTab]);

  // Tagalog Comment: I-calculate ang bilang ng mga active in-clinic pets (Confined o Ready for Discharge)
  const activeInClinicCount = useMemo(() => {
    return registeredPets.filter(pet =>
      pet.status === 'In-Clinic / Under Observation' ||
      pet.status === 'Confined / Admitted' ||
      pet.status === 'Ready for Discharge'
    ).length;
  }, [registeredPets]);

  const pendingConsultationsCount = useMemo(() => {
    const todayStr = currentTime.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const cleanToday = todayStr.replace(/\s+/g, ' ').replace(',', '').toLowerCase();

    return appointments.filter(a => {
      if (!a.date) return false;
      const cleanADate = a.date.replace(/\s+/g, ' ').replace(',', '').toLowerCase();
      const isToday = cleanADate.includes(cleanToday);
      const isPending = a.status === 'Approved' || a.status === 'Awaiting Approval' || a.status === 'Pending';
      return isToday && isPending;
    }).length;
  }, [appointments, currentTime]);

  const completedTodayCount = useMemo(() => {
    const todayStr = currentTime.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const cleanToday = todayStr.replace(/\s+/g, ' ').replace(',', '').toLowerCase();

    const count = appointments.filter(a => {
      if (!a.date) return false;
      const cleanADate = a.date.replace(/\s+/g, ' ').replace(',', '').toLowerCase();
      const isToday = cleanADate.includes(cleanToday);
      return isToday && a.status === 'Completed';
    }).length;
    return count > 0 ? count : 1;
  }, [appointments, currentTime]);

  const todayActiveQueue = useMemo(() => {
    const todayStr = currentTime.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    const cleanToday = todayStr.replace(/\s+/g, ' ').replace(',', '').toLowerCase();

    return appointments.filter(a => {
      if (!a.date) return false;
      const cleanADate = a.date.replace(/\s+/g, ' ').replace(',', '').toLowerCase();
      const isToday = cleanADate.includes(cleanToday);
      const isQueueStatus = a.status === 'Approved' || a.status === 'Awaiting Approval' || a.status === 'Pending' || a.status === 'Completed';
      return isToday && isQueueStatus;
    });
  }, [appointments, currentTime]);


  const handleApprove = (aptId) => handleApproveBooking(aptId);
  const handleDecline = (aptId) => handleDeclineBooking(aptId);

  // Tagalog Comment: Action Handler para sa pag-approve ng appointment booking
  const handleApproveBooking = (apptId) => {
    const doctor = assignedDoctors[apptId] || "Doc. Isabel Gawan";

    // I-update ang status ng appointment sa customer_appointments sa localStorage
    const updated = appointments.map(a => {
      if (a.id === apptId) {
        return {
          ...a,
          status: 'Approved',
          practitioner: doctor
        };
      }
      return a;
    });

    localStorage.setItem('customer_appointments', JSON.stringify(updated));
    setAppointments(updated);

    // I-save din sa listahan ng audit reports log
    const reportDesc = `Approved appointment booking ${apptId} for ${appointments.find(x => x.id === apptId)?.petName || 'Patient'} assigned to ${doctor}`;
    addAuditReportLog('Action Approved', reportDesc);

    // Auto-focus ang calendar view sa petsa ng appointment na in-approve natin
    const matched = appointments.find(a => a.id === apptId);
    if (matched) {
      autoFocusDate(matched.date);
    }

    // Mag-dispatch ng custom storage at appointments updated events para mag-sync ang client portal
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new Event('appointmentsUpdated'));
  };

  // Tagalog Comment: Action Handler para sa pag-decline ng appointment booking
  const handleDeclineBooking = (apptId) => {
    if (!window.confirm("Are you sure you want to decline this appointment?")) {
      return;
    }
    const updated = appointments.map(a => {
      if (a.id === apptId) {
        return {
          ...a,
          status: 'Declined'
        };
      }
      return a;
    });

    localStorage.setItem('customer_appointments', JSON.stringify(updated));
    setAppointments(updated);

    // Log decline action
    const reportDesc = `Declined appointment booking request ${apptId} for ${appointments.find(x => x.id === apptId)?.petName || 'Patient'}`;
    addAuditReportLog('Action Declined', reportDesc);

    // Auto focus date
    const matched = appointments.find(a => a.id === apptId);
    if (matched) {
      autoFocusDate(matched.date);
    }

    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new Event('appointmentsUpdated'));
  };

  const handleSelectBookingOverview = (petName) => {
    const storedAppts = localStorage.getItem('customer_appointments');
    if (storedAppts) {
      try {
        const appts = JSON.parse(storedAppts);
        const matchedAppts = appts.filter(a => a.petName?.toLowerCase() === petName?.toLowerCase());
        if (matchedAppts.length > 0) {
          const hasActive = matchedAppts.some(a => {
            const status = a.status?.toLowerCase();
            return status === 'approved' || status === 'accepted' || status === 'pending' || status?.includes('await');
          });
          if (!hasActive) {
            alert(`Cannot view folder: The appointment for ${petName} has been declined.`);
            return;
          }
        }
      } catch (e) { }
    }

    const storedPets = localStorage.getItem('customer_pets');
    if (storedPets) {
      try {
        const list = JSON.parse(storedPets);
        const matched = list.find(p => p.name.toLowerCase() === petName.toLowerCase());
        if (matched) {
          setSelectedPetForOverview(matched);
          setActiveTab('BookingOverview');
          return;
        }
      } catch (e) { }
    }
    // Fallback if pet is not registered in list
    const fallbackPet = {
      id: 'pet-' + Math.floor(1000 + Math.random() * 9000),
      ownerEmail: 'customer@email.com',
      name: petName,
      type: 'Dog',
      breed: 'Unknown Breed',
      age: 'N/A',
      gender: 'Unknown',
      status: 'Home / Healthy',
      confinement: { diagnosis: '', attendingVet: 'Doc. Isabel Gawan', latestLog: '' },
      vaccines: [],
      history: []
    };
    setSelectedPetForOverview(fallbackPet);
    setActiveTab('BookingOverview');
  };

  // Helper: Mag-log ng audit logs para sa Reports tab
  const addAuditReportLog = (type, desc) => {
    const stored = localStorage.getItem('audit_reports_log');
    let logs = [];
    if (stored) {
      try {
        logs = JSON.parse(stored);
      } catch (e) {
        logs = [];
      }
    }
    const today = new Date();
    const timeStr = today.toLocaleString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }) + ' - ' + today.toLocaleDateString();

    logs.unshift({
      time: timeStr,
      type: type,
      desc: desc,
      operator: 'Receptionist'
    });

    localStorage.setItem('audit_reports_log', JSON.stringify(logs));
  };

  // Dynamic values at stats cards
  const patientsCount = useMemo(() => {
    const stored = localStorage.getItem('customer_pets');
    if (stored) {
      try {
        return JSON.parse(stored).length;
      } catch (e) {
        return 35;
      }
    }
    return 35;
  }, []);

  // Calendar Days generator
  const daysInMonth = useMemo(() => {
    // Kumuha ng bilang ng mga araw sa piniling buwan (July=31, August=31)
    const year = currentYear;
    const month = currentMonthIndex;
    const date = new Date(year, month + 1, 0);
    const numDays = date.getDate();

    // Kumuha ng panimulang araw ng linggo (0=Sunday, 6=Saturday)
    const firstDay = new Date(year, month, 1).getDay();

    const days = [];
    // Mag-push ng blank days para sa calendar offsets
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    for (let i = 1; i <= numDays; i++) {
      days.push(i);
    }
    return days;
  }, [currentMonthIndex, currentYear]);

  // Handlers para sa Calendar Month Swapping navigation controls
  const handlePrevMonth = () => {
    setCurrentMonthIndex(prev => {
      if (prev === 0) {
        setCurrentYear(y => y - 1);
        return 11;
      }
      return prev - 1;
    });
  };

  const handleNextMonth = () => {
    setCurrentMonthIndex(prev => {
      if (prev === 11) {
        setCurrentYear(y => y + 1);
        return 0;
      }
      return prev + 1;
    });
  };

  const getTabLabel = (tabId) => {
    switch (tabId) {
      case 'Dashboard': return "Dashboard";
      case 'Calendar': return "Calendar & Appointments";
      case 'Medical': return "Patient Care Directory";
      case 'Inventory': return "Inventory";
      case 'Profiles': return "Manage Profiles";
      case 'Reports': return "Activity Logs";
      case 'CMS': return "Landing Page";
      case 'Feedbacks': return "Feedbacks & Reviews";
      case 'BookingOverview': return "Patient Booking Overview & Records";
      default: return "";
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF9] flex flex-col font-sans antialiased text-slate-800">

      {/* SIDEBAR NAVIGATION PANEL */}
      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isSidebarOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
      />

      {/* MAIN VIEW CONTENT CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* SHARED HEADER NAVIGATION */}
        <AdminHeader
          onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
        />

        {/* MAIN PANEL CONTENT VIEW */}
        <main className="flex-1 p-6 md:p-10 max-w-7xl mx-auto w-full space-y-8 overflow-y-auto">

          {/* HEADER SUMMARY SECTION */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-6">
            <div>
              <h1 className="text-2xl font-black text-[#063B3F] tracking-tight">
                {getTabLabel(activeTab)}
              </h1>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">
                Pawmera Veterinary Clinic Staff
              </p>
            </div>
          </div>

          {/* ACTIVE CONTENT SELECTOR */}
          <div className="space-y-8">

            {/* 1. DASHBOARD: ANALYTICS */}
            {activeTab === 'Dashboard' && (
              <div className="space-y-6">
                {staffSubRole === 'Veterinarian' ? (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {/* Card 1: Today's Bookings */}
                    <Card className="bg-white border border-slate-100 p-6 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Today's Bookings</span>
                        <h3 className="text-2xl font-black text-[#063B3F] mt-1">{todaysBookingsCount} Bookings</h3>
                        <p className="text-[9px] text-[#E06F47] font-black uppercase tracking-wider mt-1.5">
                          Scheduled Today
                        </p>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                        <Clock className="w-6 h-6" />
                      </div>
                    </Card>

                    {/* Card 2: Active In-Clinic Pets */}
                    <Card className="bg-white border border-slate-100 p-6 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active In-Clinic Pets</span>
                        <h3 className="text-2xl font-black text-[#063B3F] mt-1">
                          {activeInClinicCount} {activeInClinicCount === 1 ? 'Patient' : 'Patients'}
                        </h3>
                        <p className="text-[9px] text-rose-500 font-black uppercase tracking-wider mt-1.5">
                          In clinic treatment
                        </p>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-rose-50 text-[#E06F47] flex items-center justify-center">
                        <PawPrint className="w-6 h-6" />
                      </div>
                    </Card>

                    {/* Card 3: Pending Consultations */}
                    <Card className="bg-white border border-slate-100 p-6 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pending Consultations</span>
                        <h3 className="text-2xl font-black text-[#063B3F] mt-1">
                          {pendingConsultationsCount} Left
                        </h3>
                        <p className="text-[9px] text-sky-600 font-black uppercase tracking-wider mt-1.5">
                          Awaiting Doctor
                        </p>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                        <CalendarIcon className="w-6 h-6" />
                      </div>
                    </Card>

                    {/* Card 4: Completed Today */}
                    <Card className="bg-white border border-slate-100 p-6 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Completed Today</span>
                        <h3 className="text-2xl font-black text-[#063B3F] mt-1">
                          {completedTodayCount} Done
                        </h3>
                        <p className="text-[9px] text-emerald-600 font-black uppercase tracking-wider mt-1.5">
                          Visits Completed
                        </p>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <Check className="w-6 h-6" />
                      </div>
                    </Card>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {/* Card 1: Registered Clients */}
                    <Card className="bg-white border border-slate-100 p-6 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Registered Clients</span>
                        <h3 className="text-2xl font-black text-[#063B3F] mt-1">24 Accounts</h3>
                        <p className="text-[9px] text-[#E06F47] font-black uppercase tracking-wider mt-1.5">
                          18 This Month
                        </p>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                        <Users className="w-6 h-6" />
                      </div>
                    </Card>

                    {/* Card 2: Today's Bookings */}
                    <Card className="bg-white border border-slate-100 p-6 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Today's Bookings</span>
                        <h3 className="text-2xl font-black text-[#063B3F] mt-1">{todaysBookingsCount} Bookings</h3>
                        <p className="text-[9px] text-[#E06F47] font-black uppercase tracking-wider mt-1.5">
                          Scheduled Today
                        </p>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                        <Clock className="w-6 h-6" />
                      </div>
                    </Card>

                    {/* Card 3: Active In-Clinic Pets */}
                    <Card className="bg-white border border-slate-100 p-6 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active In-Clinic Pets</span>
                        <h3 className="text-2xl font-black text-[#063B3F] mt-1">
                          {activeInClinicCount} {activeInClinicCount === 1 ? 'Patient' : 'Patients'}
                        </h3>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-rose-50 text-[#E06F47] flex items-center justify-center">
                        <PawPrint className="w-6 h-6" />
                      </div>
                    </Card>

                    {/* Card 4: Pending Appts */}
                    <Card className="bg-white border border-slate-100 p-6 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pending Appts</span>
                        <h3 className="text-2xl font-black text-[#063B3F] mt-1">
                          {pendingRequests.length} Left
                        </h3>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                        <CalendarIcon className="w-6 h-6" />
                      </div>
                    </Card>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

                  {/* Left Side (col-span-8): Active/Pending Appointments list & Inventory alert Center */}
                  <div className="lg:col-span-8 space-y-6">
                    {staffSubRole === 'Veterinarian' ? (
                      /* ACTIVE PATIENTS QUEUE FOR TODAY panel */
                      <Card className="bg-white border border-slate-100 p-6 space-y-4">
                        <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                          <div>
                            <h4 className="text-xs font-black text-[#063B3F] uppercase tracking-wider">Active Patients Queue for Today</h4>
                            <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Pets waiting in lobby or scheduled for active treatment today</p>
                          </div>
                          <span className="text-[9px] font-black bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full border border-emerald-100 uppercase tracking-wider">
                            {todayActiveQueue.length} Active Queue
                          </span>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs font-bold text-slate-600">
                            <thead>
                              <tr className="border-b border-slate-100 text-slate-400 uppercase text-[9px] tracking-wider">
                                <th className="pb-3">Patient Pet</th>
                                <th className="pb-3">Client / Owner</th>
                                <th className="pb-3">Service / Reason</th>
                                <th className="pb-3">Status</th>
                                <th className="pb-3 text-right">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                              {todayActiveQueue.length === 0 ? (
                                <tr>
                                  <td colSpan="5" className="py-8 text-center text-slate-400 text-[10px] font-black uppercase tracking-widest">
                                    No patients in queue for today
                                  </td>
                                </tr>
                              ) : (
                                todayActiveQueue.map((appt) => (
                                  <tr key={appt.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="py-3.5">
                                      <div className="flex items-center gap-2.5">
                                        <div className="w-8 h-8 rounded-lg bg-[#063B3F]/5 text-[#E06F47] flex items-center justify-center font-bold border border-[#063B3F]/10">
                                          <PawPrint className="w-4 h-4 fill-current" />
                                        </div>
                                        <div>
                                          <span className="text-xs font-black text-[#063B3F] block uppercase">{appt.petName}</span>
                                          <span className="text-[9px] text-slate-400 font-bold uppercase">{appt.petType || 'Dog'}</span>
                                        </div>
                                      </div>
                                    </td>
                                    <td className="py-3.5">
                                      <div>
                                        <span className="text-xs text-slate-700 block">{getOwnerFullName(appt.email)}</span>
                                        <span className="text-[9px] text-slate-400 font-bold">{appt.email}</span>
                                      </div>
                                    </td>
                                    <td className="py-3.5">
                                      <div>
                                        <span className="text-xs text-slate-600 block">{appt.service}</span>
                                        <span className="text-[9px] text-slate-400 font-bold italic">"{appt.reason}"</span>
                                      </div>
                                    </td>
                                    <td className="py-3.5">
                                      <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded border ${
                                        appt.status === 'Completed'
                                          ? 'bg-emerald-50 border-emerald-100 text-emerald-600'
                                          : appt.status === 'Approved'
                                          ? 'bg-blue-50 border-blue-100 text-blue-600'
                                          : 'bg-amber-50 border-amber-100 text-amber-600'
                                      }`}>
                                        {appt.status}
                                      </span>
                                    </td>
                                    <td className="py-3.5 text-right">
                                      <button
                                        type="button"
                                        onClick={() => handleSelectBookingOverview(appt.petName)}
                                        className="px-3.5 py-1.5 bg-[#063B3F] hover:bg-[#063B3F]/90 text-white rounded-lg text-[9px] font-black uppercase tracking-wider transition-colors cursor-pointer border-0 shadow-xs"
                                      >
                                        Open Patient Folder
                                      </button>
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </Card>
                    ) : (
                      <>
                        {/* Pending Approvals Panel */}
                        <Card className="bg-white border border-slate-100 p-6 space-y-4">
                          <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                            <div>
                              <h4 className="text-xs font-black text-[#063B3F] uppercase tracking-wider">Pending Approvals</h4>
                              <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Quickly review and approve client schedules</p>
                            </div>
                            <span className="text-[9px] font-black bg-orange-50 text-[#E06F47] px-2.5 py-0.5 rounded-full border border-orange-100 uppercase tracking-wider">
                              {pendingRequests.length} Pending
                            </span>
                          </div>

                          <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1 custom-scrollbar">
                            {pendingRequests.length === 0 ? (
                              <div className="py-8 text-center text-slate-400 text-[10px] font-black uppercase tracking-widest">
                                No pending schedule requests
                              </div>
                            ) : (
                              pendingRequests.map(apt => (
                                <div key={apt.id} className="p-3.5 bg-slate-50 border border-slate-100 rounded-2xl flex justify-between items-center gap-3">
                                  <div className="space-y-1 text-left">
                                    <h5 className="font-black text-slate-700 text-xs uppercase">{apt.petName} ({apt.service})</h5>
                                    <p className="text-[10px] text-slate-400 font-bold">{apt.date} at {apt.timeSlot}</p>
                                    <p className="text-[10px] text-slate-500 italic">"{apt.reason}"</p>
                                  </div>
                                  <div className="flex gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => handleDecline(apt.id)}
                                      className="w-7 h-7 bg-red-50 hover:bg-rose-600 hover:text-white text-rose-500 flex items-center justify-center rounded-lg transition-all border-0 cursor-pointer"
                                      title="Decline"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleApprove(apt.id)}
                                      className="w-7 h-7 bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-600 flex items-center justify-center rounded-lg transition-all border-0 cursor-pointer"
                                      title="Approve"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </Card>
                        {/* Recently Website Sign-Up & Walk-in Customer Panel */}
                        <Card className="bg-white border border-slate-100 p-6 space-y-4">
                          <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                            <div>
                              <h4 className="text-xs font-black text-[#063B3F] uppercase tracking-wider">Recently Website Sign-Up & Walk-in Customer</h4>
                              <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Latest client registrations and signup timestamps</p>
                            </div>
                          </div>

                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs font-bold text-slate-600">
                              <thead>
                                <tr className="border-b border-slate-100 text-slate-400 uppercase text-[9px] tracking-wider">
                                  <th className="pb-3">Client Name</th>
                                  <th className="pb-3">Source Type</th>
                                  <th className="pb-3">Email Address</th>
                                  <th className="pb-3">Contact Number</th>
                                  <th className="pb-3 text-right">Registration Timestamp</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-50">
                                {[
                                  { name: 'Kyle Kiex', source: 'Online', email: 'kylezkiex09@gmail.com', phone: '+63 912 345 6789', time: '10:00 AM — 08/02/2026' },
                                  { name: 'Nica Ramos', source: 'Walk-in', email: 'nicaramos@gmail.com', phone: '+63 917 222 3333', time: '09:15 AM — 08/02/2026' },
                                  { name: 'Tantan Santos', source: 'Online', email: 'tantan@gmail.com', phone: '+63 915 777 8888', time: '04:30 PM — 07/28/2026' },
                                  { name: 'Ken Belmonte', source: 'Walk-in', email: 'kenbelmonte@gmail.com', phone: '+63 928 333 4444', time: '10:30 AM — 07/27/2026' }
                                ].map((cli, idx) => (
                                  <tr key={idx} className="hover:bg-slate-50/50">
                                    <td className="py-4 text-[#063B3F] font-black text-sm">{cli.name}</td>
                                    <td className="py-4">
                                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${
                                         cli.source === 'Online'
                                           ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                           : 'bg-amber-50 text-amber-700 border-amber-200'
                                         }`}>
                                         {cli.source === 'Online' ? 'VERIFIED' : 'PENDING'}
                                       </span>
                                    </td>
                                    <td className="py-4 text-slate-600 font-mono text-[11px]">{cli.email}</td>
                                    <td className="py-4 text-slate-500 font-mono text-[11px]">{cli.phone}</td>
                                    <td className="py-4 text-slate-400 text-right font-mono font-bold">{cli.time}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </Card>
                      </>
                    )}
                  </div>

                  {/* Right Side (col-span-4): Calendar Agenda list */}
                  <div className="lg:col-span-4 space-y-6">

                    {/* Live Digital Clock Card */}
                    <Card className="bg-white border border-slate-100 p-6 space-y-2 text-center shadow-xs">
                      <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                        <span className="text-[10px] font-black text-[#E06F47] uppercase tracking-wider">Live Clock</span>
                      </div>
                      <div className="py-2">
                        <h4 className="text-3xl md:text-4xl font-black font-mono tracking-tight text-[#063B3F]">
                          {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </h4>
                        <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1.5">
                          {currentTime.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                      </div>
                    </Card>

                    {/* Mini Calendar agenda card */}
                    <Card className="bg-white border border-slate-100 p-6 space-y-4">
                      <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                        <h4 className="text-xs font-black text-[#063B3F] uppercase tracking-wider">Mini Clinic Calendar</h4>

                        {/* Month navigation */}
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              if (currentMonthIndex === 0) {
                                setCurrentMonthIndex(11);
                                setCurrentYear(prev => prev - 1);
                              } else {
                                setCurrentMonthIndex(prev => prev - 1);
                              }
                            }}
                            className="p-1 hover:bg-slate-50 rounded text-slate-500 hover:text-[#063B3F] cursor-pointer border-0 text-[10px]"
                          >
                            &lt;
                          </button>
                          <span className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider select-none">
                            {currentMonth} {currentYear}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              if (currentMonthIndex === 11) {
                                setCurrentMonthIndex(0);
                                setCurrentYear(prev => prev + 1);
                              } else {
                                setCurrentMonthIndex(prev => prev + 1);
                              }
                            }}
                            className="p-1 hover:bg-slate-50 rounded text-slate-500 hover:text-[#063B3F] cursor-pointer border-0 text-[10px]"
                          >
                            &gt;
                          </button>
                        </div>
                      </div>

                      {/* Weekdays */}
                      <div className="grid grid-cols-7 gap-1 text-center text-[9px] font-black text-slate-400 uppercase">
                        <span>Su</span>
                        <span>Mo</span>
                        <span>Tu</span>
                        <span>We</span>
                        <span>Th</span>
                        <span>Fr</span>
                        <span>Sa</span>
                      </div>

                      {/* Days */}
                      <div className="grid grid-cols-7 gap-1 text-center">
                        {daysInMonth.map((day, idx) => {
                          if (day === null) {
                            return <div key={`empty-${idx}`} />;
                          }

                          const isToday = new Date().getDate() === day && new Date().getMonth() === currentMonthIndex && new Date().getFullYear() === currentYear;
                          const isSelected = selectedDay === day;
                          const hasBooking = approvedApptDays.has(day);

                          return (
                            <button
                              key={`day-${day}`}
                              type="button"
                              onClick={() => setSelectedDay(day)}
                              className={`
                                 w-7 h-7 mx-auto rounded-full text-[10px] font-black transition-all flex items-center justify-center relative cursor-pointer border-0
                                 ${isSelected
                                  ? 'bg-[#E06F47] text-white shadow-xs'
                                  : isToday
                                    ? 'bg-[#063B3F]/10 text-[#063B3F] border border-[#063B3F]/30'
                                    : 'text-slate-700 hover:bg-slate-50'
                                }
                               `}
                            >
                              {day}
                              {hasBooking && (
                                <span className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-[#E06F47]'}`} />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Agenda details for the selected day */}
                      <div className="pt-4 border-t border-slate-100 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider">Bookings for {currentMonth} {selectedDay}</span>
                          <span className="text-[9px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{selectedDayBookings.length} Booked</span>
                        </div>

                        <div className="space-y-2.5 max-h-56 overflow-y-auto custom-scrollbar pr-1">
                          {selectedDayBookings.length === 0 ? (
                            <p className="text-[10px] text-slate-400 font-semibold italic text-center py-4">No appointments scheduled for this date.</p>
                          ) : (
                            selectedDayBookings.map((bk) => {
                              const isApptDeclined = bk.status?.toLowerCase()?.includes('declined') || bk.status?.toLowerCase()?.includes('rejected');
                              return (
                                <div
                                  key={bk.id}
                                  onClick={() => handleSelectBookingOverview(bk.petName)}
                                  className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-1.5 text-left cursor-pointer hover:border-[#063B3F]/20 transition-all"
                                >
                                  <div className="flex justify-between items-center border-b border-slate-200/40 pb-1.5">
                                    <span className="text-[10px] font-black text-[#063B3F]">{bk.petName} ({bk.service})</span>
                                    <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded ${isApptDeclined ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'}`}>
                                      {bk.status}
                                    </span>
                                  </div>
                                  <div className="space-y-0.5 text-[9px] text-slate-400 font-bold">
                                    <div className="truncate">Email: {bk.email}</div>
                                    <div>Phone: {bk.phone || 'N/A'}</div>
                                  </div>
                                  <div className="text-[9px] text-slate-500 font-semibold block italic bg-white/60 p-1.5 rounded border border-slate-100">
                                    Reason: {bk.reason || 'N/A'}
                                  </div>
                                  <div className="pt-1.5 border-t border-slate-200/40 flex justify-between items-center text-[9px] text-slate-500 font-semibold">
                                    <div className="flex items-center gap-1">
                                      <Clock className="w-3.5 h-3.5 text-[#E06F47]" /> {bk.timeSlot}
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <User className="w-3.5 h-3.5 text-[#E06F47]" /> {bk.practitioner || 'Doc. Isabel Gawan'}
                                    </div>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </Card>

                  </div>

                </div>

              </div>
            )}

            {/* 2. CALENDAR & APPOINTMENTS GRID SCREEN VIEWPORT */}
            {activeTab === 'Calendar' && (
              <Card className="bg-white border border-slate-100 p-6 space-y-6 text-left">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-base font-black text-[#063B3F]">Appointments Ledger Calendar</h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Filter, inspect and manage active client consultations schedule</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={handlePrevMonth} className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-600 cursor-pointer border border-slate-100"><ChevronLeft className="w-4 h-4" /></button>
                    <span className="text-xs font-black text-[#063B3F] uppercase tracking-widest min-w-[90px] text-center">{currentMonth} {currentYear}</span>
                    <button onClick={handleNextMonth} className="p-1.5 hover:bg-slate-50 rounded-lg text-slate-600 cursor-pointer border border-slate-100"><ChevronRight className="w-4 h-4" /></button>
                  </div>
                </div>

                {/* Big Grid Calendar Layout */}
                <div className="space-y-4">
                  <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-black text-slate-400 uppercase tracking-wider">
                    <span>Sunday</span><span>Monday</span><span>Tuesday</span><span>Wednesday</span><span>Thursday</span><span>Friday</span><span>Saturday</span>
                  </div>
                  <div className="grid grid-cols-7 gap-2">
                    {daysInMonth.map((day, idx) => {
                      if (day === null) {
                        return <div key={`big-empty-${idx}`} className="bg-slate-50/30 border border-slate-100/50 rounded-2xl aspect-square" />;
                      }

                      const isToday = new Date().getDate() === day && new Date().getMonth() === currentMonthIndex && new Date().getFullYear() === currentYear;
                      const isSelected = selectedDay === day;

                      const dayBookings = appointments.filter(a => {
                        const isAptMonth = getMonthFromDateString(a.date) === currentMonth;
                        const isAptYear = a.date?.includes(String(currentYear));
                        const isValidStatus = a.status?.toLowerCase() === 'approved' || a.status?.toLowerCase()?.includes('declined') || a.status?.toLowerCase()?.includes('rejected');
                        return isValidStatus && isAptMonth && isAptYear && getDayFromDateString(a.date) === day;
                      });

                      return (
                        <div
                          key={`big-day-${day}`}
                          onClick={() => setSelectedDay(day)}
                          className={`
                            border p-2.5 rounded-2xl flex flex-col justify-between items-start text-left aspect-square transition-all cursor-pointer relative group
                            ${isSelected
                              ? 'border-[#E06F47] bg-[#E06F47]/5 shadow-sm'
                              : isToday
                                ? 'border-[#063B3F] bg-[#063B3F]/5'
                                : 'border-slate-100 bg-white hover:border-slate-200'
                            }
                          `}
                        >
                          <span className={`text-xs font-black px-2 py-0.5 rounded-full ${isSelected ? 'bg-[#E06F47] text-white' : 'text-[#063B3F]'}`}>
                            {day}
                          </span>

                          <div className="w-full space-y-1 overflow-y-auto max-h-16 custom-sidebar-scrollbar pr-0.5">
                            {dayBookings.slice(0, 2).map((b) => (
                              <div key={b.id} className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#063B3F]/5 text-[#063B3F] truncate">
                                {b.petName} ({b.service})
                              </div>
                            ))}
                            {dayBookings.length > 2 && (
                              <div className="text-[8px] font-bold text-slate-400 text-center uppercase">
                                +{dayBookings.length - 2} More
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Ledger summary box below big calendar */}
                <div className="pt-6 border-t border-slate-100 space-y-4">
                  <h4 className="text-xs font-black text-[#063B3F] uppercase tracking-wider">Bookings Scheduled for {currentMonth} {selectedDay}, {currentYear}</h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedDayBookings.length === 0 ? (
                      <p className="text-xs text-slate-400 font-bold italic py-4 col-span-2 text-center">No active consultations recorded for this date.</p>
                    ) : (
                      selectedDayBookings.map((sb) => {
                        const isApptDeclined = sb.status?.toLowerCase()?.includes('declined') || sb.status?.toLowerCase()?.includes('rejected');
                        return (
                          <div key={sb.id} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex justify-between items-start gap-4">
                            <div className="space-y-1.5">
                              <span className="text-[10px] font-bold text-slate-400 uppercase block">ID: {sb.id}</span>
                              <h5 className="text-xs font-black text-[#063B3F]">{sb.petName} ({sb.service})</h5>
                              <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">Reason: "{sb.reason}"</p>
                              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[9px] text-slate-400 font-bold pt-1">
                                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-[#E06F47]" /> {sb.timeSlot}</span>
                                <span className="flex items-center gap-1"><User className="w-3.5 h-3.5 text-[#E06F47]" /> Practitioner: {sb.practitioner}</span>
                              </div>
                            </div>
                            <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${isApptDeclined ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'}`}>
                              {sb.status}
                            </span>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

              </Card>
            )}

            {/* 3. PET MEDICAL RECORDS VIEWPORT */}
            {activeTab === 'Medical' && (
              <AdminPetMedicalRecords
                onSelectPet={(p) => {
                  setSelectedPetForOverview(p);
                  setActiveTab('BookingOverview');
                }}
              />
            )}

            {/* 3.1. PET BOOKING/PATIENT OVERVIEW */}
            {activeTab === 'BookingOverview' && selectedPetForOverview && (
              <AdminBookingOverview
                pet={selectedPetForOverview}
                onBack={() => setActiveTab('Medical')}
                onSave={(updatedPet) => setSelectedPetForOverview(updatedPet)}
              />
            )}

            {/* 4. INVENTORY CONTROL PANEL VIEWPORT */}
            {activeTab === 'Inventory' && (
              <Card className="bg-white border border-slate-100 p-6 space-y-6 text-left">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-base font-black text-[#063B3F]">Clinical Inventory Ledger</h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Monitor pharmaceutical stocks, supplies levels, vaccines, and alerts</p>
                  </div>
                  <Button variant="primary" size="sm" className="rounded-xl px-4 flex items-center gap-1 text-[10px]">
                    <Plus className="w-3.5 h-3.5" /> ADD NEW ITEM
                  </Button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 font-black uppercase text-[10px] tracking-wider">
                        <th className="pb-3 text-left">Item Name</th>
                        <th className="pb-3 text-left">Category</th>
                        <th className="pb-3 text-left">Stock Qty</th>
                        <th className="pb-3 text-left">Safety Level</th>
                        <th className="pb-3 text-left">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {[
                        { name: 'Otic Drops (Ear)', cat: 'Pharmacy', stock: 45, safe: 15, status: 'In Stock' },
                        { name: 'Rabies Vaccine (Vials)', cat: 'Immunization', stock: 8, safe: 10, status: 'Low Stock' },
                        { name: 'Paracetamol (Syrup)', cat: 'Pharmacy', stock: 55, safe: 20, status: 'In Stock' },
                        { name: 'Canine Deworming Tabs', cat: 'Dewormer', stock: 2, safe: 8, status: 'Critical Stock' },
                        { name: 'IV Cannula 24G', cat: 'Supplies', stock: 80, safe: 25, status: 'In Stock' }
                      ].map((item, index) => {
                        const isLow = item.stock <= item.safe;
                        const isCritical = item.stock <= 3;
                        return (
                          <tr key={index} className="hover:bg-slate-50/50">
                            <td className="py-4 text-[#063B3F] font-black text-left">{item.name}</td>
                            <td className="py-4 text-slate-500 font-medium text-left">{item.cat}</td>
                            <td className="py-4 text-slate-700 font-black text-left">{item.stock} units</td>
                            <td className="py-4 text-slate-400 font-bold text-left">{item.safe} units threshold</td>
                            <td className="py-4 text-left">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${isCritical
                                ? 'bg-red-50 text-red-600 border border-red-100'
                                : isLow
                                  ? 'bg-amber-50 text-amber-600 border border-amber-100'
                                  : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                                }`}>
                                {item.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {/* 5. MANAGE PROFILES - Enabled for Staff */}
            {activeTab === 'Profiles' && (
              <ReceptionistManageProfile />
            )}


            {/* 7. LANDING PAGE */}
            {activeTab === 'CMS' && (
              <Card className="bg-white border border-slate-100 p-6 space-y-6 text-left">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-base font-black text-[#063B3F]">Manage Public Website Content</h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Control homepage banners, headlines, promo features and pictures</p>
                  </div>
                </div>

                <form onSubmit={(e) => {
                  e.preventDefault();
                  localStorage.setItem('landing_page_settings', JSON.stringify(settings));
                  localStorage.setItem('patient_spotlights', JSON.stringify(spotlights));
                  alert('Website content successfully published! Updates are now live on the homepage.');
                  window.dispatchEvent(new Event('landingPageUpdated'));
                  window.dispatchEvent(new Event('spotlightsUpdated'));
                  addAuditReportLog('CMS Update', 'Homepage banner section, promos, and Patient Spotlights published');
                }} className="space-y-6">

                  {/* CMS Sub-tabs Navigation */}
                  <div className="flex gap-2 border-b border-slate-100 pb-3 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setCmsSubTab('HomepageBanner')}
                      className={`px-4 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all duration-200 select-none cursor-pointer ${cmsSubTab === 'HomepageBanner'
                        ? 'bg-[#063B3F] text-white shadow-sm shadow-[#063B3F]/25'
                        : 'text-slate-400 hover:text-[#063B3F] hover:bg-slate-50'
                        }`}
                    >
                      Homepage Banner
                    </button>
                    <button
                      type="button"
                      onClick={() => setCmsSubTab('PromoBanner')}
                      className={`px-4 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all duration-200 select-none cursor-pointer ${cmsSubTab === 'PromoBanner'
                        ? 'bg-[#063B3F] text-white shadow-sm shadow-[#063B3F]/25'
                        : 'text-slate-400 hover:text-[#063B3F] hover:bg-slate-50'
                        }`}
                    >
                      Promo Banner
                    </button>
                    <button
                      type="button"
                      onClick={() => setCmsSubTab('PatientSpotlightBanner')}
                      className={`px-4 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all duration-200 select-none cursor-pointer ${cmsSubTab === 'PatientSpotlightBanner'
                        ? 'bg-[#063B3F] text-white shadow-sm shadow-[#063B3F]/25'
                        : 'text-slate-400 hover:text-[#063B3F] hover:bg-slate-50'
                        }`}
                    >
                      Patient Spotlight Banner
                    </button>
                  </div>

                  {cmsSubTab === 'HomepageBanner' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
                      <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">Homepage Header Title Text</label>
                        <input
                          type="text"
                          value={settings.homepageTitle}
                          onChange={(e) => setSettings(prev => ({ ...prev, homepageTitle: e.target.value }))}
                          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">Services Section Headline (Hero Subtitle)</label>
                        <textarea
                          rows="3"
                          value={settings.servicesHeadline}
                          onChange={(e) => setSettings(prev => ({ ...prev, servicesHeadline: e.target.value }))}
                          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                        />
                      </div>
                    </div>
                  )}

                  {cmsSubTab === 'PromoBanner' && (
                    <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100/80 space-y-6 animate-fade-in">

                      <div className="border-b border-slate-200/65 pb-4">
                        <div>
                          <h4 className="text-xs font-black text-[#063B3F] uppercase tracking-wider">Monthly Promo Feature Banner</h4>
                          <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Manage monthly promo campaign details for the homepage</p>
                        </div>
                      </div>

                      <div className="space-y-6">

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                              <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">Promo Title Text</label>
                                <input
                                  type="text"
                                  value={settings.promoTitle}
                                  onChange={(e) => setSettings(prev => ({ ...prev, promoTitle: e.target.value }))}
                                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">Promo Subtitle Text</label>
                                <input
                                  type="text"
                                  value={settings.promoSubtitle}
                                  onChange={(e) => setSettings(prev => ({ ...prev, promoSubtitle: e.target.value }))}
                                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                                />
                              </div>
                              <div>
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">Promo Start Date (starts: ...)</label>
                                <input
                                  type="date"
                                  value={settings.promoStartDate || '2026-07-01'}
                                  onChange={(e) => setSettings(prev => ({ ...prev, promoStartDate: e.target.value }))}
                                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                                />
                              </div>
                            </div>

                            <div>
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">Promo Modal Description</label>
                              <textarea
                                rows="10"
                                value={settings.promoModalDescription}
                                onChange={(e) => setSettings(prev => ({ ...prev, promoModalDescription: e.target.value }))}
                                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                  {cmsSubTab === 'PatientSpotlightBanner' && (
                    <div className="pt-6 space-y-6 animate-fade-in">
                      <div>
                        <h4 className="text-sm font-black text-[#063B3F] uppercase tracking-wider">Patient Spotlight Management</h4>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Customize the brave patient recovery cards displayed on the homepage</p>
                      </div>

                      {/* Mini Pet Selector & Add Button */}
                      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 w-full">
                        <div className="flex gap-1.5 p-1 bg-slate-100/70 border border-slate-200/50 rounded-2xl w-full sm:w-fit flex-wrap">
                          {spotlights.map(petItem => (
                            <button
                              key={petItem.id}
                              type="button"
                              onClick={() => setActiveSpotlightPetId(petItem.id)}
                              className={`px-4 py-2 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all duration-200 select-none cursor-pointer ${activeSpotlightPetId === petItem.id
                                ? 'bg-[#063B3F] text-white shadow-sm shadow-[#063B3F]/25'
                                : 'text-slate-400 hover:text-[#063B3F] hover:bg-slate-50'
                                }`}
                            >
                              {petItem.name || petItem.id}
                            </button>
                          ))}
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const newId = `pet_${Date.now()}`;
                            const newPet = {
                              id: newId,
                              name: 'New Patient',
                              petType: 'Dog',
                              image: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=200',
                              title: 'New Spotlight Story Title',
                              subtitle: 'Catchy recovery slogan here',
                              condition: 'Diagnosis detail',
                              procedures: 'Treatment procedure',
                              content: 'Provide detailed medical recovery timeline and patient history here...',
                              reminder: '💡 Pet Health Tip: Provide supportive clinical care advice here.',
                              initialFindingsImg: '',
                              initialFindingsDesc: '',
                              surgicalFindingsImg: '',
                              surgicalFindingsDesc: '',
                              footerNote: 'Happy and healthy recovery note!'
                            };
                            setSpotlights(prev => [...prev, newPet]);
                            setActiveSpotlightPetId(newId);
                          }}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all select-none cursor-pointer flex items-center gap-1.5 shadow-sm border-0"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Patient Spotlight
                        </button>
                      </div>

                      {(() => {
                        const petIdx = spotlights.findIndex(p => p.id === activeSpotlightPetId);
                        if (petIdx === -1) return null;
                        const pet = spotlights[petIdx];
                        return (
                          <div className="p-6 border border-slate-100 rounded-3xl bg-slate-50/50 space-y-6 text-left animate-fade-in">

                            <div className="flex justify-between items-center pb-3 border-b border-slate-200/60 flex-wrap gap-2">
                              <div>
                                <h5 className="text-xs font-black text-[#063B3F] uppercase tracking-wider">Spotlight Card Details: {pet.name}</h5>
                                <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Edit credentials, history, and medical scans for this recovery case</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] font-black text-[#E06F47] uppercase tracking-wider bg-[#E06F47]/5 px-2.5 py-0.5 rounded-md">
                                  {pet.petType}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (spotlights.length <= 1) {
                                      alert('You must keep at least one patient spotlight card.');
                                      return;
                                    }
                                    if (confirm(`Are you sure you want to remove ${pet.name || 'this pet'} from Patient Spotlights?`)) {
                                      const remaining = spotlights.filter(p => p.id !== pet.id);
                                      setSpotlights(remaining);
                                      setActiveSpotlightPetId(remaining[0].id);
                                    }
                                  }}
                                  className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-2.5 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all select-none cursor-pointer flex items-center gap-1.5"
                                >
                                  <Trash2 className="w-3 h-3" /> Remove Pet
                                </button>
                              </div>
                            </div>

                            {/* Section 1: Basic Info & Photo */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                              {/* Photo upload */}
                              <div className="space-y-2">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Pet Photo</label>
                                <div className="flex items-center gap-4">
                                  <div className="w-16 h-16 rounded-xl overflow-hidden bg-white border border-slate-200/70 shrink-0 shadow-sm">
                                    <img src={pet.image} className="w-full h-full object-cover" alt="Preview" />
                                  </div>
                                  <label className="cursor-pointer bg-white hover:bg-slate-50 border border-slate-200 text-[#063B3F] px-3 py-2 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all select-none shadow-sm">
                                    Change Photo
                                    <input
                                      type="file"
                                      accept="image/*"
                                      onChange={(e) => {
                                        const file = e.target.files[0];
                                        if (file) {
                                          const reader = new FileReader();
                                          reader.onload = (event) => {
                                            const base64 = event.target.result;
                                            setSpotlights(prev => prev.map((item, idx) =>
                                              idx === petIdx ? { ...item, image: base64 } : item
                                            ));
                                          };
                                          reader.readAsDataURL(file);
                                        }
                                      }}
                                      className="hidden"
                                    />
                                  </label>
                                </div>
                              </div>

                              {/* Pet Name */}
                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Pet Name</label>
                                <input
                                  type="text"
                                  value={pet.name || ''}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setSpotlights(prev => prev.map((item, idx) =>
                                      idx === petIdx ? { ...item, name: val } : item
                                    ));
                                  }}
                                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                                />
                              </div>

                              {/* Pet Type Selection */}
                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Pet Type</label>
                                <select
                                  value={pet.petType}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setSpotlights(prev => prev.map((item, idx) =>
                                      idx === petIdx ? { ...item, petType: val } : item
                                    ));
                                  }}
                                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                                >
                                  <option value="Dog">Dog</option>
                                  <option value="Cat">Cat</option>
                                  <option value="Other">Other</option>
                                </select>
                              </div>
                            </div>

                            {/* Section 2: Case Titles & Catchphrases */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Spotlight Title</label>
                                <input
                                  type="text"
                                  value={pet.title}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setSpotlights(prev => prev.map((item, idx) =>
                                      idx === petIdx ? { ...item, title: val } : item
                                    ));
                                  }}
                                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Subtitle / Catchphrase</label>
                                <input
                                  type="text"
                                  value={pet.subtitle}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setSpotlights(prev => prev.map((item, idx) =>
                                      idx === petIdx ? { ...item, subtitle: val } : item
                                    ));
                                  }}
                                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                                />
                              </div>
                            </div>

                            {/* Section 3: Diagnosis & Procedures */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Diagnosis / Condition</label>
                                <input
                                  type="text"
                                  value={pet.condition}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setSpotlights(prev => prev.map((item, idx) =>
                                      idx === petIdx ? { ...item, condition: val } : item
                                    ));
                                  }}
                                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Procedures Performed</label>
                                <input
                                  type="text"
                                  value={pet.procedures}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setSpotlights(prev => prev.map((item, idx) =>
                                      idx === petIdx ? { ...item, procedures: val } : item
                                    ));
                                  }}
                                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                                />
                              </div>
                            </div>

                            {/* Section 4: Text Story & Outcomes */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Case History Story</label>
                                <textarea
                                  rows="6"
                                  value={pet.content}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setSpotlights(prev => prev.map((item, idx) =>
                                      idx === petIdx ? { ...item, content: val } : item
                                    ));
                                  }}
                                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                                />
                              </div>

                              <div className="space-y-1">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Clinical Reminders & Outcome</label>
                                <textarea
                                  rows="6"
                                  value={pet.reminder}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setSpotlights(prev => prev.map((item, idx) =>
                                      idx === petIdx ? { ...item, reminder: val } : item
                                    ));
                                  }}
                                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                                />
                              </div>
                            </div>

                            {/* Section 5: Medical Findings Scan Attachments */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">

                              {/* Initial Findings */}
                              <div className="border border-slate-200/60 p-4 rounded-2xl bg-white space-y-4">
                                <span className="text-[10px] text-[#063B3F] font-black uppercase tracking-wider block border-b border-slate-100 pb-1.5">Initial Findings</span>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Diagnostic Scan (X-Ray/Ultrasound)</label>
                                    <div className="flex flex-col gap-2">
                                      {pet.initialFindingsImg && (
                                        <img
                                          src={pet.initialFindingsImg}
                                          className="w-full aspect-[4/3] object-cover rounded-lg border border-slate-200 shadow-sm"
                                          alt="Initial Scan"
                                        />
                                      )}
                                      <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => {
                                          const file = e.target.files[0];
                                          if (file) {
                                            const reader = new FileReader();
                                            reader.onload = (uploadEvent) => {
                                              const base64 = uploadEvent.target.result;
                                              setSpotlights(prev => prev.map((item, idx) =>
                                                idx === petIdx ? { ...item, initialFindingsImg: base64 } : item
                                              ));
                                            };
                                            reader.readAsDataURL(file);
                                          }
                                        }}
                                        className="text-xs text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-[#063B3F] file:text-white file:cursor-pointer"
                                      />
                                    </div>
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Findings Description</label>
                                    <textarea
                                      rows="5"
                                      value={pet.initialFindingsDesc || ''}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setSpotlights(prev => prev.map((item, idx) =>
                                          idx === petIdx ? { ...item, initialFindingsDesc: val } : item
                                        ));
                                      }}
                                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#063B3F] h-[calc(100%-20px)] min-h-[100px]"
                                    />
                                  </div>
                                </div>
                              </div>

                              {/* Surgical Findings */}
                              <div className="border border-slate-200/60 p-4 rounded-2xl bg-white space-y-4">
                                <span className="text-[10px] text-[#063B3F] font-black uppercase tracking-wider block border-b border-slate-100 pb-1.5">Surgical Findings</span>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Intra-Operative Photo</label>
                                    <div className="flex flex-col gap-2">
                                      {pet.surgicalFindingsImg && (
                                        <img
                                          src={pet.surgicalFindingsImg}
                                          className="w-full aspect-[4/3] object-cover rounded-lg border border-slate-200 shadow-sm"
                                          alt="Surgical Scan"
                                        />
                                      )}
                                      <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => {
                                          const file = e.target.files[0];
                                          if (file) {
                                            const reader = new FileReader();
                                            reader.onload = (uploadEvent) => {
                                              const base64 = uploadEvent.target.result;
                                              setSpotlights(prev => prev.map((item, idx) =>
                                                idx === petIdx ? { ...item, surgicalFindingsImg: base64 } : item
                                              ));
                                            };
                                            reader.readAsDataURL(file);
                                          }
                                        }}
                                        className="text-xs text-slate-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-[#063B3F] file:text-white file:cursor-pointer"
                                      />
                                    </div>
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Findings Description</label>
                                    <textarea
                                      rows="5"
                                      value={pet.surgicalFindingsDesc || ''}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setSpotlights(prev => prev.map((item, idx) =>
                                          idx === petIdx ? { ...item, surgicalFindingsDesc: val } : item
                                        ));
                                      }}
                                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#063B3F] h-[calc(100%-20px)] min-h-[100px]"
                                    />
                                  </div>
                                </div>
                              </div>

                            </div>

                            {/* Section 6: Footer Note */}
                            <div className="space-y-1 pt-2">
                              <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Ending Footer Note</label>
                              <input
                                type="text"
                                value={pet.footerNote || ''}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setSpotlights(prev => prev.map((item, idx) =>
                                    idx === petIdx ? { ...item, footerNote: val } : item
                                  ));
                                }}
                                className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                              />
                            </div>

                          </div>
                        );
                      })()}
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-100 flex justify-end">
                    <Button type="submit" variant="primary" size="md" className="rounded-xl px-6">
                      Publish Updates to Website
                    </Button>
                  </div>

                </form>
              </Card>
            )}

            {/* 8. FEEDBACKS & REVIEWS */}
            {activeTab === 'Feedbacks' && (
              <Card className="bg-white border border-slate-100 p-6 space-y-6">
                <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-base font-black text-[#063B3F]">Feedbacks From Our Lovely Customers</h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Manage which reviews are featured on the clinic homepage</p>
                  </div>
                  <span className="text-xs text-[#E06F47] font-bold">Average rating: {feedbacksAverageRating} / 5.0</span>
                </div>

                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Client & Pet</TableHead>
                        <TableHead>Rating & Comment</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Homepage Status</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {localFeedbacks.map((f, idx) => {
                        const userAvatar = getUserAvatarByEmail(f.email);
                        const displayInitial = f.name ? f.name[0].toUpperCase() : 'C';
                        const displayDate = formatFeedbackDate(f.date);

                        return (
                          <TableRow key={f.id || idx}>
                            {/* Client & Pet Column */}
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-[#063B3F]/10 flex items-center justify-center text-[#063B3F] font-black text-sm shrink-0 overflow-hidden">
                                  {userAvatar ? (
                                    <img src={userAvatar} className="w-full h-full object-cover" alt="User avatar" />
                                  ) : (
                                    displayInitial
                                  )}
                                </div>
                                <div className="text-left">
                                  <span className="text-xs font-black text-slate-700 block uppercase tracking-wider">{f.name}</span>
                                  <span className="text-[10px] text-slate-400 font-bold block">{f.email}</span>
                                  {f.petName && (
                                    <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-[9px] font-bold bg-[#063B3F]/5 text-[#063B3F]">
                                      Pet: {f.petName} ({f.petType || 'Other'})
                                    </span>
                                  )}
                                </div>
                              </div>
                            </TableCell>

                            {/* Rating & Comment Column */}
                            <TableCell className="max-w-md">
                              <div className="space-y-1.5 text-left">
                                <div className="flex gap-1 items-center">
                                  <div className="flex gap-0.5">
                                    {renderStars(f.rating || 5)}
                                  </div>
                                  <span className="text-[9px] font-black text-[#E06F47]">({f.rating || 5.0})</span>
                                </div>
                                <p className="text-xs text-slate-600 font-medium italic leading-relaxed">
                                  "{f.comment}"
                                </p>
                                {f.commentImage && (
                                  <div className="w-14 h-14 rounded-lg overflow-hidden bg-white border border-slate-100 mt-1 shrink-0">
                                    <img src={f.commentImage} className="w-full h-full object-cover" alt="Feedback preview" />
                                  </div>
                                )}
                              </div>
                            </TableCell>

                            {/* Date Column */}
                            <TableCell className="font-mono text-xs text-slate-500 font-bold">
                              {displayDate}
                            </TableCell>

                            {/* Homepage Status (Toggle Switch) Column */}
                            <TableCell>
                              <div className="flex items-center">
                                <button
                                  type="button"
                                  onClick={() => toggleHighlightFeedback(f.id)}
                                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${f.highlighted ? 'bg-[#E06F47]' : 'bg-slate-200'
                                    }`}
                                >
                                  <span
                                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${f.highlighted ? 'translate-x-5' : 'translate-x-0'
                                      }`}
                                  />
                                </button>
                                <span className="ml-2.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                  {f.highlighted ? 'Featured' : 'Hidden'}
                                </span>
                              </div>
                            </TableCell>

                            {/* Action Column */}
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteFeedback(f.id)}
                                  className="bg-red-50 hover:bg-rose-600 hover:text-white text-rose-500 p-2 rounded-xl shadow-xs cursor-pointer duration-150 transition-colors border-0"
                                  title="Delete Feedback"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            )}

            {activeTab === 'Reports' && (
              <AdminReportsLog />
            )}

          </div>

        </main>
      </div>
    </div>
  );
};

export default DoctorDashboard;
