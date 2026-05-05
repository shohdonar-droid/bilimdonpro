import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Award } from 'lucide-react';
import { useStore } from '../lib/store';

interface CertificateTemplateProps {
  certId: string;
  studentName: string;
  courseTitle: string;
  testTitle: string;
  score: number;
  date: string;
}

export const CertificateTemplate: React.FC<CertificateTemplateProps> = ({
  certId,
  studentName,
  courseTitle,
  testTitle,
  score,
  date,
}) => {
  const { settings } = useStore();
  const certConfig = settings.certificate || {
    headerTitle: 'Platforma',
    headerSubtitle: "Ta'lim Tizimi",
    mainTitle: 'Sertifikat',
    descriptionTop: 'Maxsus mavzuni yakunlaganligi uchun',
    descriptionBottom: 'Ushbu sertifikat "{courseName}" kursidagi "{testName}" mavzusini muvaffaqiyatli o\'zlashtirganligini tasdiqlaydi.'
  };

  const verifyUrl = `${window.location.origin}/verify/${certId}`;

  const renderDescriptionBottom = () => {
    let text = certConfig.descriptionBottom || '';
    const parts = text.split(/({courseName}|{testName})/g);
    return (
      <p style={{ fontSize: '20px', color: '#4b5563', maxWidth: '700px', lineHeight: 1.6 }}>
        {parts.map((part, i) => {
          if (part === '{courseName}') {
            return <span key={i} style={{ fontWeight: 700, color: '#059669' }}>{courseTitle}</span>;
          }
          if (part === '{testName}') {
            return <span key={i} style={{ fontWeight: 700, color: '#047857' }}>{testTitle}</span>;
          }
          return <React.Fragment key={i}>{part}</React.Fragment>;
        })}
      </p>
    );
  };

  return (
    <div
      id={`cert-pdf-${certId}`}
      className="p-12 text-center flex flex-col font-sans tracking-tight relative overflow-hidden"
      style={{
        display: 'none',
        width: '1024px',
        height: '724px',
        position: 'absolute',
        backgroundColor: '#ffffff',
        color: '#111827',
      }}
    >
      {/* Background decorations */}
      <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '400px', height: '400px', backgroundColor: '#d1fae5', borderRadius: '50%', filter: 'blur(80px)', opacity: 0.6 }}></div>
      <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '500px', height: '500px', backgroundColor: '#e0e7ff', borderRadius: '50%', filter: 'blur(100px)', opacity: 0.6 }}></div>
      
      {/* Border */}
      <div style={{ position: 'absolute', inset: '16px', border: '2px solid #059669', borderRadius: '16px', zIndex: 1 }}></div>

      <div style={{ position: 'relative', zIndex: 10, display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
        {/* Header: Logo and ID */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ backgroundColor: '#059669', padding: '12px', borderRadius: '12px', color: 'white' }}>
              <Award size={32} />
            </div>
            <div style={{ textAlign: 'left' }}>
              <span style={{ fontSize: '24px', fontWeight: 800, color: '#059669', display: 'block' }}>{certConfig.headerTitle}</span>
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#047857', letterSpacing: '0.1em' }}>{certConfig.headerSubtitle}</span>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '14px', color: '#6b7280', display: 'block' }}>Sertifikat ID</span>
            <span style={{ fontSize: '16px', fontWeight: 700, color: '#111827', fontFamily: 'monospace' }}>{certId}</span>
          </div>
        </div>

        {/* Body: Main Text */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <h1 style={{ fontSize: '72px', fontWeight: 900, color: '#065f46', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '8px', fontFamily: 'serif' }}>
            {certConfig.mainTitle}
          </h1>
          <p style={{ fontSize: '18px', fontWeight: 700, color: '#059669', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '48px' }}>
            {certConfig.descriptionTop}
          </p>

          <div style={{ borderBottom: '2px solid #059669', paddingBottom: '8px', marginBottom: '24px', minWidth: '400px' }}>
            <h2 style={{ fontSize: '48px', fontWeight: 700, color: '#111827', margin: 0, padding: 0 }}>
              {studentName}
            </h2>
          </div>

          {renderDescriptionBottom()}
        </div>

        {/* Footer: Score, QR, Date */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', width: '100%', marginTop: 'auto' }}>
          <div style={{ textAlign: 'left' }}>
            <p style={{ fontSize: '14px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Umumiy natija</p>
            <p style={{ fontSize: '32px', fontWeight: 800, color: '#059669', margin: 0 }}>{score}%</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <QRCodeSVG value={verifyUrl} size={100} level="H" includeMargin={true} />
            <span style={{ fontSize: '10px', color: '#9ca3af', marginTop: '8px', fontWeight: 500 }}>Skanerlab tekshiring</span>
          </div>

          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '14px', fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Berilgan sana</p>
            <p style={{ fontSize: '24px', fontWeight: 700, color: '#111827', margin: 0 }}>{date}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
