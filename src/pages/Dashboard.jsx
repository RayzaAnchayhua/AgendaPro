import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarDays, CheckCircle2, Users, DollarSign, Plus } from 'lucide-react';
import { Appointment, Client } from '@/api/dataProvider';
import StatCard from '@/components/StatCard';
import AppointmentCard from '@/components/AppointmentCard';
import EmptyState from '@/components/EmptyState';
import { Button } from '@/components/ui/button';

export default function Dashboard() {
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [completedCount, setCompletedCount] = useState(0);
  const [totalClients, setTotalClients] = useState(0);
  const [expectedRevenue, setExpectedRevenue] = useState(0);
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);

  const today = format(new Date(), 'yyyy-MM-dd');
  const formattedDate = format(new Date(), "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR });

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [allAppointments, clients] = await Promise.all([
        Appointment.filter({ date: today }),
        Client.list(),
      ]);

      setTodayAppointments(allAppointments);
      setTotalClients(clients.length);

      const completed = allAppointments.filter(a => a.status === 'concluido');
      setCompletedCount(completed.length);

      const scheduled = allAppointments.filter(a => a.status === 'agendado');
      const revenue = allAppointments
        .filter(a => a.status === 'agendado' || a.status === 'concluido')
        .reduce((sum, a) => sum + (a.price || 0), 0);
      setExpectedRevenue(revenue);

      const now = format(new Date(), 'HH:mm');
      const upcomingList = scheduled
        .filter(a => a.time >= now)
        .sort((a, b) => a.time.localeCompare(b.time));
      setUpcoming(upcomingList);
    } catch (err) {
      console.error('Erro ao carregar dashboard:', err);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--primary)]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">{formattedDate}</p>
        </div>
        <Link to="/new-appointment">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Novo Agendamento
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Agendamentos Hoje"
          value={todayAppointments.length}
          icon={CalendarDays}
          description="Total de agendamentos do dia"
        />
        <StatCard
          title="Concluídos"
          value={completedCount}
          icon={CheckCircle2}
          description="Atendimentos finalizados"
        />
        <StatCard
          title="Total de Clientes"
          value={totalClients}
          icon={Users}
          description="Clientes cadastrados"
        />
        <StatCard
          title="Receita Prevista"
          value={`R$ ${expectedRevenue.toFixed(2)}`}
          icon={DollarSign}
          description="Receita esperada para hoje"
        />
      </div>

      <div>
        <h2 className="text-lg font-semibold mb-3">Próximos Horários</h2>
        {upcoming.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="Nenhum horário pendente"
            description="Não há mais agendamentos para hoje."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {upcoming.map(appt => (
              <AppointmentCard key={appt.id} appointment={appt} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
