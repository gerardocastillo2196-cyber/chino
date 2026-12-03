import { SociedadComunitariaData } from '../context/FormContext';
import { syncSociedadesWithServer } from './SyncEngine';

class BackgroundSyncManager {
  private isListening = false;
  private intervalId: any = null;

  public startListening(
    getSociedades: () => SociedadComunitariaData[],
    getAccessToken: () => string | undefined,
    onSuccess: (sociedadId: string) => void
  ) {
    if (this.isListening) return;
    this.isListening = true;

    const attemptSync = async () => {
      // Verificar conectividad de red antes de disparar
      if (!navigator.onLine) {
        return;
      }

      const token = getAccessToken();
      if (!token) {
        return;
      }

      const sociedades = getSociedades();
      const pendientes = sociedades.filter(
        (s) => s.syncStatus === 'READY_TO_SYNC' || s.syncStatus === 'DRAFT'
      );

      if (pendientes.length === 0) return;

      console.log(`[Auto-Sync] Red detectada. Sincronizando ${pendientes.length} sociedad(es)...`);
      const result = await syncSociedadesWithServer(sociedades, token);

      if (result.success) {
        pendientes.forEach((s) => onSuccess(s.id));
        console.log('[Auto-Sync] ¡Sincronización en segundo plano exitosa!');
      }
    };

    // 1. Disparar al reconectarse a Internet
    window.addEventListener('online', attemptSync);

    // 2. Tarea periódica de comprobación (cada 60 segundos si hay conexión)
    this.intervalId = setInterval(attemptSync, 60000);

    // Intento inmediato al inicio
    attemptSync();
  }

  public stopListening() {
    this.isListening = false;
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}

export const backgroundSync = new BackgroundSyncManager();
