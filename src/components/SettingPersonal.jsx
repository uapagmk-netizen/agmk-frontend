import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { 
    User, LogOut, Key, ShieldCheck, Eye, EyeOff, AlertTriangle, CheckCircle, 
    Loader2, X, Smartphone, Monitor, Trash2, ShieldAlert
} from 'lucide-react';
import API from '../api';

const settingTranslations = {
  uz: {
      user: "Foydalanuvchi", updateCreds: "Login va Parolni yangilash", updateUserTab: "Login", updatePwdTab: "Parol", devicesTab: "Faol qurilmalar",
      newLogin: "Yangi loginni kiriting", currentPwd: "Joriy parol", newPwd: "Yangi parol", confirmPwd: "Yangi parolni takrorlang", 
      saveBtn: "Saqlash", closeBtn: "Yopish", successTitle: "Muvaffaqiyatli!",
      userReqs: "Min 8 belgi: Harflar, Raqamlar, '_' yoki '.' (1-belgi raqam bo'lmasin)", 
      pwdReqs: "Min 8 belgi: Katta (A-Z), Kichik (a-z), Son (0-9), Belgi (!@#$%&*)",
      serverError: "Xatolik yuz berdi.", pwdSuccess: "Parol muvaffaqiyatli yangilandi!", userSuccess: "Login muvaffaqiyatli yangilandi!",
      permissionLevel: "Tizimdagi huquq darajasi", logout: "CHIQISH",
      noDevices: "Boshqa faol qurilmalar topilmadi.", errDevices: "Qurilmalarni yuklashda xatolik yuz berdi.", errDelDevice: "Qurilmani o'chirishda xatolik yuz berdi.",
      roles: { 1: "Administrator", 2: "Moderator", 3: "Xodim", 4: "Guruh rahbari", 5: "Bo'lim rahbari", 6: "Korxona direktori", 7: "Umumiy rahbar", 8: "Operator" }
  },
  ru: {
      user: "Пользователь", updateCreds: "Обновить данные", updateUserTab: "Логин", updatePwdTab: "Пароль", devicesTab: "Активные устройства",
      newLogin: "Введите новый логин", currentPwd: "Текущий пароль", newPwd: "Новый пароль", confirmPwd: "Повторите пароль", 
      saveBtn: "Сохранить", closeBtn: "Закрыть", successTitle: "Успешно!",
      userReqs: "Мин 8 симв: Буквы, цифры, '_' или '.' (Без цифры в начале)", 
      pwdReqs: "Мин 8 симв: Заглавная, строчная, цифра, спецсимвол",
      serverError: "Произошла ошибка.", pwdSuccess: "Пароль успешно обновлен!", userSuccess: "Логин успешно обновлен!",
      permissionLevel: "Уровень прав в системе", logout: "ВЫЙТИ",
      noDevices: "Другие активные устройства не найдены.", errDevices: "Ошибка при загрузке устройств.", errDelDevice: "Ошибка при удалении устройства.",
      roles: { 1: "Администратор", 2: "Модератор", 3: "Сотрудник", 4: "Руководитель группы", 5: "Начальник отдела", 6: "Директор предприятия", 7: "Главный руководитель", 8: "Оператор" }
  },
  en: {
      user: "User", updateCreds: "Update Credentials", updateUserTab: "Username", updatePwdTab: "Password", devicesTab: "Active Devices",
      newLogin: "Enter new login", currentPwd: "Current password", newPwd: "New password", confirmPwd: "Confirm new password", 
      saveBtn: "Save", closeBtn: "Close", successTitle: "Success!",
      userReqs: "Min 8 chars: Letters, Numbers, '_' or '.' (No number at start)", 
      pwdReqs: "Min 8 chars: Upper, Lower, Number, Symbol (!@#$%&*)",
      serverError: "An error occurred.", pwdSuccess: "Password updated successfully!", userSuccess: "Login updated successfully!",
      permissionLevel: "System permission level", logout: "LOGOUT",
      noDevices: "No other active devices found.", errDevices: "Error loading devices.", errDelDevice: "Error deleting device.",
      roles: { 1: "Administrator", 2: "Moderator", 3: "Employee", 4: "Group Manager", 5: "Department Manager", 6: "Company Director", 7: "General Manager", 8: "Operator" }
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
        const decodedPayload = decodeURIComponent(window.atob(payload).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join(''));
        return JSON.parse(decodedPayload);
    } catch (error) { return null; }
};

const SettingPersonal = ({ user, userRole, setUser, setUserRole, setIsLoggedIn, onLogout, isMobile, currentLang }) => {
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const userMenuRef = useRef(null);

    // --- MODAL 1: Login & Parol ---
    const [showCredsModal, setShowCredsModal] = useState(false);
    const [updateTab, setUpdateTab] = useState('username'); 
    const [updateData, setUpdateData] = useState({ newUsername: '', currentPassword: '', newPassword: '', confirmNewPassword: '' });
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [updateLoading, setUpdateLoading] = useState(false);
    const [updateError, setUpdateError] = useState('');
    const [updateSuccess, setUpdateSuccess] = useState('');

    // --- MODAL 2: Qurilmalar ---
    const [showDevicesModal, setShowDevicesModal] = useState(false);
    const [devices, setDevices] = useState([]);
    const [devicesLoading, setDevicesLoading] = useState(false);
    const [deviceError, setDeviceError] = useState('');

    const navigate = useNavigate();
    const t = settingTranslations[currentLang] || settingTranslations['uz'];

    const getShortName = (fullName) => {
        if (!fullName) return t.user;
        const parts = fullName.trim().split(/\s+/);
        if (parts.length === 0) return "";
        let short = parts[0];
        if (parts.length > 1) short += ` ${parts[1][0]}.`;
        if (parts.length > 2) short += `${parts[2][0]}.`;
        return short;
    };

    const getRoleName = (roleId) => {
        const id = Number(roleId) || 3; 
        return t.roles[id] || t.roles[3];
    };

    const handleLogout = () => {
        localStorage.removeItem('token'); 
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('ai_chat_history'); 
        localStorage.removeItem('ai_chat_session');
        setIsLoggedIn(false); 
        setUser(null); 
        setUserRole(null); 
        setIsUserMenuOpen(false);
        if (onLogout) onLogout();
        navigate('/'); 
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target)) setIsUserMenuOpen(false);
        };
        if (!isMobile) {
            document.addEventListener("mousedown", handleClickOutside);
            return () => document.removeEventListener("mousedown", handleClickOutside);
        }
    }, [isMobile]);

    // Oynani ochish (Login/Parol)
    const openCredsModal = () => {
        setIsUserMenuOpen(false);
        if (onLogout && isMobile) onLogout(); 
        setUpdateTab('username');
        setUpdateData({ newUsername: '', currentPassword: '', newPassword: '', confirmNewPassword: '' });
        setUpdateError(''); setUpdateSuccess(''); setShowCredsModal(true);
    };

    // Oynani ochish (Qurilmalar)
    const openDevicesModal = () => {
        setIsUserMenuOpen(false);
        if (onLogout && isMobile) onLogout(); 
        setShowDevicesModal(true);
        fetchDevices();
    };

    const fetchDevices = async () => {
        setDevicesLoading(true); setDeviceError('');
        try {
            const token = localStorage.getItem('token');
            const res = await API.get('/auth/sessions', { headers: { Authorization: `Bearer ${token}` } });
            setDevices(res.data || []);
        } catch (error) { setDeviceError(t.errDevices); } finally { setDevicesLoading(false); }
    };

    const deleteDevice = async (id_token) => {
        try {
            const token = localStorage.getItem('token');
            await API.delete(`/auth/sessions/${id_token}`, { headers: { Authorization: `Bearer ${token}` } });
            setDevices(prev => prev.filter(d => d.id_token !== id_token));
        } catch (error) { setDeviceError(t.errDelDevice); }
    };

    const handleUpdateChange = (e) => {
        setUpdateData({ ...updateData, [e.target.name]: e.target.value }); setUpdateError('');
    };

    const handleUpdateSubmit = async (e) => {
        e.preventDefault(); setUpdateError(''); setUpdateLoading(true);
        const token = localStorage.getItem('token');
        const config = { headers: { Authorization: `Bearer ${token}` } };

        try {
            if (updateTab === 'password') {
                const res = await API.post('/auth/change_password', { old_password: updateData.currentPassword, new_password: updateData.newPassword }, config);
                if (res.status === 200 && res.data && res.data.access_token) {
                    localStorage.setItem('token', res.data.access_token);
                    if (res.data.refresh_token) localStorage.setItem('refresh_token', res.data.refresh_token);
                    setUpdateSuccess(t.pwdSuccess); setTimeout(() => { window.location.reload(); }, 1500); 
                }
            } else if (updateTab === 'username') {
                const res = await API.post('/auth/change-username', { new_username: updateData.newUsername }, config);
                if (res.data && res.data.access_token) {
                    localStorage.setItem('token', res.data.access_token);
                    setUser(prevUser => ({ ...prevUser, username: updateData.newUsername }));
                    const newDecoded = decodeTokenSafe(res.data.access_token);
                    if (newDecoded && newDecoded.role_id !== undefined) setUserRole(Number(newDecoded.role_id));
                }
                setUpdateSuccess(t.userSuccess);
            }
            setUpdateData({ newUsername: '', currentPassword: '', newPassword: '', confirmNewPassword: '' });
        } catch (err) {
            setUpdateError(err.response?.data?.detail || err.message || t.serverError);
        } finally { setUpdateLoading(false); }
    };

    // ==========================================
    // 1-MODAL: LOGIN VA PAROL
    // ==========================================
    const renderCredsModal = () => {
        if (!showCredsModal) return null;
        return createPortal(
            <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 dark:bg-black/90 backdrop-blur-sm p-4 animate-in zoom-in-95 duration-200">
                <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-md shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh] transition-colors duration-300 border border-transparent dark:border-slate-700">
                    <div className="bg-[#1e3a5f] dark:bg-slate-900 p-4 flex justify-between items-center text-white shrink-0">
                        <h3 className="font-bold text-sm uppercase flex items-center gap-2">
                            <ShieldCheck size={18} className="text-[#c5a059]"/> {t.updateCreds}
                        </h3>
                        <button onClick={() => setShowCredsModal(false)} className="text-white/70 hover:text-white bg-white/10 p-1.5 rounded-full"><X size={18} /></button>
                    </div>

                    {!updateSuccess && (
                        <div className="flex border-b border-gray-100 dark:border-slate-700 shrink-0">
                            <button onClick={() => { setUpdateTab('username'); setUpdateError(''); setUpdateSuccess(''); }} className={`flex-1 py-3 text-xs font-bold uppercase tracking-wide transition-colors ${updateTab === 'username' ? 'text-[#1e3a5f] dark:text-[#c5a059] border-b-2 border-[#1e3a5f] dark:border-[#c5a059] bg-blue-50/50 dark:bg-slate-900/50' : 'text-gray-400 dark:text-gray-500 hover:bg-gray-50 dark:hover:bg-slate-900'}`}>{t.updateUserTab}</button>
                            <button onClick={() => { setUpdateTab('password'); setUpdateError(''); setUpdateSuccess(''); }} className={`flex-1 py-3 text-xs font-bold uppercase tracking-wide transition-colors ${updateTab === 'password' ? 'text-[#1e3a5f] dark:text-[#c5a059] border-b-2 border-[#1e3a5f] dark:border-[#c5a059] bg-blue-50/50 dark:bg-slate-900/50' : 'text-gray-400 dark:text-gray-500 hover:bg-gray-50 dark:hover:bg-slate-900'}`}>{t.updatePwdTab}</button>
                        </div>
                    )}

                    <div className="p-6 overflow-y-auto custom-scrollbar">
                        {updateSuccess ? (
                            <div className="text-center py-6">
                                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-4"><CheckCircle size={32} /></div>
                                <h4 className="text-green-700 dark:text-green-400 font-bold mb-2">{t.successTitle}</h4>
                                <p className="text-gray-600 dark:text-gray-400 text-sm mb-6">{updateSuccess}</p>
                                <button onClick={() => setShowCredsModal(false)} className="bg-[#1e3a5f] dark:bg-[#c5a059] text-white px-6 py-2.5 rounded-lg font-bold text-sm uppercase hover:opacity-90 transition-colors w-full">{t.closeBtn}</button>
                            </div>
                        ) : (
                            <form onSubmit={handleUpdateSubmit} className="flex flex-col gap-4">
                                {updateError && <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded text-xs font-bold border border-red-100 dark:border-red-900/50 flex items-start gap-2"><AlertTriangle size={16} className="shrink-0 mt-0.5" /> <span>{updateError}</span></div>}

                                {updateTab === 'username' ? (
                                    <div>
                                        <label className="text-[10px] font-bold text-[#1e3a5f] dark:text-[#c5a059] uppercase block mb-1">{t.newLogin}</label>
                                        <input type="text" name="newUsername" value={updateData.newUsername} onChange={handleUpdateChange} className="w-full px-3 py-2.5 bg-white dark:bg-slate-900 border border-[#1e3a5f]/30 dark:border-slate-600 rounded-lg text-sm focus:border-[#1e3a5f] dark:focus:border-[#c5a059] outline-none font-medium dark:text-white transition-colors" required />
                                        <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">{t.userReqs}</p>
                                    </div>
                                ) : (
                                    <>
                                        <div>
                                            <label className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase block mb-1">{t.currentPwd}</label>
                                            <div className="relative">
                                                <input type={showCurrentPassword ? "text" : "password"} name="currentPassword" value={updateData.currentPassword} onChange={handleUpdateChange} className="w-full px-3 py-2.5 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-lg text-sm focus:border-[#1e3a5f] dark:focus:border-[#c5a059] dark:text-white outline-none pr-10 transition-colors" required />
                                                <button type="button" onClick={() => setShowCurrentPassword(!showCurrentPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-[#1e3a5f] dark:hover:text-[#c5a059]"><Eye size={16} /></button>
                                            </div>
                                        </div>
                                        <hr className="border-gray-100 dark:border-slate-700 my-1"/>
                                        <div>
                                            <label className="text-[10px] font-bold text-[#1e3a5f] dark:text-[#c5a059] uppercase block mb-1">{t.newPwd}</label>
                                            <div className="relative mb-3">
                                                <input type={showNewPassword ? "text" : "password"} name="newPassword" value={updateData.newPassword} onChange={handleUpdateChange} className="w-full px-3 py-2.5 bg-white dark:bg-slate-900 border border-[#1e3a5f]/30 dark:border-slate-600 rounded-lg text-sm focus:border-[#1e3a5f] dark:focus:border-[#c5a059] outline-none font-medium pr-10 dark:text-white transition-colors" required />
                                                <button type="button" onClick={() => setShowNewPassword(!showNewPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-[#1e3a5f] dark:hover:text-[#c5a059]"><Eye size={16} /></button>
                                            </div>
                                            <label className="text-[10px] font-bold text-[#1e3a5f] dark:text-[#c5a059] uppercase block mb-1">{t.confirmPwd}</label>
                                            <div className="relative">
                                                <input type={showConfirmPassword ? "text" : "password"} name="confirmNewPassword" value={updateData.confirmNewPassword} onChange={handleUpdateChange} className="w-full px-3 py-2.5 bg-white dark:bg-slate-900 border border-[#1e3a5f]/30 dark:border-slate-600 rounded-lg text-sm focus:border-[#1e3a5f] dark:focus:border-[#c5a059] outline-none font-medium pr-10 dark:text-white transition-colors" required />
                                                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-[#1e3a5f] dark:hover:text-[#c5a059]"><Eye size={16} /></button>
                                            </div>
                                            <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-2">{t.pwdReqs}</p>
                                        </div>
                                    </>
                                )}

                                <button type="submit" disabled={updateLoading} className="w-full bg-[#c5a059] text-white py-3 rounded-lg font-bold text-xs uppercase tracking-wider hover:bg-[#b08d55] dark:hover:bg-[#a68249] transition mt-2 flex items-center justify-center gap-2 disabled:opacity-70">
                                    {updateLoading ? <Loader2 className="animate-spin" size={16} /> : t.saveBtn}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </div>,
            document.body
        );
    };

    // ==========================================
    // 2-MODAL: QURILMALAR (Responsive, ixcham tugma bilan)
    // ==========================================
    const renderDevicesModal = () => {
        if (!showDevicesModal) return null;
        return createPortal(
            <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 dark:bg-black/90 backdrop-blur-sm p-4 animate-in zoom-in-95 duration-200">
                <div className="bg-[#f4f7fa] dark:bg-slate-900 rounded-3xl w-full max-w-[480px] shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh] transition-colors duration-300 border border-white/50 dark:border-slate-700">
                    
                    {/* Header */}
                    <div className="bg-white dark:bg-slate-800 px-5 sm:px-6 py-4 sm:py-5 border-b border-gray-100 dark:border-slate-700 flex justify-between items-center shadow-sm z-10 shrink-0">
                        <div className="flex items-center gap-3">
                            <div className="bg-[#1e3a5f]/10 dark:bg-[#c5a059]/10 p-2 sm:p-2.5 rounded-xl text-[#1e3a5f] dark:text-[#c5a059]">
                                <Monitor size={20} className="sm:w-[22px] sm:h-[22px]" />
                            </div>
                            <div>
                                <h3 className="font-extrabold text-base sm:text-lg text-[#1e3a5f] dark:text-white leading-tight tracking-tight">
                                    {t.devicesTab}
                                </h3>
                                <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 font-medium mt-0.5">Faol seanslaringiz</p>
                            </div>
                        </div>
                        <button onClick={() => setShowDevicesModal(false)} className="text-gray-400 hover:text-red-500 bg-gray-50 hover:bg-red-50 dark:bg-slate-700 dark:hover:bg-red-500/10 p-1.5 sm:p-2 rounded-full transition-all">
                            <X size={18} className="sm:w-5 sm:h-5" />
                        </button>
                    </div>

                    {/* Body */}
                    <div className="p-4 sm:p-6 overflow-y-auto custom-scrollbar flex-1 relative">
                        {deviceError && (
                            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 p-3 sm:p-4 rounded-xl text-xs sm:text-sm font-bold mb-4 flex items-start gap-2 sm:gap-3 shadow-sm">
                                <AlertTriangle size={16} className="shrink-0 mt-0.5" /> <span>{deviceError}</span>
                            </div>
                        )}

                        {devicesLoading ? (
                            <div className="flex flex-col justify-center items-center py-12 sm:py-16 gap-3">
                                <Loader2 className="animate-spin text-[#c5a059]" size={32} />
                                <p className="text-gray-400 dark:text-gray-500 text-xs sm:text-sm font-medium animate-pulse">Yuklanmoqda...</p>
                            </div>
                        ) : devices.length === 0 ? (
                            <div className="flex flex-col justify-center items-center py-12 sm:py-16 text-center px-4">
                                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-3 sm:mb-4 border-4 border-white dark:border-slate-700 shadow-sm">
                                    <ShieldAlert size={32} className="text-gray-300 dark:text-gray-500" />
                                </div>
                                <h4 className="text-base sm:text-lg font-bold text-[#1e3a5f] dark:text-white mb-2">Qurilmalar yo'q</h4>
                                <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm max-w-[250px] leading-relaxed">
                                    {t.noDevices}
                                </p>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-3">
                                {devices.map((dev) => {
                                    const devStr = dev.device_name.toLowerCase();
                                    const isMobileDevice = /mobile|android|iphone|ipad|ipod/i.test(devStr);
                                    
                                    let readableName = dev.device_name;
                                    if (devStr.includes('windows')) readableName = 'Windows PC';
                                    if (devStr.includes('mac os')) readableName = 'MacBook / iMac';
                                    if (devStr.includes('android')) readableName = 'Android Smartphone';
                                    if (devStr.includes('iphone')) readableName = 'Apple iPhone';

                                    const formattedDate = new Date(dev.created_at).toLocaleString('ru-RU', {
                                        day: '2-digit', month: '2-digit', year: 'numeric', 
                                        hour: '2-digit', minute: '2-digit'
                                    });

                                    return (
                                        <div key={dev.id_token} className="group bg-white dark:bg-slate-800 border border-gray-100 dark:border-slate-700 rounded-2xl p-3 sm:p-4 flex items-center gap-3 sm:gap-4 shadow-sm hover:shadow-md hover:border-[#c5a059]/50 transition-all duration-300 relative overflow-hidden">
                                            {/* Orqa fon effekti */}
                                            <div className="absolute top-0 right-0 w-24 h-24 bg-[#c5a059]/5 rounded-bl-[100px] -mr-4 -mt-4 transition-transform group-hover:scale-125 z-0"></div>
                                            
                                            {/* Ikonka */}
                                            <div className="relative z-10 bg-gradient-to-br from-[#1e3a5f] to-[#152a45] dark:from-slate-700 dark:to-slate-800 p-2.5 sm:p-3 rounded-xl text-[#c5a059] shrink-0 shadow-sm">
                                                {isMobileDevice ? <Smartphone size={18} className="sm:w-5 sm:h-5" /> : <Monitor size={18} className="sm:w-5 sm:h-5" />}
                                            </div>
                                            
                                            {/* Qurilma ma'lumotlari */}
                                            <div className="relative z-10 flex-1 min-w-0">
                                                <h4 className="font-bold text-xs sm:text-sm text-[#1e3a5f] dark:text-white truncate" title={dev.device_name}>
                                                    {readableName}
                                                </h4>
                                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-[9px] sm:text-[10px] font-semibold text-gray-500 dark:text-gray-400">
                                                    <span className="bg-gray-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-gray-600 dark:text-gray-300">IP: {dev.ip_address}</span>
                                                    <span className="truncate">{formattedDate}</span>
                                                </div>
                                            </div>
                                            
                                            {/* Yengil va chiroyli O'CHIRISH tugmasi (Faqat Ikonka) */}
                                            <button 
                                                onClick={() => deleteDevice(dev.id_token)}
                                                className="relative z-10 p-2.5 sm:p-3 bg-red-50 hover:bg-red-500 dark:bg-red-500/10 dark:hover:bg-red-600 text-red-500 hover:text-white rounded-xl transition-all duration-300 shrink-0 group/btn"
                                                title="Sessiyani yakunlash"
                                            >
                                                <Trash2 size={16} className="sm:w-[18px] sm:h-[18px] group-hover/btn:animate-pulse" />
                                            </button>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                </div>
            </div>,
            document.body
        );
    };

    // --- MOBILE MENU TUGMALARI ---
    if (isMobile) {
        return (
            <div className="flex flex-col gap-2">
                <div className="bg-indigo-50 dark:bg-slate-800 border border-indigo-100 dark:border-slate-700 p-3.5 rounded-xl flex justify-between items-center shadow-sm">
                    <div className="flex items-center gap-2">
                        <ShieldCheck size={18} className="text-[#c5a059]" />
                        <span className="text-[10px] font-bold text-gray-500 dark:text-gray-400">{t.permissionLevel}</span>
                    </div>
                    <span className="text-[11px] font-black text-[#1e3a5f] dark:text-white">
                        {getRoleName(userRole)}
                    </span>
                </div>

                <button onClick={openDevicesModal} className="bg-white dark:bg-slate-800 text-[#1e3a5f] dark:text-white border border-gray-200 dark:border-slate-700 py-3 rounded-xl font-bold text-[13px] uppercase flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-transform">
                    <Monitor size={16} className="text-[#c5a059]" /> {t.devicesTab}
                </button>
                <button onClick={openCredsModal} className="bg-white dark:bg-slate-800 text-[#1e3a5f] dark:text-white border border-gray-200 dark:border-slate-700 py-3 rounded-xl font-bold text-[13px] uppercase flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-transform">
                    <Key size={16} className="text-[#c5a059]" /> {t.updateCreds}
                </button>
                <button onClick={handleLogout} className="bg-[#1e3a5f] dark:bg-slate-800 text-white dark:text-red-400 border border-transparent dark:border-slate-700 py-3 rounded-xl font-bold text-[13px] uppercase flex items-center justify-center gap-2 shadow-md active:scale-95 transition-transform">
                    <LogOut size={16} /> {t.logout}
                </button>
                
                {renderCredsModal()}
                {renderDevicesModal()}
            </div>
        );
    }

    // --- DESKTOP TUGMALARI ---
    return (
        <div 
            className="relative shrink-0 ml-1" 
            ref={userMenuRef}
            onMouseEnter={() => setIsUserMenuOpen(true)}
            onMouseLeave={() => setIsUserMenuOpen(false)}
        >
            <div 
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className={`flex items-center gap-2 group p-1 xl:p-1.5 rounded-xl cursor-pointer transition-all shadow-sm border border-transparent select-none ${isUserMenuOpen ? 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700' : 'hover:bg-gray-50 dark:hover:bg-slate-800'}`}
            >
                <div className="flex flex-col items-end pl-1">
                    <span className="text-[#1e3a5f] dark:text-gray-200 font-bold text-[10px] xl:text-sm group-hover:text-[#c5a059] transition-colors truncate max-w-[70px] xl:max-w-[140px]">
                        {getShortName(user.fio)}
                    </span>
                </div>
                <div className="w-8 h-8 xl:w-10 xl:h-10 rounded-full border-2 border-[#c5a059] p-0.5 overflow-hidden shrink-0 bg-white dark:bg-slate-900">
                    {user.photo_base64 ? <img src={user.photo_base64} alt="U" className="w-full h-full rounded-full object-cover" /> : <User size={20} className="m-auto text-gray-400" />}
                </div>
            </div>

            {isUserMenuOpen && <div className="absolute top-full right-0 w-full h-3 bg-transparent z-50"></div>}

            <div className={`absolute top-full right-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-slate-700 overflow-hidden transition-all duration-200 origin-top-right z-[100] ${isUserMenuOpen ? 'opacity-100 scale-100 visible' : 'opacity-0 scale-95 invisible'}`}>
                <div className="p-4 border-b border-gray-100 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-900/50 flex flex-col gap-1.5">
                    <div className="flex items-center gap-2.5">
                        <ShieldCheck size={22} className="text-[#c5a059]" />
                        <p className="text-xs font-bold text-gray-500 dark:text-gray-400">{t.permissionLevel}</p>
                    </div>
                    <p className="text-[13px] font-black tracking-wide pl-8 text-[#1e3a5f] dark:text-white">
                        {getRoleName(userRole)}
                    </p>
                </div>
                <div className="p-2 flex flex-col gap-1">
                    <button onClick={openDevicesModal} className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-[#1e3a5f] dark:hover:text-white rounded-xl transition-colors w-full text-left">
                        <Monitor size={18} className="text-[#c5a059]" /> {t.devicesTab}
                    </button>
                    <button onClick={openCredsModal} className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700 hover:text-[#1e3a5f] dark:hover:text-white rounded-xl transition-colors w-full text-left">
                        <Key size={18} className="text-[#c5a059]" /> {t.updateCreds}
                    </button>
                    <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 rounded-xl transition-colors w-full text-left">
                        <LogOut size={18} /> {t.logout}
                    </button>
                </div>
            </div>
            
            {/* MODALLAR */}
            {renderCredsModal()}
            {renderDevicesModal()}
        </div>
    );
};

export default SettingPersonal;