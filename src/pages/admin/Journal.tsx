import { useStore } from '../../lib/store';
import { useState } from 'react';

export default function AdminJournal() {
  const { users, testSubmissions, taskSubmissions, courses, tests, tasks, groups } = useStore();
  const [activeView, setActiveView] = useState<'tests' | 'tasks'>('tests');

  const students = users.filter(u => u.role === 'student');

  const currentItems = activeView === 'tests' ? tests : tasks;

  return (
    <div className="max-w-6xl space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Natijalar Jurnali</h1>
        <div className="flex bg-gray-100 p-1 rounded-xl">
          <button 
            onClick={() => setActiveView('tests')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeView === 'tests' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Testlar
          </button>
          <button 
            onClick={() => setActiveView('tasks')}
            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${activeView === 'tasks' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
          >
            Vazifalar
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs sticky left-0 bg-gray-50 z-10 border-r border-gray-100">Talaba</th>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs border-r border-gray-100">Guruh</th>
                {currentItems.map(item => (
                  <th key={item.id} className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">
                    <div className="flex flex-col">
                      <span className="truncate max-w-[120px]" title={item.title}>{item.title}</span>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {students.map((student) => {
                const group = groups.find(g => g.id === student.groupId);
                return (
                  <tr key={student.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 sticky left-0 bg-white group-hover:bg-gray-50 z-10 border-r border-gray-100">
                      <div className="font-bold text-gray-900">{student.fullName}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-600 border-r border-gray-100">
                      {group?.name || '-'}
                    </td>
                    {currentItems.map(item => {
                      if (activeView === 'tests') {
                        const sub = testSubmissions.find(s => s.studentId === student.id && s.testId === item.id);
                        return (
                          <td key={item.id} className="px-6 py-4">
                            {sub ? (
                              <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-bold ${sub.passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {sub.score}%
                              </span>
                            ) : (
                              <span className="text-gray-300">-</span>
                            )}
                          </td>
                        );
                      } else {
                        const sub = taskSubmissions.find(s => s.studentId === student.id && s.taskId === item.id);
                        return (
                          <td key={item.id} className="px-6 py-4">
                            {sub ? (
                              <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-bold ${sub.status === 'graded' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>
                                {sub.status === 'graded' ? `${sub.score} b` : 'Kutil.'}
                              </span>
                            ) : (
                              <span className="text-gray-300">-</span>
                            )}
                          </td>
                        );
                      }
                    })}
                  </tr>
                );
              })}
              {students.length === 0 && (
                <tr>
                  <td colSpan={currentItems.length + 2} className="px-6 py-12 text-center text-gray-500 bg-gray-50/50">
                    O'quvchilar yo'q
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
