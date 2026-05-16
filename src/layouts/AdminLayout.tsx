import { Outlet, Link, useLocation } from 'react-router-dom';
import { useStore } from '../lib/store';
import { LogOut, LayoutDashboard, Users, BookOpen, Settings, UsersRound, Award, BarChart2, CheckCircle } from 'lucide-react';
import InfoCarousel from '../components/InfoCarousel';

export default function AdminLayout() {
  const { logout, settings } = useStore();
  const location = useLocation();

  const navItems = [
    { name: 'Bosh sahifa', path: '/admin', icon: LayoutDashboard },
    { name: 'Guruhlar', path: '/admin/groups', icon: Users },
    { name: 'Talabalar', path: '/admin/students', icon: UsersRound },
    { name: 'Darslar', path: '/admin/courses', icon: BookOpen },
    { name: 'Sertifikatlar', path: '/admin/certificates', icon: Award },
    { name: 'Jurnal', path: '/admin/journal', icon: BarChart2 },
    { name: 'Topshiriqlar', path: '/admin/submissions', icon: CheckCircle },
    { name: 'Sozlamalar', path: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900 h-screen overflow-hidden">
      {/* Header */}
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-10 shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-sm">B</div>
          <span className="text-xl font-bold tracking-tight">BILIMDON <span className="text-blue-600">PRO</span></span>
        </div>
        <div className="flex items-center gap-4">
          <div className="text-right mr-2 hidden md:block">
            <div className="text-sm font-semibold">Admin</div>
            <div className="text-xs text-gray-500">O'qituvchi</div>
          </div>
          <div className="w-10 h-10 bg-gray-200 rounded-full border-2 border-white shadow-sm flex items-center justify-center overflow-hidden">
             {/* placeholder avatar */}
             <svg className="w-6 h-6 text-gray-400" fill="currentColor" viewBox="0 0 24 24"><path d="M24 20.993V24H0v-2.996A14.977 14.977 0 0112.004 15c4.904 0 9.26 2.354 11.996 5.993zM16.002 8.999a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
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
        {/* Sidebar */}
        <aside className="w-60 bg-white border-r border-gray-200 hidden md:flex flex-col shrink-0">
          <nav className="p-4 flex flex-col gap-1 flex-1 overflow-y-auto">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
              const Icon = item.icon;
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center gap-3 p-3 rounded-lg text-sm transition-colors ${
                    isActive ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-50'
                  } ${item.name === 'Sozlamalar' ? 'mt-auto' : ''}`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Bottom Navigation for Mobile */}
        <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex md:hidden overflow-x-auto no-scrollbar z-20 h-16 items-center flex-nowrap min-w-full">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex flex-col items-center justify-center min-w-[80px] h-full transition-colors flex-shrink-0 ${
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

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 flex flex-col gap-5">
          <InfoCarousel />
          <Outlet />
        </main>
      </div>

      {/* Footer */}
      <footer className="h-10 bg-white border-t border-gray-200 px-6 flex items-center justify-between text-xs text-gray-400 shrink-0">
        <div className="flex items-center gap-4">
          <span>{settings.footerText}</span>
          <span className="h-3 w-px bg-gray-200"></span>
          <Link to="/admin/settings" className="text-blue-500 hover:underline">Footer matnini tahrirlash</Link>
        </div>
        <div className="flex gap-4">
          <span className="cursor-pointer hover:underline">Xizmat ko'rsatish shartlari</span>
          <span className="cursor-pointer hover:underline">Yordam</span>
        </div>
      </footer>
    </div>
  );
}
