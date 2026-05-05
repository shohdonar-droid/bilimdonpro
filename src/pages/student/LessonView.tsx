import { useParams, Link } from 'react-router-dom';
import { useStore } from '../../lib/store';
import { ArrowLeft, PlayCircle } from 'lucide-react';

export default function LessonView() {
  const { courseId, lessonId } = useParams();
  const { lessons, courses } = useStore();
  
  const course = courses.find(c => c.id === courseId);
  const lesson = lessons.find(l => l.id === lessonId);

  if (!lesson || !course) return <div>Ma'lumot topilmadi</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link to={`/student/course/${courseId}`} className="w-10 h-10 flex items-center justify-center bg-white border border-gray-200 text-gray-500 rounded-lg hover:bg-gray-50 transition-colors shrink-0">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block mb-1">{course.title}</span>
          <h2 className="text-2xl font-bold text-gray-900 leading-tight">{lesson.title}</h2>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12 min-h-[400px] mb-8">
        <div className="prose max-w-none prose-blue prose-headings:font-bold prose-a:text-blue-600">
          <p className="whitespace-pre-wrap text-gray-700 leading-relaxed text-lg">{lesson.content}</p>
        </div>
      </div>
      
      <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
        <Link to={`/student/course/${courseId}`} className="px-6 py-3 bg-gray-50 text-gray-700 font-bold text-sm rounded-xl hover:bg-gray-100 transition-colors">
          Darslarga qaytish
        </Link>
        <button className="flex items-center gap-2 px-8 py-3 bg-blue-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition">
          <PlayCircle className="w-5 h-5" />
          <span>Tugatib belgilash</span>
        </button>
      </div>
    </div>
  );
}
