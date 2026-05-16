import { useState } from 'react';
import React from 'react';
import { useStore } from '../../lib/store';
import { Trash2, Plus, Users, Pencil, X } from 'lucide-react';
import { format } from 'date-fns';
import { Group } from '../../lib/types';

export default function Groups() {
  const { groups, addGroup, deleteGroup, updateGroup } = useStore();
  const [newGroupName, setNewGroupName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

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

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId && editName.trim()) {
      updateGroup(editingId, { name: editName.trim() });
      setEditingId(null);
      setEditName('');
    }
  };

  const startEdit = (group: Group) => {
    setEditingId(group.id);
    setEditName(group.name);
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
                    {editingId === group.id ? (
                      <form onSubmit={handleUpdate} className="flex gap-2">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="flex-1 px-2 py-1 text-sm border border-blue-400 rounded outline-none"
                          autoFocus
                        />
                        <button type="submit" className="text-green-600 hover:text-green-700">Saqlash</button>
                        <button type="button" onClick={() => setEditingId(null)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4"/></button>
                      </form>
                    ) : (
                      group.name
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm border-b border-gray-50 text-gray-600">
                    {format(new Date(group.createdAt), 'dd.MM.yyyy HH:mm')}
                  </td>
                  <td className="px-4 py-3 text-sm border-b border-gray-50 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => startEdit(group)}
                        className="p-1 px-2 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors"
                        title="Tahrirlash"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => deleteGroup(group.id)}
                        className="p-1 px-2 bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition-colors"
                        title="O'chirish"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
