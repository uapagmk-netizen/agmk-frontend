import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell, Clock, Megaphone, AlertCircle, CheckCircle2, Loader2, X,
  ArrowUpRight, ArrowDownLeft, Send, ChevronRight, Search, Filter, ChevronDown
} from 'lucide-react';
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
      window.atob(payload)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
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

  // MUHIM: default false -> role aniqlanmaguncha ko'rsatmaymiz
  const [canSendNotifications, setCanSendNotifications] = useState(false);

  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang] || translations.uz;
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
      const params = new URLSearchParams({ page: pageNumber, size: 20 });

      if (targetFilter) params.append('target_type', targetFilter);
      if (targetFilter === 'INDIVIDUAL' && searchQuery.trim()) {
        params.append('search_q', searchQuery.trim());
      }

      const res = await API.get(`/notifications/my?${params.toString()}`, {
        headers: { lang: apiLang }
      });

      const newData = res.data || [];
      setHasMore(newData.length >= 20);

      if (isInitial) setNotifications(newData);
      else setNotifications((prev) => [...prev, ...newData]);
    } catch (err) {
      console.error("Fetch error:", err);
      setError(true);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [apiLang, targetFilter, searchQuery]);

  // role ni profile'dan olishga urinamiz, bo'lmasa token fallback
  useEffect(() => {
    const resolveRole = async () => {
      try {
        const res = await API.get('/profile/info', { headers: { lang: apiLang } });
        const roleFromProfile = Number(
          res?.data?.role_id ??
          res?.data?.id_role ??
          res?.data?.role?.id
        );

        if (Number.isFinite(roleFromProfile)) {
          setCanSendNotifications(roleFromProfile !== 3);
          return;
        }
      } catch {
        // ignore
      }

      const token = localStorage.getItem('token');
      const decoded = decodeTokenSafe(token);
      const roleFromToken = Number(decoded?.role_id);

      // role aniqlanmasa -> false
      setCanSendNotifications(Number.isFinite(roleFromToken) && roleFromToken !== 3);
    };

    resolveRole();
  }, [apiLang]);

  // agar role 3 bo'lsa outgoing tabdan chiqaramiz
  useEffect(() => {
    if (!canSendNotifications && activeTab === 'outgoing') {
      setActiveTab('incoming');
    }
  }, [canSendNotifications, activeTab]);

  useEffect(() => {
    if (targetFilter !== 'INDIVIDUAL') setSearchQuery('');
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
      setNotifications((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n))
      );
      try {
        await API.post(`/notifications/${notif.id}/read`, {}, { headers: { lang: apiLang } });
        window.dispatchEvent(new Event('notificationRead'));
      } catch (err) {
        console.error("Read error:", err);
      }
    }
  };

  const filteredNotifications = notifications.filter((n) => {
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
        {sender.prof && (
          <span className={`font-medium text-gray-500 ${showFio ? 'border-r pr-2' : ''}`}>
            {sender.prof}
          </span>
        )}
        {showFio && <span className="font-bold text-[#1e3a5f] dark:text-gray-300">{sender.fio}</span>}
      </div>
    );
  };

  return (
    <div className="h-full w-full bg-[#f4f7fa] dark:bg-[#0b1120] overflow-y-auto p-3 sm:p-4 lg:p-8 relative custom-scrollbar transition-colors">
      <div className="max-w-[1100px] mx-auto w-full relative z-10 pb-20">

        {/* title + button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="bg-[#1e3a5f] dark:bg-[#c5a059] p-2.5 sm:p-3 rounded-xl sm:rounded-2xl shadow-md shrink-0">
              <Bell size={24} className="text-[#c5a059] dark:text-white sm:w-6 sm:h-6" />
            </div>
            <h1 className="text-2xl sm:text-4xl font-black text-[#1e3a5f] dark:text-white tracking-tight">
              {t.pageTitle}
            </h1>
          </div>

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

        {/* filters */}
        <div className="flex flex-col lg:flex-row gap-4 mb-8 bg-white dark:bg-slate-800 p-4 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700">
          <div className="flex bg-gray-100 dark:bg-slate-900 p-1.5 rounded-xl shrink-0">
            <button
              onClick={() => setActiveTab('incoming')}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all ${
                activeTab === 'incoming'
                  ? 'bg-[#1e3a5f] text-white shadow-sm'
                  : 'text-gray-500 hover:bg-gray-200 dark:hover:bg-slate-800'
              }`}
            >
              <ArrowDownLeft size={16} className={activeTab === 'incoming' ? 'text-[#c5a059]' : ''} /> {t.tabIncoming}
            </button>

            {canSendNotifications && (
              <button
                onClick={() => setActiveTab('outgoing')}
                className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-2 rounded-lg text-sm font-bold transition-all ${
                  activeTab === 'outgoing'
                    ? 'bg-[#1e3a5f] text-white shadow-sm'
                    : 'text-gray-500 hover:bg-gray-200 dark:hover:bg-slate-800'
                }`}
              >
                <ArrowUpRight size={16} className={activeTab === 'outgoing' ? 'text-[#c5a059]' : ''} /> {t.tabOutgoing}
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
                      onClick={() => {
                        setSearchQuery('');
                        setPage(1);
                        fetchNotifications(1, true);
                      }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="bg-[#1e3a5f] text-white p-2.5 rounded-xl hover:opacity-90 transition-opacity shadow-sm shrink-0"
                  title="Search"
                >
                  <Search size={20} />
                </button>
              </div>
            )}
          </form>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <Loader2 className="animate-spin mx-auto text-[#c5a059]" size={40} />
          </div>
        ) : error ? (
          <div className="bg-white dark:bg-slate-800 p-10 rounded-3xl text-center text-red-500 border border-red-100">
            {t.error}
          </div>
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
                className={`relative bg-white dark:bg-slate-800 p-4 rounded-2xl shadow-sm border cursor-pointer group transition-all hover:shadow-md flex gap-4 ${
                  !notif.is_read && !notif.is_mine
                    ? 'border-l-4 border-l-[#c5a059]'
                    : 'border-gray-100 dark:border-slate-700'
                }`}
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-xl overflow-hidden bg-gray-50 dark:bg-slate-900 flex items-center justify-center border dark:border-slate-700">
                  {notif.image_url ? (
                    <img
                      src={getFullImageUrl(notif.image_url)}
                      alt=""
                      className="w-full h-full object-cover"
                      onError={(e) => (e.target.style.display = 'none')}
                    />
                  ) : (
                    notif.is_mine ? <Send className="text-[#c5a059]" /> : <Megaphone className="text-[#c5a059]" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1.5">
                    <div className="flex gap-2 flex-wrap items-center">
                      {!notif.is_mine && notif.sender?.role_name && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 uppercase tracking-tight">
                          {notif.sender.role_name}
                        </span>
                      )}

                      {notif.target_type && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-200 uppercase">
                          {notif.target_type}
                        </span>
                      )}

                      {notif.target_name && (
                        <span className="text-[10px] font-semibold text-gray-500 truncate max-w-[250px]">
                          {notif.target_name}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 text-[12px] text-gray-400 shrink-0 ml-3">
                      <Clock size={14} />
                      <span>{formatDate(notif.date)} {notif.time}</span>
                      {!notif.is_read && !notif.is_mine && <CheckCircle2 size={14} className="text-green-500" />}
                    </div>
                  </div>

                  <h3 className="font-extrabold text-lg text-[#1e3a5f] dark:text-white leading-tight line-clamp-2 mb-1">
                    {notif.title}
                  </h3>

                  <p className="text-gray-600 dark:text-gray-300 line-clamp-2">{notif.body}</p>

                  {renderSenderInfo(notif.sender, notif.is_mine)}
                </div>

                <ChevronRight className="text-gray-300 group-hover:text-[#c5a059] transition-colors shrink-0 self-center" />
              </div>
            ))}

            {hasMore && (
              <div className="text-center pt-4">
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="px-6 py-2.5 rounded-xl bg-[#1e3a5f] text-white font-bold hover:opacity-90 disabled:opacity-60 transition"
                >
                  {loadingMore ? <Loader2 className="animate-spin mx-auto" size={18} /> : t.loadMore}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal */}
      {selectedNotif && (
        <div
          className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSelectedNotif(null)}
        >
          <div
            className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-slate-700 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-xl sm:text-2xl font-black text-[#1e3a5f] dark:text-white leading-tight">
                  {selectedNotif.title}
                </h3>
                <div className="mt-2 text-sm text-gray-500 flex items-center gap-2">
                  <Clock size={14} /> {formatDate(selectedNotif.date)} {selectedNotif.time}
                </div>
              </div>
              <button
                onClick={() => setSelectedNotif(null)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800"
                title={t.close}
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              {selectedNotif.image_url && (
                <img
                  src={getFullImageUrl(selectedNotif.image_url)}
                  alt=""
                  className="w-full max-h-[320px] object-cover rounded-xl border border-gray-100 dark:border-slate-700"
                />
              )}

              <p className="text-gray-700 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
                {selectedNotif.body}
              </p>

              {selectedNotif.target_name && (
                <div className="text-sm text-gray-500">
                  <span className="font-semibold">{selectedNotif.target_type}:</span> {selectedNotif.target_name}
                </div>
              )}

              {selectedNotif.sender && (
                <div className="pt-3 border-t border-gray-100 dark:border-slate-700 text-sm text-gray-500">
                  <div className="flex items-center gap-2">
                    <AlertCircle size={16} />
                    <span>{selectedNotif.sender.role_name}</span>
                    {selectedNotif.sender.fio && <span>· {selectedNotif.sender.fio}</span>}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Notifications;