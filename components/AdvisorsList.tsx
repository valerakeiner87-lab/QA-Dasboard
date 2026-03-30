import React from 'react';
import { Audit, Advisor } from '@/lib/types';

interface AdvisorsListProps {
  audits: Audit[];
  advisors: Advisor[];
}

export function AdvisorsList({ audits, advisors }: AdvisorsListProps) {
  // Calculate stats per advisor
  const stats = advisors.map(advisor => {
    const advisorAudits = audits.filter(a => a.advisorName === advisor.name);
    const total = advisorAudits.length;
    const average = total > 0 
      ? advisorAudits.reduce((acc, curr) => acc + curr.score, 0) / total 
      : 0;
    const criticals = advisorAudits.filter(a => a.criticalError).length;

    return {
      name: advisor.name,
      supervisor: advisor.supervisor,
      total,
      average,
      criticals
    };
  }).sort((a, b) => b.total - a.total); // Sort by most audits first

  return (
    <div className="rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="border-b border-zinc-200 p-4 dark:border-zinc-800">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Rendimiento por Asesor</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-zinc-600 dark:text-zinc-400">
          <thead className="bg-zinc-50 text-xs uppercase text-zinc-700 dark:bg-zinc-800/50 dark:text-zinc-300">
            <tr>
              <th className="px-6 py-3">Asesor</th>
              <th className="px-6 py-3">Supervisor</th>
              <th className="px-6 py-3">Auditorías</th>
              <th className="px-6 py-3">Promedio</th>
              <th className="px-6 py-3">Errores Críticos</th>
            </tr>
          </thead>
          <tbody>
            {stats.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-zinc-500">
                  No hay asesores registrados.
                </td>
              </tr>
            ) : (
              stats.map((stat, index) => (
                <tr 
                  key={stat.name} 
                  className={`border-b border-zinc-100 dark:border-zinc-800 ${index % 2 === 0 ? 'bg-white dark:bg-zinc-900' : 'bg-zinc-50/50 dark:bg-zinc-800/20'}`}
                >
                  <td className="px-6 py-4 font-medium text-zinc-900 dark:text-zinc-100">
                    {stat.name}
                  </td>
                  <td className="px-6 py-4 text-zinc-500 dark:text-zinc-400">
                    {stat.supervisor || '-'}
                  </td>
                  <td className="px-6 py-4">{stat.total}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      stat.average >= 90 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
                      stat.average >= 80 ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' :
                      stat.total > 0 ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' :
                      'bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-400'
                    }`}>
                      {stat.total > 0 ? `${stat.average.toFixed(1)}%` : 'N/A'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {stat.criticals > 0 ? (
                      <span className="text-red-600 dark:text-red-400 font-medium">{stat.criticals}</span>
                    ) : (
                      <span className="text-zinc-400">-</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
