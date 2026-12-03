import React from 'react';
import { useNavigate } from 'react-router';
import { InstructionScreen } from '../components/InstructionScreen';

export const Part2Intro = () => {
  const navigate = useNavigate();

  return (
    <InstructionScreen
      stepIndicator="Parte 2"
      title="Presupuesto de compra / inversión con el crédito"
      instructions={[
        "A continuación, detallaremos en qué se invertirá el dinero del crédito solicitado.",
        "Se dividirá en tres categorías principales:",
        "1. Costos de Inversión (activos fijos, herramientas, animales).",
        "2. Costos de compra de insumos (materia prima, vacunas, semillas).",
        "3. Otros gastos necesarios para la producción y venta (transporte, alimentación).",
        "Por favor, complete cada sección con los montos exactos o más aproximados posibles."
      ]}
      note={{
        title: "Nota importante",
        text: "La suma de todos estos gastos será el presupuesto total, el cual debe estar acorde al monto de crédito que la Socia está solicitando."
      }}
      onBack={() => navigate('/form/part1')}
      onNext={() => navigate('/form/part2-1')}
      nextLabel="Comenzar presupuesto"
    />
  );
};
