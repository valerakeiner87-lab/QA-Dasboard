import React from 'react';
import { Audit } from '@/lib/types';
import { Users, FileCheck, AlertTriangle, TrendingUp } from 'lucide-react';

interface DashboardOverviewProps {
  audits: Audit[];
}

export function DashboardOverview({ audits }: DashboardOverviewProps) {
  const totalAudits = audits.length;
  const averageScore = totalAudits > 0 
    ? audits.reduce((acc, curr) => acc + curr.score, 0) / totalAudits 
    : 0;
  
  const criticalErrors = audits.filter(a => a.criticalError).length;
  
  // Get unique advisors audited
  const uniqueAdvisors = new Set(audits.map(a => a.advisorName)).size;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="flex items-center rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
          <FileCheck className="h-6 w-6" />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Total Auditorías</p>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{totalAudits}</p>
        </div>
      </div>

      <div className="flex items-center rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
          <TrendingUp className="h-6 w-6" />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Promedio Calidad</p>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{averageScore.toFixed(1)}%</p>
        </div>
      </div>

      <div className="flex items-center rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Errores Críticos</p>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{criticalErrors}</p>
        </div>
      </div>

      <div className="flex items-center rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400">
          <Users className="h-6 w-6" />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Asesores Auditados</p>
          <p className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">{uniqueAdvisors}</p>
        </div>
      </div>
    </div>
  );
}
