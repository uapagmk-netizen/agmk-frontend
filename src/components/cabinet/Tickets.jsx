import React, { useEffect, useState } from 'react';
import {
  Calendar, Utensils, AlertCircle, HeartPulse, Milk, Wallet,
  TrendingUp, TrendingDown, FileText, Clock // Clock import qilindi
} from 'lucide-react';
import API from '../../api';

// --- TARJIMALAR LUG'ATI ---
const translations = {
  uz: {
    chooseYear: "Yilni tanlang",
    loading: "Yuklanmoqda...",
    monthlyReport: "Oylar bo'yicha hisobot",
    noDataYear: "Bu yil uchun ma'lumot yo'q",
    noData: "Ma'lumot topilmadi",
    noTickets: "Ushbu oyda talon ishlatilmagan",
    unlimited: "Limit belgilanmagan",
    statsTitle: "Talonlardan foydalanish statistikasi",
    totalLimit: "Jami Limit",
    totalUsed: "Ishlatildi",
    totalRem: "Qoldi",
    detailedReport: "Batafsil ro'yxat",
    count: "ta",
    tableDate: "Sana",
    tableLocation: "Oshxona / Joy",
    tableAmount: "Soni",
    months: {
      1: "Yanvar", 2: "Fevral", 3: "Mart", 4: "Aprel", 5: "May", 6: "Iyun",
      7: "Iyul", 8: "Avgust", 9: "Sentyabr", 10: "Oktyabr", 11: "Noyabr", 12: "Dekabr"
    }
  },
  ru: {
    chooseYear: "Выберите год",
    loading: "Загрузка...",
    monthlyReport: "Ежемесячный отчет",
    noDataYear: "Нет данных за этот год",
    noData: "Данные не найдены",
    noTickets: "В этом месяце талоны не использовались",
    unlimited: "Лимит не установлен",
    statsTitle: "Статистика использования талонов",
    totalLimit: "Общий лимит",
    totalUsed: "Использовано",
    totalRem: "Остаток",
    detailedReport: "Подробный список",
    count: "шт",
    tableDate: "Дата",
    tableLocation: "Столовая / Место",
    tableAmount: "Кол-во",
    months: {
      1: "Январь", 2: "Февраль", 3: "Март", 4: "Апрель", 5: "Май", 6: "Июнь",
      7: "Июль", 8: "Август", 9: "Сентябрь", 10: "Октябрь", 11: "Ноябрь", 12: "Декабрь"
    }
  },
  en: {
    chooseYear: "Select year",
    loading: "Loading...",
    monthlyReport: "Monthly report",
    noDataYear: "No data for this year",
    noData: "No data found",
    noTickets: "No tickets used this month",
    unlimited: "No limit set",
    statsTitle: "Ticket usage statistics",
    totalLimit: "Total Limit",
    totalUsed: "Used",
    totalRem: "Remaining",
    detailedReport: "Detailed list",
    count: "pcs",
    tableDate: "Date",
    tableLocation: "Canteen / Location",
    tableAmount: "Amount",
    months: {
      1: "January", 2: "February", 3: "March", 4: "April", 5: "May", 6: "June",
      7: "July", 8: "August", 9: "September", 10: "October", 11: "November", 12: "December"
    }
  }
};

const Tickets = () => {
  // --- STATE ---
  const [availableYearsData, setAvailableYearsData] = useState([]);
  const [selectedYear, setSelectedYear] = useState(null);
  const [activeMonthId, setActiveMonthId] = useState(null);

  const [detailData, setDetailData] = useState([]);
  const [loadingSummary, setLoadingSummary] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // --- TILNI ANIQLASH ---
  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang];
  const apiLang = currentLang === 'uz' ? 'oz' : currentLang;

  const formatDate = (dateString) => {
      if (!dateString) return "";
      const parts = dateString.split('.');
      if (parts.length === 3) {
          return `${parts[2]}.${parts[1]}.${parts[0]}`;
      }
      return dateString;
  };

  // --- API LOAD ---
  useEffect(() => {
    const fetchAllData = async () => {
      setLoadingSummary(true);
      try {
        const res = await API.get(`/profile/tickets`, { headers: { 'lang': apiLang } });
       
        if (res.data && res.data.years && res.data.years.length > 0) {
            const sortedYears = res.data.years.sort((a, b) => b.year - a.year);
            setAvailableYearsData(sortedYears);

            const latestYearObj = sortedYears[0];
            setSelectedYear(latestYearObj.year);

            if (latestYearObj.months && latestYearObj.months.length > 0) {
                const sortedMonths = latestYearObj.months.sort((a, b) => b.month - a.month);
                setActiveMonthId(sortedMonths[0].month);
            }
        } else {
            setAvailableYearsData([]);
        }
      } catch (err) {
        console.error("Summary Error:", err);
      } finally {
        setLoadingSummary(false);
      }
    };
    fetchAllData();
  }, [apiLang]);

  // --- AUTO SELECT MONTH ---
  useEffect(() => {
      if (!selectedYear || availableYearsData.length === 0) return;
      const yearData = availableYearsData.find(y => y.year === selectedYear);
      if (yearData && yearData.months && yearData.months.length > 0) {
          const monthExists = yearData.months.find(m => m.month === activeMonthId);
          if (!monthExists) {
              const sortedMonths = [...yearData.months].sort((a, b) => b.month - a.month);
              setActiveMonthId(sortedMonths[0].month);
          }
      }
  }, [selectedYear, availableYearsData, activeMonthId]);

  // --- FETCH DETAILS ---
  useEffect(() => {
    if (!selectedYear || !activeMonthId) return;
    const fetchUsage = async () => {
      setLoadingDetail(true);
      setDetailData([]);
      try {
        const res = await API.get(`/profile/tickets/usage?year=${selectedYear}&month=${activeMonthId}`, { headers: { 'lang': apiLang } });
        if (res.data && res.data.data) {
            // O'ZGARISH AYNAN SHU YERDA: API formatiga moslashtirildi
            const parsed = res.data.data.map(item => {
                return {
                    location: item.room_name,
                    count: item.count,
                    date: item.date_meal,
                    time: item.time_meal, // Vaqt ma'lumoti
                    type: item.ticket_type
                };
            });
            parsed.sort((a, b) => new Date(b.date) - new Date(a.date));
            setDetailData(parsed);
        } else {
            setDetailData([]);
        }
      } catch (err) {
        console.error("Usage Error:", err);
      } finally {
        setLoadingDetail(false);
      }
    };
    fetchUsage();
  }, [selectedYear, activeMonthId, apiLang]);

  const currentYearData = availableYearsData.find(y => y.year === selectedYear);
  const sortedMonths = currentYearData ? [...currentYearData.months].sort((a, b) => b.month - a.month) : [];
  const activeMonthSummary = sortedMonths.find(m => m.month === activeMonthId);

  // --- HELPERS ---
  const detectType = (loc) => {
      if (loc.toLowerCase().includes('sut') || loc.toLowerCase().includes('moloko')) return 'MT';
      if (loc.toLowerCase().includes('davolash') || loc.toLowerCase().includes('lpp')) return 'LPP';
      return 'BP';
  };

  const getStats = (m) => {
      if (!m) return null;
      const types = [
        { key: 'bp', label: 'BP', limit: m.bp_limit, used: m.bp_use, rem: m.bp_remaining },
        { key: 'lpp', label: 'LPP', limit: m.lpp_limit, used: m.lpp_use, rem: m.lpp_remaining },
        { key: 'mt', label: 'MT', limit: m.mt_limit, used: m.mt_use, rem: m.mt_remaining },
      ];
      const activeTypes = types.filter(t => t.limit > 0);
      const totalLimit = activeTypes.reduce((acc, cur) => acc + cur.limit, 0);
      const totalUsed = activeTypes.reduce((acc, cur) => acc + cur.used, 0);
      const totalRem = activeTypes.reduce((acc, cur) => acc + cur.rem, 0);
      return { totalLimit, totalUsed, totalRem, activeTypes };
  };

  const stats = getStats(activeMonthSummary);

  const getTicketTypeDisplay = (typeString) => {
      const normalizedType = typeString ? typeString.toLowerCase() : "";
      if (normalizedType.includes("lpp") || normalizedType.includes("лпп")) {
          return { label: "LPP", color: "text-green-600 bg-green-50 dark:bg-green-900/30 dark:text-green-400", icon: HeartPulse };
      } else if (normalizedType.includes("mt") || normalizedType.includes("мт") || normalizedType.includes("moloko") || normalizedType.includes("sut")) {
          return { label: "MT", color: "text-amber-600 bg-amber-50 dark:bg-amber-900/30 dark:text-amber-400", icon: Milk };
      } else {
          return { label: "BP", color: "text-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:text-blue-400", icon: Utensils };
      }
  };

  const renderProgressBar = (label, limit, used, isActive) => {
      if (!limit || limit === 0) return null;
      const percent = (used / limit) * 100;
      return (
          <div className="mb-2 last:mb-0 transition-colors duration-300">
              <div className="flex justify-between text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 mb-1 transition-colors duration-300">
                  <span>{label}</span>
                  <span className={isActive ? 'text-[#1e3a5f] dark:text-[#c5a059]' : ''}>{used} / {limit}</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden transition-colors duration-300">
                  <div
                      className={`h-full rounded-full transition-all duration-500 ${percent >= 100 ? 'bg-[#c5a059]' : 'bg-[#1e3a5f] dark:bg-white'}`}
                      style={{ width: `${Math.min(percent, 100)}%` }}
                  ></div>
              </div>
          </div>
      );
  };

  return (
    // DIQQAT: Sizning asl kodingizdagi balandlik/joylashuv qoldirildi
    <div className="flex flex-col lg:flex-row h-full w-full bg-[#f4f7fa] dark:bg-[#0b1120] transition-colors duration-300">
     
      {/* -------------------------------------------
         1. O'NG TOMON: SIDEBAR (YIL VA OYLAR)
      -------------------------------------------- */}
      <div className="order-1 lg:order-2 w-full lg:w-[350px] bg-white dark:bg-slate-800 border-b lg:border-b-0 lg:border-l border-gray-200 dark:border-slate-700 flex flex-col shrink-0 h-auto lg:h-full shadow-lg z-10 transition-colors duration-300">
         
         {/* YIL TANLASH */}
         <div className="p-4 lg:p-6 border-b border-gray-100 dark:border-slate-700 transition-colors duration-300">
            <h3 className="text-[10px] lg:text-xs font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">{t.chooseYear}</h3>
           
            {loadingSummary && availableYearsData.length === 0 ? (
                <div className="text-xs text-gray-400 text-center py-2">{t.loading}</div>
            ) : (
                <div className="flex bg-gray-100 dark:bg-slate-900 p-1.5 rounded-xl overflow-x-auto transition-colors duration-300">
                    {availableYearsData.map(item => (
                        <button
                            key={item.year}
                            onClick={() => setSelectedYear(item.year)}
                            className={`flex-1 min-w-[60px] py-2 text-sm font-bold rounded-lg transition-all shadow-sm
                                ${selectedYear === item.year
                                    ? 'bg-[#1e3a5f] dark:bg-[#c5a059] text-white'
                                    : 'bg-transparent text-gray-500 dark:text-gray-400 hover:bg-white dark:hover:bg-slate-800'}
                            `}
                        >
                            {item.year}
                        </button>
                    ))}
                </div>
            )}
         </div>

         {/* OYLAR RO'YXATI */}
         <div className="flex-1 overflow-y-auto p-4 bg-gray-50/30 dark:bg-slate-800/50 max-h-[250px] lg:max-h-none transition-colors duration-300 custom-scrollbar">
            <h3 className="text-[10px] lg:text-xs font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3 px-2">{t.monthlyReport}</h3>
           
            {sortedMonths.length === 0 && !loadingSummary && (
                <p className="text-xs text-gray-400 text-center py-4">{t.noDataYear}</p>
            )}

            <div className="flex flex-row lg:flex-col gap-3 overflow-x-auto lg:overflow-x-hidden pb-2 lg:pb-0">
                {sortedMonths.map((m) => {
                    const isActive = m.month === activeMonthId;
                    return (
                        <div
                            key={m.month}
                            onClick={() => setActiveMonthId(m.month)}
                            className={`
                                p-3 lg:p-4 rounded-xl cursor-pointer transition-all border relative min-w-[240px] lg:min-w-0 flex flex-col gap-2
                                ${isActive
                                    ? 'bg-white dark:bg-slate-900 border-[#1e3a5f] dark:border-[#c5a059] shadow-md'
                                    : 'bg-white dark:bg-slate-800 border-transparent hover:border-gray-200 dark:hover:border-slate-600 shadow-sm'}
                            `}
                        >
                            <div className="flex justify-between items-center pb-2 border-b border-dashed border-gray-100 dark:border-slate-700 mb-1 transition-colors duration-300">
                                <span className={`font-bold text-sm ${isActive ? 'text-[#1e3a5f] dark:text-[#c5a059]' : 'text-gray-700 dark:text-gray-300'}`}>
                                    {t.months[m.month]}
                                </span>
                                {isActive && <div className="w-2.5 h-2.5 rounded-full bg-[#c5a059]"></div>}
                            </div>

                            <div className="space-y-2">
                                {renderProgressBar("BP", m.bp_limit, m.bp_use, isActive)}
                                {renderProgressBar("LPP", m.lpp_limit, m.lpp_use, isActive)}
                                {renderProgressBar("MT", m.mt_limit, m.mt_use, isActive)}
                               
                                {(!m.bp_limit && !m.lpp_limit && !m.mt_limit) && (
                                    <p className="text-[10px] text-gray-400 italic">{t.unlimited}</p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
         </div>
      </div>

      {/* -------------------------------------------
         2. ASOSIY MA'LUMOTLAR (CHAP/O'RTA QISM)
      -------------------------------------------- */}
      <div className="order-2 lg:order-1 flex-1 p-4 lg:p-10 overflow-y-auto h-full relative custom-scrollbar">
         
         {activeMonthSummary && stats ? (
             <div className="max-w-5xl mx-auto pb-20">
                 {/* Header Sarlavha */}
                 <div className="flex items-center gap-4 mb-6 lg:mb-8 mt-2 lg:mt-0">
                     <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl shadow-sm transition-colors duration-300">
                        <Calendar className="text-[#c5a059]" size={28} />
                     </div>
                     <div>
                         <h2 className="text-2xl lg:text-3xl font-bold text-[#1e3a5f] dark:text-white transition-colors duration-300">
                            {activeMonthId ? t.months[activeMonthId] : '...'} {selectedYear}
                         </h2>
                         <p className="text-gray-500 dark:text-gray-400 text-sm transition-colors duration-300">{t.statsTitle}</p>
                     </div>
                 </div>

                 {/* 3 TA KARTA */}
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                     
                     {/* Limit Kartasi */}
                     <div className="bg-[#1e3a5f] dark:bg-slate-800 p-5 lg:p-6 rounded-2xl shadow-xl relative overflow-hidden group transition-colors duration-300">
                         <div className="relative z-10">
                             <span className="text-[10px] font-bold text-white/60 dark:text-gray-400 uppercase tracking-wider block mb-2">{t.totalLimit}</span>
                             <span className="text-xl lg:text-2xl font-bold text-white block truncate">{stats.totalLimit}</span>
                             
                             <div className="mt-2 text-[10px] text-white/70 dark:text-gray-400">
                                 {stats.activeTypes.map(t => (
                                     <span key={t.key} className="mr-2">{t.label}: {t.limit}</span>
                                 ))}
                             </div>
                         </div>
                         <Calendar className="absolute bottom-4 right-4 text-white/10 dark:text-white/5 group-hover:scale-110 transition" size={50} />
                     </div>

                     {/* Ishlatildi Kartasi */}
                     <div className="bg-[#1e3a5f] dark:bg-slate-800 p-5 lg:p-6 rounded-2xl shadow-xl relative overflow-hidden group transition-colors duration-300">
                         <div className="relative z-10">
                             <span className="text-[10px] font-bold text-white/60 dark:text-gray-400 uppercase tracking-wider block mb-2">{t.totalUsed}</span>
                             <span className="text-xl lg:text-2xl font-bold text-amber-400 block truncate">{stats.totalUsed}</span>
                             
                             <div className="mt-2 text-[10px] text-white/70 dark:text-gray-400">
                                 {stats.activeTypes.map(t => (
                                     <span key={t.key} className="mr-2">{t.label}: {t.used}</span>
                                 ))}
                             </div>
                         </div>
                         <TrendingDown className="absolute bottom-4 right-4 text-white/10 dark:text-white/5 group-hover:scale-110 transition" size={50} />
                     </div>

                     {/* Qoldi Kartasi */}
                     <div className="bg-[#1e3a5f] dark:bg-slate-900 p-5 lg:p-6 rounded-2xl shadow-xl relative overflow-hidden border-b-4 border-[#c5a059] group transition-colors duration-300">
                         <div className="relative z-10">
                             <span className="text-[10px] font-bold text-[#c5a059] uppercase tracking-wider block mb-2">{t.totalRem}</span>
                             <span className="text-2xl lg:text-3xl font-extrabold text-green-400 block truncate">{stats.totalRem}</span>
                             
                             <div className="mt-2 text-[10px] text-white/70 dark:text-gray-400">
                                 {stats.activeTypes.map(t => (
                                     <span key={t.key} className="mr-2">{t.label}: {t.rem}</span>
                                 ))}
                             </div>
                         </div>
                         <Wallet className="absolute bottom-4 right-4 text-white/10 dark:text-white/5 group-hover:scale-110 transition" size={50} />
                     </div>
                 </div>

                 {/* JADVAL */}
                 <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors duration-300">
                     <div className="px-4 lg:px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-gray-50/50 dark:bg-slate-900/50 transition-colors duration-300">
                         <h3 className="font-bold text-[#1e3a5f] dark:text-white flex items-center gap-2 text-sm lg:text-base">
                             <FileText size={18}/> {t.detailedReport}
                         </h3>
                         <span className="bg-[#1e3a5f] dark:bg-[#c5a059] text-white text-[10px] lg:text-xs font-bold px-2 lg:px-3 py-1 rounded-full transition-colors duration-300">
                             {detailData.length} {t.count}
                         </span>
                     </div>

                     {loadingDetail ? (
                         <div className="flex flex-col items-center justify-center h-40 md:h-64 text-gray-400 dark:text-gray-500">
                             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-current mb-2"></div>
                             <p>{t.loading}</p>
                         </div>
                     ) : detailData.length === 0 ? (
                         <div className="flex flex-col items-center justify-center h-40 md:h-64 text-gray-400 dark:text-gray-500">
                             <AlertCircle size={48} className="mb-3 opacity-50" />
                             <p>{t.noTickets}</p>
                         </div>
                     ) : (
                         <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-white dark:bg-slate-800 border-b border-gray-100 dark:border-slate-700 text-xs text-gray-500 dark:text-gray-400 uppercase font-extrabold transition-colors duration-300">
                                    <tr>
                                        <th className="px-6 py-4">{t.tableDate}</th>
                                        <th className="px-6 py-4">{t.tableLocation}</th>
                                        <th className="px-6 py-4 text-right">{t.tableAmount}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                                    {detailData.map((tx, idx) => {
                                        const typeInfo = getTicketTypeDisplay(tx.type);
                                        const TypeIcon = typeInfo.icon;
                                        return (
                                        <tr key={idx} className="hover:bg-gray-50/80 dark:hover:bg-slate-700/50 transition-colors">
                                            <td className="px-6 py-4 font-mono text-gray-500 dark:text-gray-400 text-xs">
                                                <div className="flex flex-col">
                                                    <span>{formatDate(tx.date)}</span>
                                                    {/* O'ZGARISH: Vaqt sananing tagida qo'shildi */}
                                                    {tx.time && (
                                                        <span className="flex items-center gap-1 text-[10px] text-gray-400 mt-1">
                                                            <Clock size={10} /> {tx.time}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-[#1e3a5f]/10 dark:bg-slate-700 text-[#1e3a5f] dark:text-gray-300 flex items-center justify-center shrink-0 transition-colors duration-300">
                                                        <Utensils size={14} />
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-gray-800 dark:text-gray-200">{tx.location}</div>
                                                        <div className="flex items-center gap-1 mt-0.5">
                                                            <span className={`text-[9px] px-1.5 py-0.5 rounded flex items-center gap-1 font-bold uppercase transition-colors duration-300 ${typeInfo.color}`}>
                                                                <TypeIcon size={8} /> {typeInfo.label}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right font-bold text-[#1e3a5f] dark:text-white">
                                                -{tx.count}
                                            </td>
                                        </tr>
                                    )})}
                                </tbody>
                            </table>
                         </div>
                     )}
                 </div>
             </div>
         ) : (
             <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-500 min-h-[300px]">
                 {loadingSummary ? (
                     <><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-current mb-2"></div><p>{t.loading}</p></>
                 ) : (
                     <><AlertCircle size={48} className="mb-3 opacity-50" /><p>{t.noData}</p></>
                 )}
             </div>
         )}
      </div>
    </div>
  );
};

export default Tickets;