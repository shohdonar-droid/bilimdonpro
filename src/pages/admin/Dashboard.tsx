import { useStore } from '../../lib/store';

export default function AdminDashboard() {
  const { users, groups, testSubmissions, courses } = useStore();
  
  const students = users.filter(u => u.role === 'student');
  const certifiedStudentsCount = new Set(
    testSubmissions.filter(s => s.passed).map(s => s.studentId)
  ).size;

  const totalTests = testSubmissions.length;
  const passedTests = testSubmissions.filter(s => s.passed).length;
  const passRate = totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0;

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Umumiy ko'rsatkichlar</h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="text-sm text-gray-500 uppercase font-bold tracking-wider">Jami Talabalar</div>
          <div className="text-3xl font-bold mt-2 text-gray-900">{students.length}</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="text-sm text-gray-500 uppercase font-bold tracking-wider">Faol Guruhlar</div>
          <div className="text-3xl font-bold mt-2 text-gray-900">{groups.length}</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="text-sm text-gray-500 uppercase font-bold tracking-wider">Natijalar (&gt;85%)</div>
          <div className="text-3xl font-bold mt-2 text-green-600">{passRate}%</div>
        </div>
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <div className="text-sm text-gray-500 uppercase font-bold tracking-wider">Sertifikatlar</div>
          <div className="text-3xl font-bold mt-2 text-blue-600">{certifiedStudentsCount}</div>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm">
         <h3 className="font-bold text-lg mb-2">Tizimga xush kelibsiz!</h3>
         <p className="text-gray-600">Chap tomondagi menyu orqali guruhlar yaratishingiz, talabalarni qo'shishingiz va darslarni boshqarishingiz mumkin.</p>
      </div>
    </>
  );
}
