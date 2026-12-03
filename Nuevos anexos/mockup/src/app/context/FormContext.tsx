import React, { createContext, useContext, useState, useEffect } from 'react';

export type Gasto = {
  id: string;
  item: string;
  costo: number;
  tipo_categoria?: 'INVERSION_A' | 'INSUMO_B' | 'OTRO_C';
};

export type Ampliacion = {
  id: string;
  producto: string;
  cantidadActual: number;
  cantidadDespues: number;
  fotoUrl?: string;
  fotoHash?: string;
};

export type NegocioData = {
  id: string;
  // Part 1: Giro y ciclo
  negocio: string;
  frecuencia: string;
  ingreso: number;
  // Part 2: Presupuestos
  inversiones: Gasto[];
  insumos: Gasto[];
  otrosGastos: Gasto[];
  tieneNegocioExistente: boolean;
  ampliaciones: Ampliacion[];
  construccion: {
    descripcion: string;
    ubicacion: string;
    animalesDespues: string;
  };
  fotos: string[];
  // Confirmación del negocio
  queHaraDinero: string;
  cuantoTieneAntes: string;
  montoDestinado: number | '';
  observaciones: string;
};

export type SociaData = {
  id: string;
  nombreCompleto: string;
  dpi: string;
  modalidadInversion: 'INICIO' | 'AMPLIACION' | string;
  tipoInversion: 'CONSTRUCCION' | 'ANIMAL' | 'CULTIVO' | string;
  edad: string;
  direccion: string;
  telefono: string;
  negocios: NegocioData[];
  
  // Finalización y checklist de viabilidad
  ganaDinero: string;
  residente: string;
  pagoAnterior: string;
  reuniones: string;
  fotoAceptacion: string;
  dictamenPreliminar?: 'VIABLE' | 'REVISION' | 'RECHAZADO';
};

export type SociedadComunitariaData = {
  id: string;
  nombreSociedad: string; // Antes bancoComunal
  comunidad: string;
  departamento: string;
  municipio: string;
  municipioId?: number;
  fecha: string;
  hora: string;
  socias: SociaData[];
  syncStatus: 'DRAFT' | 'READY_TO_SYNC' | 'SYNCED' | 'ERROR';
  syncedAt?: string;
};

export type FormData = {
  // Contexto de captura activa en campo
  currentSociedad: Partial<SociedadComunitariaData>;
  currentSocia: Partial<SociaData>;
  currentNegocio: Partial<NegocioData>;
  
  // Almacenamiento local persistente (SQLite / Offline Outbox)
  sociedadesGuardadas: SociedadComunitariaData[];
};

const defaultNegocio: Partial<NegocioData> = {
  inversiones: [],
  insumos: [],
  otrosGastos: [],
  tieneNegocioExistente: false,
  ampliaciones: [],
  construccion: { descripcion: '', ubicacion: '', animalesDespues: '' },
  fotos: [],
};

const defaultSocia: Partial<SociaData> = {
  negocios: [],
};

const STORAGE_KEY = 'fundacion_microcreditos_offline_db_v1';

const getInitialData = (): FormData => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        currentSociedad: parsed.currentSociedad || {},
        currentSocia: parsed.currentSocia || defaultSocia,
        currentNegocio: parsed.currentNegocio || defaultNegocio,
        sociedadesGuardadas: parsed.sociedadesGuardadas || [],
      };
    }
  } catch (e) {
    console.warn('No se pudo leer localStorage offline:', e);
  }
  return {
    currentSociedad: {},
    currentSocia: defaultSocia,
    currentNegocio: defaultNegocio,
    sociedadesGuardadas: [],
  };
};

type FormContextType = {
  data: FormData;
  updateSociedad: (updates: Partial<SociedadComunitariaData>) => void;
  updateSocia: (updates: Partial<SociaData>) => void;
  updateNegocio: (updates: Partial<NegocioData>) => void;
  saveCurrentNegocio: () => void;
  saveCurrentSocia: () => void;
  saveCurrentSociedad: () => void;
  markSociedadReadyForSync: (sociedadId: string) => void;
  markSociedadSynced: (sociedadId: string) => void;
  resetForm: () => void;
  // Alias de compatibilidad con pantallas existentes
  updateGroup: (updates: any) => void;
  saveCurrentGroup: () => void;
  useFormContext?: any;
};

const FormContext = createContext<FormContextType | undefined>(undefined);

export const FormProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<FormData>(getInitialData);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('Error guardando en offline storage:', e);
    }
  }, [data]);

  const updateSociedad = (updates: Partial<SociedadComunitariaData>) => {
    setData((prev) => ({
      ...prev,
      currentSociedad: { ...prev.currentSociedad, ...updates },
    }));
  };

  // Alias
  const updateGroup = (updates: any) => {
    updateSociedad({
      ...updates,
      nombreSociedad: updates.bancoComunal || updates.nombreSociedad,
    });
  };

  const updateSocia = (updates: Partial<SociaData>) => {
    setData((prev) => ({
      ...prev,
      currentSocia: { ...prev.currentSocia, ...updates },
    }));
  };

  const updateNegocio = (updates: Partial<NegocioData>) => {
    setData((prev) => ({
      ...prev,
      currentNegocio: { ...prev.currentNegocio, ...updates },
    }));
  };

  const saveCurrentNegocio = () => {
    setData((prev) => {
      const newNegocio = {
        ...prev.currentNegocio,
        id: prev.currentNegocio.id || `neg-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      } as NegocioData;
      
      const negocios = prev.currentSocia.negocios || [];
      return {
        ...prev,
        currentSocia: {
          ...prev.currentSocia,
          negocios: [...negocios, newNegocio],
        },
        currentNegocio: defaultNegocio,
      };
    });
  };

  const saveCurrentSocia = () => {
    setData((prev) => {
      // Cálculo preliminar de viabilidad
      const gana = prev.currentSocia.ganaDinero === 'si';
      const residente = prev.currentSocia.residente === 'si';
      const reuniones = prev.currentSocia.reuniones === 'si';
      const dictamen: 'VIABLE' | 'REVISION' = gana && residente && reuniones ? 'VIABLE' : 'REVISION';

      const newSocia = {
        ...prev.currentSocia,
        id: prev.currentSocia.id || `socia-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        dictamenPreliminar: dictamen,
      } as SociaData;
      
      const socias = prev.currentSociedad.socias || [];
      return {
        ...prev,
        currentSociedad: {
          ...prev.currentSociedad,
          socias: [...socias, newSocia],
        },
        currentSocia: defaultSocia,
        currentNegocio: defaultNegocio,
      };
    });
  };

  const saveCurrentSociedad = () => {
    setData((prev) => {
      const newSociedad = {
        ...prev.currentSociedad,
        id: prev.currentSociedad.id || `soc-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        syncStatus: 'DRAFT',
      } as SociedadComunitariaData;
      
      const existsIndex = prev.sociedadesGuardadas.findIndex((s) => s.id === newSociedad.id);
      let updatedList = [...prev.sociedadesGuardadas];
      if (existsIndex >= 0) {
        updatedList[existsIndex] = newSociedad;
      } else {
        updatedList.push(newSociedad);
      }

      return {
        ...prev,
        sociedadesGuardadas: updatedList,
        currentSociedad: {},
        currentSocia: defaultSocia,
        currentNegocio: defaultNegocio,
      };
    });
  };

  const saveCurrentGroup = saveCurrentSociedad;

  const markSociedadReadyForSync = (sociedadId: string) => {
    setData((prev) => ({
      ...prev,
      sociedadesGuardadas: prev.sociedadesGuardadas.map((s) =>
        s.id === sociedadId ? { ...s, syncStatus: 'READY_TO_SYNC' } : s
      ),
    }));
  };

  const markSociedadSynced = (sociedadId: string) => {
    setData((prev) => ({
      ...prev,
      sociedadesGuardadas: prev.sociedadesGuardadas.map((s) =>
        s.id === sociedadId ? { ...s, syncStatus: 'SYNCED', syncedAt: new Date().toISOString() } : s
      ),
    }));
  };

  const resetForm = () => {
    setData((prev) => ({
      ...prev,
      currentSociedad: {},
      currentSocia: defaultSocia,
      currentNegocio: defaultNegocio,
    }));
  };

  return (
    <FormContext.Provider
      value={{
        data: {
          ...data,
          // Compatibilidad con pantallas existentes
          currentGroup: {
            ...data.currentSociedad,
            bancoComunal: data.currentSociedad.nombreSociedad,
          } as any,
          gruposGuardados: data.sociedadesGuardadas.map((s) => ({
            ...s,
            bancoComunal: s.nombreSociedad,
          })) as any,
        },
        updateSociedad,
        updateSocia,
        updateNegocio,
        saveCurrentNegocio,
        saveCurrentSocia,
        saveCurrentSociedad,
        markSociedadReadyForSync,
        markSociedadSynced,
        resetForm,
        updateGroup,
        saveCurrentGroup,
      }}
    >
      {children}
    </FormContext.Provider>
  );
};

export const useForm = () => {
  const context = useContext(FormContext);
  if (!context) {
    throw new Error('useForm must be used within a FormProvider');
  }
  return context;
};

export const useFormContext = useForm;
