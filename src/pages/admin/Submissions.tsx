import { useStore } from '../../lib/store';
import { CheckCircle, Clock, AlertCircle, Search } from 'lucide-react';
import { useState } from 'react';

export default function AdminSubmissions() {
  const { taskSubmissions, users, tasks, courses, gradeTask } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [editingGrade, setEditingGrade] = useState<{ id: string, score: number } | null>(null);

  const students = users.filter(u => u.role === 'student');

  const getStudentName = (id: string) => users.find(u => u.id === id)?.fullName || 'Noma\'lum';
  const getTaskTitle = (id: string) => tasks.find(t => t.id === id)?.title || 'Noma\'lum';
  const getCourseTitle = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    return courses.find(c => c.id === task?.courseId)?.title || 'Noma\'lum';
  };

  const filteredSubmissions = taskSubmissions.filter(sub => {
    const studentName = getStudentName(sub.studentId).toLowerCase();
    const taskTitle = getTaskTitle(sub.taskId).toLowerCase();
    return studentName.includes(searchTerm.toLowerCase()) || taskTitle.includes(searchTerm.toLowerCase());
  }).sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

  const handleGrade = (id: string, score: number) => {
    if (score >= 0 && score <= 100) {
      gradeTask(id, score);
      setEditingGrade(null);
    }
  };

  return (
    <div className="max-w-6xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Vazifalar Tekshiruvi</h1>
        <div className="relative w-full sm:w-80">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input 
            type="text" 
            placeholder="Talaba yoki vazifa bo'yicha qidiruv..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
          />
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Talaba</th>
              <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Mavzu / Vazifa</th>
              <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Fayl / Havola</th>
              <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Holat</th>
              <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs text-right">Ball / Amallar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredSubmissions.map(sub => (
              <tr key={sub.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-bold text-gray-900">{getStudentName(sub.studentId)}</div>
                  <div className="text-xs text-gray-500">{new Date(sub.submittedAt).toLocaleDateString()}</div>
                </td>
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-700">{getCourseTitle(sub.taskId)}</div>
                  <div className="text-xs text-gray-400">{getTaskTitle(sub.taskId)}</div>
                </td>
                <td className="px-6 py-4">
                  <a href={sub.content} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline inline-flex items-center gap-1">
                    Ko'rish
                  </a>
                </td>
                <td className="px-6 py-4">
                  {sub.status === 'pending' ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-700">
                      <Clock className="w-3 h-3" /> Tekshirilmagan
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                      <CheckCircle className="w-3 h-3" /> Baholangan
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  {editingGrade?.id === sub.id ? (
                    <div className="flex justify-end gap-2">
                      <input 
                        type="number" 
                        max="100" 
                        min="0"
                        className="w-16 px-2 py-1 border border-blue-400 rounded outline-none text-right"
                        value={editingGrade.score}
                        onChange={e => setEditingGrade({ ...editingGrade, score: Number(e.target.value) })}
                        autoFocus
                      />
                      <button 
                        onClick={() => handleGrade(sub.id, editingGrade.score)}
                        className="text-xs font-bold text-blue-600 hover:text-blue-700"
                      >
                        OK
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={() => setEditingGrade({ id: sub.id, score: sub.score || 0 })}
                      className={`text-sm font-bold ${sub.status === 'graded' ? 'text-gray-900' : 'text-blue-600 hover:underline'}`}
                    >
                      {sub.status === 'graded' ? `${sub.score} ball` : 'Baholash'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {filteredSubmissions.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-gray-500 bg-gray-50/50">
                  Hech qanday topshiriqlar topilmadi.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
