import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Card, Button, Input } from '../components/ui';
import { PhotoUpload } from '../components/PhotoUpload';
import { useFormContext } from '../context/FormContext';

export const Part26 = () => {
  const navigate = useNavigate();
  const { data, updateNegocio } = useFormContext();
  const [errorMsg, setErrorMsg] = useState('');

  const handleUpdate = (field: string, value: string) => {
    updateNegocio({
      construccion: { ...(data.currentNegocio.construccion || { descripcion: '', ubicacion: '', animalesDespues: '' }), [field]: value }
    });
  };

  const handleAddPhoto = () => {
    const fakePhotoUrl = `https://images.unsplash.com/photo-1541888081180-87a1db1b6b55?w=400&q=80&${Date.now()}`;
    updateNegocio({ fotos: [...(data.currentNegocio.fotos || []), fakePhotoUrl] });
  };

  const handleRemovePhoto = (url: string) => {
    updateNegocio({ fotos: (data.currentNegocio.fotos || []).filter(f => f !== url) });
  };

  const handleConfirm = () => {
    const fotosCount = (data.currentNegocio.fotos || []).length;
    if (fotosCount === 0) {
      setErrorMsg('Debe tomar al menos una fotografía de la ubicación.');
      return;
    }
    setErrorMsg('');
    navigate('/form/business-confirmation');
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right-8 duration-300">
      <div className="space-y-2 mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Información del negocio existente Construcción</h2>
        <p className="text-slate-600">Detalle la información sobre construcciones, ampliaciones o maquinaria.</p>
      </div>

      <Card className="p-6 md:p-8 space-y-6">
        <Input
          label="Descripción de la construcción o ampliación"
          placeholder="Ej. Construcción de una nueva galera"
          value={data.currentNegocio.construccion?.descripcion || ''}
          onChange={(e) => handleUpdate('descripcion', e.target.value)}
        />
        <Input
          label="Ubicación de la construcción o ampliación"
          placeholder="Ej. Atrás de la casa principal"
          value={data.currentNegocio.construccion?.ubicacion || ''}
          onChange={(e) => handleUpdate('ubicacion', e.target.value)}
        />
        <Input
          label="¿Cuánto caberá después de la ampliación?"
          placeholder="Ej. 15 vacas"
          value={data.currentNegocio.construccion?.animalesDespues || ''}
          onChange={(e) => handleUpdate('animalesDespues', e.target.value)}
        />
      </Card>

      <Card className="p-4 md:p-6">
        <PhotoUpload 
          label="Evidencia Fotográfica de la ubicación *"
          description="Tome entre 1 y 3 fotos de la ubicación. Solo se permiten fotos desde la cámara de la aplicación."
          fotos={data.currentNegocio.fotos || []}
          onAddPhoto={handleAddPhoto}
          onRemovePhoto={handleRemovePhoto}
          cameraOnly={true}
          maxPhotos={3}
        />
        {errorMsg && (
          <p className="text-red-500 text-sm mt-4">{errorMsg}</p>
        )}
      </Card>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 md:static md:bg-transparent md:border-none md:p-0 mt-8 flex flex-col sm:flex-row gap-3">
        <Button variant="outline" onClick={() => navigate('/form/part2-4')} className="order-2 sm:order-1 sm:flex-1">
          Regresar
        </Button>
        <Button onClick={handleConfirm} className="order-1 sm:order-2 sm:flex-1">
          Confirmar Datos
        </Button>
      </div>
    </div>
  );
};