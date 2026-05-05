import { useStore } from '../../lib/store';
import { User as UserIcon, LogOut } from 'lucide-react';
import { format } from 'date-fns';

export default function Profile() {
  const { currentUser, groups } = useStore();

  if (!currentUser) return null;

  const group = groups.find(g => g.id === currentUser.groupId);

  return (
    <div className="max-w-2xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Mening profilim</h1>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-8 flex items-center gap-6 border-b border-gray-100 bg-gray-50/50">
          <div className="w-24 h-24 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-400 shadow-sm shrink-0">
            <UserIcon className="w-10 h-10" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">{currentUser.fullName}</h2>
            <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 tracking-wider">
              {group ? group.name : 'Guruh biriktirilmagan'}
            </div>
          </div>
        </div>
        
        <div className="p-8">
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-6">Shaxsiy ma'lumotlar</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-6">
            <div>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1.5">Tizimga kirish logini</p>
              <div className="inline-flex items-center px-3 py-1.5 bg-gray-100 rounded-lg text-sm font-mono text-gray-800 font-medium tracking-wide">
                {currentUser.username}
              </div>
            </div>
            
            <div>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1.5">Guruh / Bo'lim</p>
              <p className="text-base font-medium text-gray-900">{group ? group.name : 'Noma\'lum'}</p>
            </div>
            
            <div>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1.5">Tizimdagi rol</p>
              <p className="text-base font-medium text-gray-900 capitalize">{currentUser.role === 'student' ? 'Talaba' : currentUser.role}</p>
            </div>
            
            {currentUser.createdAt && (
              <div>
                <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1.5">Ro'yxatdan o'tgan sana</p>
                <p className="text-base font-medium text-gray-900">
                  {format(new Date(currentUser.createdAt), 'dd.MM.yyyy')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <div className="mt-6 border border-amber-200 bg-amber-50 p-4 rounded-xl flex items-start gap-3">
        <div className="w-6 h-6 bg-amber-500 text-white rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">!</div>
        <p className="text-sm text-amber-900">Profilingiz ma'lumotlarini o'zgartirish uchun o'qituvchiga murojaat qiling. Parolni kimgadir berish yoki o'zgalar bilan ulashish qat'iyan man etiladi.</p>
      </div>
    </div>
  );
}
