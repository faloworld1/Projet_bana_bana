import { useState } from 'react';
import { Camera } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';

interface PhotoUploadProps {
  onFileSelect: (file: File) => void;
  currentUrl?: string | null;
}

export function PhotoUpload({ onFileSelect, currentUrl }: PhotoUploadProps) {
  const { t } = useLanguage();
  const [preview, setPreview] = useState<string | null>(currentUrl || null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPreview(URL.createObjectURL(file));
      onFileSelect(file);
    }
  };

  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">{t('photo')}</label>
      <label className="block cursor-pointer">
        {preview ? (
          <img src={preview} alt="" className="w-full h-40 object-cover rounded-lg" />
        ) : (
          <div className="w-full h-40 bg-gray-100 rounded-lg flex flex-col items-center justify-center text-gray-400">
            <Camera size={32} />
            <span className="text-xs mt-2">{t('photo')}</span>
          </div>
        )}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleChange}
          className="hidden"
        />
      </label>
    </div>
  );
}
