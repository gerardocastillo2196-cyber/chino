import React from 'react';

interface YesNoQuestionProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
}

export const YesNoQuestion: React.FC<YesNoQuestionProps> = ({ label, value, onChange }) => {
  return (
    <div className="space-y-3 p-4 bg-slate-50 rounded-lg border border-slate-100">
      <label className="block font-medium text-slate-800 leading-snug">{label}</label>
      <div className="flex gap-4">
        <button 
          type="button"
          onClick={() => onChange('Sí')}
          className={`flex-1 py-3 rounded-md border text-center font-bold transition-colors ${value === 'Sí' ? 'bg-blue-600 text-white border-blue-600 shadow-md' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'}`}
        >
          Sí
        </button>
        <button 
          type="button"
          onClick={() => onChange('No')}
          className={`flex-1 py-3 rounded-md border text-center font-bold transition-colors ${value === 'No' ? 'bg-blue-600 text-white border-blue-600 shadow-md' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'}`}
        >
          No
        </button>
      </div>
    </div>
  );
};