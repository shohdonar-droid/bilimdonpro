import { useState } from 'react';
import React from 'react';
import { useStore } from '../../lib/store';
import { Trash2, Plus, BookOpen, Pencil } from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';

export default function Courses() {
  const { courses, addCourse, deleteCourse, updateCourse, groups } = useStore();
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);

  const openAddModal = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setSelectedGroups([]);
    setShowModal(true);
  };

  const openEditModal = (course: any) => {
    setEditingId(course.id);
    setTitle(course.title);
    setDescription(course.description || '');
    setSelectedGroups(course.assignedGroups || []);
    setShowModal(true);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim()) {
      if (editingId) {
        updateCourse(editingId, {
          title: title.trim(),
          description: description.trim(),
          assignedGroups: selectedGroups
        });
      } else {
        addCourse({
          id: 'course-' + Date.now(),
          title: title.trim(),
          description: description.trim(),
          assignedGroups: selectedGroups,
          createdAt: new Date().toISOString()
        });
      }
      setShowModal(false);
      setEditingId(null);
      setTitle('');
      setDescription('');
      setSelectedGroups([]);
    }
  };

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Darslar (Mavzular) ro'yxati</h1>
        <button
          onClick={openAddModal}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 hover:bg-blue-700 transition"
        >
          <Plus className="w-4 h-4" />
          Mavzu yaratish
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <div key={course.id} className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-lg hover:border-gray-300 transition-all flex flex-col">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center mb-4 shrink-0">
               <BookOpen className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg text-gray-900 mb-1">{course.title}</h3>
            <p className="text-sm text-gray-500 line-clamp-2 mb-4 flex-1">
              {course.description || 'Tavsif mavjud emas.'}
            </p>
            <div className="flex items-center gap-4 text-xs text-gray-400 font-medium mb-6">
               <div className="flex items-center gap-1">
                 <span>Yaratildi:</span>
                 <span>{format(new Date(course.createdAt), 'dd.MM')}</span>
               </div>
            </div>
            
            <div className="flex gap-2 mt-auto">
              <Link
                to={`/admin/courses/${course.id}`}
                className="flex-1 text-center bg-gray-50 hover:bg-gray-100 text-gray-700 py-2 rounded-lg text-sm font-bold transition-colors"
              >
                Kirish
              </Link>
              <button
                onClick={() => openEditModal(course)}
                className="px-3 bg-blue-50 hover:bg-blue-100 text-blue-500 rounded-lg transition-colors"
                title="Tahrirlash"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => deleteCourse(course.id)}
                className="px-3 bg-red-50 hover:bg-red-100 text-red-500 rounded-lg transition-colors"
                title="O'chirish"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {courses.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-500 bg-white border border-dashed border-gray-300 rounded-xl">
            Hali mavzular yaratilmagan.
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-[400px]">
            <h3 className="text-lg font-bold mb-4">{editingId ? 'Mavzuni Tahrirlash' : 'Mavzu Yaratish'}</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Mavzu nomi</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border border-gray-300 p-2 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                  placeholder="Mavzu nomini kiriting"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tavsifi</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full border border-gray-300 p-2 rounded-lg text-sm focus:outline-none focus:border-blue-500"
                  placeholder="Qisqacha tavsif (ixtiyoriy)"
                />
              </div>
              <div className="pt-2">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Qaysi guruhlarga biriktiriladi?</label>
                {groups.length === 0 ? (
                  <p className="text-xs text-gray-400">Guruhlar mavjud emas</p>
                ) : (
                  <div className="space-y-2 max-h-32 overflow-y-auto pr-2">
                    {groups.map(g => (
                      <label key={g.id} className="flex items-center gap-2 text-sm cursor-pointer border p-2 rounded-lg hover:bg-gray-50">
                        <input 
                          type="checkbox" 
                          checked={selectedGroups.includes(g.id)}
                          onChange={(e) => {
                            if (e.target.checked) setSelectedGroups([...selectedGroups, g.id]);
                            else setSelectedGroups(selectedGroups.filter(id => id !== g.id));
                          }}
                          className="text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                        />
                        <span className="font-medium">{g.name}</span>
                      </label>
                    ))}
                  </div>
                )}
                <p className="text-[10px] text-gray-400 mt-1">Eslatma: Agar birorta guruh belgilanmasa, mavzu barcha uchun ochiq bo'ladi.</p>
              </div>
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
