import React from 'react';
import { Button, Input } from './index';
import { Plus, Trash2, Camera, CheckCircle } from 'lucide-react';

export type TableColumn = {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'currency';
  placeholder?: string;
};

type EditableTableProps = {
  columns: TableColumn[];
  data: any[];
  onChange: (data: any[]) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
  emptyText?: string;
  photoKey?: string;
  onPhotoAction?: (id: string) => void;
};

export const EditableTable: React.FC<EditableTableProps> = ({ columns, data, onChange, onAdd, onRemove, emptyText = "No hay registros", photoKey, onPhotoAction }) => {
  const handleChange = (id: string, key: string, value: string | number) => {
    const newData = data.map(row => {
      if (row.id === id) {
        return { ...row, [key]: value };
      }
      return row;
    });
    onChange(newData);
  };

  return (
    <div className="w-full">
      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200">
              {columns.map((col, idx) => (
                <th key={idx} className="p-3 font-semibold text-sm text-slate-700 whitespace-nowrap">
                  {col.label}
                </th>
              ))}
              <th className="p-3 w-16"></th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 1} className="p-6 text-center text-slate-500 italic">
                  {emptyText}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr key={row.id} className="border-b border-slate-100 last:border-none">
                  {columns.map((col) => (
                    <td key={col.key} className="p-2 min-w-[150px]">
                      <Input
                        type={col.type === 'number' || col.type === 'currency' ? 'number' : 'text'}
                        prefixText={col.type === 'currency' ? 'Q' : undefined}
                        value={row[col.key] || ''}
                        onChange={(e) => handleChange(row.id, col.key, col.type === 'number' || col.type === 'currency' ? Number(e.target.value) : e.target.value)}
                        placeholder={col.placeholder}
                        className="h-10"
                      />
                    </td>
                  ))}
                  <td className="p-2 text-right whitespace-nowrap">
                    {photoKey && onPhotoAction && (
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => onPhotoAction(row.id)} 
                        className={`h-10 w-10 p-0 mr-1 ${row[photoKey] ? 'text-green-500 hover:text-green-600 hover:bg-green-50' : 'text-blue-500 hover:text-blue-600 hover:bg-blue-50'}`}
                      >
                        {row[photoKey] ? <CheckCircle size={18} /> : <Camera size={18} />}
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => onRemove(row.id)} className="text-red-500 hover:bg-red-50 hover:text-red-700 h-10 w-10 p-0">
                      <Trash2 size={18} />
                    </Button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-4">
        <Button variant="outline" onClick={onAdd} type="button">
          <Plus size={18} className="mr-2" /> Agregar fila
        </Button>
      </div>
    </div>
  );
};
