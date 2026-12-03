import React, { useMemo } from 'react';
import { useNavigate } from 'react-router';
import { Card, Button } from '../components/ui';
import { useFormContext } from '../context/FormContext';
import { Edit2, CheckCircle } from 'lucide-react';

export const Summary = () => {
  const navigate = useNavigate();
  const { data } = useFormContext();
  const { currentGroup, currentSocia } = data;

  const totalGeneralAccumulado = useMemo(() => {
    let t = 0;
    (currentSocia.negocios || []).forEach(n => {
      t += (n.inversiones || []).reduce((sum, i) => sum + (Number(i.costo) || 0), 0);
      t += (n.insumos || []).reduce((sum, i) => sum + (Number(i.costo) || 0), 0);
      t += (n.otrosGastos || []).reduce((sum, i) => sum + (Number(i.costo) || 0), 0);
    });
    return t;
  }, [currentSocia.negocios]);

  const renderSection = (title: string, onEdit: () => void, children: React.ReactNode) => (
    <Card className="p-4 md:p-6 mb-4 border-l-4 border-l-blue-500">
      <div className="flex justify-between items-center mb-4 pb-2 border-b border-slate-100">
        <h3 className="font-bold text-lg text-slate-800">{title}</h3>
        <Button variant="ghost" size="sm" onClick={onEdit} className="text-blue-600">
          <Edit2 size={16} className="mr-1" /> Editar
        </Button>
      </div>
      {children}
    </Card>
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-20 md:pb-0">
      <div className="space-y-2 mb-6">
        <h2 className="text-2xl font-bold text-slate-900">Resumen Final</h2>
        <p className="text-slate-600">Revise la información de la socia antes de confirmar y guardar.</p>
      </div>

      {renderSection("Datos del grupo", () => navigate('/new-group'), (
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-500">Banco Comunal</p>
            <p className="font-medium text-slate-900">{currentGroup.bancoComunal || 'N/A'}</p>
          </div>
          <div>
            <p className="text-slate-500">Comunidad</p>
            <p className="font-medium text-slate-900">{currentGroup.comunidad || 'N/A'}</p>
          </div>
          <div>
            <p className="text-slate-500">Departamento</p>
            <p className="font-medium text-slate-900">{currentGroup.departamento || 'N/A'}</p>
          </div>
          <div>
            <p className="text-slate-500">Municipio</p>
            <p className="font-medium text-slate-900">{currentGroup.municipio || 'N/A'}</p>
          </div>
        </div>
      ))}

      {renderSection("Información personal de la socia", () => navigate('/form/socia-info'), (
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="col-span-2 sm:col-span-1">
            <p className="text-slate-500">Nombre completo</p>
            <p className="font-medium text-slate-900">{currentSocia.nombreCompleto || 'N/A'}</p>
          </div>
          <div>
            <p className="text-slate-500">Modalidad de inversión</p>
            <p className="font-medium text-slate-900">{currentSocia.modalidadInversion || 'N/A'}</p>
          </div>
          <div>
            <p className="text-slate-500">DPI</p>
            <p className="font-medium text-slate-900">{currentSocia.dpi || 'N/A'}</p>
          </div>
          <div>
            <p className="text-slate-500">Tipo de inversión</p>
            <p className="font-medium text-slate-900">{currentSocia.tipoInversion || 'N/A'}</p>
          </div>
          <div>
            <p className="text-slate-500">Teléfono</p>
            <p className="font-medium text-slate-900">{currentSocia.telefono || 'N/A'}</p>
          </div>
        </div>
      ))}

      {renderSection("Negocios registrados", () => navigate('/form/socia-decision'), (
        <div className="space-y-4">
          {(currentSocia.negocios || []).length > 0 ? (currentSocia.negocios || []).map((n, idx) => (
            <div key={idx} className="bg-slate-50 p-4 rounded-lg border border-slate-100">
              <h4 className="font-bold text-slate-900 mb-2">{n.negocio} <span className="text-sm font-normal text-slate-500">({n.frecuencia})</span></h4>

              <div className="grid grid-cols-1 gap-2 text-sm mb-3">
                <div className="text-slate-600">Ingreso: <span className="font-medium text-slate-900">Q {n.ingreso?.toFixed(2)}</span></div>
              </div>

              <div className="text-xs text-slate-500 italic mb-2">"{n.queHaraDinero}"</div>

              {n.fotos && n.fotos.length > 0 && (
                <div className="flex gap-2 mt-2">
                  {n.fotos.map((f, i) => <img key={i} src={f} className="w-12 h-12 rounded object-cover" alt="foto" />)}
                </div>
              )}
            </div>
          )) : <p className="text-sm text-slate-500 italic">No hay negocios registrados.</p>}

          <div className="flex justify-between items-center p-3 bg-blue-50 text-blue-900 rounded-md font-bold">
            <span>Total acumulado de presupuesto</span>
            <span className="text-xl">Q {totalGeneralAccumulado.toFixed(2)}</span>
          </div>
        </div>
      ))}

      {renderSection("Respuestas de finalización", () => navigate('/form/socia-finalization'), (
        <div className="space-y-3 text-sm">
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <span className="text-slate-600 pr-4">Va a ganar dinero con el negocio:</span>
            <span className={`font-bold px-2 py-1 rounded ${currentSocia.ganaDinero === 'Sí' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{currentSocia.ganaDinero || 'N/A'}</span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <span className="text-slate-600 pr-4">Es residente de la comunidad:</span>
            <span className={`font-bold px-2 py-1 rounded ${currentSocia.residente === 'Sí' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{currentSocia.residente || 'N/A'}</span>
          </div>
          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
            <span className="text-slate-600 pr-4">Ha pagado crédito anterior:</span>
            <span className={`font-bold px-2 py-1 rounded ${currentSocia.pagoAnterior === 'Sí' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{currentSocia.pagoAnterior || 'N/A'}</span>
          </div>

          {currentSocia.fotoAceptacion && (
            <div className="pt-2">
              <span className="block text-slate-600 mb-2">Documento de aceptación:</span>
              <img src={currentSocia.fotoAceptacion} className="h-24 rounded border" alt="Aceptación" />
            </div>
          )}
        </div>
      ))}

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 md:static md:bg-transparent md:border-none md:p-0 mt-8 flex flex-col sm:flex-row gap-3 z-10">
        <Button variant="outline" onClick={() => navigate('/form/socia-finalization')} className="order-2 sm:order-1 sm:flex-1">
          Regresar
        </Button>
        <Button onClick={() => navigate('/form/confirmation')} className="order-1 sm:order-2 sm:flex-1 shadow-lg md:shadow-none">
          <CheckCircle size={20} className="mr-2" /> Confirmar información
        </Button>
      </div>
    </div>
  );
};