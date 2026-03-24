import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Image as ImageIcon, Users, AlertTriangle, CheckCircle, Search, Loader2, Building2, Briefcase, Users2, GripHorizontal, Settings2, ChevronDown, X as CloseIcon, UploadCloud, ChevronRight } from 'lucide-react';
import API from '../../api';

// --- TARJIMALAR LUG'ATI ---
const translations = {
  uz: {
    pageTitle: "Bildirishnoma yuborish",
    successMsg: "Xabar muvaffaqiyatli yuborildi! Sahifaga qaytilyapti...",
    errorServer: "Xatolik yuz berdi. Iltimos qaytadan urinib ko'ring.",
    errorAtLeastOneLang: "Kamida bitta tilda sarlavha va matn kiritilishi majburiy!",
    titleUz: "Sarlavha",
    bodyUz: "Xabar matni",
    titleRu: "Sarlavha",
    bodyRu: "Xabar matni",
    titleEn: "Sarlavha",
    bodyEn: "Xabar matni",
    imageFileLabel: "Rasm biriktirish (Ixtiyoriy)",
    imageUploadText: "Rasmni yuklash uchun bosing",
    imageSizeFormatError: "Iltimos, hajmi 5 MB dan kichik rasm tanlang!",
    whoToSend: "Kimga yuboramiz?",
    checkRights: "Ma'lumotlar yuklanmoqda...",
    noRights: "Yuborish turlari topilmadi.",
    selectEnt: "-- Korxonani tanlang --",
    selectDep: "-- Bo'limni tanlang --",
    selectGroup: "-- Guruhni tanlang --",
    selectSubgroup: "-- Kichik guruhni tanlang --",
    noGroups: "Ushbu bo'limda guruhlar mavjud emas.",
    noSubgroups: "Ushbu guruhda kichik guruhlar mavjud emas.",
    searchPlaceholder: "FIO yoki Tabel kiriting...",
    searchBtn: "Qidirish",
    sending: "Yuborilmoqda...",
    sendBtn: "Xabarni Yuborish",
    loadingStruct: "Tuzilma yuklanmoqda...",
    settingsTitle: "Sozlamalar",
    langUz: "O'zbek tili",
    langRu: "Rus tili",
    langEn: "Ingliz tili",
    checkDataMsg: "* Ma'lumotlarni tekshirib yuboring",
    noData: "Ma'lumot topilmadi",
    bcNotifications: "Bildirishnomalar"
  },
  ru: {
    pageTitle: "Отправка уведомления",
    successMsg: "Сообщение успешно отправлено! Возвращаемся...",
    errorServer: "Произошла ошибка. Пожалуйста, попробуйте еще раз.",
    errorAtLeastOneLang: "Необходимо заполнить заголовок и текст хотя бы на одном языке!",
    titleUz: "Заголовок",
    bodyUz: "Текст сообщения",
    titleRu: "Заголовок",
    bodyRu: "Текст сообщения",
    titleEn: "Заголовок",
    bodyEn: "Текст сообщения",
    imageFileLabel: "Прикрепить картинку (Необязательно)",
    imageUploadText: "Нажмите, чтобы загрузить картинку",
    imageSizeFormatError: "Пожалуйста, выберите изображение размером менее 5 МБ!",
    whoToSend: "Кому отправляем?",
    checkRights: "Загрузка данных...",
    noRights: "Типы отправки не найдены.",
    selectEnt: "-- Выберите предприятие --",
    selectDep: "-- Выберите отдел --",
    selectGroup: "-- Выберите группу --",
    selectSubgroup: "-- Выберите подгруппу --",
    noGroups: "В этом отделе нет групп.",
    noSubgroups: "В этой группе нет подгрупп.",
    searchPlaceholder: "Введите ФИО или Табель...",
    searchBtn: "Искать",
    sending: "Отправка...",
    sendBtn: "Отправить сообщение",
    loadingStruct: "Загрузка структуры...",
    settingsTitle: "Настройки",
    langUz: "Узбекский язык",
    langRu: "Русский язык",
    langEn: "Английский язык",
    checkDataMsg: "* Проверьте данные перед отправкой",
    noData: "Данные не найдены",
    bcNotifications: "Уведомления"
  },
  en: {
    pageTitle: "Send Notification",
    successMsg: "Message sent successfully! Returning...",
    errorServer: "An error occurred. Please try again.",
    errorAtLeastOneLang: "Title and text must be filled in at least one language!",
    titleUz: "Title",
    bodyUz: "Message Body",
    titleRu: "Title",
    bodyRu: "Message Body",
    titleEn: "Title",
    bodyEn: "Message Body",
    imageFileLabel: "Attach Image (Optional)",
    imageUploadText: "Click to upload an image",
    imageSizeFormatError: "Please select an image smaller than 5 MB!",
    whoToSend: "Who to send?",
    checkRights: "Loading data...",
    noRights: "Send types not found.",
    selectEnt: "-- Select Enterprise --",
    selectDep: "-- Select Department --",
    selectGroup: "-- Select Group --",
    selectSubgroup: "-- Select Subgroup --",
    noGroups: "No groups in this department.",
    noSubgroups: "No subgroups in this group.",
    searchPlaceholder: "Enter Full Name or ID...",
    searchBtn: "Search",
    sending: "Sending...",
    sendBtn: "Send Message",
    loadingStruct: "Loading structure...",
    settingsTitle: "Settings",
    langUz: "Uzbek language",
    langRu: "Russian language",
    langEn: "English language",
    checkDataMsg: "* Check the details before sending",
    noData: "No data found",
    bcNotifications: "Notifications"
  }
};

const CustomSelect = ({ value, onChange, options, placeholder, icon: Icon, noDataText }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const selectedOption = options.find(opt => String(opt.id) === String(value));

    return (
        <div className="relative" ref={dropdownRef} style={{ zIndex: isOpen ? 50 : 1 }}>
            {Icon && <Icon size={18} className="absolute left-3.5 top-[14px] text-gray-400 z-10 pointer-events-none" />}
            <div
                onClick={() => setIsOpen(!isOpen)}
                className={`w-full border p-3.5 rounded-xl bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700 text-[#1e3a5f] dark:text-white transition-all duration-300 font-semibold flex items-center justify-between select-none cursor-pointer hover:border-[#c5a059] ${Icon ? 'pl-11' : 'pl-4'} ${isOpen ? 'border-[#c5a059] ring-1 ring-[#c5a059]/20' : ''}`}
            >
                <span className={`truncate pr-2 ${selectedOption ? '' : 'text-gray-400 dark:text-gray-500 font-medium'}`}>
                    {selectedOption ? selectedOption.name : placeholder}
                </span>
                <ChevronDown size={18} className={`text-gray-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#c5a059]' : ''}`} />
            </div>

            {isOpen && (
                <div className="absolute top-full left-0 mt-1.5 w-full bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.15)] dark:shadow-xl max-h-60 overflow-y-auto custom-scrollbar py-1.5 animate-in fade-in zoom-in-95 duration-200">
                    {options.length === 0 ? (
                        <div className="px-4 py-3 text-sm text-gray-500 text-center">{noDataText || "Ma'lumot yo'q"}</div>
                    ) : (
                        options.map((opt) => (
                            <div
                                key={opt.id}
                                onClick={() => {
                                    onChange({ target: { value: String(opt.id) } });
                                    setIsOpen(false);
                                }}
                                className={`px-4 py-2.5 text-sm cursor-pointer transition-colors flex items-center break-words border-l-2 ${String(value) === String(opt.id) ? 'bg-blue-50 dark:bg-slate-700/50 text-[#1e3a5f] dark:text-[#c5a059] font-bold border-[#c5a059]' : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-slate-700 font-medium border-transparent'}`}
                            >
                                {opt.name}
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

const AdminNotificationSender = () => {
  const navigate = useNavigate(); 

  const [formData, setFormData] = useState({
    title_uz: '', title_ru: '', title_en: '',
    body_uz: '', body_ru: '', body_en: '',
    target_type: '', target_id: null
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  const [status, setStatus] = useState({ type: '', msg: '' });
  const [loading, setLoading] = useState(false);
  const [openLang, setOpenLang] = useState('uz'); 

  const [sendTypes, setSendTypes] = useState([]);
  const [fetchingTypes, setFetchingTypes] = useState(true);

  const [selectedEnt, setSelectedEnt] = useState('');
  const [selectedDep, setSelectedDep] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [selectedSubgroup, setSelectedSubgroup] = useState('');

  const [enterprises, setEnterprises] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [groups, setGroups] = useState([]);
  const [subgroups, setSubgroups] = useState([]);
  
  const [fetchingData, setFetchingData] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang] || translations['uz'];
  const apiLang = currentLang === 'uz' ? 'oz' : currentLang;

  useEffect(() => {
    const fetchSendTypes = async () => {
        setFetchingTypes(true);
        try {
            const res = await API.get('/notifications/search/send-types', { headers: { 'lang': apiLang } });
            setSendTypes(res.data || []);
            if (res.data && res.data.length > 0) {
                setFormData(prev => ({ ...prev, target_type: res.data[0].id, target_id: null }));
            }
        } catch (err) {
            console.error("Send types error:", err);
            setStatus({ type: 'error', msg: t.errorServer });
        } finally {
            setFetchingTypes(false);
        }
    };
    fetchSendTypes();
  }, [apiLang, t.errorServer]);

  useEffect(() => {
    if (['ENT', 'DEP', 'GROUP', 'SUBGROUP'].includes(formData.target_type)) {
      setFetchingData(true);
      API.get(`/notifications/search/org-structure?node_type=enterprise`, { headers: { 'lang': apiLang } })
         .then(res => {
             const data = res.data || [];
             setEnterprises(data);
             if (data.length === 1) setSelectedEnt(String(data[0].id));
         })
         .catch(console.error)
         .finally(() => setFetchingData(false));
    } else {
      setEnterprises([]);
    }
  }, [formData.target_type, apiLang]);

  useEffect(() => {
    if (['DEP', 'GROUP', 'SUBGROUP'].includes(formData.target_type) && selectedEnt) {
      setFetchingData(true);
      API.get(`/notifications/search/org-structure?node_type=department&parent_id=${selectedEnt}`, { headers: { 'lang': apiLang } })
         .then(res => {
             const data = res.data || [];
             setDepartments(data);
             if (data.length === 1) setSelectedDep(String(data[0].id));
         })
         .catch(console.error)
         .finally(() => setFetchingData(false));
    } else {
      setDepartments([]);
    }
  }, [formData.target_type, selectedEnt, apiLang]);

  useEffect(() => {
    if (['GROUP', 'SUBGROUP'].includes(formData.target_type) && selectedDep) {
      setFetchingData(true);
      API.get(`/notifications/search/org-structure?node_type=group&parent_id=${selectedDep}`, { headers: { 'lang': apiLang } })
        .then(res => {
            const data = res.data || [];
            setGroups(data);
            if (data.length === 1) setSelectedGroup(String(data[0].id));
        })
        .catch(console.error)
        .finally(() => setFetchingData(false));
    } else {
      setGroups([]);
    }
  }, [formData.target_type, selectedDep, apiLang]);

  useEffect(() => {
    if (formData.target_type === 'SUBGROUP' && selectedGroup) {
      setFetchingData(true);
      API.get(`/notifications/search/org-structure?node_type=subgroup&parent_id=${selectedGroup}`, { headers: { 'lang': apiLang } })
        .then(res => {
            const data = res.data || [];
            setSubgroups(data);
            if (data.length === 1) setSelectedSubgroup(String(data[0].id));
        })
        .catch(console.error)
        .finally(() => setFetchingData(false));
    } else {
      setSubgroups([]);
    }
  }, [formData.target_type, selectedGroup, apiLang]);

  useEffect(() => {
      if (['ENT', 'DEP', 'GROUP', 'SUBGROUP'].includes(formData.target_type)) {
          let tid = null;
          if (formData.target_type === 'ENT') tid = selectedEnt || null;
          else if (formData.target_type === 'DEP') tid = selectedDep || null;
          else if (formData.target_type === 'GROUP') tid = selectedGroup || null;
          else if (formData.target_type === 'SUBGROUP') tid = selectedSubgroup || null;
          
          setFormData(f => ({ ...f, target_id: tid }));
      }
  }, [selectedEnt, selectedDep, selectedGroup, selectedSubgroup, formData.target_type]);

  const handleTargetTypeChange = (e) => {
      setFormData({...formData, target_type: e.target.value, target_id: null});
      setSelectedEnt('');
      setSelectedDep('');
      setSelectedGroup('');
      setSelectedSubgroup('');
      setSearchQuery('');
      setSearchResults([]);
  };

  const handleEntChange = (e) => {
      setSelectedEnt(e.target.value);
      setSelectedDep('');
      setSelectedGroup('');
      setSelectedSubgroup('');
  };

  const handleDepChange = (e) => {
      setSelectedDep(e.target.value);
      setSelectedGroup('');
      setSelectedSubgroup('');
  };

  const handleGroupChange = (e) => {
      setSelectedGroup(e.target.value);
      setSelectedSubgroup('');
  };

  const handleSearchUser = async () => {
    if (!searchQuery) return;
    try {
      const res = await API.get(`/notifications/search/users?q=${searchQuery}`);
      setSearchResults(res.data || []);
    } catch (err) {
      console.error(err);
    }
  };


  const handleImageChange = (e) => {
      const file = e.target.files[0];
      if (!file) {
          removeImage();
          return;
      }

      if (file.size > 5 * 1024 * 1024) {
          setStatus({ type: 'error', msg: t.imageSizeFormatError });
          removeImage();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
      }

      setStatus({ type: '', msg: '' });
      setImageFile(file);
      const previewUrl = URL.createObjectURL(file);
      setImagePreview(previewUrl);
  };

  const removeImage = () => {
      setImageFile(null);
      setImagePreview(null);
      if (fileInputRef.current) {
          fileInputRef.current.value = '';
      }
  };


  const handleSend = async (e) => {
    e.preventDefault(); 

    const hasUz = formData.title_uz.trim() && formData.body_uz.trim();
    const hasRu = formData.title_ru.trim() && formData.body_ru.trim();
    const hasEn = formData.title_en.trim() && formData.body_en.trim();

    if (!hasUz && !hasRu && !hasEn) {
        setStatus({ type: 'error', msg: t.errorAtLeastOneLang });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
    }

    setLoading(true);
    setStatus({ type: '', msg: '' });
    
    let uploadedImageUrl = null;

    try {
        if (imageFile) {
            const uploadFormData = new FormData();
            uploadFormData.append('file', imageFile); 
            
            const uploadRes = await API.post('/notifications/upload-image', uploadFormData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            
            uploadedImageUrl = uploadRes.data.image_url; 
        }

        const payload = {
            title_uz: formData.title_uz.trim() || "",
            title_ru: formData.title_ru.trim() || "",
            title_en: formData.title_en.trim() || "",
            body_uz: formData.body_uz.trim() || "",
            body_ru: formData.body_ru.trim() || "",
            body_en: formData.body_en.trim() || "",
            target_type: formData.target_type,
            target_id: formData.target_type === 'ALL' ? null : (formData.target_id ? String(formData.target_id) : null),
            image_url: uploadedImageUrl 
        };

        await API.post('/notifications/send', payload);
        
        setStatus({ type: 'success', msg: t.successMsg });
      
        setFormData({
            title_uz: '', title_ru: '', title_en: '',
            body_uz: '', body_ru: '', body_en: '',
            target_type: sendTypes.length > 0 ? sendTypes[0].id : '', target_id: null
        });
        setSelectedEnt('');
        setSelectedDep('');
        setSelectedGroup('');
        setSelectedSubgroup('');
        setSearchQuery('');
        setSearchResults([]);
        removeImage(); 
        setOpenLang('uz'); 
      
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Muvaffaqiyatli yuborilgach, sahifaga qaytish
        setTimeout(() => {
             navigate('/cabinet/notifications'); 
        }, 1500);
        
    } catch (err) {
        console.error("FASTAPI ERROR:", err.response?.data);
        
        let errorMsg = t.errorServer; 
        
        if (err.response?.data?.detail) {
            if (typeof err.response.data.detail === 'string') {
                errorMsg = err.response.data.detail;
            } else if (Array.isArray(err.response.data.detail)) {
               errorMsg = `Xatolik: ${err.response.data.detail[0].loc.join(" -> ")} - ${err.response.data.detail[0].msg}`;
            }
        }
        
        setStatus({ type: 'error', msg: errorMsg });
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setLoading(false);
    }
  };

  const toggleLang = (lang) => {
      setOpenLang(lang);
  };

  const inputClass = "w-full border p-3.5 rounded-xl bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700 text-[#1e3a5f] dark:text-white focus:outline-none focus:border-[#c5a059] focus:ring-1 focus:ring-[#c5a059]/20 transition-all duration-300 placeholder:text-gray-400";

  return (
    <div className="max-w-[1300px] mx-auto p-4 sm:p-6 lg:p-8 bg-[#f4f7fa] dark:bg-[#0b1120] min-h-screen transition-colors duration-300 pb-32">
      
      {/* O'ZGARISH: "Bosh sahifa" olib tashlandi. Faqat "Bildirishnomalar / Bildirishnoma yuborish" qoldi */}
      <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400 mb-6">
          <div 
              onClick={() => navigate('/cabinet/notifications')} 
              className="cursor-pointer hover:text-[#c5a059] transition-colors"
          >
              {t.bcNotifications}
          </div>
          <ChevronRight size={14} className="opacity-50" />
          <span className="text-[#1e3a5f] dark:text-white">{t.pageTitle}</span>
      </div>

      <div className="flex items-center gap-4 mb-8 bg-white dark:bg-[#1e293b] p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-800">
        <div className="bg-[#1e3a5f] dark:bg-[#c5a059] p-3.5 rounded-2xl shadow-md">
            <Send size={26} className="text-[#c5a059] dark:text-white" />
        </div>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-[#1e3a5f] dark:text-white tracking-tight">{t.pageTitle}</h2>
      </div>

      {status.msg && (
        <div className={`p-4 rounded-2xl mb-8 flex items-start sm:items-center gap-3 font-bold transition-colors duration-300 animate-in fade-in zoom-in-95
          ${status.type === 'success' 
            ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800/50' 
            : 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800/50'
          }`}>
          {status.type === 'success' ? <CheckCircle className="shrink-0 mt-0.5 sm:mt-0" /> : <AlertTriangle className="shrink-0 mt-0.5 sm:mt-0" />} 
          <p className="text-sm sm:text-base leading-tight">{status.msg}</p>
        </div>
      )}

      <form onSubmit={handleSend} noValidate>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start">
            
            <div className="lg:col-span-2 space-y-4">
                {/* 1. O'ZBEK TILI */}
                <div className={`bg-white dark:bg-slate-800 rounded-3xl shadow-sm border transition-all duration-300 relative overflow-hidden ${openLang === 'uz' ? 'border-[#1e3a5f] dark:border-[#c5a059]' : 'border-gray-100 dark:border-slate-700'}`}>
                    <div className={`absolute top-0 left-0 w-1.5 h-full bg-[#1e3a5f] dark:bg-[#c5a059] transition-opacity duration-300 ${openLang === 'uz' ? 'opacity-100' : 'opacity-0'}`}></div>
                    
                    <div onClick={() => toggleLang('uz')} className="p-5 sm:p-6 cursor-pointer flex items-center justify-between select-none">
                        <div className="flex items-center gap-3">
                            <span className={`text-[11px] font-black px-3 py-1.5 rounded-lg tracking-wider transition-colors ${openLang === 'uz' ? 'bg-[#1e3a5f] text-white dark:bg-[#c5a059]' : 'bg-gray-100 text-gray-500 dark:bg-slate-700 dark:text-gray-300'}`}>UZ</span>
                            <h3 className={`font-extrabold uppercase tracking-wide text-sm sm:text-base transition-colors ${openLang === 'uz' ? 'text-[#1e3a5f] dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                                {t.langUz}
                            </h3>
                        </div>
                        <ChevronDown className={`transition-transform duration-300 text-gray-400 ${openLang === 'uz' ? 'rotate-180' : ''}`} />
                    </div>

                    <div className={`transition-all duration-300 overflow-hidden ${openLang === 'uz' ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                        <div className="px-5 sm:px-6 pb-6 space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider pl-1">{t.titleUz}</label>
                                <input type="text" className={inputClass} value={formData.title_uz} onChange={e => setFormData({...formData, title_uz: e.target.value})} placeholder="..." />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider pl-1">{t.bodyUz}</label>
                                <textarea rows="5" className={inputClass} value={formData.body_uz} onChange={e => setFormData({...formData, body_uz: e.target.value})} placeholder="..."></textarea>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. RUS TILI */}
                <div className={`bg-white dark:bg-slate-800 rounded-3xl shadow-sm border transition-all duration-300 relative overflow-hidden ${openLang === 'ru' ? 'border-blue-400 dark:border-blue-500' : 'border-gray-100 dark:border-slate-700'}`}>
                    <div className={`absolute top-0 left-0 w-1.5 h-full bg-blue-400 dark:bg-blue-500 transition-opacity duration-300 ${openLang === 'ru' ? 'opacity-100' : 'opacity-0'}`}></div>
                    
                    <div onClick={() => toggleLang('ru')} className="p-5 sm:p-6 cursor-pointer flex items-center justify-between select-none">
                        <div className="flex items-center gap-3">
                            <span className={`text-[11px] font-black px-3 py-1.5 rounded-lg tracking-wider transition-colors ${openLang === 'ru' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-500 dark:bg-slate-700 dark:text-gray-300'}`}>RU</span>
                            <h3 className={`font-extrabold uppercase tracking-wide text-sm sm:text-base transition-colors ${openLang === 'ru' ? 'text-[#1e3a5f] dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                                {t.langRu}
                            </h3>
                        </div>
                        <ChevronDown className={`transition-transform duration-300 text-gray-400 ${openLang === 'ru' ? 'rotate-180' : ''}`} />
                    </div>

                    <div className={`transition-all duration-300 overflow-hidden ${openLang === 'ru' ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                        <div className="px-5 sm:px-6 pb-6 space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider pl-1">{t.titleRu}</label>
                                <input type="text" className={inputClass} value={formData.title_ru} onChange={e => setFormData({...formData, title_ru: e.target.value})} placeholder="..." />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider pl-1">{t.bodyRu}</label>
                                <textarea rows="5" className={inputClass} value={formData.body_ru} onChange={e => setFormData({...formData, body_ru: e.target.value})} placeholder="..."></textarea>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 3. INGLIZ TILI */}
                <div className={`bg-white dark:bg-slate-800 rounded-3xl shadow-sm border transition-all duration-300 relative overflow-hidden ${openLang === 'en' ? 'border-indigo-400 dark:border-indigo-500' : 'border-gray-100 dark:border-slate-700'}`}>
                    <div className={`absolute top-0 left-0 w-1.5 h-full bg-indigo-400 dark:bg-indigo-500 transition-opacity duration-300 ${openLang === 'en' ? 'opacity-100' : 'opacity-0'}`}></div>
                    
                    <div onClick={() => toggleLang('en')} className="p-5 sm:p-6 cursor-pointer flex items-center justify-between select-none">
                        <div className="flex items-center gap-3">
                            <span className={`text-[11px] font-black px-3 py-1.5 rounded-lg tracking-wider transition-colors ${openLang === 'en' ? 'bg-indigo-500 text-white' : 'bg-gray-100 text-gray-500 dark:bg-slate-700 dark:text-gray-300'}`}>EN</span>
                            <h3 className={`font-extrabold uppercase tracking-wide text-sm sm:text-base transition-colors ${openLang === 'en' ? 'text-[#1e3a5f] dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                                {t.langEn}
                            </h3>
                        </div>
                        <ChevronDown className={`transition-transform duration-300 text-gray-400 ${openLang === 'en' ? 'rotate-180' : ''}`} />
                    </div>

                    <div className={`transition-all duration-300 overflow-hidden ${openLang === 'en' ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                        <div className="px-5 sm:px-6 pb-6 space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider pl-1">{t.titleEn}</label>
                                <input type="text" className={inputClass} value={formData.title_en} onChange={e => setFormData({...formData, title_en: e.target.value})} placeholder="..." />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider pl-1">{t.bodyEn}</label>
                                <textarea rows="5" className={inputClass} value={formData.body_en} onChange={e => setFormData({...formData, body_en: e.target.value})} placeholder="..."></textarea>
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            <div className="lg:col-span-1 space-y-6">
                
                <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700">
                    
                    <div className="flex items-center gap-3 mb-6 border-b border-gray-100 dark:border-slate-700 pb-4">
                        <Settings2 className="text-[#c5a059]" size={20} />
                        <h3 className="font-bold text-[#1e3a5f] dark:text-white uppercase tracking-wide text-sm">{t.settingsTitle}</h3>
                    </div>

                    <div className="space-y-6">
                        
                        <div>
                            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider flex items-center gap-2 pl-1">
                                {t.imageFileLabel}
                            </label>
                            
                            <div className="relative">
                                <input 
                                    type="file" 
                                    ref={fileInputRef}
                                    accept="image/*"
                                    onChange={handleImageChange}
                                    className="hidden" 
                                />

                                {!imagePreview ? (
                                    <div 
                                        onClick={() => fileInputRef.current.click()}
                                        className="w-full border-2 border-dashed border-gray-200 dark:border-slate-600 rounded-xl p-6 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-[#c5a059] dark:hover:border-[#c5a059] hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-all duration-300"
                                    >
                                        <UploadCloud size={28} className="text-gray-400 dark:text-gray-500" />
                                        <span className="text-xs font-bold text-gray-500 dark:text-gray-400 text-center">{t.imageUploadText}</span>
                                    </div>
                                ) : (
                                    <div className="relative w-full rounded-xl overflow-hidden border border-gray-200 dark:border-slate-600 shadow-sm group">
                                        <img src={imagePreview} alt="Preview" className="w-full h-auto max-h-[200px] object-cover" />
                                        
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                            <button 
                                                type="button" 
                                                onClick={removeImage}
                                                className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 shadow-lg transform scale-90 group-hover:scale-100 transition-all"
                                            >
                                                <CloseIcon size={20} />
                                            </button>
                                        </div>

                                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-6">
                                            <p className="text-[10px] font-bold text-white truncate pr-2">
                                                <CheckCircle size={12} className="inline mr-1 text-green-400" /> 
                                                {imageFile?.name} ({(imageFile?.size / 1024 / 1024).toFixed(2)} MB)
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-[#1e3a5f] dark:text-white mb-3 uppercase tracking-wider flex items-center gap-2 pl-1">
                                <Users size={16} className="text-[#c5a059]" /> {t.whoToSend}
                            </label>
                            
                            {fetchingTypes ? (
                                <div className="p-3 text-sm text-[#1e3a5f] dark:text-gray-500 flex items-center gap-2 font-medium"><Loader2 size={16} className="animate-spin text-[#c5a059]"/> {t.checkRights}</div>
                            ) : sendTypes.length === 0 ? (
                                <div className="p-3 text-sm text-red-600 bg-red-50 dark:bg-red-900/20 rounded-xl font-bold border border-red-200 dark:border-red-900">
                                    {t.noRights}
                                </div>
                            ) : (
                                <div className="space-y-3 relative z-[50]">
                                    <CustomSelect 
                                        value={formData.target_type} 
                                        onChange={handleTargetTypeChange} 
                                        options={sendTypes} 
                                        placeholder={t.whoToSend}
                                        noDataText={t.noData}
                                    />

                                    {fetchingData && <div className="text-xs text-[#1e3a5f] dark:text-gray-400 flex items-center gap-1.5 font-medium pl-1"><Loader2 size={12} className="animate-spin text-[#c5a059]"/> {t.loadingStruct}</div>}

                                    {['ENT', 'DEP', 'GROUP', 'SUBGROUP'].includes(formData.target_type) && (
                                        <div className="flex flex-col gap-3 animate-in fade-in zoom-in-95 duration-300 bg-gray-50/50 dark:bg-slate-900/30 p-3 rounded-2xl border border-gray-100 dark:border-slate-700/50">
                                            
                                            <CustomSelect 
                                                icon={Building2}
                                                value={selectedEnt} 
                                                onChange={handleEntChange} 
                                                options={enterprises} 
                                                placeholder={t.selectEnt}
                                                noDataText={t.noData}
                                            />

                                            {['DEP', 'GROUP', 'SUBGROUP'].includes(formData.target_type) && selectedEnt && (
                                                <div className="animate-in fade-in duration-300">
                                                    <CustomSelect 
                                                        icon={Briefcase}
                                                        value={selectedDep} 
                                                        onChange={handleDepChange} 
                                                        options={departments} 
                                                        placeholder={t.selectDep}
                                                        noDataText={t.noData}
                                                    />
                                                </div>
                                            )}

                                            {['GROUP', 'SUBGROUP'].includes(formData.target_type) && selectedDep && (
                                                <div className="animate-in fade-in duration-300">
                                                    {groups.length > 0 ? (
                                                        <CustomSelect 
                                                            icon={Users2}
                                                            value={selectedGroup} 
                                                            onChange={handleGroupChange} 
                                                            options={groups} 
                                                            placeholder={t.selectGroup}
                                                            noDataText={t.noData}
                                                        />
                                                    ) : !fetchingData && (
                                                        <div className="p-3 text-sm font-medium text-gray-500 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 text-center">
                                                            {t.noGroups}
                                                        </div>
                                                    )}
                                                </div>
                                            )}

                                            {formData.target_type === 'SUBGROUP' && selectedGroup && (
                                                <div className="animate-in fade-in duration-300">
                                                    {subgroups.length > 0 ? (
                                                        <CustomSelect 
                                                            icon={GripHorizontal}
                                                            value={selectedSubgroup} 
                                                            onChange={(e) => setSelectedSubgroup(e.target.value)} 
                                                            options={subgroups} 
                                                            placeholder={t.selectSubgroup}
                                                            noDataText={t.noData}
                                                        />
                                                    ) : !fetchingData && (
                                                        <div className="p-3 text-sm font-medium text-gray-500 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 text-center">
                                                            {t.noSubgroups}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {formData.target_type === 'INDIVIDUAL' && (
                                        <div className="space-y-3 animate-in fade-in zoom-in-95 duration-300 bg-gray-50/50 dark:bg-slate-900/30 p-3 rounded-2xl border border-gray-100 dark:border-slate-700/50">
                                            <div className="flex gap-2">
                                                <input type="text" placeholder={t.searchPlaceholder} 
                                                    className={`${inputClass} flex-1 shadow-sm`}
                                                    value={searchQuery} onChange={e => setSearchQuery(e.target.value)} 
                                                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), handleSearchUser())}
                                                />
                                                <button type="button" onClick={handleSearchUser} className="bg-[#1e3a5f] text-white p-3.5 rounded-xl px-5 hover:bg-[#12243d] transition-colors shadow-sm shrink-0">
                                                    <Search size={20}/>
                                                </button>
                                            </div>
                                            {searchResults.length > 0 && (
                                                <div className="max-h-56 overflow-y-auto bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-600 rounded-xl p-2 space-y-1 custom-scrollbar shadow-inner">
                                                    {searchResults.map(u => (
                                                        <div key={u.id_mb_user} 
                                                             onClick={() => setFormData({...formData, target_id: u.id_mb_user})}
                                                             className={`p-3 rounded-lg cursor-pointer border transition-all ${formData.target_id === u.id_mb_user ? 'bg-blue-50 dark:bg-slate-700 border-blue-200 dark:border-[#c5a059] shadow-sm' : 'hover:bg-gray-50 dark:hover:bg-slate-700 border-transparent'}`}>
                                                            <p className="font-bold text-sm text-[#1e3a5f] dark:text-white">{u.fio} <span className="text-gray-400 font-normal">({u.tabel})</span></p>
                                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{u.prof}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 p-6 sm:p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-slate-700">
                    <button type="submit" disabled={loading || fetchingTypes || sendTypes.length === 0 || (formData.target_type !== 'ALL' && !formData.target_id)} 
                        className="w-full bg-[#1e3a5f] dark:bg-[#c5a059] text-white p-4 sm:p-5 rounded-2xl font-black tracking-widest uppercase hover:opacity-95 shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-3 active:scale-[0.98]">
                        {loading ? <Loader2 className="animate-spin" size={24} /> : <Send size={24} />} 
                        {loading ? t.sending : t.sendBtn}
                    </button>
                    <p className="text-center text-[10px] text-gray-400 font-medium uppercase tracking-wider mt-4">
                        {t.checkDataMsg}
                    </p>
                </div>

            </div>
        </div>

      </form>
    </div>
  );
};

export default AdminNotificationSender;