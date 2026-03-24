import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Sparkles, Loader2, Info, Square } from 'lucide-react';

// --- TARJIMALAR LUG'ATI ---
const translations = {
  uz: {
    assistant: "Korporativ yordamchi",
    placeholder: "Xabaringizni yozing...",
    emptyTitle: "AI Yordamchi",
    emptyDesc: "Savolingizni bering, men yordam berishga tayyorman.",
    typing: "AI yozmoqda...",
    error: "Xatolik yuz berdi. Qayta urinib ko'ring.",
    vacanciesFound: "ta vakansiya"
  },
  ru: {
    assistant: "Корпоративный помощник",
    placeholder: "Напишите сообщение...",
    emptyTitle: "ИИ Помощник",
    emptyDesc: "Задайте вопрос, я готов помочь.",
    typing: "ИИ печатает...",
    error: "Ошибка. Попробуйте еще раз.",
    vacanciesFound: "вакансий"
  },
  en: {
    assistant: "Corporate Assistant",
    placeholder: "Type a message...",
    emptyTitle: "AI Assistant",
    emptyDesc: "Ask a question, I'm ready to help.",
    typing: "AI is typing...",
    error: "Error occurred. Try again.",
    vacanciesFound: "vacancies"
  }
};

const AiChat = () => {
  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang];

  // --- JORIY FOYDALANUVCHINI ANIQLASH (Token orqali) ---
  const currentToken = localStorage.getItem('token') || 'guest';

  // --- STATELAR (Token ga bog'langan LocalStorage) ---
  const [messages, setMessages] = useState(() => {
      const savedData = localStorage.getItem('ai_chat_data');
      if (savedData) {
          try {
              const parsed = JSON.parse(savedData);
              // Faqat joriy tokenga tegishli xabarlarni yuklaymiz
              if (parsed.token === currentToken) {
                  return parsed.messages || [];
              }
          } catch(e) { console.error("Xotirani o'qishda xatolik:", e); }
      }
      return []; // Token o'zgargan bo'lsa (Login/Logout), toza chat qaytadi
  });

  const [sessionId] = useState(() => {
      const savedSession = localStorage.getItem('ai_chat_session_data');
      if (savedSession) {
          try {
              const parsed = JSON.parse(savedSession);
              if (parsed.token === currentToken) {
                  return parsed.sessionId;
              }
          } catch(e) {}
      }
      return "user_" + Math.random().toString(36).substr(2, 9);
  });

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [abortCtrl, setAbortCtrl] = useState(null);
  const messagesEndRef = useRef(null);

  // --- Xotiraga saqlash (Har doim token bilan birga saqlaydi) ---
  useEffect(() => {
      localStorage.setItem('ai_chat_data', JSON.stringify({ token: currentToken, messages }));
      localStorage.setItem('ai_chat_session_data', JSON.stringify({ token: currentToken, sessionId }));
  }, [messages, currentToken, sessionId]);

  // --- AVTOMATIK SKROLL ---
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // --- SO'ROVNI TO'XTATISH FUNKSIYASI ---
  const handleStop = () => {
    if (abortCtrl) {
      abortCtrl.abort();
      setAbortCtrl(null);
      setIsLoading(false);
    }
  };

  // --- XABAR YUBORISH FUNKSIYASI ---
  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const controller = new AbortController();
    setAbortCtrl(controller);

    const currentTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const userMsg = { id: Date.now(), text: input, sender: 'user', time: currentTime };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('https://live-breeding-cartridge-sharon.trycloudflare.com/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          message: userMsg.text, 
          session_id: sessionId 
        }),
        signal: controller.signal 
      });

      if (!response.ok) throw new Error("Server xatosi");

      const data = await response.json();

      const aiTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const aiMsg = { 
        id: Date.now() + 1, 
        text: data.reply, 
        sender: 'ai', 
        time: aiTime,
        vacancyCount: data.vacancy_count
      };
      
      setMessages(prev => [...prev, aiMsg]);

    } catch (error) {
      if (error.name === 'AbortError') {
        console.log("So'rov foydalanuvchi tomonidan to'xtatildi.");
      } else {
        console.error("Chat error:", error);
        const errorMsg = { 
          id: Date.now() + 1, 
          text: t.error, 
          sender: 'ai', 
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
          isError: true 
        };
        setMessages(prev => [...prev, errorMsg]);
      }
    } finally {
      setIsLoading(false);
      setAbortCtrl(null);
    }
  };

  return (
    <div className="flex justify-center h-full w-full bg-white dark:bg-[#080c16] transition-colors duration-300 relative overflow-hidden p-0 md:p-4 lg:p-6">
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-chat-scroll::-webkit-scrollbar { width: 6px; }
        .custom-chat-scroll::-webkit-scrollbar-track { background: transparent; }
        .custom-chat-scroll::-webkit-scrollbar-thumb { background-color: #d6cfc7; border-radius: 20px; }
        .dark .custom-chat-scroll::-webkit-scrollbar-thumb { background-color: #334155; }
      `}} />

      <div className="flex flex-col h-full w-full max-w-5xl bg-[#faf7f2] dark:bg-[#0b1120] md:rounded-2xl shadow-2xl overflow-hidden border border-gray-200 dark:border-slate-700/60 relative z-10">
        
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.02] pointer-events-none mix-blend-multiply" style={{ backgroundImage: 'url("https://www.transparenttextures.com/patterns/cubes.png")' }}></div>

        {/* --- HEADER --- */}
        <div className="flex-none bg-[#1e3a5f] dark:bg-slate-800/95 shadow-md px-4 py-3 flex items-center justify-between z-20">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 dark:bg-[#12243d] rounded-full flex items-center justify-center shrink-0 backdrop-blur-sm border border-white/10">
                    <Sparkles size={20} className="text-[#c5a059]" />
                </div>
                <div>
                    <h2 className="text-[16px] font-bold text-white leading-tight">AI OKMK<span className="text-[#c5a059]">_CHAT</span></h2>
                </div>
            </div>
        </div>

        {/* --- CHAT MAYDONI --- */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5 space-y-4 z-10 custom-chat-scroll flex flex-col relative">
            
            {messages.length === 0 && (
                <div className="flex-1 flex flex-col items-center justify-center text-center opacity-70">
                    <div className="w-20 h-20 bg-[#1e3a5f]/10 dark:bg-[#c5a059]/10 rounded-full flex items-center justify-center mb-3 shadow-inner">
                        <Bot size={40} className="text-[#1e3a5f] dark:text-[#c5a059]" />
                    </div>
                    <h3 className="text-lg font-bold text-[#1e3a5f] dark:text-gray-200 mb-1">{t.emptyTitle}</h3>
                    <p className="text-xs text-[#1e3a5f]/70 dark:text-gray-400 max-w-[250px] font-medium">{t.emptyDesc}</p>
                </div>
            )}

            {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-1 duration-200 shrink-0`}>
                    
                    {msg.sender === 'ai' && (
                        <div className="w-7 h-7 rounded-full bg-[#1e3a5f] flex items-center justify-center shrink-0 mr-2 mt-auto shadow-sm hidden sm:flex">
                            <Bot size={14} className="text-white" />
                        </div>
                    )}

                    <div className={`relative max-w-[85%] md:max-w-[650px] px-3.5 py-2.5 shadow-sm ${
                        msg.sender === 'user' 
                        ? 'bg-[#1e3a5f] dark:bg-[#c5a059] text-white rounded-2xl rounded-br-[4px]' 
                        : msg.isError 
                            ? 'bg-red-50 dark:bg-red-900/30 border border-red-100 dark:border-red-800/50 text-red-600 dark:text-red-400 rounded-2xl rounded-bl-[4px]' 
                            : 'bg-white dark:bg-slate-800 border border-gray-200/60 dark:border-slate-700/60 text-[#1e3a5f] dark:text-gray-200 rounded-2xl rounded-bl-[4px]' 
                    }`}>
                        
                        {msg.vacancyCount > 0 && (
                            <div className="flex items-center gap-1 mb-1.5 text-[10px] font-bold text-[#c5a059] bg-[#c5a059]/10 px-1.5 py-0.5 rounded w-fit">
                                <Info size={12} /> {msg.vacancyCount} {t.vacanciesFound}
                            </div>
                        )}

                        <div className="text-[14px] sm:text-[15px] leading-snug whitespace-pre-wrap break-words">
                            {msg.text}
                        </div>

                        <div className={`text-[9px] text-right mt-1 ${msg.sender === 'user' ? 'text-white/70' : 'text-gray-400/80'}`}>
                            {msg.time}
                        </div>
                    </div>
                </div>
            ))}

            {isLoading && (
                <div className="flex justify-start animate-in fade-in duration-200 shrink-0">
                    <div className="w-7 h-7 rounded-full bg-[#1e3a5f] flex items-center justify-center shrink-0 mr-2 mt-auto shadow-sm hidden sm:flex">
                        <Bot size={14} className="text-white" />
                    </div>
                    <div className="bg-white dark:bg-slate-800 border border-gray-200/60 dark:border-slate-700/60 rounded-2xl rounded-bl-[4px] px-3 py-2.5 shadow-sm flex items-center gap-1">
                        <div className="w-1.5 h-1.5 bg-[#1e3a5f]/40 dark:bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-1.5 h-1.5 bg-[#1e3a5f]/40 dark:bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-1.5 h-1.5 bg-[#1e3a5f]/40 dark:bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                    </div>
                </div>
            )}

            <div ref={messagesEndRef} className="shrink-0 h-1" />
        </div>

        {/* --- INPUT QISMI --- */}
        <div className="flex-none bg-[#1e3a5f] dark:bg-slate-800/95 shadow-md px-2 py-3 sm:p-4 z-20">
            <form onSubmit={handleSend} className="relative flex items-center max-w-4xl mx-auto">
                <input 
                    type="text" 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={t.placeholder}
                    disabled={isLoading}
                    className="w-full bg-white dark:bg-slate-900 border border-transparent dark:border-slate-700 text-[#1e3a5f] dark:text-white text-[14px] rounded-full pl-5 pr-14 py-3.5 focus:outline-none focus:ring-2 focus:ring-[#c5a059]/70 transition-all disabled:opacity-80 shadow-inner"
                />
                
                {isLoading ? (
                    <button 
                        type="button"
                        onClick={handleStop}
                        className="absolute right-1.5 flex items-center justify-center w-10 h-10 rounded-full bg-[#1e3a5f] text-white hover:bg-red-500 transition-colors duration-300 shadow-md active:scale-95 group"
                        title="To'xtatish"
                    >
                        <Square size={14} className="fill-current group-hover:scale-110 transition-transform" />
                    </button>
                ) : (
                    <button 
                        type="submit"
                        disabled={!input.trim()}
                        className={`absolute right-1.5 rounded-full flex items-center justify-center w-10 h-10 transition-all duration-300
                            ${!input.trim() 
                                ? 'bg-gray-200 dark:bg-slate-700 text-gray-400 dark:text-gray-500 cursor-not-allowed' 
                                : 'bg-[#c5a059] text-white hover:bg-[#b08d55] active:scale-95 cursor-pointer shadow-md' 
                            }
                        `}
                    >
                        <Send size={18} className="-ml-0.5" />
                    </button>
                )}
            </form>
        </div>

      </div>
    </div>
  );
};

export default AiChat;