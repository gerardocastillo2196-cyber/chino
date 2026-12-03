import React from 'react';
import { useNavigate } from 'react-router';
import { Card, Button, Input } from '../components/ui';
import { useFormContext } from '../context/FormContext';

export const Part1Form = () => {
  const navigate = useNavigate();
  const { data, updateNegocio } = useFormContext();
  const { currentNegocio } = data;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentNegocio.negocio || !currentNegocio.frecuencia || !currentNegocio.ingreso) return;
    navigate('/form/part2-intro');
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right-8 duration-300">
      <div className="space-y-2 mb-6">
        <p className="text-sm font-medium text-blue-600">Parte 1 de 2</p>
        <h2 className="text-2xl font-bold text-slate-900">Registro del Negocio</h2>
        <p className="text-slate-600">Ingrese los datos principales del negocio para el cual solicita el crédito.</p>
      </div>

      <Card className="p-6 md:p-8 space-y-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Nombre del Negocio"
            placeholder="Ej. Venta de ropa, Crianza de cerdos"
            value={currentNegocio.negocio || ''}
            onChange={(e) => updateNegocio({ negocio: e.target.value })}
            required
          />

          <div>
            <Input
              label="¿Cada cuánto vende el producto?"
              placeholder="Ej. cada semana"
              value={currentNegocio.frecuencia || ''}
              onChange={(e) => updateNegocio({ frecuencia: e.target.value })}
              required
            />
            <p className="text-sm text-slate-500 mt-1">Ejemplo: cada semana, cada mes, cada dos meses, después de 6 meses, etc.</p>
          </div>

          <Input
            label="¿Cuánto es el ingreso de cada venta?"
            placeholder="0.00"
            type="number"
            prefixText="Q"
            value={currentNegocio.ingreso?.toString() || ''}
            onChange={(e) => updateNegocio({ ingreso: parseFloat(e.target.value) || 0 })}
            required
          />

          <div className="pt-6 flex flex-col sm:flex-row gap-3">
            <Button type="button" variant="outline" onClick={() => navigate('/form/part1-intro')} className="order-2 sm:order-1 sm:flex-1">
              Regresar
            </Button>
            <Button 
              type="submit" 
              className="order-1 sm:order-2 sm:flex-1"
              disabled={!currentNegocio.negocio || !currentNegocio.frecuencia || !currentNegocio.ingreso}
            >
              Continuar
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};