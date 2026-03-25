import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Clock, Megaphone, AlertCircle, CheckCircle2, Loader2, X, ArrowUpRight, ArrowDownLeft, Users, ShieldCheck, Send, ChevronRight, Search, Filter, ChevronDown } from 'lucide-react';
import API from '../../api';

const translations = {
  uz: {
    pageTitle: "Bildirishnomalar",
    loading: "Xabarlar yuklanmoqda...",
    loadMore: "Yana yuklash",
    noDataIncoming: "Sizga kelgan yangi bildirishnomalar yo'q",
    noDataOutgoing: "Siz hali hech qanday bildirishnoma yubormadingiz",
    error: "Ma'lumotlarni yuklashda xatolik yuz berdi",
    newBadge: "YANGI",
    close: "Yopish",
    tabIncoming: "Menga yuborilgan",
    tabOutgoing: "Men yuborgan",
    searchPlaceholderNotif: "Qidirish (F.I.O yoki Tabel)...",
    filterAll: "Barcha turlar",
    filterIndiv: "Shaxsiy xabarlar",
    filterGroup: "Guruhga",
    filterSubgroup: "Qism-guruhga",
    filterDep: "Bo'limga",
    filterEnt: "Korxonaga",
    filterAllTarget: "Barchaga",
    noData: "Ma'lumot topilmadi",
    sendNotificationBtn: "Bildirishnoma yuborish"
  },
  ru: {
    pageTitle: "Уведомления",
    loading: "Загрузка сообщений...",
    loadMore: "Загрузить еще",
    noDataIncoming: "У вас нет новых входящих уведомлений",
    noDataOutgoing: "Вы еще не отправляли уведомления",
    error: "Произошла ошибка при загрузке данных",
    newBadge: "НОВОЕ",
    close: "Закрыть",
    tabIncoming: "Входящие",
    tabOutgoing: "Отправленные",
    searchPlaceholderNotif: "Поиск (Ф.И.О или Табель)...",
    filterAll: "Все типы",
    filterIndiv: "Личные сообщения",
    filterGroup: "Группе",
    filterSubgroup: "Подгруппе",
    filterDep: "Отделу",
    filterEnt: "Предприятию",
    filterAllTarget: "Всем",
    noData: "Данные не найдены",
    sendNotificationBtn: "Отправить уведомление"
  },
  en: {
    pageTitle: "Notifications",
    loading: "Loading messages...",
    loadMore: "Load more",
    noDataIncoming: "You have no new incoming notifications",
    noDataOutgoing: "You haven't sent any notifications yet",
    error: "An error occurred while loading data",
    newBadge: "NEW",
    close: "Close",
    tabIncoming: "Incoming",
    tabOutgoing: "Sent by me",
    searchPlaceholderNotif: "Search (Name or ID)...",
    filterAll: "All types",
    filterIndiv: "Individual messages",
    filterGroup: "To Group",
    filterSubgroup: "To Subgroup",
    filterDep: "To Department",
    filterEnt: "To Enterprise",
    filterAllTarget: "To All",
    noData: "No data found",
    sendNotificationBtn: "Send notification"
  }
};

const decodeTokenSafe = (token) => {
  try {
    if (!token) return null;
    let payload = token.split('.')[1];
    if (!payload) return null;
    payload = payload.replace(/-/g, '+').replace(/_/g, '/');
    const padLength = (4 - (payload.length % 4)) % 4;
    payload = payload.padEnd(payload.length + padLength, '=');
    const decodedPayload = decodeURIComponent(
      window.atob(payload).split('').map((c) => {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
      }).join('')
    );
    return JSON.parse(decodedPayload);
  } catch {
    return null;
  }
};

const Notifications = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  const [selectedNotif, setSelectedNotif] = useState(null); 
  const [activeTab, setActiveTab] = useState('incoming');

  const [searchQuery, setSearchQuery] = useState('');
  const [targetFilter, setTargetFilter] = useState('');

  // Faqat role_id = 3 uchun yuborish imkonini yashiramiz
  const [canSendNotifications, setCanSendNotifications] = useState(false);

  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang] || translations['uz'];
  const apiLang = currentLang === 'uz' ? 'oz' : currentLang;
  const BASE_URL = API?.defaults?.baseURL?.replace(/\/$/, '') || 'http://192.168.59.73:8080';

  const getFullImageUrl = (url) => {
      if (!url) return null;
      if (url.startsWith('http')) return url;
      return `${BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
  };

  const formatDate = (dateString) => {
      if (!dateString) return "";
      const parts = dateString.split('-');
      return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : dateString;
  };

  const fetchNotifications = useCallback(async (pageNumber, isInitial = false) => {
    if (isInitial) {
        setLoading(true);
        setError(false);
    } else {
        setLoadingMore(true);
    }

    try {
      const params = new URLSearchParams({
        page: pageNumber,
        size: 20
      });

      if (targetFilter) params.append('target_type', targetFilter);
      if (targetFilter === 'INDIVIDUAL' && searchQuery.trim()) {
          params.append('search_q', searchQuery.trim());
      }

      const res = await API.get(`/notifications/my?${params.toString()}`, { 
          headers: { 'lang': apiLang } 
      });
      
      const newData = res.data || [];
      
      if (newData.length < 20) setHasMore(false); 
      else setHasMore(true);

      if (isInitial) {
        setNotifications(newData);
      } else {
        setNotifications(prev => [...prev, ...newData]);
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError(true);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [apiLang, targetFilter, searchQuery]); 

  useEffect(() => {
    const token = localStorage.getItem('token');
    const decoded = decodeTokenSafe(token);
    const roleId = Number(decoded?.role_id);
    setCanSendNotifications(Number.isFinite(roleId) && roleId !== 3);
  }, []);

  useEffect(() => {
    if (!canSendNotifications && activeTab === 'outgoing') {
      setActiveTab('incoming');
    }
  }, [canSendNotifications, activeTab]);

  useEffect(() => {
    if (targetFilter !== 'INDIVIDUAL') {
        setSearchQuery('');
    }
    setPage(1);
    fetchNotifications(1, true);
  }, [apiLang, targetFilter, fetchNotifications]);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    setPage(1);
    fetchNotifications(1, true);
  };

  const loadMore = () => {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchNotifications(nextPage, false);
  };

  const handleNotifClick = async (notif) => {
      setSelectedNotif(notif);
      if (!notif.is_read && !notif.is_mine) {
          setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, is_read: true } : n));
          try {
              await API.post(`/notifications/${notif.id}/read`, {}, { headers: { 'lang': apiLang } });
              window.dispatchEvent(new Event('notificationRead')); 
          } catch (err) {
              console.error("Read error:", err);
          }
      }
  };

  const filteredNotifications = notifications.filter(n => {
      if (activeTab === 'incoming') return !n.is_mine; 
      if (activeTab === 'outgoing') return n.is_mine;  
      return true;
  });

  const renderSenderInfo = (sender, isMine) => {
      if (!sender) return null;
      if (sender.role_id === 8 && !sender.prof) return null;
      const showFio = sender.role_id !== 8 && !isMine;

      return (
          <div className="mt-3 pt-3 border-t border-gray-100 dark:border-slate-700/60 flex justify-end items-center flex-wrap gap-2 text-[12px]">
              {sender.prof && <span className={`font-medium text-gray-500 ${showFio ? 'border-r pr-2' : ''}`}>{sender.prof}</span>}
              {showFio && <span className="font-bold text-[#1e3a5f] dark:text-gray-300">{sender.fio}</span>}
          </div>
      );
  };

  return (
    <div className="h-full w-full bg-[#f4f7fa] dark:bg-[#0b1120] overflow-y-auto p-3 sm:p-4 lg:p-8 relative custom-scrollbar transition-colors">
        <div className="max-w-[1100px] mx-auto w-full relative z-10 pb-20">
            
            {/* Sarlavha va Tugma qismi */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
                <div className="flex items-center gap-3 sm:gap-4">
                    <div className="bg-[#1e3a5f] dark:bg-[#c5a059] p-2.5 sm:p-3 rounded-xl sm:rounded-2xl shadow-md shrink-0">
                        <Bell size={24} className="text-[#c5a059] dark:text-white sm:w-6 sm:h-6" />
                    </div>
                    <h1 className="text-2xl sm:text-4xl font-black text-[#1e3a5f] dark:text-white tracking-tight">{t.pageTitle}</h1>
                </div>

                {/* TUGMA: faqat role_id != 3 */}
                {canSendNotifications && (
                  <button 
                      onClick={() => navigate('/admin/send-notification')} 
                      className="flex items-center justify-center gap-2 bg-[#1e3a5f] dark:bg-[#c5a059] text-white px-4 py-2 sm:py-2.5 rounded-xl font-semibold text-xs sm:text-sm shadow-md hover:opacity-90 transition-opacity active:scale-95 w-max self-end sm:self-auto shrink-0"
                  >
                      <Send size={16} className="shrink-0" />
                      {t.sendNotificationBtn}
                  </button>
                )}
            </div>

            {/* Filtrlar paneli */}
            <div className="flex flex-col lg:flex-row gap-4 mb-8 bg-white dark:bg-slate-800 p-4 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700">
                
                <div className="flex bg-gray-100 dark:bg-slate-900 p-1.5 rounded-xl shrink-0">
                    <button onClick={() => setActiveTab('incoming')} className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'incoming' ? 'bg-[#1e3a5f] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200 dark:hover:bg-slate-800'}`}>
                        <ArrowDownLeft size={16} className={activeTab === 'incoming' ? 'text-[#c5a059]' : ''}/> {t.tabIncoming}
                    </button>

                    {/* OUTGOING TAB: faqat role_id != 3 */}
                    {canSendNotifications && (
                      <button onClick={() => setActiveTab('outgoing')} className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'outgoing' ? 'bg-[#1e3a5f] text-white shadow-sm' : 'text-gray-500 hover:bg-gray-200 dark:hover:bg-slate-800'}`}>
                          <ArrowUpRight size={16} className={activeTab === 'outgoing' ? 'text-[#c5a059]' : ''}/> {t.tabOutgoing}
                      </button>
                    )}
                </div>

                <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row flex-1 gap-3 sm:justify-end">
                    
                    <div className="relative w-full sm:w-auto min-w-[200px]">
                        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <select 
                            value={targetFilter} 
                            onChange={(e) => setTargetFilter(e.target.value)}
                            className="w-full pl-10 pr-8 py-2.5 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-[#1e3a5f] dark:text-gray-200 rounded-xl text-sm font-bold focus:outline-none focus:border-[#1e3a5f] transition-colors appearance-none cursor-pointer"
                        >
                            <option value="">{t.filterAll}</option>
                            <option value="INDIVIDUAL">{t.filterIndiv}</option>
                            <option value="GROUP">{t.filterGroup}</option>
                            <option value="SUBGROUP">{t.filterSubgroup}</option>
                            <option value="DEP">{t.filterDep}</option>
                            <option value="ENT">{t.filterEnt}</option>
                            <option value="ALL">{t.filterAllTarget}</option>
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
                    </div>

                    {targetFilter === 'INDIVIDUAL' && (
                        <div className="flex items-center gap-2 w-full sm:w-auto animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="relative w-full">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input 
                                    type="text" 
                                    placeholder={t.searchPlaceholderNotif} 
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full sm:w-60 pl-10 pr-8 py-2.5 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-[#1e3a5f] dark:text-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#1e3a5f] transition-colors placeholder:text-gray-400"
                                />
                                {searchQuery && (
                                    <button 
                                        type="button"
                                        onClick={() => { setSearchQuery(''); setPage(1); fetchNotifications(1, true); }}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors"
                                    >
                                        <X size={16} />
                                    </button>
                                )}
                            </div>
                            <button 
                                type="submit" 
                                className="bg-[#1e3a5f] text-white p-2.5 rounded-xl hover:opacity-90 transition-opacity shadow-sm shrink-0"
                                title={t.searchBtn}
                            >
                                <Search size={20} />
                            </button>
                        </div>
                    )}
                </form>
            </div>

            {loading ? (
                <div className="py-20 text-center"><Loader2 className="animate-spin mx-auto text-[#c5a059]" size={40} /></div>
            ) : error ? (
                <div className="bg-white dark:bg-slate-800 p-10 rounded-3xl text-center text-red-500 border border-red-100">{t.error}</div>
            ) : filteredNotifications.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 p-16 rounded-3xl text-center text-gray-400 border border-gray-100 dark:border-slate-700">
                    <Megaphone size={48} className="mx-auto mb-4 opacity-20" />
                    <p className="font-bold text-xl">{t.noData}</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredNotifications.map((notif) => (
                        <div 
                            key={notif.id}
                            onClick={() => handleNotifClick(notif)}
                            className={`relative bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border cursor-pointer group transition-all hover:shadow-md flex gap-4 ${!notif.is_read && !notif.is_mine ? 'border-l-4 border-l-[#c5a059]' : 'border-gray-100 dark:border-slate-700'}`}
                        >
                            <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-xl overflow-hidden bg-gray-50 dark:bg-slate-900 flex items-center justify-center border dark:border-slate-700">
                                {notif.image_url ? (
                                    <img src={getFullImageUrl(notif.image_url)} alt="" className="w-full h-full object-cover" onError={(e) => e.target.style.display='none'} />
                                ) : (
                                    notif.is_mine ? <Send className="text-[#c5a059]" /> : <Megaphone className="text-[#c5a059]" />
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start mb-1.5">
                                    
                                    <div className="flex gap-2 flex-wrap items-center">
                                        {!notif.is_mine && notif.sender && notif.sender.role_name && (
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 uppercase tracking-tight">
                                                {notif.sender.role_name}
                                            </span>
                                        )}
                                        <span className="flex items-center flex-wrap gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-gray-100 dark:bg-slate-700 text-[#1e3a5f] dark:text-gray-300 tracking-tight">
                                            <span className="uppercase">{notif.target_type_name}</span>
                                            {notif.target_name && notif.target_type !== 'ALL' && (
                                                <>
                                                   <ChevronRight size={10} className="text-gray-400 shrink-0" />
                                                   <span className="text-gray-600 dark:text-gray-400">{notif.target_name}</span>
                                                </>
                                            )}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2 text-[11px] text-gray-400 whitespace-nowrap pl-2">
                                        <Clock size={12}/> {formatDate(notif.date)} • {notif.time}
                                        {notif.is_read && <CheckCircle2 size={14} className="text-green-500"/>}
                                    </div>
                                </div>
                                <h3 className="font-bold text-[#1e3a5f] dark:text-white truncate mt-1">{notif.title}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mt-0.5">{notif.body}</p>
                                {renderSenderInfo(notif.sender, notif.is_mine)}
                            </div>
                        </div>
                    ))}
                    {hasMore && (
                        <button onClick={loadMore} disabled={loadingMore} className="w-full py-4 bg-white dark:bg-slate-800 rounded-2xl font-bold text-[#1e3a5f] dark:text-white border dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700/50 flex items-center justify-center gap-2 transition-colors">
                            {loadingMore ? <Loader2 className="animate-spin" size={18}/> : <ChevronDown size={18}/>} {t.loadMore}
                        </button>
                    )}
                </div>
            )}
        </div>

        {/* Modal */}
        {selectedNotif && (
            <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                <div className="bg-white dark:bg-[#1e293b] rounded-[2rem] w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl border dark:border-slate-700">
                    <div className="p-6 border-b dark:border-slate-700 flex justify-between items-center bg-gray-50 dark:bg-slate-900/50">
                        <div className="flex items-center gap-3">
                            <div className="bg-[#1e3a5f] dark:bg-[#c5a059] p-2 rounded-xl">
                                {selectedNotif.is_mine ? <Send size={18} className="text-[#c5a059] dark:text-white" /> : <Megaphone size={18} className="text-[#c5a059] dark:text-white" />}
                            </div>
                            <h3 className="font-black text-xl dark:text-white truncate max-w-[15rem] sm:max-w-md">{selectedNotif.title}</h3>
                        </div>
                        <button onClick={() => setSelectedNotif(null)} className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-400 hover:text-red-500 rounded-full transition-all">
                            <X size={24}/>
                        </button>
                    </div>
                    
                    <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar">
                        {selectedNotif.image_url && (
                            <div className="w-full rounded-2xl overflow-hidden bg-gray-100 dark:bg-slate-900 border dark:border-slate-700 shadow-inner flex items-center justify-center min-h-[15rem]">
                                <img 
                                    src={getFullImageUrl(selectedNotif.image_url)} 
                                    alt="" 
                                    className="w-full h-auto max-h-[60vh] object-contain block shadow-md"
                                    onError={(e) => { e.target.parentElement.style.display = 'none'; }}
                                />
                            </div>
                        )}

                        <div className="space-y-4">
                            <div className="flex flex-wrap items-center gap-3 text-xs">
                                <span className="flex items-center gap-1 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full font-bold uppercase tracking-wider border border-blue-100 dark:border-blue-800">
                                    <Users size={14}/> {selectedNotif.target_type_name}
                                    {selectedNotif.target_name && selectedNotif.target_type !== 'ALL' && (
                                        <>
                                           <ChevronRight size={12} className="opacity-60 mx-0.5" />
                                           <span className="font-semibold text-blue-900 dark:text-blue-100">{selectedNotif.target_name}</span>
                                        </>
                                    )}
                                </span>
                                <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400 font-semibold">
                                    <Clock size={14}/> {formatDate(selectedNotif.date)} • {selectedNotif.time}
                                </span>
                            </div>
                            <p className="text-base sm:text-lg leading-relaxed text-gray-700 dark:text-gray-200 whitespace-pre-wrap font-medium">
                                {selectedNotif.body}
                            </p>
                        </div>
                        
                        {renderSenderInfo(selectedNotif.sender, selectedNotif.is_mine)}
                    </div>

                    <div className="p-6 border-t dark:border-slate-700 bg-gray-50 dark:bg-slate-900/50 flex justify-end">
                        <button 
                            onClick={() => setSelectedNotif(null)} 
                            className="px-10 py-3 bg-[#1e3a5f] dark:bg-[#c5a059] text-white rounded-2xl font-black uppercase tracking-widest hover:opacity-90 active:scale-95 transition-all shadow-lg"
                        >
                            {t.close}
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

export default Notifications;