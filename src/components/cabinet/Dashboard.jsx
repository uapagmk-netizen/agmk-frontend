import React, { useState, useEffect } from 'react';
import { 
  User, MapPin, Phone, Mail, Building, FileText, 
  Award, Clock, Briefcase, Layers, ShieldCheck, Calendar, Star, ScrollText, GraduationCap,
  Network, Component // Yangi ikonkalar qo'shildi
} from 'lucide-react';
import API from '../../api';

// --- TARJIMALAR LUG'ATI ---
const translations = {
  uz: {
    loading: "Ma'lumotlar yuklanmoqda...",
    noData: "Ma'lumot topilmadi",
    noPosition: "Lavozim kiritilmagan",
    tabNumber: "Tabel Nomer",
    tabGeneral: "Umumiy ma'lumot",
    tabCareer: "Karyera",
    tabDocs: "Hujjatlar",
    tabAwards: "Mukofotlar",
    personalInfo: "Shaxsiy ma'lumotlari",
    birthDate: "Tug'ilgan sana",
    education: "Ma'lumoti",
    noEduc: "Kiritilmagan",
    phone: "Telefon raqam",
    address: "Manzil",
    structure: "Tuzilma",
    enterprise: "Korxona",
    department: "Bo'lim / Sex",
    profession: "Lavozim",
    // Yangi qo'shilgan tarjimalar:
    mainGroup: "Asosiy guruh",
    subGroup: "Quyi guruh",
    
    safetyTitle: "Xavfsizlik texnikasi",
    safetyDesc: "Tizimdagi huquq darajasi",
    active: "Faol holatda",
    totalExp: "Jami Ish Staji",
    byEnterprise: "Korxona bo'yicha",
    years: "yil",
    months: "oy",
    days: "kun",
    lastChange: "Oxirgi o'zgarish",
    history: "Mehnat faoliyati tarixi",
    noHistory: "Ma'lumot yo'q",
    awardsTitle: "Mukofotlar va yutuqlar",
    noAwards: "Sizda hozircha qayd etilgan mukofotlar yo'q",
    noName: "Ism yo'q",
    count: "ta",
    rank: "RAZRYAD",
    defaultAddress: "Toshkent viloyati, Olmaliq shahri",
    defaultEnterprise: "OKMK AJ",
    defaultDept: "Axborot texnologiyalari",
    defaultPhone: "+998 -- --- -- --",
    roles: { 1: "Administrator", 2: "Moderator", 3: "Xodim", 4: "Guruh rahbari", 5: "Bo'lim rahbari", 6: "Korxona direktori", 7: "Umumiy rahbar", 8: "Operator" }
  },
  ru: {
    loading: "Загрузка данных...",
    noData: "Данные не найдены",
    noPosition: "Должность не указана",
    tabNumber: "Табельный номер",
    tabGeneral: "Общая информация",
    tabCareer: "Карьера",
    tabDocs: "Документы",
    tabAwards: "Награды",
    personalInfo: "Личная информация",
    birthDate: "Дата рождения",
    education: "Образование",
    noEduc: "Не указано",
    phone: "Телефон",
    address: "Адрес",
    structure: "Структура",
    enterprise: "Предприятие",
    department: "Отдел / Цех",
    profession: "Должность",
    // Yangi qo'shilgan tarjimalar:
    mainGroup: "Основная группа",
    subGroup: "Подгруппа",
    
    safetyTitle: "Техника безопасности",
    safetyDesc: "Уровень прав в системе",
    active: "Активен",
    totalExp: "Общий стаж работы",
    byEnterprise: "По предприятию",
    years: "лет",
    months: "мес",
    days: "дн",
    lastChange: "Последнее изменение",
    history: "История трудовой деятельности",
    noHistory: "Нет данных",
    awardsTitle: "Награды и достижения",
    noAwards: "У вас пока нет зарегистрированных наград",
    noName: "Имя не указано",
    count: "шт.",
    rank: "РАЗРЯД",
    defaultAddress: "Ташкентская обл., г. Алмалык",
    defaultEnterprise: "АО АГМК",
    defaultDept: "Информационные технологии",
    defaultPhone: "+998 -- --- -- --",
    roles: { 1: "Администратор", 2: "Модератор", 3: "Сотрудник", 4: "Руководитель группы", 5: "Начальник отдела", 6: "Директор предприятия", 7: "Главный руководитель", 8: "Оператор" }
  },
  en: {
    loading: "Loading data...",
    noData: "No data found",
    noPosition: "Position not entered",
    tabNumber: "Tab Number",
    tabGeneral: "General Information",
    tabCareer: "Career",
    tabDocs: "Documents",
    tabAwards: "Awards",
    personalInfo: "Personal Information",
    birthDate: "Birth date",
    education: "Education",
    noEduc: "Not entered",
    phone: "Phone number",
    address: "Address",
    structure: "Structure",
    enterprise: "Enterprise",
    department: "Department / Shop",
    profession: "Position",
    // Yangi qo'shilgan tarjimalar:
    mainGroup: "Main group",
    subGroup: "Sub group",
    
    safetyTitle: "Safety engineering",
    safetyDesc: "System permission level",
    active: "Active",
    totalExp: "Total Experience",
    byEnterprise: "By enterprise",
    years: "years",
    months: "months",
    days: "days",
    lastChange: "Last change",
    history: "Employment history",
    noHistory: "No data",
    awardsTitle: "Awards and achievements",
    noAwards: "You currently have no recorded awards",
    noName: "No name",
    count: "pcs",
    rank: "RANK",
    defaultAddress: "Tashkent reg., Almalyk city",
    defaultEnterprise: "JSC AMMC",
    defaultDept: "Information Technologies",
    defaultPhone: "+998 -- --- -- --",
    roles: { 1: "Administrator", 2: "Moderator", 3: "Employee", 4: "Group Manager", 5: "Department Manager", 6: "Company Director", 7: "General Manager", 8: "Operator" }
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

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [workHistory, setWorkHistory] = useState([]);
  const [awards, setAwards] = useState([]); 
  const [userRole, setUserRole] = useState(null); 
  
  const [loading, setLoading] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingAwards, setLoadingAwards] = useState(false); 
  
  const [activeTab, setActiveTab] = useState('general');

  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang];
  const apiLang = currentLang === 'uz' ? 'oz' : currentLang;

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        const decodedToken = decodeTokenSafe(token);
        if (decodedToken && decodedToken.role_id !== undefined) {
            setUserRole(Number(decodedToken.role_id));
        }

        const res = await API.get('/profile/info', { headers: { 'lang': apiLang } });
        setUser(res.data);
      } catch (error) {
        console.error("Profil yuklashda xatolik:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [apiLang]);

  useEffect(() => {
    if (activeTab === 'career' && workHistory.length === 0) {
      const fetchHistory = async () => {
        setLoadingHistory(true);
        try {
          const res = await API.get('/profile/info/work_history', { headers: { 'lang': apiLang } });
          setWorkHistory(res.data);
        } catch (error) {
          console.error("Karyera tarixini yuklashda xatolik:", error);
        } finally {
          setLoadingHistory(false);
        }
      };
      fetchHistory();
    }
  }, [activeTab, apiLang]);

  useEffect(() => {
    if (activeTab === 'awards' && awards.length === 0) {
      const fetchAwards = async () => {
        setLoadingAwards(true);
        try {
          const res = await API.get('/profile/info/awards', { headers: { 'lang': apiLang } });
          setAwards(res.data);
        } catch (error) {
          console.error("Mukofotlarni yuklashda xatolik:", error);
        } finally {
          setLoadingAwards(false);
        }
      };
      fetchAwards();
    }
  }, [activeTab, apiLang]);

  const formatDate = (dateString) => {
      if (!dateString) return "";
      if (dateString.includes('-')) {
          const parts = dateString.split('-');
          if (parts.length === 3) return `${parts[2]}.${parts[1]}.${parts[0]}`;
      }
      return dateString;
  };

  const formatExperience = (exp) => {
      if (!exp) return "";
      let res = [];
      if (exp.years > 0) res.push(`${exp.years} ${t.years}`);
      if (exp.months > 0) res.push(`${exp.months} ${t.months}`);
      if (exp.days > 0) res.push(`${exp.days} ${t.days}`);
      return res.join(" ");
  };

  const getRoleName = (roleId) => {
      const id = Number(roleId) || 3; // Default: 3 (Xodim)
      return t.roles[id] || t.roles[3];
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[#1e3a5f] dark:text-[#c5a059] bg-[#f4f7fa] dark:bg-[#0b1120] min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-current mb-3"></div>
        <p className="font-bold animate-pulse">{t.loading}</p>
      </div>
    );
  }

  if (!user) return <div className="p-8 text-center text-gray-500 dark:text-gray-400 bg-[#f4f7fa] dark:bg-[#0b1120] min-h-screen">{t.noData}</div>;

  return (
    <div className="h-full overflow-y-auto bg-[#f4f7fa] dark:bg-[#0b1120] p-3 lg:p-6 font-sans transition-colors duration-300">
      
      <div className="max-w-6xl mx-auto pb-16">
        
        {/* HEADER */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden mb-4 relative transition-colors duration-300">
            <div className="h-28 lg:h-36 bg-[#1e3a5f] dark:bg-[#152a45] relative transition-colors duration-300">
                <div className="absolute top-0 right-0 w-36 h-36 bg-white/5 rounded-full -mr-10 -mt-10 blur-2xl"></div>
                <div className="absolute bottom-0 left-0 w-28 h-28 bg-[#c5a059]/20 rounded-full -ml-10 -mb-10 blur-xl"></div>
            </div>

            <div className="px-5 pb-5 lg:px-8 lg:pb-6 relative">
                <div className="flex flex-col lg:flex-row items-center lg:items-end gap-4 lg:gap-6 -mt-12 lg:-mt-14 mb-4">
                    <div className="relative shrink-0 flex flex-col items-center group">
                        <div className="w-24 h-24 lg:w-32 lg:h-32 rounded-full border-4 border-white dark:border-slate-800 shadow-xl overflow-hidden bg-gray-100 dark:bg-slate-700 relative z-10 transition-colors duration-300">
                             {user.photo_base64 ? (
                                <img src={user.photo_base64} alt="User" className="w-full h-full object-cover" />
                             ) : (
                                <div className="w-full h-full bg-gray-200 dark:bg-slate-700 flex items-center justify-center text-gray-400 dark:text-gray-500 transition-colors duration-300">
                                    <User size={40} />
                                </div>
                             )}
                        </div>
                            <div className="lg:hidden absolute -bottom-4 left-1/2 transform -translate-x-1/2 z-30">
                                <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 px-4 py-1.5 rounded-xl shadow-lg flex flex-col items-center justify-center min-w-[80px] transition-colors duration-300">
                                    <span className="text-base font-black text-[#1e3a5f] dark:text-white leading-none">
                                        {user.tabel_nomer || user.tab_num || "---"}
                                    </span>
                                </div>
                            </div>
                        <div className="absolute bottom-4 right-1 lg:bottom-2 lg:right-2 bg-green-500 w-4 h-4 rounded-full border-2 border-white dark:border-slate-800 z-20 hidden lg:block transition-colors duration-300" title={t.active}></div>
                    </div>

                    <div className="flex-1 text-center lg:text-left mb-2 lg:mb-2 w-full mt-5 lg:mt-0">
                        <h1 className="text-xl lg:text-2xl font-extrabold text-[#1e3a5f] dark:text-white leading-tight mb-1 transition-colors duration-300">
                            {user.fio}
                        </h1>
                        <p className="text-xs lg:text-sm font-bold text-[#c5a059] uppercase tracking-wide mb-3 lg:mb-0">
                            {user.prof || t.noPosition}
                        </p>
                    </div>

                    <div className="hidden lg:flex mb-4">
                        <div className="bg-[#f4f7fa] dark:bg-slate-900 border border-[#1e3a5f]/10 dark:border-slate-700 rounded-xl p-3 min-w-[120px] flex flex-col items-center justify-center shadow-sm transition-colors duration-300">
                            <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">{t.tabNumber}</span>
                            <span className="text-xl font-mono font-black text-[#1e3a5f] dark:text-gray-200 tracking-widest transition-colors duration-300">
                                {user.tabel_nomer || user.tab_num || "---"}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-2 sm:flex gap-2 border-t border-gray-100 dark:border-slate-700 pt-4 overflow-x-auto transition-colors duration-300">
                    {[
                        { id: 'general', label: t.tabGeneral },
                        { id: 'career', label: t.tabCareer },
                        { id: 'docs', label: t.tabDocs },
                        { id: 'awards', label: t.tabAwards }
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`py-2 px-4 rounded-lg text-[11px] lg:text-xs font-bold transition-all text-center border whitespace-nowrap
                                ${activeTab === tab.id 
                                    ? 'bg-[#1e3a5f] dark:bg-[#c5a059] text-white border-[#1e3a5f] dark:border-[#c5a059] shadow-sm' 
                                    : 'bg-gray-50 dark:bg-slate-900 text-gray-500 dark:text-gray-400 border-transparent hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-gray-700 dark:hover:text-gray-300'
                                }
                            `}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>
        </div>

        {/* UMUMIY MA'LUMOT */}
        {activeTab === 'general' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5 animate-in fade-in zoom-in-95 duration-300">
                <div className="bg-white dark:bg-slate-800 p-5 lg:p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 transition-colors duration-300">
                    <h3 className="text-xs lg:text-sm font-extrabold text-[#1e3a5f] dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2 transition-colors duration-300">
                        <User size={18} className="text-[#c5a059]" /> {t.personalInfo}
                    </h3>
                    <div className="space-y-3">
                        <InfoRow icon={<Calendar size={16}/>} label={t.birthDate} value={formatDate(user.born_date)} />
                        <InfoRow icon={<GraduationCap size={16}/>} label={t.education} value={user.educ || t.noEduc} />
                        <InfoRow icon={<Phone size={16}/>} label={t.phone} value={user.phone || t.defaultPhone} />
                        <InfoRow icon={<MapPin size={16}/>} label={t.address} value={user.address || t.defaultAddress} />
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-5 lg:p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 transition-colors duration-300">
                    <h3 className="text-xs lg:text-sm font-extrabold text-[#1e3a5f] dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2 transition-colors duration-300">
                        <Building size={18} className="text-[#c5a059]" /> {t.structure}
                    </h3>
                    <div className="space-y-3">
                        {/* Asosiy korxona va bo'lim */}
                        <InfoRow icon={<MapPin size={16}/>} label={t.enterprise} value={user.ent_name || t.defaultEnterprise} />
                        <InfoRow icon={<Building size={16}/>} label={t.department} value={user.department || user.dep_name || t.defaultDept} />
                        
                        {/* YANGI QO'SHILGAN QISMLAR (Main group va Sub group) */}
                        {user.main_group_name && (
                            <InfoRow icon={<Network size={16}/>} label={t.mainGroup} value={user.main_group_name} />
                        )}
                        {user.sub_group_name && (
                            <InfoRow icon={<Component size={16}/>} label={t.subGroup} value={user.sub_group_name} />
                        )}
                        
                        <InfoRow icon={<Briefcase size={16}/>} label={t.profession} value={user.prof} />
                    </div>
                </div>

                <div className="lg:col-span-2 bg-[#1e3a5f] dark:bg-slate-950 p-5 lg:p-6 rounded-2xl shadow-lg text-white relative overflow-hidden flex flex-col md:flex-row justify-between items-center gap-4 transition-colors duration-300">
                    <div className="relative z-10 flex items-start gap-3">
                        <div className="p-2.5 bg-white/10 rounded-xl">
                            <ShieldCheck size={28} className="text-[#c5a059]" />
                        </div>
                        <div>
                            <h3 className="text-base lg:text-lg font-bold">{t.safetyTitle}</h3>
                            <p className="text-white/60 text-xs">{t.safetyDesc}</p>
                        </div>
                    </div>
                    <div className="relative z-10 text-right">
                        <span className="block text-lg lg:text-xl font-bold tracking-wide text-white drop-shadow-md">
                            {getRoleName(userRole)}
                        </span>
                    </div>
                    <Award className="absolute -bottom-6 -right-6 text-white/5 w-36 h-36" />
                </div>

            </div>
        )}

        {/* KARYERA TABI */}
        {activeTab === 'career' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6 animate-in fade-in zoom-in-95 duration-300">
                <div className="lg:col-span-1">
                    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 sticky top-4 transition-colors duration-300">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-3 bg-[#1e3a5f]/10 dark:bg-[#c5a059]/10 rounded-xl text-[#1e3a5f] dark:text-[#c5a059] transition-colors duration-300">
                                <Briefcase size={24} />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold text-[#1e3a5f] dark:text-white uppercase transition-colors duration-300">{t.totalExp}</h3>
                                <p className="text-xs text-gray-400">{t.byEnterprise}</p>
                            </div>
                        </div>
                        {loadingHistory ? (
                            <div className="animate-pulse h-10 bg-gray-100 dark:bg-slate-700 rounded w-full transition-colors duration-300"></div>
                        ) : workHistory.length > 0 ? (
                            <div className="bg-[#f4f7fa] dark:bg-slate-900 p-4 rounded-xl text-center border border-gray-100 dark:border-slate-700 transition-colors duration-300">
                                <span className="text-2xl lg:text-3xl font-extrabold text-[#c5a059] block">
                                    {workHistory[0].total_experience.years} <span className="text-sm text-gray-500 font-medium">{t.years}</span>
                                </span>
                                <div className="text-xs text-gray-500 mt-1 font-medium flex justify-center gap-2">
                                    <span>{workHistory[0].total_experience.months} {t.months}</span>
                                    <span>•</span>
                                    <span>{workHistory[0].total_experience.days} {t.days}</span>
                                </div>
                            </div>
                        ) : <p className="text-sm text-gray-400">{t.noHistory}</p>}
                        <div className="mt-6 pt-6 border-t border-gray-100 dark:border-slate-700 transition-colors duration-300">
                            <h4 className="text-xs font-bold text-gray-400 uppercase mb-3">{t.lastChange}</h4>
                            {workHistory.length > 0 && (
                                <div className="flex items-center gap-2 text-sm font-semibold text-[#1e3a5f] dark:text-gray-200 transition-colors duration-300">
                                    <Calendar size={16} className="text-[#c5a059]" />
                                    {formatDate(workHistory[0].date_move)}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                <div className="lg:col-span-2">
                    <div className="bg-white dark:bg-slate-800 p-6 lg:p-8 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 transition-colors duration-300">
                        <h3 className="text-sm font-extrabold text-[#1e3a5f] dark:text-white uppercase tracking-wider mb-6 flex items-center gap-2 transition-colors duration-300">
                            <Layers size={18} className="text-[#c5a059]" /> {t.history}
                        </h3>
                        <div className="relative border-l-2 border-[#1e3a5f]/10 dark:border-gray-700 ml-3 space-y-6 transition-colors duration-300">
                            {workHistory.map((item, index) => (
                                <div key={index} className="relative pl-8 group">
                                    <div className={`absolute -left-[9px] top-6 w-[18px] h-[18px] rounded-full border-4 border-white dark:border-slate-800 shadow-sm z-10 transition-colors duration-300
                                        ${index === 0 ? 'bg-[#c5a059] ring-2 ring-[#c5a059]/20' : 'bg-[#1e3a5f] dark:bg-gray-500'}
                                    `}></div>
                                    <div className={`bg-white dark:bg-slate-900 p-5 rounded-xl border relative transition-all duration-300
                                        ${index === 0 ? 'border-[#c5a059]/50 shadow-md ring-1 ring-[#c5a059]/10' : 'border-gray-200 dark:border-slate-700 group-hover:border-[#1e3a5f]/30 dark:group-hover:border-[#c5a059]/50'}
                                    `}>
                                        <div className={`absolute top-6 -left-[7px] w-3 h-3 bg-white dark:bg-slate-900 border-l border-b transform rotate-45 transition-colors duration-300
                                            ${index === 0 ? 'border-[#c5a059]/50' : 'border-gray-200 dark:border-slate-700 group-hover:border-[#1e3a5f]/30 dark:group-hover:border-[#c5a059]/50'}
                                        `}></div>
                                        <div className="flex flex-col gap-4">
                                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                                                <h4 className={`text-base lg:text-lg font-bold leading-snug transition-colors duration-300 ${index === 0 ? 'text-[#1e3a5f] dark:text-white' : 'text-gray-800 dark:text-gray-300'}`}>
                                                    {item.prof}
                                                </h4>
                                                <span className={`text-xs font-bold px-2 py-1 rounded border w-fit shrink-0 transition-colors duration-300
                                                    ${index === 0 ? 'bg-[#c5a059]/10 text-[#c5a059] border-[#c5a059]/20' : 'bg-gray-50 dark:bg-slate-800 text-gray-500 border-gray-200 dark:border-slate-600'}
                                                `}>
                                                    {formatDate(item.date_move)}
                                                </span>
                                            </div>
                                            <div className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400 font-medium transition-colors duration-300">
                                                <Building size={16} className="mt-0.5 shrink-0 text-[#1e3a5f]/60 dark:text-gray-500" />
                                                <span>{item.ent_name} | {item.dep_name}</span>
                                            </div>
                                            <div className="flex flex-wrap items-center justify-between pt-3 border-t border-gray-100 dark:border-slate-700 mt-2 transition-colors duration-300">
                                                <span className="text-sm font-bold text-gray-500 flex items-center gap-2">
                                                    <Clock size={18} className="text-[#c5a059]" /> 
                                                    {formatExperience(item.experience)}
                                                </span>
                                                {item.razryad && item.razryad !== "0" && (
                                                    <span className="bg-[#1e3a5f] dark:bg-slate-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold uppercase flex items-center gap-2 shadow-sm transition-colors duration-300">
                                                        <Star size={14} className="text-[#c5a059]" fill="#c5a059" /> 
                                                        {t.rank}: <span className="text-base font-extrabold text-[#c5a059]">{item.razryad}</span>
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* MUKOFOTLAR */}
        {activeTab === 'awards' && (
            <div className="animate-in fade-in zoom-in-95 duration-300">
                <div className="bg-white dark:bg-slate-800 p-6 lg:p-8 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 transition-colors duration-300">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-sm font-extrabold text-[#1e3a5f] dark:text-white uppercase tracking-wider flex items-center gap-2 transition-colors duration-300">
                            <Star size={18} className="text-[#c5a059]" /> {t.awardsTitle}
                        </h3>
                        <span className="bg-[#f4f7fa] dark:bg-slate-900 text-[#1e3a5f] dark:text-gray-300 text-xs font-bold px-3 py-1 rounded-full transition-colors duration-300">
                            {loadingAwards ? '...' : awards.length} {t.count}
                        </span>
                    </div>
                    {loadingAwards ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[1, 2].map(i => (
                                <div key={i} className="animate-pulse bg-gray-50 dark:bg-slate-900 rounded-xl p-4 flex gap-4 border border-gray-100 dark:border-slate-700 transition-colors duration-300">
                                    <div className="w-12 h-12 bg-gray-200 dark:bg-slate-700 rounded-full"></div>
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-3/4"></div>
                                        <div className="h-3 bg-gray-200 dark:bg-slate-700 rounded w-1/2"></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : awards.length === 0 ? (
                        <div className="text-center py-12 text-gray-400">
                            <Award size={64} className="mx-auto mb-4 opacity-10 text-[#c5a059]" />
                            <p className="text-sm">{t.noAwards}</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                            {awards.map((award, index) => (
                                <div key={index} className="group bg-white dark:bg-slate-900 hover:bg-[#fcfdfd] dark:hover:bg-slate-950 border border-gray-100 dark:border-slate-700 hover:border-[#1e3a5f]/20 dark:hover:border-[#c5a059]/50 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-[#c5a059]/5 rounded-bl-[60px] -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                                    <div className="flex items-start gap-4 relative z-10">
                                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#1e3a5f] to-[#162e4d] dark:from-slate-700 dark:to-slate-800 flex items-center justify-center shrink-0 shadow-lg text-[#c5a059]">
                                            <Award size={24} />
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1.5">
                                                <Calendar size={12} />
                                                <span className="font-medium text-[#c5a059]">{formatDate(award.date_beg)}</span>
                                            </div>
                                            <h4 className="text-base font-bold text-[#1e3a5f] dark:text-gray-200 leading-snug mb-2 group-hover:text-black dark:group-hover:text-white transition-colors duration-300">
                                                {award.awards}
                                            </h4>
                                            {award.order_awards && (
                                                <div className="bg-gray-50 dark:bg-slate-800 rounded-lg p-2.5 border border-gray-100 dark:border-slate-700 flex items-start gap-2 transition-colors duration-300">
                                                    <ScrollText size={14} className="text-gray-400 mt-0.5 shrink-0" />
                                                    <p className="text-xs text-gray-600 dark:text-gray-400 font-medium leading-relaxed transition-colors duration-300">
                                                        {award.order_awards}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        )}

        {/* HUJJATLAR TABI (ID CARD DIZAYNI) */}
        {activeTab === 'docs' && (
             <div className="animate-in fade-in zoom-in-95 duration-300 flex justify-center py-6">
                 <div className="w-[300px] h-[450px] bg-white dark:bg-slate-800 rounded-2xl shadow-2xl relative overflow-hidden flex flex-col items-center border border-gray-100 dark:border-slate-700 transition-colors duration-300">
                    <div className="absolute top-0 left-0 w-full h-24 z-0">
                        <div className="absolute top-0 left-0 w-[70%] h-16 bg-[#2d3238] rounded-br-[40px] z-20 flex items-center pl-5 gap-3 shadow-sm">
                             <div className="w-8 h-8 flex items-center justify-center">
                                <img src="/logo.png" alt="OKMK Logo" className="w-full h-full object-contain" />
                             </div>
                             <span className="text-white font-bold text-xl tracking-wider">OKMK</span>
                        </div>
                        <div className="absolute top-0 right-0 w-[60%] h-20 bg-[#c5a059] rounded-bl-[80px] z-10"></div>
                    </div>

                    <div className="mt-20 z-10 p-1 bg-white dark:bg-slate-700 shadow-md transition-colors duration-300">
                         <div className="w-32 h-40 bg-gray-200 dark:bg-slate-900 transition-colors duration-300">
                             {user.photo_base64 ? (
                                <img src={user.photo_base64} className="w-full h-full object-cover" alt="ID Photo" />
                             ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                    <User size={40} />
                                </div>
                             )}
                         </div>
                    </div>

                    <div className="mt-5 text-center z-10 flex flex-col items-center px-4 w-full">
                        <div className="flex flex-col gap-0.5">
                            {user.fio ? user.fio.split(' ').map((name, i) => (
                                <span key={i} className="text-xl font-bold text-[#1e3a5f] dark:text-white leading-tight tracking-tight transition-colors duration-300">
                                    {name}
                                </span>
                            )) : <span className="text-gray-400">{t.noName}</span>}
                        </div>
                        <p className="mt-4 text-lg font-mono text-gray-600 dark:text-gray-400 font-semibold tracking-widest transition-colors duration-300">
                            ID {user.employee_uid || "------"}
                        </p>
                    </div>

                    <div className="absolute bottom-0 w-full h-6 bg-[#c5a059]"></div>
                    <div className="absolute bottom-0 right-0 w-16 h-16 bg-[#2d3238] transform rotate-45 translate-y-10 translate-x-8 shadow-sm"></div>
                 </div>
             </div>
        )}

      </div>
    </div>
  );
};

const InfoRow = ({ icon, label, value }) => (
    <div className="flex items-start gap-3 group">
        <div className="mt-0.5 text-gray-400 group-hover:text-[#1e3a5f] dark:group-hover:text-[#c5a059] transition-colors duration-300">
            {icon}
        </div>
        <div className="flex-1 border-b border-gray-100 dark:border-slate-700 pb-2 group-last:border-0 transition-colors duration-300">
            <p className="text-[9px] uppercase font-bold text-gray-400 dark:text-gray-500 mb-0.5 tracking-wider transition-colors duration-300">{label}</p>
            <p className="text-sm lg:text-base font-bold text-[#1e3a5f] dark:text-gray-200 break-words leading-snug transition-colors duration-300">{value}</p>
        </div>
    </div>
);

export default Dashboard;