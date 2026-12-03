import React from 'react';
import React, { useEffect } from 'react';
import { RouterProvider } from 'react-router';
import { router } from './routes';
import { FormProvider, useForm } from './context/FormContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { backgroundSync } from './services/BackgroundSync';

function SyncSubscriber() {
  const { auth } = useAuth();
  const { data, markSociedadSynced } = useForm();

  useEffect(() => {
    if (auth.tokens?.accessToken) {
      backgroundSync.startListening(
        () => data.sociedadesGuardadas,
        () => auth.tokens?.accessToken,
        (sociedadId) => markSociedadSynced(sociedadId)
      );
    }
    return () => {
      backgroundSync.stopListening();
    };
  }, [auth.tokens?.accessToken, data.sociedadesGuardadas]);

  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <FormProvider>
        <SyncSubscriber />
        <RouterProvider router={router} />
      </FormProvider>
    </AuthProvider>
  );
}
