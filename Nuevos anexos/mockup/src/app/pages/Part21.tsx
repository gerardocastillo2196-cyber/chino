import React from 'react';
import { useNavigate } from 'react-router';
import { Card, Button } from '../components/ui';
import { EditableTable } from '../components/ui/EditableTable';
import { useFormContext, Gasto } from '../context/FormContext';

export const Part21 = () => {
  const navigate = useNavigate();
  const { data, updateNegocio } = useFormContext();

  const handleAdd = () => {
    updateNegocio({
      inversiones: [...(data.currentNegocio.inversiones || []), { id: Date.now().toString(), item: '', costo: 0 }]
    });
  };

  const handleRemove = (id: string) => {
    updateNegocio({
      inversiones: (data.currentNegocio.inversiones || []).filter(i => i.id !== id)
    });
  };

  const handleChange = (newData: Gasto[]) => {
    updateNegocio({ inversiones: newData });
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right-8 duration-300">
      <div className="space-y-2 mb-6">
        <p className="text-sm font-medium text-blue-600">Paso 1 de 4</p>
        <h2 className="text-2xl font-bold text-slate-900">Costos de Inversión</h2>
        <p className="text-slate-600">Ingrese los bienes duraderos o activos fijos que se adquirirán (ej. Galera, Máquina de ordeñar, Terreno).</p>
      </div>

      <Card className="p-4 md:p-6">
        <EditableTable
          columns={[
            { key: 'item', label: 'Inversión', type: 'text', placeholder: 'Ej. Galera' },
            { key: 'costo', label: 'Costo', type: 'currency', placeholder: '0.00' }
          ]}
          data={data.currentNegocio.inversiones || []}
          onChange={handleChange}
          onAdd={handleAdd}
          onRemove={handleRemove}
          emptyText="No hay costos de inversión registrados. Agregue una fila para comenzar."
        />
      </Card>

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 md:static md:bg-transparent md:border-none md:p-0 mt-8 flex flex-col sm:flex-row gap-3">
        <Button variant="outline" onClick={() => navigate('/form/part2-intro')} className="order-2 sm:order-1 sm:flex-1">
          Regresar
        </Button>
        <Button onClick={() => navigate('/form/part2-2')} className="order-1 sm:order-2 sm:flex-1">
          Continuar
        </Button>
      </div>
    </div>
  );
};
