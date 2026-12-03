import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { useForm } from '../context/FormContext';
import { syncSociedadesWithServer } from '../services/SyncEngine';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card } from '../components/ui/card';
import { ShieldCheck, Wifi, WifiOff, RefreshCw, KeyRound, UserCheck, PlusCircle, Users } from 'lucide-react';

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const { auth, loginOnline, unlockWithPin, setupPin, logout } = useAuth();
  const { data, markSociedadSynced } = useForm();

  const [username, setUsername] = useState('TEC-001');
  const [password, setPassword] = useState('adminPassword123!');
  const [pinInput, setPinInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [syncStatusMsg, setSyncStatusMsg] = useState('');
  const [isSyncing, setIsSyncing] = useState(false);

  const pendientesCount = data.sociedadesGuardadas.filter(
    (s) => s.syncStatus === 'READY_TO_SYNC' || s.syncStatus === 'DRAFT'
  ).length;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const res = await loginOnline(username, password);
    if (!res.success) {
      setAuthError(res.error || 'Error al iniciar sesión');
    }
  };

  const handleUnlockPin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const ok = unlockWithPin(pinInput);
    if (!ok) {
      setAuthError('PIN incorrecto');
    }
  };

  const handleSetupPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.length < 4) {
      setAuthError('El PIN debe tener al menos 4 dígitos');
      return;
    }
    setupPin(pinInput);
    setPinInput('');
  };

  const handleManualSync = async () => {
    if (!auth.tokens?.accessToken) {
      setSyncStatusMsg('Debes iniciar sesión con el servidor para sincronizar.');
      return;
    }
    setIsSyncing(true);
    setSyncStatusMsg('Iniciando sincronización...');
    const res = await syncSociedadesWithServer(
      data.sociedadesGuardadas,
      auth.tokens.accessToken,
      (msg) => setSyncStatusMsg(msg)
    );
    setIsSyncing(false);
    setSyncStatusMsg(res.message);

    if (res.success && res.sociedadesSincronizadas) {
      data.sociedadesGuardadas.forEach((s) => {
        if (s.syncStatus === 'READY_TO_SYNC' || s.syncStatus === 'DRAFT') {
          markSociedadSynced(s.id);
        }
      });
    }
  };

  // 1. Pantalla de bloqueo con PIN para campo (Offline)
  if (auth.isAuthenticated && !auth.isOfflineUnlocked) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-6 bg-white shadow-xl rounded-2xl border-emerald-100">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-3 text-emerald-700">
              <KeyRound size={32} />
            </div>
            <h2 className="text-xl font-bold text-slate-800">Desbloqueo de Sesión Offline</h2>
            <p className="text-sm text-slate-500 mt-1">Ingresa tu PIN de campo para continuar registrando</p>
          </div>

          <form onSubmit={handleUnlockPin} className="space-y-4">
            <Input
              type="password"
              placeholder="Ingresa tu PIN (4 a 6 dígitos)"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              maxLength={6}
              className="text-center text-2xl tracking-widest h-14"
              autoFocus
            />
            {authError && <p className="text-sm text-rose-600 text-center">{authError}</p>}
            <Button type="submit" className="w-full bg-emerald-700 hover:bg-emerald-800 h-12 text-base font-semibold">
              Desbloquear App
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  // 2. Pantalla de Login inicial (Online) si no está autenticado
  if (!auth.isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md p-6 bg-white shadow-xl rounded-2xl border-slate-200">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-3 text-blue-700">
              <ShieldCheck size={36} />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Fundación Microcréditos</h1>
            <p className="text-sm text-slate-600 mt-1">Ingreso de Agente de Campo (OAuth 2.0)</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase">Código o Usuario</label>
              <Input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Ej: TEC-001" className="mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600 uppercase">Contraseña Institucional</label>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="mt-1" />
            </div>
            {authError && <p className="text-sm text-rose-600">{authError}</p>}
            <Button type="submit" className="w-full bg-blue-700 hover:bg-blue-800 h-12 font-semibold text-base mt-2">
              Iniciar Sesión
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  // 3. Menú Principal de Operación en Campo
  return (
    <div className="max-w-4xl mx-auto p-4 space-y-6">
      {/* Banner de Estado del Agente */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <UserCheck size={20} />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">{auth.user?.nombreCompleto || 'Técnico de Campo'}</h3>
            <p className="text-xs text-slate-500">Agente: {auth.user?.codigoEmpleado} | Rol: {auth.user?.rol}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!auth.hasLocalPinConfigured ? (
            <div className="flex gap-2">
              <Input
                placeholder="Crear PIN Offline"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                maxLength={6}
                className="w-36 text-center h-9 text-sm"
              />
              <Button onClick={handleSetupPin} variant="outline" className="h-9 text-xs">Fijar PIN</Button>
            </div>
          ) : (
            <span className="text-xs bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full border border-emerald-200 flex items-center gap-1">
              <KeyRound size={12} /> PIN Offline Activo
            </span>
          )}
          <Button onClick={logout} variant="ghost" className="text-xs text-rose-600 hover:bg-rose-50 h-9">
            Salir
          </Button>
        </div>
      </div>

      {/* Tarjeta de Sincronización Automática / Manual */}
      <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white p-5 rounded-2xl shadow-md">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Wifi size={18} className="text-emerald-400" />
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-200">
                Sincronización Inteligente de Campo
              </span>
            </div>
            <h2 className="text-xl font-bold">
              {pendientesCount > 0
                ? `${pendientesCount} Sociedad(es) Comunitaria(s) pendiente(s)`
                : 'Todos los registros sincronizados'}
            </h2>
            <p className="text-xs text-blue-200 mt-1">
              Los datos se guardan con cifrado AES-256 local y se transmiten automáticamente con señal de red.
            </p>
          </div>

          <Button
            onClick={handleManualSync}
            disabled={isSyncing}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-2 shadow-lg"
          >
            <RefreshCw size={16} className={isSyncing ? 'animate-spin' : ''} />
            {isSyncing ? 'Sincronizando...' : 'Sincronizar Ahora'}
          </Button>
        </div>
        {syncStatusMsg && (
          <p className="text-xs mt-3 bg-blue-800/60 p-2 rounded text-blue-100 border border-blue-700">
            {syncStatusMsg}
          </p>
        )}
      </div>

      {/* Opciones Principales de Navegación */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card
          onClick={() => navigate('/new-group')}
          className="p-6 cursor-pointer hover:shadow-md transition-shadow border-2 border-transparent hover:border-blue-500 bg-white"
        >
          <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-xl flex items-center justify-center mb-4">
            <PlusCircle size={28} />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Ingresar Nueva Sociedad Comunitaria</h3>
          <p className="text-sm text-slate-500 mt-2">
            Iniciar cuestionarios de evaluación, socias, inversiones (Anexo 5D2) y fotos de evidencias.
          </p>
        </Card>

        <Card
          onClick={() => navigate('/groups')}
          className="p-6 cursor-pointer hover:shadow-md transition-shadow border-2 border-transparent hover:border-emerald-500 bg-white"
        >
          <div className="w-12 h-12 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center mb-4">
            <Users size={28} />
          </div>
          <h3 className="text-lg font-bold text-slate-900">Ver Sociedades Comunitarias</h3>
          <p className="text-sm text-slate-500 mt-2">
            Consultar expedientes guardados localmente, revisar dictámenes y estados de envío ({data.sociedadesGuardadas.length} registradas).
          </p>
        </Card>
      </div>
    </div>
  );
};
