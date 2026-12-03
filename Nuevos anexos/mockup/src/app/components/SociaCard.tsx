import React from 'react';
import { Card, Button } from './ui';
import { Eye } from 'lucide-react';

interface SociaCardProps {
  socia: {
    id: string;
    nombreCompleto: string;
    dpi: string;
    tipoInversion: string;
    negocios?: any[];
  };
  onViewDetail: () => void;
}

export const SociaCard: React.FC<SociaCardProps> = ({ socia, onViewDetail }) => {
  return (
    <Card className="p-4 hover:border-blue-300 transition-colors h-full flex flex-col justify-between">
      <div>
        <div className="flex justify-between items-start mb-3 gap-2">
          <div>
            <h4 className="font-bold text-slate-900 text-lg leading-tight">{socia.nombreCompleto}</h4>
            <p className="text-slate-500 text-sm mt-1">DPI: {socia.dpi}</p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700 whitespace-nowrap">
            {socia.tipoInversion}
          </span>
        </div>
      </div>
      
      <div className="flex justify-between items-center mt-4 pt-3 border-t border-slate-100">
        <div className="flex flex-col">
          <span className="text-sm font-medium text-slate-700">{socia.negocios?.length || 0} negocios</span>
          <span className="text-xs text-amber-600">Estado de captura: {(socia.negocios?.length || 0) > 0 ? 'En progreso' : 'Pendiente'}</span>
        </div>
        <Button size="sm" onClick={onViewDetail}>
          <Eye size={16} className="mr-2" /> Detalle
        </Button>
      </div>
    </Card>
  );
};