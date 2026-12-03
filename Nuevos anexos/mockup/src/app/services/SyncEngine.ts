import { SociedadComunitariaData } from '../context/FormContext';

export type SyncResult = {
  success: boolean;
  message: string;
  sociedadesSincronizadas?: number;
  error?: string;
};

// Generador de UUID v4 seguro para entorno web/móvil
export const generateUUID = (): string => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

export const syncSociedadesWithServer = async (
  sociedades: SociedadComunitariaData[],
  accessToken: string,
  onProgress?: (msg: string) => void
): Promise<SyncResult> => {
  const pendientes = sociedades.filter((s) => s.syncStatus === 'READY_TO_SYNC' || s.syncStatus === 'DRAFT');

  if (pendientes.length === 0) {
    return { success: true, message: 'No hay registros pendientes de sincronización.', sociedadesSincronizadas: 0 };
  }

  onProgress?.(`Preparando ${pendientes.length} sociedad(es) para envío...`);

  // Transformar estructura local al payload del backend en Rust
  const batchPayload = {
    device_id: 'ANDROID-FIELD-DEVICE-LOCAL',
    app_version: '1.0.0-mvp',
    sociedades: pendientes.map((soc) => ({
      id: soc.id.startsWith('soc-') ? generateUUID() : soc.id,
      municipio_id: soc.municipioId || 1, // Por defecto Santa Cruz del Quiché si no fue elegido
      nombre_sociedad: soc.nombreSociedad,
      comunidad: soc.comunidad || 'Comunidad General',
      fecha_visita: soc.fecha || new Date().toISOString().split('T')[0],
      hora_visita: soc.hora || '10:00:00',
      socias: soc.socias.map((s) => ({
        id: s.id.startsWith('socia-') ? generateUUID() : s.id,
        nombre_completo: s.nombreCompleto,
        dpi: s.dpi,
        edad: parseInt(s.edad, 10) || 30,
        direccion: s.direccion || 'Domicilio conocido',
        telefono: s.telefono || '00000000',
        modalidad_inversion: s.modalidadInversion?.toUpperCase() === 'INICIO' ? 'INICIO' : 'AMPLIACION',
        tipo_inversion: s.tipoInversion?.toUpperCase() === 'CONSTRUCCION' ? 'CONSTRUCCION' : s.tipoInversion?.toUpperCase() === 'CULTIVO' ? 'CULTIVO' : 'ANIMAL',
        negocios: s.negocios.map((n) => ({
          id: n.id.startsWith('neg-') ? generateUUID() : n.id,
          nombre_negocio: n.negocio,
          frecuencia_venta: n.frecuencia || 'Mensual',
          ingreso_por_venta: Number(n.ingreso) || 0,
          tiene_negocio_existente: !!n.tieneNegocioExistente,
          que_hara_dinero: n.queHaraDinero || '',
          cuanto_tiene_antes: n.cuantoTieneAntes || '',
          monto_destinado: Number(n.montoDestinado) || 0,
          observaciones: n.observaciones || '',
          gastos: [
            ...n.inversiones.map((inv) => ({
              id: generateUUID(),
              tipo_categoria: 'INVERSION_A',
              item_descripcion: inv.item,
              costo: Number(inv.costo) || 0,
            })),
            ...n.insumos.map((ins) => ({
              id: generateUUID(),
              tipo_categoria: 'INSUMO_B',
              item_descripcion: ins.item,
              costo: Number(ins.costo) || 0,
            })),
            ...n.otrosGastos.map((otr) => ({
              id: generateUUID(),
              tipo_categoria: 'OTRO_C',
              item_descripcion: otr.item,
              costo: Number(otr.costo) || 0,
            })),
          ],
          ampliaciones: n.ampliaciones.map((amp) => ({
            id: generateUUID(),
            producto_rubro: amp.producto,
            cantidad_actual: Number(amp.cantidadActual) || 0,
            cantidad_despues: Number(amp.cantidadDespues) || 0,
            foto_hash: amp.fotoHash || 'hash_evidencia_local',
          })),
          construccion: n.construccion.descripcion
            ? {
              id: generateUUID(),
              descripcion: n.construccion.descripcion,
              ubicacion: n.construccion.ubicacion,
              capacidad_animales: n.construccion.animalesDespues,
            }
            : null,
        })),
        evaluacion: {
          id: generateUUID(),
          gana_dinero: s.ganaDinero === 'si',
          residente_comunidad: s.residente === 'si',
          pago_anterior: s.pagoAnterior === 'si',
          asistio_reuniones: s.reuniones === 'si',
          foto_aceptacion_hash: 'hash_foto_terminos_firmados',
        },
      })),
    })),
  };

  try {
    onProgress?.('Enviando paquete seguro a http://localhost:8082/api/v1/sync/batch...');
    const response = await fetch('http://localhost:8082/api/v1/sync/batch', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(batchPayload),
    });

    if (!response.ok) {
      const err = await response.text();
      return { success: false, message: 'Fallo al sincronizar con el servidor.', error: err };
    }

    const data = await response.json();
    return {
      success: true,
      message: `¡Sincronización exitosa! Procesadas ${data.sociedades_procesadas} sociedades, ${data.socias_procesadas} socias y ${data.negocios_procesados} negocios.`,
      sociedadesSincronizadas: data.sociedades_procesadas,
    };
  } catch (e: any) {
    return {
      success: false,
      message: 'No se pudo contactar al servidor. Los datos se mantendrán protegidos en almacenamiento local.',
      error: e.message,
    };
  }
};
