import React, { useEffect, useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import Homepage from './pages/Homepage';
import Services from './pages/Services';
import About from './pages/About';
import ContactUs from './pages/ContactUs';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './user/admin/AdminDashboard';
import ReceptionistDashboard from './user/receptionist/ReceptionistDashboard';
import DoctorDashboard from './user/doctor/DoctorDashboard';
import CustomerAppointment from './user/customer/CustomerAppointment';
import CustomerProfile from './user/customer/CustomerProfile';
import CustomerFeedback from './user/customer/CustomerFeedback';
import CustomerPets from './user/customer/CustomerPets';
import useAuthStore from './store/useAuthStore';
import { checkTokenExpiry } from './services/checkTokenService';
import pawmeralogo from './assets/pawmeralogo.jpg';
import LoadingScreen from './components/ui/LoadingScreen';

const App = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isPageLoading, setIsPageLoading] = useState(false);

  // Trigger loading bar dynamically when events are dispatched (for page refresh/tab transition simulations)
  useEffect(() => {
    const handleTrigger = () => {
      setIsPageLoading(true);
      const timer = setTimeout(() => {
        setIsPageLoading(false);
      }, 700);
      return () => clearTimeout(timer);
    };

    window.addEventListener('triggerLoadingBar', handleTrigger);
    return () => window.removeEventListener('triggerLoadingBar', handleTrigger);
  }, []);

  // Tagalog Comment: Intercept ang lahat ng standard anchor link clicks para mag-trigger ng preloader bago lumipat ng pahina
  useEffect(() => {
    const handleGlobalClick = (e) => {
      const anchor = e.target.closest('a');
      if (anchor) {
        const href = anchor.getAttribute('href');
        const target = anchor.getAttribute('target');
        
        if (
          !href || 
          href.startsWith('http') || 
          href.startsWith('//') || 
          href.startsWith('#') || 
          href.startsWith('mailto:') || 
          href.startsWith('tel:') || 
          target === '_blank' ||
          e.metaKey || 
          e.ctrlKey
        ) {
          return;
        }

        e.preventDefault();
        
        if (href === location.pathname) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        setIsPageLoading(true);
        
        setTimeout(() => {
          setIsPageLoading(false);
          navigate(href);
        }, 700);
      }
    };

    document.addEventListener('click', handleGlobalClick);
    return () => document.removeEventListener('click', handleGlobalClick);
  }, [navigate, location.pathname]);

  // Tagalog Comment: Kinukuha ang token at role states mula sa Zustand auth store
  const token = useAuthStore((state) => state.token);
  const role = useAuthStore((state) => state.role);
  const user = useAuthStore((state) => state.user);

  // Unang Load: Suriin kung expired na ang authentication token ng user sa pag-mount ng app
  useEffect(() => {
    checkTokenExpiry();
  }, []);

  // Tagalog Comment: Awtomatikong ibabalik sa homepage kung nawala o na-clear ang token ng user
  useEffect(() => {
    if (!token && window.location.pathname.startsWith('/dashboard')) {
      navigate('/login');
    }
  }, [token, navigate]);

  // Tagalog Comment: Awtomatikong ire-redirect si Admin o Receptionist sa kanilang portal kung pupunta sila sa login page habang logged-in
  useEffect(() => {
    if (token && role === 'admin' && window.location.pathname === '/login') {
      navigate('/admin');
    } else if (token && role === 'receptionist' && window.location.pathname === '/login') {
      const storedReceps = localStorage.getItem('receptionist_accounts');
      if (storedReceps && user) {
        try {
          const list = JSON.parse(storedReceps);
          const match = list.find(r =>
            r.username.toLowerCase() === user.email?.split('@')[0].toLowerCase() ||
            r.email?.toLowerCase() === user.email?.toLowerCase()
          );
          if (match && match.role === 'Veterinarian') {
            navigate('/doctor');
            return;
          }
        } catch (e) {}
      }
      navigate('/receptionist');
    }
  }, [token, role, user, navigate]);

  return (
    <>
      {isPageLoading && <LoadingScreen />}

      <Routes>
        <Route path="/" element={<Homepage />} />
        <Route path="/services" element={<Services />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<ContactUs />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/receptionist" element={<ReceptionistDashboard />} />
        <Route path="/doctor" element={<DoctorDashboard />} />
        <Route path="/customer/appointments" element={<CustomerAppointment />} />
        <Route path="/customer/profile" element={<CustomerProfile />} />
        <Route path="/customer/feedback" element={<CustomerFeedback />} />
        <Route path="/customer/pets" element={<CustomerPets />} />
      </Routes>
    </>
  );
};

export default App;