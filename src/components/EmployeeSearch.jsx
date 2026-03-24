import React, { useState, useEffect } from 'react';
import { 
  User, MapPin, Phone, Building, 
  Award, Clock, Briefcase, Layers, Calendar, Star, ScrollText, GraduationCap,
  Network, Component, Search, Loader2, AlertTriangle, X
} from 'lucide-react';
import API from '../api'; 

// --- TARJIMALAR LUG'ATI ---
const translations = {
  uz: {
    searchPlaceholder: "F.I.O yoki tabel kiriting (kamida 2 ta belgi)...",
    searchBtn: "Qidirish",
    searching: "Qidirilmoqda...",
    noResults: "Hech qanday xodim topilmadi",
    searchPrompt: "Xodimlarni F.I.O yoki tabel raqami bo'yicha izlang",
    loadingInfo: "Profil yuklanmoqda...",
    tabNumber: "Tabel Nomer",
    tabGeneral: "Umumiy ma'lumot",
    tabCareer: "Karyera",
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
    mainGroup: "Asosiy guruh",
    subGroup: "Quyi guruh",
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
    noAwards: "Hozircha qayd etilgan mukofotlar yo'q",
    noName: "Ism yo'q",
    count: "ta",
    rank: "RAZRYAD",
    noPosition: "Lavozim kiritilmagan"
  },
  ru: {
    searchPlaceholder: "Введите Ф.И.О или табель (минимум 2 символа)...",
    searchBtn: "Поиск",
    searching: "Поиск...",
    noResults: "Сотрудники не найдены",
    searchPrompt: "Ищите сотрудников по Ф.И.О или табельному номеру",
    loadingInfo: "Загрузка профиля...",
    tabNumber: "Табельный номер",
    tabGeneral: "Общая информация",
    tabCareer: "Карьера",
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
    mainGroup: "Основная группа",
    subGroup: "Подгруппа",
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
    noAwards: "Нет зарегистрированных наград",
    noName: "Имя не указано",
    count: "шт.",
    rank: "РАЗРЯД",
    noPosition: "Должность не указана"
  }
};

const EmployeeSearch = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  
  const [selectedUser, setSelectedUser] = useState(null);
  const [workHistory, setWorkHistory] = useState([]);
  const [awards, setAwards] = useState([]); 
  
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [loadingAwards, setLoadingAwards] = useState(false); 
  
  const [activeTab, setActiveTab] = useState('general');
  const [errorMsg, setErrorMsg] = useState('');

  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang] || translations['uz'];
  const apiLang = currentLang === 'uz' ? 'oz' : currentLang;

  // 1️⃣ QIDIRUV (Ro'yxatni olish)
  const handleSearch = async (e) => {
      e?.preventDefault();
      if (searchQuery.trim().length < 2) return;

      setIsSearching(true);
      setHasSearched(true);
      setErrorMsg('');
      setSelectedUser(null);

      try {
          const res = await API.get(`/search-persons/list?q=${encodeURIComponent(searchQuery.trim())}`, { 
              headers: { 'lang': apiLang } 
          });
          setSearchResults(res.data || []);
      } catch (error) {
          handleApiError(error);
          setSearchResults([]);
      } finally {
          setIsSearching(false);
      }
  };

  const handleApiError = (error) => {
      if (error.response && error.response.data && error.response.data.detail) {
          setErrorMsg(error.response.data.detail);
      } else {
          setErrorMsg("Xatolik yuz berdi. Iltimos qaytadan urinib ko'ring.");
      }
      setTimeout(() => setErrorMsg(''), 5000);
  };

  // 2️⃣ PROFIL MA'LUMOTLARI
  const handleUserSelect = async (targetId) => {
      setLoadingProfile(true);
      setErrorMsg('');
      setWorkHistory([]);
      setAwards([]);
      setActiveTab('general');

      try {
          const res = await API.get(`/search-persons/${targetId}/info`, { 
              headers: { 'lang': apiLang } 
          });
          setSelectedUser(res.data);
          setSearchResults([]); 
          setSearchQuery('');
          setHasSearched(false);
      } catch (error) {
          handleApiError(error);
      } finally {
          setLoadingProfile(false);
      }
  };

  // 3️⃣ ISH TARIXI
  useEffect(() => {
    if (activeTab === 'career' && selectedUser && workHistory.length === 0) {
      const fetchHistory = async () => {
        setLoadingHistory(true);
        try {
          const res = await API.get(`/search-persons/${selectedUser.id_mb_user}/work_history`, { 
              headers: { 'lang': apiLang } 
          });
          setWorkHistory(res.data || []);
        } catch (error) {
          handleApiError(error);
        } finally {
          setLoadingHistory(false);
        }
      };
      fetchHistory();
    }
  }, [activeTab, selectedUser, apiLang]);

  // 4️⃣ MUKOFOTLAR
  useEffect(() => {
    if (activeTab === 'awards' && selectedUser && awards.length === 0) {
      const fetchAwards = async () => {
        setLoadingAwards(true);
        try {
          const res = await API.get(`/search-persons/${selectedUser.id_mb_user}/awards`, { 
              headers: { 'lang': apiLang } 
          });
          setAwards(res.data || []);
        } catch (error) {
          handleApiError(error);
        } finally {
          setLoadingAwards(false);
        }
      };
      fetchAwards();
    }
  }, [activeTab, selectedUser, apiLang]);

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

  return (
    <div className="h-full overflow-y-auto bg-[#f4f7fa] dark:bg-[#0b1120] p-3 lg:p-6 font-sans transition-colors duration-300">
      
      <div className="max-w-6xl mx-auto pb-16 relative">
        
        {errorMsg && (
            <div className="fixed top-24 left-1/2 transform -translate-x-1/2 z-[200] animate-in slide-in-from-top-4 duration-300 fade-in w-full max-w-md px-4">
                <div className="bg-red-50 dark:bg-red-900/40 border border-red-200 dark:border-red-800 p-4 rounded-2xl shadow-xl flex items-start gap-3">
                    <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={20} />
                    <p className="text-red-700 dark:text-red-300 text-sm font-bold flex-1 leading-snug">{errorMsg}</p>
                    <button onClick={() => setErrorMsg('')} className="text-red-400 hover:text-red-600 transition-colors">
                        <X size={18} />
                    </button>
                </div>
            </div>
        )}

        {/* QIDIRUV PANELI */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-200 dark:border-slate-700 p-2 sm:p-3 mb-6 flex flex-col sm:flex-row gap-2 sticky top-0 z-50">
            <form onSubmit={handleSearch} className="flex-1 flex items-center gap-2 relative w-full">
                <Search className="absolute left-4 text-gray-400" size={20} />
                <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full bg-gray-50 dark:bg-slate-900 border border-transparent focus:border-[#c5a059] rounded-2xl pl-12 pr-10 py-3 sm:py-4 text-[#1e3a5f] dark:text-white font-medium outline-none transition-colors"
                />
                {searchQuery && (
                    <button type="button" onClick={() => {setSearchQuery(''); setSearchResults([]); setHasSearched(false);}} className="absolute right-4 text-gray-400 hover:text-red-500 transition-colors">
                        <X size={18} />
                    </button>
                )}
            </form>
            <button 
                onClick={handleSearch}
                disabled={isSearching || searchQuery.trim().length < 2}
                className="bg-[#1e3a5f] dark:bg-[#c5a059] text-white px-6 py-3 sm:py-4 rounded-2xl font-bold uppercase tracking-wider disabled:opacity-50 flex items-center justify-center gap-2 transition-all hover:opacity-90 active:scale-95"
            >
                {isSearching ? <Loader2 size={20} className="animate-spin" /> : <Search size={20} />}
                <span className="hidden sm:inline">{t.searchBtn}</span>
            </button>
        </div>

        {/* QIDIRUV NATIJALARI RO'YXATI */}
        {searchResults.length > 0 && !selectedUser && (
            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden mb-6 animate-in fade-in zoom-in-95">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-gray-100 dark:bg-slate-700">
                    {searchResults.map((user) => (
                        <div 
                            key={user.id_mb_user} 
                            onClick={() => handleUserSelect(user.id_mb_user)}
                            className="bg-white dark:bg-slate-800 p-4 hover:bg-blue-50 dark:hover:bg-slate-700 cursor-pointer transition-colors flex flex-col gap-1 border-b border-gray-100 dark:border-slate-700/50 group"
                        >
                            <p className="font-extrabold text-[#1e3a5f] dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                {user.fio}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                                {/* Qidiruv ro'yxatida tabel chiqishi uchun user.tabel ishlatildi */}
                                <span className="bg-gray-100 dark:bg-slate-900 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded">Tab: {user.tabel}</span>
                                <span className="text-gray-500 line-clamp-1">{user.prof}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {hasSearched && searchResults.length === 0 && !isSearching && !selectedUser && (
            <div className="text-center py-16 bg-white dark:bg-slate-800 rounded-3xl border border-gray-200 dark:border-slate-700 text-gray-400">
                <User size={48} className="mx-auto mb-4 opacity-20" />
                <p className="font-bold">{t.noResults}</p>
            </div>
        )}

        {!hasSearched && !selectedUser && !loadingProfile && (
            <div className="text-center py-20 text-gray-400 opacity-60">
                <Search size={64} className="mx-auto mb-4" />
                <p className="font-bold uppercase tracking-widest">{t.searchPrompt}</p>
            </div>
        )}

        {loadingProfile && (
            <div className="flex flex-col items-center justify-center py-20 text-[#1e3a5f] dark:text-[#c5a059]">
                <Loader2 size={40} className="animate-spin mb-4" />
                <p className="font-bold animate-pulse">{t.loadingInfo}</p>
            </div>
        )}

        {/* PROFIL MA'LUMOTLARI */}
        {selectedUser && !loadingProfile && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden mb-4 relative transition-colors duration-300">
                <div className="h-28 lg:h-36 bg-[#1e3a5f] dark:bg-[#152a45] relative transition-colors duration-300">
                    <div className="absolute top-0 right-0 w-36 h-36 bg-white/5 rounded-full -mr-10 -mt-10 blur-2xl"></div>
                    <div className="absolute bottom-0 left-0 w-28 h-28 bg-[#c5a059]/20 rounded-full -ml-10 -mb-10 blur-xl"></div>
                </div>

                <div className="px-5 pb-5 lg:px-8 lg:pb-6 relative">
                    <div className="flex flex-col lg:flex-row items-center lg:items-end gap-4 lg:gap-6 -mt-12 lg:-mt-14 mb-4">
                        <div className="relative shrink-0 flex flex-col items-center group">
                            <div className="w-24 h-24 lg:w-32 lg:h-32 rounded-full border-4 border-white dark:border-slate-800 shadow-xl overflow-hidden bg-gray-100 dark:bg-slate-700 relative z-10 transition-colors duration-300">
                                 {selectedUser.photo_base64 ? (
                                    <img src={selectedUser.photo_base64} alt="User" className="w-full h-full object-cover" />
                                 ) : (
                                    <div className="w-full h-full bg-gray-200 dark:bg-slate-700 flex items-center justify-center text-gray-400 dark:text-gray-500 transition-colors duration-300">
                                        <User size={40} />
                                    </div>
                                 )}
                            </div>
                                <div className="lg:hidden absolute -bottom-4 left-1/2 transform -translate-x-1/2 z-30">
                                    <div className="bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 px-4 py-1.5 rounded-xl shadow-lg flex flex-col items-center justify-center min-w-[80px] transition-colors duration-300">
                                        <span className="text-base font-black text-[#1e3a5f] dark:text-white leading-none">
                                            {/* O'ZGARISH: tab_num ishlatildi */}
                                            {selectedUser.tab_num || "---"}
                                        </span>
                                    </div>
                                </div>
                            <div className="absolute bottom-4 right-1 lg:bottom-2 lg:right-2 bg-green-500 w-4 h-4 rounded-full border-2 border-white dark:border-slate-800 z-20 hidden lg:block transition-colors duration-300" title={t.active}></div>
                        </div>

                        <div className="flex-1 text-center lg:text-left mb-2 lg:mb-2 w-full mt-5 lg:mt-0">
                            <h1 className="text-xl lg:text-2xl font-extrabold text-[#1e3a5f] dark:text-white leading-tight mb-1 transition-colors duration-300">
                                {selectedUser.fio}
                            </h1>
                            <p className="text-xs lg:text-sm font-bold text-[#c5a059] uppercase tracking-wide mb-3 lg:mb-0">
                                {selectedUser.prof || t.noPosition}
                            </p>
                        </div>

                        <div className="hidden lg:flex mb-4">
                            <div className="bg-[#f4f7fa] dark:bg-slate-900 border border-[#1e3a5f]/10 dark:border-slate-700 rounded-xl p-3 min-w-[120px] flex flex-col items-center justify-center shadow-sm transition-colors duration-300">
                                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">{t.tabNumber}</span>
                                <span className="text-xl font-mono font-black text-[#1e3a5f] dark:text-gray-200 tracking-widest transition-colors duration-300">
                                    {/* O'ZGARISH: tab_num ishlatildi */}
                                    {selectedUser.tab_num || "---"}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-2 border-t border-gray-100 dark:border-slate-700 pt-4 overflow-x-auto transition-colors duration-300">
                        {[
                            { id: 'general', label: t.tabGeneral },
                            { id: 'career', label: t.tabCareer },
                            { id: 'awards', label: t.tabAwards }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`py-2 px-6 rounded-lg text-[11px] lg:text-xs font-bold transition-all text-center border whitespace-nowrap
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

            {/* TABLAR MANTIQI */}
            {activeTab === 'general' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5 animate-in fade-in zoom-in-95 duration-300">
                    <div className="bg-white dark:bg-slate-800 p-5 lg:p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 transition-colors duration-300">
                        <h3 className="text-xs lg:text-sm font-extrabold text-[#1e3a5f] dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2 transition-colors duration-300">
                            <User size={18} className="text-[#c5a059]" /> {t.personalInfo}
                        </h3>
                        <div className="space-y-3">
                            <InfoRow icon={<Calendar size={16}/>} label={t.birthDate} value={formatDate(selectedUser.born_date)} />
                            <InfoRow icon={<GraduationCap size={16}/>} label={t.education} value={selectedUser.educ || t.noEduc} />
                            <InfoRow icon={<Phone size={16}/>} label={t.phone} value={selectedUser.phone || "---"} />
                            <InfoRow icon={<MapPin size={16}/>} label={t.address} value={selectedUser.address || "---"} />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-800 p-5 lg:p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 transition-colors duration-300">
                        <h3 className="text-xs lg:text-sm font-extrabold text-[#1e3a5f] dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2 transition-colors duration-300">
                            <Building size={18} className="text-[#c5a059]" /> {t.structure}
                        </h3>
                        <div className="space-y-3">
                            <InfoRow icon={<MapPin size={16}/>} label={t.enterprise} value={selectedUser.ent_name || "---"} />
                            <InfoRow icon={<Building size={16}/>} label={t.department} value={selectedUser.dep_name || "---"} />
                            {selectedUser.main_group_name && <InfoRow icon={<Network size={16}/>} label={t.mainGroup} value={selectedUser.main_group_name} />}
                            {selectedUser.sub_group_name && <InfoRow icon={<Component size={16}/>} label={t.subGroup} value={selectedUser.sub_group_name} />}
                            <InfoRow icon={<Briefcase size={16}/>} label={t.profession} value={selectedUser.prof} />
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'career' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6 animate-in fade-in zoom-in-95 duration-300">
                    <div className="lg:col-span-1">
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 sticky top-24 transition-colors duration-300">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-3 bg-[#1e3a5f]/10 dark:bg-[#c5a059]/10 rounded-xl text-[#1e3a5f] dark:text-[#c5a059]">
                                    <Briefcase size={24} />
                                </div>
                                <div>
                                    <h3 className="text-sm font-bold text-[#1e3a5f] dark:text-white uppercase">{t.totalExp}</h3>
                                    <p className="text-xs text-gray-400">{t.byEnterprise}</p>
                                </div>
                            </div>
                            {loadingHistory ? (
                                <div className="animate-pulse h-16 bg-gray-100 dark:bg-slate-700 rounded-xl w-full"></div>
                            ) : workHistory.length > 0 ? (
                                <div className="bg-[#f4f7fa] dark:bg-slate-900 p-4 rounded-xl text-center border border-gray-100 dark:border-slate-700">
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
                        </div>
                    </div>
                    <div className="lg:col-span-2">
                        <div className="bg-white dark:bg-slate-800 p-6 lg:p-8 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 transition-colors duration-300">
                            <h3 className="text-sm font-extrabold text-[#1e3a5f] dark:text-white uppercase tracking-wider mb-6 flex items-center gap-2">
                                <Layers size={18} className="text-[#c5a059]" /> {t.history}
                            </h3>
                            {loadingHistory ? (
                                <div className="space-y-4">
                                    {[1,2,3].map(i => <div key={i} className="animate-pulse h-20 bg-gray-100 dark:bg-slate-700 rounded-xl"></div>)}
                                </div>
                            ) : workHistory.length === 0 ? (
                                <p className="text-gray-400">{t.noHistory}</p>
                            ) : (
                                <div className="relative border-l-2 border-[#1e3a5f]/10 dark:border-gray-700 ml-3 space-y-6 transition-colors duration-300">
                                    {workHistory.map((item, index) => (
                                        <div key={index} className="relative pl-8 group">
                                            <div className={`absolute -left-[9px] top-6 w-[18px] h-[18px] rounded-full border-4 border-white dark:border-slate-800 shadow-sm z-10 
                                                ${index === 0 ? 'bg-[#c5a059] ring-2 ring-[#c5a059]/20' : 'bg-[#1e3a5f] dark:bg-gray-500'}
                                            `}></div>
                                            <div className={`bg-white dark:bg-slate-900 p-5 rounded-xl border transition-all 
                                                ${index === 0 ? 'border-[#c5a059]/50 shadow-md ring-1 ring-[#c5a059]/10' : 'border-gray-200 dark:border-slate-700'}
                                            `}>
                                                <div className="flex flex-col gap-4">
                                                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                                                        <h4 className={`text-base lg:text-lg font-bold leading-snug ${index === 0 ? 'text-[#1e3a5f] dark:text-white' : 'text-gray-800 dark:text-gray-300'}`}>{item.prof}</h4>
                                                        <span className="text-xs font-bold px-2 py-1 rounded border w-fit shrink-0 bg-gray-50 dark:bg-slate-800 text-gray-500">{formatDate(item.date_move)}</span>
                                                    </div>
                                                    <div className="text-xs text-gray-600 dark:text-gray-400 font-medium">
                                                        <Building size={16} className="inline mr-1 opacity-60" /> {item.ent_name} | {item.dep_name}
                                                    </div>
                                                    <div className="flex flex-wrap items-center justify-between pt-3 border-t border-gray-100 dark:border-slate-700">
                                                        <span className="text-sm font-bold text-gray-500 flex items-center gap-2"><Clock size={18} className="text-[#c5a059]" /> {formatExperience(item.experience)}</span>
                                                        {item.razryad && item.razryad !== "0" && (
                                                            <span className="bg-[#1e3a5f] dark:bg-slate-700 text-white px-3 py-1.5 rounded-lg text-xs font-bold uppercase flex items-center gap-2"><Star size={14} className="text-[#c5a059]" fill="#c5a059" /> {t.rank}: {item.razryad}</span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'awards' && (
                <div className="animate-in fade-in zoom-in-95 duration-300">
                    <div className="bg-white dark:bg-slate-800 p-6 lg:p-8 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 transition-colors duration-300">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-sm font-extrabold text-[#1e3a5f] dark:text-white uppercase tracking-wider flex items-center gap-2"><Star size={18} className="text-[#c5a059]" /> {t.awardsTitle}</h3>
                            <span className="bg-[#f4f7fa] dark:bg-slate-900 text-[#1e3a5f] dark:text-gray-300 text-xs font-bold px-3 py-1 rounded-full">{awards.length} {t.count}</span>
                        </div>
                        {loadingAwards ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {[1, 2].map(i => <div key={i} className="animate-pulse h-24 bg-gray-50 dark:bg-slate-900 rounded-xl"></div>)}
                            </div>
                        ) : awards.length === 0 ? (
                            <div className="text-center py-12 text-gray-400">
                                <Award size={64} className="mx-auto mb-4 opacity-10 text-[#c5a059]" />
                                <p className="text-sm">{t.noAwards}</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
                                {awards.map((award, index) => (
                                    <div key={index} className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-700 rounded-2xl p-5 shadow-sm">
                                        <div className="flex items-start gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-[#1e3a5f] flex items-center justify-center shrink-0 shadow-lg text-[#c5a059]"><Award size={24} /></div>
                                            <div className="flex-1">
                                                <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-1.5 font-medium"><Calendar size={12} /> {formatDate(award.date_beg)}</div>
                                                <h4 className="text-base font-bold text-[#1e3a5f] dark:text-gray-200 leading-snug mb-2">{award.awards}</h4>
                                                {award.order_awards && <p className="text-xs text-gray-600 dark:text-gray-400 font-medium leading-relaxed bg-gray-50 dark:bg-slate-800 p-2 rounded-lg">{award.order_awards}</p>}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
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
            <p className="text-[9px] uppercase font-bold text-gray-400 dark:text-gray-500 mb-0.5 tracking-wider">{label}</p>
            <p className="text-sm lg:text-base font-bold text-[#1e3a5f] dark:text-gray-200 break-words leading-snug">{value}</p>
        </div>
    </div>
);

export default EmployeeSearch;