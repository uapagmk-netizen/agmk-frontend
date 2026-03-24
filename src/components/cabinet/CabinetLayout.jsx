import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { 
  User, DollarSign, Utensils, Menu, X, ChevronRight, ShieldCheck, Package 
} from 'lucide-react';
import API from '../../api';
import Navbar from '../Navbar';

// --- TARJIMALAR LUG'ATI ---
const translations = {
  uz: {
    personalInfo: "Shaxsiy ma'lumot",
    salary: "Oylik maosh",
    tickets: "Talonlar",
    assets: "Biriktirilgan jihozlar",
    safety: "Xavfsizlik texnikasi"
  },
  ru: {
    personalInfo: "Личные данные",
    salary: "Заработная плата",
    tickets: "Талоны на питание",
    assets: "Закрепленное имущество",
    safety: "Техника безопасности"
  },
  en: {
    personalInfo: "Personal Info",
    salary: "Salary",
    tickets: "Food Tickets",
    assets: "Assigned Assets",
    safety: "Safety Engineering"
  }
};

const CabinetLayout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);

  const isProjectsPage = location.pathname.includes('/projects');

  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang];
  const apiLang = currentLang === 'uz' ? 'oz' : currentLang;

  useEffect(() => {
    const fetchUser = async () => {
        try {
            const res = await API.get('/profile/info', { headers: { 'lang': apiLang }});
            setUser(res.data);
        } catch (error) {
            console.error("User info error", error);
        }
    };
    fetchUser();
  }, [apiLang]);

  // AI Chat olib tashlandi
  const menuItems = [
    { name: t.personalInfo, path: "/cabinet", icon: User },
    { name: t.salary, path: "/cabinet/salary", icon: DollarSign },
    { name: t.tickets, path: "/cabinet/tickets", icon: Utensils },
    { name: t.assets, path: "/cabinet/assets", icon: Package },
    { name: t.safety, path: "/cabinet/safety-exams", icon: ShieldCheck }
  ];

  return (
    <div className="h-screen bg-[#f4f7fa] dark:bg-[#0b1120] font-sans flex flex-col overflow-hidden transition-colors duration-300">
      <Navbar />
      <div className="flex flex-1 pt-20 relative h-[calc(100vh-80px)]">
          {!isProjectsPage && (
              <aside className={`
                  fixed inset-y-0 left-0 transform ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"} 
                  lg:static lg:translate-x-0 transition-all duration-300 ease-in-out
                  w-72 bg-[#1e3a5f] dark:bg-slate-900 text-white flex flex-col z-[120] shadow-2xl
                  h-full shrink-0 border-r border-transparent dark:border-slate-800
              `}>
                <div className="p-6 border-b border-white/10 dark:border-slate-800">
                    {user && (
                        <div className="flex items-center gap-3">
                             <img src={user.photo_base64} alt="Avatar" className="w-12 h-12 rounded-full border-2 border-[#c5a059] object-cover"/>
                             <div>
                                 <h3 className="font-bold text-sm leading-tight">{user.fio}</h3>
                                 <p className="text-[10px] text-gray-400 mt-1">{user.prof}</p>
                             </div>
                        </div>
                    )}
                </div>

                <nav className="flex-1 py-6 px-3 space-y-2 overflow-y-auto custom-scrollbar">
                    {menuItems.map((item, index) => {
                        const isActive = item.path === "/cabinet" 
                            ? location.pathname === "/cabinet" 
                            : location.pathname.startsWith(item.path);

                        return (
                            <Link 
                                key={index}
                                to={item.path}
                                onClick={() => setMobileMenuOpen(false)}
                                className={`flex items-center gap-4 px-4 py-4 rounded-lg transition-all text-sm font-bold uppercase ${
                                    isActive 
                                    ? 'bg-[#c5a059] text-white shadow-lg' 
                                    : 'text-gray-300 hover:bg-white/10 dark:hover:bg-slate-800 hover:text-white'
                                }`}
                            >
                                <item.icon size={20} className={isActive ? 'text-white' : 'text-[#c5a059]'} />
                                <span>{item.name}</span>
                                {isActive && <ChevronRight size={16} className="ml-auto" />}
                            </Link>
                        )
                    })}
                </nav>
                
                <div className="p-4 border-t border-white/10 dark:border-slate-800">
                     <p className="text-[10px] text-center text-gray-500">© 2026 AGMK</p>
                </div>
              </aside>
          )}

          <main className={`flex-1 w-full bg-[#f4f7fa] dark:bg-[#0b1120] relative overflow-hidden flex flex-col transition-colors duration-300`}>
             {!isProjectsPage && (
                <div className="lg:hidden bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-4 py-3 flex items-center shrink-0 transition-colors duration-300">
                    <button 
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="bg-[#1e3a5f] dark:bg-[#c5a059] text-white p-2 rounded-md shadow-sm"
                    >
                        {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
             )}

             <div className="flex-1 overflow-hidden h-full w-full">
                <Outlet />
             </div>
          </main>

          {!isProjectsPage && mobileMenuOpen && (
              <div 
                className="fixed inset-0 bg-black/50 z-[110] lg:hidden" 
                onClick={() => setMobileMenuOpen(false)}
              ></div>
          )}
      </div>
    </div>
  );
};

export default CabinetLayout;