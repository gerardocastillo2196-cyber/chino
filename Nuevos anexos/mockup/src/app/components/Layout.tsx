import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router';
import { ArrowLeft, Home } from 'lucide-react';
import { Button } from './ui';

export const Layout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const isHome = location.pathname === '/';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-blue-900 text-white sticky top-0 z-10 shadow-md">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {!isHome && (
              <button 
                onClick={() => navigate(-1)} 
                className="p-2 -ml-2 rounded-full hover:bg-blue-800 transition-colors"
                aria-label="Regresar"
              >
                <ArrowLeft size={24} />
              </button>
            )}
            <h1 className="font-semibold text-lg leading-tight truncate">
              {isHome ? 'Crédito Individual' : 'Formulario Solicitud'}
            </h1>
          </div>
          {!isHome && (
            <button 
              onClick={() => navigate('/')} 
              className="p-2 rounded-full hover:bg-blue-800 transition-colors"
              aria-label="Inicio"
            >
              <Home size={24} />
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto p-4 pb-24 md:p-6 md:pb-24">
        <Outlet />
      </main>
    </div>
  );
};
