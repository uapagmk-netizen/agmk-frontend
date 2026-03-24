import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, User, Globe, ChevronDown, Sun, Moon, Bell, BellRing, ShieldCheck, Users } from 'lucide-react';
import API from '../api'; 
import SettingPersonal from './SettingPersonal'; // QO'SHILDI

const translations = {
  uz: { 
      title1: "\"Olmaliq kon-metallurgiya kombinati\"", title2: "Aksiyadorlik jamiyati", home: "BOSH SAHIFA", news: "YANGILIKLAR", projects: "LOYIHALAR", contact: "ALOQA", cabinet: "SHAXSIY KABINET", login: "KIRISH", 
      adminPanel: "BOSHQARUV PANELI", adminDashboard: "Asosiy Panel", adminNotif: "Bildirishnomalar", employeesInfo: "Xodimlar haqida"
  },
  ru: { 
      title1: "\"Алмалыкский горно-металлургический комбинат\"", title2: "Акционерное общество", home: "ГЛАВНАЯ", news: "НОВОСТИ", projects: "ПРОЕКТЫ", contact: "КОНТАКТЫ", cabinet: "ЛИЧНЫЙ КАБИНЕТ", login: "ВОЙТИ", 
      adminPanel: "ПАНЕЛЬ УПРАВЛЕНИЯ", adminDashboard: "Главная панель", adminNotif: "Уведомления", employeesInfo: "Информация о сотрудниках"
  },
  en: { 
      title1: "\"Almalyk Mining and Metallurgical Complex\"", title2: "Joint Stock Company", home: "HOME", news: "NEWS", projects: "PROJECTS", contact: "CONTACT", cabinet: "DASHBOARD", login: "LOGIN", 
      adminPanel: "ADMIN PANEL", adminDashboard: "Dashboard", adminNotif: "Notifications", employeesInfo: "Employee Information"
  }
};

const decodeTokenSafe = (token) => {
    try {
        if (!token) return null;
        let payload = token.split('.')[1];
        if (!payload) return null;
        payload = payload.replace(/-/g, '+').replace(/_/g, '/');
        const padLength = (4 - (payload.length % 4)) % 4;
        payload = payload.padEnd(payload.length + padLength, '=');
        const decodedPayload = decodeURIComponent(
            window.atob(payload).split('').map(function(c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join('')
        );
        return JSON.parse(decodedPayload);
    } catch (error) {
        return null;
    }
};

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null); 
  const [userRole, setUserRole] = useState(null); 
  const [lang, setLang] = useState(localStorage.getItem('lang') || 'uz');
  
  const [unreadCount, setUnreadCount] = useState(0);
  const [isDesktopLangOpen, setIsDesktopLangOpen] = useState(false); 
  const [isAdminMenuOpen, setIsAdminMenuOpen] = useState(false);
  const [isMobileAdminOpen, setIsMobileAdminOpen] = useState(false);

  const adminMenuRef = useRef(null);
  const langMenuRef = useRef(null);

  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark');
  const location = useLocation();
  const t = translations[lang];
  const apiLang = lang === 'uz' ? 'oz' : lang;

  const allowedAdminRoles = [1, 2, 4, 5, 6, 7, 8]; 

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const toggleTheme = () => setIsDark(!isDark);

  const changeLanguage = (selectedLang) => {
      setLang(selectedLang);
      localStorage.setItem('lang', selectedLang);
      setIsDesktopLangOpen(false);
      window.location.reload(); 
  };

  const fetchNotificationCount = async () => {
      try {
          const res = await API.get('/notifications/my', { headers: { 'lang': apiLang } });
          if (res.data && Array.isArray(res.data)) {
              const unread = res.data.filter(item => item.is_read === false && item.is_mine === false).length;
              setUnreadCount(unread);
          }
      } catch (error) {}
  };

  useEffect(() => {
      const handleNotifRead = () => fetchNotificationCount();
      window.addEventListener('notificationRead', handleNotifRead);
      return () => window.removeEventListener('notificationRead', handleNotifRead);
  }, [apiLang]);

  useEffect(() => {
    const checkAuth = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            setIsLoggedIn(false); setUser(null); setUserRole(null); setUnreadCount(0); return;
        }

        const decodedToken = decodeTokenSafe(token);
        if (decodedToken && decodedToken.role_id !== undefined) {
            setUserRole(Number(decodedToken.role_id));
        }

        try {
            const res = await API.get('/profile/info', { headers: { 'lang': apiLang } });
            if (res.data) {
                setUser(res.data);
                setIsLoggedIn(true);
                fetchNotificationCount();
            }
        } catch (error) {
            localStorage.removeItem('token');
            setIsLoggedIn(false); setUser(null); setUserRole(null);
        }
    };
    checkAuth();
  }, [location.pathname, apiLang]); 

  const closeMenu = () => {
      setIsOpen(false);
      setIsAdminMenuOpen(false);
      setIsMobileAdminOpen(false); 
      setIsDesktopLangOpen(false);
  };

  const handleLogoutEvent = () => {
      setUnreadCount(0);
      closeMenu();
  };

  useEffect(() => {
      const handleClickOutside = (event) => {
          if (adminMenuRef.current && !adminMenuRef.current.contains(event.target)) setIsAdminMenuOpen(false);
          if (langMenuRef.current && !langMenuRef.current.contains(event.target)) setIsDesktopLangOpen(false);
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isActive = (path) => location.pathname === path;
  const isCabinetActive = location.pathname.startsWith('/cabinet') && !['/cabinet/projects', '/cabinet/notifications'].includes(location.pathname);
  const isAdminSectionActive = location.pathname.startsWith('/admin') || location.pathname === '/cabinet/notifications';

  return (
    <nav className="bg-white dark:bg-[#1e293b] shadow-md dark:shadow-none dark:border-b dark:border-slate-800 fixed w-full z-[100] top-0 left-0 font-sans h-16 sm:h-20 transition-colors duration-300">
      <div className="w-full max-w-[1920px] mx-auto px-4 lg:px-4 xl:px-10 h-full"> 
        <div className="flex justify-between items-center h-full gap-2 xl:gap-6">
            
            {/* LOGO */}
            <Link to="/" className="flex items-center gap-2 xl:gap-3 shrink-0 mr-auto lg:mr-0 min-w-0" onClick={closeMenu}>
                <img src="/logo.png" alt="OKMK Logo" className="h-8 sm:h-10 xl:h-12 object-contain shrink-0" />
                <div className="hidden sm:flex flex-col justify-center min-w-0 lg:max-w-[240px] xl:max-w-none">
                    <p className="text-[#c5a059] font-bold text-[8px] sm:text-[9px] xl:text-[11px] uppercase tracking-wide leading-tight line-clamp-2 lg:line-clamp-2 xl:line-clamp-none">{t.title1}</p>
                    <p className="text-[#c5a059] text-[7px] sm:text-[8px] xl:text-[10px] uppercase tracking-wider leading-tight mt-0.5 truncate">{t.title2}</p>
                </div>
            </Link>

            {/* ASOSIY MENYU */}
            <div className="hidden lg:flex flex-1 justify-center items-center gap-2 xl:gap-5 2xl:gap-8 text-[#1e3a5f] dark:text-gray-200 font-bold text-[9px] xl:text-[11px] 2xl:text-xs uppercase tracking-widest h-full px-1 min-w-0">
                <Link to="/" className={`h-full flex items-center transition-colors border-b-2 whitespace-nowrap ${isActive('/') ? 'text-[#c5a059] border-[#c5a059]' : 'border-transparent hover:text-[#c5a059] dark:hover:text-[#c5a059]'}`}>{t.home}</Link>
                <Link to="/news" className={`h-full flex items-center transition-colors border-b-2 whitespace-nowrap ${isActive('/news') ? 'text-[#c5a059] border-[#c5a059]' : 'border-transparent hover:text-[#c5a059] dark:hover:text-[#c5a059]'}`}>{t.news}</Link>
                <Link to="/cabinet/projects" className={`h-full flex items-center transition-colors border-b-2 whitespace-nowrap ${isActive('/cabinet/projects') ? 'text-[#c5a059] border-[#c5a059]' : 'border-transparent hover:text-[#c5a059] dark:hover:text-[#c5a059]'}`}>{t.projects}</Link>
                <Link to="/contact" className={`h-full flex items-center transition-colors border-b-2 whitespace-nowrap ${isActive('/contact') ? 'text-[#c5a059] border-[#c5a059]' : 'border-transparent hover:text-[#c5a059] dark:hover:text-[#c5a059]'}`}>{t.contact}</Link>
                
                {isLoggedIn && user && (
                    <Link to="/cabinet" className={`h-full flex items-center transition-colors border-b-2 whitespace-nowrap ${isCabinetActive ? 'text-[#c5a059] border-[#c5a059]' : 'border-transparent hover:text-[#c5a059] dark:hover:text-[#c5a059]'}`}>{t.cabinet}</Link>
                )}

                {/* ADMIN DROPDOWN */}
                {isLoggedIn && user && allowedAdminRoles.includes(Number(userRole)) && (
                    <div className="relative h-full flex items-center cursor-pointer" ref={adminMenuRef} onMouseEnter={() => setIsAdminMenuOpen(true)} onMouseLeave={() => setIsAdminMenuOpen(false)}>
                        <button onClick={() => setIsAdminMenuOpen(!isAdminMenuOpen)} className={`h-full flex items-center gap-1 transition-colors border-b-2 whitespace-nowrap outline-none ${isAdminSectionActive ? 'text-[#c5a059] border-[#c5a059]' : 'border-transparent hover:text-[#c5a059] dark:hover:text-[#c5a059]'}`}>
                            {t.adminPanel} <ChevronDown size={14} className={`transition-transform ${isAdminMenuOpen ? 'rotate-180' : ''}`} />
                        </button>
                        <div className={`absolute top-full left-0 mt-0 w-60 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-gray-100 dark:border-slate-700 overflow-hidden transition-all duration-200 z-[100] ${isAdminMenuOpen ? 'opacity-100 scale-100 visible' : 'opacity-0 scale-95 invisible'}`}>
                            <div className="p-2 flex flex-col gap-1">
                                <Link to="/admin" onClick={closeMenu} className="px-4 py-3 text-xs font-bold text-[#1e3a5f] dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 hover:text-[#c5a059] rounded-lg transition-colors flex items-center gap-2"><ShieldCheck size={16}/> {t.adminDashboard}</Link>
                                <Link to="/cabinet/notifications" onClick={closeMenu} className="flex items-center justify-between px-4 py-3 text-xs font-bold text-[#1e3a5f] dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 hover:text-[#c5a059] rounded-lg transition-colors">
                                    <div className="flex items-center gap-2"><Bell size={16}/> {t.adminNotif}</div>
                                    {unreadCount > 0 && <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse shadow-sm">{unreadCount > 99 ? '99+' : unreadCount}</span>}
                                </Link>
                                <Link to="/admin/employees" onClick={closeMenu} className="flex items-center gap-2 px-4 py-3 text-xs font-bold text-[#1e3a5f] dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 hover:text-[#c5a059] rounded-lg transition-colors"><Users size={16} /> {t.employeesInfo}</Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* O'NG TOMON (TEMA, TIL, PROFIL) */}
            <div className="hidden lg:flex items-center justify-end gap-1.5 xl:gap-3 shrink-0">
                <button onClick={toggleTheme} className="p-1.5 xl:p-2.5 rounded-xl bg-gray-50 dark:bg-slate-800 text-[#1e3a5f] dark:text-yellow-400 border border-gray-200 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-700 transition-all shadow-sm shrink-0">
                    {isDark ? <Sun size={16} /> : <Moon size={16} />}
                </button>

                <div className="relative shrink-0" ref={langMenuRef} onMouseEnter={() => setIsDesktopLangOpen(true)} onMouseLeave={() => setIsDesktopLangOpen(false)}>
                    <button onClick={() => setIsDesktopLangOpen(!isDesktopLangOpen)} className="flex items-center gap-1 xl:gap-2 text-[#1e3a5f] dark:text-gray-200 font-bold text-[10px] xl:text-[12px] uppercase bg-gray-50 dark:bg-slate-800 px-2 xl:px-3.5 py-1.5 xl:py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors shadow-sm whitespace-nowrap">
                        <Globe size={16} className="text-[#c5a059]" /> {lang} <ChevronDown size={14} className={`text-gray-400 transition-transform ${isDesktopLangOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {isDesktopLangOpen && <div className="absolute top-full left-0 w-full h-3 bg-transparent z-50"></div>}
                    <div className={`absolute top-full right-0 mt-2 w-36 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-gray-100 dark:border-slate-700 overflow-hidden transition-all duration-200 origin-top-right z-[100] ${isDesktopLangOpen ? 'opacity-100 scale-100 visible' : 'opacity-0 scale-95 invisible'}`}>
                        <button onClick={() => changeLanguage('uz')} className="w-full text-left px-4 py-3 text-sm font-bold text-[#1e3a5f] dark:text-gray-200 hover:text-[#c5a059] dark:hover:text-[#c5a059] hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">O'zbekcha</button>
                        <button onClick={() => changeLanguage('ru')} className="w-full text-left px-4 py-3 text-sm font-bold text-[#1e3a5f] dark:text-gray-200 hover:text-[#c5a059] dark:hover:text-[#c5a059] hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">Русский</button>
                        <button onClick={() => changeLanguage('en')} className="w-full text-left px-4 py-3 text-sm font-bold text-[#1e3a5f] dark:text-gray-200 hover:text-[#c5a059] dark:hover:text-[#c5a059] hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors">English</button>
                    </div>
                </div>

                {isLoggedIn && user && (
                    <Link to="/cabinet/notifications" onClick={closeMenu} className="relative shrink-0 p-1.5 xl:p-2.5 rounded-xl bg-gray-50 dark:bg-slate-800 text-[#1e3a5f] dark:text-gray-300 hover:text-[#c5a059] dark:hover:text-[#c5a059] border border-gray-200 dark:border-slate-700 transition-colors shadow-sm">
                        {unreadCount > 0 ? <BellRing size={16} className="animate-pulse text-[#c5a059]" /> : <Bell size={16} />}
                        {unreadCount > 0 && <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white border-2 border-white dark:border-slate-800">{unreadCount > 99 ? '99+' : unreadCount}</span>}
                    </Link>
                )}

                {/* FAQAT SettingPersonal CHAQIRILADI */}
                {isLoggedIn && user ? (
                    <SettingPersonal 
                        user={user} userRole={userRole} setUser={setUser} setUserRole={setUserRole} 
                        setIsLoggedIn={setIsLoggedIn} currentLang={lang} onLogout={handleLogoutEvent} isMobile={false} 
                    />
                ) : (
                    <Link to="/login" className="bg-[#1e3a5f] text-white p-1.5 px-2.5 xl:px-5 xl:py-2.5 rounded-xl font-bold text-[9px] xl:text-xs uppercase hover:bg-[#c5a059] transition-all ml-1 flex items-center gap-1.5 shadow-sm shrink-0 whitespace-nowrap">
                        <User size={16} /> <span className="hidden xl:inline">{t.login}</span>
                    </Link>
                )}
            </div>

            {/* MOBIL TUGMALAR */}
            <div className="lg:hidden flex items-center gap-3 shrink-0">
                {isLoggedIn && user && (
                    <Link to="/cabinet/notifications" onClick={closeMenu} className="relative p-2 rounded-lg bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 shadow-sm transition-colors text-[#1e3a5f] dark:text-gray-300 shrink-0">
                        {unreadCount > 0 ? <BellRing size={20} className="animate-pulse text-[#c5a059]" /> : <Bell size={20} />}
                        {unreadCount > 0 && <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white border-2 border-white dark:border-slate-800">{unreadCount > 99 ? '99+' : unreadCount}</span>}
                    </Link>
                )}
                <button onClick={() => setIsOpen(!isOpen)} className="text-[#1e3a5f] dark:text-gray-200 p-2 focus:outline-none bg-gray-50 dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 shadow-sm transition-colors shrink-0">
                    {isOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>
        </div>
      </div>

      {/* MOBIL MENYU QISMI */}
      {isOpen && (
         <div className="lg:hidden bg-white dark:bg-[#0f172a] fixed inset-x-0 top-16 sm:top-20 bottom-0 z-[110] overflow-y-auto animate-in slide-in-from-right duration-300 flex flex-col border-t border-gray-100 dark:border-slate-800">
            <div className="flex flex-col p-5 h-full">

                <nav className="flex flex-col gap-2 mb-8 flex-1">
                    <Link to="/" onClick={closeMenu} className={`px-4 py-3 rounded-xl transition-colors font-bold text-sm uppercase tracking-wide ${isActive('/') ? 'bg-[#1e3a5f]/5 dark:bg-[#c5a059]/10 text-[#c5a059]' : 'text-[#1e3a5f] dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-800'}`}>{t.home}</Link>
                    <Link to="/news" onClick={closeMenu} className={`px-4 py-3 rounded-xl transition-colors font-bold text-sm uppercase tracking-wide ${isActive('/news') ? 'bg-[#1e3a5f]/5 dark:bg-[#c5a059]/10 text-[#c5a059]' : 'text-[#1e3a5f] dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-800'}`}>{t.news}</Link>
                    <Link to="/cabinet/projects" onClick={closeMenu} className={`px-4 py-3 rounded-xl transition-colors font-bold text-sm uppercase tracking-wide ${isActive('/cabinet/projects') ? 'bg-[#1e3a5f]/5 dark:bg-[#c5a059]/10 text-[#c5a059]' : 'text-[#1e3a5f] dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-800'}`}>{t.projects}</Link>
                    <Link to="/contact" onClick={closeMenu} className={`px-4 py-3 rounded-xl transition-colors font-bold text-sm uppercase tracking-wide ${isActive('/contact') ? 'bg-[#1e3a5f]/5 dark:bg-[#c5a059]/10 text-[#c5a059]' : 'text-[#1e3a5f] dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-800'}`}>{t.contact}</Link>
                    
                    {isLoggedIn && user && (
                        <Link to="/cabinet" onClick={closeMenu} className={`px-4 py-3 rounded-xl transition-colors font-bold text-sm uppercase tracking-wide ${isCabinetActive ? 'bg-[#1e3a5f]/5 dark:bg-[#c5a059]/10 text-[#c5a059]' : 'text-[#1e3a5f] dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-800'}`}>{t.cabinet}</Link>
                    )}
                    
                    {isLoggedIn && user && allowedAdminRoles.includes(Number(userRole)) && (
                        <div className="flex flex-col">
                            <button onClick={() => setIsMobileAdminOpen(!isMobileAdminOpen)} className={`flex items-center justify-between px-4 py-3 rounded-xl transition-colors font-bold text-sm uppercase tracking-wide w-full text-left outline-none ${isAdminSectionActive ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' : 'text-[#1e3a5f] dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-800'}`}>
                                {t.adminPanel} <ChevronDown size={16} className={`transition-transform duration-300 ${isMobileAdminOpen ? 'rotate-180' : ''}`} />
                            </button>
                            <div className={`overflow-hidden transition-all duration-300 ${isMobileAdminOpen ? 'max-h-64 mt-1 opacity-100' : 'max-h-0 opacity-0'}`}>
                                <div className="flex flex-col gap-1 pl-4 pr-2 py-2 bg-gray-50/80 dark:bg-slate-800/40 rounded-xl border border-gray-100 dark:border-slate-700/50 ml-2">
                                    <Link to="/admin" onClick={closeMenu} className="px-4 py-2.5 rounded-lg text-xs font-bold text-[#1e3a5f] dark:text-gray-300 hover:bg-white dark:hover:bg-slate-700 hover:text-[#c5a059] transition-colors flex items-center gap-2"><ShieldCheck size={14}/> {t.adminDashboard}</Link>
                                    <Link to="/cabinet/notifications" onClick={closeMenu} className="flex items-center justify-between px-4 py-2.5 rounded-lg text-xs font-bold text-[#1e3a5f] dark:text-gray-300 hover:bg-white dark:hover:bg-slate-700 hover:text-[#c5a059] transition-colors">
                                        <div className="flex items-center gap-2"><Bell size={14}/> {t.adminNotif}</div>
                                        {unreadCount > 0 && <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse shadow-sm">{unreadCount > 99 ? '99+' : unreadCount}</span>}
                                    </Link>
                                    <Link to="/admin/employees" onClick={closeMenu} className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-bold text-[#1e3a5f] dark:text-gray-300 hover:bg-white dark:hover:bg-slate-700 hover:text-[#c5a059] transition-colors"><Users size={14} /> {t.employeesInfo}</Link>
                                </div>
                            </div>
                        </div>
                    )}
                </nav>

                <div className="mt-auto flex flex-col gap-4">
                    <div className="flex items-center justify-between bg-gray-50 dark:bg-slate-800/50 p-2 rounded-2xl border border-gray-100 dark:border-slate-700/50 shadow-sm">
                        <button onClick={toggleTheme} className="flex items-center justify-center w-10 h-10 rounded-xl bg-white dark:bg-slate-700 text-[#1e3a5f] dark:text-yellow-400 shadow-sm border border-gray-100 dark:border-transparent transition-colors">
                            {isDark ? <Sun size={20} /> : <Moon size={20} />}
                        </button>
                        <div className="flex bg-white dark:bg-slate-700 p-1 rounded-xl shadow-sm border border-gray-100 dark:border-transparent">
                            <button onClick={() => changeLanguage('uz')} className={`px-3 py-1.5 text-[11px] font-bold rounded-lg transition-colors ${lang === 'uz' ? 'bg-[#1e3a5f] dark:bg-slate-600 text-white' : 'text-[#1e3a5f] dark:text-gray-300'}`}>UZ</button>
                            <button onClick={() => changeLanguage('ru')} className={`px-3 py-1.5 text-[11px] font-bold rounded-lg transition-colors ${lang === 'ru' ? 'bg-[#1e3a5f] dark:bg-slate-600 text-white' : 'text-[#1e3a5f] dark:text-gray-300'}`}>RU</button>
                            <button onClick={() => changeLanguage('en')} className={`px-3 py-1.5 text-[11px] font-bold rounded-lg transition-colors ${lang === 'en' ? 'bg-[#1e3a5f] dark:bg-slate-600 text-white' : 'text-[#1e3a5f] dark:text-gray-300'}`}>EN</button>
                        </div>
                    </div>

                    {/* FAQAT SettingPersonal CHAQIRILADI (MOBIL UCHUN) */}
                    {isLoggedIn && user ? (
                        <SettingPersonal 
                            user={user} userRole={userRole} setUser={setUser} setUserRole={setUserRole} 
                            setIsLoggedIn={setIsLoggedIn} currentLang={lang} onLogout={handleLogoutEvent} isMobile={true} 
                        />
                    ) : (
                        <Link to="/login" onClick={closeMenu} className="bg-[#1e3a5f] text-white py-3.5 rounded-xl font-bold text-[13px] uppercase w-full flex items-center justify-center gap-2 shadow-md transition-transform active:scale-95">
                            <User size={18} /> {t.login}
                        </Link>
                    )}
                </div>
            </div>
         </div>
      )}
    </nav>
  );
};

export default Navbar;