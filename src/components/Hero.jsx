import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react'; 
import { useNavigate } from 'react-router-dom';

// 1. TIL UCHUN TARJIMALAR LUG'ATI
const translations = {
  uz: {
    subtitle: "Ishonchli kelajak sari",
    desc: "Bizning asosiy maqsadimiz — ishlab chiqarish samaradorligini oshirish va xodimlarimizga qulay sharoitlar yaratishdir.",
    chatBtn: "AI OKMK_CHAT"
  },
  ru: {
    subtitle: "К надежному будущему",
    desc: "Наша основная цель — повышение эффективности производства и создание комфортных условий для наших сотрудников.",
    chatBtn: "AI АГМК_ЧАТ"
  },
  en: {
    subtitle: "Towards a reliable future",
    desc: "Our main goal is to increase production efficiency and create comfortable conditions for our employees.",
    chatBtn: "AI AMMC_CHAT"
  }
};

const Hero = () => {
  const images = [
    "/agmk-building.jpg",
    "/kalmakir.png"
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const navigate = useNavigate();

  // 2. TANLANGAN TILNI OLISH
  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang]; // Tarjimalarni 't' ga saqlab olamiz

  useEffect(() => {
    const interval = setInterval(() => {
      nextSlide();
    }, 4000); 
    return () => clearInterval(interval);
  }, [currentIndex]); 

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % images.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + images.length) % images.length);
  };

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  const handleChatNavigation = () => {
    const token = localStorage.getItem('token');
    if (token) {
        navigate('/ai-chat');
    } else {
        navigate('/ai-chat'); 
    }
  };

  return (
    // dark: klasslari bu yerda Hero fonini o'zgartirish uchun kerak bo'ladi (garchi rasm yopib tursa ham zaxira sifatida yaxshi)
    <div className="relative h-[650px] w-full bg-[#1e3a5f] dark:bg-black overflow-hidden group transition-colors duration-300">
      
      {/* RASMLAR KARUSELI */}
      {images.map((img, index) => (
        <div 
          key={index}
          className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out
            ${index === currentIndex ? 'opacity-100 scale-105' : 'opacity-0 scale-100'}
          `}
          style={{ backgroundImage: `url('${img}')`, transition: 'opacity 1s ease-in-out, transform 5s linear' }}
        ></div>
      ))}
      
      {/* 3. TUNGI REJIM EFFEKTLARI (Overlay) */}
      {/* dark:bg-[#0f172a]/90 -> Tungi rejimda rasm ustidagi qora parda qalinlashadi */}
      <div className="absolute inset-0 bg-[#1e3a5f]/80 dark:bg-black/80 mix-blend-multiply z-10 transition-colors duration-300"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-[#1e3a5f]/40 dark:to-black/60 z-10 transition-colors duration-300"></div>

      {/* CHAP VA O'NG TUGMALARI */}
      <button onClick={prevSlide} className="absolute left-4 top-1/2 transform -translate-y-1/2 z-30 bg-white/20 hover:bg-[#c5a059] text-white p-2 rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100">
        <ChevronLeft size={32} />
      </button>

      <button onClick={nextSlide} className="absolute right-4 top-1/2 transform -translate-y-1/2 z-30 bg-white/20 hover:bg-[#c5a059] text-white p-2 rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100">
        <ChevronRight size={32} />
      </button>

      {/* ASOSIY KONTENT */}
      <div className="relative container mx-auto px-4 h-full flex flex-col items-center justify-center text-center text-white pt-10 z-20">
        
        <h1 className="text-2xl md:text-5xl font-bold mb-6 drop-shadow-2xl tracking-tight animate-fade-in-up">
          <span className="text-gray-200 text-xl md:text-3xl font-light mt-2 block italic">
            {t.subtitle}
          </span>
        </h1>
        
        <p className="text-base md:text-xl text-gray-100 mb-10 max-w-3xl font-light leading-relaxed drop-shadow-md">
          {t.desc}
        </p>

        {/* PASTKI NUQTALAR (Dots) */}
        <div className="flex gap-3 mb-10 mt-4">
            {images.map((_, index) => (
              <div 
                key={index}
                onClick={() => goToSlide(index)}
                className={`w-3 h-3 rounded-full cursor-pointer transition-all duration-300 border border-white/50
                  ${index === currentIndex ? 'bg-white scale-125 w-8' : 'bg-white/30 hover:bg-white/60'}
                `}
              ></div>
            ))}
        </div>

        {/* CHAT TUGMASI */}
        <button 
            onClick={handleChatNavigation}
            className="group/btn relative flex items-center justify-center gap-3 bg-white text-[#1e3a5f] px-10 py-4 rounded-full font-bold uppercase tracking-widest text-xs transition-all duration-300 shadow-xl hover:shadow-[0_0_30px_rgba(197,160,89,0.5)] hover:bg-[#c5a059] hover:text-white transform active:scale-95"
        >
            <Sparkles size={20} className="text-[#c5a059] group-hover/btn:text-white transition-colors" />
            {t.chatBtn}
        </button>

      </div>
    </div>
  );
};

export default Hero;