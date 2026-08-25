import React, { useMemo } from 'react';
import {
  PawPrint,
  MapPin,
  Phone,
  Clock,
  Mail
} from 'lucide-react';
import Header from '../components/layouts/Header';
import Footer from '../components/layouts/Footer';
import FadeInSection from '../components/ui/FadeInSection';
import ScrollToTop from '../components/ui/ScrollToTop';

const ContactUs = () => {
  // Tagalog Comment: Static array data para sa information fields ng clinic
  const contactDetails = useMemo(() => [
    {
      icon: MapPin,
      title: "Location",
      content: "Blk. 2B Lot 55, Landmass Park Subdivision, Tanza, 4108 Cavite"
    },
    {
      icon: Phone,
      title: "Phone",
      content: "0920 956 3686"
    },
    {
      icon: Mail,
      title: "Email",
      content: "pawmeranimalclinic@gmail.com"
    }
  ], []);

  return (
    <div className="min-h-screen bg-[#FCFBFA] font-sans antialiased text-slate-800 flex flex-col justify-between">

      {/* Tagalog Comment: Awtomatikong nag-scroscroll sa taas ng screen sa pag-mount ng ContactUs page */}
      <ScrollToTop />

      <div>
        {/* NAVIGATION LAYER */}
        <Header />

        {/* GET IN TOUCH HERO BANNER */}
        <FadeInSection>
          <section className="relative overflow-hidden min-h-[320px] flex items-center justify-center bg-[#063B3F] text-white py-16 text-center">
            <div className="absolute inset-0 z-0 opacity-20">
              <img
                src="/images/contact_hero.png"
                alt="Pawmera Clinic background"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-b from-[#063B3F]/60 to-[#063B3F] z-1" />

            <div className="relative z-10 max-w-3xl mx-auto px-6 space-y-4">
              <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-tight">
                Get in Touch
              </h1>
              <p className="text-slate-300 text-sm md:text-base font-medium leading-relaxed max-w-xl mx-auto">
                We're here to provide compassionate, professional care for your beloved companions. Reach out today.
              </p>
            </div>
          </section>
        </FadeInSection>

        {/* CLINICAL ADDRESS AND MAP SCHEMATICS */}
        <FadeInSection>
          <section className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">

              {/* Left Column: Info details */}
              <div className="lg:col-span-5 space-y-8">
                <div className="space-y-4">
                  <h2 className="text-3xl font-black text-[#063B3F] tracking-tight">
                    Visit Our Clinic
                  </h2>
                  <p className="text-slate-500 text-sm md:text-base font-medium leading-relaxed">
                    Located in the heart of Tanza, our state-of-the-art facility is designed to keep your pets comfortable and healthy.
                  </p>
                </div>

                <div className="space-y-6">
                  {contactDetails.map((detail, idx) => {
                    const Icon = detail.icon;
                    return (
                      <div key={idx} className="flex gap-4 items-start text-left">
                        <div className="w-12 h-12 rounded-2xl bg-[#E06F47]/10 flex items-center justify-center text-[#E06F47] shrink-0 mt-0.5 shadow-sm">
                          <Icon className="w-5 h-5 stroke-[2]" />
                        </div>
                        <div>
                          <h4 className="text-sm font-black text-[#063B3F] uppercase tracking-wider">{detail.title}</h4>
                          <p className="text-slate-500 text-sm font-semibold mt-1">{detail.content}</p>
                        </div>
                      </div>
                    );
                  })}

                  <div className="flex gap-4 items-start text-left">
                    <div className="w-12 h-12 rounded-2xl bg-[#E06F47]/10 flex items-center justify-center text-[#E06F47] shrink-0 mt-0.5 shadow-sm">
                      <Clock className="w-5 h-5 stroke-[2]" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-[#063B3F] uppercase tracking-wider">Clinic Hours</h4>
                      <p className="text-slate-500 text-sm font-semibold mt-1">Open 24/7</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Interactive Live Google Map */}
              <div className="lg:col-span-7 flex justify-center w-full">
                <div className="relative w-full max-w-[620px] rounded-[2rem] overflow-hidden shadow-xl border border-slate-100 transform hover:scale-[1.01] transition-transform duration-300 bg-slate-50">
                  
                  {/* Custom CSS for map keyframes to guarantee smooth cross-browser performance */}
                  <style dangerouslySetInnerHTML={{__html: `
                    @keyframes map-radar {
                      0% { transform: scale(0.3); opacity: 1; }
                      100% { transform: scale(2.2); opacity: 0; }
                    }
                    .map-radar-1 { animation: map-radar 2.4s cubic-bezier(0, 0, 0.2, 1) infinite; }
                    .map-radar-2 { animation: map-radar 2.4s cubic-bezier(0, 0, 0.2, 1) infinite 0.8s; }
                    .map-radar-3 { animation: map-radar 2.4s cubic-bezier(0, 0, 0.2, 1) infinite 1.6s; }
                  `}} />

                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3865.0056722149325!2d120.8543807!3d14.3690839!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x33962b005b57cebf%3A0xf4c452ce984dc663!2sPAWMERA%20ANIMAL%20CLINIC!5e0!3m2!1sen!2sph!4v1785995671190!5m2!1sen!2sph"
                    width="100%"
                    height="450"
                    style={{ border: 0 }}
                    allowFullScreen=""
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    title="Pawmera Animal Clinic Google Maps Location"
                    className="block"
                  />
                </div>
              </div>

            </div>
          </section>
        </FadeInSection>

      </div>

      {/* FOOTER */}
      <Footer />

    </div>
  );
};

export default ContactUs;
