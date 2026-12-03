import React from 'react';
import { useNavigate, useParams } from 'react-router';
import { Card, Button } from '../components/ui';
import { useFormContext } from '../context/FormContext';
import { BusinessCard } from '../components/BusinessCard';
import { ArrowLeft, Store, Edit, PlusCircle, Eye } from 'lucide-react';

export const SociaDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { data } = useFormContext();

  // Find the socia inside the groups
  let socia: any = null;
  const allGroupsToSearch = [...data.gruposGuardados, data.currentGroup].filter(Boolean);
  
  for (const g of allGroupsToSearch) {
    const s = g.socias?.find((soc: any) => soc.id === id);
    if (s) {
      socia = s;
      break;
    }
  }

  // Fallback if not found
  if (!socia) {
    socia = {
      id: id,
      nombreCompleto: 'María López Demo',
      dpi: '1234567890101',
      tipoInversion: 'Cultivo',
      edad: '35',
      direccion: 'Ciudad',
      telefono: '5555-5555',
      negocios: [
        { id: 'n1', negocio: 'Venta de Maíz', frecuencia: 'Cada mes', ingreso: 1500, montoDestinado: 5000 }
      ]
    };
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="text-slate-500">
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Detalle de la Socia</h2>
          <p className="text-slate-500">{socia.nombreCompleto}</p>
        </div>
      </div>

      <Card className="p-6 bg-slate-50 border-slate-200 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4">
          <Button variant="outline" size="sm">
            <Edit size={16} className="mr-2" /> Editar
          </Button>
        </div>
        <h3 className="font-bold text-lg text-slate-800 mb-4 pb-2 border-b border-slate-200">Información Personal</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div><p className="text-slate-500">Nombre completo</p><p className="font-medium">{socia.nombreCompleto}</p></div>
          <div><p className="text-slate-500">DPI</p><p className="font-medium">{socia.dpi}</p></div>
          <div><p className="text-slate-500">Tipo de inversión</p><p className="font-medium">{socia.tipoInversion}</p></div>
          <div><p className="text-slate-500">Edad</p><p className="font-medium">{socia.edad || 'N/A'}</p></div>
          <div className="col-span-2"><p className="text-slate-500">Dirección</p><p className="font-medium">{socia.direccion || 'N/A'}</p></div>
          <div><p className="text-slate-500">Teléfono</p><p className="font-medium">{socia.telefono || 'N/A'}</p></div>
        </div>
      </Card>

      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-xl text-slate-800 flex items-center gap-2">
            <Store size={20} className="text-amber-600" /> Negocios Asociados
          </h3>
          <Button size="sm" onClick={() => navigate('/form/part1-intro')}>
            <PlusCircle size={16} className="mr-2" /> Agregar Negocio
          </Button>
        </div>

        <div className="space-y-4">
          {(socia.negocios || []).map((negocio: any) => (
            <BusinessCard 
              key={negocio.id}
              negocio={negocio}
              onViewDetail={() => {}}
            />
          ))}
          {(!socia.negocios || socia.negocios.length === 0) && (
            <div className="text-center p-8 text-slate-500 bg-white rounded-xl border border-slate-200">
              No hay negocios registrados para esta socia.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};