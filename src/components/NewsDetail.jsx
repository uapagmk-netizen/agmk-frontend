import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { Calendar, Eye, Clock, PenTool, Home, ChevronRight, Loader } from 'lucide-react';

// 1. TARJIMALAR LUG'ATI
const translations = {
  uz: {
    home: "Bosh sahifa",
    news: "Yangiliklar",
    notFound: "Yangilik topilmadi",
    loading: "Yuklanmoqda...",
    views: "marta ko'rildi",
    gallery: "Fotogalereya",
    latestNews: "So'nggi Yangiliklar",
    noOtherNews: "Boshqa yangiliklar topilmadi.",
    allNews: "Barcha yangiliklar",
    langCode: "oz"
  },
  ru: {
    home: "Главная",
    news: "Новости",
    notFound: "Новость не найдена",
    loading: "Загрузка...",
    views: "просмотров",
    gallery: "Фотогалерея",
    latestNews: "Последние Новости",
    noOtherNews: "Других новостей не найдено.",
    allNews: "Все новости",
    langCode: "ru"
  },
  en: {
    home: "Home",
    news: "News",
    notFound: "News not found",
    loading: "Loading...",
    views: "views",
    gallery: "Photo Gallery",
    latestNews: "Latest News",
    noOtherNews: "No other news found.",
    allNews: "All news",
    langCode: "en"
  }
};

const NewsDetail = () => {
  const { slug } = useParams();
  const location = useLocation();
  const [news, setNews] = useState(null);
  const [others, setOthers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fallbackImage = location.state?.imgUrl;

  // 2. JORIY TILNI ANIQLASH
  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang];

  useEffect(() => {
    setLoading(true);
    window.scrollTo(0, 0);

    // Keshlanishni oldini olish uchun aniq vaqt qo'shamiz
    const headers = { 'lang': t.langCode };
    const timestamp = Date.now();

    const fetchNewsDetail = fetch(`/api/news/view/${slug}?_t=${timestamp}`, { headers }).then(res => res.json());
    const fetchLatestNews = fetch(`/api/news?page=1&limit=6&_t=${timestamp}`, { headers }).then(res => res.json());

    Promise.all([fetchNewsDetail, fetchLatestNews])
      .then(([detailRes, latestRes]) => {
        if (detailRes.status && detailRes.data) {
            setNews(detailRes.data);
        }

        if (latestRes.data) {
            const freshNews = latestRes.data
                .filter(item => item.slug !== slug) 
                .slice(0, 5);
            setOthers(freshNews);
        }
        
        setLoading(false);
      })
      .catch(err => {
        console.error("Xato:", err);
        setLoading(false);
      });

  }, [slug, t.langCode]);

  const getMainImage = () => {
      if (news?.gallery && news.gallery.length > 0) return news.gallery[0].img;
      if (fallbackImage) return fallbackImage;
      return null;
  };

  const processNewsContent = (content) => {
      if (!content) return { body: "", signature: null };

      const lines = content.split(/\r\n|\n/).filter(line => line && line.trim().length > 0);
      if (lines.length === 0) return { body: "", signature: null };

      const lastLine = lines[lines.length - 1].trim();

      let signature = null;
      let bodyLines = lines;

      if (lastLine.length < 100) {
          signature = lastLine;
          bodyLines = lines.slice(0, lines.length - 1); 
      }

      const bodyHTML = bodyLines
        .map(line => `<p class="mb-4 text-justify leading-7">${line}</p>`)
        .join("");

      return { body: bodyHTML, signature };
  };

  // YUKLANISH HOLATI (Tungi rejim bilan)
  if (loading) return (
      <div className="h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 text-[#1e3a5f] dark:text-white transition-colors duration-300">
          <Loader size={40} className="animate-spin text-[#c5a059] mb-4" />
          <p className="ml-3 font-bold">{t.loading}</p>
      </div>
  );

  // TOPILMAGAN HOLAT
  if (!news) return (
      <div className="h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-900 text-[#1e3a5f] dark:text-white transition-colors duration-300">
          <div className="text-center font-bold text-xl">{t.notFound}</div>
      </div>
  );

  const mainImage = getMainImage();
  const { body, signature } = processNewsContent(news.content);

  return (
    // 3. ASOSIY FON Tungi rejimda dark:bg-slate-900
    <div className="bg-[#f8f9fa] dark:bg-slate-900 min-h-screen pt-32 pb-20 font-sans transition-colors duration-300">
      <div className="container mx-auto px-4 max-w-7xl">
        
        {/* BREADCRUMB */}
        <nav className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 mb-8 flex-wrap transition-colors">
            <Link to="/" className="flex items-center gap-1.5 hover:text-[#c5a059] transition-colors">
                <Home size={16} /> 
                <span className="hidden sm:inline">{t.home}</span>
            </Link>
            <ChevronRight size={16} className="text-gray-400 shrink-0" />
            
            <Link to="/news" className="hover:text-[#c5a059] transition-colors shrink-0">
                {t.news}
            </Link>
            <ChevronRight size={16} className="text-gray-400 shrink-0" />
            
            <span className="text-[#1e3a5f] dark:text-white font-bold truncate max-w-[200px] md:max-w-md lg:max-w-lg transition-colors">
                {news.title}
            </span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            
            {/* CHAP TOMON - ASOSIY YANGILIK */}
            <div className="lg:col-span-2">
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6 md:p-10 border border-gray-100 dark:border-slate-700 transition-colors duration-300">
                    
                    <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-[#1e3a5f] dark:text-white mb-6 leading-tight transition-colors">
                        {news.title}
                    </h1>

                    <div className="flex items-center flex-wrap gap-6 text-sm text-gray-500 dark:text-gray-400 mb-8 border-b border-gray-100 dark:border-slate-700 pb-6 transition-colors">
                        <div className="flex items-center gap-2">
                            <Calendar size={16} className="text-[#c5a059]" />
                            <span className="font-medium">{news.date}</span>
                        </div>
                        {news.views && (
                            <div className="flex items-center gap-2">
                                <Eye size={16} className="text-[#c5a059]" />
                                <span className="font-medium">{news.views} {t.views}</span>
                            </div>
                        )}
                    </div>

                    {mainImage && (
                        <div className="w-full mb-10 rounded-lg overflow-hidden shadow-md border dark:border-slate-700">
                             <img 
                                src={mainImage} 
                                alt={news.title} 
                                className="w-full h-auto object-cover"
                                onError={(e) => { e.target.style.display = 'none'; }}
                            />
                        </div>
                    )}

                    {/* ASOSIY MATN (prose-invert tungi rejimda matnni oqartiradi) */}
                    <div 
                        className="prose prose-lg dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 font-normal transition-colors"
                        dangerouslySetInnerHTML={{ __html: body }}
                    />

                    {/* IMZO BLOKI */}
                    {signature && (
                        <div className="mt-12 flex justify-end">
                            <div className="flex items-center gap-4 pl-8 pr-6 py-4 bg-gray-50 dark:bg-slate-700/50 border-r-4 border-[#c5a059] rounded-l-2xl shadow-sm transition-colors">
                                <div className="text-right">
                                    <span className="block text-base font-bold text-[#1e3a5f] dark:text-white italic transition-colors">
                                        {signature}
                                    </span>
                                </div>
                                <div className="w-10 h-10 bg-[#1e3a5f] dark:bg-[#c5a059] rounded-full flex items-center justify-center text-white shadow-md transition-colors">
                                    <PenTool size={18} />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* FOTOGALEREYA */}
                    {news.gallery && news.gallery.length > 1 && (
                        <div className="mt-12 pt-8 border-t border-gray-100 dark:border-slate-700 transition-colors">
                            <h3 className="text-xl font-bold text-[#1e3a5f] dark:text-white mb-6 transition-colors">{t.gallery}</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {news.gallery.slice(1).map((item, index) => (
                                    <div key={index} className="rounded-lg overflow-hidden h-64 shadow-sm hover:shadow-md transition cursor-pointer border dark:border-slate-700">
                                        <img 
                                            src={item.img} 
                                            alt={`Gallery ${index}`} 
                                            className="w-full h-full object-cover hover:scale-105 transition duration-500"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* O'NG TOMON - YON PANEL (SIDEBAR) */}
            <div className="lg:col-span-1">
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-6 border border-gray-100 dark:border-slate-700 sticky top-32 transition-colors duration-300">
                    <h3 className="text-lg font-bold text-[#1e3a5f] dark:text-white mb-6 border-l-4 border-[#c5a059] pl-3 uppercase tracking-wide transition-colors">
                        {t.latestNews}
                    </h3>
                    
                    <div className="flex flex-col gap-6">
                        {others.length > 0 ? others.map((item, index) => (
                            <Link 
                                key={index} 
                                to={`/news/${item.slug}`} 
                                state={{ imgUrl: item.url }} 
                                className="group flex gap-4 items-start pb-6 border-b border-gray-50 dark:border-slate-700 last:border-0 last:pb-0 transition-colors"
                            >
                                <div className="w-24 h-20 shrink-0 rounded-md overflow-hidden bg-gray-100 dark:bg-slate-700 relative shadow-sm transition-colors">
                                    <img 
                                        src={item.url} 
                                        alt={item.title} 
                                        className="w-full h-full object-cover group-hover:scale-110 transition duration-500"
                                        onError={(e) => {e.target.src = "https://via.placeholder.com/150?text=AGMK"}}
                                    />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-[#1e3a5f] dark:text-gray-200 leading-snug line-clamp-2 group-hover:text-[#c5a059] dark:group-hover:text-[#c5a059] transition mb-2">
                                        {item.title}
                                    </h4>
                                    <div className="flex items-center gap-1 text-xs text-gray-400">
                                        <Clock size={12} /> {item.date}
                                    </div>
                                </div>
                            </Link>
                        )) : (
                            <p className="text-sm text-gray-400">{t.noOtherNews}</p>
                        )}
                    </div>

                    <Link 
                        to="/news"
                        className="block w-full text-center mt-8 py-3 border border-[#1e3a5f] dark:border-[#c5a059] text-[#1e3a5f] dark:text-[#c5a059] font-bold text-xs uppercase rounded hover:bg-[#1e3a5f] dark:hover:bg-[#c5a059] hover:text-white dark:hover:text-white transition duration-300 shadow-sm"
                    >
                        {t.allNews}
                    </Link>
                </div>
            </div>

        </div>
      </div>
    </div>
  );
};

export default NewsDetail;