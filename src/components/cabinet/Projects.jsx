import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios'; 
import API from '../../api'; 
import { 
  ExternalLink, FileUser, Baby, Lightbulb, GraduationCap, 
  ShieldAlert, Mail, ArrowRight, Loader2, Home, ChevronRight 
} from 'lucide-react';

// 1. TARJIMALAR LUG'ATI
const translations = {
  uz: {
    home: "Bosh sahifa",
    title: "Mening Loyihalarim",
    subtitleAuth: "KORPORATIV XIZMATLAR VA RESURSLAR",
    subtitleGuest: "OCHIQ LOYIHALAR (MEHMON REJIMI)",
    loading: "Loyihalar yuklanmoqda...",
    enter: "Kirish",
    errorLoad: "Loyihalarni yuklashda xatolik",
    errorOpen: "Havolani ochish imkonsiz"
  },
  ru: {
    home: "Главная",
    title: "Мои проекты",
    subtitleAuth: "КОРПОРАТИВНЫЕ СЕРВИСЫ И РЕСУРСЫ",
    subtitleGuest: "ОТКРЫТЫЕ ПРОЕКТЫ (ГОСТЕВОЙ РЕЖИМ)",
    loading: "Загрузка проектов...",
    enter: "Войти",
    errorLoad: "Ошибка загрузки проектов",
    errorOpen: "Невозможно открыть ссылку"
  },
  en: {
    home: "Home",
    title: "My Projects",
    subtitleAuth: "CORPORATE SERVICES AND RESOURCES",
    subtitleGuest: "OPEN PROJECTS (GUEST MODE)",
    loading: "Loading projects...",
    enter: "Enter",
    errorLoad: "Error loading projects",
    errorOpen: "Unable to open link"
  }
};

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openingId, setOpeningId] = useState(null);

  const token = localStorage.getItem('token');
  
  // 2. TILNI ANIQLASH
  const currentLang = localStorage.getItem('lang') || 'uz';
  const t = translations[currentLang];

  useEffect(() => {
    const fetchProjects = async () => {
      setLoading(true);
      try {
        let res;
        // Tilni backendga Header orqali uzatamiz
        const config = { headers: { 'lang': currentLang === 'uz' ? 'oz' : currentLang } };

        if (token) {
          res = await API.get('/project-links', config);
        } else {
          res = await axios.get('http://localhost:8080/project-links', config);
        }
        setProjects(res.data);
      } catch (error) {
        console.error(t.errorLoad, error);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, [token, currentLang]);

  const handleOpenProject = async (id) => {
    setOpeningId(id);
    try {
      let res;
      if (token) {
        res = await API.get(`/project-links/${id}/open`);
      } else {
        res = await axios.get(`http://localhost:8080/project-links/${id}/open`);
      }

      if (res.data && res.data.url) {
        window.open(res.data.url, '_blank', 'noopener,noreferrer');
      }
    } catch (error) {
      console.error("Xatolik:", error);
      alert(t.errorOpen);
    } finally {
      setOpeningId(null);
    }
  };

  const getIcon = (id) => {
    const icons = {
      2: <FileUser size={28} />,
      3: <Baby size={28} />,
      4: <Lightbulb size={28} />,
      6: <GraduationCap size={28} />,
      8: <ShieldAlert size={28} />,
      9: <Mail size={28} />
    };
    return icons[id] || <ExternalLink size={28} />;
  };

  const getColor = (id) => {
    const colors = {
      2: "from-blue-600 to-indigo-700",
      3: "from-blue-500 to-cyan-600",
      4: "from-indigo-600 to-purple-700",
      6: "from-blue-700 to-blue-900",
      8: "from-slate-600 to-slate-800",
      9: "from-blue-800 to-indigo-900"
    };
    return colors[id] || "from-gray-500 to-gray-700";
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen pt-20 bg-gray-50 dark:bg-slate-900 transition-colors duration-300">
        <Loader2 className="animate-spin text-[#1e3a5f] dark:text-[#c5a059] mb-4" size={48} />
        <p className="text-gray-500 dark:text-gray-300 font-bold animate-pulse">{t.loading}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 pt-28 pb-10 px-4 font-sans transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        
        {/* BREADCRUMB */}
        <nav className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 mb-8">
            <Link to="/" className="flex items-center gap-1.5 hover:text-[#c5a059] transition-colors">
                <Home size={16} /> {t.home}
            </Link>
            <ChevronRight size={16} className="text-gray-400" />
            <span className="text-[#1e3a5f] dark:text-white font-bold">{t.title}</span>
        </nav>

        {/* SARLAVHA */}
        <div className="flex items-center gap-4 mb-10 border-b border-gray-300 dark:border-slate-700 pb-5 transition-colors">
          <div className="p-3.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-[#c5a059] rounded-2xl shadow-sm transition-colors">
            <ExternalLink size={28} />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-[#1e3a5f] dark:text-white transition-colors">{t.title}</h1>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium tracking-wide mt-1 transition-colors">
              {token ? t.subtitleAuth : t.subtitleGuest}
            </p>
          </div>
        </div>

        {/* LOYIHALAR KARTALARI */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project) => (
            <div 
              key={project.id_link} 
              className="group relative bg-[#f1f5f9] dark:bg-slate-800 rounded-3xl p-1 shadow-md hover:shadow-2xl dark:shadow-none transition-all duration-500 hover:-translate-y-2 border border-gray-200 dark:border-slate-700 overflow-hidden"
            >
              <div className={`h-2 w-full bg-gradient-to-r ${getColor(project.id_link)} rounded-t-3xl`}></div>
              
              <div className="p-8">
                {/* Ikonka bloki */}
                <div className={`inline-flex items-center justify-center p-4 rounded-2xl bg-gradient-to-br ${getColor(project.id_link)} text-white mb-6 shadow-lg group-hover:scale-110 transition-transform duration-500`}>
                  {getIcon(project.id_link)}
                </div>

                {/* Loyiha nomi */}
                <h3 className="text-xl font-bold text-[#1e3a5f] dark:text-white mb-6 group-hover:text-blue-600 dark:group-hover:text-[#c5a059] transition-colors leading-tight min-h-[50px] flex items-center">
                  {project.title}
                </h3>
                
                {/* Kirish tugmasi */}
                <button 
                  onClick={() => handleOpenProject(project.id_link)}
                  disabled={openingId === project.id_link}
                  className={`flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-[#e2e8f0] dark:bg-slate-700 text-[#1e3a5f] dark:text-white font-extrabold hover:bg-gradient-to-r ${getColor(project.id_link)} hover:text-white dark:hover:text-white transition-all duration-300 shadow-md group/btn disabled:opacity-70`}
                >
                  {openingId === project.id_link ? (
                    <Loader2 className="animate-spin" size={20} />
                  ) : (
                    <>
                      {t.enter} 
                      <ArrowRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
                    </>
                  )}
                </button>
              </div>

              {/* Orqa fondagi dumaloq effekt */}
              <div className={`absolute -bottom-6 -right-6 w-24 h-24 bg-gradient-to-r ${getColor(project.id_link)} opacity-[0.08] dark:opacity-[0.15] rounded-full`}></div>
            </div>
          ))}
        </div>
        
      </div>
    </div>
  );
};

export default Projects;