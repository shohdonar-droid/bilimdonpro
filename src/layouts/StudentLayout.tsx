import { Outlet, Link, useLocation } from 'react-router-dom';
import { useStore } from '../lib/store';
import { LogOut, BookOpen, User, Award, BarChart2 } from 'lucide-react';

export default function StudentLayout() {
  const { logout, settings } = useStore();
  const location = useLocation();

  const navItems = [
    { name: 'Mening darslarim', path: '/student', icon: BookOpen },
    { name: 'Sertifikatlar', path: '/student/certificates', icon: Award },
    { name: 'Jurnal', path: '/student/journal', icon: BarChart2 },
    { name: 'Profil', path: '/student/profile', icon: User },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900 h-screen overflow-hidden">
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-10 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-sm">B</div>
          <span className="text-xl font-bold tracking-tight">BILIMDON <span className="text-blue-600">PRO</span></span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right mr-2 hidden md:block">
            <div className="text-sm font-semibold">Talaba</div>
            <div className="text-xs text-gray-500">Faol foydalanuvchi</div>
          </div>
          <div className="w-10 h-10 bg-gray-200 rounded-full border-2 border-white shadow-sm flex items-center justify-center overflow-hidden">
             <User className="w-6 h-6 text-gray-400" />
          </div>
          <button 
            onClick={logout}
            className="text-gray-400 hover:text-red-500 transition-colors ml-2"
            title="Chiqish"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden pb-16 md:pb-0">
        <aside className="w-60 bg-white border-r border-gray-200 hidden md:flex flex-col shrink-0">
          <nav className="p-4 flex flex-col gap-1 flex-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center gap-3 p-3 rounded-lg text-sm transition-colors ${
                    isActive ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Bottom Navigation for Mobile */}
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex md:hidden overflow-x-auto no-scrollbar z-20 h-16 items-center justify-around flex-nowrap min-w-full">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex flex-col items-center justify-center min-w-[70px] h-full transition-colors flex-shrink-0 relative ${
                  isActive ? 'text-blue-600' : 'text-gray-500'
                }`}
              >
                <Icon className="w-5 h-5 mb-1" />
                <span className="text-[10px] font-medium whitespace-nowrap px-2">{item.name}</span>
                {isActive && <div className="absolute top-0 w-8 h-0.5 bg-blue-600 rounded-full" />}
              </Link>
            );
          })}
        </nav>

        <main className="flex-1 overflow-y-auto p-4 md:p-6 flex flex-col gap-5">
          <Outlet />
        </main>
      </div>

      <footer className="h-10 bg-white border-t border-gray-200 px-6 flex items-center justify-between text-xs text-gray-400 shrink-0">
        <div className="flex items-center gap-4">
          <span>{settings.footerText}</span>
        </div>
        <div className="flex gap-4">
          <span className="cursor-pointer hover:underline">Xizmat ko'rsatish shartlari</span>
          <span className="cursor-pointer hover:underline">Yordam</span>
        </div>
      </footer>
    </div>
  );
}
