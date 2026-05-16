import { useParams, Link } from 'react-router-dom';
import React from 'react';
import { useStore } from '../../lib/store';
import { ArrowLeft, CheckCircle } from 'lucide-react';
import { useState } from 'react';

export default function TaskView() {
  const { courseId, taskId } = useParams();
  const { tasks, courses, currentUser, submitTask, taskSubmissions } = useStore();
  const [content, setContent] = useState('');

  const course = courses.find(c => c.id === courseId);
  const task = tasks.find(t => t.id === taskId);

  if (!task || !course) return <div>Ma'lumot topilmadi</div>;

  const existingSub = taskSubmissions.find(s => s.taskId === taskId && s.studentId === currentUser?.id);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    submitTask({
      id: 'sub-' + Date.now(),
      studentId: currentUser!.id,
      taskId: task.id,
      content,
      status: 'pending',
      submittedAt: new Date().toISOString()
    });
    alert('Vazifa yuborildi!');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-4 mb-8">
        <Link to={`/student/course/${courseId}`} className="w-10 h-10 flex items-center justify-center bg-white border border-gray-200 text-gray-500 rounded-lg hover:bg-gray-50 transition-colors shrink-0">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block mb-1">{course.title}</span>
          <h2 className="text-2xl font-bold text-gray-900 leading-tight">{task.title}</h2>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">Vazifa sharti</h3>
        <div className="prose max-w-none text-gray-700 leading-relaxed mb-6">
          <p>{task.description}</p>
        </div>
        <div className="inline-flex items-center px-3 py-1 bg-gray-50 text-gray-500 font-bold text-sm tracking-wider rounded-lg border border-gray-100">
          Maksimal ball: {task.maxScore}
        </div>
      </div>

      {existingSub ? (
        <div className="bg-emerald-50 rounded-2xl border border-emerald-100 p-10 text-center flex flex-col items-center justify-center">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="w-10 h-10" />
          </div>
          <h3 className="text-2xl font-bold text-emerald-900 mb-2">Vazifa yuborilgan</h3>
          <p className="text-emerald-700/80 mb-6 font-medium">Topshirilgan vaqt: {new Date(existingSub.submittedAt).toLocaleString()}</p>
          <div className="inline-flex items-center px-4 py-2 bg-white rounded-xl shadow-sm mb-6 border border-emerald-100">
            <span className="text-sm text-emerald-800">Holati:</span> 
            <span className="text-sm font-bold ml-2 text-emerald-600">{existingSub.status === 'graded' ? 'Baholangan' : 'Kutilmoqda'}</span>
          </div>
          {existingSub.status === 'graded' && (
            <div className="mt-2 text-3xl font-bold text-emerald-600 tracking-tight">
              Sizning ballingiz: {existingSub.score}/{task.maxScore}
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-6">
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest">Javobingizni kiriting</h3>
          <textarea
            required
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full px-5 py-4 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 bg-gray-50/50 focus:bg-white text-gray-900 transition-all resize-none shadow-sm"
            placeholder="Shu yerga yozing..."
          />
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-8 py-3 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition active:scale-95"
            >
              Yuborish
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
