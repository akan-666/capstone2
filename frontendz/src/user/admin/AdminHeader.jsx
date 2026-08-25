import pawmeralogo from '../../assets/pawmeralogo.jpg';
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Menu, Bell, LogOut, PawPrint, ChevronDown, User, AlertCircle, Calendar, Mail, Camera, Trash2, Upload, X, Lock, Settings } from 'lucide-react';
import useAuthStore from '../../store/useAuthStore';

const AdminHeader = ({ onToggleSidebar }) => {
  const navigate = useNavigate();

  // Tagalog Comment: Hook mula sa Zustand store para sa logout action at user session credentials
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const role = useAuthStore((state) => state.role);

  const dashboardLink = role === 'receptionist' ? '/receptionist' : '/admin';
  const portalLabel = role === 'receptionist' ? 'Staff Portal' : 'Admin Portal';
  const userInitial = role === 'receptionist' ? 'S' : 'A';

  const displayRole = useMemo(() => {
    if (role === 'receptionist' && user?.email) {
      const storedReceps = localStorage.getItem('receptionist_accounts');
      if (storedReceps) {
        try {
          const list = JSON.parse(storedReceps);
          const match = list.find(r => 
            r.email?.toLowerCase() === user.email?.toLowerCase() ||
            r.username?.toLowerCase() === user.email?.toLowerCase()
          );
          if (match && match.role) {
            return match.role;
          }
        } catch (e) {}
      }
      return 'Staff';
    }
    return role === 'admin' ? 'Administrator' : 'Staff';
  }, [role, user]);

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [profileData, setProfileData] = useState(() => {
    // If receptionist, look for their user-specific profile in database first
    if (role === 'receptionist' && user?.email) {
      const storedReceps = localStorage.getItem('receptionist_accounts');
      if (storedReceps) {
        try {
          const list = JSON.parse(storedReceps);
          const match = list.find(r =>
            r.username?.toLowerCase() === user.email?.toLowerCase() ||
            r.email?.toLowerCase() === user.email?.toLowerCase()
          );
          if (match) {
            return {
              name: match.fullName || match.username,
              email: match.email,
              avatar: match.avatar || null,
              role: match.role || 'Staff'
            };
          }
        } catch (e) {}
      }

      // Check fallback user-specific localStorage key
      const userKey = `staff_profile_${user.email.toLowerCase()}`;
      const userStored = localStorage.getItem(userKey);
      if (userStored) {
        try {
          return JSON.parse(userStored);
        } catch (e) {}
      }
    }

    const key = role === 'receptionist' ? 'staff_profile_receptionist' : 'staff_profile_admin';
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {}
    }
    return {
      name: role === 'receptionist' ? 'Doc. Ryan Apinan' : 'Doc. Belle Peralta',
      email: role === 'receptionist' ? 'receptionist@pawmera.com' : 'admin@pawmera.com',
      avatar: null
    };
  });

  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editAvatar, setEditAvatar] = useState(null);

  const [activeModalTab, setActiveModalTab] = useState('ProfileInfo');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const loadProfile = () => {
    if (role === 'receptionist' && user?.email) {
      const storedReceps = localStorage.getItem('receptionist_accounts');
      if (storedReceps) {
        try {
          const list = JSON.parse(storedReceps);
          const match = list.find(r => 
            r.username?.toLowerCase() === user.email?.toLowerCase() ||
            r.email?.toLowerCase() === user.email?.toLowerCase()
          );
          if (match) {
            setProfileData({
              name: match.fullName || match.username,
              email: match.email,
              avatar: match.avatar || null,
              role: match.role || 'Staff'
            });
            return;
          }
        } catch (e) {}
      }

      // Check fallback user-specific localStorage key
      const userKey = `staff_profile_${user.email.toLowerCase()}`;
      const userStored = localStorage.getItem(userKey);
      if (userStored) {
        try {
          setProfileData(JSON.parse(userStored));
          return;
        } catch (e) {}
      }
    }

    const key = role === 'receptionist' ? 'staff_profile_receptionist' : 'staff_profile_admin';
    const stored = localStorage.getItem(key);
    if (stored) {
      try {
        const data = JSON.parse(stored);
        setProfileData(data);
      } catch (e) {}
    }
  };

  useEffect(() => {
    loadProfile();
    window.addEventListener('staffProfileUpdated', loadProfile);
    window.addEventListener('storage', loadProfile);
    return () => {
      window.removeEventListener('staffProfileUpdated', loadProfile);
      window.removeEventListener('storage', loadProfile);
    };
  }, [role, user]);

  // Hook to initialize edit states when modal opens
  useEffect(() => {
    if (showProfileModal) {
      setEditName(profileData.name);
      setEditEmail(profileData.email);
      setEditAvatar(profileData.avatar);
      setActiveModalTab('ProfileInfo');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showProfileModal, profileData]);

  // Tagalog Comment: State para sa toggles ng notifications dropdown at account dropdown
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const [appointments, setAppointments] = useState([]);

  // Tagalog Comment: Load appointments para sa real-time admin header notification badge
  useEffect(() => {
    const loadAppts = () => {
      const stored = localStorage.getItem('customer_appointments');
      if (stored) {
        try {
          setAppointments(JSON.parse(stored));
        } catch (e) {
          setAppointments([]);
        }
      }
    };
    loadAppts();
    window.addEventListener('storage', loadAppts);
    // Dinadagdag din natin ang custom event listener para mag-update kahit nasa iisang window
    window.addEventListener('appointmentsUpdated', loadAppts);
    return () => {
      window.removeEventListener('storage', loadAppts);
      window.removeEventListener('appointmentsUpdated', loadAppts);
    };
  }, []);

  const pendingAppts = useMemo(() => {
    return appointments.filter(a => 
      a.status === 'Awaiting Approval' || 
      a.status === 'Awaiting shop\'s approval' || 
      a.status === 'Pending'
    );
  }, [appointments]);

  // DOM Refs para ma-close ang dropdowns kapag nag-click sa labas
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Close dropdowns on outside click action
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setIsNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-100 px-6 h-20 flex items-center justify-between shadow-sm">
      
      {/* LEFT CONTENT: HAMBURGER & BRAND */}
      <div className="flex items-center gap-4">
        
        {/* Toggle Hamburger Button */}
        <button 
          onClick={onToggleSidebar}
          className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors duration-150 cursor-pointer"
        >
          <Menu className="w-5.5 h-5.5" />
        </button>

        {/* Brand identity badge */}
        <Link to={dashboardLink} className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl overflow-hidden shadow-sm flex items-center justify-center bg-white border border-slate-200/50">
            <img src={pawmeralogo} alt="Pawmera logo" className="w-full h-full object-cover" />
          </div>
          <div className="hidden sm:block">
            <span className="text-base font-black text-[#063B3F] tracking-tight block">Pawmera</span>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block -mt-1">{portalLabel}</span>
          </div>
        </Link>

      </div>

      {/* RIGHT CONTENT: NOTIFICATIONS & PROFILE */}
      <div className="flex items-center gap-4">
        
        {/* 1. NOTIFICATION BELL CONTAINER */}
        <div className="relative" ref={notifRef}>
          <button 
            onClick={() => setIsNotifOpen(prev => !prev)}
            className="relative p-2.5 rounded-xl border border-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-all duration-150 cursor-pointer"
          >
            <Bell className="w-4.5 h-4.5" />
            {pendingAppts.length > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white animate-pulse" />
            )}
          </button>

          {/* NOTIFICATION CENTER DROPDOWN POPUP */}
          {isNotifOpen && (
            <div className="absolute right-0 mt-3 w-80 bg-white border border-slate-100 rounded-2xl shadow-xl p-4 space-y-3 z-50 transform origin-top-right transition-all">
              <div className="flex justify-between items-center border-b border-slate-50 pb-2">
                <span className="text-xs font-black text-[#063B3F] uppercase tracking-wider">Notifications Log</span>
                <span className="text-[9px] font-bold bg-red-50 text-red-500 border border-red-100 px-2 py-0.5 rounded-full uppercase">
                  {pendingAppts.length} Pending
                </span>
              </div>
              
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {pendingAppts.length === 0 ? (
                  <p className="text-[10px] text-slate-400 font-semibold text-center py-4">No pending appointment requests.</p>
                ) : (
                  pendingAppts.map((apt) => (
                    <div key={apt.id} className="flex gap-3 p-2 bg-orange-50/30 hover:bg-orange-50/70 border border-orange-100/50 rounded-xl transition-colors">
                      <Calendar className="w-4 h-4 text-[#E06F47] shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] font-black text-[#063B3F] block">New Appointment request</span>
                        <p className="text-[10px] text-slate-500 font-semibold leading-relaxed">
                          {apt.petName} ({apt.service}) requested for {apt.date} at {apt.timeSlot}.
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* 2. ADMIN PROFILE AVATAR CONTAINER */}
        <div className="relative" ref={profileRef}>
          <button 
            onClick={() => setIsProfileOpen(prev => !prev)}
            className="flex items-center gap-2.5 p-1.5 border border-slate-100 rounded-xl hover:bg-slate-50 transition-all duration-150 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-[#063B3F] text-white flex items-center justify-center font-black text-xs overflow-hidden">
              {profileData.avatar ? (
                <img src={profileData.avatar} alt="Staff avatar" className="w-full h-full object-cover" />
              ) : (
                profileData.name ? profileData.name[0].toUpperCase() : userInitial
              )}
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400 hidden sm:block" />
          </button>

          {/* PROFILE OPTIONS DROPDOWN POPUP */}
          {isProfileOpen && (
            <div className="absolute right-0 mt-3 w-56 bg-white border border-slate-100 rounded-2xl shadow-xl p-3 space-y-2 z-50 transform origin-top-right transition-all">
              <div className="px-3 py-2 border-b border-slate-50 text-left">
                <span className="text-xs font-black text-[#063B3F] block truncate">{profileData.name}</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{displayRole}</span>
              </div>

              <button 
                onClick={() => {
                  setIsProfileOpen(false);
                  setShowProfileModal(true);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold text-[#063B3F] hover:bg-slate-50 rounded-xl transition-colors text-left cursor-pointer"
              >
                <Settings className="w-4 h-4 text-[#E06F47]" />
                Account Settings
              </button>

              <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-bold text-red-500 hover:bg-red-50 rounded-xl transition-colors text-left cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>

      </div>

      {/* STAFF PROFILE EDIT MODAL */}
      {showProfileModal && (
        <div className="fixed inset-0 bg-[#063B3F]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 max-w-md w-full overflow-hidden animate-fade-in flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
              <div className="text-left">
                <h3 className="text-base font-black text-[#063B3F] tracking-tight uppercase">Staff Account Settings</h3>
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Manage your staff credentials, display picture, and passwords</p>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="w-8 h-8 rounded-full bg-white hover:bg-slate-100 border border-slate-200/60 flex items-center justify-center text-slate-400 hover:text-slate-600 cursor-pointer shadow-sm transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Tabs Selector */}
            <div className="flex border-b border-slate-100 bg-slate-50/30 shrink-0 select-none">
              <button
                type="button"
                onClick={() => setActiveModalTab('ProfileInfo')}
                className={`flex-1 py-3 text-xs font-black uppercase tracking-wider text-center border-b-2 transition-all cursor-pointer ${activeModalTab === 'ProfileInfo' ? 'border-[#E06F47] text-[#E06F47] bg-white' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
              >
                Profile Info
              </button>
              <button
                type="button"
                onClick={() => setActiveModalTab('ChangePassword')}
                className={`flex-1 py-3 text-xs font-black uppercase tracking-wider text-center border-b-2 transition-all cursor-pointer ${activeModalTab === 'ChangePassword' ? 'border-[#E06F47] text-[#E06F47] bg-white' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
              >
                Change Password
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 custom-sidebar-scrollbar text-center">
              
              {activeModalTab === 'ProfileInfo' ? (
                <>
                  {/* Profile Avatar Uploader */}
                  <div className="flex flex-col items-center gap-3">
                    <div className="relative w-24 h-24 rounded-3xl overflow-hidden bg-[#063B3F]/10 border border-[#063B3F]/10 shadow-inner flex items-center justify-center font-black text-2xl text-[#063B3F]">
                      {editAvatar ? (
                        <img src={editAvatar} alt="Avatar Preview" className="w-full h-full object-cover" />
                      ) : (
                        editName ? editName[0].toUpperCase() : userInitial
                      )}
                      
                      {/* Photo Overlay hover control */}
                      <label className="absolute inset-0 bg-black/45 opacity-0 hover:opacity-100 transition-opacity duration-200 flex items-center justify-center text-white text-[10px] font-black uppercase tracking-wider cursor-pointer select-none">
                        <Camera className="w-5 h-5 mr-1" /> Change
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                setEditAvatar(event.target.result);
                              };
                              reader.readAsDataURL(file);
                            }
                          }} 
                          className="hidden" 
                        />
                      </label>
                    </div>

                    {/* Avatar buttons row */}
                    <div className="flex gap-2">
                      <label className="cursor-pointer bg-[#063B3F]/5 hover:bg-[#063B3F]/10 text-[#063B3F] px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border border-[#063B3F]/10 transition-all select-none">
                        Upload Photo
                        <input 
                          type="file" 
                          accept="image/*" 
                          onChange={(e) => {
                            const file = e.target.files[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                setEditAvatar(event.target.result);
                              };
                              reader.readAsDataURL(file);
                            }
                          }} 
                          className="hidden" 
                        />
                      </label>

                      {editAvatar && (
                        <button
                          type="button"
                          onClick={() => setEditAvatar(null)}
                          className="bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border border-red-100 transition-all cursor-pointer flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Profile Inputs */}
                  <div className="space-y-4 text-left">
                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">Display Name</label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                        <input 
                          type="text" 
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]" 
                          placeholder="Enter display name"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">Email Address</label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                        <input 
                          type="email" 
                          value={editEmail}
                          onChange={(e) => setEditEmail(e.target.value)}
                          className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]" 
                          placeholder="Enter email address"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">Account Role</label>
                      <div className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-bold text-slate-500 select-none text-left uppercase tracking-wider">
                        {displayRole}
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-4 text-left">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">Current Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input 
                        type="password" 
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]" 
                        placeholder="Enter current password"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">New Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input 
                        type="password" 
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]" 
                        placeholder="At least 6 characters"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">Confirm New Password</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input 
                        type="password" 
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F]" 
                        placeholder="Re-enter new password"
                      />
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-slate-100 bg-white flex justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="px-6 py-2.5 border border-slate-200 hover:bg-slate-50 text-xs font-black uppercase tracking-wider text-slate-500 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  if (activeModalTab === 'ProfileInfo') {
                    if (!editName || editName.trim() === '') {
                      alert('Display name cannot be empty.');
                      return;
                    }
                    if (!editEmail || editEmail.trim() === '') {
                      alert('Email address cannot be empty.');
                      return;
                    }

                    if (role === 'receptionist' && user?.email) {
                      const storedReceps = localStorage.getItem('receptionist_accounts');
                      if (storedReceps) {
                        try {
                          const list = JSON.parse(storedReceps);
                          const updatedList = list.map(r => {
                            if (
                              r.username?.toLowerCase() === user.email?.toLowerCase() ||
                              r.email?.toLowerCase() === user.email?.toLowerCase()
                            ) {
                              return {
                                ...r,
                                fullName: editName.trim(),
                                email: editEmail.trim(),
                                avatar: editAvatar
                              };
                            }
                            return r;
                          });
                          localStorage.setItem('receptionist_accounts', JSON.stringify(updatedList));
                        } catch (e) {}
                      }

                      // Set specific user session cache key
                      const userKey = `staff_profile_${user.email.toLowerCase()}`;
                      const updatedData = {
                        name: editName.trim(),
                        email: editEmail.trim(),
                        avatar: editAvatar
                      };
                      localStorage.setItem(userKey, JSON.stringify(updatedData));
                      setProfileData(updatedData);
                    } else {
                      const key = 'staff_profile_admin';
                      const updatedData = {
                        name: editName.trim(),
                        email: editEmail.trim(),
                        avatar: editAvatar
                      };
                      localStorage.setItem(key, JSON.stringify(updatedData));
                      setProfileData(updatedData);
                    }

                    setShowProfileModal(false);
                    
                    // Dispatch events to refresh globally
                    window.dispatchEvent(new Event('staffProfileUpdated'));
                    window.dispatchEvent(new Event('storage'));
                    alert('Profile saved successfully!');
                  } else {
                    if (!currentPassword) {
                      alert('Please enter your current password.');
                      return;
                    }
                    if (!newPassword) {
                      alert('Please enter your new password.');
                      return;
                    }
                    if (newPassword.length < 6) {
                      alert('New password must be at least 6 characters long.');
                      return;
                    }
                    if (newPassword !== confirmNewPassword) {
                      alert('New password and confirmation password do not match.');
                      return;
                    }

                    if (role === 'receptionist' && user?.email) {
                      const storedReceps = localStorage.getItem('receptionist_accounts');
                      if (storedReceps) {
                        try {
                          const list = JSON.parse(storedReceps);
                          const activeRecep = list.find(r => 
                            r.username?.toLowerCase() === user.email?.toLowerCase() ||
                            r.email?.toLowerCase() === user.email?.toLowerCase()
                          );
                          if (activeRecep) {
                            if (currentPassword !== activeRecep.password) {
                              alert('Incorrect current password.');
                              return;
                            }
                            activeRecep.password = newPassword;
                            localStorage.setItem('receptionist_accounts', JSON.stringify(list));
                            setShowProfileModal(false);
                            alert('Password changed successfully!');
                            return;
                          }
                        } catch (e) {}
                      }
                    }

                    const passKey = role === 'receptionist' ? 'staff_password_receptionist' : 'staff_password_admin';
                    const defaultPass = role === 'receptionist' ? 'receptionist123' : 'admin123';
                    const savedPass = localStorage.getItem(passKey) || defaultPass;

                    if (currentPassword !== savedPass) {
                      alert('Incorrect current password.');
                      return;
                    }

                    localStorage.setItem(passKey, newPassword);
                    setShowProfileModal(false);
                    alert('Password changed successfully!');
                  }
                }}
                className="px-8 py-2.5 bg-[#063B3F] hover:bg-[#063B3F]/90 text-white text-xs font-black uppercase tracking-wider rounded-xl shadow-md cursor-pointer flex items-center gap-1.5"
              >
                Save Changes
              </button>
            </div>

          </div>
        </div>
      )}

    </header>
  );
};

export default AdminHeader;
