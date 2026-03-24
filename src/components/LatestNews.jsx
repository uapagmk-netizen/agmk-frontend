import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, ArrowRight } from 'lucide-react';

// 1. TARJIMALAR LUG'ATI
const translations = {
  uz: {
    latestNews: "So'nggi Yangiliklar",
    readMore: "Batafsil o'qish",
    viewAll: "Barcha yangiliklarni ko'rish",
    defaultTitle: "Yangilik",
    langCode: "oz"
  },
  ru: {
    latestNews: "Последние Новости",
    readMore: "Читать далее",
    viewAll: "Смотреть все новости",
    defaultTitle: "Новость",
    langCode: "ru"
  },
  en: {
    latestNews: "Latest News",
    readMore: "Read more",
    viewAll: "View all news",
    defaultTitle: "News",
    langCode: "en"
  }
};

const LatestNews = () => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);

  // 2. JORIY TILNI ANIQLASH
  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang];

  useEffect(() => {
    // 3. API SO'ROVINI DINAMIK TIL BILAN YUBORISH
    fetch('/api/news?page=1&limit=4', {
        headers: { 'lang': t.langCode } 
    })
      .then(res => res.json())
      .then(response => {
          const data = response.data || [];
          setNews(data);
      })
      .catch(err => console.error("Xatolik:", err))
      .finally(() => setLoading(false));
  }, [t.langCode]);

  const getTitle = (item) => {
      if (item.title && item.title.trim() !== "") return item.title;
      if (item.slug) {
          let text = item.slug.replace(/-/g, ' '); 
          return text.charAt(0).toUpperCase() + text.slice(1);
      }
      return t.defaultTitle;
  };

  const getImage = (item) => {
      return item.url || "https://via.placeholder.com/800x600?text=AGMK";
  };

  if (loading) return null;
  if (!news || news.length === 0) return null;

  const mainNews = news[0]; 
  const sideNews = news.slice(1, 4); 

  return (
    // dark:bg-slate-900 va dark:text-white klasslari qo'shildi
    <div className="py-16 bg-white dark:bg-slate-900 font-sans transition-colors duration-300">
      <div className="container mx-auto px-4 max-w-7xl">
        
        {/* SARLAVHA */}
        <div className="flex items-center gap-3 mb-10">
            <div className="w-1.5 h-8 bg-[#1e3a5f] dark:bg-[#c5a059]"></div>
            <h2 className="text-2xl font-bold text-[#1e3a5f] dark:text-white uppercase tracking-wide transition-colors">
                {t.latestNews}
            </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            
            {/* CHAP TOMON (KATTA YANGILIK) */}
            <div className="flex flex-col h-full group">
                <div className="rounded-xl overflow-hidden mb-5 h-[350px] lg:h-[400px] shadow-sm relative bg-gray-100 dark:bg-slate-800 transition-colors">
                    <Link to={`/news/${mainNews.slug}`}>
                        <img 
                            src={getImage(mainNews)} 
                            alt={getTitle(mainNews)} 
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                            onError={(e) => { e.target.src="https://via.placeholder.com/800x600?text=AGMK" }}
                        />
                        {/* Rasm ustiga qoraytirilgan qatlam (tungi rejimda to'qroq) */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 dark:from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition duration-300"></div>
                    </Link>
                </div>
                
                <div className="flex items-center gap-2 text-gray-400 text-sm mb-3 font-medium">
                    <Calendar size={16} className="text-[#c5a059]" /> {mainNews.date}
                </div>

                <h3 className="text-[#1e3a5f] dark:text-gray-100 font-bold text-2xl lg:text-3xl mb-3 leading-tight group-hover:text-[#c5a059] dark:group-hover:text-[#c5a059] transition-colors">
                    <Link to={`/news/${mainNews.slug}`}>{getTitle(mainNews)}</Link>
                </h3>
                
                <p className="text-gray-600 dark:text-gray-400 text-base line-clamp-3 mb-4 leading-relaxed transition-colors">
                   {mainNews.content ? mainNews.content.replace(/<[^>]*>?/gm, '') : getTitle(mainNews)}
                </p>

                <Link 
                    to={`/news/${mainNews.slug}`} 
                    className="text-[#2AABEE] dark:text-[#60a5fa] font-bold text-sm uppercase flex items-center gap-2 hover:gap-3 transition-all mt-auto w-max"
                >
                    {t.readMore} <ArrowRight size={16} />
                </Link>
            </div>

            {/* O'NG TOMON (RO'YXAT) */}
            <div className="flex flex-col justify-between gap-6">
                {sideNews.map((item, index) => (
                    <div key={index} className="flex gap-5 group items-start border-b border-gray-100 dark:border-slate-800 pb-6 last:border-0 last:pb-0 h-full transition-colors">
                        
                        <div className="w-40 h-28 shrink-0 rounded-lg overflow-hidden bg-gray-100 dark:bg-slate-800 relative">
                            <Link to={`/news/${item.slug}`}>
                                <img 
                                    src={getImage(item)} 
                                    alt={getTitle(item)} 
                                    className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                                    onError={(e) => { e.target.src="https://via.placeholder.com/300x200?text=News" }}
                                />
                            </Link>
                        </div>
                        
                        <div className="flex flex-col justify-center h-full">
                            <h4 className="text-[#1e3a5f] dark:text-gray-200 font-bold text-lg leading-snug mb-2 line-clamp-2 group-hover:text-[#c5a059] dark:group-hover:text-[#c5a059] transition-colors">
                                <Link to={`/news/${item.slug}`}>{getTitle(item)}</Link>
                            </h4>
                            <div className="flex items-center gap-2 text-gray-400 text-xs mb-3">
                                <Calendar size={14} /> {item.date}
                            </div>
                            <Link 
                                to={`/news/${item.slug}`} 
                                className="text-[#2AABEE] dark:text-[#60a5fa] text-[10px] font-bold uppercase hover:underline flex items-center gap-1 w-max"
                            >
                                {t.readMore} <ArrowRight size={12} />
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>

        {/* --- TUGMA --- */}
        <div className="text-center mt-16 pt-8 border-t border-gray-50 dark:border-slate-800 transition-colors">
            <Link 
                to="/news"
                className="inline-flex items-center gap-2 border-2 border-[#1e3a5f] dark:border-[#c5a059] text-[#1e3a5f] dark:text-[#c5a059] px-10 py-3 rounded font-bold text-xs uppercase tracking-widest transition duration-300 hover:bg-[#c5a059] hover:border-[#c5a059] hover:text-white dark:hover:bg-[#c5a059] dark:hover:text-white transform active:scale-95"
            >
                {t.viewAll} <ArrowRight size={16} />
            </Link>
        </div>

      </div>
    </div>
  );
};

export default LatestNews;