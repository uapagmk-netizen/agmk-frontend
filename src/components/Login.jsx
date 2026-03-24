import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api'; 
import { User, Lock, Eye, EyeOff, AlertTriangle, ArrowLeft, ShieldCheck, X, Send, Loader2 } from 'lucide-react';

// --- TARJIMALAR LUG'ATI ---
const translations = {
  uz: {
    backHome: "Bosh sahifa",
    loginTitle: "Kabinetga Kirish",
    loginDesc: "Korporativ portal",
    loginInput: "LOGIN",
    loginPlaceholder: "AA123456",
    pwdInput: "Parol",
    pwdPlaceholder: "••••••••",
    loginBtn: "Tizimga Kirish",
    forgotPwd: "Parolni unutdingizmi?",
    
    // Xatoliklar
    tokenError: "Tizim xatoligi: Serverdan token kelmadi.",
    loginError: "Login yoki parol noto'g'ri! Yoki serverga ulanib bo'lmadi.",
    
    // Forgot Modal
    resetPwdTitle: "Parolni tiklash",
    resetPwdDesc: "Parolni yangilash uchun Telegramdagi maxsus botimizga kiring va \"Login parol yangilash\" buyrug'ini bering.",
    goToBot: "@agmk_bot ga o'tish"
  },
  ru: {
    backHome: "Главная",
    loginTitle: "Вход в кабинет",
    loginDesc: "Корпоративный портал",
    loginInput: "ЛОГИН",
    loginPlaceholder: "Например: AA123456",
    pwdInput: "Пароль",
    pwdPlaceholder: "••••••••",
    loginBtn: "Войти в систему",
    forgotPwd: "Забыли пароль?",
    
    // Xatoliklar
    tokenError: "Системная ошибка: Токен не получен с сервера.",
    loginError: "Неверный логин или пароль! Или сервер недоступен.",
    
    // Forgot Modal
    resetPwdTitle: "Сброс пароля",
    resetPwdDesc: "Для обновления пароля перейдите в наш Telegram-бот и отправьте команду \"Обновить логин/пароль\".",
    goToBot: "Перейти к @agmk_bot"
  },
  en: {
    backHome: "Home",
    loginTitle: "Cabinet Login",
    loginDesc: "Corporate portal",
    loginInput: "LOGIN",
    loginPlaceholder: "E.g: AA123456",
    pwdInput: "Password",
    pwdPlaceholder: "••••••••",
    loginBtn: "Login",
    forgotPwd: "Forgot password?",
    
    // Xatoliklar
    tokenError: "System error: No token received from server.",
    loginError: "Incorrect login or password! Or server is unreachable.",
    
    // Forgot Modal
    resetPwdTitle: "Reset Password",
    resetPwdDesc: "To update your password, go to our Telegram bot and select the \"Update login/password\" command.",
    goToBot: "Go to @agmk_bot"
  }
};

const Login = () => {
  const navigate = useNavigate();

  // --- TILNI ANIQLASH ---
  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang];
  
  // --- ASOSIY LOGIN STATE ---
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // --- MODAL STATE ---
  const [showForgotModal, setShowForgotModal] = useState(false);

  // --- HANDLERS ---
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  // --- LOGIN SUBMIT ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
        const response = await API.post('/auth/login', {
            username: formData.username,
            password: formData.password
        });

        const token = response.data?.access_token || response.data?.token;

        if (token) {
            localStorage.setItem('token', token);
            navigate('/cabinet');
        } else {
            setError(t.tokenError);
        }
    } catch (err) {
        console.error("Login xatoligi:", err);
        if (err.response?.data?.detail) {
             setError(err.response.data.detail); 
        } else {
             setError(t.loginError);
        }
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0f4f8] dark:bg-[#0f172a] flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-300">
      
      <div className="absolute top-0 left-0 w-full h-1/2 bg-[#1e3a5f] dark:bg-slate-900 rounded-b-[50px] md:rounded-b-[100px] z-0 transition-colors duration-300"></div>
      
      <Link to="/" className="absolute top-6 left-6 text-white/80 hover:text-[#c5a059] flex items-center gap-2 transition z-10 font-bold text-sm uppercase tracking-wide">
        <ArrowLeft size={20} /> {t.backHome}
      </Link>

      <div className="bg-white dark:bg-slate-800 w-full max-w-md rounded-2xl shadow-2xl dark:shadow-none overflow-hidden z-10 relative pb-6 border border-transparent dark:border-slate-700 transition-colors duration-300">
        
        <div className="bg-white dark:bg-slate-800 p-8 pb-0 text-center transition-colors duration-300">
             <div className="w-20 h-20 bg-[#1e3a5f] dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg border-4 border-white dark:border-slate-800 transition-colors duration-300">
                 <ShieldCheck size={40} className="text-[#c5a059]" />
             </div>
             <h2 className="text-2xl font-bold text-[#1e3a5f] dark:text-white uppercase tracking-wide transition-colors duration-300">{t.loginTitle}</h2>
             <p className="text-gray-400 dark:text-gray-500 text-xs mt-1 uppercase tracking-widest transition-colors duration-300">{t.loginDesc}</p>
        </div>

        {error && (
            <div className="px-8 mt-4">
                <div className="bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded text-xs font-bold text-center border border-red-100 dark:border-red-900/50 flex items-center justify-center gap-2 transition-colors duration-300">
                    <AlertTriangle size={16} /> {error}
                </div>
            </div>
        )}

        <form onSubmit={handleSubmit} className="p-8 pt-6">
            
            <div className="mb-5 relative group">
                <label className="text-xs font-bold text-[#1e3a5f] dark:text-gray-300 uppercase mb-1.5 block ml-1 transition-colors duration-300">{t.loginInput}</label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User size={18} className="text-gray-400 group-focus-within:text-[#1e3a5f] dark:group-focus-within:text-[#c5a059] transition" />
                    </div>
                    <input 
                        type="text" 
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        placeholder={t.loginPlaceholder} 
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-white rounded-lg focus:outline-none focus:border-[#1e3a5f] dark:focus:border-[#c5a059] focus:ring-1 focus:ring-[#1e3a5f] dark:focus:ring-[#c5a059] transition text-sm font-medium"
                        required
                    />
                </div>
            </div>

            <div className="mb-6 relative group">
                <label className="text-xs font-bold text-[#1e3a5f] dark:text-gray-300 uppercase mb-1.5 block ml-1 transition-colors duration-300">{t.pwdInput}</label>
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock size={18} className="text-gray-400 group-focus-within:text-[#1e3a5f] dark:group-focus-within:text-[#c5a059] transition" />
                    </div>
                    <input 
                        type={showPassword ? "text" : "password"} 
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder={t.pwdPlaceholder} 
                        className="w-full pl-10 pr-10 py-3 bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-white rounded-lg focus:outline-none focus:border-[#1e3a5f] dark:focus:border-[#c5a059] focus:ring-1 focus:ring-[#1e3a5f] dark:focus:ring-[#c5a059] transition text-sm font-medium"
                        required
                    />
                    <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-[#1e3a5f] dark:hover:text-[#c5a059] transition"
                    >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                </div>
            </div>

            <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-[#1e3a5f] dark:bg-[#c5a059] text-white py-3.5 rounded-lg font-bold text-sm uppercase tracking-wider hover:bg-[#c5a059] dark:hover:bg-[#b08d55] transition duration-300 shadow-lg dark:shadow-none transform active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-70 mb-4"
            >
                {loading ? <Loader2 className="animate-spin" size={20} /> : t.loginBtn}
            </button>

            {/* O'ZGARISH: justify-end orqali tugma faqat o'ng tomonga qadaldi */}
            <div className="flex justify-end items-center text-xs font-semibold">
                <button 
                    type="button"
                    onClick={() => setShowForgotModal(true)}
                    className="text-gray-400 dark:text-gray-500 hover:text-[#1e3a5f] dark:hover:text-white transition decoration-dotted underline"
                >
                    {t.forgotPwd}
                </button>
            </div>
        </form>
      </div>

      {/* --- FORGOT PASSWORD MODAL --- */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 dark:bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl relative border-t-4 border-[#c5a059] transition-colors duration-300">
                <button onClick={() => setShowForgotModal(false)} className="absolute top-3 right-3 text-gray-400 hover:text-red-500 bg-gray-100 dark:bg-slate-700 dark:hover:text-red-400 rounded-full p-1"><X size={20} /></button>
                <div className="text-center mt-2">
                    <div className="w-16 h-16 bg-blue-50 dark:bg-blue-900/30 text-blue-500 dark:text-blue-400 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors">
                        <Send size={32} className="-ml-1 mt-1" />
                    </div>
                    <h3 className="text-lg font-bold text-[#1e3a5f] dark:text-white mb-3 transition-colors">{t.resetPwdTitle}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-6 leading-relaxed px-2 transition-colors">
                        {t.resetPwdDesc}
                    </p>
                    <a href="https://t.me/agmk_bot" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full bg-[#2AABEE] text-white py-3 rounded-lg font-bold text-sm hover:bg-[#229ED9] transition shadow-md mb-2 no-underline">
                        <Send size={16} /> {t.goToBot}
                    </a>
                </div>
            </div>
        </div>
      )}

    </div>
  );
};

export default Login;