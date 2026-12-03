import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { Card, Button, Input } from '../components/ui';
import { useFormContext } from '../context/FormContext';
import { Clock, Calendar } from 'lucide-react';

const DEPARTAMENTOS = [
  'Alta Verapaz', 'Baja Verapaz', 'Chimaltenango', 'Chiquimula', 'El Progreso', 'Escuintla', 
  'Guatemala', 'Huehuetenango', 'Izabal', 'Jalapa', 'Jutiapa', 'Petén', 'Quetzaltenango', 
  'Quiché', 'Retalhuleu', 'Sacatepéquez', 'San Marcos', 'Santa Rosa', 'Sololá', 'Suchitepéquez', 
  'Totonicapán', 'Zacapa'
];

const MUNICIPIOS_POR_DEPTO: Record<string, string[]> = {
  'Guatemala': ['Guatemala', 'Mixco', 'Villa Nueva', 'San Miguel Petapa', 'San Juan Sacatepéquez'],
  'Chimaltenango': ['Chimaltenango', 'San José Poaquil', 'San Martín Jilotepeque', 'Comalapa'],
  // Add fallback or all, keeping it simple for mock:
};

const getMunicipios = (depto: string) => {
  if (MUNICIPIOS_POR_DEPTO[depto]) return MUNICIPIOS_POR_DEPTO[depto];
  if (!depto) return [];
  return [`Municipio 1 de ${depto}`, `Municipio 2 de ${depto}`];
};

export const NewGroup = () => {
  const navigate = useNavigate();
  const { data, updateGroup } = useFormContext();
  const { currentGroup } = data;
  
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  useEffect(() => {
    const now = new Date();
    const d = now.toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const t = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    setDate(d);
    setTime(t);
    if (!currentGroup.fecha) {
      updateGroup({ fecha: d, hora: t });
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentGroup.bancoComunal || !currentGroup.comunidad || !currentGroup.departamento || !currentGroup.municipio) return;
    
    // Si no está en gruposGuardados, podríamos agregarlo, pero usaremos el store general para simplificar
    navigate('/form/socia-info');
  };

  const municipios = getMunicipios(currentGroup.departamento || '');

  return (
    <div className="space-y-6 animate-in slide-in-from-right-8 duration-300">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-slate-900">Ingreso de Nuevo Grupo</h2>
        <p className="text-slate-500">Complete los datos de la comunidad para iniciar el formulario.</p>
      </div>

      <Card className="p-6 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center gap-4 mb-8 pb-6 border-b border-slate-100">
          <div className="flex items-center text-slate-600 bg-slate-100 px-4 py-2 rounded-lg">
            <Calendar size={18} className="mr-2 text-blue-600" />
            <span className="capitalize">{date}</span>
          </div>
          <div className="flex items-center text-slate-600 bg-slate-100 px-4 py-2 rounded-lg">
            <Clock size={18} className="mr-2 text-blue-600" />
            <span>{time}</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <Input
              label="Nombre de Sociedad Comunitaria"
              placeholder="Ej. Mujeres Emprendedoras"
              value={currentGroup.bancoComunal || ''}
              onChange={(e) => updateGroup({ bancoComunal: e.target.value })}
              required
            />
            
            <Input
              label="Comunidad"
              placeholder="Ej. San Juan Sacatepéquez"
              value={currentGroup.comunidad || ''}
              onChange={(e) => updateGroup({ comunidad: e.target.value })}
              required
            />

            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-700">Departamento <span className="text-red-500">*</span></label>
              <select 
                className="w-full h-11 px-3 py-2 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={currentGroup.departamento || ''}
                onChange={(e) => {
                  updateGroup({ departamento: e.target.value, municipio: '' });
                }}
                required
              >
                <option value="" disabled>Seleccione un departamento...</option>
                {DEPARTAMENTOS.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div className={`space-y-1 ${!currentGroup.departamento ? 'opacity-50' : ''}`}>
              <label className="block text-sm font-medium text-slate-700">Municipio <span className="text-red-500">*</span></label>
              <select 
                className="w-full h-11 px-3 py-2 bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 disabled:cursor-not-allowed"
                value={currentGroup.municipio || ''}
                onChange={(e) => updateGroup({ municipio: e.target.value })}
                required
                disabled={!currentGroup.departamento}
              >
                <option value="" disabled>Seleccione un municipio...</option>
                {municipios.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              {!currentGroup.departamento && (
                <p className="text-xs text-amber-600 mt-1">Seleccione un departamento primero para habilitar los municipios.</p>
              )}
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row gap-3">
            <Button type="button" variant="outline" onClick={() => navigate('/')} className="order-2 sm:order-1 sm:flex-1">
              Cancelar
            </Button>
            <Button type="submit" className="order-1 sm:order-2 sm:flex-1" disabled={!currentGroup.bancoComunal || !currentGroup.comunidad || !currentGroup.departamento || !currentGroup.municipio}>
              Continuar
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};