import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Card, Button } from '../components/ui';
import { EditableTable } from '../components/ui/EditableTable';
import { useFormContext, Ampliacion } from '../context/FormContext';

export const Part25 = () => {
  const navigate = useNavigate();
  const { data, updateNegocio } = useFormContext();
  const [errorMsg, setErrorMsg] = useState('');

  const tipoInversion = data.currentSocia.tipoInversion || 'Animal';

  const handleAddRow = () => {
    updateNegocio({
      ampliaciones: [...(data.currentNegocio.ampliaciones || []), { id: Date.now().toString(), producto: '', cantidadActual: 0, cantidadDespues: 0 }]
    });
  };

  const handleRemoveRow = (id: string) => {
    updateNegocio({
      ampliaciones: (data.currentNegocio.ampliaciones || []).filter(a => a.id !== id)
    });
  };

  const handleChange = (newData: Ampliacion[]) => {
    updateNegocio({ ampliaciones: newData });
  };

  const handlePhotoAction = (id: string) => {
    const fakePhotoUrl = `https://images.unsplash.com/photo-1596704017254-9b121068fb31?w=400&q=80&${Date.now()}`;
    const newData = (data.currentNegocio.ampliaciones || []).map(row => {
      if (row.id === id) {
        return { ...row, fotoUrl: fakePhotoUrl };
      }
      return row;
    });
    updateNegocio({ ampliaciones: newData });
  };

  const handleConfirm = () => {
    const ampliaciones = data.currentNegocio.ampliaciones || [];
    if (ampliaciones.length > 0) {
      const missingPhoto = ampliaciones.some(a => !a.fotoUrl);
      if (missingPhoto) {
        setErrorMsg('Debe tomar una fotografía para cada registro antes de confirmar.');
        return;
      }
    }
    setErrorMsg('');
    navigate('/form/business-confirmation');
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right-8 duration-300">
      <div className="space-y-2 mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Información del negocio existente {tipoInversion}</h2>
        <p className="text-slate-600">Detalle el inventario o cantidad antes y después de la ampliación.</p>
      </div>

      <Card className="p-4 md:p-6 mb-6">
        <EditableTable
          columns={[
            { key: 'producto', label: tipoInversion, type: 'text', placeholder: `Ej. ${tipoInversion === 'Animal' ? 'Vacas' : 'Maíz'}` },
            { key: 'cantidadActual', label: 'Cantidad actual', type: 'number', placeholder: '0' },
            { key: 'cantidadDespues', label: 'Cantidad después', type: 'number', placeholder: '0' }
          ]}
          data={data.currentNegocio.ampliaciones || []}
          onChange={handleChange}
          onAdd={handleAddRow}
          onRemove={handleRemoveRow}
          emptyText={`No hay registros de ${tipoInversion.toLowerCase()}.`}
          photoKey="fotoUrl"
          onPhotoAction={handlePhotoAction}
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