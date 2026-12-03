import React, { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { Card, Button } from '../components/ui';
import { useFormContext } from '../context/FormContext';
import { Calculator } from 'lucide-react';

export const Part24 = () => {
  const navigate = useNavigate();
  const { data } = useFormContext();

  const totalInversiones = useMemo(() => (data.currentNegocio.inversiones || []).reduce((sum, item) => sum + (Number(item.costo) || 0), 0), [data.currentNegocio.inversiones]);
  const totalInsumos = useMemo(() => (data.currentNegocio.insumos || []).reduce((sum, item) => sum + (Number(item.costo) || 0), 0), [data.currentNegocio.insumos]);
  const totalOtros = useMemo(() => (data.currentNegocio.otrosGastos || []).reduce((sum, item) => sum + (Number(item.costo) || 0), 0), [data.currentNegocio.otrosGastos]);
  
  const totalGeneral = totalInversiones + totalInsumos + totalOtros;

  return (
    <div className="space-y-6 animate-in slide-in-from-right-8 duration-300">
      <div className="space-y-2 mb-6">
        <p className="text-sm font-medium text-blue-600">Paso 4 de 4</p>
        <h2 className="text-2xl font-bold text-slate-900">Totales</h2>
        <p className="text-slate-600">Verifique el resumen del presupuesto de inversión.</p>
      </div>

      <Card className="p-6 md:p-8 space-y-6">
        <div className="flex items-center gap-3 text-blue-800 border-b border-slate-100 pb-4">
          <Calculator size={24} />
          <h3 className="font-bold text-lg">Resumen de costos</h3>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center py-2">
            <span className="text-slate-600">Total de inversión</span>
            <span className="font-medium text-lg">Q {totalInversiones.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-slate-600">Total de compra de insumos</span>
            <span className="font-medium text-lg">Q {totalInsumos.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-slate-600">Total de otros gastos</span>
            <span className="font-medium text-lg">Q {totalOtros.toFixed(2)}</span>
          </div>
          
          <div className="flex justify-between items-center py-4 border-t-2 border-slate-200 mt-4">
            <span className="font-bold text-xl text-slate-900">Total general</span>
            <span className="font-bold text-2xl text-blue-700">Q {totalGeneral.toFixed(2)}</span>
          </div>
        </div>
      </Card>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 md:static md:bg-transparent md:border-none md:p-0 mt-8 flex flex-col sm:flex-row gap-3">
        <Button variant="outline" onClick={() => navigate('/form/part2-3')} className="order-2 sm:order-1 sm:flex-1">
          Regresar
        </Button>
        <Button onClick={() => {
          if (data.currentSocia.modalidadInversion === 'Inicio') {
            navigate('/form/business-confirmation');
          } else {
            if (data.currentSocia.tipoInversion === 'Construcción') {
              navigate('/form/part2-6');
            } else {
              navigate('/form/part2-5');
            }
          }
        }} className="order-1 sm:order-2 sm:flex-1">
          Confirmar y Continuar
        </Button>
      </div>
    </div>
  );
};