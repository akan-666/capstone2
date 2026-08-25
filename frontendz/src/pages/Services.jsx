import React, { useMemo } from 'react';
import { 
  PawPrint, 
  ClipboardList, 
  Syringe, 
  Shield, 
  Activity, 
  ShoppingBag, 
  PlusCircle, 
  Scissors, 
  Heart 
} from 'lucide-react';
import Header from '../components/layouts/Header';
import Footer from '../components/layouts/Footer';
import Card from '../components/ui/Card';
import FadeInSection from '../components/ui/FadeInSection';
import ScrollToTop from '../components/ui/ScrollToTop';

const Services = () => {
  // Tagalog Comment: Listahan ng lahat ng walong (8) serbisyong medikal na inaalok ng klinika
  const servicesList = useMemo(() => [
    {
      icon: ClipboardList,
      title: "Consultation",
      desc: "Professional veterinary checkups, diagnostics, and customized treatment plans for your pet's wellness."
    },
    {
      icon: Syringe,
      title: "Vaccination",
      desc: "Essential immunizations and booster shots to protect your pets from infectious diseases."
    },
    {
      icon: Shield,
      title: "Deworming",
      desc: "Regular preventative treatments to keep your pets free from internal and external parasites."
    },
    {
      icon: Activity,
      title: "Surgery",
      desc: "Safe, sterile surgical procedures including spay/neuter, soft tissue, and emergency operations."
    },
    {
      icon: ShoppingBag,
      title: "Pet Supplies",
      desc: "Premium quality pet foods, accessories, vitamins, and healthcare products for daily needs."
    },
    {
      icon: PlusCircle,
      title: "Pet Pharmacy",
      desc: "Convenient in-house prescriptions and medications for immediate and follow-up treatment."
    },
    {
      icon: Scissors,
      title: "Pet Grooming",
      desc: "Professional hygiene and pampering for a fresh, clean, and happy pet experience."
    },
    {
      icon: Heart,
      title: "Confinement",
      desc: "Attentive 24/7 care and recovery monitoring in a comfortable environment designed for healing."
    }
  ], []);

  return (
    <div className="min-h-screen bg-[#FCFBFA] font-sans antialiased text-slate-800">
      
      {/* Tagalog Comment: Awtomatikong nag-scroscroll sa taas ng screen sa pag-mount ng Services page */}
      <ScrollToTop />

      {/* NAVIGATION LAYER */}
      <Header />

      {/* SERVICES HERO SECTION - Wrapped in FadeInSection for immediate on-load animation */}
      <FadeInSection>
        <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Services Left Content */}
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="space-y-3">
                <span className="flex items-center gap-1.5 text-xs font-black text-[#E06F47] uppercase tracking-wider">
                  <PawPrint className="w-4 h-4 fill-current" />
                  PAWMERA CLINIC
                </span>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-[#063B3F] leading-tight tracking-tight">
                  Our Services
                </h1>
                <p className="text-slate-500 text-sm md:text-base max-w-xl font-medium leading-relaxed mt-4">
                  Providing our patients with the most complete range of services and the highest quality in veterinary care has always been our top priority at Pawmera Animal Clinic.
                </p>
              </div>

              {/* Decorative Pawprints */}
              <div className="flex gap-1.5 text-[#E06F47]">
                <PawPrint className="w-5 h-5 fill-current" />
                <PawPrint className="w-3.5 h-3.5 fill-current opacity-80 mt-1" />
              </div>
            </div>

            {/* Services Right Image Frame */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="relative w-full max-w-[500px] aspect-[4/3] rounded-[2rem] overflow-hidden shadow-xl border-4 border-white transform hover:scale-[1.01] transition-transform duration-300">
                <img 
                  src="/images/services_hero.png" 
                  alt="Pawmera Services Clinic Interior" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

          </div>
        </section>
      </FadeInSection>

      {/* SERVICES DYNAMIC GRID SECTION */}
      <section className="py-20 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <FadeInSection>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {servicesList.map((service, idx) => {
                const IconComponent = service.icon;
                return (
                  <Card key={idx} hoverable className="flex flex-col items-center text-center p-8 bg-[#FCFBFA]">
                    <div className="w-14 h-14 rounded-full bg-[#E06F47]/10 flex items-center justify-center text-[#E06F47] mb-6 shrink-0">
                      <IconComponent className="w-7 h-7 stroke-[2]" />
                    </div>
                    <h3 className="text-lg font-bold text-[#063B3F] mb-3">{service.title}</h3>
                    <p className="text-slate-500 text-xs font-semibold leading-relaxed max-w-[240px]">
                      {service.desc}
                    </p>
                  </Card>
                );
              })}
            </div>
          </FadeInSection>
        </div>
      </section>

      {/* FOOTER */}
      <Footer />

    </div>
  );
};

export default Services;
