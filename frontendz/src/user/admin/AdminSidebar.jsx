import pawmeralogo from '../../assets/pawmeralogo.jpg';
import {
  X,
  PawPrint,
  Home as HomeIcon,
  BarChart2,
  Calendar as CalendarIcon,
  Stethoscope,
  Package,
  Monitor,
  MessageSquare,
  Users,
  ClipboardList,
  Lock
} from 'lucide-react';

import useAuthStore from '../../store/useAuthStore';

const AdminSidebar = ({ activeTab, setActiveTab, isSidebarOpen, onClose }) => {
  const role = useAuthStore((state) => state.role);
  const user = useAuthStore((state) => state.user);

  // Tagalog Comment: Listahan ng mga category buttons para sa admin sidebar
  const menuItems = [
    { id: 'Dashboard', label: "Dashboard", icon: BarChart2 },
    { id: 'Calendar', label: "Calendar & Appointments", icon: CalendarIcon },
    { id: 'Medical', label: "Patient Care Directory", icon: Stethoscope },
    { id: 'Profiles', label: "Manage Profiles", icon: Users },
    { id: 'Reports', label: "Activity Logs", icon: ClipboardList },
    { id: 'CMS', label: "Landing Page", icon: Monitor },
    { id: 'Feedbacks', label: "Feedbacks & Reviews", icon: MessageSquare }
  ];

  const getStaffSubRole = () => {
    if (role !== 'receptionist') return 'Admin';
    const storedReceps = localStorage.getItem('receptionist_accounts');
    if (storedReceps) {
      try {
        const list = JSON.parse(storedReceps);
        const match = list.find(r => 
          r.username.toLowerCase() === user?.email?.split('@')[0].toLowerCase() ||
          r.email?.toLowerCase() === user?.email?.toLowerCase()
        );
        if (match && match.role) {
          return match.role;
        }
      } catch (e) {}
    }
    return 'Receptionist';
  };
  const staffSubRole = getStaffSubRole();
  const portalLabel = role === 'admin' ? 'Admin Portal' : (staffSubRole === 'Veterinarian' ? 'Doctor Portal' : 'Staff Portal');

  // Inventory is completely removed from navigation list as requested
  const filteredMenuItems = menuItems.filter(item => item.id !== 'Inventory');

  const checkIsTabAllowed = (tabId) => {
    if (role === 'admin') return true;

    if (role === 'receptionist') {
      // Reports is checked from configured permissions
      if (tabId === 'Reports') {
        const storedReceps = localStorage.getItem('receptionist_accounts');
        if (storedReceps) {
          try {
            const list = JSON.parse(storedReceps);
            const activeRecep = list.find(r => 
              r.username.toLowerCase() === user?.email?.split('@')[0].toLowerCase() ||
              r.email?.toLowerCase() === user?.email?.toLowerCase()
            );
            if (activeRecep && activeRecep.permissions) {
              return activeRecep.permissions.Reports === true;
            }
          } catch (e) {}
        }
        return false; // Default: locked if no permission
      }

      // Profiles is locked for Veterinarians
      if (tabId === 'Profiles') {
        return staffSubRole !== 'Veterinarian';
      }

      // Check configured permissions from localStorage
      const storedReceps = localStorage.getItem('receptionist_accounts');
      if (storedReceps) {
        try {
          const list = JSON.parse(storedReceps);
          const activeRecep = list.find(r => 
            r.username.toLowerCase() === user?.email?.split('@')[0].toLowerCase() ||
            r.email?.toLowerCase() === user?.email?.toLowerCase()
          );
          if (activeRecep && activeRecep.permissions) {
            return activeRecep.permissions[tabId] !== false;
          }
        } catch (e) {}
      }
    }
    return true;
  };

  return (
    <>
      {/* DRAWER OVERLAY BACKDROP - TRANSPARENT */}
      {isSidebarOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-transparent"
        />
      )}

      {/* SIDEBAR MAIN MENU WRAPPER */}
      <aside className={`
        fixed inset-y-0 left-0 w-72 bg-[#063B3F] text-white flex flex-col z-50 transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>

        {/* BRAND IDENTITY BADGE */}
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center bg-white shadow-sm border border-white/10">
              <img src={pawmeralogo} alt="Pawmera logo" className="w-full h-full object-cover" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight block">Pawmera</span>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#E06F47]">{portalLabel}</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white p-1 cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* SIDEBAR TABS LIST */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto custom-sidebar-scrollbar">
          {filteredMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const isAllowed = checkIsTabAllowed(item.id);
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (!isAllowed) {
                    alert("Access restricted to Clinic Administrators.");
                    return;
                  }
                  setActiveTab(item.id);
                  onClose(); // Automatically close mobile drawer on select
                }}
                className={`
                  w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer
                  ${!isAllowed
                    ? 'opacity-40 text-white/50 cursor-not-allowed hover:bg-transparent'
                    : isActive
                    ? 'bg-[#E06F47] text-white shadow-md'
                    : 'text-white/75 hover:bg-white/5 hover:text-white'
                  }
                `}
              >
                <div className="flex items-center gap-3.5 truncate">
                  <Icon className="w-4.5 h-4.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </div>
                {!isAllowed && (
                  <Lock className="w-3.5 h-3.5 text-white/60 shrink-0 ml-1.5" />
                )}
              </button>
            );
          })}
        </nav>

      </aside>
    </>
  );
};

export default AdminSidebar;
