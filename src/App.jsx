import React from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Login from './components/Login';

// Asosiy sahifalar
import Hero from './components/Hero';
import Services from './components/Services';
import LatestNews from './components/LatestNews';
import NewsDetail from './components/NewsDetail';
import AllNews from './components/AllNews';
import Contact from './components/Contact';

// Vakansiyalar uchun
import VacanciesList from './components/VacanciesList'; 
import VacancyDetail from './components/VacancyDetail'; 

// Kabinet komponentlari
import CabinetLayout from './components/cabinet/CabinetLayout';
import Dashboard from './components/cabinet/Dashboard';
import Salary from './components/cabinet/Salary';
import Tickets from './components/cabinet/Tickets';
import Projects from './components/cabinet/Projects';
import SafetyExams from './components/cabinet/SafetyExams';
import AiChat from './components/cabinet/AiChat'; 
import MyAssets from './components/cabinet/MyAssets';
import Notifications from './components/cabinet/Notifications';

// Boshqa komponentlar
import FloatingContact from './components/FloatingContact'; 

// Admin Panel va Xabar yuborish komponentlari
import AdminPanel from './components/adminPanel/AdminPanel';
import AdminNotificationSender from './components/adminPanel/AdminNotificationSender';

// ==========================================
// TO'G'RILANGAN IMPORT: Rasmga asosan EmployeeSearch to'g'ridan-to'g'ri components ichida
// ==========================================
import EmployeeSearch from './components/EmployeeSearch';


// Himoyalangan yo'lak
const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    if (!token) return <Navigate to="/login" replace />;
    return children;
};

function App() {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';
  
  const isCabinetLayoutPage = location.pathname === '/cabinet' || 
                              (location.pathname.startsWith('/cabinet/') && 
                               !['/cabinet/projects', '/cabinet/notifications'].includes(location.pathname));
  
  const isAiChatPage = location.pathname === '/ai-chat';
  const isAdminPage = location.pathname.startsWith('/admin');
  
  // Bildirishnomalar sahifasini aniqlash
  const isNotificationsPage = location.pathname === '/cabinet/notifications';

  return (
    <div className="font-sans text-gray-800 flex flex-col min-h-screen relative overflow-x-hidden">
      
      {/* Navbar ko'rinish shartlari */}
      {!isLoginPage && !isCabinetLayoutPage && <Navbar />}
      
      <div className="flex-1 flex flex-col h-full">
        <Routes>
          <Route path="/" element={<><Hero /><Services /><LatestNews /></>} />
          <Route path="/news/:slug" element={<NewsDetail />} />
          <Route path="/news" element={<AllNews />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />

          <Route path="/vacancies" element={<VacanciesList />} />
          <Route path="/vacancies/:slug" element={<VacancyDetail />} />

          <Route path="/ai-chat" element={
              <div className="pt-16 sm:pt-20 h-screen w-full flex flex-col overflow-hidden box-border">
                  <AiChat />
              </div>
          } />

          <Route path="/cabinet/projects" element={<Projects />} />

          <Route path="/cabinet" element={<ProtectedRoute><CabinetLayout /></ProtectedRoute>}>
              <Route index element={<Dashboard />} />
              <Route path="salary" element={<Salary />} />
              <Route path="tickets" element={<Tickets />} />
              <Route path="safety-exams" element={<SafetyExams />} />
              <Route path="assets" element={<MyAssets />} />
          </Route>

          <Route path="/cabinet/notifications" element={
              <ProtectedRoute>
                  <div className="pt-16 sm:pt-20 min-h-screen w-full">
                      <Notifications />
                  </div>
              </ProtectedRoute>
          } />

          <Route path="/admin" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
          
          <Route path="/admin/send-notification" element={
              <ProtectedRoute>
                  <div className="pt-16 sm:pt-20 bg-[#f4f7fa] dark:bg-[#0b1120] min-h-screen">
                      <AdminNotificationSender />
                  </div>
              </ProtectedRoute>
          } />
          
          {/* ========================================== */}
          {/* YANGI QO'SHILGAN XODIMLAR QIDIRUVI ROUTE'I */}
          {/* ========================================== */}
          <Route path="/admin/employees" element={
              <ProtectedRoute>
                  <div className="pt-16 sm:pt-20 min-h-screen w-full bg-[#f4f7fa] dark:bg-[#0b1120]">
                      <EmployeeSearch />
                  </div>
              </ProtectedRoute>
          } />
          
        </Routes>
      </div>

      {!isAiChatPage && <FloatingContact />}

      {/* Footer mantiqi: login, cabinet ichi, ai-chat, admin panellar va bildirishnomalarda ko'rinmaydi */}
      {!isLoginPage && !isCabinetLayoutPage && !isAiChatPage && !isAdminPage && !isNotificationsPage && <Footer />}
    </div>
  );
}

export default App;