import React, { useState } from 'react';
import { Audit } from '@/lib/types';
import { Clock, Target, Activity } from 'lucide-react';

interface ProductivityPanelProps {
  audits: Audit[];
  supportHours: string;
  onSupportHoursChange: (hours: string) => void;
}

export function ProductivityPanel({ audits, supportHours, onSupportHoursChange }: ProductivityPanelProps) {
  const [localHours, setLocalHours] = useState(supportHours);

  const handleBlur = () => {
    let parts = localHours.split(':');
    if (parts.length === 1) parts = [parts[0], '00', '00'];
    else if (parts.length === 2) parts = [parts[0], parts[1], '00'];
    else if (parts.length > 3) parts = parts.slice(0, 3);

    parts = parts.map(p => {
      const num = parseInt(p, 10) || 0;
      return num.toString().padStart(2, '0');
    });

    const formatted = parts.join(':');
    setLocalHours(formatted);
    onSupportHoursChange(formatted);
  };

  // Constants
  const BASE_REAL_MINS = 430; // 7 hours 10 mins
  const BASE_AUDITS = 11;
  const MINS_PER_AUDIT = BASE_REAL_MINS / BASE_AUDITS; // ~39.09 mins

  // Calculations
  const [h, m, s] = supportHours.split(':').map(Number);
  const supportMins = (h || 0) * 60 + (m || 0) + (s || 0) / 60;
  
  const currentRealMins = Math.max(0, BASE_REAL_MINS - supportMins);
  const requiredAudits = Math.round(currentRealMins / MINS_PER_AUDIT);

  // Today's audits
  const today = new Date().toISOString().split('T')[0];
  const auditsToday = audits.filter(a => a.date === today).length;

  const productivityPercent = requiredAudits === 0 
    ? 100 
    : Math.min(100, (auditsToday / requiredAudits) * 100);

  const isProductivityMet = productivityPercent >= 95;

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-6 flex items-center gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400">
          <Activity className="h-5 w-5" />
        </div>
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Productividad Diaria</h2>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-sm font-medium text-zinc-700 dark:text-zinc-300">
            <Clock className="h-4 w-4" />
            Horas de Apoyo (HH:MM:SS)
          </label>
          <input
            type="text"
            value={localHours}
            onChange={(e) => {
              const val = e.target.value.replace(/[^0-9:]/g, '');
              setLocalHours(val);
            }}
            onBlur={handleBlur}
            placeholder="00:00:00"
            className="w-full rounded-lg border border-zinc-300 bg-white p-2.5 text-sm focus:border-orange-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
          <p className="text-xs text-zinc-500">Tiempo en otras tareas</p>
        </div>

        <div className="rounded-lg border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-800/50 dark:bg-zinc-800/20">
          <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
            <Target className="h-4 w-4" />
            Meta Diaria Ajustada
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">{requiredAudits}</span>
            <span className="text-sm text-zinc-500">auditorías</span>
          </div>
          <p className="mt-1 text-xs text-zinc-500">
            Basado en {Math.floor(currentRealMins / 60)}h {Math.floor(currentRealMins % 60)}m de labor real
          </p>
        </div>

        <div className={`rounded-lg border p-4 ${
          isProductivityMet 
            ? 'border-green-200 bg-green-50 dark:border-green-900/30 dark:bg-green-900/10' 
            : 'border-red-200 bg-red-50 dark:border-red-900/30 dark:bg-red-900/10'
        }`}>
          <div className="text-sm text-zinc-600 dark:text-zinc-400">Progreso Hoy ({auditsToday} hechas)</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-3xl font-bold ${
              isProductivityMet ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'
            }`}>
              {productivityPercent.toFixed(1)}%
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
            <div 
              className={`h-full rounded-full ${isProductivityMet ? 'bg-green-500' : 'bg-red-500'}`}
              style={{ width: `${Math.min(100, productivityPercent)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
