import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Plus, 
  Search, 
  User, 
  Mail, 
  Shield, 
  Check, 
  X, 
  Edit2, 
  Trash2, 
  Settings,
  Phone,
  MapPin,
  Calendar,
  Lock
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell
} from '../../components/ui/Table';
import { formatDateOnly } from '../../formats/Date';
import useAuthStore from '../../store/useAuthStore';

const AdminManageProfiles = ({ isReceptionist }) => {
  const role = useAuthStore((state) => state.role);
  const user = useAuthStore((state) => state.user);

  const todayFormatted = useMemo(() => {
    const today = new Date();
    return `${today.getMonth() + 1}/${today.getDate()}/${today.getFullYear()}`;
  }, []);

  const todayLongFormatted = useMemo(() => {
    const today = new Date();
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    return `${months[today.getMonth()]} ${today.getDate()}, ${today.getFullYear()}`;
  }, []);

  // Sub-tabs: 'clients' para sa Customer profiles, 'receptionists' para sa Receptionist profiles
  const [activeSubTab, setActiveSubTab] = useState('clients');
  const currentTab = (isReceptionist || role !== 'admin') ? 'clients' : activeSubTab;
  const [searchTerm, setSearchTerm] = useState('');
  
  // States para sa modal ng pag-add at pag-configure ng permissions ng receptionist
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPermsModal, setShowPermsModal] = useState(false);
  const [selectedRecep, setSelectedRecep] = useState(null);

  // States para sa modal ng pag-register ng walk-in client profile
  const [showAddClientModal, setShowAddClientModal] = useState(false);
  const [clientFirstName, setClientFirstName] = useState('');
  const [clientLastName, setClientLastName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [clientBirthdate, setClientBirthdate] = useState('');

  // States para sa pet ng walk-in client
  const [cPetName, setCPetName] = useState('');
  const [cPetType, setCPetType] = useState('Dog');
  const [cPetBreed, setCPetBreed] = useState('');
  const [cPetAge, setCPetAge] = useState('');
  const [cPetGender, setCPetGender] = useState('Male');

  // States for Edit Client Modal
  const [isEditClientModalOpen, setIsEditClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [editClientFirstName, setEditClientFirstName] = useState('');
  const [editClientLastName, setEditClientLastName] = useState('');
  const [editClientEmail, setEditClientEmail] = useState('');
  const [editClientPhone, setEditClientPhone] = useState('');
  const [editClientAddress, setEditClientAddress] = useState('');

  const [showViewPetsModal, setShowViewPetsModal] = useState(false);
  const [viewingClientPets, setViewingClientPets] = useState([]);
  const [viewingClientName, setViewingClientName] = useState('');

  // States for Immediate Walk-in Appointment Intake
  const [createImmediateAppt, setCreateImmediateAppt] = useState(false);
  const [walkInServiceNeeded, setWalkInServiceNeeded] = useState('Consultation');
  const [walkInAssignedVet, setWalkInAssignedVet] = useState('Anyone available');
  const [walkInTimeSlot, setWalkInTimeSlot] = useState(() => {
    const hours = new Date().getHours();
    if (hours >= 0 && hours < 2) return '12:00 AM - 02:00 AM';
    if (hours >= 2 && hours < 4) return '02:00 AM - 04:00 AM';
    if (hours >= 4 && hours < 6) return '04:00 AM - 06:00 AM';
    if (hours >= 6 && hours < 8) return '06:00 AM - 08:00 AM';
    if (hours >= 8 && hours < 10) return '08:00 AM - 10:00 AM';
    if (hours >= 10 && hours < 12) return '10:00 AM - 12:00 PM';
    if (hours >= 12 && hours < 14) return '12:00 PM - 02:00 PM';
    if (hours >= 14 && hours < 16) return '02:00 PM - 04:00 PM';
    if (hours >= 16 && hours < 18) return '04:00 PM - 06:00 PM';
    if (hours >= 18 && hours < 20) return '06:00 PM - 08:00 PM';
    if (hours >= 20 && hours < 22) return '08:00 PM - 10:00 PM';
    return '10:00 PM - 12:00 AM';
  });

  // Form states para sa receptionist account
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [staffRole, setStaffRole] = useState('Receptionist');
  
  // Listahan ng receptionist accounts sa state, nire-retrieve mula sa localStorage
  const [receptionists, setReceptionists] = useState([]);
  const [clients, setClients] = useState([]);

  // Tagalog Comment: Utility array para sa sidebar menu ids at description labels ng receptionist
  const tabMetadata = useMemo(() => [
    { id: 'Dashboard', label: 'Dashboard', desc: 'View revenue graphs, dashboard panels, and pet statistics.' },
    { id: 'Calendar', label: 'Calendar & Appointments', desc: 'Approve, decline, reschedule, and set up client schedules.' },
    { id: 'Medical', label: 'Patient Care Directory', desc: 'Create, update, and review medical history & immunization cards.' },
    { id: 'Reports', label: 'Activity Logs', desc: 'View system audit logs and action reports under vet & front desk.' },
    { id: 'CMS', label: 'Landing Page Settings', desc: 'Change clinic details, promos, banner headlines, and active slides.' },
    { id: 'Feedbacks', label: 'Feedbacks & Reviews', desc: 'View, filter, and review client comments and ratings.' }
  ], []);

  // Tagalog Comment: Load receptionist accounts mula sa localStorage
  const loadReceptionists = useCallback(() => {
    const stored = localStorage.getItem('receptionist_accounts');
    const defaultRecep = [
      {
        username: 'receptionist',
        password: 'receptionist123',
        fullName: 'Doc. Ryan Apinan',
        email: 'receptionist@pawmera.com',
        phone: '+63 917 999 8888',
        address: 'Tanza, Cavite',
        birthdate: '1992-04-12',
        role: 'Receptionist',
        permissions: {
          Dashboard: true,
          Calendar: true,
          Medical: true,
          Inventory: true,
          CMS: true,
          Feedbacks: true,
          Reports: false
        }
      },
      {
        username: 'doctor',
        password: 'doctor123',
        fullName: 'Doc. Hansel Cruz',
        email: 'doctor@pawmera.com',
        phone: '+63 928 333 4444',
        address: 'Tanza, Cavite',
        birthdate: '1988-06-15',
        role: 'Veterinarian',
        permissions: {
          Dashboard: true,
          Calendar: true,
          Medical: true,
          Inventory: true,
          CMS: false,
          Feedbacks: true,
          Reports: true
        }
      }
    ];

    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.length === 0) {
          localStorage.setItem('receptionist_accounts', JSON.stringify(defaultRecep));
          setReceptionists(defaultRecep);
        } else {
          setReceptionists(parsed);
        }
      } catch (e) {
        setReceptionists(defaultRecep);
      }
    } else {
      localStorage.setItem('receptionist_accounts', JSON.stringify(defaultRecep));
      setReceptionists(defaultRecep);
    }
  }, []);

  const loadClients = useCallback(() => {
    const defaultUsers = [
      { firstName: 'Kyle', lastName: 'Perez', name: 'Kyle Perez', email: 'kylezkiex09@gmail.com', phone: '+63 9167418022', address: 'Blk. 2B Lot 55, Landmass Park Subdivision, Tanza, 4108 Cavite', birthdate: '2000-05-15', role: 'Customer', accountType: 'Online' },
      { firstName: 'Maria', lastName: 'Clara', name: 'Maria Clara', email: 'mariaclara@gmail.com', phone: '+63 9012345678', address: 'Tanza, Cavite', birthdate: '1995-12-08', role: 'Customer', accountType: 'Online' },
      { firstName: 'Juan', lastName: 'Dela Cruz', name: 'Juan Dela Cruz', email: 'juan@gmail.com', phone: '+63 9209563686', address: 'Gen. Trias, Cavite', birthdate: '1990-01-01', role: 'Customer', accountType: 'Online' }
    ];

    const stored = localStorage.getItem('registered_users');
    let converted = [];
    if (stored) {
      try {
        const list = JSON.parse(stored);
        converted = list.map(u => ({
          firstName: u.firstName || '',
          lastName: u.lastName || '',
          name: u.firstName ? `${u.firstName} ${u.lastName}` : (u.name || u.email.split('@')[0]),
          email: u.email,
          phone: u.phone || 'N/A',
          address: u.address || 'N/A',
          birthdate: u.birthdate || 'N/A',
          role: u.role || 'Customer',
          accountType: u.accountType || 'Online'
        }));
      } catch (e) {}
    }

    const merged = [...converted];
    defaultUsers.forEach(defU => {
      if (!merged.some(u => u.email.toLowerCase() === defU.email.toLowerCase())) {
        merged.push(defU);
      }
    });

    setClients(merged);
  }, []);

  useEffect(() => {
    loadReceptionists();
    loadClients();
    window.addEventListener('storage', loadReceptionists);
    window.addEventListener('storage', loadClients);
    return () => {
      window.removeEventListener('storage', loadReceptionists);
      window.removeEventListener('storage', loadClients);
    };
  }, [loadReceptionists, loadClients]);

  // Lock body scroll when any modal is open to hide background scrollbar
  useEffect(() => {
    const isAnyModalOpen = showAddModal || showPermsModal || showAddClientModal || isEditClientModalOpen || showViewPetsModal;
    if (isAnyModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [showAddModal, showPermsModal, showAddClientModal, isEditClientModalOpen, showViewPetsModal]);

  // Tagalog Comment: I-filter ang mga client profile base sa inilagay na search term
  const filteredClients = useMemo(() => {
    return clients.filter(c => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [clients, searchTerm]);

  // Tagalog Comment: I-filter ang mga receptionist profiles base sa search term
  const filteredReceptionists = useMemo(() => {
    return receptionists.filter(r => 
      r.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [receptionists, searchTerm]);

  // Action Handler: Pag-add ng bagong receptionist profile account
  const handleAddReceptionist = (e) => {
    e.preventDefault();
    if (!fullName || !username || !email || !password) {
      alert('Please fill in all required fields.');
      return;
    }

    // Suriin kung umiiral na ang username o email
    if (receptionists.some(r => r.username.toLowerCase() === username.toLowerCase() || r.email.toLowerCase() === email.toLowerCase())) {
      alert('Username or Email is already registered.');
      return;
    }

    const newRecep = {
      fullName,
      username,
      email,
      password,
      role: staffRole,
      phone: phone || 'N/A',
      address: address || 'N/A',
      birthdate: birthdate || 'N/A',
      permissions: {
        Dashboard: true,
        Calendar: true,
        Medical: true,
        Inventory: true,
        CMS: true,
        Feedbacks: true
      }
    };

    const updated = [...receptionists, newRecep];
    localStorage.setItem('receptionist_accounts', JSON.stringify(updated));
    setReceptionists(updated);

    // Reset forms
    setFullName('');
    setUsername('');
    setEmail('');
    setPassword('');
    setPhone('');
    setAddress('');
    setBirthdate('');
    setStaffRole('Receptionist');
    setShowAddModal(false);
    
    // Dispatch event para ma-sync ang credentials
    window.dispatchEvent(new Event('storage'));
  };

  // Action Handler: Pag-register ng walk-in client at alagang hayop (pet) nito
  const handleRegisterClient = (e) => {
    e.preventDefault();
    if (!clientFirstName || !clientLastName || !clientEmail) {
      alert('Please fill in all required fields (First Name, Last Name, and Email).');
      return;
    }

    if (createImmediateAppt && !cPetName.trim()) {
      alert('Pet name is required to create an immediate walk-in appointment.');
      return;
    }

    // Suriin kung umiiral na ang email
    const storedUsers = localStorage.getItem('registered_users');
    let usersList = [];
    if (storedUsers) {
      try {
        usersList = JSON.parse(storedUsers);
      } catch (err) {}
    }

    const emailExists = usersList.some(u => u.email.toLowerCase() === clientEmail.toLowerCase()) || 
                        ['kylezkiex09@gmail.com', 'mariaclara@gmail.com', 'juan@gmail.com'].includes(clientEmail.toLowerCase());

    if (emailExists) {
      alert('A user with this email address is already registered.');
      return;
    }

    // I-save ang customer profile account details
    const newClient = {
      firstName: clientFirstName,
      lastName: clientLastName,
      email: clientEmail,
      phone: clientPhone || 'N/A',
      address: clientAddress || 'N/A',
      birthdate: clientBirthdate || 'N/A',
      password: 'walkin123', // Default password for walk-in profiles
      role: 'Customer',
      accountType: 'Walk-In'
    };

    usersList.push(newClient);
    localStorage.setItem('registered_users', JSON.stringify(usersList));

    // Kung may inilagay na pet details, i-save din sa customer_pets database
    if (cPetName.trim()) {
      const storedPets = localStorage.getItem('customer_pets');
      let petsList = [];
      if (storedPets) {
        try {
          petsList = JSON.parse(storedPets);
        } catch (err) {}
      }

      const newPetObj = {
        id: `pet-manual-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        ownerEmail: clientEmail,
        name: cPetName.trim(),
        type: cPetType,
        breed: cPetBreed || 'Not specified',
        age: cPetAge || 'Not specified',
        gender: cPetGender || 'Male',
        status: 'In-Clinic / Under Observation',
        confinement: null,
        vaccines: [],
        nextDueAlert: '',
        history: []
      };

      petsList.push(newPetObj);
      localStorage.setItem('customer_pets', JSON.stringify(petsList));
    }

    // Kung in-intake agad
    if (createImmediateAppt && cPetName.trim()) {
      const newApt = {
        id: 'APT-2026-' + Math.floor(10000 + Math.random() * 90000),
        petName: cPetName.trim(),
        reason: 'Walk-In Intake / Direct Intake',
        service: walkInServiceNeeded,
        practitioner: walkInAssignedVet,
        date: todayLongFormatted,
        timeSlot: walkInTimeSlot,
        status: 'Approved',
        clinic: 'Pawmera Animal Clinic',
        address: 'Blk. 2B Lot 55, Landmass Park Subdivision, Tanza, 4108 Cavite',
        email: clientEmail,
        phone: clientPhone || 'N/A'
      };

      const storedAppts = localStorage.getItem('customer_appointments');
      let apptsList = [];
      if (storedAppts) {
        try {
          apptsList = JSON.parse(storedAppts);
        } catch (err) {}
      }
      apptsList.unshift(newApt);
      localStorage.setItem('customer_appointments', JSON.stringify(apptsList));
    }

    alert('Walk-in client profile successfully registered!');
    
    // Reset forms
    setClientFirstName('');
    setClientLastName('');
    setClientEmail('');
    setClientPhone('');
    setClientAddress('');
    setClientBirthdate('');
    setCPetName('');
    setCPetType('Dog');
    setCPetBreed('');
    setCPetAge('');
    setCPetGender('Male');
    setCreateImmediateAppt(false);
    setWalkInServiceNeeded('Consultation');
    setWalkInAssignedVet('Anyone available');
    setWalkInTimeSlot(() => {
      const hours = new Date().getHours();
      if (hours >= 0 && hours < 2) return '12:00 AM - 02:00 AM';
      if (hours >= 2 && hours < 4) return '02:00 AM - 04:00 AM';
      if (hours >= 4 && hours < 6) return '04:00 AM - 06:00 AM';
      if (hours >= 6 && hours < 8) return '06:00 AM - 08:00 AM';
      if (hours >= 8 && hours < 10) return '08:00 AM - 10:00 AM';
      if (hours >= 10 && hours < 12) return '10:00 AM - 12:00 PM';
      if (hours >= 12 && hours < 14) return '12:00 PM - 02:00 PM';
      if (hours >= 14 && hours < 16) return '02:00 PM - 04:00 PM';
      if (hours >= 16 && hours < 18) return '04:00 PM - 06:00 PM';
      if (hours >= 18 && hours < 20) return '06:00 PM - 08:00 PM';
      if (hours >= 20 && hours < 22) return '08:00 PM - 10:00 PM';
      return '10:00 PM - 12:00 AM';
    });
    setShowAddClientModal(false);

    // I-broadcast ang mga updates para mag-sync sa lahat ng dashboards
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new Event('registeredUsersUpdated'));
    window.dispatchEvent(new Event('petsUpdated'));
    window.dispatchEvent(new Event('appointmentsUpdated'));
  };

  // Action Handler: Pag-delete ng client profile account
  const handleDeleteClient = (clientEmail) => {
    if (!window.confirm(`Are you sure you want to delete client account "${clientEmail}"? This will permanently delete their profile.`)) {
      return;
    }

    const storedUsers = localStorage.getItem('registered_users');
    if (storedUsers) {
      try {
        const list = JSON.parse(storedUsers);
        const updated = list.filter(u => u.email.toLowerCase() !== clientEmail.toLowerCase());
        localStorage.setItem('registered_users', JSON.stringify(updated));
      } catch (err) {}
    }

    loadClients();
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new Event('registeredUsersUpdated'));
  };

  // Action Handler: Pag-delete ng receptionist profile account
  const handleDeleteReceptionist = (recepUsername) => {
    if (!window.confirm(`Are you sure you want to delete receptionist account "${recepUsername}"?`)) {
      return;
    }

    const updated = receptionists.filter(r => r.username !== recepUsername);
    localStorage.setItem('receptionist_accounts', JSON.stringify(updated));
    setReceptionists(updated);
    
    if (selectedRecep?.username === recepUsername) {
      setSelectedRecep(null);
      setShowPermsModal(false);
    }
    window.dispatchEvent(new Event('storage'));
  };

  // Action Handler: Pag-toggle ng partikular na permission key ng receptionist
  const handleTogglePermission = (tabId) => {
    if (!selectedRecep) return;
    
    const updatedPerms = {
      ...selectedRecep.permissions,
      [tabId]: !selectedRecep.permissions[tabId]
    };

    const updatedRecep = {
      ...selectedRecep,
      permissions: updatedPerms
    };

    setSelectedRecep(updatedRecep);

    // I-save din agad sa local list
    const updatedList = receptionists.map(r => r.username === selectedRecep.username ? updatedRecep : r);
    localStorage.setItem('receptionist_accounts', JSON.stringify(updatedList));
    setReceptionists(updatedList);
    window.dispatchEvent(new Event('storage'));
  };

  const getClientPetsString = (clientEmail) => {
    const storedPets = localStorage.getItem('customer_pets');
    if (storedPets) {
      try {
        const list = JSON.parse(storedPets);
        const matched = list.filter(p => p.ownerEmail?.toLowerCase() === clientEmail?.toLowerCase());
        if (matched.length > 0) {
          return matched.map(p => `${p.name} (${p.type || 'Dog'})`).join(', ');
        }
      } catch (e) {}
    }
    return 'No registered pets';
  };

  const handleEditClientClick = (client) => {
    setEditingClient(client);
    setEditClientFirstName(client.firstName || client.name?.split(' ')[0] || '');
    setEditClientLastName(client.lastName || client.name?.split(' ').slice(1).join(' ') || '');
    setEditClientEmail(client.email);
    setEditClientPhone(client.phone === 'N/A' ? '' : client.phone);
    setEditClientAddress(client.address === 'N/A' ? '' : client.address);
    setIsEditClientModalOpen(true);
  };

  const handleSaveClientEdit = (e) => {
    e.preventDefault();
    if (!editClientFirstName || !editClientLastName || !editClientEmail) {
      alert('First Name, Last Name, and Email are required.');
      return;
    }

    const storedUsers = localStorage.getItem('registered_users');
    if (storedUsers) {
      try {
        const list = JSON.parse(storedUsers);
        const updated = list.map(u => {
          if (u.email.toLowerCase() === editingClient.email.toLowerCase()) {
            return {
              ...u,
              firstName: editClientFirstName,
              lastName: editClientLastName,
              email: editClientEmail,
              phone: editClientPhone || 'N/A',
              address: editClientAddress || 'N/A'
            };
          }
          return u;
        });
        localStorage.setItem('registered_users', JSON.stringify(updated));
      } catch (err) {}
    }

    // Also update in pets if email was edited
    if (editingClient.email.toLowerCase() !== editClientEmail.toLowerCase()) {
      const storedPets = localStorage.getItem('customer_pets');
      if (storedPets) {
        try {
          const petsList = JSON.parse(storedPets);
          const updatedPets = petsList.map(p => {
            if (p.ownerEmail?.toLowerCase() === editingClient.email.toLowerCase()) {
              return { ...p, ownerEmail: editClientEmail };
            }
            return p;
          });
          localStorage.setItem('customer_pets', JSON.stringify(updatedPets));
        } catch (err) {}
      }
    }

    alert('Client profile updated successfully!');
    setIsEditClientModalOpen(false);
    setEditingClient(null);
    loadClients();
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new Event('registeredUsersUpdated'));
  };

  const handleViewPetsClick = (client) => {
    setViewingClientName(client.name);
    const storedPets = localStorage.getItem('customer_pets');
    let matchedPets = [];
    if (storedPets) {
      try {
        const list = JSON.parse(storedPets);
        matchedPets = list.filter(p => p.ownerEmail?.toLowerCase() === client.email?.toLowerCase());
      } catch (e) {}
    }
    setViewingClientPets(matchedPets);
    setShowViewPetsModal(true);
  };

  const handleDeleteClientFromModal = () => {
    if (editingClient) {
      handleDeleteClient(editingClient.email);
      setIsEditClientModalOpen(false);
      setEditingClient(null);
    }
  };

  return (
    <Card className="bg-white border border-slate-100 p-6 space-y-6">
      
      {/* Tab Controls and Header actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
        
        {isReceptionist || role !== 'admin' ? (
          <div>
            <h3 className="text-xs font-black text-[#063B3F] uppercase tracking-wider">Registered Clients Database</h3>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Manage customer profiles and register walk-in accounts</p>
          </div>
        ) : (
          /* Navigation sub-tabs */
          <div className="flex gap-2">
            <button
              onClick={() => { setActiveSubTab('clients'); setSearchTerm(''); }}
              className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition-all duration-200 select-none cursor-pointer ${
                currentTab === 'clients'
                  ? 'bg-[#063B3F] text-white shadow-sm'
                  : 'text-slate-400 hover:text-[#063B3F] hover:bg-slate-50'
              }`}
            >
              Registered Clients
            </button>
            <button
              onClick={() => { setActiveSubTab('receptionists'); setSearchTerm(''); }}
              className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition-all duration-200 select-none cursor-pointer ${
                currentTab === 'receptionists'
                  ? 'bg-[#063B3F] text-white shadow-sm'
                  : 'text-slate-400 hover:text-[#063B3F] hover:bg-slate-50'
              }`}
            >
              Staff Profiles
            </button>
          </div>
        )}

        {/* Search bar and Add button actions */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
              <Search className="w-3.5 h-3.5" />
            </span>
            <input
              type="text"
              placeholder={`Search ${currentTab === 'clients' ? 'clients...' : 'staff...'}`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2.5 bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl text-xs font-semibold focus:outline-none transition-all w-full sm:w-60 shadow-inner"
            />
          </div>

          {currentTab === 'clients' && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowAddClientModal(true)}
              className="rounded-xl flex items-center gap-1.5 py-2.5 bg-[#063B3F] hover:bg-[#063B3F]/90 text-white"
            >
              <Plus className="w-4 h-4" /> Register Client Profile
            </Button>
          )}

          {currentTab === 'receptionists' && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setShowAddModal(true)}
              className="rounded-xl flex items-center gap-1.5 py-2.5"
            >
              <Plus className="w-4 h-4" /> Add Staff Profile
            </Button>
          )}
        </div>
      </div>

      {/* 1. REGISTERED CLIENTS VIEW */}
      {currentTab === 'clients' && (
        <div className="overflow-x-auto">
          {filteredClients.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-xs font-bold uppercase tracking-wider">
              No matching client profiles found.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Client Name</TableHead>
                  <TableHead>Contact Info</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Registered Pets</TableHead>
                  <TableHead>Account Type</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClients.map((u, idx) => {
                  const petsString = getClientPetsString(u.email);
                  const accountType = u.accountType || 'Online';
                  return (
                    <TableRow key={idx}>
                      <TableCell className="text-[#063B3F] font-black">{u.name}</TableCell>
                      <TableCell className="text-slate-500 font-semibold text-xs leading-relaxed">
                        <span className="block text-slate-700">{u.email}</span>
                        <span className="block text-slate-400 text-[10px] mt-0.5">{u.phone}</span>
                      </TableCell>
                      <TableCell className="text-slate-500 font-medium max-w-xs truncate" title={u.address}>{u.address}</TableCell>
                      <TableCell className="text-slate-500 font-semibold text-xs max-w-xs truncate" title={petsString}>
                        {petsString}
                      </TableCell>
                      <TableCell>
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                          accountType === 'Walk-In' || accountType?.toLowerCase().includes('walk')
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                        }`}>
                          {accountType === 'Walk-In' || accountType?.toLowerCase().includes('walk') ? 'PENDING' : 'VERIFIED'}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEditClientClick(u)}
                            className="bg-slate-100 hover:bg-slate-200 text-[#063B3F] px-3 py-1.5 rounded-xl shadow-xs cursor-pointer duration-150 transition-colors flex items-center gap-1 text-[10px] uppercase font-black tracking-wider border-0"
                            title="Edit Client Info"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleViewPetsClick(u)}
                            className="bg-[#063B3F]/5 hover:bg-[#063B3F]/10 text-[#063B3F] px-3 py-1.5 rounded-xl shadow-xs cursor-pointer duration-150 transition-colors flex items-center gap-1 text-[10px] uppercase font-black tracking-wider border border-[#063B3F]/10"
                            title="View Registered Pets"
                          >
                            View Pets
                          </button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </div>
      )}

      {/* 2. RECEPTIONISTS VIEW */}
      {currentTab === 'receptionists' && (
        <div className="overflow-x-auto">
          {filteredReceptionists.length === 0 ? (
            <div className="text-center py-10 text-slate-400 text-xs font-bold uppercase tracking-wider">
              No matching receptionist accounts found.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Full Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Contact Info</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReceptionists.map((r, idx) => {
                  return (
                    <TableRow key={idx}>
                      <TableCell className="text-[#063B3F] font-black">{r.fullName}</TableCell>
                      <TableCell>
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                          r.role?.toLowerCase() === 'doctor' || r.role?.toLowerCase() === 'veterinarian'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                            : r.role?.toLowerCase()?.includes('admin') || r.role?.toLowerCase()?.includes('manager')
                            ? 'bg-blue-50 text-blue-700 border border-blue-100'
                            : 'bg-orange-50 text-orange-700 border border-orange-100'
                        }`}>
                          {r.role || 'Receptionist'}
                        </span>
                      </TableCell>
                      <TableCell className="space-y-0.5 text-xs text-slate-500 font-medium">
                        <span className="block text-slate-700 font-bold">{r.email}</span>
                        <span className="block font-mono text-[10px] text-slate-400">{r.phone || 'N/A'}</span>
                      </TableCell>
                      <TableCell className="text-xs font-semibold text-slate-600">
                        {r.address || 'Tanza, Cavite'}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedRecep(r);
                              setShowPermsModal(true);
                            }}
                            className="bg-slate-100 hover:bg-slate-200 text-[#063B3F] p-2 rounded-xl shadow-xs cursor-pointer duration-150 transition-colors flex items-center gap-1 text-[10px] uppercase font-black tracking-wider"
                            title="Configure Tab Permissions"
                          >
                            <Settings className="w-3.5 h-3.5" />
                            Access List
                          </button>
                          <button
                            onClick={() => handleDeleteReceptionist(r.username)}
                            className="bg-red-50 hover:bg-rose-600 hover:text-white text-rose-500 p-2 rounded-xl shadow-xs cursor-pointer duration-150 transition-colors"
                            title="Delete Account"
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
          )}
        </div>
      )}

      {/* 3. ADD STAFF PROFILE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#063B3F]/40 backdrop-blur-xs flex items-center justify-center p-4 z-[9999]">
          <div className="bg-white rounded-3xl w-full max-w-xl max-h-[90vh] overflow-hidden shadow-2xl p-6 md:p-8 space-y-6 text-left relative animate-scale-up">
            
            {/* Modal header */}
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div>
                <h4 className="text-sm font-black text-[#063B3F] uppercase tracking-wider">Add Staff Profile</h4>
                <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Create a login profile for a new clinic staff member</p>
              </div>
              <button 
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center border-0 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleAddReceptionist} className="space-y-6 overflow-y-auto max-h-[65vh] no-scrollbar pr-1">
              
              {/* Staff Account Details section */}
              <div className="space-y-4">
                <span className="text-[9px] font-black text-[#E06F47] uppercase tracking-wider block border-b border-orange-100 pb-1.5">Staff Account Details</span>
                
                {/* Full Name */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Full Name <span className="text-red-500">*</span></label>
                  <input 
                    type="text" 
                    required
                    placeholder="e.g. Doc. Ryan Apinan"
                    value={fullName} 
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all shadow-inner"
                  />
                </div>

                {/* Assign Role */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Assign Role <span className="text-red-500">*</span></label>
                  <select 
                    value={staffRole} 
                    onChange={(e) => setStaffRole(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-bold focus:outline-none focus:border-[#063B3F] cursor-pointer"
                  >
                    <option value="Receptionist">Receptionist</option>
                    <option value="Veterinarian">Veterinarian</option>
                    <option value="Admin / Clinic Manager">Admin / Clinic Manager</option>
                  </select>
                </div>

                {/* Username & Password */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Username <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      required
                      placeholder="receptionist"
                      value={username} 
                      onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/\s+/g, ''))}
                      className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all shadow-inner"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Password <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      required
                      placeholder="receptionist123"
                      value={password} 
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all shadow-inner"
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Email Address <span className="text-red-500">*</span></label>
                  <input 
                    type="email" 
                    required
                    placeholder="e.g. receptionist@pawmera.com"
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all shadow-inner"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Phone Number</label>
                    <input 
                      type="text" 
                      placeholder="e.g. +63 917 123 4567"
                      value={phone} 
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all shadow-inner"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Birthdate</label>
                    <input 
                      type="date" 
                      value={birthdate} 
                      onChange={(e) => setBirthdate(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all shadow-inner"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Home Address</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Tanza, Cavite"
                    value={address} 
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all shadow-inner"
                  />
                </div>
              </div>

              {/* Submit actions */}
              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <Button 
                  type="button" 
                  variant="secondary" 
                  onClick={() => setShowAddModal(false)}
                  className="rounded-xl px-5 py-2.5 text-xs font-black uppercase tracking-wider text-slate-500 cursor-pointer border border-slate-200 hover:bg-slate-50"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  variant="primary" 
                  className="rounded-xl px-5 py-2.5 text-xs font-black uppercase tracking-wider bg-[#063B3F] hover:bg-[#063B3F]/90 text-white cursor-pointer"
                >
                  Add Staff Profile
                </Button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* 4. CONFIGURE PERMISSIONS MODAL */}
      {showPermsModal && selectedRecep && (
        <div className="fixed inset-0 bg-[#063B3F]/40 backdrop-blur-xs z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] shadow-2xl border border-slate-100 max-w-lg w-full overflow-hidden animate-fade-in flex flex-col">
            
            {/* Modal Header */}
            <div className="py-4 px-6 flex justify-between items-center bg-[#063B3F] shrink-0 text-white">
              <div className="text-left">
                <h3 className="text-xs font-black uppercase tracking-widest">Tab Access Controls</h3>
                <span className="text-[10px] text-white/70 font-semibold block mt-0.5">@{selectedRecep.username} ({selectedRecep.fullName})</span>
              </div>
              <button
                onClick={() => {
                  setSelectedRecep(null);
                  setShowPermsModal(false);
                }}
                className="text-white hover:text-white/80 cursor-pointer transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Permissions Toggles List */}
            <div className="p-6 space-y-5 overflow-y-auto max-h-[70vh] custom-sidebar-scrollbar text-left">
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 mb-2">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Role-Based Restrictions</span>
                <p className="text-[11px] text-slate-500 font-semibold leading-relaxed mt-1">
                  Toggle which sidebar pages and dashboard tabs this receptionist can view and edit inside their portal. Changes are applied in real-time.
                </p>
              </div>

              <div className="space-y-3.5">
                {tabMetadata.map((tab) => {
                  const permissionValue = selectedRecep.permissions?.[tab.id] !== false;
                  return (
                    <div 
                      key={tab.id} 
                      className="flex items-center justify-between p-3.5 bg-white border border-slate-100 hover:border-slate-200/80 rounded-2xl shadow-xs transition-all"
                    >
                      <div className="space-y-0.5 max-w-[78%]">
                        <span className="text-xs font-black text-[#063B3F] block tracking-wide">{tab.label}</span>
                        <p className="text-[9px] text-slate-400 font-bold uppercase">{tab.desc}</p>
                      </div>
                      
                      {/* Premium Glassmorphic Switch Toggle */}
                      <label className="relative inline-flex items-center cursor-pointer select-none">
                        <input 
                          type="checkbox" 
                          checked={permissionValue} 
                          onChange={() => handleTogglePermission(tab.id)} 
                          className="sr-only peer" 
                        />
                        <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#E06F47]"></div>
                      </label>
                    </div>
                  );
                })}
              </div>

              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  setSelectedRecep(null);
                  setShowPermsModal(false);
                }}
                className="w-full py-3 mt-4 rounded-xl font-black uppercase tracking-wider"
              >
                Close & Apply Access Changes
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 5. ADD CLIENT PROFILE MODAL */}
      {showAddClientModal && (
        <div className="fixed inset-0 bg-[#063B3F]/40 backdrop-blur-xs flex items-center justify-center p-4 z-[9999]">
          <div className="bg-white rounded-3xl w-full max-w-xl max-h-[90vh] overflow-hidden shadow-2xl p-6 md:p-8 space-y-6 text-left relative animate-scale-up">
            
            {/* Modal header */}
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div>
                <h4 className="text-sm font-black text-[#063B3F] uppercase tracking-wider">Register Walk-in Client Profile</h4>
                <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Create owner profile and optionally assign their first pet</p>
              </div>
              <button 
                onClick={() => setShowAddClientModal(false)}
                className="w-8 h-8 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-600 flex items-center justify-center border-0 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleRegisterClient} className="space-y-6 overflow-y-auto max-h-[65vh] no-scrollbar pr-1">
              
              {/* Owner details section */}
              <div className="space-y-4">
                <span className="text-[9px] font-black text-[#E06F47] uppercase tracking-wider block border-b border-orange-100 pb-1.5">Owner details</span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">First Name <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Kyle"
                      value={clientFirstName} 
                      onChange={(e) => setClientFirstName(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all shadow-inner"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Last Name <span className="text-red-500">*</span></label>
                    <input 
                      type="text" 
                      required
                      placeholder="e.g. Perez"
                      value={clientLastName} 
                      onChange={(e) => setClientLastName(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all shadow-inner"
                    />
                  </div>
                </div>

                {/* Email Address */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Email Address <span className="text-red-500">*</span></label>
                  <input 
                    type="email" 
                    required
                    placeholder="e.g. kyle@gmail.com"
                    value={clientEmail} 
                    onChange={(e) => setClientEmail(e.target.value)}
                    className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all shadow-inner"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Contact Number</label>
                    <input 
                      type="text" 
                      placeholder="e.g. +63 9167418022"
                      value={clientPhone} 
                      onChange={(e) => setClientPhone(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all shadow-inner"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Birthdate</label>
                    <input 
                      type="date" 
                      value={clientBirthdate} 
                      onChange={(e) => setClientBirthdate(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all shadow-inner"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Home Address</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Tanza, Cavite"
                    value={clientAddress} 
                    onChange={(e) => setClientAddress(e.target.value)}
                    className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all shadow-inner"
                  />
                </div>
              </div>

              {/* Pet details section */}
              <div className="space-y-4">
                <span className="text-[9px] font-black text-[#E06F47] uppercase tracking-wider block border-b border-orange-100 pb-1.5">First Pet details (Optional)</span>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Pet Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Zoey"
                      value={cPetName} 
                      onChange={(e) => setCPetName(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all shadow-inner"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Pet Type</label>
                    <select 
                      value={cPetType} 
                      onChange={(e) => setCPetType(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-bold focus:outline-none focus:border-[#063B3F] cursor-pointer"
                    >
                      <option value="Dog">Dog</option>
                      <option value="Cat">Cat</option>
                      <option value="Bird">Bird</option>
                      <option value="Rabbit">Rabbit</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Breed</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Shih Tzu"
                      value={cPetBreed} 
                      onChange={(e) => setCPetBreed(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all shadow-inner"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Age</label>
                    <input 
                      type="text" 
                      placeholder="e.g. 2 years"
                      value={cPetAge} 
                      onChange={(e) => setCPetAge(e.target.value)}
                      className="w-full bg-slate-50 hover:bg-slate-100/70 focus:bg-white border border-slate-200 focus:border-[#063B3F] rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all shadow-inner"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Gender</label>
                    <select 
                      value={cPetGender} 
                      onChange={(e) => setCPetGender(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-bold focus:outline-none focus:border-[#063B3F] cursor-pointer"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Unknown">Unknown</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* IMMEDIATE WALK-IN APPOINTMENT OPTION */}
              <div className="bg-[#FAF9F6] border border-slate-200/60 rounded-2xl p-4 mt-4 space-y-3.5">
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    id="createImmediateAppt"
                    checked={createImmediateAppt}
                    onChange={(e) => setCreateImmediateAppt(e.target.checked)}
                    className="w-4 h-4 rounded text-[#063B3F] focus:ring-[#063B3F] cursor-pointer"
                  />
                  <label htmlFor="createImmediateAppt" className="text-xs font-black text-[#063B3F] uppercase tracking-wider cursor-pointer select-none">
                    Create Immediate Walk-In Appointment / Intake for Today?
                  </label>
                </div>
                
                {createImmediateAppt && (
                  <div className="space-y-3.5 pt-1.5 border-t border-slate-200/40 animate-fade-in text-left">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-[#063B3F] uppercase tracking-wider block">Intake Date</label>
                        <input
                          type="text"
                          readOnly
                          value={todayFormatted}
                          className="w-full bg-slate-100 border border-slate-200 text-slate-500 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none transition-all cursor-not-allowed"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-black text-[#063B3F] uppercase tracking-wider block">Available Time Slot</label>
                        <select
                          value={walkInTimeSlot}
                          onChange={(e) => setWalkInTimeSlot(e.target.value)}
                          className="w-full bg-white border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none transition-all cursor-pointer"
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
                          ].map(slot => (
                            <option key={slot} value={slot}>{slot}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Service Needed</label>
                        <select
                          value={walkInServiceNeeded}
                          onChange={(e) => setWalkInServiceNeeded(e.target.value)}
                          className="w-full bg-white border border-slate-200 text-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all cursor-pointer"
                        >
                          <option value="Consultation">Consultation</option>
                          <option value="Grooming">Grooming</option>
                          <option value="Surgery">Surgery</option>
                          <option value="Vaccine">Vaccine</option>
                          <option value="Wellness">Wellness</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Assigned Doctor</label>
                        <select
                          value={walkInAssignedVet}
                          onChange={(e) => setWalkInAssignedVet(e.target.value)}
                          className="w-full bg-white border border-slate-200 text-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none transition-all cursor-pointer"
                        >
                          <option value="Anyone available">Anyone available</option>
                          <option value="Doc. Isabel Gawan">Doc. Isabel Gawan</option>
                          <option value="Doc. Hansel Cruz">Doc. Hansel Cruz</option>
                          <option value="Doc. Levi Santos">Doc. Levi Santos</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit actions */}
              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <Button 
                  type="button" 
                  variant="secondary" 
                  onClick={() => setShowAddClientModal(false)}
                  className="rounded-xl px-5 py-2.5 text-xs font-black uppercase tracking-wider text-slate-500 cursor-pointer border border-slate-200 hover:bg-slate-50"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  variant="primary" 
                  className="rounded-xl px-5 py-2.5 text-xs font-black uppercase tracking-wider bg-[#063B3F] hover:bg-[#063B3F]/90 text-white cursor-pointer"
                >
                  Register Profile
                </Button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* 6. EDIT CLIENT PROFILE MODAL */}
      {isEditClientModalOpen && editingClient && (
        <div className="fixed inset-0 bg-[#063B3F]/40 backdrop-blur-xs z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 max-w-md w-full overflow-hidden animate-fade-in flex flex-col">
            
            {/* Modal Header */}
            <div className="py-4 px-6 flex justify-between items-center bg-[#063B3F] shrink-0 text-white">
              <h3 className="text-sm font-black uppercase tracking-widest text-left">Edit Client Profile</h3>
              <button
                type="button"
                onClick={() => {
                  setIsEditClientModalOpen(false);
                  setEditingClient(null);
                }}
                className="text-white hover:text-white/80 cursor-pointer transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Body */}
            <form onSubmit={handleSaveClientEdit} className="p-6 space-y-4 overflow-y-auto max-h-[75vh] custom-sidebar-scrollbar text-left">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-[#063B3F] uppercase tracking-wider block">First Name *</label>
                  <input
                    type="text"
                    required
                    value={editClientFirstName}
                    onChange={(e) => setEditClientFirstName(e.target.value)}
                    placeholder="First Name"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-[#063B3F] uppercase tracking-wider block">Last Name *</label>
                  <input
                    type="text"
                    required
                    value={editClientLastName}
                    onChange={(e) => setEditClientLastName(e.target.value)}
                    placeholder="Last Name"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-[#063B3F] uppercase tracking-wider block">Email Address *</label>
                <input
                  type="email"
                  required
                  value={editClientEmail}
                  onChange={(e) => setEditClientEmail(e.target.value)}
                  placeholder="Email"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-[#063B3F] uppercase tracking-wider block">Phone Number</label>
                <input
                  type="text"
                  value={editClientPhone}
                  onChange={(e) => setEditClientPhone(e.target.value)}
                  placeholder="Phone"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-[#063B3F] uppercase tracking-wider block">Home Address</label>
                <input
                  type="text"
                  value={editClientAddress}
                  onChange={(e) => setEditClientAddress(e.target.value)}
                  placeholder="Address"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none transition-all"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 flex flex-col gap-2.5">
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  className="w-full py-3 rounded-xl font-black uppercase tracking-wider bg-[#063B3F] hover:bg-[#063B3F]/90 text-white"
                >
                  Save Client Changes
                </Button>
                {role === 'admin' && (
                  <button
                    type="button"
                    onClick={handleDeleteClientFromModal}
                    className="w-full py-2.5 border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer"
                  >
                    Delete Client Profile
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. VIEW CLIENT PETS MODAL */}
      {showViewPetsModal && (
        <div className="fixed inset-0 bg-[#063B3F]/40 backdrop-blur-xs z-[9999] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 max-w-lg w-full overflow-hidden animate-fade-in flex flex-col">
            
            {/* Modal Header */}
            <div className="py-4 px-6 flex justify-between items-center bg-[#063B3F] shrink-0 text-white">
              <div className="text-left">
                <h3 className="text-xs font-black uppercase tracking-widest text-left">Client Registered Pets</h3>
                <span className="text-[10px] text-white/70 font-semibold block mt-0.5">Owner: {viewingClientName}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowViewPetsModal(false);
                  setViewingClientPets([]);
                }}
                className="text-white hover:text-white/80 cursor-pointer transition-colors p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Pets list body */}
            <div className="p-6 space-y-4 overflow-y-auto max-h-[70vh] custom-sidebar-scrollbar text-left">
              {viewingClientPets.length === 0 ? (
                <p className="text-center py-6 text-slate-400 font-bold text-xs uppercase tracking-wider">No registered pets found for this client.</p>
              ) : (
                <div className="space-y-3">
                  {viewingClientPets.map((pet) => (
                    <div key={pet.id} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex justify-between items-center">
                      <div className="space-y-0.5">
                        <span className="text-sm font-black text-[#063B3F] block">{pet.name}</span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                          {pet.type} • {pet.breed} • {pet.gender}
                        </span>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-white border border-slate-200 text-slate-700`}>
                        {pet.status || 'Home / Healthy'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => {
                  setShowViewPetsModal(false);
                  setViewingClientPets([]);
                }}
                className="w-full py-3 mt-4 rounded-xl font-black uppercase tracking-wider"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

    </Card>
  );
};

export default AdminManageProfiles;
