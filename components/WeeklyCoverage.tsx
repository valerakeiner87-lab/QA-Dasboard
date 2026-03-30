import React from 'react';
import { Audit, Advisor } from '@/lib/types';
import { startOfMonth, endOfMonth, eachWeekOfInterval, isWithinInterval, startOfWeek, endOfWeek, format } from 'date-fns';
import { es } from 'date-fns/locale';
import { CalendarCheck } from 'lucide-react';

interface WeeklyCoverageProps {
  audits: Audit[];
  advisors: Advisor[];
}

export function WeeklyCoverage({ audits, advisors }: WeeklyCoverageProps) {
  const today = new Date();
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);
  
  const weeks = eachWeekOfInterval({ start: monthStart, end: monthEnd }, { weekStartsOn: 1 });

  const weeklyStats = weeks.map((weekStart, index) => {
    const start = startOfWeek(weekStart, { weekStartsOn: 1 });
    const end = endOfWeek(weekStart, { weekStartsOn: 1 });

    let advisorsMeetingGoal = 0;
    let totalAuditsThisWeek = 0;

    advisors.forEach(advisor => {
      const advisorAuditsThisWeek = audits.filter(a => {
        if (a.advisorName !== advisor.name) return false;
        const auditDate = new Date(a.date);
        return isWithinInterval(auditDate, { start, end });
      });

      totalAuditsThisWeek += advisorAuditsThisWeek.length;

      if (advisorAuditsThisWeek.length >= 2) {
        advisorsMeetingGoal++;
      }
    });

    const coveragePercent = advisors.length === 0 ? 0 : (advisorsMeetingGoal / advisors.length) * 100;

    return {
      name: `Semana ${index + 1}`,
      start,
      end,
      advisorsMeetingGoal,
      coveragePercent,
      totalAuditsThisWeek
    };
  });

  const totalWeeks = weeks.length;
  let totalAdvisorsMeetingMonthlyGoal = 0;
  
  advisors.forEach(advisor => {
    const advisorAuditsThisMonth = audits.filter(a => {
      if (a.advisorName !== advisor.name) return false;
      const auditDate = new Date(a.date);
      return isWithinInterval(auditDate, { start: monthStart, end: monthEnd });
    });
    
    if (advisorAuditsThisMonth.length >= (2 * totalWeeks)) {
      totalAdvisorsMeetingMonthlyGoal++;
    }
  });
  
  const monthlyCoverage = advisors.length === 0 ? 0 : (totalAdvisorsMeetingMonthlyGoal / advisors.length) * 100;

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-6 flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400">
            <CalendarCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Cubrimiento Semanal</h2>
            <p className="text-xs text-zinc-500">{format(monthStart, 'MMMM yyyy', { locale: es }).toUpperCase()}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-zinc-500">Acumulado Mensual</p>
          <p className={`text-lg font-bold ${monthlyCoverage >= 80 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {monthlyCoverage.toFixed(1)}%
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {weeklyStats.map((week) => (
          <div key={week.name} className="rounded-lg border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-800/50 dark:bg-zinc-800/20">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-zinc-900 dark:text-zinc-100">{week.name}</h3>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                week.coveragePercent >= 80 
                  ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                  : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              }`}>
                {week.coveragePercent.toFixed(1)}%
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              {format(week.start, 'dd MMM', { locale: es })} - {format(week.end, 'dd MMM', { locale: es })}
            </p>
            <div className="mt-3 space-y-1">
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">{week.totalAuditsThisWeek}</span> auditorías realizadas
              </p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">{week.advisorsMeetingGoal}</span> / {advisors.length} asesores
              </p>
              <p className="text-xs text-zinc-500">con ≥ 2 auditorías</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
