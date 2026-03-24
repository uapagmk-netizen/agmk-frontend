import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, MapPin, Mail, Facebook, Instagram, Youtube, Send, ShieldCheck, Headset, Code, Globe } from 'lucide-react';

// 1. TARJIMALAR LUG'ATI
const translations = {
  uz: {
    callCenter: "Call-markaz",
    hotline: "Ishonch telefoni",
    title1: "\"OKMK\" AJ",
    subtitle: "Ishonchli kelajak sari",
    desc: "\"Olmaliq kon-metallurgiya kombinati\" aksiyadorlik jamiyati — O‘zbekistonning rangli metallurgiya sanoatidagi flagman korxonasi. Sifat, barqarorlik va innovatsiyalar bizning ustuvor vazifamizdir.",
    usefulLinks: "Foydali Havolalar",
    home: "Bosh Sahifa",
    news: "Yangiliklar",
    projects: "Loyihalar",
    vacancies: "Bo'sh ish o'rinlari",
    cabinet: "Shaxsiy kabinet",
    contactUs: "Bog'lanish",
    address: "Toshkent viloyati, Olmaliq shahri, Amir Temur ko'chasi, 53-uy",
    office: "Devonxona:",
    copyright: "© 2026 \"OKMK\" AJ. Barcha huquqlar himoyalangan.",
    dev: "Sayt ishlab chiquvchi:"
  },
  ru: {
    callCenter: "Колл-центр",
    hotline: "Телефон доверия",
    title1: "АО \"АГМК\"",
    subtitle: "К надежному будущему",
    desc: "Акционерное общество «Алмалыкский горно-металлургический комбинат» — флагман цветной металлургии Узбекистана. Качество, стабильность и инновации — наши приоритеты.",
    usefulLinks: "Полезные ссылки",
    home: "Главная",
    news: "Новости",
    projects: "Проекты",
    vacancies: "Вакансии",
    cabinet: "Личный кабинет",
    contactUs: "Связаться с нами",
    address: "Ташкентская область, г. Алмалык, ул. Амира Темура, 53",
    office: "Канцелярия:",
    copyright: "© 2026 АО \"АГМК\". Все права защищены.",
    dev: "Разработчик сайта:"
  },
  en: {
    callCenter: "Call Center",
    hotline: "Hotline",
    title1: "JSC \"AMMC\"",
    subtitle: "Towards a reliable future",
    desc: "Joint Stock Company \"Almalyk Mining and Metallurgical Complex\" is the flagship of the non-ferrous metallurgy of Uzbekistan. Quality, stability and innovations are our priorities.",
    usefulLinks: "Useful Links",
    home: "Home",
    news: "News",
    projects: "Projects",
    vacancies: "Vacancies",
    cabinet: "Personal Cabinet",
    contactUs: "Contact Us",
    address: "Tashkent region, Almalyk city, Amir Temur street, 53",
    office: "Chancellery:",
    copyright: "© 2026 JSC \"AMMC\". All rights reserved.",
    dev: "Website developer:"
  }
};

const Footer = () => {
  // 2. TILNI ANIQLASH
  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang];

  return (
    <footer className="bg-[#1e3a5f] dark:bg-slate-900 text-white pt-12 font-sans border-t-4 border-[#c5a059] dark:border-[#c5a059] transition-colors duration-300">
      
      {/* --- 1. YUQORI QISM: ISHONCH TELEFONLARI --- */}
      <div className="container mx-auto px-4 mb-14">
        <div className="bg-[#152a45] dark:bg-slate-950 rounded-xl p-8 flex flex-col md:flex-row justify-around items-center gap-8 shadow-2xl relative overflow-hidden group transition-colors duration-300">
            
            {/* Orqa fon bezagi */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#c5a059] opacity-5 rounded-full -mr-10 -mt-10 transition-transform duration-700 group-hover:scale-150"></div>

            {/* Call Markaz */}
            <div className="flex items-center gap-5 z-10">
                <div className="w-16 h-16 rounded-full bg-[#1e3a5f] dark:bg-slate-900 flex items-center justify-center text-[#c5a059] border-2 border-[#c5a059] shadow-lg transition-colors">
                    <Headset size={32} />
                </div>
                <div>
                    <p className="text-gray-400 text-[10px] uppercase tracking-[0.2em] font-bold mb-1">{t.callCenter}</p>
                    <a href="tel:+998781419099" className="text-2xl md:text-3xl font-bold text-white hover:text-[#c5a059] transition font-mono">
                        +998 78 141 90 99
                    </a>
                </div>
            </div>

            {/* Ajratuvchi chiziq */}
            <div className="hidden md:block w-px h-16 bg-gradient-to-b from-transparent via-gray-600 to-transparent"></div>

            {/* Ishonch telefoni */}
            <div className="flex items-center gap-5 z-10">
                <div className="w-16 h-16 rounded-full bg-[#1e3a5f] dark:bg-slate-900 flex items-center justify-center text-[#c5a059] border-2 border-[#c5a059] shadow-lg transition-colors">
                    <ShieldCheck size={32} />
                </div>
                <div>
                    <p className="text-gray-400 text-[10px] uppercase tracking-[0.2em] font-bold mb-1">{t.hotline}</p>
                    <a href="tel:+998716192333" className="text-2xl md:text-3xl font-bold text-white hover:text-[#c5a059] transition font-mono">
                        +998 71 619 23 33
                    </a>
                </div>
            </div>

        </div>
      </div>

      {/* --- 2. O'RTA QISM: ASOSIY MA'LUMOTLAR (3 USTUN) --- */}
      <div className="container mx-auto px-4 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            
            {/* USTUN 1: LOGO VA HAQIDA */}
            <div className="space-y-6">
                <Link to="/" className="flex items-center gap-4">
                    <img 
                        src="/logo.png" 
                        alt="OKMK" 
                        className="h-14 w-auto bg-white rounded-lg p-1.5 shadow-md"
                        onError={(e) => {e.target.style.display='none'}}
                    />
                    <div>
                        <span className="block text-white font-bold text-xl tracking-wide leading-none mb-1">
                            {t.title1}
                        </span>
                        <span className="block text-[10px] text-[#c5a059] uppercase tracking-widest font-semibold">
                            {t.subtitle}
                        </span>
                    </div>
                </Link>
                <p className="text-gray-400 text-sm leading-relaxed text-justify">
                    {t.desc}
                </p>
                
                {/* Ijtimoiy tarmoqlar */}
                <div className="flex gap-3 pt-2">
                    {[
                        { icon: Send, link: "https://t.me/ao_agmk" },
                        { icon: Facebook, link: "https://www.facebook.com/agmkofficial" },
                        { icon: Instagram, link: "https://www.instagram.com/agmkofficial" },
                        { icon: Youtube, link: "https://www.youtube.com/channel/UCyMstYh3K9t1uR47uB7HnPQ" } // O'zingizning YouTube linkingizni qo'yishingiz mumkin, hozircha hashtag o'rnida qoldirmaslik uchun shu format. Agar link yo'q bo'lsa "#" qoldiring.
                    ].map((item, index) => (
                        <a key={index} href={item.link} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded bg-[#ffffff08] border border-[#ffffff10] dark:border-slate-700 flex items-center justify-center hover:bg-[#c5a059] dark:hover:bg-[#c5a059] hover:text-white hover:border-[#c5a059] transition duration-300">
                            <item.icon size={18} />
                        </a>
                    ))}
                </div>
            </div>

            {/* USTUN 2: HAVOLALAR */}
            <div className="md:pl-10">
                <h3 className="text-lg font-bold mb-8 relative inline-block text-white">
                    {t.usefulLinks}
                    <span className="absolute -bottom-2 left-0 w-10 h-1 bg-[#c5a059] rounded-full"></span>
                </h3>
                <ul className="space-y-4 text-sm text-gray-400">
                    {[
                        { name: t.home, link: "/" },
                        { name: t.news, link: "/news" },
                        { name: t.projects, link: "/cabinet/projects" },
                        { name: t.vacancies, link: "/vacancies" },
                        { name: t.cabinet, link: "/cabinet" }
                    ].map((item, index) => (
                        <li key={index}>
                            <Link to={item.link} className="hover:text-[#c5a059] transition flex items-center gap-3 group">
                                <span className="w-1.5 h-1.5 bg-[#c5a059] rounded-full group-hover:w-3 transition-all"></span> 
                                {item.name}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>

            {/* USTUN 3: MANZIL VA REKVIZITLAR */}
            <div>
                <h3 className="text-lg font-bold mb-8 relative inline-block text-white">
                    {t.contactUs}
                    <span className="absolute -bottom-2 left-0 w-10 h-1 bg-[#c5a059] rounded-full"></span>
                </h3>
                <ul className="space-y-5 text-sm text-gray-400">
                    <li className="flex items-start gap-4 group">
                        <div className="w-10 h-10 rounded bg-[#ffffff05] flex items-center justify-center text-[#c5a059] shrink-0 group-hover:bg-[#c5a059] group-hover:text-white transition">
                            <MapPin size={20} />
                        </div>
                        <span dangerouslySetInnerHTML={{ __html: t.address.replace(', ', ',<br/> ') }} />
                    </li>
                    <li className="flex items-center gap-4 group">
                        <div className="w-10 h-10 rounded bg-[#ffffff05] flex items-center justify-center text-[#c5a059] shrink-0 group-hover:bg-[#c5a059] group-hover:text-white transition">
                             <Mail size={20} />
                        </div>
                        <a href="mailto:info@agmk.uz" className="hover:text-white transition">info@agmk.uz</a>
                    </li>
                    <li className="flex items-center gap-4 group">
                        <div className="w-10 h-10 rounded bg-[#ffffff05] flex items-center justify-center text-[#c5a059] shrink-0 group-hover:bg-[#c5a059] group-hover:text-white transition">
                             <Globe size={20} />
                        </div>
                        <a href="https://www.agmk.uz" target="_blank" rel="noopener noreferrer" className="hover:text-white transition">www.agmk.uz</a>
                    </li>
                    <li className="flex items-center gap-4 group">
                         <div className="w-10 h-10 rounded bg-[#ffffff05] flex items-center justify-center text-[#c5a059] shrink-0 group-hover:bg-[#c5a059] group-hover:text-white transition">
                            <Phone size={20} />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[10px] uppercase font-bold text-gray-500">{t.office}</span>
                            <a href="tel:+998781419099" className="hover:text-white transition">+998 78 141 90 99</a>
                        </div>
                    </li>
                </ul>
            </div>

        </div>
      </div>

      {/* --- 3. PASTKI QISM: COPYRIGHT & DEVELOPER --- */}
      <div className="bg-[#152a45] dark:bg-slate-950 py-6 border-t border-[#ffffff05] dark:border-slate-800 transition-colors duration-300">
          <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-xs">
              
              {/* Chap taraf: Copyright */}
              <p className="text-gray-500 text-center md:text-left">
                  {t.copyright}
              </p>

              {/* O'ng taraf: ISHLAB CHIQUVCHI */}
              <div className="flex items-center gap-3 bg-[#1e3a5f] dark:bg-slate-900 px-6 py-3 rounded-full border border-[#ffffff10] dark:border-slate-800 transition-colors">
                  <Code size={30} className="text-[#c5a059]" />
                  <span className="text-gray-400 text-base md:text-lg font-medium"> 
                      {t.dev}
                  </span>
                  <a href="#" className="font-extrabold text-white text-lg md:text-xl hover:text-[#c5a059] transition uppercase tracking-widest">
                      {t.title1}
                  </a>
              </div>
          </div>
      </div>
    </footer>
  );
};

export default Footer;