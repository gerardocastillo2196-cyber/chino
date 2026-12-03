import React from 'react';
import { useNavigate } from 'react-router';
import { Card, Button } from '../components/ui';
import { CheckCircle, PlusCircle, CheckSquare, ArrowLeft } from 'lucide-react';

export const SociaDecision = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6 animate-in slide-in-from-right-8 duration-300 flex flex-col items-center justify-center min-h-[60vh]">
      <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-2">
        <CheckCircle size={32} />
      </div>
      
      <div className="text-center space-y-2 mb-6">
        <h2 className="text-2xl font-bold text-slate-900">¡Datos confirmados!</h2>
        <p className="text-slate-600 max-w-sm">La información del negocio fue confirmada correctamente.</p>
      </div>

      <Card className="p-6 md:p-8 w-full max-w-md space-y-4">
        <Button size="lg" className="w-full text-left justify-start h-auto py-4" onClick={() => navigate('/form/part1-intro')}>
          <PlusCircle size={24} className="mr-3" /> 
          <div>
            <div className="font-bold">Agregar otro negocio</div>
            <div className="text-sm font-normal text-blue-100">Registrar otro negocio a esta socia</div>
          </div>
        </Button>

        <Button variant="secondary" size="lg" className="w-full text-left justify-start h-auto py-4" onClick={() => navigate('/form/socia-finalization')}>
          <CheckSquare size={24} className="mr-3" /> 
          <div>
            <div className="font-bold">Finalizar datos de la socia</div>
            <div className="text-sm font-normal text-slate-500">Continuar a las preguntas finales</div>
          </div>
        </Button>

        <Button variant="outline" size="lg" className="w-full text-left justify-start h-auto py-4" onClick={() => navigate('/form/summary')}>
          <ArrowLeft size={24} className="mr-3" /> 
          <div>
            <div className="font-bold">Volver al resumen</div>
            <div className="text-sm font-normal text-slate-500">Ver información capturada</div>
          </div>
        </Button>
      </Card>
    </div>
  );
};