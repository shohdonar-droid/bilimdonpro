import { useParams, Link } from 'react-router-dom';
import React from 'react';
import { useStore } from '../../lib/store';
import { Plus, ArrowLeft, Trash2, FileText, CheckCircle, Sparkles, Pencil } from 'lucide-react';
import { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";

export default function AdminCourseDetail() {
  const { id } = useParams();
  const { courses, lessons, tasks, tests, addLesson, addTask, addTest, deleteLesson, deleteTask, deleteTest, updateLesson, updateTask, updateTest } = useStore();
  const [activeTab, setActiveTab] = useState<'lessons' | 'tasks' | 'tests'>('lessons');

  const [showModal, setShowModal] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemContent, setNewItemContent] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiTestCount, setAiTestCount] = useState<number>(50);

  const [aiQuestions, setAiQuestions] = useState<any[]>([]);

  const course = courses.find(c => c.id === id);

  if (!course) return <div>Mavzu topilmadi</div>;

  const courseLessons = lessons.filter(l => l.courseId === id);
  const courseTasks = tasks.filter(t => t.courseId === id);
  const courseTests = tests.filter(t => t.courseId === id);

  const openAddModal = (type: string) => {
    setEditingId(null);
    setNewItemTitle('');
    setNewItemContent('');
    setShowModal(type);
  };

  const openEditModal = (type: string, item: any) => {
    setEditingId(item.id);
    switch (type) {
      case 'lesson':
        setNewItemTitle(item.title);
        setNewItemContent(item.content);
        break;
      case 'task':
        setNewItemTitle(item.title);
        setNewItemContent(item.description);
        break;
      case 'test-edit':
        setNewItemTitle(item.title);
        setAiQuestions(item.questions);
        break;
    }
    setShowModal(type);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemTitle) return;

    if (showModal === 'lesson') {
      if (editingId) {
        updateLesson(editingId, { title: newItemTitle, content: newItemContent });
      } else {
        addLesson({
          id: 'lesson-' + Date.now(),
          courseId: id as string,
          title: newItemTitle,
          content: newItemContent || 'Bu yerda ma`ruza matni bo`ladi...',
          order: courseLessons.length + 1,
          createdAt: new Date().toISOString()
        });
      }
    } else if (showModal === 'task') {
      if (editingId) {
        updateTask(editingId, { title: newItemTitle, description: newItemContent });
      } else {
        addTask({
          id: 'task-' + Date.now(),
          courseId: id as string,
          title: newItemTitle,
          description: newItemContent || 'Vazifa tavsifi...',
          maxScore: 100,
          order: courseTasks.length + 1
        });
      }
    }

    setShowModal(null);
    setEditingId(null);
    setNewItemTitle('');
    setNewItemContent('');
  };

  const handleGenerateAIFinal = async () => {
    if (courseLessons.length === 0) {
      alert("Ma'ruzalar yo'q. Oldin ma'ruza qo'shing.");
      return;
    }
    setIsGenerating(true);
    try {
      const allContent = courseLessons.map(l => l.content).join('\n\n');
      
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Ushbu matn asosida ${aiTestCount} ta test savolini tuzing:\n\n${allContent}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "Exactly 4 options"
                },
                correctAnswerIndex: { 
                  type: Type.INTEGER,
                  description: "Index of correct option (0-3)"
                }
              },
              required: ["question", "options", "correctAnswerIndex"]
            }
          }
        }
      });

      const textOutput = response.text;
      if (textOutput) {
        const generatedQs = JSON.parse(textOutput);
        setAiQuestions(generatedQs);
        setShowModal('test-edit');
      }
    } catch (e) {
      console.error(e);
      alert("Test yaratishda xatolik yuz berdi" + (e instanceof Error ? ': ' + e.message : ''));
    } finally {
      setIsGenerating(false);
    }
  };

  const saveAITest = () => {
    if (!newItemTitle.trim()) {
      setNewItemTitle("AI testlar to'plami");
    }
    const finalTitle = newItemTitle.trim() || "AI testlar to'plami";
    
    const finalQuestions = aiQuestions.map((q, idx) => ({
      id: q.id || ('q-' + Date.now() + '-' + idx),
      question: q.question || 'Nomsiz savol',
      options: q.options,
      correctAnswerIndex: q.correctAnswerIndex
    }));

    if (editingId) {
      updateTest(editingId, { title: finalTitle, questions: finalQuestions });
    } else {
      addTest({
        id: 'test-' + Date.now(),
        courseId: id as string,
        title: finalTitle,
        questions: finalQuestions,
        order: courseTests.length + 1
      });
    }

    setShowModal(null);
    setEditingId(null);
    setNewItemTitle('');
    setAiQuestions([]);
  };

  return (
    <>
      <div className="flex items-center gap-4 mb-6">
        <Link to="/admin/courses" className="w-10 h-10 flex items-center justify-center bg-white border border-gray-200 text-gray-500 rounded-lg hover:bg-gray-50 transition-colors shrink-0">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h2 className="text-2xl font-bold text-gray-900">{course.title}</h2>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
        <div className="flex border-b border-gray-100 px-2 bg-gray-50/50">
          <button 
            className={`px-6 py-4 text-sm font-bold tracking-wider transition-colors border-b-2 ${activeTab === 'lessons' ? 'text-blue-600 border-blue-600' : 'text-gray-500 border-transparent hover:text-gray-800'}`}
            onClick={() => setActiveTab('lessons')}
          >
            MA'RUZALAR
          </button>
          <button 
            className={`px-6 py-4 text-sm font-bold tracking-wider transition-colors border-b-2 ${activeTab === 'tasks' ? 'text-blue-600 border-blue-600' : 'text-gray-500 border-transparent hover:text-gray-800'}`}
            onClick={() => setActiveTab('tasks')}
          >
            VAZIFALAR
          </button>
          <button 
            className={`px-6 py-4 text-sm font-bold tracking-wider transition-colors border-b-2 ${activeTab === 'tests' ? 'text-blue-600 border-blue-600' : 'text-gray-500 border-transparent hover:text-gray-800'}`}
            onClick={() => setActiveTab('tests')}
          >
            TESTLAR
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'lessons' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-gray-900">Ma'ruzalar ro'yxati</h3>
                <button onClick={() => openAddModal('lesson')} className="flex items-center gap-2 text-sm px-4 py-2 bg-blue-50 text-blue-700 font-bold rounded-lg hover:bg-blue-100 transition-colors">
                  <Plus className="w-4 h-4" /> Qo'shish
                </button>
              </div>
              <div className="flex flex-col gap-3">
                {courseLessons.map((lesson) => (
                  <div key={lesson.id} className="flex items-center justify-between p-4 bg-white border border-gray-100 shadow-sm rounded-xl group hover:border-gray-200 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400 group-hover:text-blue-500 transition-colors shrink-0">
                         <FileText className="w-5 h-5" />
                      </div>
                      <span className="font-bold text-gray-900">{lesson.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEditModal('lesson', lesson)} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:bg-blue-50 hover:text-blue-500 rounded-lg transition-colors"><Pencil className="w-4 h-4"/></button>
                      <button onClick={() => deleteLesson(lesson.id)} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors"><Trash2 className="w-4 h-4"/></button>
                    </div>
                  </div>
                ))}
                {courseLessons.length === 0 && <div className="p-8 border border-dashed border-gray-200 rounded-xl text-center text-gray-500 bg-gray-50/50">Ma'ruzalar qo'shilmagan</div>}
              </div>
            </div>
          )}

          {activeTab === 'tasks' && (
            <div>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-gray-900">Vazifalar ro'yxati</h3>
                <button onClick={() => openAddModal('task')} className="flex items-center gap-2 text-sm px-4 py-2 bg-blue-50 text-blue-700 font-bold rounded-lg hover:bg-blue-100 transition-colors">
                  <Plus className="w-4 h-4" /> Qo'shish
                </button>
              </div>
              <div className="flex flex-col gap-3">
                {courseTasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between p-4 bg-white border border-gray-100 shadow-sm rounded-xl group hover:border-gray-200 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400 group-hover:text-amber-500 transition-colors shrink-0">
                         <FileText className="w-5 h-5" />
                      </div>
                      <div>
                         <span className="font-bold text-gray-900 block">{task.title}</span>
                         <span className="text-xs text-gray-500 font-medium">Maksimal: {task.maxScore} ball</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEditModal('task', task)} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:bg-blue-50 hover:text-blue-500 rounded-lg transition-colors"><Pencil className="w-4 h-4"/></button>
                      <button onClick={() => deleteTask(task.id)} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors"><Trash2 className="w-4 h-4"/></button>
                    </div>
                  </div>
                ))}
                {courseTasks.length === 0 && <div className="p-8 border border-dashed border-gray-200 rounded-xl text-center text-gray-500 bg-gray-50/50">Vazifalar qo'shilmagan</div>}
              </div>
            </div>
          )}

          {activeTab === 'tests' && (
             <div>
             <div className="flex justify-between items-center mb-6">
               <h3 className="text-lg font-bold text-gray-900">Testlar ro'yxati</h3>
               <div className="flex items-center gap-2">
                 <button onClick={() => { setAiTestCount(3); setShowModal('ai-config'); }} disabled={isGenerating} className="flex items-center gap-2 text-sm px-4 py-2 bg-purple-50 text-purple-700 font-bold rounded-lg hover:bg-purple-100 transition-colors disabled:opacity-50">
                   <Sparkles className="w-4 h-4" /> {isGenerating ? "Yaratilmoqda..." : "AI orqali"}
                 </button>
                 <button onClick={() => openAddModal('test-edit')} className="flex items-center gap-2 text-sm px-4 py-2 bg-blue-50 text-blue-700 font-bold rounded-lg hover:bg-blue-100 transition-colors">
                   <Plus className="w-4 h-4" /> Qo'shish
                 </button>
               </div>
             </div>
             <div className="flex flex-col gap-3">
               {courseTests.map((test) => (
                 <div key={test.id} className="flex items-center justify-between p-4 bg-white border border-gray-100 shadow-sm rounded-xl group hover:border-gray-200 transition-colors">
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400 group-hover:text-green-500 transition-colors shrink-0">
                         <CheckCircle className="w-5 h-5" />
                      </div>
                     <span className="font-bold text-gray-900 block">{test.title}</span>
                   </div>
                   <div className="flex items-center gap-2">
                     <button onClick={() => openEditModal('test-edit', test)} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:bg-blue-50 hover:text-blue-500 rounded-lg transition-colors"><Pencil className="w-4 h-4"/></button>
                     <button onClick={() => deleteTest(test.id)} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors"><Trash2 className="w-4 h-4"/></button>
                   </div>
                 </div>
               ))}
               {courseTests.length === 0 && <div className="p-8 border border-dashed border-gray-200 rounded-xl text-center text-gray-500 bg-gray-50/50">Testlar qo'shilmagan</div>}
             </div>
           </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold mb-4 text-gray-900">
              {showModal === 'lesson' ? (editingId ? "Ma'ruzani tahrirlash" : "Yangi ma'ruza") : showModal === 'task' ? (editingId ? "Vazifani tahrirlash" : "Yangi vazifa") : (editingId ? "Testni tahrirlash" : "Yangi test")}
            </h3>
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Nomi</label>
                <input
                  type="text"
                  required
                  value={newItemTitle}
                  onChange={(e) => setNewItemTitle(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                  placeholder="Nomini kiriting..."
                />
              </div>
              {(showModal === 'lesson' || showModal === 'task') && (
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Matn (Kontent)</label>
                  <textarea
                    required
                    rows={6}
                    value={newItemContent}
                    onChange={(e) => setNewItemContent(e.target.value)}
                    className="w-full border border-gray-300 p-3 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 resize-none"
                    placeholder="Matnni shu yerga tashlang..."
                  />
                </div>
              )}
              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-blue-700 transition shadow-lg shadow-blue-600/20"
                >
                  Saqlash
                </button>
                <button
                  type="button"
                  onClick={() => { setShowModal(null); setNewItemTitle(''); setNewItemContent(''); }}
                  className="flex-1 bg-gray-100 text-gray-600 py-2.5 rounded-xl font-bold text-sm hover:bg-gray-200 transition"
                >
                  Bekor qilish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showModal === 'ai-config' && (
        <div className="fixed inset-0 bg-black/50 flex flex-col items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold mb-4 text-gray-900">AI Orqali test yaratish</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Testlar soni</label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={aiTestCount}
                  onChange={(e) => setAiTestCount(parseInt(e.target.value) || 1)}
                  className="w-full border border-gray-300 p-3 rounded-xl text-sm focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={handleGenerateAIFinal}
                  disabled={isGenerating}
                  className="flex-1 bg-purple-600 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-purple-700 transition shadow-lg shadow-purple-600/20 disabled:opacity-50"
                >
                  {isGenerating ? "Yaratilmoqda..." : "Yaratish"}
                </button>
                <button
                  onClick={() => setShowModal(null)}
                  disabled={isGenerating}
                  className="flex-1 bg-gray-100 text-gray-600 py-2.5 rounded-xl font-bold text-sm hover:bg-gray-200 transition disabled:opacity-50"
                >
                  Bekor qilish
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showModal === 'test-edit' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <form onSubmit={(e) => { e.preventDefault(); saveAITest(); }} className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h3 className="text-xl font-bold text-gray-900">Test yaratish / tahrirlash</h3>
              </div>
              <button 
                type="button"
                onClick={() => setAiQuestions([...aiQuestions, { question: '', options: ['', '', '', ''], correctAnswerIndex: 0 }])}
                className="px-4 py-2 bg-blue-50 text-blue-700 font-bold text-sm rounded-lg hover:bg-blue-100"
              >
                 + Savol qo'shish
              </button>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Test to'plami nomi</label>
                <input
                  type="text"
                  required
                  value={newItemTitle}
                  onChange={(e) => setNewItemTitle(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-xl text-sm focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                  placeholder="Mavzu bo'yicha yakuniy test..."
                />
              </div>

              <div className="space-y-4">
                {aiQuestions.map((q, idx) => (
                  <div key={idx} className="p-4 border border-gray-200 rounded-xl bg-gray-50/50">
                    <div className="mb-3">
                      <div className="flex justify-between items-center mb-1">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Savol {idx + 1}</label>
                        <button type="button" onClick={() => setAiQuestions(aiQuestions.filter((_, i) => i !== idx))} className="text-red-500 hover:text-red-700 text-xs font-bold">O'chirish</button>
                      </div>
                      <input
                        type="text"
                        value={q.question}
                        onChange={(e) => {
                          const nq = [...aiQuestions];
                          nq[idx].question = e.target.value;
                          setAiQuestions(nq);
                        }}
                        className="w-full border border-gray-300 p-2.5 rounded-lg text-sm focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20"
                      />
                    </div>
                    <div className="space-y-2 pl-4">
                      {q.options.map((opt: string, optIdx: number) => (
                        <div key={optIdx} className="flex items-center gap-3">
                          <input
                            type="radio"
                            name={`ai-q-${idx}`}
                            checked={q.correctAnswerIndex === optIdx}
                            onChange={() => {
                              const nq = [...aiQuestions];
                              nq[idx].correctAnswerIndex = optIdx;
                              setAiQuestions(nq);
                            }}
                            className="text-purple-600 focus:ring-purple-500"
                          />
                          <input
                            type="text"
                            value={opt}
                            onChange={(e) => {
                              const nq = [...aiQuestions];
                              nq[idx].options[optIdx] = e.target.value;
                              setAiQuestions(nq);
                            }}
                            className="flex-1 border border-gray-300 p-2 rounded-md text-sm focus:outline-none focus:border-purple-500"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => { setShowModal(null); setAiQuestions([]); setNewItemTitle(''); }}
                  className="px-6 py-2.5 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-purple-600 text-white font-bold rounded-xl hover:bg-purple-700 transition shadow-lg shadow-purple-600/20"
                >
                  Testlarni saqlash
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
