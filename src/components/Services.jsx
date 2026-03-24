import React from 'react';
import { Globe, Monitor, Briefcase } from 'lucide-react';
import { Link } from 'react-router-dom';

// 1. TARJIMALAR LUG'ATI
const translations = {
  uz: {
    siteTitle: '"OKMK" AJ RASMIY SAYTI',
    siteDesc: 'agmk.uz',
    portalTitle: 'AXBOROT RESURSLARI PORTALI',
    portalDesc: 'uap2.agmk.uz',
    vacancyTitle: "BO'SH ISH O'RINLARI",
    vacancyDesc: "Vakansiyalar ro'yxati"
  },
  ru: {
    siteTitle: 'ОФИЦИАЛЬНЫЙ САЙТ АО "АГМК"',
    siteDesc: 'agmk.uz',
    portalTitle: 'ПОРТАЛ ИНФОРМАЦИОННЫХ РЕСУРСОВ',
    portalDesc: 'uap2.agmk.uz',
    vacancyTitle: 'ВАКАНСИИ',
    vacancyDesc: 'Список вакансий'
  },
  en: {
    siteTitle: 'AMMC OFFICIAL WEBSITE',
    siteDesc: 'agmk.uz',
    portalTitle: 'INFORMATION RESOURCES PORTAL',
    portalDesc: 'uap2.agmk.uz',
    vacancyTitle: 'VACANCIES',
    vacancyDesc: 'List of vacancies'
  }
};

const Services = () => {
  // 2. JORIY TILNI OLISH
  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang];

  // 3. DINAMIK XIZMATLAR RO'YXATI
  const services = [
    {
      id: 1,
      title: t.siteTitle,
      description: t.siteDesc,
      icon: Globe,
      link: 'https://agmk.uz/',
      isExternal: true
    },
    {
      id: 2,
      title: t.portalTitle,
      description: t.portalDesc,
      icon: Monitor,
      link: 'https://uap2.agmk.uz/uz/',
      isExternal: true
    },
    {
      id: 3,
      title: t.vacancyTitle,
      description: t.vacancyDesc,
      icon: Briefcase,
      link: '/vacancies',
      isExternal: false
    }
  ];

  return (
    // dark:bg-slate-900 va dark: klasslari Tungi rejim uchun xizmat qiladi
    <div className="py-20 bg-white dark:bg-slate-900 transition-colors duration-300">
      <div className="container mx-auto px-4">
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {services.map((service) => {
            
            // Umumiy kartochka tarkibi
            const CardContent = (
              <>
                <div className="relative w-28 h-28 flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110">
                  <div className="absolute inset-0 bg-[#1e3a5f] dark:bg-slate-800 clip-hexagon shadow-xl group-hover:bg-[#c5a059] dark:group-hover:bg-[#c5a059] transition-colors duration-300"></div>
                  <service.icon 
                    size={40} 
                    className="text-white relative z-10" 
                    strokeWidth={1.5}
                  />
                </div>
                {/* dark:text-gray-200 -> Tungi rejimda matn rangi */}
                <h3 className="text-[#1e3a5f] dark:text-gray-200 font-bold text-sm md:text-base uppercase tracking-wider mb-2 group-hover:text-[#c5a059] dark:group-hover:text-[#c5a059] transition duration-300 text-center">
                  {service.title}
                </h3>
                {/* dark:text-gray-400 -> Tungi rejimda izoh rangi */}
                <p className="text-gray-500 dark:text-gray-400 text-xs md:text-sm font-medium text-center">
                  {service.description}
                </p>
              </>
            );

            // Tashqi havola (External link)
            if (service.isExternal) {
              return (
                <a 
                  key={service.id} 
                  href={service.link}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="group flex flex-col items-center cursor-pointer"
                >
                  {CardContent}
                </a>
              );
            }

            // Ichki havola (Internal link)
            return (
              <Link 
                key={service.id} 
                to={service.link}
                className="group flex flex-col items-center cursor-pointer"
              >
                {CardContent}
              </Link>
            );

          })}
        </div>

      </div>

      <style>{`
        .clip-hexagon {
          clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
        }
      `}</style>
    </div>
  );
};

export default Services;