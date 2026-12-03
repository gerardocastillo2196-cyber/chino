import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router';
import { Card, Button } from '../components/ui';
import { useFormContext } from '../context/FormContext';
import { CheckCircle, Users, Eye, Home as HomeIcon } from 'lucide-react';
import confetti from 'canvas-confetti';

export const Confirmation = () => {
  const navigate = useNavigate();
  const { saveCurrentSocia, data } = useFormContext();
  const savedRef = useRef(false);

  useEffect(() => {
    // Show confetti
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#3b82f6', '#10b981', '#f59e0b']
    });

    // Guardar socia en el grupo una sola vez
    if (!savedRef.current) {
      saveCurrentSocia();
      savedRef.current = true;
    }
  }, [saveCurrentSocia]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-6 animate-in zoom-in duration-500">
      <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center">
        <CheckCircle size={40} />
      </div>
      
      <div className="text-center space-y-2 max-w-md">
        <h2 className="text-2xl md:text-3xl font-bold text-slate-900">¡Socia guardada!</h2>
        <p className="text-slate-600 text-lg">
          La información de la socia fue guardada correctamente en la base de datos de la Fundación.
        </p>
      </div>

      <Card className="p-6 md:p-8 w-full max-w-md space-y-4 mt-8">
        <Button 
          className="w-full text-left justify-start h-auto py-4" 
          onClick={() => navigate('/form/socia-info')}
        >
          <Users size={24} className="mr-3 text-blue-200" /> 
          <div>
            <div className="font-bold">Agregar otra socia al grupo</div>
            <div className="text-sm font-normal text-blue-100">Capturar formulario de otra persona</div>
          </div>
        </Button>

        <Button 
          variant="secondary" 
          className="w-full text-left justify-start h-auto py-4" 
          onClick={() => navigate(`/groups/${data.currentGroup?.id || 'current'}`)}
        >
          <Eye size={24} className="mr-3" /> 
          <div>
            <div className="font-bold">Ver grupo actual</div>
            <div className="text-sm font-normal text-slate-500">Revisar las socias registradas</div>
          </div>
        </Button>

        <Button 
          variant="outline" 
          className="w-full text-left justify-start h-auto py-4" 
          onClick={() => navigate('/')}
        >
          <HomeIcon size={24} className="mr-3 text-slate-400" /> 
          <div>
            <div className="font-bold">Volver al menú principal</div>
            <div className="text-sm font-normal text-slate-500">Ir a la pantalla de inicio</div>
          </div>
        </Button>
      </Card>
    </div>
  );
};