import { useStore } from '../../lib/store';

export default function AdminJournal() {
  const { users, testSubmissions, courses, tests, groups } = useStore();

  const students = users.filter(u => u.role === 'student');

  return (
    <div className="max-w-6xl space-y-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Jurnal</h1>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs sticky left-0 bg-gray-50 z-10 border-r border-gray-100">Talaba</th>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs border-r border-gray-100">Guruh</th>
                {tests.map(test => (
                  <th key={test.id} className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">
                    <div className="flex flex-col">
                      <span className="truncate max-w-[120px]" title={test.title}>{test.title}</span>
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
                    {tests.map(test => {
                      const sub = testSubmissions.find(s => s.studentId === student.id && s.testId === test.id);
                      return (
                        <td key={test.id} className="px-6 py-4">
                          {sub ? (
                            <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-bold ${sub.passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                              {sub.score}%
                            </span>
                          ) : (
                            <span className="text-gray-300">-</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
              {students.length === 0 && (
                <tr>
                  <td colSpan={tests.length + 2} className="px-6 py-12 text-center text-gray-500 bg-gray-50/50">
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
