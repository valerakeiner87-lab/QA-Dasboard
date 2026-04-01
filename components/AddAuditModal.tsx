import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Audit, Advisor } from '@/lib/types';

interface AddAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (audit: Omit<Audit, 'id'>) => void;
  advisors: Advisor[];
}

export function AddAuditModal({ isOpen, onClose, onAdd, advisors }: AddAuditModalProps) {
  const [advisorName, setAdvisorName] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [score, setScore] = useState<number | ''>('');
  const [criticalError, setCriticalError] = useState(false);
  const [observations, setObservations] = useState('');
  const [ticketNumber, setTicketNumber] = useState('');
  const [errorType, setErrorType] = useState<'Proceso' | 'Herramientas' | 'Conocimiento' | 'Cumplimiento' | 'Ninguno'>('Ninguno');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!advisorName || score === '') return;

    onAdd({
      advisorName,
      date,
      score: criticalError ? 0 : Number(score),
      criticalError,
      observations,
      ticketNumber,
      errorType,
    });

    // Reset form
    setAdvisorName('');
    setDate(new Date().toISOString().split('T')[0]);
    setScore('');
    setCriticalError(false);
    setObservations('');
    setTicketNumber('');
    setErrorType('Ninguno');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-zinc-900">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">Nueva Auditoría</h2>
          <button onClick={onClose} className="rounded-full p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800">
            <X className="h-5 w-5 text-zinc-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Asesor</label>
            <select
              required
              value={advisorName}
              onChange={(e) => setAdvisorName(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white p-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            >
              <option value="">Seleccione un asesor...</option>
              {advisors.map((adv) => (
                <option key={adv.name} value={adv.name}>
                  {adv.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Fecha</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white p-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Número de Boleta</label>
            <input
              type="text"
              value={ticketNumber}
              onChange={(e) => setTicketNumber(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white p-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              placeholder="Ej. INC0012345"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Calificación (0-100)</label>
            <input
              type="number"
              required
              min="0"
              max="100"
              value={score}
              onChange={(e) => setScore(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full rounded-lg border border-zinc-300 bg-white p-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="criticalError"
              checked={criticalError}
              onChange={(e) => setCriticalError(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="criticalError" className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Error Crítico (Cero Automático)
            </label>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Tipo de Error</label>
            <select
              value={errorType}
              onChange={(e) => setErrorType(e.target.value as any)}
              className="w-full rounded-lg border border-zinc-300 bg-white p-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
            >
              <option value="Ninguno">Ninguno</option>
              <option value="Proceso">Proceso</option>
              <option value="Herramientas">Herramientas</option>
              <option value="Conocimiento">Conocimiento</option>
              <option value="Cumplimiento">Cumplimiento</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Observaciones</label>
            <textarea
              rows={3}
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-white p-2.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
              placeholder="Detalles de la auditoría..."
            />
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              Guardar Auditoría
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
