import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ChevronLeft, ChevronRight, Loader, Home } from 'lucide-react';

// 1. TARJIMALAR LUG'ATI
const translations = {
  uz: {
    home: "Bosh sahifa",
    title: "Barcha Yangiliklar",
    page: "Sahifa",
    loading: "Yangiliklar yuklanmoqda...",
    readMore: "Batafsil o'qish",
    langCode: "oz" 
  },
  ru: {
    home: "Главная",
    title: "Все новости",
    page: "Страница",
    loading: "Загрузка новостей...",
    readMore: "Читать далее",
    langCode: "ru"
  },
  en: {
    home: "Home",
    title: "All News",
    page: "Page",
    loading: "Loading news...",
    readMore: "Read more",
    langCode: "en"
  }
};

const AllNews = () => {
  const [newsList, setNewsList] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // 2. TILNI ANIQLASH
  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang];

  // PAGINATION STATE
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 9; 

  useEffect(() => {
    setLoading(true);
    const offset = (currentPage - 1) * itemsPerPage;

    // 3. API SO'ROVINI DINAMIK TIL BILAN YUBORISH
    const query = `page=${currentPage}&start=${offset}&offset=${offset}&limit=${itemsPerPage}&per_page=${itemsPerPage}&_t=${Date.now()}`;

    fetch(`/api/news?${query}`, { 
        headers: { 'lang': t.langCode } 
    })
      .then(res => res.json())
      .then(response => {
        const data = response.data || [];
        const totalCount = parseInt(response.count || 0);
        
        setNewsList(data);
        setTotalPages(Math.ceil(totalCount / itemsPerPage));
        
        setLoading(false);
        window.scrollTo(0, 0);
      })
      .catch(err => {
        console.error("Xato:", err);
        setLoading(false);
      });
  }, [currentPage, t.langCode]);

  const handlePageChange = (newPage) => {
      if (newPage >= 1 && newPage <= totalPages) {
          setCurrentPage(newPage);
      }
  };

  const renderPagination = () => {
      const pages = [];
      let startPage = Math.max(1, currentPage - 2);
      let endPage = Math.min(totalPages, currentPage + 2);

      if (totalPages > 1) {
          if (startPage > 1) {
             pages.push(
                <button key={1} onClick={() => handlePageChange(1)} className={`w-10 h-10 rounded-full border dark:border-slate-700 text-sm font-bold transition ${currentPage === 1 ? 'bg-[#1e3a5f] dark:bg-[#c5a059] text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-[#1e3a5f] dark:hover:bg-slate-700 hover:text-white dark:bg-slate-800'}`}>1</button>
             );
             if (startPage > 2) pages.push(<span key="dots1" className="px-2 dark:text-gray-400">...</span>);
          }

          for (let i = startPage; i <= endPage; i++) {
              pages.push(
                  <button 
                    key={i} 
                    onClick={() => handlePageChange(i)}
                    className={`w-10 h-10 rounded-full border dark:border-slate-700 text-sm font-bold transition duration-300
                        ${currentPage === i 
                            ? 'bg-[#1e3a5f] dark:bg-[#c5a059] text-white border-transparent' 
                            : 'text-gray-600 dark:text-gray-300 hover:bg-[#1e3a5f] dark:hover:bg-slate-700 hover:text-white bg-white dark:bg-slate-800'
                        }
                    `}
                  >
                      {i}
                  </button>
              );
          }

          if (endPage < totalPages) {
             if (endPage < totalPages - 1) pages.push(<span key="dots2" className="px-2 dark:text-gray-400">...</span>);
             pages.push(
                <button key={totalPages} onClick={() => handlePageChange(totalPages)} className={`w-10 h-10 rounded-full border dark:border-slate-700 text-sm font-bold transition ${currentPage === totalPages ? 'bg-[#1e3a5f] dark:bg-[#c5a059] text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-[#1e3a5f] dark:hover:bg-slate-700 hover:text-white dark:bg-slate-800'}`}>{totalPages}</button>
             );
          }
      }
      return pages;
  };

  return (
    // TUNGI REJIM ASOSIY FONLARI (dark:bg-slate-900)
    <div className="bg-gray-50 dark:bg-slate-900 min-h-screen pt-32 pb-20 font-sans transition-colors duration-300">
      <div className="container mx-auto px-4 max-w-7xl">
        
        {/* BREADCRUMB */}
        <nav className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 mb-8">
            <Link to="/" className="flex items-center gap-1.5 hover:text-[#c5a059] transition-colors">
                <Home size={16} /> {t.home}
            </Link>
            <ChevronRight size={16} className="text-gray-400" />
            <span className="text-[#1e3a5f] dark:text-white font-bold">{t.title}</span>
        </nav>

        {/* SARLAVHA VA SAHIFA KO'RSATKICHI */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-10 border-b border-gray-200 dark:border-slate-700 pb-4 gap-4 transition-colors">
            <h1 className="text-3xl md:text-4xl font-extrabold text-[#1e3a5f] dark:text-white tracking-tight">
                {t.title}
            </h1>
            <span className="text-gray-500 dark:text-gray-300 text-sm font-bold bg-white dark:bg-slate-800 px-4 py-2 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 transition-colors">
                {t.page}: <span className="text-[#c5a059]">{currentPage}</span> / {totalPages}
            </span>
        </div>

        {loading ? (
            <div className="flex flex-col items-center justify-center py-40 text-[#1e3a5f] dark:text-[#c5a059]">
                <Loader size={40} className="animate-spin mb-4"/>
                <p className="font-bold dark:text-white">{t.loading}</p>
            </div>
        ) : (
            <>
                {/* YANGILIKLAR GRIDI (KARTOCHKALAR) */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
                    {newsList.map((item, index) => (
                        <Link 
                            to={`/news/${item.slug}`} 
                            state={{ imgUrl: item.url }} 
                            key={index} 
                            // Kartochka foni tungi rejimda qorayadi
                            className="group bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl dark:shadow-none transition duration-300 flex flex-col h-full border border-gray-100 dark:border-slate-700"
                        >
                            <div className="h-56 overflow-hidden relative">
                                <img 
                                    src={item.url} 
                                    alt={item.title} 
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                    onError={(e) => {e.target.src = "https://via.placeholder.com/400?text=News"}}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 dark:from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition duration-300"></div>
                            </div>
                            <div className="p-6 md:p-8 flex-1 flex flex-col">
                                <div className="flex items-center gap-2 text-xs text-[#c5a059] font-bold uppercase tracking-wider mb-4">
                                    <Calendar size={14}/> {item.date}
                                </div>
                                {/* Sarlavha tungi rejimda oq rangda */}
                                <h3 className="text-lg md:text-xl font-bold text-[#1e3a5f] dark:text-gray-100 line-clamp-3 group-hover:text-[#c5a059] dark:group-hover:text-[#c5a059] transition mb-auto leading-snug">
                                    {item.title}
                                </h3>
                                {/* Tungi rejimda "Batafsil" yozuvi och ko'k rangda */}
                                <span className="text-[#3b82f6] dark:text-[#60a5fa] text-sm font-bold uppercase mt-6 inline-flex items-center gap-1.5 group-hover:gap-2 transition-all w-max">
                                    {t.readMore} <ChevronRight size={16} />
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>

                {/* PAGINATION TUGMALARI */}
                {totalPages > 1 && (
                    <div className="flex justify-center items-center gap-2 md:gap-4 select-none">
                        
                        <button 
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="p-2.5 rounded-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-[#1e3a5f] dark:hover:bg-slate-700 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent dark:disabled:hover:bg-slate-800 transition shadow-sm"
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <div className="flex items-center gap-1 md:gap-2">
                            {renderPagination()}
                        </div>

                        <button 
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className="p-2.5 rounded-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 hover:bg-[#1e3a5f] dark:hover:bg-slate-700 hover:text-white disabled:opacity-30 disabled:hover:bg-transparent dark:disabled:hover:bg-slate-800 transition shadow-sm"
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

export default AllNews;