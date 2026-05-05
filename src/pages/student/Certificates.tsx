import { useStore } from '../../lib/store';
import { Award, Download, Eye, X } from 'lucide-react';
import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { useState } from 'react';
import { CertificateTemplate } from '../../components/CertificateTemplate';

export default function StudentCertificates() {
  const { testSubmissions, courses, tests, currentUser } = useStore();
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [previewCertId, setPreviewCertId] = useState<string | null>(null);

  // Find all passed tests for the current user
  const passedSubmissions = testSubmissions.filter(s => s.studentId === currentUser?.id && s.passed);
  
  const certificates = passedSubmissions.map(sub => {
    const test = tests.find(t => t.id === sub.testId);
    const course = courses.find(c => c.id === test?.courseId);
    return {
      sub,
      test,
      course
    };
  }).filter(c => c.test && c.course);

  const downloadPDF = async (certId: string, title: string) => {
    setDownloadingId(certId);
    try {
      const element = document.getElementById(`cert-pdf-${certId}`);
      if (!element) return;
      
      // Temporarily make it visible for canvas to capture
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

  const previewCert = certificates.find(c => c.sub.id === previewCertId);

  return (
    <div className="max-w-5xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Sertifikatlarim</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {certificates.map((cert) => (
          <div key={cert.sub.id} className="relative">
            {/* The visible card */}
            <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-8 text-white shadow-lg relative overflow-hidden group h-full flex flex-col justify-between">
              <div className="absolute top-0 right-0 -mt-4 -mr-4 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
              
              <div className="flex items-start justify-between relative z-10 mb-8">
                 <div>
                   <p className="text-emerald-100 font-bold uppercase tracking-wider text-xs mb-1">Muvaffaqiyatli yakunlandi</p>
                   <h3 className="text-2xl font-bold mb-2">{cert.course?.title}</h3>
                   <p className="text-emerald-50 text-sm opacity-90">{cert.test?.title}</p>
                 </div>
                 <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm shrink-0 shadow-inner">
                   <Award className="w-8 h-8 text-white" />
                 </div>
              </div>

              <div className="pt-6 border-t border-white/20 flex flex-wrap gap-4 items-center justify-between relative z-10 mt-auto">
                 <div>
                   <p className="text-emerald-100 text-xs mb-1">Natija</p>
                   <p className="text-xl font-bold">{cert.sub.score}%</p>
                 </div>
                 <div>
                   <p className="text-emerald-100 text-xs mb-1">Sana</p>
                   <p className="font-bold">{new Date(cert.sub.submittedAt).toLocaleDateString()}</p>
                 </div>
                 <div className="flex w-full sm:w-auto gap-2 mt-4 sm:mt-0">
                   <button 
                    onClick={() => setPreviewCertId(cert.sub.id)}
                    className="flex-1 sm:flex-none px-4 py-2 flex items-center justify-center gap-2 bg-emerald-700/50 text-white font-bold text-sm rounded-lg hover:bg-emerald-700 transition shadow-sm"
                   >
                     <Eye className="w-4 h-4" />
                     Ko'rish
                   </button>
                   <button 
                    onClick={() => downloadPDF(cert.sub.id, cert.course!.title)} 
                    disabled={downloadingId === cert.sub.id}
                    className="flex-1 sm:flex-none px-4 py-2 flex items-center justify-center gap-2 bg-white text-emerald-700 font-bold text-sm rounded-lg hover:bg-emerald-50 transition shadow-sm disabled:opacity-75 disabled:cursor-wait"
                   >
                     <Download className="w-4 h-4" />
                     {downloadingId === cert.sub.id ? 'Yuklanmoqda...' : 'Yuklab olish'}
                   </button>
                 </div>
              </div>
            </div>

            {/* Hidden PDF template */}
            <CertificateTemplate
              certId={cert.sub.id}
              studentName={currentUser?.fullName || ''}
              courseTitle={cert.course?.title || ''}
              testTitle={cert.test?.title || ''}
              score={cert.sub.score}
              date={new Date(cert.sub.submittedAt).toLocaleDateString()}
            />
          </div>
        ))}
        {certificates.length === 0 && (
          <div className="col-span-full p-12 bg-white border border-gray-200 border-dashed rounded-2xl text-center">
            <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-gray-400">
               <Award className="w-8 h-8" />
            </div>
            <p className="text-gray-500 font-medium">Hozircha sertifikatlar mavjud emas</p>
            <p className="text-sm text-gray-400 mt-1">Darslarni muvaffaqiyatli yakunlab sertifikatlarga ega bo'ling</p>
          </div>
        )}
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
                {/* Re-render template without display: none to show in UI */}
                <div style={{ transform: 'scale(min(1, calc(100vw / 1100)))', transformOrigin: 'top center' }}>
                  <CertificateTemplate
                     certId={previewCert.sub.id}
                     studentName={currentUser?.fullName || ''}
                     courseTitle={previewCert.course?.title || ''}
                     testTitle={previewCert.test?.title || ''}
                     score={previewCert.sub.score}
                     date={new Date(previewCert.sub.submittedAt).toLocaleDateString()}
                  />
                  {/* Hack to force display block for preview by removing the inline display='none' manually in preview but keeping it for the hidden download. Actually wait, CertificateTemplate has display 'none'. */}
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
    </div>
  );
}
