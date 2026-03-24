import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Calendar, Eye, Send, Briefcase, Home, ChevronRight, AlertCircle, Loader } from 'lucide-react';

// --- TARJIMALAR LUG'ATI ---
const translations = {
  uz: {
    home: "Bosh sahifa",
    vacancies: "Bo'sh ish o'rinlari",
    loadingError: "Kechirasiz, ma'lumotni yuklash imkoni bo'lmadi.",
    notFound: "Vakansiya topilmadi.",
    goBack: "Orqaga qaytish",
    views: "marta ko'rildi",
    areYouFit: "Siz ushbu lavozimga mosmisiz?",
    fitDesc: "Agar siz yuqoridagi talablarga javob bersangiz, o'z rezyumeingizni \"OKMK\" AJ kadrlar bo'limiga onlayn yuborishingiz mumkin.",
    applyBtn: "Ishga topshirish",
    langCode: "oz"
  },
  ru: {
    home: "Главная",
    vacancies: "Вакансии",
    loadingError: "К сожалению, не удалось загрузить данные.",
    notFound: "Вакансия не найдена.",
    goBack: "Вернуться назад",
    views: "просмотров",
    areYouFit: "Вы подходите на эту должность?",
    fitDesc: "Если вы соответствуете вышеуказанным требованиям, вы можете отправить свое резюме онлайн в отдел кадров АО \"АГМК\".",
    applyBtn: "Подать заявку",
    langCode: "ru"
  },
  en: {
    home: "Home",
    vacancies: "Vacancies",
    loadingError: "Sorry, could not load the data.",
    notFound: "Vacancy not found.",
    goBack: "Go back",
    views: "views",
    areYouFit: "Are you a good fit for this position?",
    fitDesc: "If you meet the above requirements, you can submit your resume online to the HR department of JSC \"AMMC\".",
    applyBtn: "Apply now",
    langCode: "en"
  }
};

const VacancyDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  
  const [vacancy, setVacancy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- TILNI ANIQLASH ---
  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang];

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Til o'zgarganda yangilanishi va keshni tozalash uchun _t qo'shildi
        const response = await fetch(`https://agmk.uz/api/vacancy/view/${slug}?_t=${Date.now()}`, {
            method: 'GET',
            headers: {
                'lang': t.langCode,
                'Accept': 'application/json'
            }
        });
        
        if (!response.ok) {
            throw new Error("Tarmoqda xatolik");
        }

        const data = await response.json();
        
        if (data && data.data) {
            setVacancy(data.data);
        } else {
            setError(t.notFound);
        }
      } catch (err) {
        console.error("Vakansiya tafsilotlarini yuklashda xatolik:", err);
        setError(t.loadingError);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
    
    window.scrollTo(0, 0);
  }, [slug, t.langCode]);

  // YUKLANISH HOLATI
  if (loading) {
    return (
      <div className="min-h-screen bg-[#f4f7fa] dark:bg-slate-900 flex items-center justify-center pt-28 transition-colors duration-300">
        <Loader size={40} className="animate-spin text-[#1e3a5f] dark:text-[#c5a059]" />
      </div>
    );
  }

  // XATOLIK HOLATI
  if (error || !vacancy) {
    return (
        <div className="min-h-screen bg-[#f4f7fa] dark:bg-slate-900 pt-28 flex flex-col items-center justify-center text-center px-4 transition-colors duration-300">
            <AlertCircle size={48} className="text-red-500 mb-4 opacity-50" />
            <h2 className="text-2xl font-bold text-[#1e3a5f] dark:text-white mb-4">{error || t.notFound}</h2>
            <button onClick={() => navigate('/vacancies')} className="text-[#c5a059] font-bold underline">{t.goBack}</button>
        </div>
    );
  }

  return (
    // ASOSIY FON Tungi rejimda dark:bg-slate-900
    <div className="bg-[#f4f7fa] dark:bg-slate-900 pt-28 pb-12 min-h-screen font-sans transition-colors duration-300">
      <div className="container mx-auto px-4 max-w-4xl">
        
        {/* BREADCRUMB */}
        <nav className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 mb-6 flex-wrap transition-colors duration-300">
            <Link to="/" className="flex items-center gap-1.5 hover:text-[#c5a059] transition-colors">
                <Home size={16} /> 
                <span className="hidden sm:inline">{t.home}</span>
            </Link>
            <ChevronRight size={16} className="text-gray-400 shrink-0" />
            
            <Link to="/vacancies" className="hover:text-[#c5a059] transition-colors shrink-0">
                {t.vacancies}
            </Link>
            <ChevronRight size={16} className="text-gray-400 shrink-0" />
            
            <span className="text-[#1e3a5f] dark:text-white font-bold truncate max-w-[200px] md:max-w-md transition-colors">
                {vacancy.title}
            </span>
        </nav>

        {/* ASOSIY KONTEYNER */}
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden transition-colors duration-300">
            
            {/* TEPADAGI HEADER */}
            <div className="p-6 md:p-10 border-b border-gray-100 dark:border-slate-700 bg-gradient-to-b from-gray-50 to-white dark:from-slate-900/50 dark:to-slate-800 transition-colors duration-300">
                <h1 className="text-2xl md:text-3xl font-extrabold text-[#1e3a5f] dark:text-white leading-tight mb-4 transition-colors">
                    {vacancy.title}
                </h1>
                
                <div className="flex flex-wrap items-center gap-4 text-sm font-bold text-gray-500 dark:text-gray-400 transition-colors">
                  <span className="flex items-center gap-2 bg-white dark:bg-slate-900 px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm transition-colors">
                    <Calendar size={16} className="text-[#c5a059]" /> {vacancy.date}
                  </span>
                  <span className="flex items-center gap-2 bg-white dark:bg-slate-900 px-4 py-2 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm transition-colors">
                    <Eye size={16} className="text-[#c5a059]" /> {vacancy.views} {t.views}
                  </span>
                </div>
            </div>

            {/* KONTENT QISMI */}
            <div className="p-6 md:p-10">
                
                {/* HTML DYNAMIC KONTENT */}
                <div 
                    className="text-gray-700 dark:text-gray-300 leading-relaxed text-[15px] md:text-base space-y-4 mb-10 html-content transition-colors duration-300"
                    dangerouslySetInnerHTML={{ __html: vacancy.content }} 
                />

                {/* BOTTOM ACTION KARTA */}
                <div className="bg-[#fcfdfd] dark:bg-slate-900 border border-gray-100 dark:border-slate-700 p-8 rounded-2xl flex flex-col items-center text-center mt-10 transition-colors duration-300">
                    <Briefcase size={32} className="text-[#c5a059] mb-3" />
                    <h3 className="text-lg font-bold text-[#1e3a5f] dark:text-white mb-2 transition-colors">{t.areYouFit}</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mb-6 max-w-md transition-colors">
                        {t.fitDesc}
                    </p>
                    <a 
                        href="https://ahds.agmk.uz:8443/ords/hr_resumes/r/hr-send-resume/login?session=30808030871546"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 bg-[#1e3a5f] dark:bg-[#c5a059] hover:bg-[#162a45] dark:hover:bg-[#b08d55] text-white px-8 py-4 rounded-xl font-bold uppercase tracking-wider text-sm shadow-lg hover:shadow-xl transition-all transform hover:-translate-y-1 w-full sm:w-auto"
                    >
                        <Send size={18} className="text-[#c5a059] dark:text-white" />
                        {t.applyBtn}
                    </a>
                </div>
            </div>
        </div>

      </div>
      
      {/* HTML CONTENT STYLES (QORA REJIM UCHUN .dark qo'shildi) */}
      <style>{`
        .html-content ul { list-style-type: disc; margin-left: 20px; margin-bottom: 15px; }
        .html-content li { margin-bottom: 8px; }
        .html-content h1 { font-size: 1.25rem; font-weight: bold; color: #1e3a5f; margin-top: 20px; margin-bottom: 10px; }
        .html-content p { margin-bottom: 10px; }
        .html-content a { color: #c5a059; text-decoration: underline; }
        
        /* Tungi rejim HTML ichidagi matnlar uchun */
        .dark .html-content h1 { color: #ffffff; }
        .dark .html-content h2, .dark .html-content h3, .dark .html-content h4 { color: #e2e8f0; }
        .dark .html-content p, .dark .html-content li { color: #cbd5e1; }
      `}</style>

    </div>
  );
};

export default VacancyDetail;