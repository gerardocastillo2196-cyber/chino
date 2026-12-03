import React from 'react';
import { useNavigate } from 'react-router';
import { InstructionScreen } from '../components/InstructionScreen';

export const Part1Intro = () => {
  const navigate = useNavigate();

  return (
    <InstructionScreen
      stepIndicator="Parte 1 de 2"
      title="Negocio para el que solicita y ciclo del negocio"
      instructions={[
        "En esta sección deberá ingresar la información del o los negocios para los cuales la Socia está solicitando el crédito.",
        "Asegúrese de preguntar con detalle la frecuencia de las ventas y el ingreso aproximado que genera en cada ciclo.",
        "Si la Socia tiene más de un negocio, podrá agregarlos uno por uno."
      ]}
      note={{
        title: "Nota importante",
        text: "Verifique que los ingresos declarados sean realistas y correspondan a la frecuencia indicada (por ejemplo, no confundir ingreso semanal con ingreso mensual)."
      }}
      onBack={() => navigate('/form/socia-info')}
      onNext={() => navigate('/form/part1')}
      nextLabel="Ir al formulario"
    />
  );
};
