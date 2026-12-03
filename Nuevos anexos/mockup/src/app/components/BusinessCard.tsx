import React from 'react';
import { Card, Button } from './ui';
import { Eye } from 'lucide-react';

interface BusinessCardProps {
  negocio: {
    id: string;
    negocio: string;
    frecuencia: string;
    ingreso?: number;
    montoDestinado?: number;
  };
  onViewDetail?: () => void;
}

export const BusinessCard: React.FC<BusinessCardProps> = ({ negocio, onViewDetail }) => {
  return (
    <Card className="p-5 hover:border-amber-300 transition-colors border-l-4 border-l-amber-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h4 className="font-bold text-slate-900 text-lg leading-tight">{negocio.negocio}</h4>
            <span className="px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">Completado</span>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-600">
            <span>Ciclo: <span className="font-medium text-slate-900">{negocio.frecuencia}</span></span>
            <span>Ingreso: <span className="font-medium text-slate-900">Q {negocio.ingreso?.toFixed(2) || '0.00'}</span></span>
            <span>Presupuesto: <span className="font-medium text-slate-900">Q {negocio.montoDestinado?.toFixed(2) || 'N/A'}</span></span>
          </div>
        </div>
        {onViewDetail && (
          <Button variant="outline" size="sm" className="whitespace-nowrap" onClick={onViewDetail}>
            <Eye size={16} className="mr-2" /> Ver negocio
          </Button>
        )}
      </div>
    </Card>
  );
};