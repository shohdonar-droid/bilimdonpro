import { useParams, Link } from 'react-router-dom';
import { useStore } from '../../lib/store';
import { ArrowLeft, PlayCircle, FileText, CheckCircle, Award } from 'lucide-react';

export default function CourseView() {
  const { id } = useParams();
  const { courses, lessons, tasks, tests, testSubmissions, taskSubmissions, currentUser } = useStore();

  const course = courses.find(c => c.id === id);

  if (!course) return <div>Mavzu topilmadi</div>;

  const courseLessons = lessons.filter(l => l.courseId === id);
  const courseTasks = tasks.filter(t => t.courseId === id);
  const courseTests = tests.filter(t => t.courseId === id);

  // Certification logic
  const isCertified = courseTests.length > 0 && courseTests.every(t => {
    const sub = testSubmissions.find(s => s.testId === t.id && s.studentId === currentUser?.id);
    return sub && sub.passed;
  });

  return (
    <div className="max-w-5xl">
      <div className="flex items-center gap-4 mb-8">
        <Link to="/student" className="w-10 h-10 flex items-center justify-center bg-white border border-gray-200 text-gray-500 rounded-lg hover:bg-gray-50 transition-colors shrink-0">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{course.title}</h2>
          <p className="text-gray-500 text-sm mt-1">{course.description}</p>
        </div>
      </div>

      {isCertified && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 flex flex-col sm:flex-row items-center gap-6 text-left mb-8 shadow-sm">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0">
            <Award className="w-8 h-8" />
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h3 className="text-lg font-bold text-emerald-900 mb-1">Tabriklaymiz! Sertifikat qo'lga kiritildi.</h3>
            <p className="text-emerald-700 text-sm mb-4 sm:mb-0">Siz bu mavzuni to'liq o'zlashtirdingiz va 85% dan yuqori natija ko'rsatdingiz.</p>
          </div>
          <button onClick={() => window.print()} className="px-6 py-3 bg-emerald-600 text-white text-sm font-bold rounded-xl shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 transition w-full sm:w-auto shrink-0">
            Yuklab olish
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-8">
          <section>
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Ma'ruzalar</h3>
            <div className="flex flex-col gap-3">
              {courseLessons.map((lesson) => (
                <Link
                  key={lesson.id}
                  to={`/student/course/${course.id}/lesson/${lesson.id}`}
                  className="flex items-center justify-between p-5 bg-white border border-gray-100 rounded-xl hover:border-gray-300 hover:shadow-md transition group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400 group-hover:text-blue-600 transition-colors shrink-0">
                       <PlayCircle className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-gray-900">{lesson.title}</span>
                  </div>
                  <ChevronRightIcon className="w-5 h-5 text-gray-300 group-hover:text-gray-500 transition-colors" />
                </Link>
              ))}
              {courseLessons.length === 0 && <div className="p-6 border border-dashed border-gray-200 rounded-xl text-center text-gray-500 text-sm bg-gray-50/50">Ma'ruzalar qo'shilmagan</div>}
            </div>
          </section>

          <section>
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Vazifalar</h3>
            <div className="flex flex-col gap-3">
              {courseTasks.map((task) => {
                const sub = taskSubmissions.find(s => s.taskId === task.id && s.studentId === currentUser?.id);
                return (
                  <Link
                    key={task.id}
                    to={`/student/course/${course.id}/task/${task.id}`}
                    className="flex items-center justify-between p-5 bg-white border border-gray-100 rounded-xl hover:border-gray-300 hover:shadow-md transition group"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors shrink-0 ${sub ? 'bg-emerald-50 text-emerald-600' : 'bg-gray-50 text-gray-400 group-hover:text-amber-500'}`}>
                         {sub ? <CheckCircle className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                      </div>
                      <div>
                         <span className="font-bold text-gray-900 block">{task.title}</span>
                         <div className="flex gap-2">
                           <span className="text-xs text-gray-500 font-medium tracking-wide">Maksimal: {task.maxScore} ball</span>
                           {sub && (
                             <span className={`text-xs font-bold ${sub.status === 'graded' ? 'text-blue-600' : 'text-amber-600'}`}>
                               • {sub.status === 'graded' ? `${sub.score} ball` : 'Tekshirilmoqda'}
                             </span>
                           )}
                         </div>
                      </div>
                    </div>
                    <ChevronRightIcon className="w-5 h-5 text-gray-300 group-hover:text-gray-500 transition-colors" />
                  </Link>
                );
              })}
              {courseTasks.length === 0 && <div className="p-6 border border-dashed border-gray-200 rounded-xl text-center text-gray-500 text-sm bg-gray-50/50">Vazifalar qo'shilmagan</div>}
            </div>
          </section>
        </div>

        <div>
          <section className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm sticky top-6">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-4">
               <CheckCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">
              Testlar (Baholash)
            </h3>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed">Mavzuni tugatgandan so'ng testlarni ishlang. 85% dan yuqori natija oling va sertifikatga ega bo'ling.</p>
            <div className="flex flex-col gap-3">
              {courseTests.map((test) => {
                const sub = testSubmissions.find(s => s.testId === test.id && s.studentId === currentUser?.id);
                return (
                  <Link
                    key={test.id}
                    to={`/student/course/${course.id}/test/${test.id}`}
                    className="flex flex-col p-4 bg-gray-50 border border-gray-100 rounded-xl hover:border-blue-200 hover:bg-blue-50 transition group"
                  >
                    <span className="font-bold text-gray-900 mb-2">{test.title}</span>
                    {sub ? (
                      <span className={`inline-flex self-start px-2 py-1 rounded text-xs font-bold tracking-wider ${sub.passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {sub.score}% {sub.passed ? '(O\'tdi)' : '(Yiqildi)'}
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-blue-600 uppercase tracking-wider group-hover:text-blue-700">
                        Boshlash →
                      </span>
                    )}
                  </Link>
                );
              })}
              {courseTests.length === 0 && <div className="p-4 border border-dashed border-gray-200 rounded-xl text-center text-gray-500 text-sm bg-gray-50/50">Testlar o'rnatilmagan</div>}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function ChevronRightIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m9 18 6-6-6-6"/>
    </svg>
  )
}
