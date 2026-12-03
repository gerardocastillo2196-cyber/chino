import React from 'react';
import { Camera, Image as ImageIcon, X } from 'lucide-react';
import { Button } from './ui';

interface PhotoUploadProps {
  label: string;
  description?: string;
  fotos: string[];
  onAddPhoto: () => void;
  onRemovePhoto: (url: string) => void;
  multiple?: boolean;
  cameraOnly?: boolean;
  maxPhotos?: number;
}

export const PhotoUpload: React.FC<PhotoUploadProps> = ({ 
  label, 
  description, 
  fotos, 
  onAddPhoto, 
  onRemovePhoto,
  multiple = true,
  cameraOnly = false,
  maxPhotos
}) => {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h3 className="font-bold text-lg text-slate-800">{label}</h3>
        {description && <p className="text-sm text-slate-500">{description}</p>}
      </div>

      <div className="flex flex-wrap gap-4 mb-6">
        {fotos.map((foto, idx) => (
          <div key={idx} className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-lg overflow-hidden border border-slate-200">
            <img src={foto} alt={`Evidencia ${idx + 1}`} className="w-full h-full object-cover" />
            <button 
              type="button"
              onClick={() => onRemovePhoto(foto)}
              className="absolute top-1 right-1 bg-white/90 p-1 rounded-full text-red-500 shadow-sm hover:bg-white"
            >
              <X size={14} />
            </button>
          </div>
        ))}
        {fotos.length === 0 && (
          <div className="w-full py-8 flex flex-col items-center justify-center text-slate-400 bg-slate-50 border border-dashed border-slate-300 rounded-lg">
            <ImageIcon size={32} className="mb-2" />
            <p>Sin fotos adjuntas</p>
          </div>
        )}
      </div>

      {((!multiple && fotos.length > 0) || (maxPhotos && fotos.length >= maxPhotos)) ? null : (
        <div className="flex flex-col sm:flex-row gap-3">
          <Button type="button" variant="outline" onClick={onAddPhoto} className="flex-1">
            <Camera size={20} className="mr-2" /> Tomar foto
          </Button>
          {!cameraOnly && (
            <Button type="button" variant="outline" onClick={onAddPhoto} className="flex-1">
              <ImageIcon size={20} className="mr-2" /> Adjuntar foto
            </Button>
          )}
        </div>
      )}
    </div>
  );
};