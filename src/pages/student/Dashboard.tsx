import { useStore } from '../../lib/store';
import { BookOpen, CheckCircle, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function StudentDashboard() {
  const { currentUser, courses, testSubmissions, tests } = useStore();

  const myCourses = courses.filter(c => {
    if (!c.assignedGroups || c.assignedGroups.length === 0) return true;
    return currentUser?.groupId && c.assignedGroups.includes(currentUser.groupId);
  });

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Mening Darslarim</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {myCourses.map((course) => {
          // get tests for this course
          const courseTests = tests.filter(t => t.courseId === course.id);
          // calculate progress simplistic logic for now
          const passedTests = courseTests.filter(t => 
            testSubmissions.some(sub => sub.testId === t.id && sub.studentId === currentUser?.id && sub.passed)
          );
          const progress = courseTests.length > 0 ? Math.round((passedTests.length / courseTests.length) * 100) : 0;
          const isCompleted = progress === 100 && courseTests.length > 0;

          return (
            <div key={course.id} className="bg-white border border-gray-200 rounded-xl p-5 hover:shadow-lg hover:border-gray-300 transition-all flex flex-col relative overflow-hidden group">
              <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center mb-4 shrink-0">
                <BookOpen className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-gray-900 mb-1">{course.title}</h3>
              <p className="text-sm text-gray-500 line-clamp-2 mb-6 flex-1">{course.description}</p>
              
              <div className="mb-6 relative z-10 bg-white">
                <div className="flex justify-between text-xs mb-2 font-bold uppercase tracking-wider">
                  <span className="text-gray-400">Jarayon</span>
                  <span className={`${isCompleted ? 'text-green-600' : 'text-blue-600'}`}>{progress}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                  <div className={`h-full rounded-full transition-all duration-1000 ${isCompleted ? 'bg-green-500' : 'bg-blue-600'}`} style={{ width: `${progress}%` }}></div>
                </div>
              </div>

              {isCompleted ? (
                <div className="flex justify-between items-center bg-gray-50 -mx-5 -mb-5 px-5 py-4 border-t border-gray-100 group-hover:bg-green-50 transition-colors">
                  <span className="text-xs font-bold text-green-700 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4" /> Muvaffaqiyatli o'zlashtirildi
                  </span>
                  <Link
                    to={`/student/course/${course.id}`}
                    className="text-sm font-bold text-green-700 hover:text-green-800"
                  >
                    Qayta ko'rish →
                  </Link>
                </div>
              ) : (
                <div className="flex justify-between items-center bg-gray-50 -mx-5 -mb-5 px-5 py-4 border-t border-gray-100 group-hover:bg-blue-50 transition-colors">
                  <span className="text-xs font-bold text-gray-500 uppercase">
                    Davom ettirish
                  </span>
                  <Link
                    to={`/student/course/${course.id}`}
                    className="text-sm font-bold text-blue-700 hover:text-blue-800"
                  >
                    Boshlash →
                  </Link>
                </div>
              )}
            </div>
          );
        })}
        {myCourses.length === 0 && (
          <div className="col-span-full py-12 text-center text-gray-500 bg-white border border-dashed border-gray-300 rounded-xl">
            Sizning guruhingizga hali darslar biriktirilmagan.
          </div>
        )}
      </div>
    </>
  );
}
