import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { 
  Users, TrendingUp, Clock, Target, Search, 
  BarChart3, LayoutDashboard, ClipboardList, ChevronRight, AlertCircle, FileText
} from 'lucide-react';
import { Advisor, ProductivityHistory, Audit } from '@/lib/types';

interface FijoSoporteDashboardProps {
  advisors: Advisor[];
  productivityHistory: ProductivityHistory[];
  qaName: string;
  audits: Audit[];
}

const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6'];

const Card = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <div className={`bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden dark:bg-zinc-900 dark:border-zinc-800 ${className}`}>
    {children}
  </div>
);

const StatCard = ({ title, value, icon: Icon, trend, color }: any) => (
  <Card className="p-5">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-zinc-400">{title}</p>
        <h3 className="text-2xl font-bold mt-1 text-slate-900 dark:text-zinc-100">{value}</h3>
        {trend && (
          <p className={`text-xs mt-2 font-medium ${trend > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
            {trend > 0 ? '+' : ''}{trend}% vs mes anterior
          </p>
        )}
      </div>
      <div className={`p-3 rounded-lg ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
    </div>
  </Card>
);

export function FijoSoporteDashboard({ advisors, productivityHistory, qaName, audits }: FijoSoporteDashboardProps) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTenure, setFilterTenure] = useState('All');

  const META_TMO = 372;
  const META_TNPS = 0.70;

  const filteredAgents = useMemo(() => {
    return advisors.filter(agent => {
      const matchesSearch = agent.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            (agent.cedula && agent.cedula.includes(searchTerm));
      const matchesTenure = filterTenure === 'All' || agent.tenure === filterTenure;
      return matchesSearch && matchesTenure;
    });
  }, [advisors, searchTerm, filterTenure]);

  const averageTMO = filteredAgents.length > 0 
    ? (filteredAgents.reduce((acc, a) => acc + (a.tmo || 0), 0) / filteredAgents.length).toFixed(1)
    : "0.0";
  const averageTNPS = filteredAgents.length > 0
    ? (filteredAgents.reduce((acc, a) => acc + (a.tnps || 0), 0) / filteredAgents.length).toFixed(2)
    : "0.00";

  // Calculate Quality KPIs
  const calidadTransaccional = audits.length > 0 
    ? (audits.reduce((acc, a) => acc + a.score, 0) / audits.length).toFixed(1)
    : "0.0";
    
  const precisionCritica = audits.length > 0
    ? ((audits.filter(a => !a.criticalError).length / audits.length) * 100).toFixed(1)
    : "0.0";
    
  const cumplimientoMuestreo = advisors.length > 0
    ? ((audits.length / (advisors.length * 4)) * 100).toFixed(1)
    : "0.0";

  // Calculate Error Distribution
  const errorDistribution = useMemo(() => {
    const counts: Record<string, number> = { 'Proceso': 0, 'Herramientas': 0, 'Conocimiento': 0, 'Cumplimiento': 0 };
    audits.forEach(a => {
      if (a.errorType && a.errorType !== 'Ninguno') {
        counts[a.errorType] = (counts[a.errorType] || 0) + 1;
      }
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value })).filter(d => d.value > 0);
  }, [audits]);

  // Calculate Quality Trend (last 7 days)
  const qualityTrend = useMemo(() => {
    const last7Days = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const dayAudits = audits.filter(a => a.date === date);
      const avgScore = dayAudits.length > 0 
        ? dayAudits.reduce((acc, a) => acc + a.score, 0) / dayAudits.length 
        : null;
      return { date: date.substring(5), score: avgScore };
    });
  }, [audits]);

  return (
    <div className="flex flex-col md:flex-row font-sans text-slate-900 dark:text-zinc-100 gap-6">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-white p-6 flex flex-col rounded-xl shrink-0">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-rose-600 p-2 rounded-lg">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">Fijo Soporte</h1>
        </div>

        <nav className="space-y-2 flex-grow">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span>Tablero de Control</span>
          </button>
          <button 
            onClick={() => setActiveTab('ojt')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'ojt' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <Users className="w-5 h-5" />
            <span>Monitoreo OJT</span>
          </button>
          <button 
            onClick={() => setActiveTab('fatal-errors')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'fatal-errors' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <AlertCircle className="w-5 h-5" />
            <span>Errores Críticos</span>
          </button>
          <button 
            onClick={() => setActiveTab('stack-rank')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'stack-rank' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <BarChart3 className="w-5 h-5" />
            <span>Stack Rank</span>
          </button>
          <button 
            onClick={() => setActiveTab('audits')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'audits' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}
          >
            <FileText className="w-5 h-5" />
            <span>Auditorías</span>
          </button>
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold">
              {qaName.substring(0, 2).toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium">{qaName}</p>
              <p className="text-xs text-slate-500">Supervisor</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-grow overflow-hidden">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold">
              {activeTab === 'dashboard' && 'Tablero de Control'}
              {activeTab === 'ojt' && 'Monitoreo OJT'}
              {activeTab === 'fatal-errors' && 'Errores Críticos'}
              {activeTab === 'stack-rank' && 'Análisis de Agentes'}
              {activeTab === 'audits' && 'Auditoría y Calibración'}
            </h2>
            <p className="text-slate-500 dark:text-zinc-400">Marzo - Abril 2026</p>
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative flex-grow md:flex-grow-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Buscar cedula o agente..."
                className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-rose-500/20 dark:bg-zinc-900 dark:border-zinc-700"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </header>

        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard title="Calidad Transaccional" value={`${calidadTransaccional}%`} icon={Target} color="bg-blue-500" />
              <StatCard title="Precisión Crítica" value={`${precisionCritica}%`} icon={AlertCircle} color="bg-rose-500" />
              <StatCard title="Cumplimiento Muestreo" value={`${cumplimientoMuestreo}%`} icon={ClipboardList} color="bg-emerald-500" />
              <StatCard title="CSAT (tNPS)" value={`${(parseFloat(averageTNPS) * 100).toFixed(0)}%`} icon={Users} color="bg-amber-500" />
            </div>

            {/* Main Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6">
                <h4 className="font-bold mb-6 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-blue-500" />
                  Tendencia de Calidad (Últimos 7 días)
                </h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={qualityTrend}>
                      <defs>
                        <linearGradient id="colorQuality" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                      <YAxis stroke="#94a3b8" fontSize={12} domain={[0, 100]} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      />
                      <Area type="monotone" dataKey="score" stroke="#3b82f6" fillOpacity={1} fill="url(#colorQuality)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="p-6">
                <h4 className="font-bold mb-6 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-rose-500" />
                  Distribución de Errores
                </h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={errorDistribution}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {errorDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'ojt' && (
          <Card>
            <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h4 className="font-bold">Seguimiento de Objetivo OJT</h4>
              <p className="text-sm text-slate-500">Meta: 4 muestras por ciclo</p>
            </div>
            <div className="p-4 space-y-6">
              {filteredAgents.map(agent => {
                const agentAudits = audits.filter(a => a.advisorName === agent.name).length;
                const progress = Math.min((agentAudits / 4) * 100, 100);
                let colorClass = 'bg-orange-500';
                if (progress === 100) colorClass = 'bg-emerald-500';
                else if (progress >= 50) colorClass = 'bg-blue-500';

                return (
                  <div key={agent.id || agent.name} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{agent.name}</span>
                      <span className="text-slate-500">{agentAudits} / 4 muestras</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${colorClass} transition-all duration-500`} 
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {activeTab === 'fatal-errors' && (
          <Card>
            <div className="p-4 border-b border-slate-100 dark:border-zinc-800">
              <h4 className="font-bold text-rose-600 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                Alertas de Errores Críticos
              </h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-zinc-800/50 text-slate-500 dark:text-zinc-400 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Fecha</th>
                    <th className="px-6 py-4 font-semibold">Agente</th>
                    <th className="px-6 py-4 font-semibold">Boleta</th>
                    <th className="px-6 py-4 font-semibold">Tipo de Error</th>
                    <th className="px-6 py-4 font-semibold">Descripción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                  {audits.filter(a => a.criticalError).map((audit) => (
                    <tr key={audit.id} className="hover:bg-rose-50 dark:hover:bg-rose-900/10 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{audit.date}</td>
                      <td className="px-6 py-4 font-medium">{audit.advisorName}</td>
                      <td className="px-6 py-4 text-sm font-mono">{audit.ticketNumber || 'N/A'}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400">
                          {audit.errorType || 'No especificado'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 dark:text-zinc-400 max-w-xs truncate" title={audit.observations}>
                        {audit.observations}
                      </td>
                    </tr>
                  ))}
                  {audits.filter(a => a.criticalError).length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                        No se han detectado errores críticos en este periodo.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {activeTab === 'stack-rank' && (
          <Card>
            <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h4 className="font-bold">Clasificación de Agentes (Stack Rank)</h4>
              <div className="flex gap-2">
                <select 
                  className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none dark:bg-zinc-800 dark:border-zinc-700"
                  value={filterTenure}
                  onChange={(e) => setFilterTenure(e.target.value)}
                >
                  <option value="All">Todos los Tenures</option>
                  <option value="12+">12+</option>
                  <option value="9-12">9-12</option>
                  <option value="0-3">0-3</option>
                  <option value="NH">NH (Nuevos)</option>
                </select>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-zinc-800/50 text-slate-500 dark:text-zinc-400 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Rank</th>
                    <th className="px-6 py-4 font-semibold">Agente</th>
                    <th className="px-6 py-4 font-semibold text-center">Calidad Promedio</th>
                    <th className="px-6 py-4 font-semibold text-center">Muestras</th>
                    <th className="px-6 py-4 font-semibold text-center">Errores Críticos</th>
                    <th className="px-6 py-4 font-semibold text-center">Estatus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                  {filteredAgents
                    .map(agent => {
                      const agentAudits = audits.filter(a => a.advisorName === agent.name);
                      const avgScore = agentAudits.length > 0 
                        ? agentAudits.reduce((acc, a) => acc + a.score, 0) / agentAudits.length 
                        : 0;
                      const criticals = agentAudits.filter(a => a.criticalError).length;
                      return { ...agent, avgScore, samples: agentAudits.length, criticals };
                    })
                    .sort((a, b) => b.avgScore - a.avgScore)
                    .map((agent, index) => (
                    <tr key={agent.id || agent.name} className="hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors">
                      <td className="px-6 py-4 font-bold text-slate-400">#{index + 1}</td>
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-zinc-100">{agent.name}</div>
                          <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                            <span className="bg-slate-200 dark:bg-zinc-700 px-1.5 rounded text-[10px]">{agent.tenure || 'N/A'}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`font-mono font-medium ${agent.avgScore >= 90 ? 'text-emerald-600' : agent.avgScore >= 80 ? 'text-amber-500' : 'text-rose-600'}`}>
                          {agent.avgScore.toFixed(1)}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center font-medium">
                        {agent.samples}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`font-medium ${agent.criticals > 0 ? 'text-rose-600' : 'text-slate-500'}`}>
                          {agent.criticals}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {agent.avgScore >= 85 && agent.criticals === 0 ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 text-xs font-bold">
                            TOP PERFORMER
                          </span>
                        ) : agent.avgScore < 75 || agent.criticals > 0 ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 text-xs font-bold">
                            BOTTOM PERFORMER
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 text-xs font-bold">
                            PROMEDIO
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {activeTab === 'audits' && (
          <Card>
            <div className="p-4 border-b border-slate-100 dark:border-zinc-800 flex justify-between items-center">
              <h4 className="font-bold flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-500" />
                Historial de Auditorías
              </h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 dark:bg-zinc-800/50 text-slate-500 dark:text-zinc-400 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Fecha</th>
                    <th className="px-6 py-4 font-semibold">Agente</th>
                    <th className="px-6 py-4 font-semibold">Boleta</th>
                    <th className="px-6 py-4 font-semibold text-center">Calificación</th>
                    <th className="px-6 py-4 font-semibold">Tipo de Error</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                  {audits.slice().reverse().map((audit) => (
                    <tr key={audit.id} className="hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm">{audit.date}</td>
                      <td className="px-6 py-4 font-medium">{audit.advisorName}</td>
                      <td className="px-6 py-4 text-sm font-mono">{audit.ticketNumber || 'N/A'}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`font-mono font-medium ${audit.criticalError ? 'text-rose-600' : audit.score >= 90 ? 'text-emerald-600' : audit.score >= 80 ? 'text-amber-500' : 'text-rose-600'}`}>
                          {audit.criticalError ? '0 (Fatal)' : `${audit.score}%`}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 dark:bg-zinc-700 dark:text-zinc-300">
                          {audit.errorType || 'Ninguno'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {audits.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                        No hay auditorías registradas.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
