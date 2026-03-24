import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LayoutDashboard, Users, Settings, FileText, ArrowLeft, ShieldAlert } from 'lucide-react';

const translations = {
  uz: {
    adminTitle: "Boshqaruv Paneli",
    backToHome: "Bosh sahifaga qaytish",
    users: "Foydalanuvchilar",
    reports: "Hisobotlar",
    settings: "Sozlamalar",
    accessDenied: "Kirish taqiqlangan!",
    accessDesc: "Ushbu sahifaga kirish uchun sizda admin huquqi yo'q.",
  },
  ru: {
    adminTitle: "Панель управления",
    backToHome: "Вернуться на главную",
    users: "Пользователи",
    reports: "Отчеты",
    settings: "Настройки",
    accessDenied: "Доступ запрещен!",
    accessDesc: "У вас нет прав администратора для доступа к этой странице.",
  },
  en: {
    adminTitle: "Admin Panel",
    backToHome: "Back to Home",
    users: "Users",
    reports: "Reports",
    settings: "Settings",
    accessDenied: "Access Denied!",
    accessDesc: "You do not have admin privileges to access this page.",
  }
};

const AdminPanel = () => {
  const navigate = useNavigate();
  const [lang, setLang] = useState(localStorage.getItem('lang') || 'uz');
  const t = translations[lang];
  const [isAdmin, setIsAdmin] = useState(null);

  // Tokenni tekshirish funksiyasi (Faqat adminlar kira olishi uchun xavfsizlik)
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
        setIsAdmin(false);
        return;
    }

    try {
        let payload = token.split('.')[1];
        payload = payload.replace(/-/g, '+').replace(/_/g, '/');
        const padLength = (4 - (payload.length % 4)) % 4;
        payload = payload.padEnd(payload.length + padLength, '=');
        
        const decodedPayload = JSON.parse(decodeURIComponent(window.atob(payload).split('').map(c => 
            '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)
        ).join('')));

        if (Number(decodedPayload.role_id) === 1) {
            setIsAdmin(true);
        } else {
            setIsAdmin(false);
        }
    } catch (err) {
        console.error("Token xatosi:", err);
        setIsAdmin(false);
    }
  }, []);

  // Agar tekshiruv tugamagan bo'lsa (Loading holati)
  if (isAdmin === null) {
      return <div className="min-h-screen bg-[#f4f7fa] dark:bg-[#0b1120] flex items-center justify-center">Yuklanmoqda...</div>;
  }

  // Agar foydalanuvchi Admin bo'lmasa
  if (isAdmin === false) {
      return (
          <div className="min-h-screen bg-[#f4f7fa] dark:bg-[#0b1120] flex flex-col items-center justify-center p-4">
              <ShieldAlert size={64} className="text-red-500 mb-4" />
              <h1 className="text-2xl font-bold text-[#1e3a5f] dark:text-white mb-2">{t.accessDenied}</h1>
              <p className="text-gray-500 dark:text-gray-400 text-center mb-6">{t.accessDesc}</p>
              <Link to="/" className="bg-[#1e3a5f] dark:bg-[#c5a059] text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:opacity-90 transition">
                  <ArrowLeft size={20} /> {t.backToHome}
              </Link>
          </div>
      );
  }

  // Agar foydalanuvchi Admin bo'lsa (Asosiy Boshqaruv paneli)
  return (
    <div className="min-h-screen bg-[#f4f7fa] dark:bg-[#0b1120] transition-colors duration-300 flex flex-col pt-20">
        
        {/* Header qismi */}
        <div className="bg-white dark:bg-slate-800 shadow-sm border-b border-gray-200 dark:border-slate-700 px-6 py-4 flex justify-between items-center">
            <h1 className="text-xl font-extrabold text-[#1e3a5f] dark:text-white flex items-center gap-2 uppercase tracking-wide">
                <LayoutDashboard className="text-[#c5a059]" size={24} /> {t.adminTitle}
            </h1>
            <Link to="/" className="text-sm font-bold text-gray-500 hover:text-[#c5a059] flex items-center gap-1 transition-colors">
                <ArrowLeft size={16} /> {t.backToHome}
            </Link>
        </div>

        {/* Asosiy kontent qismi */}
        <div className="flex-1 p-6 max-w-[1920px] mx-auto w-full grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Kartochka 1 */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 hover:shadow-md transition-shadow cursor-pointer group">
                <div className="w-14 h-14 bg-blue-50 dark:bg-slate-700 rounded-xl flex items-center justify-center mb-4 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform">
                    <Users size={28} />
                </div>
                <h3 className="text-lg font-bold text-[#1e3a5f] dark:text-white mb-1">{t.users}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Tizim foydalanuvchilarini boshqarish</p>
            </div>

            {/* Kartochka 2 */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 hover:shadow-md transition-shadow cursor-pointer group">
                <div className="w-14 h-14 bg-amber-50 dark:bg-slate-700 rounded-xl flex items-center justify-center mb-4 text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform">
                    <FileText size={28} />
                </div>
                <h3 className="text-lg font-bold text-[#1e3a5f] dark:text-white mb-1">{t.reports}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Umumiy hisobotlarni ko'rish</p>
            </div>

            {/* Kartochka 3 */}
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 hover:shadow-md transition-shadow cursor-pointer group">
                <div className="w-14 h-14 bg-gray-100 dark:bg-slate-700 rounded-xl flex items-center justify-center mb-4 text-gray-600 dark:text-gray-300 group-hover:scale-110 transition-transform">
                    <Settings size={28} />
                </div>
                <h3 className="text-lg font-bold text-[#1e3a5f] dark:text-white mb-1">{t.settings}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Tizim sozlamalarini o'zgartirish</p>
            </div>

        </div>
    </div>
  );
};

export default AdminPanel;