import React from 'react';
import { useNavigate } from 'react-router';
import { Card, Button, Input } from '../components/ui';
import { useFormContext } from '../context/FormContext';

export const SociaInfo = () => {
  const navigate = useNavigate();
  const { data, updateSocia } = useFormContext();
  const { currentSocia } = data;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentSocia.nombreCompleto || !currentSocia.dpi || !currentSocia.modalidadInversion || !currentSocia.tipoInversion) return;
    navigate('/form/part1-intro');
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right-8 duration-300">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-slate-900">Información de la Socia</h2>
        <p className="text-slate-500">Capture los datos personales de la socia entrevistada.</p>
      </div>

      <Card className="p-6 md:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <Input
              label="Nombre completo *"
              placeholder="Ej. María López"
              value={currentSocia.nombreCompleto || ''}
              onChange={(e) => updateSocia({ nombreCompleto: e.target.value })}
              required
            />
            
            <Input
              label="DPI *"
              placeholder="0000 00000 0000"
              type="text"
              value={currentSocia.dpi || ''}
              onChange={(e) => {
                // simple numbers only filter
                const val = e.target.value.replace(/\D/g, '');
                updateSocia({ dpi: val });
              }}
              required
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-sm font-medium text-slate-700">Modalidad de inversión *</label>
                <select 
                  className="w-full h-11 px-3 py-2 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={currentSocia.modalidadInversion || ''}
                  onChange={(e) => updateSocia({ modalidadInversion: e.target.value })}
                  required
                >
                  <option value="" disabled>Seleccione...</option>
                  <option value="Inicio">Inicio</option>
                  <option value="Ampliación">Ampliación</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-sm font-medium text-slate-700">Tipo de inversión *</label>
                <select 
                  className="w-full h-11 px-3 py-2 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={currentSocia.tipoInversion || ''}
                  onChange={(e) => updateSocia({ tipoInversion: e.target.value })}
                  required
                >
                  <option value="" disabled>Seleccione...</option>
                  <option value="Construcción">Construcción</option>
                  <option value="Animal">Animal</option>
                  <option value="Cultivo">Cultivo</option>
                </select>
              </div>
            </div>

            <Input
              label="Edad"
              placeholder="Ej. 35"
              type="number"
              value={currentSocia.edad || ''}
              onChange={(e) => updateSocia({ edad: e.target.value })}
            />

            <Input
              label="Dirección"
              placeholder="Ej. 4ta calle, zona 1"
              value={currentSocia.direccion || ''}
              onChange={(e) => updateSocia({ direccion: e.target.value })}
            />

            <Input
              label="Teléfono"
              placeholder="Ej. 5555-5555"
              value={currentSocia.telefono || ''}
              onChange={(e) => updateSocia({ telefono: e.target.value })}
            />
          </div>

          <div className="pt-6 flex flex-col sm:flex-row gap-3">
            <Button type="button" variant="outline" onClick={() => navigate('/new-group')} className="order-2 sm:order-1 sm:flex-1">
              Regresar
            </Button>
            <Button type="submit" className="order-1 sm:order-2 sm:flex-1" disabled={!currentSocia.nombreCompleto || !currentSocia.dpi || !currentSocia.modalidadInversion || !currentSocia.tipoInversion}>
              Continuar
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
