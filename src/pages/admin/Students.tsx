import { useState } from 'react';
import React from 'react';
import { useStore } from '../../lib/store';
import { Trash2, Plus, UsersRound, Eye, EyeOff, Pencil } from 'lucide-react';
import { format } from 'date-fns';
import { User } from '../../lib/types';

export default function Students() {
  const { users, groups, addStudent, deleteStudent, updateStudent } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fullName, setFullName] = useState('');
  const [groupId, setGroupId] = useState('');
  const [showPwd, setShowPwd] = useState<Record<string, boolean>>({});

  const students = users.filter((u) => u.role === 'student');

  const generateLogin = () => {
    // get next number
    const count = students.length + 1;
    return `talaba${count.toString().padStart(5, '0')}`;
  };

  const generatePassword = () => {
    const letters = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    let pwd = '';
    for (let i = 0; i < 3; i++) pwd += letters.charAt(Math.floor(Math.random() * letters.length));
    for (let i = 0; i < 3; i++) pwd += numbers.charAt(Math.floor(Math.random() * numbers.length));
    return pwd;
  };

  const openAddModal = () => {
    setEditingId(null);
    setFullName('');
    setGroupId('');
    setShowModal(true);
  };

  const openEditModal = (student: User) => {
    setEditingId(student.id);
    setFullName(student.fullName);
    setGroupId(student.groupId || '');
    setShowModal(true);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupId) {
      alert("Guruhni tanlang!");
      return;
    }
    
    if (editingId) {
      updateStudent(editingId, { fullName, groupId });
    } else {
      const newStudent: User = {
        id: 'student-' + Date.now(),
        fullName,
        groupId,
        role: 'student',
        username: generateLogin(),
        password: generatePassword(),
        createdAt: new Date().toISOString()
      };
      addStudent(newStudent);
    }
    
    setShowModal(false);
    setEditingId(null);
    setFullName('');
    setGroupId('');
  };

  const togglePwd = (id: string) => {
    setShowPwd(prev => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Talabalar Ro'yxati</h1>
        <button
          onClick={openAddModal}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Yangi talaba
        </button>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-gray-50 flex items-center justify-between font-semibold text-sm">
          <span className="text-gray-700">Saralash: Hamma talabalar</span>
          <div className="relative w-64">
            <input type="text" className="w-full border border-gray-200 rounded-md px-3 py-1.5 text-xs focus:outline-none focus:border-blue-500" placeholder="Ism yoki login orqali qidirish..." />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="text-xs uppercase text-gray-500 font-medium px-4 py-3 border-b border-gray-100">F.I.SH</th>
                <th className="text-xs uppercase text-gray-500 font-medium px-4 py-3 border-b border-gray-100">Guruh</th>
                <th className="text-xs uppercase text-gray-500 font-medium px-4 py-3 border-b border-gray-100">Login</th>
                <th className="text-xs uppercase text-gray-500 font-medium px-4 py-3 border-b border-gray-100">Parol</th>
                <th className="text-xs uppercase text-gray-500 font-medium px-4 py-3 border-b border-gray-100 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => {
                const group = groups.find(g => g.id === student.groupId);
                const isPwdVisible = showPwd[student.id];
                return (
                  <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-sm border-b border-gray-50 font-medium text-gray-900">
                      {student.fullName}
                    </td>
                    <td className="px-4 py-3 text-sm border-b border-gray-50 text-gray-600">
                      {group?.name || '-'}
                    </td>
                    <td className="px-4 py-3 text-sm border-b border-gray-50 text-gray-900">
                      {student.username}
                    </td>
                    <td className="px-4 py-3 text-sm border-b border-gray-50">
                      <div className="flex items-center space-x-2">
                        <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono text-gray-700">
                          {isPwdVisible ? student.password : '••••••'}
                        </code>
                        <button onClick={() => togglePwd(student.id)} className="text-gray-400 hover:text-gray-600">
                          {isPwdVisible ? <EyeOff className="w-3.5 h-3.5"/> : <Eye className="w-3.5 h-3.5"/>}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm border-b border-gray-50 text-right">
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => openEditModal(student)}
                          className="p-1 px-2 bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteStudent(student.id)}
                          className="p-1 px-2 bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition-colors"
                          title="O'chirish"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {students.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-sm text-gray-500">
                    Talabalar hali qo'shilmagan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-5 border border-blue-200 bg-blue-50 py-3 px-4 rounded-xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center font-bold text-xs">i</div>
          <p className="text-sm text-blue-800">Yangi talaba yaratilganda tizim avtomatik <strong>talabaXXXXX</strong> ko'rinishida login va 6 xonali parol beradi.</p>
        </div>
        <button className="text-xs font-bold text-blue-700 uppercase tracking-widest hidden sm:block">Tushunarli</button>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-[400px]">
            <h3 className="text-lg font-bold mb-4">{editingId ? 'Talaba ma\'lumotlarini tahrirlash' : 'Yangi talaba qo\'shish'}</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">F.I.SH</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full border border-gray-300 p-2 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                  placeholder="Masalan: Aliyev Vali"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Guruhni tanlang</label>
                <select
                  required
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                  className="w-full border border-gray-300 p-2 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                >
                  <option value="">-- Guruhni tanlang --</option>
                  {groups.map(g => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>
              
              {!editingId && (
                <div className="bg-gray-50 p-4 rounded-lg border border-dashed border-gray-300 mt-4">
                  <p className="text-xs text-gray-500 mb-1">Tizim tomonidan avtomatik beriladi:</p>
                  <div className="flex justify-between">
                    <span className="text-sm font-mono text-gray-700">Login: avtomatik</span>
                    <span className="text-sm font-mono text-gray-700">Parol: avtomatik</span>
                  </div>
                </div>
              )}

              <div className="flex gap-2 mt-6">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-bold text-sm hover:bg-blue-700 transition"
                >
                  Saqlash
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-gray-100 text-gray-600 py-2 rounded-lg font-bold text-sm hover:bg-gray-200 transition"
                >
                  Bekor qilish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
