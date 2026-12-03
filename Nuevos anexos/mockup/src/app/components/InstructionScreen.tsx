import React from 'react';
import { Card, Button } from './ui';
import { ChevronLeft, ChevronRight, Info, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router';

type InstructionScreenProps = {
  title: string;
  stepIndicator?: string;
  instructions: string[];
  note?: {
    title: string;
    text: string;
  };
  onBack: () => void;
  onNext: () => void;
  nextLabel?: string;
};

export const InstructionScreen: React.FC<InstructionScreenProps> = ({
  title,
  stepIndicator,
  instructions,
  note,
  onBack,
  onNext,
  nextLabel = "Continuar"
}) => {
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="space-y-1">
        {stepIndicator && <p className="text-sm font-medium text-blue-600">{stepIndicator}</p>}
        <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
      </div>

      <Card className="p-6 md:p-8 space-y-4 border-l-4 border-l-blue-500">
        <div className="flex items-center gap-3 text-blue-800 mb-4">
          <Info size={24} />
          <h3 className="font-semibold text-lg">Instrucciones</h3>
        </div>
        <div className="space-y-4 text-slate-700 text-lg leading-relaxed">
          {instructions.map((text, idx) => (
            <p key={idx}>{text}</p>
          ))}
        </div>
      </Card>

      {note && (
        <Card className="p-6 md:p-8 bg-amber-50 border-amber-200 border-l-4 border-l-amber-500">
          <div className="flex items-center gap-3 text-amber-800 mb-2">
            <AlertTriangle size={24} />
            <h3 className="font-bold text-lg">{note.title}</h3>
          </div>
          <p className="text-amber-900 text-lg">{note.text}</p>
        </Card>
      )}

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-slate-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] md:static md:bg-transparent md:border-none md:shadow-none md:p-0 mt-8 flex flex-col sm:flex-row gap-3">
        <Button variant="outline" onClick={onBack} className="order-2 sm:order-1 sm:flex-1">
          <ChevronLeft size={20} className="mr-2" /> Anterior
        </Button>
        <Button onClick={onNext} className="order-1 sm:order-2 sm:flex-1">
          {nextLabel} <ChevronRight size={20} className="ml-2" />
        </Button>
      </div>
    </div>
  );
};
