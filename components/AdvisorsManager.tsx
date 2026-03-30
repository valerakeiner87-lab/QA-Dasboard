import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Upload, UserPlus, Trash2, Users } from 'lucide-react';
import { Advisor } from '@/lib/types';

interface AdvisorsManagerProps {
  advisors: Advisor[];
  onAddAdvisors: (advisors: Advisor[]) => void;
  onRemoveAdvisor: (advisor: string) => void;
  qaName: string;
  setQaName: (name: string) => void;
}

export function AdvisorsManager({ advisors, onAddAdvisors, onRemoveAdvisor, qaName, setQaName }: AdvisorsManagerProps) {
  const [newAdvisor, setNewAdvisor] = useState('');
  const [newSupervisor, setNewSupervisor] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newAdvisor.trim().toUpperCase();
    const supervisor = newSupervisor.trim().toUpperCase();
    
    if (name && !advisors.some(a => a.name === name)) {
      onAddAdvisors([{ name, supervisor }]);
      setNewAdvisor('');
      setNewSupervisor('');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const dataBuffer = new Uint8Array(bstr as ArrayBuffer);
        const wb = XLSX.read(dataBuffer, { type: 'array' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        // Normalizar los nombres de las columnas (quitar espacios y poner en mayúsculas)
        const normalizedData = data.map((row: any) => {
          const newRow: any = {};
          for (const key in row) {
            newRow[key.trim().toUpperCase()] = row[key];
          }
          return newRow;
        });

        const filtered = normalizedData.filter((row: any) => 
          row['QA'] && row['QA'].toString().toLowerCase().includes(qaName.toLowerCase().trim())
        );
        
        const newAdvisors = filtered
          .map((row: any) => {
            const name = row['ASESOR']?.toString().trim().toUpperCase();
            const supervisor = (row['SUPERVISOR'] || row['JEFE'] || row['LIDER'] || '')?.toString().trim().toUpperCase();
            return { name, supervisor };
          })
          .filter(a => a.name);

        if (newAdvisors.length > 0) {
          onAddAdvisors(newAdvisors);
          alert(`Se encontraron y procesaron ${newAdvisors.length} asesores para el QA: ${qaName}`);
        } else {
          alert(`No se encontraron asesores para el QA "${qaName}". Verifica que el nombre coincida y que el Excel tenga las columnas "QA" y "ASESOR".`);
        }
      } catch (error) {
        console.error("Error parsing Excel", error);
        alert("Error al procesar el archivo Excel. Asegúrese de que tenga las columnas 'QA' y 'ASESOR'.");
      } finally {
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-6 flex items-center gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
          <Users className="h-5 w-5" />
        </div>
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Gestión de Asesores</h2>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Excel Upload Section */}
        <div className="space-y-4 rounded-lg border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-800/50 dark:bg-zinc-800/20">
          <h3 className="font-medium text-zinc-900 dark:text-zinc-100">Importar desde Excel</h3>
          <div>
            <label className="mb-1 block text-sm text-zinc-600 dark:text-zinc-400">Nombre del QA (Filtro)</label>
            <input
              type="text"
              value={qaName}
              onChange={(e) => setQaName(e.target.value)}
              placeholder="Ej. Keiner Valera"
              className="w-full rounded-lg border border-zinc-300 bg-white p-2 text-sm focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>
          <div>
            <input
              type="file"
              accept=".xlsx, .xls"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
              id="excel-upload"
            />
            <label
              htmlFor="excel-upload"
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-zinc-300 bg-white px-4 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700/50"
            >
              <Upload className="h-4 w-4" />
              Subir Archivo Excel
            </label>
            <p className="mt-2 text-xs text-zinc-500">El archivo debe contener las columnas &quot;QA&quot; y &quot;ASESOR&quot;. Opcional: &quot;SUPERVISOR&quot;.</p>
          </div>
        </div>

        {/* Manual Add Section */}
        <div className="space-y-4 rounded-lg border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-800/50 dark:bg-zinc-800/20">
          <h3 className="font-medium text-zinc-900 dark:text-zinc-100">Agregar Manualmente</h3>
          <form onSubmit={handleAdd} className="flex flex-col gap-2">
            <input
              type="text"
              value={newAdvisor}
              onChange={(e) => setNewAdvisor(e.target.value)}
              placeholder="Nombre del asesor"
              className="w-full rounded-lg border border-zinc-300 bg-white p-2 text-sm focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={newSupervisor}
                onChange={(e) => setNewSupervisor(e.target.value)}
                placeholder="Supervisor (opcional)"
                className="flex-1 rounded-lg border border-zinc-300 bg-white p-2 text-sm focus:border-blue-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              />
              <button
                type="submit"
                disabled={!newAdvisor.trim()}
                className="flex items-center justify-center rounded-lg bg-blue-600 px-3 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <UserPlus className="h-4 w-4" />
              </button>
            </div>
          </form>

          <div className="mt-4 max-h-40 overflow-y-auto rounded-lg border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
            {advisors.length === 0 ? (
              <p className="p-3 text-center text-sm text-zinc-500">No hay asesores asignados</p>
            ) : (
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {advisors.map(adv => (
                  <li key={adv.name} className="flex items-center justify-between p-2 text-sm text-zinc-700 dark:text-zinc-300">
                    <div className="flex flex-col">
                      <span className="truncate font-medium">{adv.name}</span>
                      {adv.supervisor && <span className="text-xs text-zinc-500">Sup: {adv.supervisor}</span>}
                    </div>
                    <button
                      onClick={() => onRemoveAdvisor(adv.name)}
                      className="rounded p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <p className="text-xs text-zinc-500">Total asesores: {advisors.length}</p>
        </div>
      </div>
    </div>
  );
}
