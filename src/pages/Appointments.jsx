import { useState, useEffect } from 'react';
import { CalendarDays } from 'lucide-react';
import { Appointment } from '@/api/dataProvider';
import AppointmentCard from '@/components/AppointmentCard';
import EmptyState from '@/components/EmptyState';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const statusOptions = [
  { value: '', label: 'Todos' },
  { value: 'agendado', label: 'Agendado' },
  { value: 'concluido', label: 'Concluído' },
  { value: 'cancelado', label: 'Cancelado' },
];

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    loadAppointments();
  }, []);

  async function loadAppointments() {
    try {
      const data = await Appointment.list('-date');
      data.sort((a, b) => {
        const dateComp = b.date.localeCompare(a.date);
        if (dateComp !== 0) return dateComp;
        return b.time.localeCompare(a.time);
      });
      setAppointments(data);
    } catch (err) {
      console.error('Erro ao carregar agendamentos:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleComplete(id) {
    try {
      await Appointment.update(id, { status: 'concluido' });
      loadAppointments();
    } catch (err) {
      console.error('Erro ao atualizar agendamento:', err);
    }
  }

  async function handleCancel(id) {
    try {
      await Appointment.update(id, { status: 'cancelado' });
      loadAppointments();
    } catch (err) {
      console.error('Erro ao cancelar agendamento:', err);
    }
  }

  async function handleDelete(id) {
    try {
      await Appointment.delete(id);
      loadAppointments();
    } catch (err) {
      console.error('Erro ao excluir agendamento:', err);
    }
  }

  const filtered = appointments.filter(a => {
    if (filterDate && a.date !== filterDate) return false;
    if (filterStatus && a.status !== filterStatus) return false;
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--primary)]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Agendamentos</h1>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="space-y-1">
          <Label htmlFor="filter_date" className="text-xs">Filtrar por data</Label>
          <Input
            id="filter_date"
            type="date"
            value={filterDate}
            onChange={e => setFilterDate(e.target.value)}
            className="w-44"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="filter_status" className="text-xs">Filtrar por status</Label>
          <select
            id="filter_status"
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="flex h-10 w-44 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {statusOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
        {(filterDate || filterStatus) && (
          <div className="flex items-end">
            <button
              onClick={() => { setFilterDate(''); setFilterStatus(''); }}
              className="text-sm text-[var(--primary)] hover:underline h-10 flex items-center"
            >
              Limpar filtros
            </button>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="Nenhum agendamento encontrado"
          description={
            filterDate || filterStatus
              ? 'Tente alterar os filtros.'
              : 'Nenhum agendamento cadastrado ainda.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map(appt => (
            <AppointmentCard
              key={appt.id}
              appointment={appt}
              showDate
              onComplete={handleComplete}
              onCancel={handleCancel}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
