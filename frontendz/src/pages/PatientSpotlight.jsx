import React, { useState, useEffect, useCallback } from 'react';
import { Heart, Activity, Award, X, Sparkles, ShieldAlert, HeartHandshake } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';

// Mock/Default data for the 3 patient spotlights
export const defaultPatientSpotlights = [
  {
    id: 'zoey',
    name: 'Zoey',
    title: 'Zoey - Our Brave Pyometra Survivor',
    subtitle: "She Couldn't Tell Us She Was in Pain... But Her Body Did. ❤️🐾",
    petType: 'Dog',
    image: '/images/client_pet_cooper.png',
    condition: 'Pyometra Uterine Infection',
    procedures: 'Emergency Pyospay (Ovariohysterectomy)',
    initialFindingsImg: '',
    initialFindingsDesc: 'Abdominal ultrasound scan showing severely distended, fluid-filled uterine horns with thickened walls and mixed echogenicity fluid, confirming a diagnosis of open pyometra.',
    surgicalFindingsImg: '',
    surgicalFindingsDesc: 'Successful emergency Pyospay (ovariohysterectomy) removing the engorged, turgid, and congested infected uterus and ovaries. The patient was stabilized post-operatively.',
    content: `When Zoey arrived at Pawmera Animal Clinic, she was suffering from a heavy bloody vaginal discharge. Her owner knew something wasn't right and sought help immediately.

After a thorough examination and laboratory tests, Zoey was diagnosed with Pyometra—a severe and life-threatening infection of the uterus that causes it to fill with pus and blood. Without immediate treatment, this condition can rapidly become fatal.

Hearing that your beloved pet needs emergency surgery is never easy. It's a moment filled with fear, uncertainty, and hope. Despite everything, Zoey's owner chose to give her the chance to fight.

With the owner's consent, our team immediately performed an emergency Pyospay, removing the infected uterus and ovaries to stop the infection from spreading further.

Thankfully, the surgery was successful.

Zoey stayed with us for close post-operative monitoring, where every heartbeat, every meal, and every small sign of improvement reminded us why we do what we do.`,
    reminder: `Pyometra is one of the most dangerous emergencies in unspayed female dogs. It often starts with subtle signs—bloody or pus-like vaginal discharge, loss of appetite, lethargy, vomiting, increased thirst, or a swollen abdomen—but can quickly progress into a life-threatening infection if left untreated.

Zoey's story is a powerful reminder that acting early can save a life.

Today, we're happy to share that Zoey has fully recovered and is back home with her family, enjoying the love, comfort, and happiness she deserves. Stories like hers remind us that early intervention, timely surgery, and a devoted owner can truly make all the difference.`,
    footerNote: 'Welcome home, Zoey! ❤️ Thank you for showing us what resilience looks like. We wish you many more happy, healthy years with your loving family. 🐶✨'
  },
  {
    id: 'gray',
    name: 'Gray',
    title: 'Gray – 3 Surgeries in One Life-Saving Operation!',
    subtitle: 'Gastrotomy, Enterotomy, and Intestinal Anastomosis survivor. 🐾',
    petType: 'Dog',
    image: '/images/client_pet_barney.png',
    condition: 'Intestinal Stone Obstruction',
    procedures: 'Gastrotomy, Enterotomy, & Intestinal Anastomosis',
    initialFindingsImg: '',
    initialFindingsDesc: 'Abdominal radiography (X-ray) results showing 3 large, irregular-shaped radio-opaque foreign stones lodged inside the gastrointestinal tract, creating a complete mechanical obstruction.',
    surgicalFindingsImg: '',
    surgicalFindingsDesc: '3 crack stones similar in size to a PHP 5.00 coin were successfully extracted from the stomach and small intestines via gastrotomy, enterotomy, and intestinal anastomosis.',
    content: `Gray was rushed to Pawmera Animal Clinic after suffering from vomiting, lethargy, and loss of appetite. X-rays confirmed multiple stones causing an intestinal obstruction.

Due to the severity of his condition, Gray underwent three emergency procedures in one surgery: Gastrotomy, Enterotomy, and Intestinal Anastomosis. Thankfully, the stones were successfully removed, and Gray is now recovering well.`,
    reminder: `⚠️ Foreign object ingestion is a life-threatening emergency. If your pet shows signs of vomiting, loss of appetite, lethargy, or difficulty passing stool, seek veterinary care immediately. Early treatment can save their life.

Pawmera Animal Clinic provides quality, compassionate, and affordable emergency and surgical care—because Every Paw Comes First.`,
    footerNote: 'We wish Gray a smooth recovery and a long, happy life free of swallowing stones! 🐕❤️'
  },
  {
    id: 'lucy',
    name: 'Lucy',
    title: "Lucy's Successful Rectal Prolapse and Spay Surgery",
    subtitle: 'A Domestic Short Hair cat recovering well after Colopexy and Spay. ❤️🐱',
    petType: 'Cat',
    image: '/images/client_pet_luna.png',
    condition: 'Rectal Prolapse & Follicular Ovarian Cyst',
    procedures: 'Colopexy, Rectal Purse-String Suture, & Ovariohysterectomy',
    initialFindingsImg: '',
    initialFindingsDesc: 'Visual inspection showing a congested, swollen, and protruding rectal tissue mass extending 4cm from the anal sphincter, caused by prolonged strain from severe diarrhea.',
    surgicalFindingsImg: '',
    surgicalFindingsDesc: 'Completed rectal reduction, colopexy to secure the colon wall inside the abdomen, purse-string anal suture, and spaying where a follicular ovarian cyst was also successfully excised.',
    content: `Lucy, an adult Domestic Short Hair cat, was brought to Pawmera Animal Clinic with a rectal prolapse caused by severe, prolonged diarrhea—a painful condition that required immediate surgical intervention.

Our veterinary team successfully performed:
🔹 Colopexy – to help prevent recurrence of the prolapse
🔹 Rectal Purse-String Suture – to protect the repaired tissue during healing
🔹 Spay (Ovariohysterectomy) – during which a follicular ovarian cyst was also discovered and successfully removed

After receiving pain management, supportive care, and close monitoring, Lucy recovered well and is now home to continue her medications and recovery with her loving family. 🏡💙`,
    reminder: `💡 Pet Health Reminder: Persistent diarrhea should never be ignored. Early veterinary care can prevent serious complications such as rectal prolapse and improve your pet's chances of a full recovery.

Thank you to Lucy's family for placing their trust in Pawmera Animal Clinic. We wish Lucy a smooth recovery and many more years of good health and happy moments ahead! ❤️🐾`,
    footerNote: 'Lucy is now back home, playing happily and recovering wonderfully with her family! 🐱✨'
  }
];

const PatientSpotlight = ({ onSelectPet }) => {
  const [spotlights, setSpotlights] = useState([]);

  const loadSpotlights = useCallback(() => {
    const stored = localStorage.getItem('patient_spotlights');
    if (stored) {
      try {
        setSpotlights(JSON.parse(stored));
      } catch (e) {
        setSpotlights(defaultPatientSpotlights);
      }
    } else {
      localStorage.setItem('patient_spotlights', JSON.stringify(defaultPatientSpotlights));
      setSpotlights(defaultPatientSpotlights);
    }
  }, []);

  useEffect(() => {
    loadSpotlights();
    window.addEventListener('storage', loadSpotlights);
    window.addEventListener('spotlightsUpdated', loadSpotlights);
    return () => {
      window.removeEventListener('storage', loadSpotlights);
      window.removeEventListener('spotlightsUpdated', loadSpotlights);
    };
  }, [loadSpotlights]);

  return (
    <section className="py-24 bg-[#FCFBFA] border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-6">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <div className="inline-block bg-[#FDF2EC] text-[#E06F47] text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full">
            Resilient Companions
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-[#063B3F] tracking-tight leading-tight uppercase">
            Patient Spotlight
          </h2>
          <div className="w-12 h-1 bg-[#E06F47] mx-auto rounded-full mt-4 mb-3"></div>
          <p className="text-xs text-slate-500 font-semibold leading-relaxed">
            Celebrating the bravery of our animal patients and the love of their owners. Read their inspiring recovery journeys and advanced surgical cases at Pawmera Animal Clinic.
          </p>
        </div>

        {/* Spotlight Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {spotlights.map((pet, index) => (
            <Card
              key={pet.id}
              hoverable
              className="bg-white rounded-[2rem] overflow-hidden border border-slate-100/60 shadow-sm flex flex-col justify-between animate-fade-in-stagger"
              style={{ animationDelay: `${index * 150}ms` }}
            >
              <div className="space-y-4">
                {/* Image panel */}
                <div className="w-full h-56 bg-slate-100 overflow-hidden relative">
                  <img
                    src={pet.image}
                    alt={pet.name}
                    className="w-full h-full object-cover transform hover:scale-105 duration-300"
                  />
                  <div className="absolute top-4 left-4 bg-[#063B3F] text-white text-[9px] font-black uppercase tracking-wider px-3 py-1 rounded-lg flex items-center gap-1 shadow-sm">
                    {pet.petType === 'Cat' ? <Sparkles className="w-3 h-3 text-[#E06F47]" /> : <Heart className="w-3 h-3 text-[#E06F47]" />}
                    {pet.petType}
                  </div>
                </div>

                {/* Info and content details */}
                <div className="p-6 space-y-3.5 text-left">
                  <h3 className="text-base font-black text-[#063B3F] leading-snug tracking-tight">
                    {pet.title}
                  </h3>
                  <p className="text-xs text-[#E06F47] font-bold leading-relaxed">
                    {pet.subtitle}
                  </p>
                  <p className="text-[11px] text-slate-500 font-semibold leading-relaxed line-clamp-3">
                    {pet.content}
                  </p>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="p-6 pt-0 text-left">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onSelectPet && onSelectPet(pet)}
                  className="rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-wider w-full text-center block bg-slate-50 border border-slate-100 hover:bg-slate-100/80 cursor-pointer"
                >
                  Read Full Case Story &rarr;
                </Button>
              </div>
            </Card>
          ))}
        </div>

      </div>

    </section>
  );
};

export default PatientSpotlight;
