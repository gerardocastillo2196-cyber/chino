import React from 'react';
import { useNavigate } from 'react-router';
import { Card, Button } from '../components/ui';
import { EditableTable } from '../components/ui/EditableTable';
import { useFormContext, Gasto } from '../context/FormContext';

export const Part23 = () => {
  const navigate = useNavigate();
  const { data, updateNegocio } = useFormContext();

  const handleAdd = () => {
    updateNegocio({
      otrosGastos: [...(data.currentNegocio.otrosGastos || []), { id: Date.now().toString(), item: '', costo: 0 }]
    });
  };

  const handleRemove = (id: string) => {
    updateNegocio({
      otrosGastos: (data.currentNegocio.otrosGastos || []).filter(i => i.id !== id)
    });
  };

  const handleChange = (newData: Gasto[]) => {
    updateNegocio({ otrosGastos: newData });
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right-8 duration-300">
      <div className="space-y-2 mb-6">
        <p className="text-sm font-medium text-blue-600">Paso 3 de 4</p>
        <h2 className="text-2xl font-bold text-slate-900">Otros gastos para la producción y venta</h2>
        <p className="text-slate-600">Ingrese cualquier otro gasto necesario (ej. Transporte, Alimentación del personal).</p>
      </div>

      <Card className="p-4 md:p-6">
        <EditableTable
          columns={[
            { key: 'item', label: 'Otros gastos', type: 'text', placeholder: 'Ej. Transporte' },
            { key: 'costo', label: 'Costo', type: 'currency', placeholder: '0.00' }
          ]}
          data={data.currentNegocio.otrosGastos || []}
          onChange={handleChange}
          onAdd={handleAdd}
          onRemove={handleRemove}
          emptyText="No hay otros gastos registrados."
        />
      </Card>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 md:static md:bg-transparent md:border-none md:p-0 mt-8 flex flex-col sm:flex-row gap-3">
        <Button variant="outline" onClick={() => navigate('/form/part2-2')} className="order-2 sm:order-1 sm:flex-1">
          Regresar
        </Button>
        <Button onClick={() => navigate('/form/part2-4')} className="order-1 sm:order-2 sm:flex-1">
          Continuar
        </Button>
      </div>
    </div>
  );
};