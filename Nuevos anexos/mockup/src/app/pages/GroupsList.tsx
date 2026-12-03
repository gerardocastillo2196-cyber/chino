import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Card, Button, Input } from '../components/ui';
import { Search, Eye, Plus, ArrowLeft } from 'lucide-react';
import { useFormContext } from '../context/FormContext';

export const GroupsList = () => {
  const navigate = useNavigate();
  const { data } = useFormContext();
  const [search, setSearch] = useState('');

  // Usamos los grupos guardados reales + un mock si está vacío
  const realGroups = data.gruposGuardados.map(g => ({
    id: g.id || '',
    banco: g.bancoComunal || '',
    comunidad: g.comunidad || '',
    fecha: g.fecha || new Date().toLocaleDateString(),
    socias: (g.socias || []).length,
    estado: 'En proceso',
    depto: g.departamento || '',
    muni: g.municipio || ''
  }));

  // Agregamos el currentGroup actual si existe y tiene info
  if (data.currentGroup?.bancoComunal && !realGroups.find(g => g.id === data.currentGroup.id)) {
    realGroups.push({
      id: data.currentGroup.id || 'current',
      banco: data.currentGroup.bancoComunal || '',
      comunidad: data.currentGroup.comunidad || '',
      fecha: data.currentGroup.fecha || new Date().toLocaleDateString(),
      socias: (data.currentGroup.socias || []).length,
      estado: 'En proceso',
      depto: data.currentGroup.departamento || '',
      muni: data.currentGroup.municipio || ''
    });
  }

  const mockGroups = [
    { id: 'm1', banco: 'Las Margaritas', comunidad: 'Chimaltenango', depto: 'Chimaltenango', muni: 'Chimaltenango', fecha: '20/05/2026', socias: 12, estado: 'Completado' },
    { id: 'm2', banco: 'Mujeres Emprendedoras', comunidad: 'San Juan', depto: 'Guatemala', muni: 'San Juan Sacatepéquez', fecha: '22/05/2026', socias: 8, estado: 'En proceso' },
  ];

  const allGroups = [...realGroups, ...mockGroups];

  const filteredGroups = allGroups.filter(g => 
    g.banco.toLowerCase().includes(search.toLowerCase()) || 
    g.comunidad.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-slate-900">Grupos Existentes</h2>
        <p className="text-slate-500">Busque y seleccione un grupo para ver su detalle.</p>
      </div>

      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Search size={20} className="text-slate-400" />
        </div>
        <Input 
          className="pl-10 h-14 text-lg" 
          placeholder="Buscar por banco comunal o comunidad..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        {filteredGroups.map(group => (
          <Card key={group.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-blue-300 transition-colors">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-lg font-bold text-slate-900">{group.banco}</h3>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${group.estado === 'Completado' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                  {group.estado}
                </span>
              </div>
              <p className="text-slate-600 font-medium">{group.comunidad}, {group.muni}, {group.depto}</p>
              <div className="flex items-center gap-4 mt-2 text-sm text-slate-500">
                <span>Creado: {group.fecha}</span>
                <span>•</span>
                <span>{group.socias} Socias</span>
              </div>
            </div>
            
            <div className="flex items-center gap-3 mt-2 md:mt-0 pt-4 md:pt-0 border-t border-slate-100 md:border-none">
              <Button size="sm" className="flex-1 md:flex-none" onClick={() => navigate(`/groups/${group.id}`)}>
                <Eye size={18} className="mr-2" /> Ver detalle
              </Button>
            </div>
          </Card>
        ))}
        {filteredGroups.length === 0 && (
          <div className="text-center p-12 text-slate-500 bg-white rounded-xl border border-slate-200">
            No se encontraron grupos que coincidan con la búsqueda.
          </div>
        )}
      </div>

      <div className="pt-4">
        <Button variant="ghost" onClick={() => navigate('/')}>
          <ArrowLeft size={20} className="mr-2" /> Volver al menú
        </Button>
      </div>
    </div>
  );
};