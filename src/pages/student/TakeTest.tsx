import { useParams, Link, useNavigate } from 'react-router-dom';
import React from 'react';
import { useStore } from '../../lib/store';
import { ArrowLeft, CheckCircle, RefreshCcw } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function TakeTest() {
  const { id, testId } = useParams();
  const { tests, submitTest, currentUser, testSubmissions, deleteTestSubmission } = useStore();
  const navigate = useNavigate();
  const test = tests.find(t => t.id === testId);
  
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [shuffledQuestions, setShuffledQuestions] = useState<any[]>([]);
  
  const existingSub = testSubmissions.find(s => s.testId === testId && s.studentId === currentUser?.id);

  useEffect(() => {
    if (test && !existingSub && shuffledQuestions.length === 0) {
      // Pick random 15 questions
      const random15 = [...test.questions].sort(() => Math.random() - 0.5).slice(0, 15);
      
      // Shuffle options for each
      const questionsWithOptionsShuffled = random15.map(q => {
        const originalCorrectText = q.options[q.correctAnswerIndex];
        const shuffledOptions = [...q.options].sort(() => Math.random() - 0.5);
        const newCorrectIndex = shuffledOptions.indexOf(originalCorrectText);

        return {
          ...q,
          options: shuffledOptions,
          correctAnswerIndex: newCorrectIndex
        };
      });

      setShuffledQuestions(questionsWithOptionsShuffled);
      setAnswers({});
    }
  }, [test, existingSub, shuffledQuestions.length]);

  if (!test) return <div>Test topilmadi</div>;

  if (existingSub) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center">
        <div className={`w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center ${existingSub.passed ? 'bg-green-100 text-green-500' : 'bg-red-100 text-red-500'}`}>
           <CheckCircle className="w-12 h-12" />
        </div>
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Test yakunlangan</h2>
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          {existingSub.passed 
            ? "Siz ushbu testni muvaffaqiyatli topshirib bo'lgansiz. Natijani qaytadan urinib ko'rish imkoni yo'q." 
            : "Siz yetarli ball to'play olmadingiz. Testni qaytadan ishlashingiz mumkin."}
        </p>
        <div className="inline-flex flex-col items-center p-6 bg-white border border-gray-100 rounded-2xl shadow-sm mb-8 w-full max-w-xs">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">Yakuniy natija</span>
          <span className={`text-4xl font-bold ${existingSub.passed ? 'text-green-600' : 'text-red-500'}`}>{existingSub.score}%</span>
        </div>
        <div className="flex justify-center gap-4">
          <Link to={`/student/course/${id}`} className="px-8 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-xl transition-colors">Qaytish</Link>
          {!existingSub.passed && (
             <button 
               onClick={() => {
                 deleteTestSubmission(testId as string, currentUser!.id);
                 setShuffledQuestions([]); // Clear questions to re-generate on retake
               }}
               className="px-8 py-3 flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors"
             >
                <RefreshCcw className="w-5 h-5 flex-shrink-0" />
                Qaytadan ishlash
             </button>
          )}
        </div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let correct = 0;
    shuffledQuestions.forEach((q, idx) => {
      if (answers[q.id] === q.correctAnswerIndex) correct++;
    });
    const score = Math.round((correct / shuffledQuestions.length) * 100);
    const passed = score >= 85;

    // Find the highest existing TS number
    let maxTsNum = 0;
    testSubmissions.forEach(sub => {
      if (sub.id.startsWith('ts')) {
        const numParts = parseInt(sub.id.substring(2), 10);
        if (!isNaN(numParts) && numParts > maxTsNum) maxTsNum = numParts;
      }
    });
    
    const newId = passed ? `ts${String(maxTsNum + 1).padStart(5, '0')}` : `sub-${Date.now()}`;

    submitTest({
      id: newId,
      studentId: currentUser!.id,
      testId: test.id,
      score,
      passed,
      submittedAt: new Date().toISOString()
    });

    alert(`Test yakunlandi! Natija: ${score}%`);
    navigate(`/student/course/${id}`);
  };

  if (shuffledQuestions.length === 0) {
    return <div className="text-center py-12 text-gray-500">Test savollari tayyorlanmoqda...</div>;
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <Link to={`/student/course/${id}`} className="w-10 h-10 flex items-center justify-center bg-white border border-gray-200 text-gray-500 rounded-lg hover:bg-gray-50 transition-colors shrink-0">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest block mb-1">Test Sinovi</span>
          <h2 className="text-2xl font-bold text-gray-900 leading-tight">{test.title}</h2>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {shuffledQuestions.map((q, qIndex) => (
          <div key={q.id} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="font-bold text-lg mb-6 text-gray-900 leading-snug"><span className="text-blue-600 mr-2">{qIndex + 1}.</span> {q.question}</h3>
            <div className="space-y-3">
              {q.options.map((opt, optIndex) => (
                <label key={optIndex} className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${answers[q.id] === optIndex ? 'border-blue-500 bg-blue-50/50' : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50/30'}`}>
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${answers[q.id] === optIndex ? 'border-blue-600' : 'border-gray-300'}`}>
                     {answers[q.id] === optIndex && <div className="w-2.5 h-2.5 bg-blue-600 rounded-full"></div>}
                  </div>
                  <input
                    type="radio"
                    name={`q-${q.id}`}
                    value={optIndex}
                    required
                    checked={answers[q.id] === optIndex}
                    onChange={() => setAnswers({ ...answers, [q.id]: optIndex })}
                    className="sr-only"
                  />
                  <span className={`font-medium ${answers[q.id] === optIndex ? 'text-blue-900' : 'text-gray-700'}`}>{opt}</span>
                </label>
              ))}
            </div>
          </div>
        ))}

        <div className="flex justify-end pt-4 mb-12">
          <button type="submit" className="px-8 py-4 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition active:scale-[0.98]">
            Testni yakunlash
          </button>
        </div>
      </form>
    </div>
  );
}
