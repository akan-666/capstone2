import React from 'react';
import { Link } from 'react-router-dom';
import { PawPrint, Globe, Clock, MapPin, Phone, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-[#F3F2EE] border-t border-slate-200 pt-16 pb-8 w-full relative z-10">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-slate-200/80">

        {/* LOGO AND BRAND DESCRIPTION */}
        <div className="md:col-span-5 space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#E06F47]/10 flex items-center justify-center text-[#E06F47]">
              <PawPrint className="w-5 h-5 stroke-[2]" />
            </div>
            <span className="text-lg font-bold text-[#063B3F]">Pawmera Animal Clinic</span>
          </div>
          <p className="text-slate-500 text-xs leading-relaxed max-w-sm">
            Compassionate care for every pet. Your trusted partner in pet health and wellness in Cavite.
          </p>
          <div className="flex gap-3">
            <a href="#" className="w-8 h-8 rounded-full bg-[#063B3F] text-white flex items-center justify-center hover:bg-[#E06F47] transition-colors duration-200" aria-label="Website">
              <Globe className="w-4 h-4" />
            </a>
            <a href="#" className="w-8 h-8 rounded-full bg-[#063B3F] text-white flex items-center justify-center hover:bg-[#E06F47] transition-colors duration-200" aria-label="Instagram">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.051.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
              </svg>
            </a>
            <a href="#" className="w-8 h-8 rounded-full bg-[#063B3F] text-white flex items-center justify-center hover:bg-[#E06F47] transition-colors duration-200" aria-label="Facebook">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </a>
          </div>
        </div>

        {/* QUICK NAVIGATION LINKS */}
        <div className="md:col-span-3 space-y-4">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Quick Links</h4>
          <ul className="space-y-2 text-xs font-semibold text-slate-600">
            <li><Link to="/" className="hover:text-[#E06F47] transition-colors">Home</Link></li>
            <li><Link to="/services" className="hover:text-[#E06F47] transition-colors">Services</Link></li>
            <li><Link to="/about" className="hover:text-[#E06F47] transition-colors">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-[#E06F47] transition-colors">Contact</Link></li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-4">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Clinic Info</h4>
          <ul className="space-y-3.5 text-xs font-semibold text-slate-600">
            <li className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#E06F47] shrink-0 mt-0.5" />
              <span>Open 24/7 Hours </span>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#E06F47] shrink-0 mt-0.5" />
              <span>Blk. 2B Lot 55, Landmass Park Subdivision, Tanza, 4108 Cavite</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-[#E06F47] shrink-0 mt-0.5" />
              <span>0920 956 3686</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="w-4 h-4 text-[#E06F47] shrink-0 mt-0.5" />
              <span>pawmeranimalclinic@gmail.com</span>
            </li>
          </ul>
        </div>

      </div>

      {/* COPYRIGHT NOTIFICATION */}
      <div className="max-w-7xl mx-auto px-6 pt-6 text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider">
        &copy; 2026 Pawmera Animal Clinic. All Rights Reserved.
      </div>
    </footer>
  );
};

export default Footer;
