import React, { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { Card, Button } from '../components/ui';
import { PhotoUpload } from '../components/PhotoUpload';
import { YesNoQuestion } from '../components/YesNoQuestion';
import { useFormContext } from '../context/FormContext';

export const SociaFinalization = () => {
  const navigate = useNavigate();
  const { data, updateSocia } = useFormContext();
  const { currentSocia } = data;

  const totales = useMemo(() => {
    let inv = 0;
    let ins = 0;
    let otr = 0;
    (currentSocia.negocios || []).forEach(n => {
      inv += (n.inversiones || []).reduce((sum, i) => sum + (Number(i.costo) || 0), 0);
      ins += (n.insumos || []).reduce((sum, i) => sum + (Number(i.costo) || 0), 0);
      otr += (n.otrosGastos || []).reduce((sum, i) => sum + (Number(i.costo) || 0), 0);
    });
    return { inv, ins, otr, general: inv + ins + otr };
  }, [currentSocia.negocios]);

  const handleAddPhoto = () => {
    const fakePhotoUrl = `https://images.unsplash.com/photo-1568227451240-b3a1f66d4b4a?w=400&q=80&${Date.now()}`;
    updateSocia({ fotoAceptacion: fakePhotoUrl });
  };

  const isComplete = currentSocia.ganaDinero && currentSocia.residente && currentSocia.pagoAnterior && currentSocia.reuniones && currentSocia.fotoAceptacion;

  return (
    <div className="space-y-6 animate-in slide-in-from-right-8 duration-300">
      <div className="space-y-2 mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Finalización de Datos de la Socia</h2>
        <p className="text-slate-600">Responda a las preguntas finales y adjunte la aceptación de términos.</p>
      </div>

      <Card className="p-6 md:p-8 space-y-6 bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200">
        <h3 className="font-bold text-lg text-amber-900 mb-4 border-b border-amber-200 pb-2">Resumen Total de Negocios</h3>
        
        <div className="space-y-3">
          <div className="flex justify-between items-center text-amber-800">
            <span>Total de inversión</span>
            <span className="font-medium">Q {totales.inv.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center text-amber-800">
            <span>Total de compra de insumos</span>
            <span className="font-medium">Q {totales.ins.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center text-amber-800">
            <span>Total de otros gastos</span>
            <span className="font-medium">Q {totales.otr.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center py-3 border-t border-amber-200 mt-2 text-amber-900">
            <span className="font-bold text-xl">Total general del presupuesto</span>
            <span className="font-bold text-xl">Q {totales.general.toFixed(2)}</span>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        <YesNoQuestion
          label="Según la tabla de análisis de ganancia en efectivo, ¿la socia va a ganar dinero con el negocio para el cual solicita el crédito?"
          value={currentSocia.ganaDinero || ''}
          onChange={(val) => updateSocia({ ganaDinero: val })}
        />
        <YesNoQuestion
          label="¿Es residente de la comunidad?"
          value={currentSocia.residente || ''}
          onChange={(val) => updateSocia({ residente: val })}
        />
        <YesNoQuestion
          label="¿Ha pagado el crédito anterior?"
          value={currentSocia.pagoAnterior || ''}
          onChange={(val) => updateSocia({ pagoAnterior: val })}
        />
        <YesNoQuestion
          label="¿Ha participado en por lo menos 9 de las reuniones mensuales del banco?"
          value={currentSocia.reuniones || ''}
          onChange={(val) => updateSocia({ reuniones: val })}
        />
      </div>

      <Card className="p-6">
        <PhotoUpload 
          label="Documento de aceptación de términos y condiciones *"
          description={!currentSocia.fotoAceptacion ? "Fotografía obligatoria. Por favor tome una foto del documento firmado usando la cámara." : "✓ Documento adjunto correctamente."}
          fotos={currentSocia.fotoAceptacion ? [currentSocia.fotoAceptacion] : []}
          onAddPhoto={handleAddPhoto}
          onRemovePhoto={() => updateSocia({ fotoAceptacion: '' })}
          multiple={false}
          cameraOnly={true}
        />
        {!currentSocia.fotoAceptacion && (
          <p className="text-red-500 text-sm mt-4">El documento de aceptación de términos y condiciones es obligatorio.</p>
        )}
      </Card>

      <div className="pt-6 flex flex-col sm:flex-row gap-3">
        <Button variant="outline" onClick={() => navigate(-1)} className="order-2 sm:order-1 sm:flex-1">
          Regresar
        </Button>
        <Button 
          onClick={() => navigate('/form/summary')} 
          className="order-1 sm:order-2 sm:flex-1"
          disabled={!isComplete}
        >
          Guardar información de la socia
        </Button>
      </div>
    </div>
  );
};