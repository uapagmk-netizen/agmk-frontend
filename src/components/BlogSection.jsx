import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar } from 'lucide-react';

const BlogSection = () => {
  const [newsList, setNewsList] = useState([]);
  const [loading, setLoading] = useState(true);

  const stripHtml = (html) => {
     if (!html) return "";
     const doc = new DOMParser().parseFromString(html, 'text/html');
     return doc.body.textContent || "";
  };

  useEffect(() => {
    fetch('/api/news', { headers: { 'lang': 'oz' } })
      .then(res => res.json())
      .then(data => {
        setNewsList(data.data || []);
        setLoading(false);
      })
      .catch(err => {
        console.error("Xato:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-center py-20">Yuklanmoqda...</div>;
  if (newsList.length === 0) return null;

  const mainNews = newsList[0];
  const sideNews = newsList.slice(1, 4);

  return (
    <div className="bg-white py-16 border-t border-gray-100">
      <div className="container mx-auto px-4">
        
        {/* Sarlavha */}
        <div className="flex items-center gap-3 mb-10">
          <div className="w-1 h-6 bg-[#1e3a5f]"></div>
          <h2 className="text-xl md:text-2xl font-bold text-[#1e3a5f] uppercase tracking-wider">
            So'nggi Yangiliklar
          </h2>
        </div>

        {/* --- GRID TUZILMASI --- */}
        {/* items-center: Chap va O'ng tomonni vertikal markazlaydi */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-12">
          
          {/* 1. CHAP TOMON (KATTA YANGILIK) */}
          <div className="group cursor-pointer flex flex-col h-full justify-center">
            {/* Rasm */}
            <div className="relative overflow-hidden rounded-xl mb-6 h-[350px] md:h-[400px] w-full shadow-lg">
              <img 
                src={mainNews.url} 
                alt={mainNews.title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                onError={(e) => {e.target.src = "https://via.placeholder.com/800x600?text=No+Image"}}
              />
            </div>

            {/* Matn qismi */}
            <div>
                <div className="flex items-center gap-2 text-sm text-gray-400 mb-3">
                   <Calendar size={16} className="text-[#c5a059]"/> {mainNews.date}
                </div>

                <h3 className="text-2xl md:text-3xl font-bold text-[#1e3a5f] mb-4 leading-tight group-hover:text-[#c5a059] transition">
                  {mainNews.title}
                </h3>
                
                <p className="text-gray-600 text-base line-clamp-3 mb-6">
                  {stripHtml(mainNews.content)}
                </p>

                <Link 
                    to={`/news/${mainNews.slug}`} 
                    state={{ imgUrl: mainNews.url }} 
                    className="text-[#3b82f6] font-bold uppercase tracking-widest text-sm flex items-center gap-2 hover:gap-3 transition-all"
                >
                  Batafsil o'qish <ArrowRight size={16}/>
                </Link>
            </div>
          </div>


          {/* 2. O'NG TOMON (RO'YXAT) */}
          <div className="flex flex-col gap-8">
            {sideNews.map((item, index) => (
              <div key={index} className="flex gap-6 group cursor-pointer border-b border-gray-100 pb-6 last:border-0 last:pb-0 items-center">
                
                {/* --- KICHIK RASM (KATTALASHTIRILDI) --- */}
                {/* Oldin w-32 edi, hozir w-48 (taxminan 190px) */}
                <div className="w-40 h-28 md:w-48 md:h-32 shrink-0 overflow-hidden rounded-lg shadow-md">
                  <img 
                    src={item.url} 
                    alt={item.title} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={(e) => {e.target.src = "https://via.placeholder.com/150?text=No"}}
                  />
                </div>

                {/* Matn qismi */}
                <div className="flex flex-col justify-center py-1">
                  <h4 className="text-base md:text-lg font-bold text-[#1e3a5f] line-clamp-2 leading-snug group-hover:text-[#c5a059] transition mb-3">
                    {item.title}
                  </h4>
                  <span className="text-xs text-gray-400 flex items-center gap-1 mb-3">
                    <Calendar size={14}/> {item.date}
                  </span>
                  
                  <Link 
                    to={`/news/${item.slug}`} 
                    state={{ imgUrl: item.url }}
                    className="text-[#3b82f6] text-xs font-bold uppercase inline-flex items-center gap-1 hover:gap-2 transition-all"
                  >
                    Batafsil o'qish <ArrowRight size={12}/>
                  </Link>
                </div>

              </div>
            ))}
          </div>

        </div>

        {/* --- PASTKI TUGMA --- */}
        <div className="flex justify-center mt-6">
            <Link 
              to="/news" 
              className="inline-flex items-center gap-3 px-12 py-4 border-2 border-[#1e3a5f] text-[#1e3a5f] font-bold uppercase tracking-widest text-xs hover:bg-[#1e3a5f] hover:text-white transition duration-300 rounded-sm shadow-sm hover:shadow-lg"
            >
              Barcha yangiliklarni ko'rish
              <ArrowRight size={16} />
            </Link>
        </div>

      </div>
    </div>
  );
};

export default BlogSection;