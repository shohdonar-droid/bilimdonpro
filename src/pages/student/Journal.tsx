import { useStore } from '../../lib/store';

export default function StudentJournal() {
  const { testSubmissions, taskSubmissions, courses, tests, tasks, currentUser } = useStore();

  const myTests = testSubmissions.filter(s => s.studentId === currentUser?.id);
  const myTasks = taskSubmissions.filter(s => s.studentId === currentUser?.id);

  // Combine and sort by date
  const allActivities = [
    ...myTests.map(t => ({ ...t, type: 'test' })),
    ...myTasks.map(t => ({ ...t, type: 'task' }))
  ].sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

  return (
    <div className="max-w-4xl space-y-8">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Mening Jurnalim</h1>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Mavzu</th>
              <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Turi / Nomi</th>
              <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Natija</th>
              <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Holat</th>
              <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Sana</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {allActivities.map((item: any) => {
              let courseTitle = '';
              let entryTitle = '';
              let scoreDisplay = '';
              let statusLabel = '';
              let statusClass = '';

              if (item.type === 'test') {
                const test = tests.find(t => t.id === item.testId);
                const course = courses.find(c => c.id === test?.courseId);
                courseTitle = course?.title || '-';
                entryTitle = `Test: ${test?.title || '-'}`;
                scoreDisplay = `${item.score}%`;
                statusLabel = item.passed ? "O'tdi" : "Yiqildi";
                statusClass = item.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700';
              } else {
                const task = tasks.find(t => t.id === item.taskId);
                const course = courses.find(c => c.id === task?.courseId);
                courseTitle = course?.title || '-';
                entryTitle = `Vazifa: ${task?.title || '-'}`;
                scoreDisplay = item.status === 'graded' ? `${item.score} ball` : 'Baholanmagan';
                statusLabel = item.status === 'graded' ? "Baholandi" : "Kutilmoqda";
                statusClass = item.status === 'graded' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700';
              }

              return (
                <tr key={`${item.type}-${item.id}`} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-gray-900">{courseTitle}</td>
                  <td className="px-6 py-4 text-gray-600">{entryTitle}</td>
                  <td className="px-6 py-4 font-bold text-gray-900">{scoreDisplay}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold ${statusClass}`}>
                      {statusLabel}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 font-medium">
                    {new Date(item.submittedAt).toLocaleDateString()}
                  </td>
                </tr>
              );
            })}
            {allActivities.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-gray-500 bg-gray-50/50">
                  Hozircha natijalar yo'q. Darslarni yakunlab testlarni ishlashingiz mumkin.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
