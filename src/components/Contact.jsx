import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Mail, Clock, Headset, ShieldCheck, Home, ChevronRight } from 'lucide-react';

// 1. TARJIMALAR LUG'ATI
const translations = {
  uz: {
    home: "Bosh sahifa",
    contact: "Aloqa",
    title: "Bog'lanish",
    subtitle: "Savollaringiz bormi? Biz bilan bog'laning.",
    callCenter: "Call-markaz",
    callDesc: "Umumiy murojaatlar uchun",
    hotline: "Ishonch telefoni",
    hotlineDesc: "Korrupsiya va qoidabuzarliklar bo'yicha",
    addressTitle: "Manzil",
    address: "Toshkent viloyati, Olmaliq shahri, Amir Temur ko'chasi, 53-uy",
    emailTitle: "Elektron pochta",
    hoursTitle: "Ish vaqti",
    days: "Dushanba - Juma",
    time: "08:00 - 17:00"
  },
  ru: {
    home: "Главная",
    contact: "Контакты",
    title: "Связаться с нами",
    subtitle: "Есть вопросы? Свяжитесь с нами.",
    callCenter: "Колл-центр",
    callDesc: "Для общих обращений",
    hotline: "Телефон доверия",
    hotlineDesc: "По вопросам коррупции и нарушений",
    addressTitle: "Адрес",
    address: "Ташкентская область, город Алмалык, улица Амира Темура, дом 53",
    emailTitle: "Электронная почта",
    hoursTitle: "Режим работы",
    days: "Понедельник - Пятница",
    time: "08:00 - 17:00"
  },
  en: {
    home: "Home",
    contact: "Contact",
    title: "Contact Us",
    subtitle: "Do you have any questions? Contact us.",
    callCenter: "Call Center",
    callDesc: "For general inquiries",
    hotline: "Hotline",
    hotlineDesc: "Regarding corruption and violations",
    addressTitle: "Address",
    address: "Tashkent region, Almalyk city, Amir Temur street, 53",
    emailTitle: "Email",
    hoursTitle: "Working hours",
    days: "Monday - Friday",
    time: "08:00 - 17:00"
  }
};

const Contact = () => {
  // 2. TILNI ANIQLASH
  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang];

  return (
    // Tungi rejim foni: dark:bg-slate-900 qo'shildi
    <div className="bg-gray-50 dark:bg-slate-900 min-h-screen pt-32 pb-20 font-sans transition-colors duration-300">
      <div className="container mx-auto px-4 max-w-5xl">
        
        {/* BREADCRUMB */}
        <nav className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 mb-8">
            <Link to="/" className="flex items-center gap-1.5 hover:text-[#c5a059] transition-colors">
                <Home size={16} /> {t.home}
            </Link>
            <ChevronRight size={16} className="text-gray-400" />
            <span className="text-[#1e3a5f] dark:text-white font-bold">{t.contact}</span>
        </nav>

        {/* SARLAVHA */}
        <div className="text-center mb-12">
            <h1 className="text-3xl md:text-4xl font-extrabold text-[#1e3a5f] dark:text-white mb-3 transition-colors duration-300">
                {t.title}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 font-medium transition-colors duration-300">
                {t.subtitle}
            </p>
        </div>

        {/* --- ASOSIY KONTAKTLAR --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
            
            {/* CALL MARKAZ */}
            <div className="bg-[#1e3a5f] dark:bg-slate-800 p-8 rounded-2xl shadow-xl border border-[#ffffff10] dark:border-slate-700 hover:shadow-2xl transition duration-300 flex items-center gap-6 group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#c5a059] opacity-5 rounded-full -mr-10 -mt-10 transition-transform duration-700 group-hover:scale-150"></div>
                
                <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center text-[#c5a059] group-hover:bg-[#c5a059] group-hover:text-white transition duration-300 shrink-0 border border-white/10 z-10 shadow-lg">
                    <Headset size={36} />
                </div>
                <div className="z-10">
                    <h3 className="text-[#c5a059] font-bold text-xs uppercase tracking-widest mb-1 opacity-80">{t.callCenter}</h3>
                    <a href="tel:+998781419099" className="text-2xl md:text-3xl font-bold text-white hover:text-[#c5a059] transition block">
                        +998 78 141 90 99
                    </a>
                    <p className="text-sm text-gray-300 mt-2 font-light">{t.callDesc}</p>
                </div>
            </div>

            {/* ISHONCH TELEFONI */}
            <div className="bg-[#1e3a5f] dark:bg-slate-800 p-8 rounded-2xl shadow-xl border border-[#ffffff10] dark:border-slate-700 hover:shadow-2xl transition duration-300 flex items-center gap-6 group relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#c5a059] opacity-5 rounded-full -mr-10 -mt-10 transition-transform duration-700 group-hover:scale-150"></div>

                <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center text-[#c5a059] group-hover:bg-[#c5a059] group-hover:text-white transition duration-300 shrink-0 border border-white/10 z-10 shadow-lg">
                    <ShieldCheck size={36} />
                </div>
                <div className="z-10">
                    <h3 className="text-[#c5a059] font-bold text-xs uppercase tracking-widest mb-1 opacity-80">{t.hotline}</h3>
                    <a href="tel:+998716192333" className="text-2xl md:text-3xl font-bold text-white hover:text-[#c5a059] transition block">
                        +998 71 619 23 33
                    </a>
                    <p className="text-sm text-gray-300 mt-2 font-light">{t.hotlineDesc}</p>
                </div>
            </div>
        </div>

        {/* --- QO'SHIMCHA MA'LUMOTLAR --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Manzil */}
            <div className="bg-[#1e3a5f] dark:bg-slate-800 p-8 rounded-2xl shadow-lg border border-[#ffffff10] dark:border-slate-700 text-center hover:-translate-y-2 transition duration-300 group">
                <div className="w-16 h-16 mx-auto bg-white/10 rounded-full flex items-center justify-center text-[#c5a059] mb-6 group-hover:bg-[#c5a059] group-hover:text-white transition border border-white/10 shadow-md">
                    <MapPin size={28} />
                </div>
                <h4 className="font-bold text-white mb-3 text-lg tracking-wide">{t.addressTitle}</h4>
                <p className="text-gray-300 text-sm leading-relaxed font-light">
                    {t.address}
                </p>
            </div>

            {/* Email */}
            <div className="bg-[#1e3a5f] dark:bg-slate-800 p-8 rounded-2xl shadow-lg border border-[#ffffff10] dark:border-slate-700 text-center hover:-translate-y-2 transition duration-300 group">
                <div className="w-16 h-16 mx-auto bg-white/10 rounded-full flex items-center justify-center text-[#c5a059] mb-6 group-hover:bg-[#c5a059] group-hover:text-white transition border border-white/10 shadow-md">
                    <Mail size={28} />
                </div>
                <h4 className="font-bold text-white mb-3 text-lg tracking-wide">{t.emailTitle}</h4>
                <a href="mailto:info@agmk.uz" className="text-gray-300 text-sm hover:text-[#c5a059] transition font-light block">
                    info@agmk.uz
                </a>
                <a href="mailto:devonxona@agmk.uz" className="text-gray-300 text-sm hover:text-[#c5a059] transition font-light mt-1 block">
                    devonxona@agmk.uz
                </a>
            </div>

            {/* Ish vaqti */}
            <div className="bg-[#1e3a5f] dark:bg-slate-800 p-8 rounded-2xl shadow-lg border border-[#ffffff10] dark:border-slate-700 text-center hover:-translate-y-2 transition duration-300 group">
                <div className="w-16 h-16 mx-auto bg-white/10 rounded-full flex items-center justify-center text-[#c5a059] mb-6 group-hover:bg-[#c5a059] group-hover:text-white transition border border-white/10 shadow-md">
                    <Clock size={28} />
                </div>
                <h4 className="font-bold text-white mb-3 text-lg tracking-wide">{t.hoursTitle}</h4>
                <p className="text-gray-300 text-sm leading-relaxed font-light">
                    {t.days}<br/>
                    <span className="font-bold text-white">{t.time}</span>
                </p>
            </div>

        </div>

      </div>
    </div>
  );
};

export default Contact;