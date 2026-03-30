import React, { useState, useEffect } from 'react';
import { Clock, Plus, Trash2, Save } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Session } from '@supabase/supabase-js';

interface TimeEntry {
  id: string;
  description: string;
  duration_minutes: number;
  date: string;
}

interface TimeTrackerProps {
  session: Session | null;
}

export function TimeTracker({ session }: TimeTrackerProps) {
  const [entries, setEntries] = useState<TimeEntry[]>([]);
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEntries = async () => {
      if (!session?.user.id) return;
      
      const today = new Date().toISOString().split('T')[0];
      
      const { data, error } = await supabase
        .from('time_entries')
        .select('*')
        .eq('user_id', session.user.id)
        .eq('date', today)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching time entries:', error);
      } else if (data) {
        setEntries(data);
      }
      setLoading(false);
    };

    if (session) {
      fetchEntries();
    }
  }, [session]);

  const handleAddEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !duration || !session?.user.id) return;

    const today = new Date().toISOString().split('T')[0];
    const newEntry = {
      user_id: session.user.id,
      description: description.trim(),
      duration_minutes: parseInt(duration, 10),
      date: today,
    };

    const { data, error } = await supabase
      .from('time_entries')
      .insert([newEntry])
      .select()
      .single();

    if (error) {
      console.error('Error adding time entry:', error);
      alert('Error al guardar la novedad.');
      return;
    }

    if (data) {
      setEntries([data, ...entries]);
      setDescription('');
      setDuration('');
    }
  };

  const handleDeleteEntry = async (id: string) => {
    if (!session?.user.id) return;

    const { error } = await supabase
      .from('time_entries')
      .delete()
      .eq('id', id)
      .eq('user_id', session.user.id);

    if (error) {
      console.error('Error deleting time entry:', error);
      alert('Error al eliminar la novedad.');
      return;
    }

    setEntries(entries.filter(entry => entry.id !== id));
  };

  const totalMinutes = entries.reduce((acc, curr) => acc + curr.duration_minutes, 0);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="mb-6 flex items-center justify-between border-b border-zinc-200 pb-4 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">Novedades y Tiempos</h2>
            <p className="text-sm text-zinc-500">Registra el tiempo dedicado a otras tareas hoy.</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-zinc-500">Total Hoy</p>
          <p className="text-xl font-bold text-orange-600 dark:text-orange-400">
            {hours}h {minutes}m
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Formulario */}
        <div className="md:col-span-1">
          <form onSubmit={handleAddEntry} className="space-y-4 rounded-lg border border-zinc-100 bg-zinc-50 p-4 dark:border-zinc-800/50 dark:bg-zinc-800/20">
            <div>
              <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Descripción de la Novedad</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={3}
                placeholder="Ej. Reunión de calibración, Feedback con asesor..."
                className="w-full rounded-lg border border-zinc-300 bg-white p-2.5 text-sm focus:border-orange-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300">Tiempo (Minutos)</label>
              <input
                type="number"
                min="1"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                required
                placeholder="Ej. 45"
                className="w-full rounded-lg border border-zinc-300 bg-white p-2.5 text-sm focus:border-orange-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
            </div>
            <button
              type="submit"
              disabled={!description.trim() || !duration}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white hover:bg-orange-700 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              Agregar Novedad
            </button>
          </form>
        </div>

        {/* Lista */}
        <div className="md:col-span-2">
          {loading ? (
            <div className="flex h-32 items-center justify-center text-zinc-500">Cargando...</div>
          ) : entries.length === 0 ? (
            <div className="flex h-32 items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 text-sm text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800/50">
              No hay novedades registradas hoy.
            </div>
          ) : (
            <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {entries.map((entry) => (
                  <li key={entry.id} className="flex items-center justify-between p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                    <div className="flex flex-col">
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">{entry.description}</span>
                      <span className="text-xs text-zinc-500">{entry.duration_minutes} minutos</span>
                    </div>
                    <button
                      onClick={() => handleDeleteEntry(entry.id)}
                      className="rounded p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                      title="Eliminar"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
