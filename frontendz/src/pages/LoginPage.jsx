import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, PawPrint, ArrowLeft, User, Calendar, X, AlertCircle, Check, Phone, MapPin } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import Button from '../components/ui/Button';
import pawmeralogo from '../assets/pawmeralogo.jpg';
import Input from '../components/ui/Input';
import Card from '../components/ui/Card';
import ScrollToTop from '../components/ui/ScrollToTop';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Tagalog Comment: Hook mula sa zustand para magamit ang login action at loading state
  const login = useAuthStore((state) => state.login);
  const loading = useAuthStore((state) => state.loading);

  // Tagalog Comment: Suriin kung galing sa click ng book appointment ang user sa pamamagitan ng URL query parameters
  const queryParams = new URLSearchParams(location.search);
  const isFromBook = queryParams.get('from') === 'book';

  // Tagalog Comment: State para matukoy kung login o register mode ang aktibo. Naka-default sa login mode.
  const [isRegister, setIsRegister] = useState(false);

  // Tagalog Comment: States para sa registration form inputs
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthdate, setBirthdate] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Registration Success Modal state
  const [showRegisterSuccessModal, setShowRegisterSuccessModal] = useState(false);

  // Tagalog Comment: State para sa hide/show password
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Tagalog Comment: State para hawakan ang field errors
  const [errors, setErrors] = useState({});

  // Tagalog Comment: State para mag-trigger ng shake animation kung may validation alert
  const [shake, setShake] = useState(false);

  // Tagalog Comment: State para sa Captcha Modal visibility at selected items
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [selectedCaptcha, setSelectedCaptcha] = useState([]);

  // Tagalog Comment: Captcha items dataset - grid ng 9 pet cards (5 aso, 4 iba pa)
  const captchaItems = useMemo(() => [
    { id: 0, name: 'Golden Retriever', type: 'dog', icon: '🐕' },
    { id: 1, name: 'Persian Cat', type: 'cat', icon: '🐈' },
    { id: 2, name: 'German Shepherd', type: 'dog', icon: '🦮' },
    { id: 3, name: 'French Bulldog', type: 'dog', icon: '🐕' },
    { id: 4, name: 'Siamese Cat', type: 'cat', icon: '🐈' },
    { id: 5, name: 'Beagle Puppy', type: 'dog', icon: '🐶' },
    { id: 6, name: 'Fluffy Rabbit', type: 'rabbit', icon: '🐇' },
    { id: 7, name: 'Siberian Husky', type: 'dog', icon: '🐕' },
    { id: 8, name: 'Tabby Cat', type: 'cat', icon: '🐈' },
  ], []);

  // Load Google Identity Services script dynamically when component mounts
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Tagalog Comment: Custom memoized function para i-calculate ang password strength at complex indicators
  const passwordRules = useMemo(() => {
    if (!password) {
      return {
        strength: 'weak',
        lengthOk: false,
        numOrSymbol: false,
        uppercase: false
      };
    }

    const lengthOk = password.length >= 8;
    const numOrSymbol = /[0-9!@#$%^&*(),.?":{}|<>]/.test(password);
    const uppercase = /[A-Z]/.test(password);

    let passedCount = 0;
    if (lengthOk) passedCount++;
    if (numOrSymbol) passedCount++;
    if (uppercase) passedCount++;

    let strength = 'weak';
    if (passedCount === 2) strength = 'medium';
    else if (passedCount === 3) strength = 'strong';

    return {
      strength,
      lengthOk,
      numOrSymbol,
      uppercase
    };
  }, [password]);

  // Tagalog Comment: Boolean indicator kung pumasa na ba ang password sa lahat ng rules
  const allRulesPassed = useMemo(() => {
    return passwordRules.strength === 'strong' &&
      passwordRules.lengthOk &&
      passwordRules.numOrSymbol &&
      passwordRules.uppercase;
  }, [passwordRules]);

  // Action Handler: Pagbabago ng email input state
  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    if (name === 'email') setEmail(value);
    else if (name === 'firstName') setFirstName(value);
    else if (name === 'lastName') setLastName(value);
    else if (name === 'birthdate') setBirthdate(value);
    else if (name === 'phone') setPhone(value);
    else if (name === 'address') setAddress(value);
    else if (name === 'password') setPassword(value);
    else if (name === 'confirmPassword') setConfirmPassword(value);

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }));
    }
  }, [errors]);

  // Action Handler: Google OAuth2 Sign In (Frontend-only setup)
  const handleGoogleLogin = useCallback(() => {
    if (!window.google) {
      alert("Google Sign-In script is still loading. Please try again in a moment.");
      return;
    }

    // Default fallback demo client ID for localhost. Owner can override this via .env
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "1035977934661-mkg5r0a9plpnt8m3sc2u4363nps4vj94.apps.googleusercontent.com";
    console.log("Google Sign-In Attempt - Client ID:", clientId);
    
    try {
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: 'https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email',
        callback: (tokenResponse) => {
          if (tokenResponse && tokenResponse.access_token) {
            // Fetch profile user info dynamically via access token
            fetch(`https://www.googleapis.com/oauth2/v3/userinfo?access_token=${tokenResponse.access_token}`)
              .then(res => res.json())
              .then(userInfo => {
                if (userInfo.email) {
                  // Sign user in with Zustand Auth Store
                  login({
                    email: userInfo.email,
                    role: 'customer',
                    token: tokenResponse.access_token,
                    name: userInfo.name || 'Google User',
                    avatar: userInfo.picture,
                    phone: 'N/A',
                    address: 'Tanza, Cavite',
                    birthdate: '1995-10-15'
                  });

                  // Add Google account profile details to local registered_users array
                  const storedUsers = localStorage.getItem('registered_users');
                  let usersList = [];
                  if (storedUsers) {
                    try {
                      usersList = JSON.parse(storedUsers);
                    } catch (err) {}
                  }
                  const exists = usersList.some(u => u.email.toLowerCase() === userInfo.email.toLowerCase());
                  if (!exists) {
                    usersList.push({
                      firstName: userInfo.given_name || userInfo.name?.split(' ')[0] || 'Google',
                      lastName: userInfo.family_name || userInfo.name?.split(' ').slice(1).join(' ') || 'User',
                      email: userInfo.email,
                      phone: 'N/A',
                      address: 'Tanza, Cavite',
                      birthdate: 'N/A',
                      role: 'Customer',
                      accountType: 'Google',
                      avatar: userInfo.picture
                    });
                    localStorage.setItem('registered_users', JSON.stringify(usersList));
                  }

                  localStorage.setItem('triggerBookingModal', 'true');
                  localStorage.setItem('bookingEmail', userInfo.email);
                  navigate('/');
                }
              })
              .catch(err => {
                console.error("Error retrieving Google user info:", err);
                alert("Failed to retrieve profile details from Google.");
              });
          }
        },
      });
      tokenClient.requestAccessToken();
    } catch (e) {
      console.error("Google OAuth token client initialization error:", e);
      alert("Google Login initialization failed. Please verify your Client ID config.");
    }
  }, [login, navigate]);

  const handleSignInSubmit = useCallback(async (e) => {
    e.preventDefault();

    const validationErrors = {};
    if (!email || email.trim() === "") {
      validationErrors.email = "Username or Email is required.";
    }
    if (!password || password.trim() === "") {
      validationErrors.password = "Password is required.";
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    const adminPass = localStorage.getItem('staff_password_admin') || 'admin123';
    const isAdminLogin = email.toLowerCase() === 'admin';
    if (isAdminLogin) {
      if (password !== adminPass) {
        setErrors({ auth: "Incorrect password for admin account." });
        setShake(true);
        setTimeout(() => setShake(false), 500);
        return;
      }
    }

    // Tagalog Comment: Suriin ang mga custom at default receptionist accounts mula sa localStorage
    const storedReceps = localStorage.getItem('receptionist_accounts');
    let receptionistAccounts = [];
    if (storedReceps) {
      try {
        receptionistAccounts = JSON.parse(storedReceps);
      } catch (e) {}
    }
    
    // Siguraduhing kasama ang default receptionist account kung wala pa
    const defaultRecepPass = localStorage.getItem('staff_password_receptionist') || 'receptionist123';
    const hasDefaultRecep = receptionistAccounts.some(r => r.username.toLowerCase() === 'receptionist');
    if (!hasDefaultRecep) {
      receptionistAccounts.push({
        username: 'receptionist',
        password: defaultRecepPass,
        fullName: 'Doc. Isabel Gawan',
        email: 'receptionist@pawmera.com',
        role: 'Receptionist'
      });
    }

    const hasDefaultDoctor = receptionistAccounts.some(r => r.username.toLowerCase() === 'doctor');
    if (!hasDefaultDoctor) {
      receptionistAccounts.push({
        username: 'doctor',
        password: 'doctor123',
        fullName: 'Doc. Hansel Cruz',
        email: 'doctor@pawmera.com',
        role: 'Veterinarian'
      });
    }

    const matchedRecep = receptionistAccounts.find(r => 
      r.username.toLowerCase() === email.toLowerCase() || 
      r.email.toLowerCase() === email.toLowerCase()
    );

    if (matchedRecep) {
      if (password !== matchedRecep.password) {
        setErrors({ auth: "Incorrect password for receptionist account." });
        setShake(true);
        setTimeout(() => setShake(false), 500);
        return;
      }
    }

    // Check if neither matched admin nor receptionist, then raise error if they try staff credentials
    if ((email.toLowerCase() === 'receptionist' && !matchedRecep) || (email.toLowerCase() === 'admin' && !isAdminLogin)) {
      setErrors({ auth: "Staff account not found." });
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    setErrors({});

    // Dynamic role mapping: admin/receptionist/customer
    let userRole = 'customer';
    if (isAdminLogin) {
      userRole = 'admin';
    } else if (matchedRecep) {
      userRole = 'receptionist';
    }

    // Check in registered_users database
    let matchedUser = null;
    const storedUsers = localStorage.getItem('registered_users');
    if (storedUsers) {
      try {
        const usersList = JSON.parse(storedUsers);
        matchedUser = usersList.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
      } catch (err) {
        matchedUser = null;
      }
    }

    const defaultName = isAdminLogin
      ? 'Admin'
      : (matchedRecep ? matchedRecep.fullName : 'Customer');

    const result = await login({
      email,
      role: userRole,
      token: 'jwt-token-authentication-key',
      name: matchedUser ? `${matchedUser.firstName} ${matchedUser.lastName}` : defaultName,
      phone: matchedUser ? matchedUser.phone : '',
      address: matchedUser ? matchedUser.address : '',
      birthdate: matchedUser ? matchedUser.birthdate : ''
    });

    if (result.success) {
      if (userRole === 'admin') {
        navigate('/admin');
      } else if (userRole === 'receptionist') {
        if (matchedRecep && matchedRecep.role === 'Veterinarian') {
          navigate('/doctor');
        } else {
          navigate('/receptionist');
        }
      } else {
        // Kung galing sa book appointment button at nag-login, i-open ang booking modal
        if (isFromBook) {
          localStorage.setItem('triggerBookingModal', 'true');
          localStorage.setItem('bookingEmail', email);
        }
        navigate('/');
      }
    } else {
      setErrors({ auth: result.error || 'Authentication failed.' });
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  }, [email, password, login, navigate, isFromBook]);

  // Action Handler: Pag-validate sa registration details at pag-trigger sa captcha (Step 2)
  const handleRegisterSubmit = useCallback((e) => {
    e.preventDefault();

    const validationErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email || email.trim() === '') {
      validationErrors.email = 'Email address is required.';
    } else if (!emailRegex.test(email)) {
      validationErrors.email = 'Please enter a valid email address.';
    } else {
      // Duplicate Email Check
      const storedUsers = localStorage.getItem('registered_users');
      let usersList = [];
      if (storedUsers) {
        try {
          usersList = JSON.parse(storedUsers);
        } catch (err) {
          usersList = [];
        }
      }
      const duplicate = usersList.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (duplicate) {
        validationErrors.email = 'An account with this email address already exists.';
      }
    }

    if (!firstName || firstName.trim() === '') {
      validationErrors.firstName = 'First name is required.';
    }
    if (!lastName || lastName.trim() === '') {
      validationErrors.lastName = 'Last name is required.';
    }
    if (!birthdate || birthdate.trim() === '') {
      validationErrors.birthdate = 'Birthdate is required.';
    }
    if (!phone || phone.trim() === '') {
      validationErrors.phone = 'Phone number is required.';
    }
    if (!address || address.trim() === '') {
      validationErrors.address = 'Address is required.';
    }

    if (!password || !allRulesPassed) {
      validationErrors.password = 'Please meet all password requirements listed below.';
    }

    if (password !== confirmPassword) {
      validationErrors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }

    setErrors({});
    setSelectedCaptcha([]);
    setShowCaptcha(true);

  }, [email, firstName, lastName, birthdate, phone, address, password, confirmPassword, allRulesPassed]);

  // Action Handler: Pag-toggle ng captcha card
  const toggleCaptchaItem = useCallback((id) => {
    setSelectedCaptcha(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  }, []);

  // Action Handler: Pagproseso ng pag-verify sa captcha selection (kailangang mapili lahat ng aso)
  const handleCaptchaVerify = useCallback(() => {
    const dogIndices = [0, 2, 3, 5, 7];
    const isCorrect = selectedCaptcha.length === dogIndices.length &&
      dogIndices.every(idx => selectedCaptcha.includes(idx));

    if (isCorrect) {
      setShowCaptcha(false);

      // Save user details object to registered_users list
      const storedUsers = localStorage.getItem('registered_users');
      let usersList = [];
      if (storedUsers) {
        try {
          usersList = JSON.parse(storedUsers);
        } catch (err) {
          usersList = [];
        }
      }
      
      const newUser = {
        email,
        firstName,
        lastName,
        birthdate,
        phone,
        address,
        password // Stored in plain text for mock login purposes
      };
      
      usersList.push(newUser);
      localStorage.setItem('registered_users', JSON.stringify(usersList));

      // Trigger showRegisterSuccessModal redirect instead of auto login!
      setShowRegisterSuccessModal(true);
    } else {
      alert('Verification incomplete. Please select all the dog images to verify you are a pet lover!');
      setSelectedCaptcha([]);
    }
  }, [selectedCaptcha, email, firstName, lastName, birthdate, phone, address, password]);

  return (
    <div className="min-h-screen bg-[#E5F9F6] flex flex-col items-center justify-center p-6 relative font-sans antialiased text-slate-800">

      <ScrollToTop />

      {/* WARNING NOTICE BANNER FOR BOOK APPOINTMENT REDIRECTION */}
      {isFromBook && (
        <div className="w-full max-w-md mb-4 p-4 bg-[#E06F47]/10 border border-[#E06F47]/20 rounded-2xl flex items-start gap-3 text-[#E06F47] animate-fade-in shadow-sm">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <p className="text-xs font-black leading-normal tracking-wide uppercase">
            You must register an account first before appointing a schedule.
          </p>
        </div>
      )}

      {/* WHITE CONTAINER CARD */}
      <Card className="w-full max-w-md bg-white border border-slate-100/50 rounded-[2.5rem] p-8 md:p-10 shadow-xl relative overflow-hidden">

        {/* LOGO AND BRAND HEADER */}
        <div className="flex flex-col items-center text-center space-y-4 mb-8">
          <div className="w-16 h-16 rounded-full overflow-hidden flex items-center justify-center bg-white shadow-sm border border-slate-200/50">
            <img src={pawmeralogo} alt="Pawmera logo" className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#063B3F] tracking-tight">Pawmera</h1>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1.5">
              {isRegister ? "Create your customer account" : "Sign in to manage your pet's wellness"}
            </p>
          </div>
        </div>

        {/* 1. SIGN IN (LOGIN) FORM */}
        {!isRegister && (
          <form onSubmit={handleSignInSubmit} className="space-y-6">
            {errors.auth && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-center text-xs font-semibold">
                {errors.auth}
              </div>
            )}

            <div className={`space-y-2 ${shake && errors.email ? 'animate-shake' : ''}`}>
              <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                Username or Email
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-4 text-[#063B3F]">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-white border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl pl-11 pr-4 py-3 text-xs font-semibold focus:outline-none transition-all"
                />
              </div>
              {errors.email && <p className="text-[10px] text-red-500 font-medium px-1">{errors.email}</p>}
            </div>

            <div className={`space-y-2 ${shake && errors.password ? 'animate-shake' : ''}`}>
              <div className="flex justify-between items-center">
                <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                  Password
                </label>
                <a href="#" className="text-[10px] font-bold text-[#E06F47] hover:underline uppercase tracking-wider">
                  Forgot Password?
                </a>
              </div>
              <div className="relative flex items-center">
                <div className="absolute left-4 text-[#063B3F]">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-white border border-slate-200 focus:border-[#063B3F] text-slate-800 rounded-xl pl-11 pr-12 py-3 text-xs font-semibold focus:outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 text-slate-400 hover:text-slate-600 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-[10px] text-red-500 font-medium px-1">{errors.password}</p>}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              className="w-full py-3.5"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Sign In"}
            </Button>

            {/* Divider */}
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-100"></div>
              <span className="flex-shrink mx-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">or</span>
              <div className="flex-grow border-t border-slate-100"></div>
            </div>

            {/* Google Sign In Button */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="w-full bg-[#FCFBFA] hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl px-4 py-3 text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2.5 shadow-sm transition-all duration-200 cursor-pointer"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            {/* Terms and Privacy Policy Notice for Login */}
            <p className="text-[11px] text-slate-500 font-medium text-center leading-relaxed mt-3 px-1">
              By Signing in, you confirm that you have read and accepted our{' '}
              <span className="text-[#E06F47] font-bold cursor-pointer hover:underline">Terms of Service</span>
              {' '}and{' '}
              <span className="text-[#E06F47] font-bold cursor-pointer hover:underline">Privacy Policy</span>.
            </p>

          </form>
        )}

        {/* 2. REGISTRATION (SIGN UP) FORM */}
        {isRegister && (
          <form onSubmit={handleRegisterSubmit} className="space-y-5 text-left">

            {/* First Name & Last Name Group */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className={`space-y-2 ${shake && errors.firstName ? 'animate-shake' : ''}`}>
                <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                  First name
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-4 text-[#063B3F]">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    name="firstName"
                    value={firstName}
                    onChange={handleInputChange}
                    placeholder="First Name"
                    className={`w-full bg-white border ${errors.firstName ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#063B3F]'} text-slate-800 rounded-xl pl-11 pr-4 py-3 text-xs font-semibold focus:outline-none transition-all`}
                  />
                </div>
                {errors.firstName && <p className="text-[10px] text-red-500 font-medium px-1">{errors.firstName}</p>}
              </div>

              <div className={`space-y-2 ${shake && errors.lastName ? 'animate-shake' : ''}`}>
                <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                  Last name
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-4 text-[#063B3F]">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    name="lastName"
                    value={lastName}
                    onChange={handleInputChange}
                    placeholder="Last Name"
                    className={`w-full bg-white border ${errors.lastName ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#063B3F]'} text-slate-800 rounded-xl pl-11 pr-4 py-3 text-xs font-semibold focus:outline-none transition-all`}
                  />
                </div>
                {errors.lastName && <p className="text-[10px] text-red-500 font-medium px-1">{errors.lastName}</p>}
              </div>
            </div>

            {/* Birthdate Input */}
            <div className={`space-y-2 ${shake && errors.birthdate ? 'animate-shake' : ''}`}>
              <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                Birthdate
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-4 text-[#063B3F]">
                  <Calendar className="w-4 h-4" />
                </div>
                <input
                  type="date"
                  name="birthdate"
                  value={birthdate}
                  onChange={handleInputChange}
                  className={`w-full bg-white border ${errors.birthdate ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#063B3F]'} text-slate-800 rounded-xl pl-11 pr-4 py-3 text-xs font-semibold focus:outline-none transition-all`}
                />
              </div>
              {errors.birthdate && <p className="text-[10px] text-red-500 font-medium px-1">{errors.birthdate}</p>}
            </div>

            {/* Email Address Input (Moved under Birthdate) */}
            <div className={`space-y-2 ${shake && errors.email ? 'animate-shake' : ''}`}>
              <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                Email address
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-4 text-[#063B3F]">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={handleInputChange}
                  placeholder="your@email.com"
                  className={`w-full bg-white border ${errors.email ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#063B3F]'} text-slate-800 rounded-xl pl-11 pr-4 py-3 text-xs font-semibold focus:outline-none transition-all`}
                />
              </div>
              {errors.email && <p className="text-[10px] text-red-500 font-medium px-1">{errors.email}</p>}
            </div>

            {/* Phone Number Input */}
            <div className={`space-y-2 ${shake && errors.phone ? 'animate-shake' : ''}`}>
              <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                Phone Number
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-4 text-[#063B3F]">
                  <Phone className="w-4 h-4" />
                </div>
                <input 
                  type="tel"
                  name="phone"
                  value={phone}
                  onChange={handleInputChange}
                  placeholder="+63 9*********"
                  className={`w-full bg-white border ${errors.phone ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#063B3F]'} text-slate-800 rounded-xl pl-11 pr-4 py-3 text-xs font-semibold focus:outline-none transition-all`}
                />
              </div>
              {errors.phone && <p className="text-[10px] text-red-500 font-medium px-1">{errors.phone}</p>}
            </div>

            {/* Address Input */}
            <div className={`space-y-2 ${shake && errors.address ? 'animate-shake' : ''}`}>
              <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                Address
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-4 text-[#063B3F]">
                  <MapPin className="w-4 h-4" />
                </div>
                <input 
                  type="text"
                  name="address"
                  value={address}
                  onChange={handleInputChange}
                  placeholder="Address (e.g. Tanza, Cavite)"
                  className={`w-full bg-white border ${errors.address ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#063B3F]'} text-slate-800 rounded-xl pl-11 pr-4 py-3 text-xs font-semibold focus:outline-none transition-all`}
                />
              </div>
              {errors.address && <p className="text-[10px] text-red-500 font-medium px-1">{errors.address}</p>}
            </div>

            {/* Password Input */}
            <div className={`space-y-2 ${shake && errors.password ? 'animate-shake' : ''}`}>
              <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                Password
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-4 text-[#063B3F]">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={password}
                  onChange={handleInputChange}
                  placeholder="Create a Password"
                  className={`w-full bg-white border ${
                    errors.password
                      ? 'border-red-500 focus:border-red-500'
                      : allRulesPassed
                      ? 'border-emerald-500 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500'
                      : 'border-slate-200 focus:border-[#063B3F]'
                  } text-slate-800 rounded-xl pl-11 pr-12 py-3 text-xs font-semibold focus:outline-none transition-all`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Complex Password Rules Indicator Panel */}
              {!allRulesPassed && password && (
                <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-3.5 mt-2">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Password strength</span>
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                      passwordRules.strength === 'strong' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                      passwordRules.strength === 'medium' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                      'bg-red-50 text-red-700 border border-red-100'
                    }`}>
                      {passwordRules.strength}
                    </span>
                  </div>
                  <div className="w-full h-1 bg-slate-200 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-300 ${
                      passwordRules.strength === 'strong' ? 'w-full bg-emerald-500' :
                      passwordRules.strength === 'medium' ? 'w-2/3 bg-amber-500' : 'w-1/3 bg-red-500'
                    }`} />
                  </div>
                  <ul className="space-y-2 text-[10px] font-black text-slate-500">
                    <li className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${passwordRules.lengthOk ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                      <span className={passwordRules.lengthOk ? 'text-slate-600 font-bold line-through opacity-70' : ''}>
                        At least 8 characters
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${passwordRules.numOrSymbol ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                      <span className={passwordRules.numOrSymbol ? 'text-slate-600 font-bold line-through opacity-70' : ''}>
                        At least 1 number or symbol
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <span className={`w-1.5 h-1.5 rounded-full ${passwordRules.uppercase ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                      <span className={passwordRules.uppercase ? 'text-slate-600 font-bold line-through opacity-70' : ''}>
                        At least 1 uppercase letter
                      </span>
                    </li>
                  </ul>
                </div>
              )}
              {allRulesPassed && (
                <div className="mt-2 flex items-center gap-1.5 text-[10px] font-black text-emerald-600 uppercase tracking-wider">
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Strong Password</span>
                </div>
              )}
              {errors.password && <p className="text-[10px] text-red-500 font-medium px-1 mt-1">{errors.password}</p>}
            </div>

            {/* Confirm Password */}
            <div className={`space-y-2 ${shake && errors.confirmPassword ? 'animate-shake' : ''}`}>
              <label className="text-[11px] font-black text-[#063B3F] uppercase tracking-wider block">
                Confirm Password
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-4 text-[#063B3F]">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  value={confirmPassword}
                  onChange={handleInputChange}
                  placeholder="Confirm Password"
                  className={`w-full bg-white border ${errors.confirmPassword ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-[#063B3F]'} text-slate-800 rounded-xl pl-11 pr-12 py-3 text-xs font-semibold focus:outline-none transition-all`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-[10px] text-red-500 font-medium px-1">{errors.confirmPassword}</p>}
            </div>

            <Button
              type="submit"
              variant="accent"
              size="md"
              className="w-full py-4 text-xs font-black uppercase tracking-wider bg-[#063B3F] hover:bg-[#063B3F]/90 text-white rounded-2xl shadow-lg shadow-[#063B3F]/10 flex justify-center items-center cursor-pointer mt-4"
            >
              Register & Continue
            </Button>

            {/* Terms and Privacy Policy Notice for Register */}
            <p className="text-[11px] text-slate-500 font-medium text-center leading-relaxed mt-3 px-1">
              By selecting Register and Continue, I agree to Pawmera Animal Clinic{' '}
              <span className="text-[#E06F47] font-bold cursor-pointer hover:underline">Terms of Service</span>
              {' '}and acknowledge the{' '}
              <span className="text-[#E06F47] font-bold cursor-pointer hover:underline">Privacy Policy</span>.
            </p>
          </form>
        )}

        {/* REGISTRATION SUPPORT SERVICES FOOTNOTE */}
        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          {isRegister ? (
            <p className="text-xs text-slate-500 font-semibold leading-relaxed">
              Already have an account?{" "}
              <button
                onClick={() => { setIsRegister(false); setErrors({}); }}
                className="text-[#E06F47] hover:underline font-black cursor-pointer bg-transparent border-none p-0"
              >
                Sign In
              </button>
            </p>
          ) : (
            <p className="text-xs text-slate-500 font-semibold leading-relaxed">
              Don't have an account?{" "}
              <button
                onClick={() => { setIsRegister(true); setErrors({}); }}
                className="text-[#E06F47] hover:underline font-black cursor-pointer bg-transparent border-none p-0"
              >
                Register an account
              </button>
            </p>
          )}
        </div>

      </Card>

      {/* RETURN HOMEPAGE REDIRECT LINK */}
      <Link
        to="/"
        className="mt-6 flex items-center gap-2 text-slate-500 hover:text-[#063B3F] text-xs font-black uppercase tracking-wider transition-colors duration-200"
      >
        <ArrowLeft className="w-4 h-4" />
        Return Home
      </Link>

      {/* CAPTCHA / PET LOVER CONFIRMATION MODAL OVERLAY */}
      {showCaptcha && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
          <Card className="w-full max-w-md bg-white border border-slate-100 rounded-[2.5rem] shadow-2xl p-6 md:p-8 relative flex flex-col justify-start overflow-hidden">

            {/* Modal Header */}
            <div className="flex justify-between items-center pb-4 border-b border-slate-100 mb-5">
              <div>
                <h3 className="text-base font-black text-[#063B3F] tracking-tight">Security Check</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Are you a pet lover?</p>
              </div>
              <button
                onClick={() => setShowCaptcha(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1.5 hover:bg-slate-50 rounded-lg cursor-pointer border-none bg-transparent"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Instruction description */}
            <p className="text-slate-500 text-xs font-semibold leading-relaxed mb-4 text-left">
              To verify you are not a robot, please select <span className="font-black text-[#063B3F]">all photos containing dogs</span>.
            </p>

            {/* 3x3 Grid list for pet options */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              {captchaItems.map((item) => {
                const isSelected = selectedCaptcha.includes(item.id);
                return (
                  <div
                    key={item.id}
                    onClick={() => toggleCaptchaItem(item.id)}
                    className={`aspect-square rounded-2xl border-2 flex flex-col items-center justify-center p-3 cursor-pointer select-none transition-all relative ${isSelected
                        ? 'border-[#E06F47] bg-[#E06F47]/5 scale-[0.97] shadow-sm'
                        : 'border-slate-100 bg-white hover:border-slate-200 hover:shadow-sm'
                      }`}
                  >
                    {/* Visual Checkmark indicator overlay if item selected */}
                    {isSelected && (
                      <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#E06F47] text-white flex items-center justify-center text-[10px]">
                        ✓
                      </div>
                    )}
                    <span className="text-3xl filter drop-shadow">{item.icon}</span>
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 text-center mt-2.5 truncate max-w-full">
                      {item.name.split(' ')[0]}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Action buttons */}
            <div className="flex gap-3">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={() => { setSelectedCaptcha([]); setShowCaptcha(false); }}
                className="w-1/2 py-3"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                size="md"
                onClick={handleCaptchaVerify}
                className="w-1/2 py-3"
              >
                Verify
              </Button>
            </div>

          </Card>
        </div>
      )}

      {/* SUCCESS CREATED REDIRECT MODAL */}
      {showRegisterSuccessModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
          <Card className="w-full max-w-sm bg-white border border-slate-100/60 rounded-[2.5rem] shadow-2xl p-8 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto shadow-inner animate-bounce">
              <Check className="w-8 h-8 stroke-[3]" />
            </div>
            
            <div className="space-y-2">
              <h3 className="text-xl font-black text-[#063B3F] tracking-tight">Account Created!</h3>
              <p className="text-slate-500 text-xs font-semibold leading-relaxed">
                You have successfully created your account. Click the button below to redirect and sign in to your new account.
              </p>
            </div>

            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => {
                setShowRegisterSuccessModal(false);
                // Clear fields
                setPassword('');
                setConfirmPassword('');
                // Switch to login tab
                setIsRegister(false);
              }}
              className="w-full py-3.5 shadow-md shadow-[#E06F47]/10 cursor-pointer"
            >
              Continue to Sign In
            </Button>
          </Card>
        </div>
      )}

    </div>
  );
};

export default LoginPage;