import React from 'react';
import { Package, Wrench, Monitor, Shirt, Archive } from 'lucide-react';

// --- TARJIMALAR LUG'ATI ---
const translations = {
  uz: {
    pageTitle: "Biriktirilgan Jihozlar",
    underConstruction: "Bu sahifa ishlab chiqish jarayonida",
    desc: "Kelajakda bu yerda korxona tomonidan sizning nomingizga biriktirilgan barcha tovar-moddiy qimmatliklar ro'yxati aniq ko'rsatiladi.",
    itemsList: "Bularga quyidagilar kirishi mumkin:",
    item1: "Kompyuter va orgtexnikalar (Monitor, Printer...)",
    item2: "Mebel va ofis jihozlari (Shkaf, Stol, Stul...)",
    item3: "Maxsus kiyim-boshlar (Spetsodejda, poyabzal...)"
  },
  ru: {
    pageTitle: "Закрепленное имущество",
    underConstruction: "Эта страница находится в разработке",
    desc: "В будущем здесь будет отображаться список всех товарно-материальных ценностей, закрепленных за вами предприятием.",
    itemsList: "Сюда могут входить:",
    item1: "Компьютерная и оргтехника (Монитор, Принтер...)",
    item2: "Мебель и офисное оборудование (Шкаф, Стол, Стул...)",
    item3: "Специальная одежда и обувь (Спецодежда...)"
  },
  en: {
    pageTitle: "Assigned Assets",
    underConstruction: "This page is under development",
    desc: "In the future, this page will display a list of all inventory items and assets assigned to your name by the enterprise.",
    itemsList: "This may include:",
    item1: "Computers and office equipment (Monitor, Printer...)",
    item2: "Furniture and office supplies (Cabinet, Desk, Chair...)",
    item3: "Specialized clothing and shoes (Workwear...)"
  }
};

const MyAssets = () => {
  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang];

  return (
    <div className="h-full w-full bg-[#f4f7fa] dark:bg-[#0b1120] overflow-y-auto p-4 lg:p-10 relative transition-colors duration-300">
        
        {/* Dekorativ fon elementlari */}
        <div className="absolute top-10 left-10 w-64 h-64 bg-[#1e3a5f]/5 dark:bg-[#c5a059]/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-[#c5a059]/10 dark:bg-[#1e3a5f]/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-3xl mx-auto relative z-10 pt-4 lg:pt-10 pb-20">

            {/* Asosiy Karta */}
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-gray-100 dark:border-slate-700 p-8 lg:p-12 text-center transition-colors duration-300 relative overflow-hidden">
                
                {/* Animatsiyali Ikonka qismi */}
                <div className="relative w-32 h-32 mx-auto mb-8">
                    <div className="absolute inset-0 bg-[#c5a059]/10 dark:bg-slate-700 rounded-full animate-ping"></div>
                    <div className="absolute inset-4 bg-[#c5a059]/20 dark:bg-slate-600 rounded-full animate-pulse"></div>
                    <div className="relative w-full h-full bg-gradient-to-br from-[#1e3a5f] to-[#12243d] rounded-[2.5rem] flex items-center justify-center shadow-xl border-4 border-white dark:border-slate-800 z-10 transition-colors duration-300">
                        <Package size={50} className="text-[#c5a059]" />
                    </div>
                    {/* Kalitcha ikonka (ishlab chiqilyapti ma'nosida) */}
                    <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-white dark:bg-slate-700 rounded-full flex items-center justify-center shadow-md border border-gray-100 dark:border-slate-600 z-20 transition-colors duration-300">
                        <Wrench size={24} className="text-gray-500 dark:text-gray-300 animate-bounce" />
                    </div>
                </div>

                <h1 className="text-2xl md:text-3xl font-extrabold text-[#1e3a5f] dark:text-white mb-4 transition-colors duration-300">
                    {t.underConstruction}
                </h1>
                
                <p className="text-gray-600 dark:text-gray-300 text-[15px] md:text-base leading-relaxed mb-10 max-w-2xl mx-auto transition-colors duration-300">
                    {t.desc}
                </p>

                {/* Misollar ro'yxati (Grid) */}
                <div className="bg-gray-50 dark:bg-slate-900 rounded-2xl p-6 text-left border border-gray-100 dark:border-slate-700 transition-colors duration-300">
                    <h3 className="font-bold text-[#1e3a5f] dark:text-[#c5a059] mb-4 uppercase text-xs tracking-wider border-b border-gray-200 dark:border-slate-800 pb-3 transition-colors duration-300">
                        {t.itemsList}
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex flex-col items-center text-center p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 transition-colors duration-300">
                            <Monitor className="text-[#c5a059] mb-3" size={28} />
                            <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 transition-colors duration-300">{t.item1}</p>
                        </div>
                        
                        <div className="flex flex-col items-center text-center p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 transition-colors duration-300">
                            <Archive className="text-[#c5a059] mb-3" size={28} />
                            <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 transition-colors duration-300">{t.item2}</p>
                        </div>

                        <div className="flex flex-col items-center text-center p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 transition-colors duration-300">
                            <Shirt className="text-[#c5a059] mb-3" size={28} />
                            <p className="text-xs font-semibold text-gray-600 dark:text-gray-300 transition-colors duration-300">{t.item3}</p>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    </div>
  );
};

export default MyAssets;