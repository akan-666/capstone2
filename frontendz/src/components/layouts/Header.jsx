import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PawPrint, LayoutDashboard, Menu, LogOut, Calendar, User, Bell, FileText } from 'lucide-react';
import Button from '../ui/Button';
import useAuthStore from '../../store/useAuthStore';
import pawmeralogo from '../../assets/pawmeralogo.jpg';

// Premium Notification Dropdown Component
const NotificationDropdown = ({ transparent }) => {
  const user = useAuthStore((state) => state.user);
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // Load notifications and defaults
  useEffect(() => {
    const loadNotifs = () => {
      if (!user?.email) return;
      const stored = localStorage.getItem('customer_pet_notifications');
      let list = [];
      if (stored) {
        try {
          list = JSON.parse(stored);
        } catch (e) {
          list = [];
        }
      } else {
        // Set premium default notifications for kylezkiex09@gmail.com
        list = [
          {
            id: 'mock-1',
            ownerEmail: 'kylezkiex09@gmail.com',
            petName: 'Akaka',
            title: 'Pet Status Updated 🐾',
            message: 'Akaka\'s status has been updated to "Confined / Admitted".',
            time: '07:20 PM 08/06/2026',
            read: false
          },
          {
            id: 'mock-2',
            ownerEmail: 'kylezkiex09@gmail.com',
            petName: 'Dave',
            title: 'New Medical Record 📝',
            message: 'A new medical record "Rabies Vaccine Booster" has been added for Dave.',
            time: '02:15 PM 08/05/2026',
            read: true
          }
        ];
        localStorage.setItem('customer_pet_notifications', JSON.stringify(list));
      }
      const userNotifs = list.filter(n => n.ownerEmail?.toLowerCase() === user.email?.toLowerCase());
      setNotifications(userNotifs);
    };

    loadNotifs();

    window.addEventListener('notificationsUpdated', loadNotifs);
    window.addEventListener('storage', loadNotifs);

    return () => {
      window.removeEventListener('notificationsUpdated', loadNotifs);
      window.removeEventListener('storage', loadNotifs);
    };
  }, [user]);

  // Hook to detect updates in customer_pets and auto-generate notifications
  useEffect(() => {
    const detectPetChanges = () => {
      if (!user?.email) return;
      const storedPets = localStorage.getItem('customer_pets');
      if (!storedPets) return;
      
      let pets = [];
      try {
        pets = JSON.parse(storedPets);
      } catch (e) {
        return;
      }
      
      const prevStored = localStorage.getItem('last_seen_customer_pets');
      if (!prevStored) {
        localStorage.setItem('last_seen_customer_pets', JSON.stringify(pets));
        return;
      }
      
      let prevPets = [];
      try {
        prevPets = JSON.parse(prevStored);
      } catch (e) {
        return;
      }
      
      let newNotifs = [];
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString();
      
      pets.forEach(pet => {
        const prevPet = prevPets.find(p => p.id === pet.id);
        if (!prevPet) return;
        
        // 1. Status change
        if (pet.status !== prevPet.status) {
          newNotifs.push({
            id: `notif-status-${pet.id}-${Date.now()}-${Math.random()}`,
            ownerEmail: pet.ownerEmail,
            petName: pet.name,
            title: 'Pet Status Updated 🐾',
            message: `${pet.name}'s status has been updated to "${pet.status}".`,
            time: nowStr,
            read: false
          });
        }
        
        // 2. Confinement log update
        const petAttending = pet.confinement?.attendingVet || 'Clinic Vet';
        const petLog = pet.confinement?.latestLog || '';
        const prevLog = prevPet.confinement?.latestLog || '';
        if (petLog !== prevLog && petLog) {
          newNotifs.push({
            id: `notif-conf-${pet.id}-${Date.now()}-${Math.random()}`,
            ownerEmail: pet.ownerEmail,
            petName: pet.name,
            title: 'Confinement Log Update 🏥',
            message: `${pet.name}'s attending vet (${petAttending}) added a log: "${petLog}".`,
            time: nowStr,
            read: false
          });
        }
        
        // 3. New medical history record
        const petHistLength = pet.history?.length || 0;
        const prevHistLength = prevPet.history?.length || 0;
        if (petHistLength > prevHistLength && pet.history) {
          const latestHist = pet.history[pet.history.length - 1];
          newNotifs.push({
            id: `notif-hist-${pet.id}-${Date.now()}-${Math.random()}`,
            ownerEmail: pet.ownerEmail,
            petName: pet.name,
            title: 'New Medical Record 📝',
            message: `A new medical record "${latestHist.title || 'Consultation'}" has been added for ${pet.name}.`,
            time: nowStr,
            read: false
          });
        }
      });
      
      if (newNotifs.length > 0) {
        const storedNotifs = localStorage.getItem('customer_pet_notifications');
        let currentNotifs = [];
        if (storedNotifs) {
          try {
            currentNotifs = JSON.parse(storedNotifs);
          } catch(e) {}
        }
        const updatedNotifs = [...newNotifs, ...currentNotifs];
        localStorage.setItem('customer_pet_notifications', JSON.stringify(updatedNotifs));
        window.dispatchEvent(new Event('notificationsUpdated'));
      }
      
      localStorage.setItem('last_seen_customer_pets', JSON.stringify(pets));
    };
    
    window.addEventListener('storage', detectPetChanges);
    window.addEventListener('appointmentsUpdated', detectPetChanges);
    
    detectPetChanges();
    
    return () => {
      window.removeEventListener('storage', detectPetChanges);
      window.removeEventListener('appointmentsUpdated', detectPetChanges);
    };
  }, [user]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = () => {
    const stored = localStorage.getItem('customer_pet_notifications');
    if (stored) {
      try {
        const all = JSON.parse(stored);
        const updated = all.map(n => {
          if (n.ownerEmail?.toLowerCase() === user?.email?.toLowerCase()) {
            return { ...n, read: true };
          }
          return n;
        });
        localStorage.setItem('customer_pet_notifications', JSON.stringify(updated));
        window.dispatchEvent(new Event('notificationsUpdated'));
      } catch (e) {}
    }
  };

  const handleNotifClick = (id) => {
    const stored = localStorage.getItem('customer_pet_notifications');
    if (stored) {
      try {
        const all = JSON.parse(stored);
        const updated = all.map(n => {
          if (n.id === id) {
            return { ...n, read: true };
          }
          return n;
        });
        localStorage.setItem('customer_pet_notifications', JSON.stringify(updated));
        window.dispatchEvent(new Event('notificationsUpdated'));
      } catch (e) {}
    }
  };

  return (
    <div 
      className="relative py-2 -my-2"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button 
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`relative p-2 rounded-full cursor-pointer transition-all border-none flex items-center justify-center outline-none ${
          transparent 
            ? 'bg-white/10 hover:bg-white/20 text-white' 
            : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
        }`}
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-[#E06F47] text-white text-[8px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center border border-white shadow-sm animate-bounce">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-[calc(100%-4px)] w-80 bg-white border border-slate-100 rounded-[2rem] shadow-2xl py-3.5 z-[9999] flex flex-col">
          <div className="px-4 pb-2 border-b border-slate-50 flex justify-between items-center shrink-0">
            <div className="text-left">
              <span className="text-xs font-black text-[#063B3F] tracking-wide block">Pet Notifications</span>
              <span className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">{unreadCount} Unread Updates</span>
            </div>
            {unreadCount > 0 && (
              <button 
                onClick={handleMarkAllRead}
                className="text-[9px] font-black uppercase text-[#E06F47] hover:underline cursor-pointer border-none bg-transparent"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto custom-sidebar-scrollbar flex-1">
            {notifications.length === 0 ? (
              <div className="p-8 text-center flex flex-col items-center justify-center text-slate-400">
                <Bell className="w-8 h-8 text-slate-300 mb-2 stroke-[1.5]" />
                <p className="text-[10px] font-bold uppercase tracking-wider">All Caught Up!</p>
                <p className="text-[9px] text-slate-400 font-medium mt-1">No pet updates yet.</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <div 
                  key={notif.id}
                  onClick={() => handleNotifClick(notif.id)}
                  className={`px-4 py-3 border-b border-slate-50 flex gap-3 text-left transition-colors cursor-pointer ${
                    notif.read ? 'hover:bg-slate-50/50' : 'bg-orange-50/30 hover:bg-orange-50/50'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center ${
                    notif.title.includes('Status') 
                      ? 'bg-amber-50 text-[#E06F47]' 
                      : notif.title.includes('Confinement')
                      ? 'bg-rose-50 text-rose-500'
                      : 'bg-indigo-50 text-indigo-500'
                  }`}>
                    {notif.title.includes('Status') ? (
                      <PawPrint className="w-4 h-4" />
                    ) : (
                      <FileText className="w-4 h-4" />
                    )}
                  </div>

                  <div className="flex-1 space-y-0.5 min-w-0">
                    <div className="flex justify-between items-start gap-1">
                      <span className="text-[10px] font-black text-[#063B3F] truncate block tracking-wide">{notif.title}</span>
                      {!notif.read && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E06F47] shrink-0 mt-1" />
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 font-semibold leading-relaxed break-words">{notif.message}</p>
                    <span className="text-[8px] text-slate-400 font-bold block">{notif.time}</span>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="px-4 pt-2 border-t border-slate-50 text-center shrink-0">
            <Link 
              to="/customer/pets"
              onClick={() => setIsOpen(false)}
              className="text-[9px] font-black uppercase text-[#063B3F] hover:underline block"
            >
              View My Pets Portal &rarr;
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

// Tagalog Comment: Sub-component para sa user profile dropdown pill
const ProfileDropdown = ({ transparent }) => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const [isOpen, setIsOpen] = useState(false);

  const handleLogoutClick = () => {
    logout();
    setIsOpen(false);
    window.location.href = '/';
  };

  // Capitalize display initial based on name first, then email prefix first letter
  const displayInitial = React.useMemo(() => {
    if (user?.name) return user.name[0].toUpperCase();
    if (user?.email) {
      const prefix = user.email.split('@')[0];
      if (prefix) return prefix[0].toUpperCase();
    }
    return 'K';
  }, [user]);

  return (
    <div 
      className="relative py-2 -my-2"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <div 
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2.5 border rounded-full pl-3 pr-2 py-1.5 cursor-pointer shadow-sm hover:shadow-md transition-all select-none ${
          transparent 
            ? 'border-white/30 bg-white/10 text-white' 
            : 'border-slate-200 bg-white text-slate-800'
        }`}
      >
        <Menu className={`w-4 h-4 ${transparent ? 'text-white' : 'text-slate-500'}`} />
        <div className="w-7 h-7 rounded-full bg-[#063B3F] flex items-center justify-center text-white font-black text-xs overflow-hidden">
          {user?.avatar ? (
            <img src={user.avatar} className="w-full h-full object-cover" alt="User profile" />
          ) : (
            displayInitial
          )}
        </div>
      </div>

      {isOpen && (
        <div className="absolute right-0 top-[calc(100%-4px)] w-56 bg-white border border-slate-100 rounded-2xl shadow-xl py-2 z-50">
          <div className="px-4 py-2 border-b border-slate-50">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Logged in as</span>
            <span className="text-xs font-bold text-[#063B3F] truncate block">{user?.email || 'Customer'}</span>
          </div>
          <Link
            to="/customer/profile"
            onClick={() => setIsOpen(false)}
            className="w-full text-left px-4 py-2.5 hover:bg-slate-50 text-xs font-bold text-[#063B3F] transition-colors flex items-center gap-2 cursor-pointer border-b border-slate-50"
          >
            <User className="w-4 h-4 text-[#E06F47]" />
            My Profile
          </Link>
          <Link
            to="/customer/pets"
            onClick={() => setIsOpen(false)}
            className="w-full text-left px-4 py-2.5 hover:bg-slate-50 text-xs font-bold text-[#063B3F] transition-colors flex items-center gap-2 cursor-pointer border-b border-slate-50"
          >
            <PawPrint className="w-4 h-4 text-[#E06F47]" />
            My Pets
          </Link>
          <Link
            to="/customer/appointments"
            onClick={() => setIsOpen(false)}
            className="w-full text-left px-4 py-2.5 hover:bg-slate-50 text-xs font-bold text-[#063B3F] transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-[#E06F47]" />
            My Appointments
          </Link>
          <button
            onClick={handleLogoutClick}
            className="w-full text-left px-4 py-2.5 hover:bg-slate-50 text-xs font-bold text-red-500 transition-colors flex items-center gap-2 border-t border-slate-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-red-500" />
            Logout
          </button>
        </div>
      )}
    </div>
  );
};

const Header = ({ transparent }) => {
  // Tagalog Comment: Hook para malaman ang kasalukuyang URL path ng website
  const location = useLocation();

  // Tagalog Comment: Kinukuha ang auth details mula sa Zustand store para sa conditional buttons
  const token = useAuthStore((state) => state.token);
  const role = useAuthStore((state) => state.role);

  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    
    // Check initial scroll position
    handleScroll();
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isHeaderTransparent = transparent && !isScrolled;

  // Tagalog Comment: Mga state indicator para malaman kung alin ang active navigation tab
  const isHomeActive = location.pathname === '/';
  const isServicesActive = location.pathname === '/services';
  const isAboutActive = location.pathname === '/about';
  const isContactActive = location.pathname === '/contact';

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${
      isHeaderTransparent 
        ? 'bg-transparent border-b border-transparent shadow-none' 
        : 'bg-[#FCFBFA]/90 backdrop-blur-md border-b border-slate-100'
    }`}>
      <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
        
        {/* LOGO AND BRAND IDENTITY */}
        <Link to="/" className="flex items-center gap-3 hover:opacity-90 transition-all duration-200">
          <div className="w-10 h-10 rounded-xl overflow-hidden shadow-md flex items-center justify-center bg-white border border-slate-100/50">
            <img src={pawmeralogo} alt="Pawmera logo" className="w-full h-full object-cover" />
          </div>
          <div>
            <span className={`text-xl font-black tracking-tight block transition-colors ${isHeaderTransparent ? 'text-white' : 'text-[#063B3F]'}`}>Pawmera</span>
            <span className={`text-[10px] font-bold uppercase tracking-widest block -mt-1 transition-colors ${isHeaderTransparent ? 'text-slate-200' : 'text-slate-400'}`}>Animal Clinic</span>
          </div>
        </Link>

        {/* NAVIGATION SYSTEM LAYOUT */}
        <nav className={`hidden md:flex items-center gap-8 text-xs font-bold uppercase tracking-wider ${isHeaderTransparent ? 'text-white/80' : 'text-slate-400'}`}>
          <Link 
            to="/" 
            className={`pb-1 transition-all ${
              isHomeActive 
                ? 'text-[#E06F47] border-b-2 border-[#E06F47]' 
                : (isHeaderTransparent ? 'text-white/80 hover:text-white hover:border-b-2 hover:border-white' : 'text-slate-500 hover:text-[#063B3F] hover:border-b-2 hover:border-[#063B3F]')
            }`}
          >
            Home
          </Link>
          <Link 
            to="/services" 
            className={`pb-1 transition-all ${
              isServicesActive 
                ? 'text-[#E06F47] border-b-2 border-[#E06F47]' 
                : (isHeaderTransparent ? 'text-white/80 hover:text-white hover:border-b-2 hover:border-white' : 'text-slate-500 hover:text-[#063B3F] hover:border-b-2 hover:border-[#063B3F]')
            }`}
          >
            Services
          </Link>
          <Link 
            to="/about" 
            className={`pb-1 transition-all ${
              isAboutActive 
                ? 'text-[#E06F47] border-b-2 border-[#E06F47]' 
                : (isHeaderTransparent ? 'text-white/80 hover:text-white hover:border-b-2 hover:border-white' : 'text-slate-500 hover:text-[#063B3F] hover:border-b-2 hover:border-[#063B3F]')
            }`}
          >
            About
          </Link>
          <Link 
            to="/contact" 
            className={`pb-1 transition-all ${
              isContactActive 
                ? 'text-[#E06F47] border-b-2 border-[#E06F47]' 
                : (isHeaderTransparent ? 'text-white/80 hover:text-white hover:border-b-2 hover:border-white' : 'text-slate-500 hover:text-[#063B3F] hover:border-b-2 hover:border-[#063B3F]')
            }`}
          >
            Contact Us
          </Link>
        </nav>

        {/* AUTHENTICATION PORTAL TRIGGERS */}
        <div>
          {token ? (
            <div className="flex items-center gap-3">
              {role === 'admin' ? (
                <Link to="/admin">
                  <Button variant="accent" size="sm" className="rounded-lg flex items-center gap-1.5 px-3">
                    <LayoutDashboard className="w-4 h-4" />
                    Back to Portal
                  </Button>
                </Link>
              ) : (
                <div className="flex items-center gap-3.5">
                  <NotificationDropdown transparent={isHeaderTransparent} />
                  <ProfileDropdown transparent={isHeaderTransparent} />
                </div>
              )}
            </div>
          ) : (
            <Link to="/login">
              <Button 
                variant={isHeaderTransparent ? 'white' : 'primary'} 
                size="md" 
                className="rounded-lg"
              >
                Login
              </Button>
            </Link>
          )}
        </div>

      </div>
    </header>
  );
};

export default Header;
