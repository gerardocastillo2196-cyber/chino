import React from 'react';
import { useNavigate } from 'react-router';
import { Card, Button, Input } from '../components/ui';
import { useFormContext } from '../context/FormContext';

export const BusinessConfirmation = () => {
  const navigate = useNavigate();
  const { data, updateNegocio, saveCurrentNegocio } = useFormContext();
  const { currentNegocio, currentSocia } = data;

  const esAmpliacion = currentSocia.modalidadInversion === 'Ampliación';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentNegocio.queHaraDinero) return;
    if (esAmpliacion && !currentNegocio.cuantoTieneAntes) return;
    
    // Guardamos el negocio en el arreglo de negocios de la socia actual.
    saveCurrentNegocio();
    navigate('/form/socia-decision');
  };

  const isFormValid = !!currentNegocio.queHaraDinero && (!esAmpliacion || !!currentNegocio.cuantoTieneAntes);

  return (
    <div className="space-y-6 animate-in slide-in-from-right-8 duration-300">
      <div className="space-y-2 mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Confirmación de Datos</h2>
        <p className="text-slate-600">Responda a las siguientes preguntas antes de finalizar el negocio.</p>
      </div>

      <Card className="p-6 md:p-8 space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">¿Qué hará la socia con el dinero del crédito? *</label>
            <textarea
              className="w-full p-3 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[100px]"
              placeholder="Describa el propósito..."
              value={currentNegocio.queHaraDinero || ''}
              onChange={(e) => updateNegocio({ queHaraDinero: e.target.value })}
              required
            />
          </div>

          {esAmpliacion && (
            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700">Describir cuánto tiene antes del crédito *</label>
              <textarea
                className="w-full p-3 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Describa el estado actual..."
                value={currentNegocio.cuantoTieneAntes || ''}
                onChange={(e) => updateNegocio({ cuantoTieneAntes: e.target.value })}
                required
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-700">Observaciones</label>
            <textarea
              className="w-full p-3 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[80px]"
              placeholder="Observaciones adicionales..."
              value={currentNegocio.observaciones || ''}
              onChange={(e) => updateNegocio({ observaciones: e.target.value })}
            />
          </div>

          <div className="pt-6 flex flex-col sm:flex-row gap-3">
            <Button type="button" variant="outline" onClick={() => navigate(-1)} className="order-2 sm:order-1 sm:flex-1">
              Regresar
            </Button>
            <Button 
              type="submit" 
              className="order-1 sm:order-2 sm:flex-1"
              disabled={!isFormValid}
            >
              Finalizar Negocio
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};