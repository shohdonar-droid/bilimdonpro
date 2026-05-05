import { useState } from 'react';
import { useStore } from '../../lib/store';
import { Trash2, Plus, Users } from 'lucide-react';
import { format } from 'date-fns';

export default function Groups() {
  const { groups, addGroup, deleteGroup } = useStore();
  const [newGroupName, setNewGroupName] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newGroupName.trim()) {
      addGroup({
        id: 'group-' + Date.now(),
        name: newGroupName.trim(),
        createdAt: new Date().toISOString()
      });
      setNewGroupName('');
    }
  };

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Guruhlar</h1>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-4 mb-6">
        <form onSubmit={handleAdd} className="flex gap-3">
          <input
            type="text"
            required
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
            placeholder="Yangi guruh nomi..."
            className="flex-1 px-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            className="flex items-center space-x-2 px-6 py-2 shrink-0 bg-blue-600 text-sm font-bold text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Qo'shish</span>
          </button>
        </form>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between font-semibold text-sm">
          <span className="text-gray-700">Saralash: Barcha guruhlar</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="text-xs uppercase text-gray-500 font-medium px-4 py-3 border-b border-gray-100">Nomi</th>
                <th className="text-xs uppercase text-gray-500 font-medium px-4 py-3 border-b border-gray-100">Yaratilgan sana</th>
                <th className="text-xs uppercase text-gray-500 font-medium px-4 py-3 border-b border-gray-100 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => (
                <tr key={group.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-sm border-b border-gray-50 font-medium text-gray-900">
                    {group.name}
                  </td>
                  <td className="px-4 py-3 text-sm border-b border-gray-50 text-gray-600">
                    {format(new Date(group.createdAt), 'dd.MM.yyyy HH:mm')}
                  </td>
                  <td className="px-4 py-3 text-sm border-b border-gray-50 text-right">
                    <button
                      onClick={() => deleteGroup(group.id)}
                      className="text-red-500 hover:text-red-700 font-medium cursor-pointer"
                      title="O'chirish"
                    >
                      O'chirish
                    </button>
                  </td>
                </tr>
              ))}
              {groups.length === 0 && (
                <tr>
                  <td colSpan={3} className="px-4 py-8 text-center text-sm text-gray-500">
                    Guruhlar hali qo'shilmagan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
