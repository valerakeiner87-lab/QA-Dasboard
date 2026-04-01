'use client';

import React, { useState, useEffect } from 'react';
import { Plus, BarChart3, LayoutDashboard, FileAudio, Clock } from 'lucide-react';
import { Audit, Advisor, ProductivityHistory } from '@/lib/types';
import { AddAuditModal } from '@/components/AddAuditModal';
import { AdvisorsManager } from '@/components/AdvisorsManager';
import { AIAuditor } from '@/components/AIAuditor';
import { TimeTracker } from '@/components/TimeTracker';

import { FijoSoporteDashboard } from '@/components/FijoSoporteDashboard';

type Tab = 'dashboard' | 'ai-auditor' | 'time-tracker';

const MOCK_AGENTS: Advisor[] = [
  { id: "1", name: "Ana Maria Jaramillo Ballesteros", cedula: "1043122200", tenure: "12+", supervisor: "Cindy Johana Palma", tmo: 301, tnps: 0.53, encuestas: 19, nps: 0.47, cumplimiento: 0.81 },
  { id: "2", name: "Andrea Carolina Muñoz Sánchez", cedula: "1043122484", tenure: "0-3", supervisor: "Angie Juliana Cervantes", tmo: 401, tnps: 0.54, encuestas: 57, nps: 0.73, cumplimiento: 0.72 },
  { id: "3", name: "Angelica Beatriz Ramirez Jaramillo", cedula: "55237848", tenure: "9-12", supervisor: "Sammyn Jou Acuña", tmo: 374, tnps: 0.75, encuestas: 61, nps: 0.75, cumplimiento: 0.85 },
  { id: "4", name: "Betzy Juliana Baron Mulett", cedula: "1002021794", tenure: "0-3", supervisor: "Cindy Johana Palma", tmo: 491, tnps: 0.64, encuestas: 46, nps: 0.76, cumplimiento: 0.65 },
  { id: "5", name: "Lohana Maria Mejia Estrada", cedula: "1002132436", tenure: "9-12", supervisor: "Sammyn Jou Acuña", tmo: 400, tnps: 0.92, encuestas: 49, nps: 0.89, cumplimiento: 0.90 },
  { id: "6", name: "Melani Daniela Barrios Hernández", cedula: "1126251607", tenure: "0-3", supervisor: "Angie Juliana Cervantes", tmo: 329, tnps: 0.75, encuestas: 52, nps: 0.71, cumplimiento: 0.78 },
];

const MOCK_PRODUCTIVITY_HISTORY: ProductivityHistory[] = [
  { fecha: '2026-03-30', mis: 0, forms: 9, objetivo: 11.11, cumplimiento: 0.81, horasLab: 8, horasSop: 4, cumplimientoAjustado: 1.62 },
  { fecha: '2026-03-31', mis: 8, forms: 0, objetivo: 11.11, cumplimiento: 0.72, horasLab: 8, horasSop: 2.5, cumplimientoAjustado: 1.04 },
  { fecha: '2026-04-01', mis: 10, forms: 2, objetivo: 11.11, cumplimiento: 0.95, horasLab: 8, horasSop: 1, cumplimientoAjustado: 1.20 },
  { fecha: '2026-04-02', mis: 7, forms: 5, objetivo: 11.11, cumplimiento: 0.88, horasLab: 8, horasSop: 3, cumplimientoAjustado: 1.45 },
  { fecha: '2026-04-03', mis: 9, forms: 3, objetivo: 11.11, cumplimiento: 0.92, horasLab: 8, horasSop: 2, cumplimientoAjustado: 1.30 },
];

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  
  const [audits, setAudits] = useState<Audit[]>([]);
  const [advisors, setAdvisors] = useState<Advisor[]>([]);
  const [productivityHistory, setProductivityHistory] = useState<ProductivityHistory[]>([]);
  const [qaName, setQaName] = useState('Keiner Valera');
  const [supportHours, setSupportHours] = useState('00:00:00');
  
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    // Load data from localStorage
    const storedAudits = localStorage.getItem('audits');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (storedAudits) setAudits(JSON.parse(storedAudits));

    const storedAdvisors = localStorage.getItem('advisors');
    if (storedAdvisors) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAdvisors(JSON.parse(storedAdvisors));
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAdvisors(MOCK_AGENTS);
    }

    const storedProductivity = localStorage.getItem('productivityHistory');
    if (storedProductivity) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProductivityHistory(JSON.parse(storedProductivity));
    } else {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProductivityHistory(MOCK_PRODUCTIVITY_HISTORY);
    }

    const storedQaName = localStorage.getItem('qaName');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (storedQaName) setQaName(storedQaName);

    const storedSupportHours = localStorage.getItem('supportHours');
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (storedSupportHours) setSupportHours(storedSupportHours);

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(false);
  }, []);

  // Save to localStorage whenever state changes
  useEffect(() => {
    if (!loading) {
      localStorage.setItem('audits', JSON.stringify(audits));
      localStorage.setItem('advisors', JSON.stringify(advisors));
      localStorage.setItem('productivityHistory', JSON.stringify(productivityHistory));
      localStorage.setItem('qaName', qaName);
      localStorage.setItem('supportHours', supportHours);
    }
  }, [audits, advisors, productivityHistory, qaName, supportHours, loading]);

  const handleAddAudit = async (newAudit: Omit<Audit, 'id'>) => {
    const audit: Audit = {
      ...newAudit,
      id: crypto.randomUUID()
    };
    setAudits((prev) => [...prev, audit]);
  };

  const handleAddAdvisors = async (newAdvisors: Advisor[]) => {
    const toAdd = newAdvisors.filter(newAdv => !advisors.some(a => a.name === newAdv.name));
    if (toAdd.length === 0) return;
    setAdvisors([...advisors, ...toAdd]);
  };

  const handleRemoveAdvisor = async (advisorName: string) => {
    setAdvisors(advisors.filter(a => a.name !== advisorName));
  };

  const handleUpdateQaName = async (name: string) => {
    setQaName(name);
  };

  const handleUpdateSupportHours = async (hours: string) => {
    setSupportHours(hours);
  };

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/80 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-600 text-white shadow-sm">
              <BarChart3 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">Claro Guatemala</h1>
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">Panel de Calidad</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-zinc-900"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Nueva Auditoría</span>
            </button>
          </div>
        </div>
        
        {/* Tabs */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8 border-b border-zinc-200 dark:border-zinc-800">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center gap-2 border-b-2 py-4 text-sm font-medium transition-colors ${
                activeTab === 'dashboard'
                  ? 'border-red-600 text-red-600 dark:border-red-500 dark:text-red-400'
                  : 'border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-300'
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab('ai-auditor')}
              className={`flex items-center gap-2 border-b-2 py-4 text-sm font-medium transition-colors ${
                activeTab === 'ai-auditor'
                  ? 'border-purple-600 text-purple-600 dark:border-purple-500 dark:text-purple-400'
                  : 'border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-300'
              }`}
            >
              <FileAudio className="h-4 w-4" />
              Auditoría IA
            </button>
            <button
              onClick={() => setActiveTab('time-tracker')}
              className={`flex items-center gap-2 border-b-2 py-4 text-sm font-medium transition-colors ${
                activeTab === 'time-tracker'
                  ? 'border-orange-600 text-orange-600 dark:border-orange-500 dark:text-orange-400'
                  : 'border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-300'
              }`}
            >
              <Clock className="h-4 w-4" />
              Novedades y Tiempos
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            <FijoSoporteDashboard 
              advisors={advisors} 
              productivityHistory={productivityHistory} 
              qaName={qaName}
              audits={audits}
            />
            
            <div className="mt-12 border-t border-slate-200 dark:border-zinc-800 pt-8">
              <h3 className="text-xl font-bold mb-6">Gestión de Asesores</h3>
              <AdvisorsManager 
                advisors={advisors} 
                onAddAdvisors={handleAddAdvisors}
                onRemoveAdvisor={handleRemoveAdvisor}
                qaName={qaName} 
                setQaName={handleUpdateQaName} 
              />
            </div>
          </div>
        )}

        {activeTab === 'ai-auditor' && (
          <AIAuditor />
        )}

        {activeTab === 'time-tracker' && (
          <TimeTracker />
        )}
      </main>

      <AddAuditModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddAudit}
        advisors={advisors}
      />
    </div>
  );
}
