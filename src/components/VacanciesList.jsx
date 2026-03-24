import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Calendar, Eye, ChevronRight, AlertCircle, Home, ChevronLeft } from 'lucide-react';

// --- TARJIMALAR LUG'ATI ---
const translations = {
  uz: {
    home: "Bosh sahifa",
    title: "Bo'sh ish o'rinlari",
    subtitle: "\"OKMK\" AJ dagi mavjud vakansiyalar ro'yxati",
    page: "Sahifa",
    loadingError: "Ma'lumotlarni yuklashda xatolik yuz berdi. Iltimos, keyinroq qayta urinib ko'ring.",
    noVacancies: "Hozircha bo'sh ish o'rinlari mavjud emas.",
    views: "Ko'rishlar:",
    readMore: "Batafsil",
    langCode: "oz"
  },
  ru: {
    home: "Главная",
    title: "Вакансии",
    subtitle: "Список доступных вакансий в АО \"АГМК\"",
    page: "Страница",
    loadingError: "Произошла ошибка при загрузке данных. Пожалуйста, попробуйте позже.",
    noVacancies: "На данный момент нет доступных вакансий.",
    views: "Просмотры:",
    readMore: "Подробнее",
    langCode: "ru"
  },
  en: {
    home: "Home",
    title: "Vacancies",
    subtitle: "List of available vacancies at JSC \"AMMC\"",
    page: "Page",
    loadingError: "An error occurred while loading data. Please try again later.",
    noVacancies: "There are currently no vacancies available.",
    views: "Views:",
    readMore: "Read more",
    langCode: "en"
  }
};

const VacanciesList = () => {
  const [vacancies, setVacancies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- TILNI ANIQLASH ---
  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang];

  // --- PAGINATION (SAHIFALASH) UCHUN STATE ---
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    const fetchVacancies = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const offset = (currentPage - 1) * itemsPerPage;
        // Til o'zgarganda keshni chetlab o'tish uchun _t parametrini qo'shamiz
        const query = `page=${currentPage}&start=${offset}&offset=${offset}&limit=${itemsPerPage}&per_page=${itemsPerPage}&_t=${Date.now()}`;

        const response = await fetch(`https://agmk.uz/api/vacancy?${query}`, {
            method: 'GET',
            headers: {
                'lang': t.langCode, // API ga tanlangan til yuboriladi
                'Accept': 'application/json'
            }
        }); 
        
        if (!response.ok) {
            throw new Error('Tarmoqda xatolik yuz berdi');
        }
        
        const data = await response.json();

        if (data && data.data) {
            setVacancies(data.data);
            const totalCount = parseInt(data.count || 0);
            setTotalPages(Math.ceil(totalCount / itemsPerPage) || 1);
        } else {
            setVacancies([]);
            setTotalPages(1);
        }
      } catch (err) {
        console.error("Vakansiyalarni yuklashda xatolik:", err);
        setError(t.loadingError);
      } finally {
        setLoading(false);
      }
    };
    
    fetchVacancies();
  }, [currentPage, t.langCode]); // Til o'zgarganda ham qayta yuklaydi

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
        setCurrentPage(newPage);
        window.scrollTo(0, 0); 
    }
  };

  // --- PEGINATSIYA TUGMALARINI CHIZISH ---
  const renderPagination = () => {
      const pages = [];
      let startPage = Math.max(1, currentPage - 1);
      let endPage = Math.min(totalPages, currentPage + 1);

      if (totalPages > 1) {
          if (startPage > 1) {
             pages.push(
                <button 
                  key={1} 
                  onClick={() => handlePageChange(1)} 
                  className={`w-12 h-12 flex items-center justify-center rounded-full text-base font-bold transition-all duration-300 ${currentPage === 1 ? 'bg-[#1e3a5f] dark:bg-[#c5a059] text-white border-[#1e3a5f] dark:border-[#c5a059]' : 'bg-white dark:bg-slate-800 text-[#1e3a5f] dark:text-gray-300 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700'}`}
                >
                  1
                </button>
             );
             if (startPage > 2) pages.push(<span key="dots1" className="px-2 text-gray-400 dark:text-gray-500 text-lg">...</span>);
          }

          for (let i = startPage; i <= endPage; i++) {
              pages.push(
                  <button 
                    key={i} 
                    onClick={() => handlePageChange(i)}
                    className={`w-12 h-12 flex items-center justify-center rounded-full text-base font-bold transition-all duration-300
                        ${currentPage === i 
                            ? 'bg-[#1e3a5f] dark:bg-[#c5a059] text-white border-[#1e3a5f] dark:border-[#c5a059] shadow-md' 
                            : 'bg-white dark:bg-slate-800 text-[#1e3a5f] dark:text-gray-300 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700'
                        }
                    `}
                  >
                      {i}
                  </button>
              );
          }

          if (endPage < totalPages) {
             if (endPage < totalPages - 1) pages.push(<span key="dots2" className="px-2 text-gray-400 dark:text-gray-500 text-lg">...</span>);
             pages.push(
                <button 
                  key={totalPages} 
                  onClick={() => handlePageChange(totalPages)} 
                  className={`w-12 h-12 flex items-center justify-center rounded-full text-base font-bold transition-all duration-300 ${currentPage === totalPages ? 'bg-[#1e3a5f] dark:bg-[#c5a059] text-white border-[#1e3a5f] dark:border-[#c5a059]' : 'bg-white dark:bg-slate-800 text-[#1e3a5f] dark:text-gray-300 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700'}`}
                >
                  {totalPages}
                </button>
             );
          }
      }
      return pages;
  };

  return (
    // ASOSIY FON (Tungi rejim)
    <div className="bg-[#f4f7fa] dark:bg-slate-900 pt-28 pb-12 min-h-screen font-sans transition-colors duration-300">
      <div className="container mx-auto px-4 max-w-6xl">
        
        {/* BREADCRUMB */}
        <nav className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 mb-8 transition-colors">
            <Link to="/" className="flex items-center gap-1.5 hover:text-[#c5a059] transition-colors">
                <Home size={16} /> {t.home}
            </Link>
            <ChevronRight size={16} className="text-gray-400" />
            <span className="text-[#1e3a5f] dark:text-white font-bold">{t.title}</span>
        </nav>

        {/* SARLAVHA VA SAHIFA KO'RSATKICHI */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 border-b border-gray-200 dark:border-slate-800 pb-5 gap-4 transition-colors">
            <div className="flex items-center gap-4">
                <div className="bg-white dark:bg-slate-800 p-3.5 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 transition-colors">
                    <Briefcase className="text-[#c5a059]" size={32} />
                </div>
                <div>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-[#1e3a5f] dark:text-white transition-colors">{t.title}</h1>
                    <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 font-medium transition-colors">{t.subtitle}</p>
                </div>
            </div>
            
            {!loading && totalPages > 0 && (
                <div className="bg-white dark:bg-slate-800 px-5 py-3 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 flex items-center transition-colors">
                    <span className="text-[#1e3a5f] dark:text-gray-300 font-bold text-sm md:text-base">
                        {t.page}: <span className="text-[#c5a059]">{currentPage}</span> / {totalPages}
                    </span>
                </div>
            )}
        </div>

        {/* YUKLANISH */}
        {loading && (
          <div className="min-h-[300px] flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#1e3a5f] dark:border-[#c5a059]"></div>
          </div>
        )}

        {/* XATOLIK */}
        {error && !loading && (
          <div className="bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400 p-6 rounded-2xl border border-red-100 dark:border-red-900/50 flex flex-col items-center justify-center text-center gap-3 transition-colors">
             <AlertCircle size={40} />
             <p className="font-bold">{error}</p>
          </div>
        )}

        {/* BO'SH HOLAT */}
        {!loading && !error && vacancies.length === 0 && (
          <div className="bg-white dark:bg-slate-800 p-10 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 text-center text-gray-400 dark:text-gray-500 transition-colors">
              <Briefcase size={48} className="mx-auto mb-3 opacity-30" />
              <p className="font-medium text-lg">{t.noVacancies}</p>
          </div>
        )}

        {/* VAKANSIYALAR RO'YXATI */}
        {!loading && !error && vacancies.length > 0 && (
            <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                    {vacancies.map((job, index) => (
                        <Link 
                            key={index} 
                            to={`/vacancies/${job.slug}`}
                            className="bg-white dark:bg-slate-800 p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 hover:shadow-xl dark:hover:shadow-none dark:hover:border-slate-500 hover:-translate-y-1 hover:border-[#c5a059]/40 transition-all duration-300 flex flex-col justify-between group h-full"
                        >
                            <div>
                                <h3 className="text-xl font-bold text-[#1e3a5f] dark:text-white mb-4 group-hover:text-[#c5a059] dark:group-hover:text-[#c5a059] transition-colors leading-snug line-clamp-2">
                                    {job.title}
                                </h3>
                                
                                <div 
                                    className="text-gray-500 dark:text-gray-400 text-sm md:text-base mb-6 line-clamp-3 leading-relaxed transition-colors" 
                                    dangerouslySetInnerHTML={{ __html: job.content }}
                                ></div>
                            </div>
                            
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-5 border-t border-gray-100 dark:border-slate-700 mt-auto transition-colors">
                                <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-400">
                                    <span className="flex items-center gap-1.5">
                                        <Calendar size={16} className="text-[#c5a059]" /> {job.date}
                                    </span>
                                    <span className="w-1 h-1 bg-gray-300 dark:bg-gray-600 rounded-full"></span>
                                    <span className="flex items-center gap-1.5">
                                        <Eye size={16} className="text-[#c5a059]" /> {t.views} {job.views}
                                    </span>
                                </div>

                                <span className="bg-[#1e3a5f] dark:bg-slate-700 text-white px-5 py-2.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all duration-300 w-full sm:w-auto shrink-0 shadow-md group-hover:bg-[#c5a059] dark:group-hover:bg-[#c5a059]">
                                    {t.readMore} <ChevronRight size={16} />
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>

                {/* PEGINATSIYA TUGMALARI */}
                {totalPages > 1 && (
                    <div className="flex justify-center items-center gap-3 select-none mt-10">
                        <button 
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="w-12 h-12 flex items-center justify-center bg-white dark:bg-slate-800 rounded-full border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 hover:bg-[#1e3a5f] dark:hover:bg-slate-700 hover:text-white disabled:opacity-30 disabled:hover:bg-white dark:disabled:hover:bg-slate-800 disabled:hover:text-gray-600 dark:disabled:hover:text-gray-300 transition shadow-sm"
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <div className="flex items-center gap-2">
                            {renderPagination()}
                        </div>

                        <button 
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className="w-12 h-12 flex items-center justify-center bg-white dark:bg-slate-800 rounded-full border border-gray-200 dark:border-slate-700 text-gray-600 dark:text-gray-300 hover:bg-[#1e3a5f] dark:hover:bg-slate-700 hover:text-white disabled:opacity-30 disabled:hover:bg-white dark:disabled:hover:bg-slate-800 disabled:hover:text-gray-600 dark:disabled:hover:text-gray-300 transition shadow-sm"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                )}
            </>
        )}

      </div>
    </div>
  );
};

export default VacanciesList;