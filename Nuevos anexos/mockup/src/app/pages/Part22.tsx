import React from 'react';
import { useNavigate } from 'react-router';
import { Card, Button } from '../components/ui';
import { EditableTable } from '../components/ui/EditableTable';
import { useFormContext, Gasto } from '../context/FormContext';

export const Part22 = () => {
  const navigate = useNavigate();
  const { data, updateNegocio } = useFormContext();

  const handleAdd = () => {
    updateNegocio({
      insumos: [...(data.currentNegocio.insumos || []), { id: Date.now().toString(), item: '', costo: 0 }]
    });
  };

  const handleRemove = (id: string) => {
    updateNegocio({
      insumos: (data.currentNegocio.insumos || []).filter(i => i.id !== id)
    });
  };

  const handleChange = (newData: Gasto[]) => {
    updateNegocio({ insumos: newData });
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right-8 duration-300">
      <div className="space-y-2 mb-6">
        <p className="text-sm font-medium text-blue-600">Paso 2 de 4</p>
        <h2 className="text-2xl font-bold text-slate-900">Costos de compra de insumos</h2>
        <p className="text-slate-600">Ingrese los materiales que se consumen en la producción (ej. Vacunas, Comida para animales, Semillas).</p>
      </div>

      <Card className="p-4 md:p-6">
        <EditableTable
          columns={[
            { key: 'item', label: 'Insumos', type: 'text', placeholder: 'Ej. Vacunas' },
            { key: 'costo', label: 'Costo', type: 'currency', placeholder: '0.00' }
          ]}
          data={data.currentNegocio.insumos || []}
          onChange={handleChange}
          onAdd={handleAdd}
          onRemove={handleRemove}
          emptyText="No hay costos de insumos registrados."
        />
      </Card>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 md:static md:bg-transparent md:border-none md:p-0 mt-8 flex flex-col sm:flex-row gap-3">
        <Button variant="outline" onClick={() => navigate('/form/part2-1')} className="order-2 sm:order-1 sm:flex-1">
          Regresar
        </Button>
        <Button onClick={() => navigate('/form/part2-3')} className="order-1 sm:order-2 sm:flex-1">
          Continuar
        </Button>
      </div>
    </div>
  );
};