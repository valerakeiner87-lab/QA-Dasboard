import React from 'react';
import { Audit } from '@/lib/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

interface RecentAuditsProps {
  audits: Audit[];
}

export function RecentAudits({ audits }: RecentAuditsProps) {
  const sortedAudits = [...audits].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="border-b border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Auditorías Recientes</h2>
      </div>
      <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
        {sortedAudits.length === 0 ? (
          <div className="p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No hay auditorías registradas aún.
          </div>
        ) : (
          sortedAudits.slice(0, 10).map((audit) => (
            <div key={audit.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="mt-1">
                  {audit.criticalError ? (
                    <AlertCircle className="h-5 w-5 text-red-500" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-zinc-900 dark:text-zinc-100">{audit.advisorName}</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    {format(new Date(audit.date), "d 'de' MMMM, yyyy", { locale: es })}
                  </p>
                  {audit.observations && (
                    <p className="mt-1 text-sm text-zinc-600 line-clamp-2 dark:text-zinc-300">
                      {audit.observations}
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-2 flex items-center justify-end sm:mt-0">
                <div className={`flex flex-col items-end rounded-lg px-3 py-1 ${
                  audit.criticalError ? 'bg-red-50 dark:bg-red-900/20' : 'bg-zinc-50 dark:bg-zinc-800/50'
                }`}>
                  <span className="text-xs font-medium uppercase text-zinc-500 dark:text-zinc-400">Calificación</span>
                  <span className={`text-lg font-bold ${
                    audit.criticalError ? 'text-red-600 dark:text-red-400' : 
                    audit.score >= 90 ? 'text-green-600 dark:text-green-400' :
                    audit.score >= 80 ? 'text-yellow-600 dark:text-yellow-400' :
                    'text-red-600 dark:text-red-400'
                  }`}>
                    {audit.score}%
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
