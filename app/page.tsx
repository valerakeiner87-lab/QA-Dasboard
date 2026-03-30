'use client';

import React, { useState, useEffect } from 'react';
import { Plus, BarChart3, LogOut, LayoutDashboard, FileAudio, Clock } from 'lucide-react';
import { Audit, Advisor } from '@/lib/types';
import { AddAuditModal } from '@/components/AddAuditModal';
import { DashboardOverview } from '@/components/DashboardOverview';
import { AdvisorsList } from '@/components/AdvisorsList';
import { RecentAudits } from '@/components/RecentAudits';
import { AdvisorsManager } from '@/components/AdvisorsManager';
import { ProductivityPanel } from '@/components/ProductivityPanel';
import { WeeklyCoverage } from '@/components/WeeklyCoverage';
import { AIAuditor } from '@/components/AIAuditor';
import { TimeTracker } from '@/components/TimeTracker';
import { Auth } from '@/components/Auth';
import { supabase } from '@/lib/supabase';
import { Session } from '@supabase/supabase-js';

type Tab = 'dashboard' | 'ai-auditor' | 'time-tracker';

export default function Dashboard() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  
  const [audits, setAudits] = useState<Audit[]>([]);
  const [advisors, setAdvisors] = useState<Advisor[]>([]);
  const [qaName, setQaName] = useState('Keiner Valera');
  const [supportHours, setSupportHours] = useState('00:00:00');
  
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      if (!session?.user.id) return;

      // Fetch settings
      const { data: settingsData } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', session.user.id)
        .single();
        
      if (settingsData) {
        if (settingsData.qa_name) setQaName(settingsData.qa_name);
        if (settingsData.support_hours) setSupportHours(settingsData.support_hours);
      }

      // Fetch advisors
      const { data: advisorsData } = await supabase
        .from('advisors')
        .select('name, supervisor')
        .eq('user_id', session.user.id);
        
      if (advisorsData) {
        setAdvisors(advisorsData.map(a => ({ name: a.name, supervisor: a.supervisor })));
      }

      // Fetch audits
      const { data: auditsData } = await supabase
        .from('audits')
        .select('*')
        .eq('user_id', session.user.id);
        
      if (auditsData) {
        setAudits(auditsData.map(a => ({
          id: a.id,
          advisorName: a.advisor_name,
          date: a.date,
          score: a.score,
          criticalError: a.critical_error,
          observations: a.observations
        })));
      }
    };

    if (session) {
      fetchData();
    }
  }, [session]);

  const handleAddAudit = async (newAudit: Omit<Audit, 'id'>) => {
    if (!session?.user.id) return;
    
    const { data, error } = await supabase
      .from('audits')
      .insert([{
        user_id: session.user.id,
        advisor_name: newAudit.advisorName,
        date: newAudit.date,
        score: newAudit.score,
        critical_error: newAudit.criticalError,
        observations: newAudit.observations
      }])
      .select()
      .single();

    if (error) {
      console.error("Error adding audit", error);
      alert("Error al guardar la auditoría");
      return;
    }

    if (data) {
      const audit: Audit = {
        id: data.id,
        advisorName: data.advisor_name,
        date: data.date,
        score: data.score,
        criticalError: data.critical_error,
        observations: data.observations
      };
      setAudits((prev) => [...prev, audit]);
    }
  };

  const handleAddAdvisors = async (newAdvisors: Advisor[]) => {
    if (!session?.user.id) return;
    
    const toAdd = newAdvisors.filter(newAdv => !advisors.some(a => a.name === newAdv.name));
    if (toAdd.length === 0) return;

    const { error } = await supabase
      .from('advisors')
      .upsert(
        toAdd.map(adv => ({ name: adv.name, supervisor: adv.supervisor, user_id: session.user.id })),
        { onConflict: 'user_id,name' }
      );

    if (error) {
      console.error("Error adding advisors", error);
      alert("Error al guardar los asesores");
      return;
    }

    setAdvisors([...advisors, ...toAdd]);
  };

  const handleRemoveAdvisor = async (advisorName: string) => {
    if (!session?.user.id) return;
    
    const { error } = await supabase
      .from('advisors')
      .delete()
      .eq('name', advisorName)
      .eq('user_id', session.user.id);

    if (error) {
      console.error("Error removing advisor", error);
      alert("Error al eliminar el asesor");
      return;
    }

    setAdvisors(advisors.filter(a => a.name !== advisorName));
  };

  const handleUpdateQaName = async (name: string) => {
    setQaName(name);
    if (!session?.user.id) return;
    
    await supabase.from('user_settings').upsert({
      user_id: session.user.id,
      qa_name: name,
      support_hours: supportHours
    });
  };

  const handleUpdateSupportHours = async (hours: string) => {
    setSupportHours(hours);
    if (!session?.user.id) return;
    
    await supabase.from('user_settings').upsert({
      user_id: session.user.id,
      qa_name: qaName,
      support_hours: hours
    });
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950 text-zinc-500">Cargando...</div>;
  }

  if (!session) {
    return <Auth />;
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
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
              title="Cerrar sesión"
            >
              <LogOut className="h-4 w-4" />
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
            <DashboardOverview audits={audits} />
            
            <ProductivityPanel 
              audits={audits} 
              supportHours={supportHours}
              onSupportHoursChange={handleUpdateSupportHours}
            />
            
            <WeeklyCoverage audits={audits} advisors={advisors} />
            
            <AdvisorsManager 
              advisors={advisors} 
              onAddAdvisors={handleAddAdvisors}
              onRemoveAdvisor={handleRemoveAdvisor}
              qaName={qaName} 
              setQaName={handleUpdateQaName} 
            />
            
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <AdvisorsList audits={audits} advisors={advisors} />
              </div>
              <div className="lg:col-span-1">
                <RecentAudits audits={audits} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'ai-auditor' && (
          <AIAuditor />
        )}

        {activeTab === 'time-tracker' && (
          <TimeTracker session={session} />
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
