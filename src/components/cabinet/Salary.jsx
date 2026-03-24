import React, { useState, useEffect } from 'react';
import { 
  Calendar, Eye, EyeOff, TrendingUp, TrendingDown, Wallet, 
  Briefcase, CreditCard, FileText, AlertCircle 
} from 'lucide-react';
import API from '../../api';

// --- TARJIMALAR LUG'ATI ---
const translations = {
  uz: {
    chooseYear: "Yilni tanlang",
    monthlyReport: "Oylar bo'yicha hisobot",
    accrued: "Hisoblangan:",
    withheld: "Ushlangan:",
    toIssue: "Qo'lga tegadigan:",
    salarySheet: "Oylik hisob-kitob varaqasi",
    totalAccrued: "Jami Hisoblangan",
    totalWithheld: "Jami Ushlab Qolingan",
    totalToIssue: "Qo'lga Tegadigan",
    experience: "Ish Staji",
    salaryRate: "Oklad",
    detailedReport: "Batafsil hisobot",
    rows: "ta qator",
    code: "Kod",
    paymentType: "To'lov Turi",
    period: "Davr",
    hours: "Soat",
    amount: "Summa",
    hoursPerDay: "soat/kun",
    loading: "Yuklanmoqda...",
    noData: "Ma'lumot topilmadi",
    catAccrued: "Hisoblangan",
    catWithheld: "Ushlab qolingan",
    catSpecialFood: "Maxsus ovqatlanish"
  },
  ru: {
    chooseYear: "Выберите год",
    monthlyReport: "Ежемесячный отчет",
    accrued: "Начислено:",
    withheld: "Удержано:",
    toIssue: "К выдаче:",
    salarySheet: "Расчетный листок",
    totalAccrued: "Всего начислено",
    totalWithheld: "Всего удержано",
    totalToIssue: "К выдаче",
    experience: "Стаж работы",
    salaryRate: "Оклад",
    detailedReport: "Подробный отчет",
    rows: "строк",
    code: "Код",
    paymentType: "Вид оплаты",
    period: "Период",
    hours: "Часы",
    amount: "Сумма",
    hoursPerDay: "час/день",
    loading: "Загрузка...",
    noData: "Данные не найдены",
    catAccrued: "Начислено",
    catWithheld: "Удержано",
    catSpecialFood: "Спец. питание"
  },
  en: {
    chooseYear: "Select a year",
    monthlyReport: "Monthly report",
    accrued: "Accrued:",
    withheld: "Withheld:",
    toIssue: "To issue:",
    salarySheet: "Salary slip",
    totalAccrued: "Total Accrued",
    totalWithheld: "Total Withheld",
    totalToIssue: "To Issue",
    experience: "Work Experience",
    salaryRate: "Salary Rate",
    detailedReport: "Detailed report",
    rows: "rows",
    code: "Code",
    paymentType: "Payment Type",
    period: "Period",
    hours: "Hours",
    amount: "Amount",
    hoursPerDay: "hours/day",
    loading: "Loading...",
    noData: "No data found",
    catAccrued: "Accrued",
    catWithheld: "Withheld",
    catSpecialFood: "Special food"
  }
};

const Salary = () => {
  // --- STATE ---
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [availableYears, setAvailableYears] = useState([currentYear]);
  
  const [salaryData, setSalaryData] = useState(null); 
  const [loading, setLoading] = useState(false);
  const [activeMonthData, setActiveMonthData] = useState(null);
  const [isGlobalVisible, setIsGlobalVisible] = useState(false); 

  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang];
  const apiLang = currentLang === 'uz' ? 'oz' : currentLang;

  const formatDate = (dateString) => {
      if (!dateString) return "";
      const parts = dateString.split('-'); 
      if (parts.length === 3) return `${parts[2]}.${parts[1]}.${parts[0]}`; 
      return dateString;
  };

  const formatMonthYear = (dateString) => {
      if (!dateString) return "";
      const parts = dateString.split('-');
      if (parts.length >= 2) return `${parts[1]}.${parts[0]}`;
      return dateString;
  };

  const formatMoney = (amount) => {
      if (!isGlobalVisible) return "*** *** ***";
      if (!amount && amount !== 0) return "0";
      return new Intl.NumberFormat('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(parseFloat(amount));
  };

  // --- API CALLS ---
  useEffect(() => {
      API.get('/reports/dates', { headers: { 'lang': apiLang } }).then(res => {
          if(res.data?.years) {
              // Yillarni kattasidan kichigiga qarab saralaymiz (masalan, 2024, 2023, 2022)
              const years = res.data.years.map(y => y.year).sort((a, b) => b - a);
              setAvailableYears(years);
              if (!years.includes(currentYear) && years.length > 0) {
                  setSelectedYear(years[0]);
              }
          }
      }).catch(console.error);
  }, [currentYear, apiLang]);

  useEffect(() => {
    const fetchSalary = async () => {
      setLoading(true);
      try {
        const res = await API.get(`/reports/by-year/${selectedYear}`, { headers: { 'lang': apiLang } });
        
        if (res.data?.months?.length > 0) {
            // Oylarni eng yangi sana bo'yicha kamayish tartibida saralaymiz (Dekabr, Noyabr, Oktyabr...)
            const sortedMonths = [...res.data.months].sort((a, b) => {
                return new Date(b.report_date) - new Date(a.report_date);
            });
            
            // Saralangan holatda saqlaymiz va eng birinchi (eng yangi) oyni tanlaymiz
            setSalaryData({ ...res.data, months: sortedMonths });
            setActiveMonthData(sortedMonths[0]); 
        } else {
            setSalaryData(res.data);
            setActiveMonthData(null);
        }

      } catch (error) {
        console.error("Xatolik", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSalary();
  }, [selectedYear, apiLang]);

  // --- MA'LUMOTLARNI GURUHLARGA AJRATISH ---
  const accruedList = [];
  const withheldList = [];
  const specialFoodList = [];

  if (activeMonthData?.details) {
      activeMonthData.details.forEach(item => {
          const code = parseInt(item.type_code.trim(), 10);
          if (code > 0 && code < 800) accruedList.push(item);
          else if (code >= 800 && code <= 950) withheldList.push(item);
          else if (code > 950) specialFoodList.push(item);
      });
      
      const sortByCode = (a, b) => parseInt(a.type_code.trim(), 10) - parseInt(b.type_code.trim(), 10);
      accruedList.sort(sortByCode);
      withheldList.sort(sortByCode);
      specialFoodList.sort(sortByCode);
  }

  // --- HTML QAYTARUVCHI YORDAMCHI FUNKSIYALAR ---
  const renderTableGroup = (list, title, bgClass, textClass) => {
      if (list.length === 0) return null;
      return (
          <>
              <tr className={`${bgClass} transition-colors duration-300`}>
                  <td colSpan="5" className={`px-6 py-2.5 font-extrabold uppercase text-[11px] tracking-widest ${textClass}`}>
                      {title}
                  </td>
              </tr>
              {list.map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/80 dark:hover:bg-slate-700/50 transition-colors">
                      <td className="px-6 py-3.5 font-mono text-gray-500 dark:text-gray-400 text-xs">{item.type_code}</td>
                      <td className="px-6 py-3.5 font-medium text-gray-800 dark:text-gray-200">{item.type_title}</td>
                      <td className="px-6 py-3.5 text-center text-[#c5a059] font-bold text-xs">{formatMonthYear(item.updated_month)}</td>
                      <td className="px-6 py-3.5 text-center text-gray-500 dark:text-gray-400">{item.hours || "-"}</td>
                      <td className="px-6 py-3.5 text-right font-bold text-[#1e3a5f] dark:text-white whitespace-nowrap">{formatMoney(item.price)}</td>
                  </tr>
              ))}
          </>
      );
  };

  const renderMobileGroup = (list, title, bgClass, textClass) => {
      if (list.length === 0) return null;
      return (
          <>
              <div className={`${bgClass} ${textClass} px-4 py-2 font-extrabold uppercase text-[10px] tracking-wider sticky top-0 z-10 shadow-sm transition-colors duration-300 border-y border-transparent dark:border-slate-700/50`}>
                  {title}
              </div>
              {list.map((item, idx) => (
                  <div key={idx} className="p-4 flex flex-col gap-2 hover:bg-gray-50/50 dark:hover:bg-slate-700/30 transition-colors">
                      <div className="flex justify-between items-start gap-3">
                          <span className="font-bold text-gray-800 dark:text-gray-200 text-xs leading-snug">{item.type_title}</span>
                          <span className="font-bold text-sm shrink-0 whitespace-nowrap text-[#1e3a5f] dark:text-white">
                               {formatMoney(item.price)}
                          </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-gray-400 dark:text-gray-500 uppercase font-semibold mt-1">
                          <span className="bg-gray-100 dark:bg-slate-700 px-1.5 py-0.5 rounded">{t.code}: {item.type_code}</span>
                          
                          {item.updated_month && (
                              <span className="bg-[#c5a059]/10 text-[#c5a059] px-1.5 py-0.5 rounded">
                                  {t.period}: {formatMonthYear(item.updated_month)}
                              </span>
                          )}

                          <span className="ml-auto">{item.hours ? `${item.hours} ${t.hoursPerDay}` : ''}</span>
                      </div>
                  </div>
              ))}
          </>
      );
  };

  return (
    <div className="flex flex-col lg:flex-row w-full bg-[#f4f7fa] dark:bg-[#0b1120] h-full overflow-y-auto lg:overflow-y-hidden transition-colors duration-300">
      
      {/* -------------------------------------------
         1. O'NG TOMON: SIDEBAR (YIL VA OYLAR)
      -------------------------------------------- */}
      <div className="order-1 lg:order-2 w-full lg:w-[350px] bg-white dark:bg-slate-800 border-b lg:border-b-0 lg:border-l border-gray-200 dark:border-slate-700 flex flex-col shrink-0 h-auto lg:h-full shadow-lg z-10 relative transition-colors duration-300">
         
         <div className="p-4 lg:p-6 border-b border-gray-100 dark:border-slate-700 transition-colors duration-300">
            <h3 className="text-[10px] lg:text-xs font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3">{t.chooseYear}</h3>
            <div className="flex bg-gray-100 dark:bg-slate-900 p-1.5 rounded-xl transition-colors duration-300">
                {availableYears.map(year => (
                    <button
                        key={year}
                        onClick={() => setSelectedYear(year)}
                        className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all shadow-sm ${selectedYear === year ? 'bg-[#1e3a5f] dark:bg-[#c5a059] text-white' : 'bg-transparent text-gray-500 dark:text-gray-400 hover:bg-white dark:hover:bg-slate-800'}`}
                    >
                        {year}
                    </button>
                ))}
            </div>
         </div>

         <div className="flex-1 overflow-y-auto p-4 bg-gray-50/30 dark:bg-slate-800/50 max-h-[200px] lg:max-h-none border-b lg:border-b-0 border-gray-100 dark:border-slate-700 transition-colors duration-300 custom-scrollbar">
            <h3 className="text-[10px] lg:text-xs font-extrabold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-3 px-2">{t.monthlyReport}</h3>
            
            <div className="flex flex-row lg:flex-col gap-3 overflow-x-auto lg:overflow-x-hidden pb-2 lg:pb-0">
                {!loading && salaryData?.months?.map((m, index) => {
                    const isActive = activeMonthData && activeMonthData.report_date === m.report_date;
                    return (
                        <div 
                            key={index}
                            onClick={() => setActiveMonthData(m)}
                            className={`
                                p-3 lg:p-4 rounded-xl cursor-pointer transition-all border relative min-w-[240px] lg:min-w-0 flex flex-col gap-2
                                ${isActive ? 'bg-white dark:bg-slate-900 border-[#1e3a5f] dark:border-[#c5a059] shadow-md' : 'bg-white dark:bg-slate-800 border-transparent hover:border-gray-200 dark:hover:border-slate-600 shadow-sm'}
                            `}
                        >
                            <div className="flex justify-between items-center pb-2 border-b border-dashed border-gray-100 dark:border-slate-700 mb-1 transition-colors duration-300">
                                <span className={`font-bold text-sm ${isActive ? 'text-[#1e3a5f] dark:text-[#c5a059]' : 'text-gray-700 dark:text-gray-300'}`}>
                                    {formatDate(m.report_date)}
                                </span>
                                {isActive && <div className="w-2.5 h-2.5 rounded-full bg-[#c5a059]"></div>}
                            </div>

                            <div className="flex justify-between items-center text-[10px] lg:text-xs">
                                <span className="text-gray-400 dark:text-gray-500 font-medium">{t.accrued}</span>
                                <span className="font-bold text-green-600 dark:text-green-400">
                                    {isGlobalVisible ? '+' : ''}{formatMoney(m.total)}
                                </span>
                            </div>

                            <div className="flex justify-between items-center text-[10px] lg:text-xs">
                                <span className="text-gray-400 dark:text-gray-500 font-medium">{t.withheld}</span>
                                <span className="font-bold text-red-500 dark:text-red-400">
                                    {isGlobalVisible ? '-' : ''}{formatMoney(m.tax)}
                                </span>
                            </div>

                            <div className="flex justify-between items-center text-[10px] lg:text-xs pt-1.5 border-t border-gray-100 dark:border-slate-700 mt-0.5 transition-colors duration-300">
                                <span className="font-bold text-[#1e3a5f] dark:text-gray-200">{t.toIssue}</span>
                                <span className={`font-bold ${isActive ? 'text-[#c5a059]' : 'text-[#1e3a5f] dark:text-white'}`}>
                                    {formatMoney(m.to_issue)}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
         </div>
      </div>

      {/* -------------------------------------------
         2. CHAP/O'RTA QISM (ASOSIY MA'LUMOTLAR)
      -------------------------------------------- */}
      <div className="order-2 lg:order-1 flex-1 p-4 lg:p-10 lg:overflow-y-auto h-auto lg:h-full relative custom-scrollbar">
         
         <button 
            onClick={() => setIsGlobalVisible(!isGlobalVisible)}
            className="absolute top-4 right-4 lg:top-10 lg:right-10 z-10 p-2 bg-white dark:bg-slate-800 rounded-lg shadow-sm text-[#1e3a5f] dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 border border-gray-200 dark:border-slate-700 transition"
         >
             {isGlobalVisible ? <Eye size={20} /> : <EyeOff size={20} />}
         </button>

         {activeMonthData ? (
             <div className="max-w-5xl mx-auto pb-20">
                 {/* Sarlavha */}
                 <div className="flex items-center gap-4 mb-6 lg:mb-8 mt-4 lg:mt-0">
                     <div className="bg-white dark:bg-slate-800 p-3 rounded-2xl shadow-sm transition-colors duration-300">
                        <Calendar className="text-[#c5a059]" size={28} /> 
                     </div>
                     <div>
                         <h2 className="text-2xl lg:text-3xl font-bold text-[#1e3a5f] dark:text-white transition-colors duration-300">{formatDate(activeMonthData.report_date)}</h2>
                         <p className="text-gray-500 dark:text-gray-400 text-sm transition-colors duration-300">{t.salarySheet}</p>
                     </div>
                 </div>

                 {/* KARTALAR */}
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                     <div className="bg-[#1e3a5f] dark:bg-slate-800 p-5 lg:p-6 rounded-2xl shadow-xl relative overflow-hidden group transition-colors duration-300">
                         <div className="relative z-10">
                             <span className="text-[10px] font-bold text-white/60 dark:text-gray-400 uppercase tracking-wider block mb-2">{t.totalAccrued}</span>
                             <span className="text-xl lg:text-2xl font-bold text-green-400 block break-words">{isGlobalVisible ? '+' : ''}{formatMoney(activeMonthData.total)}</span>
                         </div>
                         <TrendingUp className="absolute bottom-4 right-4 text-white/10 dark:text-white/5 group-hover:scale-110 transition" size={50} />
                     </div>

                     <div className="bg-[#1e3a5f] dark:bg-slate-800 p-5 lg:p-6 rounded-2xl shadow-xl relative overflow-hidden group transition-colors duration-300">
                         <div className="relative z-10">
                             <span className="text-[10px] font-bold text-white/60 dark:text-gray-400 uppercase tracking-wider block mb-2">{t.totalWithheld}</span>
                             <span className="text-xl lg:text-2xl font-bold text-red-400 block break-words">{isGlobalVisible ? '-' : ''}{formatMoney(activeMonthData.tax)}</span>
                         </div>
                         <TrendingDown className="absolute bottom-4 right-4 text-white/10 dark:text-white/5 group-hover:scale-110 transition" size={50} />
                     </div>

                     <div className="bg-[#1e3a5f] dark:bg-slate-900 p-5 lg:p-6 rounded-2xl shadow-xl relative overflow-hidden border-b-4 border-[#c5a059] group transition-colors duration-300">
                         <div className="relative z-10">
                             <span className="text-[10px] font-bold text-[#c5a059] uppercase tracking-wider block mb-2">{t.totalToIssue}</span>
                             <span className="text-2xl lg:text-3xl font-extrabold text-white block break-words">{formatMoney(activeMonthData.to_issue)}</span>
                         </div>
                         <Wallet className="absolute bottom-4 right-4 text-white/10 dark:text-white/5 group-hover:scale-110 transition" size={50} />
                     </div>
                 </div>

                 {/* ISH STAJI VA OKLAD KARTALARI */}
                 <div className="grid grid-cols-2 gap-3 lg:gap-5 mb-6">
                     <div className="bg-white dark:bg-slate-800 p-4 lg:p-5 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col lg:flex-row items-center justify-center lg:justify-start gap-3 transition-colors duration-300">
                         <div className="bg-blue-50 dark:bg-slate-700 p-2.5 lg:p-3 rounded-xl text-blue-600 dark:text-blue-400 shrink-0"><Briefcase size={20} /></div>
                         <div className="text-center lg:text-left min-w-0 w-full lg:w-auto">
                             <p className="text-[9px] lg:text-[10px] uppercase text-gray-400 dark:text-gray-500 font-bold">{t.experience}</p>
                             <p className="text-[#1e3a5f] dark:text-white font-bold text-base lg:text-xl truncate">{activeMonthData.staj_percent}%</p>
                         </div>
                     </div>
                     <div className="bg-white dark:bg-slate-800 p-4 lg:p-5 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm flex flex-col lg:flex-row items-center justify-center lg:justify-start gap-3 transition-colors duration-300">
                         <div className="bg-amber-50 dark:bg-slate-700 p-2.5 lg:p-3 rounded-xl text-amber-600 dark:text-amber-400 shrink-0"><CreditCard size={20} /></div>
                         <div className="text-center lg:text-left min-w-0 w-full lg:w-auto">
                             <p className="text-[9px] lg:text-[10px] uppercase text-gray-400 dark:text-gray-500 font-bold">{t.salaryRate}</p>
                             <p className="text-[#1e3a5f] dark:text-white font-bold text-sm lg:text-xl break-words whitespace-normal break-all leading-tight">
                                {formatMoney(activeMonthData.saltar)}
                             </p>
                         </div>
                     </div>
                 </div>

                 {/* JADVAL GURUHLANGAN HOLATDA */}
                 <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors duration-300">
                     <div className="px-4 lg:px-6 py-4 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center bg-gray-50/50 dark:bg-slate-900/50 transition-colors duration-300">
                         <h3 className="font-bold text-[#1e3a5f] dark:text-white flex items-center gap-2 text-sm lg:text-base">
                             <FileText size={18}/> {t.detailedReport}
                         </h3>
                         <span className="bg-[#1e3a5f] dark:bg-[#c5a059] text-white text-[10px] lg:text-xs font-bold px-2 lg:px-3 py-1 rounded-full">
                             {activeMonthData.details.length || 0} {t.rows}
                         </span>
                     </div>
                     
                     {/* Desktop Table */}
                     <div className="hidden lg:block overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-white dark:bg-slate-800 border-b border-gray-100 dark:border-slate-700 text-xs text-gray-500 dark:text-gray-400 uppercase font-extrabold transition-colors duration-300">
                                <tr>
                                    <th className="px-6 py-4">{t.code}</th>
                                    <th className="px-6 py-4">{t.paymentType}</th>
                                    <th className="px-6 py-4 text-center">{t.period}</th> 
                                    <th className="px-6 py-4 text-center">{t.hours}</th>
                                    <th className="px-6 py-4 text-right">{t.amount}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50 dark:divide-slate-700/50">
                                
                                {/* 1. Hisoblangan Guruh */}
                                {renderTableGroup(
                                    accruedList, 
                                    t.catAccrued, 
                                    "bg-green-50 dark:bg-green-900/20", 
                                    "text-green-700 dark:text-green-400"
                                )}

                                {/* 2. Ushlab qolingan Guruh */}
                                {renderTableGroup(
                                    withheldList, 
                                    t.catWithheld, 
                                    "bg-red-50 dark:bg-red-900/20", 
                                    "text-red-700 dark:text-red-400"
                                )}

                                {/* 3. Maxsus Ovqatlanish Guruh */}
                                {renderTableGroup(
                                    specialFoodList, 
                                    t.catSpecialFood, 
                                    "bg-amber-50 dark:bg-amber-900/20", 
                                    "text-amber-700 dark:text-amber-400"
                                )}

                            </tbody>
                        </table>
                     </div>

                     {/* Mobile List */}
                     <div className="lg:hidden flex flex-col">
                        
                        {/* 1. Hisoblangan Guruh */}
                        {renderMobileGroup(
                            accruedList, 
                            t.catAccrued, 
                            "bg-green-50 dark:bg-green-900/30", 
                            "text-green-700 dark:text-green-400"
                        )}

                        {/* 2. Ushlab qolingan Guruh */}
                        {renderMobileGroup(
                            withheldList, 
                            t.catWithheld, 
                            "bg-red-50 dark:bg-red-900/30", 
                            "text-red-700 dark:text-red-400"
                        )}

                        {/* 3. Maxsus Ovqatlanish Guruh */}
                        {renderMobileGroup(
                            specialFoodList, 
                            t.catSpecialFood, 
                            "bg-amber-50 dark:bg-amber-900/30", 
                            "text-amber-700 dark:text-amber-400"
                        )}

                     </div>

                 </div>
             </div>
         ) : (
             <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-500 min-h-[300px]">
                 {loading ? <p>{t.loading}</p> : <><AlertCircle size={48} className="mb-3 opacity-50" /><p>{t.noData}</p></>}
             </div>
         )}
      </div>
    </div>
  );
};

export default Salary;