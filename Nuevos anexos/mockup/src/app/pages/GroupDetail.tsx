import React from 'react';
import { useNavigate, useParams } from 'react-router';
import { Card, Button } from '../components/ui';
import { useFormContext } from '../context/FormContext';
import { SociaCard } from '../components/SociaCard';
import { ArrowLeft, Users, PlusCircle, Eye } from 'lucide-react';

export const GroupDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { data } = useFormContext();

  const group = data.gruposGuardados.find(g => g.id === id) ||
    (id === 'current' || id === data.currentGroup?.id ? data.currentGroup : null) || {
    id: id || 'm1',
    bancoComunal: 'Grupo Demo',
    comunidad: 'Comunidad Demo',
    departamento: 'Guatemala',
    municipio: 'Guatemala',
    fecha: '20/05/2026',
    socias: [
      { id: 's1', nombreCompleto: 'María López', dpi: '1234', tipoInversion: 'Comercio', negocios: [] }
    ]
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate('/groups')} className="text-slate-500">
          <ArrowLeft size={20} />
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Detalle del Grupo</h2>
          <p className="text-slate-500">{group.bancoComunal}</p>
        </div>
      </div>

      <Card className="p-6 bg-slate-50 border-slate-200">
        <h3 className="font-bold text-lg text-slate-800 mb-4 pb-2 border-b border-slate-200">Datos generales</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <div><p className="text-slate-500">Banco Comunal</p><p className="font-medium">{group.bancoComunal}</p></div>
          <div><p className="text-slate-500">Comunidad</p><p className="font-medium">{group.comunidad}</p></div>
          <div><p className="text-slate-500">Departamento</p><p className="font-medium">{group.departamento}</p></div>
          <div><p className="text-slate-500">Municipio</p><p className="font-medium">{group.municipio}</p></div>
          <div><p className="text-slate-500">Fecha de creación</p><p className="font-medium">{group.fecha}</p></div>
          <div><p className="text-slate-500">Cantidad de socias</p><p className="font-medium">{(group.socias || []).length}</p></div>
        </div>
      </Card>

      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-xl text-slate-800 flex items-center gap-2">
            <Users size={20} className="text-blue-600" /> Socias Registradas
          </h3>
          <Button size="sm" variant="outline" onClick={() => navigate('/form/socia-info')}>
            <PlusCircle size={16} className="mr-2" /> Agregar Socia
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(group.socias || []).map((socia: any) => (
            <SociaCard
              key={socia.id}
              socia={socia}
              onViewDetail={() => navigate(`/socias/${socia.id}`)}
            />
          ))}
          {(!group.socias || group.socias.length === 0) && (
            <div className="col-span-full text-center p-8 text-slate-500 bg-white rounded-xl border border-slate-200">
              No hay socias registradas en este grupo.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};