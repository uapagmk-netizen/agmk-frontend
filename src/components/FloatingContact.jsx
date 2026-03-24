import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { BotMessageSquare, X, Lock, LogIn, PhoneCall, Headset, MessageCircle, ArrowLeft, SendHorizontal, Sparkles, Bot, HelpCircle } from 'lucide-react';

// --- TARJIMALAR LUG'ATI ---
const translations = {
  uz: {
    tooltip: "Yordamchi menyu",
    authRequired: "Autentifikatsiya talab qilinadi",
    authDesc: "Jonli operator bilan aloqa qilish uchun tizimga kirishingiz kerak.",
    loginBtn: "Tizimga kirish",
    autoReturn: "Tizimga kirgandan so'ng avtomatik ravishda ushbu oynaga qaytasiz.",
    
    // O'ZGARISH: Yangi universal sarlavha va ta'rif
    opTitle: "Yordam markazi",
    opDesc: "Kombinat haqida savollaringiz bormi yoki mutaxassis yordami kerakmi? Biz har doim tayyormiz.",
    
    chatBtn: "Sayt orqali chat",
    phone: "Qo'ng'iroq qilish",
    chatTitle: "Jonli Operator",
    chatWelcome: "Assalomu alaykum! Sizga qanday yordam bera olaman?",
    chatPlaceholder: "Xabaringizni yozing...",
    aiTitle: "AI OKMK_CHAT",
    aiDesc: "Tun-u kun ishlaydigan aqlli yordamchi",
    aiBtn: "AI bilan suhbatlashish"
  },
  ru: {
    tooltip: "Меню помощника",
    authRequired: "Требуется авторизация",
    authDesc: "Для связи с живым оператором вам необходимо войти в систему.",
    loginBtn: "Войти в систему",
    autoReturn: "После входа вы автоматически вернетесь в это окно.",
    
    // O'ZGARISH: Yangi universal sarlavha va ta'rif
    opTitle: "Центр поддержки",
    opDesc: "Есть вопросы о комбинате или нужна помощь специалиста? Мы всегда готовы помочь.",
    
    chatBtn: "Чат на сайте",
    phone: "Позвонить",
    chatTitle: "Живой оператор",
    chatWelcome: "Здравствуйте! Чем я могу вам помочь?",
    chatPlaceholder: "Напишите сообщение...",
    aiTitle: "ИИ АГМК_ЧАТ",
    aiDesc: "Умный помощник, работающий 24/7",
    aiBtn: "Общаться с ИИ"
  },
  en: {
    tooltip: "Assistant Menu",
    authRequired: "Authentication required",
    authDesc: "You must log in to the system to contact a live operator.",
    loginBtn: "Log in",
    autoReturn: "After logging in, you will automatically return to this window.",
    
    // O'ZGARISH: Yangi universal sarlavha va ta'rif
    opTitle: "Help Center",
    opDesc: "Have questions about the complex or need expert help? We are always ready.",
    
    chatBtn: "Live Chat",
    phone: "Call us",
    chatTitle: "Live Operator",
    chatWelcome: "Hello! How can I help you today?",
    chatPlaceholder: "Type a message...",
    aiTitle: "AI AMMC_CHAT",
    aiDesc: "Smart assistant working 24/7",
    aiBtn: "Chat with AI"
  }
};

const FloatingContact = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isAuth, setIsAuth] = useState(false);
    const [view, setView] = useState('menu');
    
    const location = useLocation();
    const navigate = useNavigate();
    const menuRef = useRef(null);

    const currentLang = localStorage.getItem('lang') || 'uz';
    const t = translations[currentLang];

    // Ochiq chat va login oynalarida ushbu tugma chiqmaydi
    const isHidden = location.pathname === '/login' || location.pathname === '/ai-chat';

    useEffect(() => {
        const token = localStorage.getItem('token');
        const authenticated = !!token;
        setIsAuth(authenticated);

        // Login qilib qaytganda oynani avtomatik ochish
        if (authenticated && localStorage.getItem('openSupportChat') === 'true') {
            setIsOpen(true);
            setView('menu');
            localStorage.removeItem('openSupportChat');
        }
    }, [location.pathname]);

    const handleToggle = () => {
        setIsOpen(!isOpen);
        if (!isOpen) {
            setView('menu');
        }
    };

    const handleLoginClick = () => {
        localStorage.setItem('openSupportChat', 'true');
        setIsOpen(false);
        navigate('/login');
    };

    const handleAiClick = () => {
        setIsOpen(false);
        navigate('/ai-chat');
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    if (isHidden) return null;

    return (
        <div className="fixed bottom-6 right-6 z-[100]" ref={menuRef}>
            
            {/* OCHILADIGAN OYNA */}
            <div className={`absolute bottom-20 right-0 w-[300px] sm:w-[350px] bg-white dark:bg-slate-800 rounded-3xl shadow-2xl border border-gray-100 dark:border-slate-700 transition-all duration-300 origin-bottom-right overflow-hidden flex flex-col ${isOpen ? 'opacity-100 scale-100 visible' : 'opacity-0 scale-50 invisible'}`}>
                
                {/* --- HEADER QISMI (Barcha holatlar uchun umumiy) --- */}
                {view === 'menu' && (
                    <div className="bg-[#1e3a5f] dark:bg-slate-900 text-white p-6 relative overflow-hidden shrink-0">
                        <div className="absolute top-[-20%] right-[-10%] w-24 h-24 bg-white/10 rounded-full blur-2xl"></div>
                        <div className="flex justify-between items-start relative z-10">
                            <div>
                                {/* O'ZGARISH: Ikonka "HelpCircle" ga o'zgardi */}
                                <h3 className="font-extrabold text-lg flex items-center gap-2">
                                    <HelpCircle size={20} className="text-[#c5a059]" /> {t.opTitle}
                                </h3>
                                <p className="text-sm text-white/70 mt-2 leading-relaxed">
                                    {t.opDesc}
                                </p>
                            </div>
                            <button onClick={() => setIsOpen(false)} className="text-white/50 hover:text-white bg-white/10 p-1.5 rounded-full transition-colors">
                                <X size={18} />
                            </button>
                        </div>
                    </div>
                )}

                {/* --- ASOSIY MENYU --- */}
                {view === 'menu' && (
                    <div className="p-5 flex flex-col gap-4 bg-white dark:bg-slate-800 flex-1 overflow-y-auto">
                        
                        {/* 1. AI CHAT TUGMASI (Avtorizatsiyasiz ham ishlaydi, eng kattasi) */}
                        <div 
                            onClick={handleAiClick}
                            className="relative overflow-hidden cursor-pointer group rounded-2xl border border-blue-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all duration-300 bg-gradient-to-br from-[#f8fafc] to-white dark:from-slate-800 dark:to-slate-900 p-1"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#c5a059]/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
                            <div className="bg-[#1e3a5f] rounded-xl p-4 flex flex-col items-center justify-center gap-2 text-center transition-transform duration-300">
                                <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mb-1 group-hover:scale-110 transition-transform shadow-lg relative">
                                    <Bot size={24} className="text-[#c5a059]" />
                                    <Sparkles size={14} className="text-[#c5a059] absolute -top-1 -right-1 animate-pulse" />
                                </div>
                                <div>
                                    <h4 className="font-extrabold text-white text-base leading-tight mb-1">{t.aiTitle}</h4>
                                    <p className="text-xs text-white/60 font-medium">{t.aiDesc}</p>
                                </div>
                                <div className="mt-2 text-[11px] font-bold bg-[#c5a059] text-white px-3 py-1.5 rounded-full w-full max-w-[180px] uppercase tracking-wider group-hover:bg-[#b08d55] transition-colors">
                                    {t.aiBtn}
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="h-px flex-1 bg-gray-100 dark:bg-slate-700"></div>
                            <div className="h-px flex-1 bg-gray-100 dark:bg-slate-700"></div>
                        </div>

                        {/* JONLI OPERATOR VA QO'NG'IROQ */}
                        <div className="flex flex-col gap-2.5">
                            <button 
                                onClick={() => {
                                    if (isAuth) setView('liveChat');
                                    else setView('authRequired');
                                }}
                                className="flex items-center justify-between w-full bg-gray-50 dark:bg-slate-900/50 text-[#1e3a5f] dark:text-gray-200 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 border border-gray-100 dark:border-slate-700 transition-colors group"
                            >
                                <div className="flex items-center gap-3">
                                    <div className="bg-white dark:bg-slate-800 text-[#1e3a5f] dark:text-[#c5a059] p-2 rounded-lg shadow-sm border border-gray-100 dark:border-slate-600 group-hover:scale-105 transition-transform">
                                        <MessageCircle size={18} />
                                    </div>
                                    <span className="font-bold text-sm">{t.chatBtn}</span>
                                </div>
                                {!isAuth && <Lock size={14} className="text-gray-400" />}
                            </button>

                            <a 
                                href="tel:+998781419099" 
                                className="flex items-center gap-3 w-full bg-gray-50 dark:bg-slate-900/50 text-[#1e3a5f] dark:text-gray-200 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-700 border border-gray-100 dark:border-slate-700 transition-colors group"
                            >
                                <div className="bg-green-500 text-white p-2 rounded-lg shadow-sm group-hover:scale-105 transition-transform">
                                    <PhoneCall size={18} />
                                </div>
                                <span className="font-bold text-sm">{t.phone}</span>
                            </a>
                        </div>
                    </div>
                )}

                {/* --- AUTENTIFIKATSIYA SO'RASH OYNASI --- */}
                {view === 'authRequired' && (
                    <div className="flex flex-col h-[400px] bg-white dark:bg-slate-800 animate-in slide-in-from-right-4 duration-300">
                        <div className="bg-[#1e3a5f] p-4 flex items-center gap-3 text-white shrink-0">
                             <button onClick={() => setView('menu')} className="text-white/70 hover:text-white transition-colors p-1">
                                <ArrowLeft size={20} />
                            </button>
                            <h4 className="font-bold text-base leading-tight">{t.chatTitle}</h4>
                        </div>
                        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                            <div className="w-16 h-16 bg-gray-100 dark:bg-slate-700 rounded-full flex items-center justify-center text-gray-400 dark:text-gray-500 mb-4">
                                <Lock size={28} />
                            </div>
                            <h3 className="text-base font-extrabold text-[#1e3a5f] dark:text-white mb-2">
                                {t.authRequired}
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-6">
                                {t.authDesc}
                            </p>
                            <button 
                                onClick={handleLoginClick} 
                                className="w-full flex items-center justify-center gap-2 bg-[#1e3a5f] dark:bg-[#c5a059] text-white py-3 rounded-xl font-bold transition-all shadow-sm hover:opacity-90"
                            >
                                {t.loginBtn} <LogIn size={16} />
                            </button>
                        </div>
                    </div>
                )}

                {/* --- JONLI OPERATOR CHAT OYNASI --- */}
                {view === 'liveChat' && (
                    <div className="flex flex-col h-[400px] bg-gray-50 dark:bg-slate-900 animate-in slide-in-from-right-4 duration-300">
                        <div className="bg-[#1e3a5f] dark:bg-slate-900 p-4 border-b border-[#1e3a5f]/10 dark:border-slate-700 flex items-center justify-between shrink-0 shadow-sm z-10 text-white">
                            <div className="flex items-center gap-3">
                                <button onClick={() => setView('menu')} className="text-white/70 hover:text-white transition-colors p-1">
                                    <ArrowLeft size={20} />
                                </button>
                                <div className="w-8 h-8 bg-white/10 dark:bg-slate-800 rounded-full flex items-center justify-center border border-[#c5a059]/50">
                                    <Headset size={16} className="text-[#c5a059]" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-sm text-white leading-tight">{t.chatTitle}</h4>
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 custom-chat-scroll">
                            <div className="flex gap-2 max-w-[85%]">
                                <div className="w-6 h-6 bg-[#1e3a5f] dark:bg-slate-800 rounded-full flex items-center justify-center shrink-0 border border-gray-100 dark:border-slate-700 shadow-sm mt-1">
                                    <Headset size={12} className="text-[#c5a059]" />
                                </div>
                                <div className="bg-white dark:bg-slate-800 text-[13px] text-gray-700 dark:text-gray-200 p-3 rounded-2xl rounded-tl-sm shadow-sm border border-gray-100 dark:border-slate-700 leading-snug">
                                    {t.chatWelcome}
                                </div>
                            </div>
                        </div>

                        <div className="p-3 bg-white dark:bg-slate-800 border-t border-gray-100 dark:border-slate-700 shrink-0">
                            <div className="flex items-center gap-2 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-full px-4 py-1.5 focus-within:border-[#1e3a5f] dark:focus:within:border-[#c5a059] transition-colors">
                                <input 
                                    type="text" 
                                    placeholder={t.chatPlaceholder}
                                    className="flex-1 bg-transparent text-sm py-2 outline-none text-[#1e3a5f] dark:text-white placeholder-gray-400"
                                />
                                <button className="w-8 h-8 flex items-center justify-center bg-[#1e3a5f] dark:bg-[#c5a059] text-white rounded-full shrink-0 hover:opacity-90 transition-opacity">
                                    <SendHorizontal size={14} className="ml-0.5" />
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* ASOSIY SUZIB YURUVCHI TUGMA */}
            <button 
                onClick={handleToggle}
                className={`group relative flex items-center justify-center w-14 h-14 rounded-full transition-all duration-300 z-50 ${
                    isOpen 
                    ? 'bg-white dark:bg-slate-800 text-gray-500 dark:text-gray-400 shadow-lg border border-gray-200 dark:border-slate-700 rotate-90' 
                    : 'bg-[#1e3a5f] dark:bg-slate-900 text-white dark:text-[#c5a059] shadow-[0_0_20px_rgba(30,58,95,0.5)] dark:shadow-[0_0_20px_rgba(197,160,89,0.25)] hover:scale-105 border-2 border-white dark:border-[#c5a059]/50'
                }`}
            >
                {isOpen ? (
                    <X size={26} className="transition-transform duration-300" />
                ) : (
                    <BotMessageSquare size={28} className="group-hover:animate-bounce" />
                )}
                
                {!isOpen && (
                    <span className="absolute right-full mr-4 bg-white dark:bg-slate-800 text-[#1e3a5f] dark:text-white text-xs font-bold px-3 py-2 rounded-xl shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 whitespace-nowrap border border-gray-100 dark:border-slate-700">
                        {t.tooltip}
                    </span>
                )}
            </button>

            <style dangerouslySetInnerHTML={{__html: `
                @keyframes shimmer {
                    100% { transform: translateX(100%); }
                }
            `}} />
        </div>
    );
};

export default FloatingContact;