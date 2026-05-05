import { useState } from 'react';
import { useStore } from '../../lib/store';
import { Trash2, Plus, Save } from 'lucide-react';

export default function Settings() {
  const { settings, updateSettings } = useStore();
  const [headerText, setHeaderText] = useState(settings.headerText);
  const [footerText, setFooterText] = useState(settings.footerText);
  const [images, setImages] = useState<string[]>(settings.carouselImages);
  const [newImage, setNewImage] = useState('');

  const handleSave = () => {
    updateSettings({ headerText, footerText, carouselImages: images });
    alert('Sozlamalar saqlandi!');
  };

  const addImage = () => {
    if (newImage.trim()) {
      setImages([...images, newImage.trim()]);
      setNewImage('');
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Tizim Sozlamalari</h1>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 max-w-3xl">
        <div className="space-y-6">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider pl-1">
              Top matn (Header)
            </label>
            <input 
              type="text" 
              value={headerText}
              onChange={(e) => setHeaderText(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/50 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider pl-1">
              Past matn (Footer)
            </label>
            <input 
              type="text" 
              value={footerText}
              onChange={(e) => setFooterText(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/50 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider pl-1 font-medium">
              Carousel rasmlari URL
            </label>
            <div className="flex gap-2">
              <input 
                type="text" 
                value={newImage}
                onChange={(e) => setNewImage(e.target.value)}
                placeholder="https://example.com/image.jpg"
                className="flex-1 w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-50/50 focus:bg-white focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all text-sm placeholder:text-gray-400"
              />
              <button 
                onClick={addImage}
                className="px-6 py-3 shrink-0 bg-blue-50 border border-blue-100 text-blue-700 font-bold rounded-xl hover:bg-blue-100 transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" /> Qo'shish
              </button>
            </div>

            <div className="flex flex-col gap-2 mt-4">
              {images.map((img, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 bg-white border border-gray-200 shadow-sm rounded-xl">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <div className="w-10 h-10 shrink-0 bg-gray-100 border border-gray-200 rounded overflow-hidden">
                       <img src={img} alt="carusel_image" className="w-full h-full object-cover" />
                    </div>
                    <span className="truncate text-sm text-gray-600 max-w-full font-mono">{img}</span>
                  </div>
                  <button 
                    onClick={() => removeImage(idx)}
                    className="w-8 h-8 shrink-0 flex items-center justify-center text-gray-400 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {images.length === 0 && (
                <div className="p-8 border border-dashed border-gray-200 rounded-xl text-center text-gray-500 bg-gray-50/50 text-sm">
                  Rasmlar qo'shilmagan
                </div>
              )}
            </div>
          </div>

          <div className="pt-6 border-t border-gray-100 flex justify-end">
            <button 
              onClick={handleSave}
              className="flex items-center justify-center gap-2 px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 transition-all active:scale-95"
            >
              <Save className="w-4 h-4" />
              Sozlamalarni saqlash
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
