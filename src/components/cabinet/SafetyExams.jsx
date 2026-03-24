import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Calendar, Clock, CheckCircle2, 
  FileText, Briefcase, Hourglass 
} from 'lucide-react';
import API from '../../api';

// --- TARJIMALAR LUG'ATI ---
const translations = {
  uz: {
    title: "Texnika Xavsizligi",
    subtitle: "Imtihonlar monitoringi",
    noData: "Ma'lumot topilmadi",
    planDate: "Rejadagi sana",
    passed: "Topshirildi",
    completed: "Yakunlangan",
    pending: "Kutilmoqda",
    today: "Bugun",
    left: "qoldi",
    year: "yil",
    month: "oy",
    day: "kun"
  },
  ru: {
    title: "Техника Безопасности",
    subtitle: "Мониторинг экзаменов",
    noData: "Данные не найдены",
    planDate: "Плановая дата",
    passed: "Сдано",
    completed: "Завершено",
    pending: "Ожидается",
    today: "Сегодня",
    left: "осталось",
    year: "год(а)",
    month: "мес.",
    day: "дн."
  },
  en: {
    title: "Safety Engineering",
    subtitle: "Exam monitoring",
    noData: "No data found",
    planDate: "Planned date",
    passed: "Passed",
    completed: "Completed",
    pending: "Pending",
    today: "Today",
    left: "left",
    year: "year(s)",
    month: "month(s)",
    day: "day(s)"
  }
};

const SafetyExams = () => {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- TILNI ANIQLASH ---
  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang];
  const apiLang = currentLang === 'uz' ? 'oz' : currentLang;

  // --- API CALL ---
  useEffect(() => {
    const fetchExams = async () => {
      setLoading(true);
      try {
        const res = await API.get('/exam/safety/list', { headers: { 'lang': apiLang } });
        setExams(res.data);
      } catch (error) {
        console.error("Error fetching exams:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchExams();
  }, [apiLang]);

  // --- FORMATTERS ---
  const formatDate = (dateString) => {
      if (!dateString) return "---";
      const parts = dateString.split('-');
      if (parts.length === 3) return `${parts[2]}.${parts[1]}.${parts[0]}`;
      return dateString;
  };

  // Qolgan vaqtni hisoblash (Tarjima bilan)
  const getTimeRemaining = (targetDateStr) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const target = new Date(targetDateStr);
      target.setHours(0, 0, 0, 0);

      const diffTime = target - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

      if (diffDays < 0) return null;
      if (diffDays === 0) return t.today;

      const years = Math.floor(diffDays / 365);
      const months = Math.floor((diffDays % 365) / 30);
      const days = (diffDays % 365) % 30;

      let result = "";
      if (years > 0) result += `${years} ${t.year} `;
      if (months > 0) result += `${months} ${t.month} `;
      if (days > 0 || result === "") result += `${days} ${t.day}`;
      return `${result} ${t.left}`;
  };

  // LOADER
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px] text-[#1e3a5f] dark:text-[#c5a059] bg-[#f4f7fa] dark:bg-[#0b1120] transition-colors duration-300">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-current"></div>
      </div>
    );
  }

  return (
    // ASOSIY KABINET FON (Tungi rejim bilan)
    <div className="h-full overflow-y-auto bg-[#f4f7fa] dark:bg-[#0b1120] p-4 lg:p-8 font-sans pb-24 transition-colors duration-300">
      <div className="max-w-4xl mx-auto">
        
        {/* PAGE HEADER */}
        <div className="flex items-center gap-4 mb-8 transition-colors duration-300">
            <div className="bg-white dark:bg-slate-800 p-3.5 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 transition-colors duration-300">
                <ShieldCheck className="text-[#c5a059]" size={32} />
            </div>
            <div>
                <h1 className="text-2xl lg:text-3xl font-extrabold text-[#1e3a5f] dark:text-white transition-colors duration-300">{t.title}</h1>
                <p className="text-gray-500 dark:text-gray-400 text-sm font-medium transition-colors duration-300">{t.subtitle}</p>
            </div>
        </div>

        {/* --- CARDS LIST --- */}
        <div className="space-y-6">
            {exams.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 p-10 rounded-2xl border border-gray-200 dark:border-slate-700 text-center text-gray-400 dark:text-gray-500 transition-colors duration-300">
                    <ShieldCheck size={48} className="mx-auto mb-3 opacity-20" />
                    <p>{t.noData}</p>
                </div>
            ) : (
                exams.map((item, index) => {
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const planDate = new Date(item.plan_exam_date);
                    
                    const isDone = !!item.actual_exam_date || planDate < today;
                    const timeRemaining = getTimeRemaining(item.plan_exam_date);

                    return (
                        // Kartochka (Tungi rejim)
                        <div key={index} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-sm relative transition-all hover:shadow-md dark:hover:border-slate-600 duration-300">
                            
                            {/* Karta tepa qismi */}
                            <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
                                <div className="flex-1">
                                    <h3 className="text-lg font-bold text-[#1e3a5f] dark:text-gray-100 leading-tight mb-3 transition-colors duration-300">
                                        {item.graph_known_type}
                                    </h3>
                                    
                                    {/* Ikkita badge yonma-yon */}
                                    <div className="flex flex-wrap gap-2">
                                        <div className="flex items-center gap-2 text-gray-500 dark:text-gray-300 text-[11px] font-bold uppercase bg-gray-50 dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-gray-100 dark:border-slate-700 transition-colors duration-300">
                                            <Briefcase size={14} className="text-[#c5a059]" />
                                            {item.prof}
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-400 dark:text-gray-400 text-[11px] font-bold uppercase bg-gray-50 dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-gray-100 dark:border-slate-700 transition-colors duration-300">
                                            <FileText size={14} />
                                            {item.graph_emp_type}
                                        </div>
                                    </div>
                                </div>
                                
                                <div className="shrink-0 flex flex-col items-end">
                                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase mb-1 tracking-wider text-right w-full transition-colors duration-300">{t.planDate}</span>
                                    <div className="bg-[#fcf8f0] dark:bg-[#c5a059]/10 text-[#c5a059] px-3 py-1.5 rounded-lg border border-[#c5a059]/20 font-bold text-sm transition-colors duration-300">
                                        {formatDate(item.plan_exam_date)}
                                    </div>
                                </div>
                            </div>

                            {/* Karta pastki qismi */}
                            <div className="flex flex-wrap items-center justify-between pt-4 border-t border-gray-100 dark:border-slate-700 transition-colors duration-300">
                                
                                {/* 1. STATUS VA VAQT */}
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-full transition-colors duration-300 ${isDone ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-500 dark:text-emerald-400' : 'bg-blue-50 dark:bg-blue-900/30 text-blue-500 dark:text-blue-400'}`}>
                                        {isDone ? <CheckCircle2 size={18} /> : <Clock size={18} />}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className={`text-sm font-bold transition-colors duration-300 ${isDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-600 dark:text-gray-300'}`}>
                                            {isDone 
                                              ? (item.actual_exam_date ? `${t.passed}: ${formatDate(item.actual_exam_date)}` : t.completed) 
                                              : (timeRemaining || t.pending)
                                            }
                                        </span>
                                    </div>
                                </div>

                                {/* 2. STATUS BUTTON */}
                                <div className="mt-4 sm:mt-0">
                                    {isDone ? (
                                        <span className="bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase flex items-center gap-2 shadow-sm border border-emerald-600/20">
                                            <CheckCircle2 size={16} fill="white" className="text-emerald-500" />
                                            {t.completed}
                                        </span>
                                    ) : (
                                        <span className="bg-[#1e3a5f] dark:bg-slate-900 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase flex items-center gap-2 shadow-sm border border-[#1e3a5f]/20 dark:border-[#c5a059]/30 transition-colors duration-300">
                                            <Hourglass size={16} className="text-[#c5a059]" />
                                            {t.pending}
                                        </span>
                                    )}
                                </div>

                            </div>
                        </div>
                    );
                })
            )}
        </div>

      </div>
    </div>
  );
};

export default SafetyExams;