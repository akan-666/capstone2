import pawmeralogo from '../assets/pawmeralogo.jpg';
import React, { useMemo } from 'react';
import { 
  PawPrint, 
  Heart, 
  Eye, 
  Star 
} from 'lucide-react';
import Header from '../components/layouts/Header';
import Footer from '../components/layouts/Footer';
import FadeInSection from '../components/ui/FadeInSection';
import ScrollToTop from '../components/ui/ScrollToTop';

const About = () => {
  // Tagalog Comment: Listahan ng mga kasalukuyang doktor at beterinaryo ng klinika
  const vetsList = useMemo(() => [
    {
      id: 1,
      name: "Dr. Stephanie G. Peralta & Dr. Juan Carlo M. Peralta",
      desc: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
      image: "logo"
    },
    {
      id: 2,
      name: "Dr. Henry H. Cablao",
      desc: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
      image: "/images/vet_henry.png"
    },
    {
      id: 3,
      name: "Dr. Napoleon Manuel T. Almelor III",
      desc: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident.",
      image: "/images/vet_napoleon.png"
    }
  ], []);

  return (
    <div className="min-h-screen bg-[#FCFBFA] font-sans antialiased text-slate-800">
      
      {/* Tagalog Comment: Awtomatikong nag-scroscroll sa taas ng screen sa pag-mount ng About page */}
      <ScrollToTop />

      {/* NAVIGATION LAYER */}
      <Header />

      {/* SECTION 1: ABOUT US HERO - Wrapped in FadeInSection */}
      <FadeInSection>
        <section className="py-16 md:py-24">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column Content */}
            <div className="lg:col-span-6 space-y-6">
              <span className="flex items-center gap-1.5 text-xs font-black text-[#063B3F] uppercase tracking-wider">
                <PawPrint className="w-4 h-4 text-[#E06F47] fill-current" />
                About Us
              </span>
              <h1 className="text-4xl md:text-5xl font-black text-[#063B3F] leading-tight tracking-tight">
                Who We Are & What We Stand For
              </h1>
              <div className="space-y-4 text-slate-500 text-sm md:text-base font-medium leading-relaxed">
                <p>
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.
                </p>
                <p>
                  Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.
                </p>
              </div>
            </div>

            {/* Right Column Image Frame */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="relative w-full max-w-[520px] aspect-[4/3] rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white transform hover:scale-[1.01] transition-all duration-300">
                <img 
                  src="/images/about_hero.png" 
                  alt="Veterinary Clinic Reception" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

          </div>
        </section>
      </FadeInSection>

      {/* SECTION 2: WHO WE ARE */}
      <FadeInSection>
        <section className="py-16 bg-white border-t border-slate-100">
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Column Image Frame */}
            <div className="lg:col-span-6 flex justify-center order-2 lg:order-1">
              <div className="relative w-full max-w-[520px] aspect-[4/3] rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white transform hover:scale-[1.01] transition-all duration-300">
                <img 
                  src="/images/gallery_1.png" 
                  alt="Vet kneeling with Golden Retriever" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Right Column Content */}
            <div className="lg:col-span-6 space-y-6 order-1 lg:order-2">
              <span className="flex items-center gap-1.5 text-xs font-black text-[#E06F47] uppercase tracking-wider">
                <Heart className="w-4 h-4 fill-current" />
                Who We Are
              </span>
              <h2 className="text-3xl md:text-4xl font-black text-[#063B3F] tracking-tight">
                Caring for Your Pets as Family
              </h2>
              <div className="space-y-4 text-slate-500 text-sm md:text-base font-medium leading-relaxed">
                <p>
                  Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.
                </p>
                <p>
                  Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit.
                </p>
                <p>
                  At vero eos et accusamus et iusto odio  dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti quos dolores et quas molestias excepturi sint occaecati cupiditate non provident.
                </p>
              </div>
            </div>

          </div>
        </section>
      </FadeInSection>

      {/* SECTION 3: MISSION AND VISION */}
      <FadeInSection>
        <section className="bg-[#063B3F] text-white py-20 text-center">
          <div className="max-w-4xl mx-auto px-6 space-y-6">
            <div className="flex justify-center items-center gap-2.5 text-[#E06F47]">
              <Eye className="w-6 h-6 stroke-[2.5]" />
              <h2 className="text-3xl font-extrabold text-white tracking-tight uppercase">Mission and Vision</h2>
              <Star className="w-6 h-6 fill-current stroke-[2.5]" />
            </div>
            <p className="text-slate-300 text-sm md:text-base font-medium leading-relaxed max-w-3xl mx-auto">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
            </p>
          </div>
        </section>
      </FadeInSection>

      {/* SECTION 4: MEET THE VETS STACK */}
      <FadeInSection>
        <section className="py-24 bg-[#FCFBFA]">
          <div className="max-w-7xl mx-auto px-6 space-y-16">
            
            <div className="text-center space-y-3">
              <h2 className="text-3xl md:text-4xl font-extrabold text-[#063B3F] tracking-tight">Meet the Vets</h2>
              <p className="text-slate-500 text-sm max-w-md mx-auto">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit.
              </p>
            </div>

            {/* Vets rows iterating with alternated alignment */}
            <div className="space-y-20 max-w-5xl mx-auto">
              {vetsList.map((vet, idx) => {
                const isEven = idx % 2 === 0;
                return (
                  <div 
                    key={vet.id}
                    className="grid grid-cols-1 md:grid-cols-12 gap-12 items-center"
                  >
                    
                    {/* Vet Image / Brand Badge Col */}
                    <div className={`md:col-span-5 flex justify-center ${isEven ? 'md:order-1' : 'md:order-2'}`}>
                      {vet.image === "logo" ? (
                        <div className="w-[280px] h-[280px] rounded-full border-8 border-dashed border-[#E06F47]/20 flex flex-col items-center justify-center p-6 bg-white shadow-xl relative transform hover:rotate-6 transition-transform duration-500">
                          <div className="w-20 h-20 rounded-full overflow-hidden flex items-center justify-center bg-white shadow-sm border border-slate-200/50">
                            <img src={pawmeralogo} alt="Pawmera logo" className="w-full h-full object-cover" />
                          </div>
                          <div className="text-center mt-4">
                            <h4 className="text-[#063B3F] font-black text-sm uppercase tracking-tight">Pawmera Animal Clinic</h4>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Accredited Veterinary Center</p>
                          </div>
                        </div>
                      ) : (
                        <div className="relative w-[280px] h-[280px] rounded-[2.5rem] overflow-hidden shadow-xl border-4 border-white transform hover:scale-[1.02] transition-transform duration-300">
                          <img 
                            src={vet.image} 
                            alt={vet.name} 
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                    </div>

                    {/* Vet Details Text Col */}
                    <div className={`md:col-span-7 space-y-4 ${isEven ? 'md:order-2' : 'md:order-1'}`}>
                      <h3 className="text-2xl font-black text-[#063B3F] leading-snug">
                        {vet.name}
                      </h3>
                      <p className="text-slate-500 text-sm font-semibold leading-relaxed">
                        {vet.desc}
                      </p>
                    </div>

                  </div>
                );
              })}
            </div>

          </div>
        </section>
      </FadeInSection>

      {/* FOOTER */}
      <Footer />

    </div>
  );
};

export default About;
