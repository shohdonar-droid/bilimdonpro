import { useStore } from '../../lib/store';

export default function StudentJournal() {
  const { testSubmissions, courses, tests, currentUser } = useStore();

  const mySubmissions = testSubmissions.filter(s => s.studentId === currentUser?.id);

  return (
    <div className="max-w-4xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Mening Jurnalim</h1>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Mavzu</th>
              <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Test</th>
              <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Natija</th>
              <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Holat</th>
              <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Sana</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {mySubmissions.map(sub => {
              const test = tests.find(t => t.id === sub.testId);
              const course = courses.find(c => c.id === test?.courseId);
              
              if (!test || !course) return null;

              return (
                <tr key={sub.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4 font-bold text-gray-900">{course.title}</td>
                  <td className="px-6 py-4 text-gray-600">{test.title}</td>
                  <td className="px-6 py-4">
                    <span className="font-bold">{sub.score}%</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold ${sub.passed ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                      {sub.passed ? "O'tdi" : "Yiqildi"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 font-medium">
                    {new Date(sub.submittedAt).toLocaleDateString()}
                  </td>
                </tr>
              );
            })}
            {mySubmissions.length === 0 && (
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
