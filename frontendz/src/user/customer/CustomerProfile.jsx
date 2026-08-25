import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from '../../components/layouts/Header';
import Footer from '../../components/layouts/Footer';
import useAuthStore from '../../store/useAuthStore';
import { User, Calendar, Mail, Phone, MapPin, Camera, AlertCircle, MessageSquare, Lock, PawPrint, Check } from 'lucide-react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';

const CustomerProfile = () => {
  const navigate = useNavigate();
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  // Temporary form states
  const [tempName, setTempName] = useState('');
  const [tempBirthdate, setTempBirthdate] = useState('');
  const [tempAddress, setTempAddress] = useState('');
  const [tempEmail, setTempEmail] = useState('');
  const [tempPhone, setTempPhone] = useState('');

  // Editing toggle states
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingBirthdate, setIsEditingBirthdate] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [isEditingPhone, setIsEditingPhone] = useState(false);

  const [isSavedSuccessfully, setIsSavedSuccessfully] = useState(false);

  // Sync temp states when user changes
  useEffect(() => {
    if (user) {
      setTempName(user.name || (user.email === 'kylezkiex09@gmail.com' ? 'Kyle Zkie' : 'Valued Customer'));
      setTempBirthdate(user.birthdate || '');
      setTempAddress(user.address || '');
      setTempEmail(user.email || '');
      setTempPhone(user.phone || '');
    }
  }, [user]);

  // Compute if there are unsaved changes
  const hasChanges = useMemo(() => {
    const currentName = user?.name || (user?.email === 'kylezkiex09@gmail.com' ? 'Kyle Zkie' : 'Valued Customer');
    const currentBirthdate = user?.birthdate || '';
    const currentAddress = user?.address || '';
    const currentEmail = user?.email || '';
    const currentPhone = user?.phone || '';

    return tempName !== currentName || 
           tempBirthdate !== currentBirthdate || 
           tempAddress !== currentAddress ||
           tempEmail !== currentEmail ||
           tempPhone !== currentPhone;
  }, [user, tempName, tempBirthdate, tempAddress, tempEmail, tempPhone]);

  // Action Handler: Save all changes at once
  const handleSaveChanges = () => {
    const usersStored = localStorage.getItem('registered_users');
    let usersList = [];
    if (usersStored) {
      try {
        usersList = JSON.parse(usersStored);
      } catch (err) {}
    }

    if (user?.email && tempEmail.toLowerCase() !== user.email.toLowerCase()) {
      const emailExists = usersList.some(u => u.email.toLowerCase() === tempEmail.toLowerCase());
      if (emailExists) {
        alert("This email address is already in use by another account.");
        return;
      }
    }

    updateUser({
      name: tempName,
      birthdate: tempBirthdate,
      address: tempAddress,
      email: tempEmail,
      phone: tempPhone
    });

    // Persist to registered_users list in localStorage
    if (usersStored && user?.email) {
      const updatedList = usersList.map(u => {
        if (u.email.toLowerCase() === user.email.toLowerCase()) {
          return {
            ...u,
            firstName: tempName.split(' ')[0] || u.firstName,
            lastName: tempName.split(' ').slice(1).join(' ') || u.lastName,
            name: tempName,
            birthdate: tempBirthdate,
            address: tempAddress,
            email: tempEmail,
            phone: tempPhone
          };
        }
        return u;
      });
      localStorage.setItem('registered_users', JSON.stringify(updatedList));

      // Also update client pets and appointments to match the new email if the email was changed!
      if (tempEmail.toLowerCase() !== user.email.toLowerCase()) {
        // Update customer_pets
        const storedPets = localStorage.getItem('customer_pets');
        if (storedPets) {
          try {
            let petsList = JSON.parse(storedPets);
            petsList = petsList.map(p => {
              if (p.ownerEmail?.toLowerCase() === user.email.toLowerCase()) {
                return { ...p, ownerEmail: tempEmail };
              }
              return p;
            });
            localStorage.setItem('customer_pets', JSON.stringify(petsList));
          } catch (e) {}
        }
        // Update customer_appointments
        const storedAppts = localStorage.getItem('customer_appointments');
        if (storedAppts) {
          try {
            let apptsList = JSON.parse(storedAppts);
            apptsList = apptsList.map(a => {
              if (a.email?.toLowerCase() === user.email.toLowerCase()) {
                return { ...a, email: tempEmail };
              }
              return a;
            });
            localStorage.setItem('customer_appointments', JSON.stringify(apptsList));
          } catch (e) {}
        }
        
        window.dispatchEvent(new Event('petsUpdated'));
        window.dispatchEvent(new Event('appointmentsUpdated'));
      }
    }

    // Exit editing modes
    setIsEditingName(false);
    setIsEditingBirthdate(false);
    setIsEditingAddress(false);
    setIsEditingEmail(false);
    setIsEditingPhone(false);

    // Show success alert
    setIsSavedSuccessfully(true);
    setTimeout(() => setIsSavedSuccessfully(false), 3000);
    window.dispatchEvent(new Event('storage'));
  };

  // Helper function to mask email using asterisks
  const getMaskedEmail = (email) => {
    if (!email) return 'Not provided';
    if (email === 'kylezkiex09@gmail.com') return email;
    const [username, domain] = email.split('@');
    if (username.length <= 2) {
      return `${username[0]}*@${domain}`;
    }
    const middleAsterisks = '*'.repeat(username.length - 2);
    return `${username[0]}${middleAsterisks}${username[username.length - 1]}@${domain}`;
  };

  // Helper function to mask phone number
  const getMaskedPhone = (phone) => {
    if (!phone) return '+63******8022';
    if (phone.includes(' ')) {
      const parts = phone.split(' ');
      const mainNum = parts[1] || '';
      if (mainNum.length >= 4) {
        return `${parts[0]}******${mainNum.substring(mainNum.length - 4)}`;
      }
    }
    if (phone.startsWith('+63')) {
      const main = phone.replace('+63', '').trim();
      if (main.length >= 4) {
        return `+63******${main.substring(main.length - 4)}`;
      }
    }
    return phone;
  };

  // Action Handler: Upload and convert avatar image to Base64, then persist in user store and localStorage
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result;
        updateUser({ avatar: base64 });

        // Update avatar in registered_users list in localStorage
        const usersStored = localStorage.getItem('registered_users');
        if (usersStored && user?.email) {
          try {
            let usersList = JSON.parse(usersStored);
            usersList = usersList.map(u => {
              if (u.email.toLowerCase() === user.email.toLowerCase()) {
                return { ...u, avatar: base64 };
              }
              return u;
            });
            localStorage.setItem('registered_users', JSON.stringify(usersList));
            // Trigger feedback sync event
            window.dispatchEvent(new Event('feedbacksUpdated'));
          } catch (err) {
            console.error("Failed to update user avatar: ", err);
          }
        }
      };
      reader.readAsDataURL(file);
    }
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
                className="w-full py-3 px-4 rounded-2xl text-xs font-black text-[#063B3F] bg-[#063B3F]/5 flex items-center gap-3 transition-all"
              >
                <User className="w-4 h-4 text-[#063B3F]" />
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
          <main className="lg:col-span-9 bg-white border border-slate-100 rounded-[2.5rem] p-8 md:p-10 shadow-sm">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-slate-100 pb-8">
              <div>
                <h1 className="text-2xl font-black text-[#063B3F] tracking-tight">Personal information</h1>
                <p className="text-xs text-slate-400 font-semibold tracking-wide mt-1">Manage details about your personal profile and account credentials</p>
              </div>

              {/* Avatar placeholder with File Input upload functionality */}
              <div className="relative group shrink-0 self-center md:self-auto">
                <div className="w-28 h-28 rounded-full bg-slate-100 border-2 border-slate-200 overflow-hidden flex items-center justify-center relative shadow-inner">
                  {user?.avatar ? (
                    <img src={user.avatar} className="w-full h-full object-cover" alt="User profile avatar" />
                  ) : (
                    <User className="w-14 h-14 text-slate-300" />
                  )}
                  <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center text-white cursor-pointer z-10">
                    <Camera className="w-6 h-6" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </label>
                </div>
                <label
                  className="absolute bottom-1 right-1 bg-white border border-slate-200 p-2 rounded-full shadow-md text-slate-600 hover:text-[#063B3F] cursor-pointer flex items-center justify-center"
                  aria-label="Upload photo"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Account Settings Details fields */}
            <div className="space-y-6 pt-8 max-w-2xl">
              
              {/* Field: Full Name - Unlocked & Editable */}
              <div className="flex justify-between items-start gap-4 border-b border-slate-100 pb-5">
                <div className="space-y-1 flex-grow">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Full Name</span>
                  {isEditingName ? (
                    <input
                      type="text"
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      className="mt-1 w-full max-w-md bg-white border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                    />
                  ) : (
                    <p className="text-sm font-bold text-[#063B3F]">
                      {tempName}
                    </p>
                  )}
                </div>
                {isEditingName ? (
                  <button 
                    type="button" 
                    onClick={() => setIsEditingName(false)}
                    className="text-xs font-black text-slate-400 hover:text-slate-600 transition-colors underline cursor-pointer pt-1"
                  >
                    Done
                  </button>
                ) : (
                  <button 
                    type="button" 
                    onClick={() => setIsEditingName(true)}
                    className="text-xs font-black text-[#063B3F] hover:text-[#E06F47] transition-colors underline cursor-pointer"
                  >
                    Edit
                  </button>
                )}
              </div>

              {/* Field: Birthdate - Editable */}
              <div className="flex justify-between items-start gap-4 border-b border-slate-100 pb-5">
                <div className="space-y-1 flex-grow">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Birthdate</span>
                  {isEditingBirthdate ? (
                    <input
                      type="date"
                      value={tempBirthdate}
                      onChange={(e) => setTempBirthdate(e.target.value)}
                      className="mt-1 bg-white border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                    />
                  ) : (
                    <p className="text-sm font-bold text-[#063B3F]">
                      {tempBirthdate || 'Not provided'}
                    </p>
                  )}
                </div>
                {isEditingBirthdate ? (
                  <button 
                    type="button" 
                    onClick={() => setIsEditingBirthdate(false)}
                    className="text-xs font-black text-slate-400 hover:text-slate-600 transition-colors underline cursor-pointer pt-1"
                  >
                    Done
                  </button>
                ) : (
                  <button 
                    type="button" 
                    onClick={() => setIsEditingBirthdate(true)}
                    className="text-xs font-black text-[#063B3F] hover:text-[#E06F47] transition-colors underline cursor-pointer"
                  >
                    Edit
                  </button>
                )}
              </div>

              {/* Field: Email address - Unlocked & Editable */}
              <div className="flex justify-between items-start gap-4 border-b border-slate-100 pb-5">
                <div className="space-y-1 flex-grow">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Email address</span>
                  {isEditingEmail ? (
                    <input
                      type="email"
                      value={tempEmail}
                      onChange={(e) => setTempEmail(e.target.value)}
                      className="mt-1 w-full max-w-md bg-white border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                    />
                  ) : (
                    <p className="text-sm font-bold text-[#063B3F] tracking-wide">
                      {tempEmail}
                    </p>
                  )}
                </div>
                {isEditingEmail ? (
                  <button 
                    type="button" 
                    onClick={() => setIsEditingEmail(false)}
                    className="text-xs font-black text-slate-400 hover:text-slate-600 transition-colors underline cursor-pointer pt-1"
                  >
                    Done
                  </button>
                ) : (
                  <button 
                    type="button" 
                    onClick={() => setIsEditingEmail(true)}
                    className="text-xs font-black text-[#063B3F] hover:text-[#E06F47] transition-colors underline cursor-pointer"
                  >
                    Edit
                  </button>
                )}
              </div>

              {/* Field: Phone number - Unlocked & Editable */}
              <div className="flex justify-between items-start gap-4 border-b border-slate-100 pb-5">
                <div className="space-y-1 flex-grow">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Phone number</span>
                  {isEditingPhone ? (
                    <input
                      type="text"
                      value={tempPhone}
                      onChange={(e) => setTempPhone(e.target.value)}
                      className="mt-1 w-full max-w-md bg-white border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                    />
                  ) : (
                    <p className="text-sm font-bold text-[#063B3F]">
                      {tempPhone || 'Not provided'}
                    </p>
                  )}
                </div>
                {isEditingPhone ? (
                  <button 
                    type="button" 
                    onClick={() => setIsEditingPhone(false)}
                    className="text-xs font-black text-slate-400 hover:text-slate-600 transition-colors underline cursor-pointer pt-1"
                  >
                    Done
                  </button>
                ) : (
                  <button 
                    type="button" 
                    onClick={() => setIsEditingPhone(true)}
                    className="text-xs font-black text-[#063B3F] hover:text-[#E06F47] transition-colors underline cursor-pointer"
                  >
                    Edit
                  </button>
                )}
              </div>

              {/* Field: Address - Editable */}
              <div className="flex justify-between items-start gap-4 pb-5 border-b border-slate-100">
                <div className="space-y-1 flex-grow">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Address</span>
                  {isEditingAddress ? (
                    <input
                      type="text"
                      value={tempAddress}
                      onChange={(e) => setTempAddress(e.target.value)}
                      className="mt-1 w-full max-w-md bg-white border border-slate-200 text-slate-800 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-[#063B3F]"
                    />
                  ) : (
                    <p className="text-sm font-bold text-[#063B3F]">
                      {tempAddress || 'Not provided'}
                    </p>
                  )}
                </div>
                {isEditingAddress ? (
                  <button 
                    type="button" 
                    onClick={() => setIsEditingAddress(false)}
                    className="text-xs font-black text-slate-400 hover:text-slate-600 transition-colors underline cursor-pointer pt-1"
                  >
                    Done
                  </button>
                ) : (
                  <button 
                    type="button" 
                    onClick={() => setIsEditingAddress(true)}
                    className="text-xs font-black text-[#063B3F] hover:text-[#E06F47] transition-colors underline cursor-pointer"
                  >
                    Edit
                  </button>
                )}
              </div>

              {/* Save Changes Button Footer Row */}
              <div className="pt-6 flex flex-col sm:flex-row items-center gap-4 text-left">
                <Button
                  onClick={handleSaveChanges}
                  disabled={!hasChanges}
                  className={`px-8 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all ${
                    hasChanges
                      ? 'bg-[#063B3F] text-white hover:bg-[#063B3F]/90 cursor-pointer shadow-md'
                      : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                  }`}
                >
                  Save Changes
                </Button>
                {isSavedSuccessfully && (
                  <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                    <Check className="w-4 h-4 stroke-[3]" />
                    Changes saved successfully!
                  </span>
                )}
              </div>

            </div>
          </main>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default CustomerProfile;
