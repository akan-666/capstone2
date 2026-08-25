import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar as CalendarIcon, 
  User, 
  Clock, 
  Activity, 
  TrendingUp, 
  Plus, 
  Edit3, 
  Check, 
  AlertCircle, 
  Heart,
  ChevronRight,
  Clipboard,
  ShieldAlert,
  DollarSign,
  Camera,
  MoreVertical,
  ChevronDown
} from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const AdminBookingOverview = ({ pet, onBack, onSave }) => {
  const [activeTab, setActiveTab] = useState('Overview');
  const [folderTab, setFolderTab] = useState('Overview');
  const [rightSidebarTab, setRightSidebarTab] = useState('PET INFO');
  const [petPhoto, setPetPhoto] = useState(pet.photo || '');

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPetPhoto(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Booking dynamic details states
  const [bookingService, setBookingService] = useState('Consultation');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingDuration, setBookingDuration] = useState('');
  const [bookingPrice, setBookingPrice] = useState('');
  const [bookingId, setBookingId] = useState('');

  const getOwnerAccountType = (email) => {
    if (!email) return 'Online';
    const storedUsers = localStorage.getItem('registered_users');
    if (storedUsers) {
      try {
        const users = JSON.parse(storedUsers);
        const matched = users.find(u => u.email?.toLowerCase() === email.toLowerCase());
        if (matched && matched.accountType) {
          return matched.accountType;
        }
      } catch (err) {}
    }
    const cleanEmail = email.toLowerCase();
    if (cleanEmail === 'kylezkiex09@gmail.com' || cleanEmail === 'mariaclara@gmail.com' || cleanEmail === 'juan@gmail.com') {
      return 'Online';
    }
    return 'Online';
  };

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

  const getOwnerBirthdate = (email) => {
    if (!email) return 'Not provided';
    const storedUsers = localStorage.getItem('registered_users');
    if (storedUsers) {
      try {
        const users = JSON.parse(storedUsers);
        const matched = users.find(u => u.email?.toLowerCase() === email.toLowerCase());
        if (matched && matched.birthdate) {
          return formatDisplayDate(matched.birthdate);
        }
      } catch (err) {}
    }
    const cleanEmail = email.toLowerCase();
    if (cleanEmail === 'kylezkiex09@gmail.com') return '05/15/2000';
    if (cleanEmail === 'mariaclara@gmail.com') return '12/08/1995';
    if (cleanEmail === 'juan@gmail.com') return '01/01/1990';
    return 'Not provided';
  };

  const getOwnerAddress = (email) => {
    if (!email) return 'Not provided';
    const storedUsers = localStorage.getItem('registered_users');
    if (storedUsers) {
      try {
        const users = JSON.parse(storedUsers);
        const matched = users.find(u => u.email?.toLowerCase() === email.toLowerCase());
        if (matched && matched.address) {
          return matched.address;
        }
      } catch (err) {}
    }
    const cleanEmail = email.toLowerCase();
    if (cleanEmail === 'kylezkiex09@gmail.com') return 'Blk. 2B Lot 55, Landmass Park Subdivision, Tanza, 4108 Cavite';
    if (cleanEmail === 'mariaclara@gmail.com') return 'Tanza, Cavite';
    if (cleanEmail === 'juan@gmail.com') return 'Gen. Trias, Cavite';
    return 'Not provided';
  };

  const getOwnerPhoneNumber = (email) => {
    if (!email) return 'N/A';
    const storedUsers = localStorage.getItem('registered_users');
    if (storedUsers) {
      try {
        const users = JSON.parse(storedUsers);
        const matched = users.find(u => u.email?.toLowerCase() === email.toLowerCase());
        if (matched && matched.phone) {
          return matched.phone;
        }
      } catch (err) {}
    }
    const cleanEmail = email.toLowerCase();
    if (cleanEmail === 'kylezkiex09@gmail.com') return '+63 9167418022';
    if (cleanEmail === 'mariaclara@gmail.com') return '+63 9012345678';
    if (cleanEmail === 'juan@gmail.com') return '+63 9209563686';
    return 'N/A';
  };

  useEffect(() => {
    const storedAppts = localStorage.getItem('customer_appointments');
    if (storedAppts) {
      try {
        const list = JSON.parse(storedAppts);
        // Find latest appointment matching pet's name
        const matched = list.find(a => a.petName?.toLowerCase() === pet.name?.toLowerCase());
        if (matched) {
          setBookingService(matched.service || 'Consultation');
          setBookingTime(matched.timeSlot || '');
          setBookingDate(matched.date || 'August 2, 2026');
          setBookingDuration(matched.duration || '');
          setBookingPrice(matched.price || '');
          setBookingId(matched.id || '');
          if (matched.practitioner) {
            setAssignedVet(matched.practitioner);
            // If the customer selected a specific practitioner, lock it to the attending vet!
            if (matched.practitioner.startsWith('Doc.')) {
              setAttendingVet(matched.practitioner);
            }
          }
          // Set serviceVal if it's currently empty
          setServiceVal(prev => prev || (pet.confinement && pet.confinement.service) || matched.service || 'Consultation');
          // Check if appointment is pending approval
          setIsPendingApproval(
            matched.status?.toLowerCase() === 'pending' || 
            matched.status?.toLowerCase()?.includes('await')
          );
        } else {
          setServiceVal(prev => prev || (pet.confinement && pet.confinement.service) || 'Consultation');
        }
      } catch (e) {}
    }
  }, [pet.name, pet.confinement]);

  const getPrevWeight = () => {
    return pet.history?.[0]?.weight || '';
  };

  const getPrevTemp = () => {
    return pet.history?.[0]?.temp || '';
  };

  // Form States to match the old update modal fields
  const [statusVal, setStatusVal] = useState(pet.status || 'Home / Healthy');
  const [attendingVet, setAttendingVet] = useState(
    (pet.confinement && pet.confinement.attendingVet) || 'Doc. Isabel Gawan'
  );
  const [assignedVet, setAssignedVet] = useState('Anyone available');
  const [confinementNotes, setConfinementNotes] = useState(
    (pet.confinement && pet.confinement.latestLog) || ''
  );
  
  const [bookingTab, setBookingTab] = useState('recent'); // 'recent' | 'past'
  const [serviceVal, setServiceVal] = useState(
    (pet.confinement && pet.confinement.service) || ''
  );
  const [prescriptionVal, setPrescriptionVal] = useState(
    (pet.confinement && pet.confinement.prescription) ||
    (pet.history && pet.history[0] && pet.history[0].prescription) || ''
  );
  const [isCareLogModalOpen, setIsCareLogModalOpen] = useState(false);
  const [isPendingApproval, setIsPendingApproval] = useState(false);

  // States for the + ADD LOG append-only modal
  const [logNotes, setLogNotes] = useState('');
  const [logPrescription, setLogPrescription] = useState('');
  const [logVet, setLogVet] = useState('Doc. Isabel Gawan');
  const [logService, setLogService] = useState('Consultation');
  const [logStatus, setLogStatus] = useState(pet.status || 'Home / Healthy');

  // Edit Pet Info States
  const [isPetOptionsOpen, setIsPetOptionsOpen] = useState(false);
  const [isEditPetModalOpen, setIsEditPetModalOpen] = useState(false);
  const [editPetName, setEditPetName] = useState(pet.name || '');
  const [editPetType, setEditPetType] = useState(pet.type || 'Dog');
  const [editPetBreed, setEditPetBreed] = useState(pet.breed || '');
  const [editPetGender, setEditPetGender] = useState(pet.gender || 'Male');

  useEffect(() => {
    setEditPetName(pet.name || '');
    setEditPetType(pet.type || 'Dog');
    setEditPetBreed(pet.breed || '');
    setEditPetGender(pet.gender || 'Male');
    setPetPhoto(pet.photo || '');
    setStatusVal(pet.status || 'Home / Healthy');
    setLogStatus(pet.status || 'Home / Healthy');
  }, [pet]);
  
  // Stats form states (Temperature & Weight)
  const [vitalsList, setVitalsList] = useState(pet.vitalsList || []);
  const [isVitalsModalOpen, setIsVitalsModalOpen] = useState(false);
  const [modalType, setModalType] = useState('temp'); // 'temp' | 'weight'
  const [modalValue, setModalValue] = useState('');
  const [activeVitalsMenu, setActiveVitalsMenu] = useState(null);
  const [editingVitalsId, setEditingVitalsId] = useState(null);

  // Sync vitals list if pet prop changes
  useEffect(() => {
    setVitalsList(pet.vitalsList || []);
  }, [pet]);

  // Tick state to update relative time display every 60s
  const [timeTick, setTimeTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeTick(prev => prev + 1);
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const formatTemp = (val) => {
    if (!val) return '';
    const clean = val.toString().trim();
    if (clean === '') return '';
    return clean.endsWith('°C') ? clean : `${clean} °C`;
  };

  const formatWeight = (val) => {
    if (!val) return '';
    const clean = val.toString().trim();
    if (clean === '') return '';
    return clean.endsWith('kg') ? clean : `${clean} kg`;
  };

  const getRelativeTime = (timestamp) => {
    if (!timestamp) return 'Just now';
    const diffMs = Date.now() - new Date(timestamp).getTime();
    if (diffMs < 0) return 'Just now';
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins === 1) return '1 minute ago';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours === 1) return '1 hour ago';
    if (diffHours < 24) return `${diffHours} hours ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays === 1) return '1 day ago';
    return `${diffDays} days ago`;
  };

  const formatDisplayDate = (dateStr) => {
    if (!dateStr) return '';
    // Handle standard YYYY-MM-DD
    if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
      const [year, month, day] = dateStr.split('-');
      return `${parseInt(month, 10)}-${parseInt(day, 10)}-${year}`;
    }
    // Handle standard date format parsing fallback
    try {
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        return `${d.getMonth() + 1}-${d.getDate()}-${d.getFullYear()}`;
      }
    } catch(e) {}
    return dateStr;
  };

  const tempChecks = vitalsList.filter(v => v.type === 'temp');
  const weightChecks = vitalsList.filter(v => v.type === 'weight');

  const getModalPreviousValue = () => {
    const list = modalType === 'temp' ? tempChecks : weightChecks;
    if (editingVitalsId) {
      const index = list.findIndex(item => item.id === editingVitalsId);
      if (index !== -1) {
        return index + 1 < list.length ? list[index + 1].value : (modalType === 'temp' ? (pet.history?.[0]?.temp || '') : (pet.history?.[0]?.weight || ''));
      }
    }
    return list[0] ? list[0].value : (modalType === 'temp' ? (pet.history?.[0]?.temp || '') : (pet.history?.[0]?.weight || ''));
  };
  
  // Handle Save All Updates
  const handleSave = () => {
    const latestTempCheck = vitalsList.find(v => v.type === 'temp');
    const latestWeightCheck = vitalsList.find(v => v.type === 'weight');
    const finalWeight = latestWeightCheck ? formatWeight(latestWeightCheck.value) : '';
    const finalTemp = latestTempCheck ? formatTemp(latestTempCheck.value) : '';
    const finalNotes = confinementNotes || '';

    const getFormattedTimestamp = () => {
      const now = new Date();
      const datePart = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;
      const timePart = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      return `${datePart} - ${timePart}`;
    };

    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

    let lastUpdatedVal = pet.confinement?.lastUpdated || null;
    if (finalNotes && finalNotes !== (pet.confinement && pet.confinement.latestLog)) {
      lastUpdatedVal = getFormattedTimestamp();
    }

    // 1. Visit History update if a new weight/temp check is recorded, prescription is updated, or service is changed
    let updatedHistory = [...(pet.history || [])];
    if (finalWeight || finalTemp || prescriptionVal || serviceVal || finalNotes) {
      const todayStr = new Date().toISOString().split('T')[0];
      const todayIndex = updatedHistory.findIndex(h => h.date === todayStr);
      if (todayIndex !== -1) {
        updatedHistory[todayIndex] = {
          ...updatedHistory[todayIndex],
          weight: finalWeight || updatedHistory[todayIndex].weight,
          temp: finalTemp || updatedHistory[todayIndex].temp,
          vet: attendingVet,
          reason: serviceVal || updatedHistory[todayIndex].reason || bookingService || 'Consultation',
          prescription: prescriptionVal || updatedHistory[todayIndex].prescription || 'N/A',
          notes: finalNotes || updatedHistory[todayIndex].notes || 'No notes logged.',
          time: timeStr
        };
      } else {
        updatedHistory.unshift({
          date: todayStr,
          reason: serviceVal || bookingService || 'Consultation',
          weight: finalWeight,
          temp: finalTemp,
          vet: attendingVet,
          prescription: prescriptionVal || 'N/A',
          notes: finalNotes || 'No notes logged.',
          time: timeStr
        });
      }
    }

    // 2. Confinement object update
    let updatedConfinement = {
      diagnosis: finalNotes || (pet.confinement && pet.confinement.diagnosis) || '',
      attendingVet: attendingVet,
      latestLog: finalNotes || (pet.confinement && pet.confinement.latestLog) || '',
      prescription: prescriptionVal || (pet.confinement && pet.confinement.prescription) || '',
      service: serviceVal || (pet.confinement && pet.confinement.service) || bookingService || 'Consultation',
      lastUpdated: lastUpdatedVal
    };

    // If PET STATUS is set to "Home / Healthy", trigger archiving prompt
    if (statusVal === 'Home / Healthy') {
      const archive = window.confirm("Archive & Move to Visit History?");
      if (archive) {
        const todayStr = new Date().toISOString().split('T')[0];
        const todayIndex = updatedHistory.findIndex(h => h.date === todayStr);
        if (todayIndex !== -1) {
          updatedHistory[todayIndex] = {
            ...updatedHistory[todayIndex],
            reason: serviceVal || bookingService || 'Consultation',
            prescription: prescriptionVal || 'N/A',
            notes: finalNotes || 'No notes logged.',
            time: timeStr
          };
        } else {
          updatedHistory.unshift({
            date: todayStr,
            reason: serviceVal || bookingService || 'Consultation',
            weight: finalWeight,
            temp: finalTemp,
            vet: attendingVet,
            prescription: prescriptionVal || 'N/A',
            notes: finalNotes || 'No notes logged.',
            time: timeStr
          });
        }
        // Reset active confinement live update card
        updatedConfinement = null;
      }
    }

    // Prepare updated pet
    const updatedPet = {
      ...pet,
      photo: petPhoto,
      status: statusVal,
      confinement: updatedConfinement,
      vaccines: pet.vaccines || [],
      nextDueAlert: pet.nextDueAlert || '',
      history: updatedHistory,
      vitalsList: vitalsList
    };

    // Save back to local storage
    const storedPets = localStorage.getItem('customer_pets');
    if (storedPets) {
      try {
        const list = JSON.parse(storedPets);
        const index = list.findIndex(p => p.id === pet.id);
        if (index !== -1) {
          list[index] = updatedPet;
        } else {
          list.push(updatedPet);
        }
        localStorage.setItem('customer_pets', JSON.stringify(list));
      } catch (e) {
        console.error(e);
      }
    }

    // Update appointment details in customer_appointments
    const storedAppts = localStorage.getItem('customer_appointments');
    if (storedAppts) {
      try {
        const list = JSON.parse(storedAppts);
        const updatedList = list.map(a => {
          if (a.petName?.toLowerCase() === pet.name?.toLowerCase()) {
            return { 
              ...a, 
              timeSlot: bookingTime, 
              duration: bookingDuration, 
              price: bookingPrice, 
              practitioner: assignedVet 
            };
          }
          return a;
        });
        localStorage.setItem('customer_appointments', JSON.stringify(updatedList));
      } catch (e) {}
    }

    // Dispatch update event
    window.dispatchEvent(new Event('appointmentsUpdated'));

    if (onSave) {
      onSave(updatedPet);
    }
    alert(`Successfully updated records for ${pet.name}!`);
    onBack();
  };

  const handleStatusChangeDirect = (newStatus) => {
    if (!window.confirm("Are you sure you want to update pet status? This will be updated too on pet status page on owner.")) {
      const current = statusVal;
      setStatusVal('');
      setTimeout(() => setStatusVal(current), 10);
      return;
    }

    const storedPets = localStorage.getItem('customer_pets');
    if (storedPets) {
      try {
        const list = JSON.parse(storedPets);
        const index = list.findIndex(p => p.id === pet.id);
        if (index !== -1) {
          const originalPet = list[index];
          let updatedConfinement = originalPet.confinement ? { ...originalPet.confinement } : null;
          let updatedHistory = [...(originalPet.history || [])];

          if (newStatus === 'Home / Healthy') {
            const archive = window.confirm("Archive & Move to Visit History?");
            if (archive) {
              const todayStr = new Date().toISOString().split('T')[0];
              const todayIndex = updatedHistory.findIndex(h => h.date === todayStr);
              
              const now = new Date();
              const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

              const histRecord = {
                date: todayStr,
                reason: updatedConfinement?.service || bookingService || 'Consultation',
                weight: vitalsList.find(v => v.type === 'weight')?.value || originalPet.history?.[0]?.weight || 'Not recorded',
                temp: vitalsList.find(v => v.type === 'temp')?.value || originalPet.history?.[0]?.temp || 'Not recorded',
                vet: updatedConfinement?.attendingVet || attendingVet || 'Doc. Isabel Gawan',
                prescription: updatedConfinement?.prescription || 'N/A',
                notes: updatedConfinement?.latestLog || 'No notes logged.',
                time: timeStr
              };

              if (todayIndex !== -1) {
                updatedHistory[todayIndex] = {
                  ...updatedHistory[todayIndex],
                  ...histRecord
                };
              } else {
                updatedHistory.unshift(histRecord);
              }
              // Reset confinement object
              updatedConfinement = null;
            } else {
              // Reset status back to original if canceled
              setStatusVal(originalPet.status);
              return;
            }
          } else {
            // Make sure confinement object exists for active in-clinic status
            if (!updatedConfinement) {
              updatedConfinement = {
                diagnosis: 'Under observation',
                attendingVet: attendingVet,
                latestLog: '',
                prescription: 'N/A',
                service: bookingService || 'Consultation',
                lastUpdated: null
              };
            }
          }

          const updatedPet = {
            ...originalPet,
            status: newStatus,
            confinement: updatedConfinement,
            history: updatedHistory
          };
          list[index] = updatedPet;
          localStorage.setItem('customer_pets', JSON.stringify(list));
          
          if (onSave) {
            onSave(updatedPet);
          }
          window.dispatchEvent(new Event('storage'));
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleAddLog = () => {
    if (!logNotes.trim()) {
      alert("Doctor's Note / Clinical Progress cannot be empty.");
      return;
    }

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    const formattedDateStr = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;

    const newLog = {
      date: todayStr,
      time: timeStr,
      reason: logService || bookingService || 'Consultation',
      vet: logVet || attendingVet || 'Doc. Isabel Gawan',
      notes: logNotes,
      prescription: logPrescription || 'N/A',
      weight: vitalsList.find(v => v.type === 'weight')?.value || pet.history?.[0]?.weight || 'Not recorded',
      temp: vitalsList.find(v => v.type === 'temp')?.value || pet.history?.[0]?.temp || 'Not recorded'
    };

    const updatedHistory = [newLog, ...(pet.history || [])];
    let updatedConfinement = pet.confinement ? { ...pet.confinement } : null;

    if (statusVal === 'Home / Healthy') {
      const archive = window.confirm("Archive & Move to Visit History?");
      if (archive) {
        updatedConfinement = null;
      } else {
        return; // Early return if canceled
      }
    } else {
      updatedConfinement = pet.confinement ? {
        ...pet.confinement,
        latestLog: logNotes,
        prescription: logPrescription || 'N/A',
        attendingVet: logVet,
        service: logService || bookingService || 'Consultation',
        lastUpdated: `${formattedDateStr} - ${timeStr}`
      } : {
        diagnosis: logNotes,
        attendingVet: logVet,
        latestLog: logNotes,
        prescription: logPrescription || 'N/A',
        service: logService || bookingService || 'Consultation',
        lastUpdated: `${formattedDateStr} - ${timeStr}`
      };
    }

    const storedPets = localStorage.getItem('customer_pets');
    if (storedPets) {
      try {
        const list = JSON.parse(storedPets);
        const index = list.findIndex(p => p.id === pet.id);
        if (index !== -1) {
          const updatedPetObj = {
            ...list[index],
            status: statusVal,
            history: updatedHistory,
            confinement: updatedConfinement
          };
          list[index] = updatedPetObj;
          localStorage.setItem('customer_pets', JSON.stringify(list));
          
          if (onSave) {
            onSave(updatedPetObj);
          }
          window.dispatchEvent(new Event('storage'));
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Save updated Pet Info details
  const handleSavePetInfo = () => {
    if (!editPetName.trim()) {
      alert("Pet Name cannot be empty.");
      return;
    }
    const stored = localStorage.getItem('customer_pets');
    if (stored) {
      try {
        const list = JSON.parse(stored);
        const updatedList = list.map(p => {
          if (p.id === pet.id) {
            return {
              ...p,
              name: editPetName,
              type: editPetType,
              breed: editPetBreed,
              gender: editPetGender
            };
          }
          return p;
        });
        localStorage.setItem('customer_pets', JSON.stringify(updatedList));
      } catch (e) {
        console.error("Failed to save pet details:", e);
      }
    }

    // Call onSave callback to sync parent state
    const updated = {
      ...pet,
      name: editPetName,
      type: editPetType,
      breed: editPetBreed,
      gender: editPetGender
    };
    if (onSave) {
      onSave(updated);
    }

    // Dispatch custom events to notify other components
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new Event('appointmentsUpdated'));

    setIsEditPetModalOpen(false);
  };

  // Accept or Decline pending appointment booking
  const handleActionAppointment = (action) => {
    // action is 'Approved' or 'Declined'
    const storedAppts = localStorage.getItem('customer_appointments');
    if (storedAppts) {
      try {
        const list = JSON.parse(storedAppts);
        const updatedList = list.map(a => {
          if (a.petName?.toLowerCase() === pet.name?.toLowerCase()) {
            return {
              ...a,
              status: action,
              practitioner: assignedVet
            };
          }
          return a;
        });
        localStorage.setItem('customer_appointments', JSON.stringify(updatedList));
      } catch (e) {
        console.error(e);
      }
    }

    // Trigger local state updates
    if (action === 'Approved') {
      setIsPendingApproval(false);
      alert(`Appointment for ${pet.name} has been accepted successfully.`);
    } else {
      alert(`Appointment for ${pet.name} has been declined. Redirecting back to directory.`);
      onBack(); // Redirect back to Directory immediately since they cannot view it anymore!
    }

    // Dispatch global events
    window.dispatchEvent(new Event('storage'));
    window.dispatchEvent(new Event('appointmentsUpdated'));
  };

  return (
    <div className="space-y-6 text-left animate-fade-in">
      
      {/* Pending Appointment Approval Notice Banner */}
      {isPendingApproval && (
        <div className="bg-amber-50 border border-amber-200/75 rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-amber-800 font-bold animate-fade-in shadow-sm">
          <div className="flex gap-3 items-center">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-[#063B3F]">Appointment Awaiting Approval</p>
              <p className="text-[11px] text-slate-500 font-semibold mt-0.5">This appointment is currently pending. Please accept or decline the request to manage and record clinical updates.</p>
            </div>
          </div>
          <div className="flex gap-2.5 shrink-0 w-full md:w-auto justify-end">
            <button
              type="button"
              onClick={() => handleActionAppointment('Declined')}
              className="px-4 py-2 border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={() => handleActionAppointment('Approved')}
              className="px-4 py-2 bg-[#063B3F] hover:bg-[#063B3F]/90 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer shadow-md"
            >
              Accept Appointment
            </button>
          </div>
        </div>
      )}      {/* Back navigation header & Title */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="w-9 h-9 border border-slate-200 hover:bg-slate-50 text-slate-600 flex items-center justify-center rounded-xl transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Patient Folder</span>
              <h2 className="text-lg md:text-xl font-black text-[#063B3F] tracking-tight">
                {pet.name} — {folderTab === 'Overview' ? 'Overview' : folderTab === 'Log History' ? 'Log History' : folderTab === 'Vitals' ? 'Vitals' : 'Bookings'}
              </h2>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={onBack}
              className="px-4 py-2 text-xs font-bold uppercase tracking-wider cursor-pointer animate-fade-in"
            >
              Back to Directory
            </Button>
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={isPendingApproval}
              onClick={handleSave}
              className={`px-5 py-2 text-xs font-bold uppercase tracking-wider ${
                isPendingApproval 
                  ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed' 
                  : 'bg-[#063B3F] hover:bg-[#063B3F]/90 text-white cursor-pointer'
              }`}
            >
              Save All Changes
            </Button>
          </div>
        </div>

        {/* TAB NAVIGATION BAR (Matching User Request) */}
        <div className="flex items-center gap-6 border-b border-slate-200/80 pt-1 pb-0 overflow-x-auto select-none">
          {[
            { id: 'Overview', label: 'PATIENT OVERVIEW' },
            { id: 'Log History', label: 'LOG HISTORY' },
            { id: 'Vitals', label: 'VITALS' },
            { id: 'Bookings', label: 'BOOKINGS' }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFolderTab(tab.id)}
              className={`pb-2.5 text-[11px] md:text-xs uppercase tracking-wider font-extrabold transition-all cursor-pointer border-b-2 whitespace-nowrap ${
                folderTab === tab.id
                  ? 'border-[#063B3F] text-[#063B3F] font-black'
                  : 'border-transparent text-slate-400 hover:text-slate-600 font-bold'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main double column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Main Content Column (col-span-8): Dynamic content based on folderTab */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* TAB 1: PATIENT OVERVIEW */}
          {folderTab === 'Overview' && (
            <div className="space-y-6 animate-fade-in">
              {/* CURRENT BOOKING DETAILS */}
              <Card className="bg-white border border-slate-100 p-6 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Current Booking Details</span>
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4 mt-1">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#063B3F]" />
                        <span className="text-xs font-black text-[#063B3F] uppercase tracking-wider">Pawmera Animal Clinic</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs font-black text-[#E06F47]">
                        <CalendarIcon className="w-3.5 h-3.5 text-[#E06F47]" />
                        <span>Date: {bookingDate || 'August 2, 2026'}</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[9px] font-black bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1 rounded-full uppercase tracking-wider">
                    Confirmed
                  </span>
                </div>

                {/* Booking columns grid */}
                <div className="w-full">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-[9px] font-black text-slate-400 uppercase tracking-wider">
                        <th className="py-2.5 pr-2">Service</th>
                        <th className="py-2.5 px-2">Time slot</th>
                        <th className="py-2.5 pl-2">Assigned Practitioner</th>
                      </tr>
                    </thead>
                    <tbody className="font-semibold text-slate-600">
                      <tr>
                        <td className="py-3 pr-2 font-black text-slate-700 uppercase tracking-wide">
                          {bookingService}
                        </td>
                        <td className="py-3 px-2 font-mono text-[#E06F47]">
                          {bookingTime || ''}
                        </td>
                        <td className="py-3 pl-2">
                          <select
                            value={assignedVet}
                            onChange={(e) => {
                              const selected = e.target.value;
                              setAssignedVet(selected);
                              if (selected && selected.startsWith('Doc.')) {
                                setAttendingVet(selected);
                              }
                            }}
                            className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 text-xs font-semibold focus:outline-none focus:border-[#063B3F] text-slate-700 w-44 cursor-pointer"
                          >
                            <option value="Anyone available">Anyone available</option>
                            <option value="Doc. Isabel Gawan">Doc. Isabel Gawan</option>
                            <option value="Doc. Hansel Cruz">Doc. Hansel Cruz</option>
                            <option value="Doc. Levi Santos">Doc. Levi Santos</option>
                          </select>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Card>

              {/* LATEST CARE UPDATE */}
              <Card className="bg-white border border-slate-100 p-6 space-y-4">
                <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                  <div>
                    <h4 className="text-xs font-black text-[#063B3F] uppercase tracking-wider">Latest Care Update</h4>
                    <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Most recent medical note & clinical update</p>
                  </div>
                  <button 
                    type="button" 
                    disabled={isPendingApproval}
                    onClick={() => {
                      setLogNotes('');
                      setLogPrescription('');
                      setLogVet(attendingVet || 'Doc. Isabel Gawan');
                      setLogService(bookingService || 'Consultation');
                      setLogStatus(statusVal || 'Home / Healthy');
                      setIsCareLogModalOpen(true);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1 transition-colors ${
                      isPendingApproval 
                        ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed' 
                        : 'bg-[#063B3F] hover:bg-[#063B3F]/90 text-white cursor-pointer'
                    }`}
                  >
                    <Plus className="w-3 h-3" /> Update Log
                  </button>
                </div>

                {/* Latest log entry */}
                {(() => {
                  const latestDailyLog = pet.history?.find(h => h.notes && h.notes !== 'No notes logged.') || pet.history?.[0];
                  if (!latestDailyLog) {
                    return (
                      <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl text-center text-slate-400 text-xs font-semibold italic">
                        "No active care update logged for today."
                      </div>
                    );
                  }
                  return (
                    <div className="p-4 bg-emerald-50/40 border border-emerald-100 rounded-2xl space-y-2 animate-fade-in">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 uppercase tracking-wider">Daily Update</span>
                        <span className="text-[9px] text-slate-400 font-bold uppercase">
                          Attending: {latestDailyLog.vet} {latestDailyLog.time && `• Written: ${formatDisplayDate(latestDailyLog.date)} - ${latestDailyLog.time}`}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                        "{latestDailyLog.notes || 'No notes logged.'}"
                      </p>
                      <p className="italic text-slate-500 text-[11px] pt-1.5 border-t border-emerald-100/60">
                        Home Care Instructions: {latestDailyLog.prescription || 'N/A'}
                      </p>
                    </div>
                  );
                })()}

                {/* Footer link to Log History */}
                <div className="pt-2 text-right border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setFolderTab('Log History')}
                    className="text-xs font-black text-[#063B3F] hover:text-[#E06F47] transition-colors inline-flex items-center gap-1 cursor-pointer uppercase tracking-wider"
                  >
                    <span>VIEW ALL LOGS</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            </div>
          )}

          {/* TAB 2: LOG HISTORY */}
          {folderTab === 'Log History' && (
            <div className="space-y-6 animate-fade-in">
              <Card className="bg-white border border-slate-100 p-6 space-y-4">
                <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                  <div>
                    <h4 className="text-xs font-black text-[#063B3F] uppercase tracking-wider">Patient Care Logs & Records</h4>
                    <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Timeline of diagnostics, diagnoses and notes</p>
                  </div>
                  <div className="flex gap-1">
                    <button 
                      type="button" 
                      disabled={isPendingApproval}
                      onClick={() => {
                        setLogNotes('');
                        setLogPrescription('');
                        setLogVet(attendingVet || 'Doc. Isabel Gawan');
                        setLogService(bookingService || 'Consultation');
                        setLogStatus(statusVal || 'Home / Healthy');
                        setIsCareLogModalOpen(true);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1 transition-colors ${
                        isPendingApproval 
                          ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed' 
                          : 'bg-[#063B3F] hover:bg-[#063B3F]/90 text-white cursor-pointer'
                      }`}
                    >
                      <Plus className="w-3 h-3" /> Update Log
                    </button>
                  </div>
                </div>

                {/* Notes Timeline List */}
                <div className="space-y-4">
                  {/* Confinement Live Update Notes */}
                  {(() => {
                    const latestDailyLog = pet.history?.find(h => h.notes && h.notes !== 'No notes logged.');
                    if (!latestDailyLog) return null;
                    return (
                      <div className="p-4 bg-emerald-50/40 border border-emerald-100 rounded-2xl space-y-1.5 animate-fade-in">
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 uppercase tracking-wider">Daily Update</span>
                          <span className="text-[9px] text-slate-400 font-bold uppercase">
                            Attending: {latestDailyLog.vet} {latestDailyLog.time && `• Written: ${formatDisplayDate(latestDailyLog.date)} - ${latestDailyLog.time}`}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                          {latestDailyLog.notes}
                        </p>
                      </div>
                    );
                  })()}

                  {/* Visit History Log list */}
                  <div className="space-y-3 relative pl-4 border-l border-slate-100">
                    {pet.history && pet.history.length > 0 ? (
                      pet.history.map((hist, idx) => (
                        <div key={idx} className="relative space-y-1">
                          <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-slate-200 border-2 border-white" />
                          <div className="flex justify-between text-[10px] text-slate-400 font-black uppercase tracking-wider">
                            <span>{formatDisplayDate(hist.date)} {hist.time && ` - ${hist.time}`}</span>
                            <span>Vet: {hist.vet}</span>
                          </div>
                          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 text-xs text-slate-600 font-semibold space-y-1">
                            {hist.notes && hist.notes !== 'No notes logged.' && (
                              <p className="text-slate-700 leading-relaxed font-semibold">
                                Note: <span className="italic font-medium">"{hist.notes}"</span>
                              </p>
                            )}
                            <p className="italic text-slate-500">Home Care Instructions: {hist.prescription || 'N/A'}</p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-slate-400 font-semibold italic py-2">No clinical visit history recorded yet.</p>
                    )}
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* TAB 3: VITALS */}
          {folderTab === 'Vitals' && (
            <div className="space-y-6 animate-fade-in">
              <Card className="bg-white border border-slate-100 p-6 space-y-4">
                <div className="border-b border-slate-100 pb-3 flex justify-between items-center">
                  <div>
                    <h4 className="text-xs font-black text-[#063B3F] uppercase tracking-wider">Clinical Vitals & Stats</h4>
                    <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">Track patient weight, temperature, and vitals history</p>
                  </div>
                  <div className="flex gap-1.5">
                    <button 
                      type="button" 
                      disabled={isPendingApproval}
                      onClick={() => {
                        setEditingVitalsId(null);
                        setModalType('temp');
                        setModalValue('');
                        setIsVitalsModalOpen(true);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1 transition-colors ${
                        isPendingApproval 
                          ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed' 
                          : 'bg-[#063B3F] hover:bg-[#063B3F]/90 text-white cursor-pointer'
                      }`}
                    >
                      <Plus className="w-3 h-3" /> Add Temp
                    </button>
                    <button 
                      type="button" 
                      disabled={isPendingApproval}
                      onClick={() => {
                        setEditingVitalsId(null);
                        setModalType('weight');
                        setModalValue('');
                        setIsVitalsModalOpen(true);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider flex items-center gap-1 transition-colors ${
                        isPendingApproval 
                          ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed' 
                          : 'bg-[#063B3F] hover:bg-[#063B3F]/90 text-white cursor-pointer'
                      }`}
                    >
                      <Plus className="w-3 h-3" /> Add Weight
                    </button>
                  </div>
                </div>

                {/* Table vitals list - conditionally visible */}
                {vitalsList && vitalsList.length > 0 ? (
                  <div className="border border-slate-100 rounded-xl bg-slate-50/50 mt-4 animate-fade-in">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-100 text-[9px] font-black text-slate-400 uppercase tracking-wider">
                          <th className="p-3">Measure</th>
                          <th className="p-3">Latest</th>
                          <th className="p-3">Previous</th>
                          <th className="p-3">Recorded Status</th>
                          <th className="p-3 text-right w-12"></th>
                        </tr>
                      </thead>
                      <tbody className="font-semibold text-slate-600">
                        {/* Temperature Checks */}
                        {tempChecks.map((item, idx) => {
                          const prev = idx + 1 < tempChecks.length ? tempChecks[idx + 1].value : (pet.history?.[0]?.temp || '');
                          const menuId = `temp-${item.id}`;
                          return (
                            <tr key={item.id} className="border-b border-slate-100/50">
                              <td className="p-3 font-medium text-slate-500">Temperature</td>
                              <td className="p-3 text-[#E06F47] font-bold">{formatTemp(item.value)}</td>
                              <td className="p-3 text-slate-400 font-bold">{formatTemp(prev)}</td>
                              <td className="p-3 text-slate-400 font-medium">
                                {getRelativeTime(item.createdAt)}
                              </td>
                              <td className="p-3 text-right relative">
                                <button 
                                  type="button"
                                  onClick={() => setActiveVitalsMenu(activeVitalsMenu === menuId ? null : menuId)}
                                  className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                                >
                                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 16 16">
                                    <path d="M9.5 13a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z"/>
                                  </svg>
                                </button>
                                {activeVitalsMenu === menuId && (
                                  <>
                                    <div className="fixed inset-0 z-10" onClick={() => setActiveVitalsMenu(null)} />
                                    <div className="absolute right-3 mt-1 w-28 bg-white border border-slate-100 rounded-xl shadow-lg z-30 py-1 text-left animate-fade-in">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setActiveVitalsMenu(null);
                                          setEditingVitalsId(item.id);
                                          setModalType('temp');
                                          setModalValue(item.value);
                                          setIsVitalsModalOpen(true);
                                        }}
                                        className="w-full text-left px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
                                      >
                                        <Edit3 className="w-3.5 h-3.5 text-slate-400" /> Edit Temp
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setActiveVitalsMenu(null);
                                          if (confirm("Are you sure you want to delete this temperature record?")) {
                                            setVitalsList(vitalsList.filter(v => v.id !== item.id));
                                          }
                                        }}
                                        className="w-full text-left px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-1.5 cursor-pointer border-t border-slate-50"
                                      >
                                        <svg className="w-3.5 h-3.5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                        Delete Temp
                                      </button>
                                    </div>
                                  </>
                                )}
                              </td>
                            </tr>
                          );
                        })}

                        {/* Weight Checks */}
                        {weightChecks.map((item, idx) => {
                          const prev = idx + 1 < weightChecks.length ? weightChecks[idx + 1].value : (pet.history?.[0]?.weight || '');
                          const menuId = `weight-${item.id}`;
                          return (
                            <tr key={item.id} className="border-b border-slate-100/50 last:border-0">
                              <td className="p-3 font-medium text-slate-500">Weight</td>
                              <td className="p-3 text-[#E06F47] font-bold">{formatWeight(item.value)}</td>
                              <td className="p-3 text-slate-400 font-bold">{formatWeight(prev)}</td>
                              <td className="p-3 text-slate-400 font-medium">
                                {getRelativeTime(item.createdAt)}
                              </td>
                              <td className="p-3 text-right relative">
                                <button 
                                  type="button"
                                  onClick={() => setActiveVitalsMenu(activeVitalsMenu === menuId ? null : menuId)}
                                  className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                                >
                                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 16 16">
                                    <path d="M9.5 13a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zm0-5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z"/>
                                  </svg>
                                </button>
                                {activeVitalsMenu === menuId && (
                                  <>
                                    <div className="fixed inset-0 z-10" onClick={() => setActiveVitalsMenu(null)} />
                                    <div className="absolute right-3 mt-1 w-28 bg-white border border-slate-100 rounded-xl shadow-lg z-30 py-1 text-left animate-fade-in">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setActiveVitalsMenu(null);
                                          setEditingVitalsId(item.id);
                                          setModalType('weight');
                                          setModalValue(item.value);
                                          setIsVitalsModalOpen(true);
                                        }}
                                        className="w-full text-left px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 cursor-pointer"
                                      >
                                        <Edit3 className="w-3.5 h-3.5 text-slate-400" /> Edit Weight
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setActiveVitalsMenu(null);
                                          if (confirm("Are you sure you want to delete this weight record?")) {
                                            setVitalsList(vitalsList.filter(v => v.id !== item.id));
                                          }
                                        }}
                                        className="w-full text-left px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 flex items-center gap-1.5 cursor-pointer border-t border-slate-50"
                                      >
                                        <svg className="w-3.5 h-3.5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                        Delete Weight
                                      </button>
                                    </div>
                                  </>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-6 text-center text-slate-400">
                    <Activity className="w-8 h-8 text-slate-300 mb-2 stroke-[1.5]" />
                    <p className="text-xs font-bold">No vitals recorded for this visit</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">Click "Add Temp" or "Add Weight" to enter patient status.</p>
                  </div>
                )}
              </Card>
            </div>
          )}

          {/* TAB 4: BOOKINGS */}
          {folderTab === 'Bookings' && (
            <div className="space-y-6 animate-fade-in">
              {/* CURRENT BOOKING DETAILS */}
              <Card className="bg-white border border-slate-100 p-6 space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">Current Booking Details</span>
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-4 mt-1">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#063B3F]" />
                        <span className="text-xs font-black text-[#063B3F] uppercase tracking-wider">Pawmera Animal Clinic</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs font-black text-[#E06F47]">
                        <CalendarIcon className="w-3.5 h-3.5 text-[#E06F47]" />
                        <span>Date: {bookingDate || 'August 2, 2026'}</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-[9px] font-black bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1 rounded-full uppercase tracking-wider">
                    Confirmed
                  </span>
                </div>

                {/* Booking columns grid */}
                <div className="w-full">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-[9px] font-black text-slate-400 uppercase tracking-wider">
                        <th className="py-2.5 pr-2">Service</th>
                        <th className="py-2.5 px-2">Time slot</th>
                        <th className="py-2.5 pl-2">Assigned Practitioner</th>
                      </tr>
                    </thead>
                    <tbody className="font-semibold text-slate-600">
                      <tr>
                        <td className="py-3 pr-2 font-black text-slate-700 uppercase tracking-wide">
                          {bookingService}
                        </td>
                        <td className="py-3 px-2 font-mono text-[#E06F47]">
                          {bookingTime || ''}
                        </td>
                        <td className="py-3 pl-2">
                          <select
                            value={assignedVet}
                            onChange={(e) => {
                              const selected = e.target.value;
                              setAssignedVet(selected);
                              if (selected && selected.startsWith('Doc.')) {
                                setAttendingVet(selected);
                              }
                            }}
                            className="bg-slate-50 border border-slate-200 rounded-xl px-2 py-1 text-xs font-semibold focus:outline-none focus:border-[#063B3F] text-slate-700 w-44 cursor-pointer"
                          >
                            <option value="Anyone available">Anyone available</option>
                            <option value="Doc. Isabel Gawan">Doc. Isabel Gawan</option>
                            <option value="Doc. Hansel Cruz">Doc. Hansel Cruz</option>
                            <option value="Doc. Levi Santos">Doc. Levi Santos</option>
                          </select>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Card>

              {/* RECENT & PAST BOOKINGS TABS */}
              <Card className="bg-white border border-slate-100 p-6 space-y-4">
                <div className="flex gap-2 border-b border-slate-100 pb-2">
                  {['RECENT BOOKING', 'PAST BOOKINGS'].map(tab => {
                    const tabKey = tab === 'RECENT BOOKING' ? 'recent' : 'past';
                    return (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setBookingTab(tabKey)}
                        className={`flex-1 text-center py-2 text-[9px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                          bookingTab === tabKey
                            ? 'bg-[#E06F47]/10 text-[#E06F47]'
                            : 'text-slate-400 hover:text-slate-700'
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>

                {bookingTab === 'recent' ? (
                  <div className="space-y-3.5 text-xs text-slate-600 font-semibold">
                    {bookingService ? (
                      <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-[#063B3F] font-black uppercase tracking-wider">{bookingService}</span>
                          <span className="text-[9px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 uppercase tracking-wider">
                            Confirmed
                          </span>
                        </div>
                        <div className="space-y-1 text-slate-500 font-medium">
                          {bookingId && (
                            <p>Reference No: <span className="text-slate-800 font-black font-mono bg-slate-100 px-1.5 py-0.5 rounded text-[10px]">{bookingId}</span></p>
                          )}
                          <p>Date: <span className="text-slate-700 font-bold">{bookingDate || 'August 2, 2026'}</span></p>
                          <p>Time Slot: <span className="text-slate-700 font-bold font-mono">{bookingTime || 'N/A'}</span></p>
                          <p>Practitioner: <span className="text-[#063B3F] font-bold">{attendingVet || 'N/A'}</span></p>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400 italic text-center py-2">No active booking found.</p>
                    )}
                  </div>
                ) : (
                  <div className="space-y-3 text-center py-4">
                    <span className="text-xs font-black text-slate-300 uppercase tracking-widest block">N/A</span>
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mt-1 block">No past bookings recorded</span>
                  </div>
                )}
              </Card>
            </div>
          )}

        </div>

        {/* Right Sidebar Columns (col-span-4): Patient Photo & Pet/Owner Info Cards (SWAPPED TO RIGHT SIDE) */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* SECTION D.1: ADD PHOTO FOR PATIENT */}
          <Card className="bg-[#FAF9F6] border border-slate-200 border-dashed rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-slate-100/50 hover:border-slate-300 transition-all group relative overflow-hidden aspect-[4/3] shadow-sm">
            {petPhoto ? (
              <>
                <img src={petPhoto} className="w-full h-full object-cover absolute inset-0 rounded-2xl animate-fade-in" alt="Pet Profile" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-2xl">
                  <span className="text-[10px] text-white font-black uppercase tracking-wider bg-black/60 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5" /> Change Photo
                  </span>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-200/60 flex items-center justify-center text-slate-400 group-hover:bg-slate-200 group-hover:text-slate-500 transition-colors">
                  <Camera className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-black text-slate-500 block uppercase tracking-wider">Add photo for {pet.name}</span>
                  <span className="text-[9px] text-slate-400 font-bold block mt-0.5">Click or drag image file here</span>
                </div>
              </div>
            )}
            <input 
              type="file" 
              accept="image/*" 
              onChange={handlePhotoChange} 
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" 
            />
          </Card>

          {/* SECTION D: PATIENT PROFILE BOX (PET INFO / OWNER Tabs) */}
          <Card className="bg-white border border-slate-100 p-6 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2 gap-2">
              <div className="flex gap-2 flex-grow">
                {['PET INFO', 'OWNER'].map(tab => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setRightSidebarTab(tab)}
                    className={`flex-1 text-center py-2 text-[9px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                      rightSidebarTab === tab
                        ? 'bg-[#E06F47]/10 text-[#E06F47]'
                        : 'text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              {!isPendingApproval && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setIsPetOptionsOpen(!isPetOptionsOpen)}
                    className="p-1.5 text-slate-400 hover:text-[#063B3F] hover:bg-slate-50 rounded-lg transition-all cursor-pointer flex items-center justify-center shrink-0"
                    aria-label="Options"
                  >
                    <MoreVertical className="w-3.5 h-3.5" />
                  </button>
                  {isPetOptionsOpen && (
                    <>
                      <div 
                        className="fixed inset-0 z-10" 
                        onClick={() => setIsPetOptionsOpen(false)}
                      />
                      <div className="absolute right-0 mt-1.5 w-36 bg-white border border-slate-100 rounded-xl shadow-xl z-20 py-1 text-left animate-scale-up">
                        <button
                          type="button"
                          onClick={() => {
                            setIsPetOptionsOpen(false);
                            setIsEditPetModalOpen(true);
                          }}
                          className="w-full px-3 py-2 text-left text-[11px] font-black text-slate-600 hover:bg-slate-50 flex items-center gap-2 cursor-pointer uppercase tracking-wider"
                        >
                          <Edit3 className="w-3 h-3 text-[#063B3F]" />
                          <span>Edit Pet Info</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {rightSidebarTab === 'PET INFO' ? (
              <div className="space-y-3.5 text-xs text-slate-600 font-semibold">
                <div className="flex justify-between items-center border-b border-slate-100/50 pb-2">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Pet Name</span>
                  <span className="font-black text-[#063B3F] uppercase">{pet.name}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-100/50 pb-2">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Species</span>
                  <span className="font-bold text-slate-700">{pet.type || 'Canine'}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-100/50 pb-2">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Breed</span>
                  <span className="font-bold text-slate-700">{pet.breed || 'Unknown'}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-100/50 pb-2">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Gender</span>
                  <span className="font-bold text-slate-700">{pet.gender || 'Unknown'}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-100/50 pb-2">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Pet ID</span>
                  <span className="font-mono text-slate-500 font-bold">{pet.id}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Pet Status</span>
                  <div className="relative">
                    <select
                      value={statusVal || ''}
                      disabled={isPendingApproval}
                      onChange={(e) => handleStatusChangeDirect(e.target.value)}
                      className={`appearance-none outline-none border cursor-pointer px-3.5 py-1.5 rounded-full text-[9px] font-black uppercase tracking-wider pr-7 transition-all ${
                        statusVal.includes('Confined') || statusVal.includes('Admitted')
                          ? 'text-rose-700 bg-rose-50 border-rose-200 focus:border-rose-400'
                          : statusVal.includes('Discharge')
                          ? 'text-blue-700 bg-blue-50 border-blue-200 focus:border-blue-400'
                          : statusVal.includes('Observation') || statusVal.includes('Clinic')
                          ? 'text-amber-700 bg-amber-50 border-amber-200 focus:border-amber-400'
                          : 'text-emerald-700 bg-emerald-50 border-emerald-200 focus:border-emerald-400'
                      }`}
                    >
                      <option value="Home / Healthy">🟢 Home / Healthy</option>
                      <option value="In-Clinic / Under Observation">🟡 In-Clinic / Under Observation</option>
                      <option value="Confined / Admitted">🔴 Confined / Admitted</option>
                      <option value="Ready for Discharge">🔵 Ready for Discharge</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2 text-slate-400">
                      <ChevronDown className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3.5 text-xs text-slate-600 font-semibold">
                <div className="flex justify-between items-center border-b border-slate-100/50 pb-2">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Full Name</span>
                  <span className="font-black text-[#063B3F] uppercase">{getOwnerFullName(pet.ownerEmail)}</span>
                </div>
                <div className="flex justify-between items-start border-b border-slate-100/50 pb-2">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest shrink-0">Email</span>
                  <span className="font-bold text-slate-700 truncate max-w-[150px]">{pet.ownerEmail || 'N/A'}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-100/50 pb-2">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Phone Number</span>
                  <span className="font-bold text-slate-700">{getOwnerPhoneNumber(pet.ownerEmail)}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-100/50 pb-2">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Birthdate</span>
                  <span className="font-bold text-slate-700">{getOwnerBirthdate(pet.ownerEmail)}</span>
                </div>
                <div className="flex justify-between items-start border-b border-slate-100/50 pb-2">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest shrink-0">Address</span>
                  <span className="font-bold text-slate-700 text-right max-w-[170px] leading-relaxed">{getOwnerAddress(pet.ownerEmail)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Account Type</span>
                  <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                    getOwnerAccountType(pet.ownerEmail) === 'Walk-In' || getOwnerAccountType(pet.ownerEmail)?.toLowerCase().includes('walk')
                      ? 'bg-amber-50 text-amber-700 border border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                  }`}>
                    {getOwnerAccountType(pet.ownerEmail) === 'Walk-In' || getOwnerAccountType(pet.ownerEmail)?.toLowerCase().includes('walk') ? 'PENDING' : 'VERIFIED'}
                  </span>
                </div>
              </div>
            )}
          </Card>

        </div>

      </div>

      {/* Vitals Modal */}
      {isVitalsModalOpen && (
        <div className="fixed inset-0 bg-[#063B3F]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl w-full max-w-md p-6 space-y-6 animate-scale-up text-left">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-[#063B3F] text-sm uppercase tracking-wider">
                  {editingVitalsId 
                    ? `Edit Pet ${modalType === 'temp' ? 'Temperature' : 'Weight'}` 
                    : `Record Pet ${modalType === 'temp' ? 'Temperature' : 'Weight'}`}
                </h3>
                <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">
                  Enter patient {modalType === 'temp' ? 'body temperature' : 'weight'}
                </p>
              </div>
              <button 
                type="button" 
                onClick={() => setIsVitalsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              {modalType === 'temp' ? (
                /* Pet Temperature Input */
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Pet Temperature</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={modalValue}
                      onChange={(e) => {
                        const val = e.target.value;
                        const clean = val.replace(/[^0-9.]/g, '');
                        const parts = clean.split('.');
                        if (parts.length > 2) {
                          setModalValue(parts[0] + '.' + parts.slice(1).join(''));
                        } else {
                          setModalValue(clean);
                        }
                      }}
                      placeholder="e.g. 38.5"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none transition-all pr-12"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">°C</span>
                  </div>
                  {editingVitalsId && (
                    <p className="text-[10px] text-slate-400 font-bold mt-1">
                      Previous: {formatTemp(getModalPreviousValue()) || 'None'}
                    </p>
                  )}
                </div>
              ) : (
                /* Pet Weight Input */
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Pet Weight</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={modalValue}
                      onChange={(e) => {
                        const val = e.target.value;
                        const clean = val.replace(/[^0-9.]/g, '');
                        const parts = clean.split('.');
                        if (parts.length > 2) {
                          setModalValue(parts[0] + '.' + parts.slice(1).join(''));
                        } else {
                          setModalValue(clean);
                        }
                      }}
                      placeholder="e.g. 5.2"
                      className="w-full bg-slate-50 border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none transition-all pr-12"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">kg</span>
                  </div>
                  {editingVitalsId && (
                    <p className="text-[10px] text-slate-400 font-bold mt-1">
                      Previous: {formatWeight(getModalPreviousValue()) || 'None'}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setIsVitalsModalOpen(false)}
                className="px-4 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const trimmed = modalValue.trim();
                  if (!trimmed || trimmed === '.') {
                    alert(`Please enter a valid numeric value for the pet's ${modalType === 'temp' ? 'temperature' : 'weight'}.`);
                    return;
                  }

                  if (editingVitalsId) {
                    setVitalsList(vitalsList.map(item => {
                      if (item.id === editingVitalsId) {
                        return { 
                          ...item, 
                          value: modalValue,
                          createdAt: new Date().toISOString(),
                          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                        };
                      }
                      return item;
                    }));
                  } else {
                    const newCheck = {
                      id: Date.now(),
                      type: modalType,
                      value: modalValue,
                      createdAt: new Date().toISOString(),
                      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
                    };
                    setVitalsList([newCheck, ...vitalsList]);
                  }
                  setIsVitalsModalOpen(false);
                }}
                className="px-5 py-2 bg-[#063B3F] hover:bg-[#063B3F]/90 text-white rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
              >
                Save Vitals
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Care Log / Status Updates Modal (Append-Only Progress Logs) */}
      {isCareLogModalOpen && (
        <div className="fixed inset-0 bg-[#063B3F]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl w-full max-w-2xl p-6 space-y-6 animate-scale-up text-left">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-[#063B3F] text-sm uppercase tracking-wider">
                  Update Clinical Log
                </h3>
                <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">
                  Append a new medical update, diagnosis, and prescription to patient timeline
                </p>
              </div>
              <button 
                type="button" 
                onClick={() => setIsCareLogModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left column inputs */}
              <div className="space-y-4">
                {/* Attending Practitioner Dropdown */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Attending Practitioner</label>
                  <select
                    value={logVet}
                    onChange={(e) => setLogVet(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#063B3F] text-slate-700 w-full cursor-pointer"
                  >
                    <option value="Doc. Isabel Gawan">Doc. Isabel Gawan</option>
                    <option value="Doc. Hansel Cruz">Doc. Hansel Cruz</option>
                    <option value="Doc. Levi Santos">Doc. Levi Santos</option>
                  </select>
                </div>

                {/* Service / Reason Input */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Service / Reason</label>
                  <input
                    type="text"
                    value={logService}
                    onChange={(e) => setLogService(e.target.value)}
                    placeholder="e.g. Consultation, Deworming, Surgery..."
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none transition-all"
                  />
                </div>
              </div>

              {/* Right column inputs */}
              <div className="space-y-4">
                {/* Doctor's Note / Clinical Progress */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Doctor's Note / Clinical Progress</label>
                  <textarea
                    value={logNotes}
                    onChange={(e) => setLogNotes(e.target.value)}
                    rows={3}
                    placeholder="Describe patient condition, updates, and daily observations..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold focus:outline-none focus:border-[#063B3F] text-slate-700 resize-none h-24"
                  />
                </div>

                {/* Home Care Instructions */}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Home Care Instructions (Optional)</label>
                  <input
                    type="text"
                    value={logPrescription}
                    onChange={(e) => setLogPrescription(e.target.value)}
                    placeholder="e.g. Paracetamol 3x daily"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Save Buttons */}
            <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => setIsCareLogModalOpen(false)}
                className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={() => {
                  handleAddLog();
                  setIsCareLogModalOpen(false);
                }}
                className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer bg-[#063B3F]"
              >
                Save Log Entry
              </Button>
            </div>
          </div>
        </div>
      )}
      {/* Edit Pet Info Modal */}
      {isEditPetModalOpen && (
        <div className="fixed inset-0 bg-[#063B3F]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-100 shadow-2xl w-full max-w-md p-6 space-y-6 animate-scale-up text-left">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-[#063B3F] text-sm uppercase tracking-wider">
                  Edit Pet Information
                </h3>
                <p className="text-[9px] text-slate-400 font-bold uppercase mt-0.5">
                  Modify details for {pet.name}
                </p>
              </div>
              <button 
                type="button" 
                onClick={() => setIsEditPetModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              {/* Pet Name */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Pet Name</label>
                <input
                  type="text"
                  value={editPetName}
                  onChange={(e) => setEditPetName(e.target.value)}
                  placeholder="Enter pet name..."
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none transition-all"
                />
              </div>

              {/* Species & Gender */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Species</label>
                  <select
                    value={editPetType}
                    onChange={(e) => setEditPetType(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#063B3F] text-slate-700 cursor-pointer"
                  >
                    <option value="Dog">Dog</option>
                    <option value="Cat">Cat</option>
                    <option value="Rabbit">Rabbit</option>
                    <option value="Bird">Bird</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Gender</label>
                  <select
                    value={editPetGender}
                    onChange={(e) => setEditPetGender(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs font-semibold focus:outline-none focus:border-[#063B3F] text-slate-700 cursor-pointer"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
              </div>

              {/* Breed */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-[#063B3F] uppercase tracking-wider block">Breed</label>
                <input
                  type="text"
                  value={editPetBreed}
                  onChange={(e) => setEditPetBreed(e.target.value)}
                  placeholder="e.g. Golden Retriever..."
                  className="w-full bg-slate-50 border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none transition-all"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-3 flex justify-end gap-3 border-t border-slate-100">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => setIsEditPetModalOpen(false)}
                className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleSavePetInfo}
                className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer bg-[#063B3F]"
              >
                Save Details
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookingOverview;
