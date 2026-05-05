import { useStore } from '../../lib/store';
import { Award, Search, Download, Eye, X, Settings } from 'lucide-react';
import React, { useState } from 'react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { CertificateTemplate } from '../../components/CertificateTemplate';

export default function AdminCertificates() {
  const { testSubmissions, users, tests, courses, settings, updateSettings } = useStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [previewCertId, setPreviewCertId] = useState<string | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [certConfigForm, setCertConfigForm] = useState(
    settings.certificate || {
      headerTitle: 'Platforma',
      headerSubtitle: "Ta'lim Tizimi",
      mainTitle: 'Sertifikat',
      descriptionTop: 'Maxsus mavzuni yakunlaganligi uchun',
      descriptionBottom: 'Ushbu sertifikat "{courseName}" kursidagi "{testName}" mavzusini muvaffaqiyatli o\'zlashtirganligini tasdiqlaydi.'
    }
  );

  const passedSubmissions = testSubmissions.filter(s => s.passed);
  
  const certificates = passedSubmissions.map(sub => {
    const student = users.find(u => u.id === sub.studentId);
    const test = tests.find(t => t.id === sub.testId);
    const course = courses.find(c => c.id === test?.courseId);
    return { sub, student, test, course };
  }).filter(c => c.student && c.test && c.course);

  const filtered = certificates.filter(c => 
    c.student?.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.course?.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const downloadPDF = async (certId: string, title: string) => {
    setDownloadingId(certId);
    try {
      const element = document.getElementById(`cert-pdf-${certId}`);
      if (!element) return;
      
      element.style.display = 'block';
      element.style.position = 'absolute';
      element.style.left = '-9999px';
      element.style.top = '-9999px';

      const dataUrl = await toPng(element, {
        pixelRatio: 2,
        backgroundColor: '#ffffff'
      });
      
      element.style.display = 'none';

      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (724 * pdfWidth) / 1024;
      
      pdf.addImage(dataUrl, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Sertifikat_${title.replace(/\s+/g, '_')}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Sertifikatni yuklashda xatolik yuz berdi.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({ ...settings, certificate: certConfigForm });
    setIsSettingsOpen(false);
  };

  const previewCert = certificates.find(c => c.sub.id === previewCertId);

  return (
    <div className="max-w-6xl relative">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Berilgan Sertifikatlar</h1>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none sm:w-80">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Qidiruv..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
            />
          </div>
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 text-gray-600 transition shadow-sm"
            title="Sertifikat sozlamalari"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Talaba</th>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Mavzu</th>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Test</th>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Natija</th>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs">Sana</th>
                <th className="px-6 py-4 font-bold text-gray-500 uppercase tracking-wider text-xs text-right">Amal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((cert) => (
                <tr key={cert.sub.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-bold text-gray-900">{cert.student?.fullName}</div>
                    <div className="text-gray-500 text-xs">{cert.student?.username}</div>
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-700">{cert.course?.title}</td>
                  <td className="px-6 py-4 text-gray-600">{cert.test?.title}</td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-100 text-emerald-700">
                      {cert.sub.score}%
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 font-medium">
                    {new Date(cert.sub.submittedAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button 
                        onClick={() => setPreviewCertId(cert.sub.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold hover:bg-blue-100 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Ko'rish
                      </button>
                      <button 
                        onClick={() => downloadPDF(cert.sub.id, cert.course!.title)}
                        disabled={downloadingId === cert.sub.id}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold hover:bg-emerald-100 transition-colors disabled:opacity-50"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Yuklab olish
                      </button>
                    </div>
                    {/* Hidden PDF template layout */}
                    <CertificateTemplate
                      certId={cert.sub.id}
                      studentName={cert.student?.fullName || ''}
                      courseTitle={cert.course?.title || ''}
                      testTitle={cert.test?.title || ''}
                      score={cert.sub.score}
                      date={new Date(cert.sub.submittedAt).toLocaleDateString()}
                    />
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500 bg-gray-50/50">
                    Sertifikatlar topilmadi
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {previewCert && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="relative w-full max-w-5xl flex flex-col items-center">
            <button 
              onClick={() => setPreviewCertId(null)}
              className="absolute -top-12 right-0 text-white hover:text-gray-300"
            >
              <X className="w-8 h-8" />
            </button>
            <div className="w-full overflow-auto flex justify-center bg-white rounded-xl shadow-2xl" style={{ maxHeight: '90vh' }}>
              <div 
                style={{ 
                  width: '1024px', 
                  height: '724px', 
                  flexShrink: 0, 
                  transform: 'scale(1)', 
                  transformOrigin: 'top center',
                  position: 'relative' 
                }} 
                className="max-w-full overflow-hidden"
              >
                <div style={{ transform: 'scale(min(1, calc(100vw / 1100)))', transformOrigin: 'top center' }}>
                  <CertificateTemplate
                     certId={previewCert.sub.id}
                     studentName={previewCert.student?.fullName || ''}
                     courseTitle={previewCert.course?.title || ''}
                     testTitle={previewCert.test?.title || ''}
                     score={previewCert.sub.score}
                     date={new Date(previewCert.sub.submittedAt).toLocaleDateString()}
                  />
                  <style>{`#cert-pdf-${previewCert.sub.id} { display: flex !important; position: relative !important; left: 0 !important; top: 0 !important; }`}</style>
                </div>
              </div>
            </div>
            <div className="mt-4 flex gap-4">
              <button 
                onClick={() => downloadPDF(previewCert.sub.id, previewCert.course!.title)} 
                disabled={downloadingId === previewCert.sub.id}
                className="px-6 py-3 bg-white text-emerald-700 font-bold rounded-xl hover:bg-emerald-50 transition shadow flex items-center justify-center gap-2"
              >
                 <Download className="w-5 h-5" />
                 Sertifikatni yuklab olish
              </button>
            </div>
          </div>
        </div>
      )}

      {isSettingsOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
               <h2 className="text-xl font-bold text-gray-900">Sertifikat Sozlamalari</h2>
               <button type="button" onClick={() => setIsSettingsOpen(false)} className="text-gray-400 hover:text-gray-600">
                 <X className="w-6 h-6" />
               </button>
            </div>
            
            <div className="space-y-4">
               <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Yuqori qism: Sarlavha</label>
                  <input
                    type="text"
                    value={certConfigForm.headerTitle}
                    onChange={(e) => setCertConfigForm({...certConfigForm, headerTitle: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                  />
               </div>
               <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Yuqori qism: Quyi sarlavha</label>
                  <input
                    type="text"
                    value={certConfigForm.headerSubtitle}
                    onChange={(e) => setCertConfigForm({...certConfigForm, headerSubtitle: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                  />
               </div>
               <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Asosiy sarlavha (Katta matn)</label>
                  <input
                    type="text"
                    value={certConfigForm.mainTitle}
                    onChange={(e) => setCertConfigForm({...certConfigForm, mainTitle: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                  />
               </div>
               <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Asosiy matn (Tepasi)</label>
                  <input
                    type="text"
                    value={certConfigForm.descriptionTop}
                    onChange={(e) => setCertConfigForm({...certConfigForm, descriptionTop: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                  />
               </div>
               <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Asosiy matn (Tarifi - dars, test nomi ulash uchun {'{courseName}'} va {'{testName}'} dan foydalaning)</label>
                  <textarea
                    rows={3}
                    value={certConfigForm.descriptionBottom}
                    onChange={(e) => setCertConfigForm({...certConfigForm, descriptionBottom: e.target.value})}
                    className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-500"
                  />
               </div>
            </div>

            <div className="flex justify-end gap-3 mt-8">
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="px-5 py-2 font-bold text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                className="px-5 py-2 font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-500/20"
              >
                Saqlash
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
