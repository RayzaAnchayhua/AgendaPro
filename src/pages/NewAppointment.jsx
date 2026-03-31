import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { CalendarPlus, AlertTriangle, Check } from 'lucide-react';
import { Client, Service, Appointment } from '@/api/dataProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

function generateTimeSlots() {
  const slots = [];
  for (let h = 8; h < 20; h++) {
    slots.push(`${String(h).padStart(2, '0')}:00`);
    if (h < 19 || (h === 19 && false)) {
      slots.push(`${String(h).padStart(2, '0')}:30`);
    }
  }
  // 08:00 to 19:30
  return slots.filter(s => s <= '19:30');
}

function timeToMinutes(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

const TIME_SLOTS = generateTimeSlots();

export default function NewAppointment() {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [services, setServices] = useState([]);
  const [existingAppts, setExistingAppts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [selectedClientId, setSelectedClientId] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedTime, setSelectedTime] = useState('');
  const [notes, setNotes] = useState('');

  const selectedClient = clients.find(c => c.id === selectedClientId);
  const selectedService = services.find(s => s.id === selectedServiceId);

  useEffect(() => {
    async function load() {
      try {
        const [c, s] = await Promise.all([Client.list('full_name'), Service.list('name')]);
        setClients(c);
        setServices(s);
      } catch (err) {
        console.error('Erro ao carregar dados:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    if (!selectedDate) return;
    async function loadAppts() {
      try {
        const appts = await Appointment.filter({ date: selectedDate });
        setExistingAppts(appts.filter(a => a.status === 'agendado' || a.status === 'concluido'));
      } catch (err) {
        console.error('Erro ao carregar agendamentos:', err);
      }
    }
    loadAppts();
  }, [selectedDate]);

  const occupiedSlots = useMemo(() => {
    const occupied = new Set();
    for (const appt of existingAppts) {
      const start = timeToMinutes(appt.time);
      const dur = appt.duration_minutes || 30;
      for (let m = start; m < start + dur; m += 30) {
        occupied.add(minutesToTime(m));
      }
    }
    return occupied;
  }, [existingAppts]);

  const hasConflict = useMemo(() => {
    if (!selectedTime || !selectedService) return false;
    const start = timeToMinutes(selectedTime);
    const dur = selectedService.duration_minutes;
    for (let m = start; m < start + dur; m += 30) {
      if (occupiedSlots.has(minutesToTime(m))) return true;
    }
    return false;
  }, [selectedTime, selectedService, occupiedSlots]);

  const endTime = useMemo(() => {
    if (!selectedTime || !selectedService) return '';
    return minutesToTime(timeToMinutes(selectedTime) + selectedService.duration_minutes);
  }, [selectedTime, selectedService]);

  const canSubmit =
    selectedClientId && selectedServiceId && selectedDate && selectedTime && !hasConflict && !saving;

  async function handleSubmit() {
    if (!canSubmit) return;
    setSaving(true);
    try {
      await Appointment.create({
        client_id: selectedClientId,
        client_name: selectedClient.full_name,
        service_id: selectedServiceId,
        service_name: selectedService.name,
        date: selectedDate,
        time: selectedTime,
        end_time: endTime,
        duration_minutes: selectedService.duration_minutes,
        price: selectedService.price,
        status: 'agendado',
        notes,
      });
      navigate('/appointments');
    } catch (err) {
      console.error('Erro ao criar agendamento:', err);
    } finally {
      setSaving(false);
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
    <div className="space-y-6 max-w-3xl">
      <h1 className="text-2xl font-bold">Novo Agendamento</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="client">Cliente *</Label>
          <select
            id="client"
            value={selectedClientId}
            onChange={e => setSelectedClientId(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Selecione um cliente</option>
            {clients.map(c => (
              <option key={c.id} value={c.id}>{c.full_name}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="service">Serviço *</Label>
          <select
            id="service"
            value={selectedServiceId}
            onChange={e => {
              setSelectedServiceId(e.target.value);
              setSelectedTime('');
            }}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="">Selecione um serviço</option>
            {services.map(s => (
              <option key={s.id} value={s.id}>
                {s.name} — {s.duration_minutes}min — R$ {s.price?.toFixed(2)}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="date">Data *</Label>
        <Input
          id="date"
          type="date"
          value={selectedDate}
          onChange={e => {
            setSelectedDate(e.target.value);
            setSelectedTime('');
          }}
          className="max-w-xs"
        />
      </div>

      {selectedServiceId && selectedDate && (
        <div className="space-y-2">
          <Label>Horário *</Label>
          <p className="text-xs text-muted-foreground mb-2">
            Selecione o horário de início. Horários ocupados estão riscados.
          </p>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
            {TIME_SLOTS.map(slot => {
              const isOccupied = occupiedSlots.has(slot);
              const isSelected = selectedTime === slot;
              return (
                <button
                  key={slot}
                  disabled={isOccupied}
                  onClick={() => setSelectedTime(slot)}
                  className={`
                    py-2 px-1 rounded-lg text-sm font-medium border transition-all
                    ${isOccupied
                      ? 'line-through text-muted-foreground bg-muted cursor-not-allowed opacity-50'
                      : isSelected
                        ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm'
                        : 'bg-card hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer'}
                  `}
                >
                  {slot}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {hasConflict && (
        <div className="flex items-center gap-3 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800">
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <div>
            <p className="font-semibold text-sm">Conflito de horário!</p>
            <p className="text-xs">
              O serviço selecionado ({selectedService?.duration_minutes}min) conflita com
              um agendamento existente. Escolha outro horário.
            </p>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="notes">Observações</Label>
        <Textarea
          id="notes"
          value={notes}
          onChange={e => setNotes(e.target.value)}
          placeholder="Observações adicionais (opcional)"
          rows={2}
        />
      </div>

      {selectedClient && selectedService && selectedTime && !hasConflict && (
        <div className="bg-card border rounded-xl p-4 space-y-2">
          <h3 className="font-semibold text-sm">Resumo do Agendamento</h3>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
            <span className="text-muted-foreground">Cliente:</span>
            <span className="font-medium">{selectedClient.full_name}</span>
            <span className="text-muted-foreground">Serviço:</span>
            <span className="font-medium">{selectedService.name}</span>
            <span className="text-muted-foreground">Data:</span>
            <span className="font-medium">{selectedDate}</span>
            <span className="text-muted-foreground">Horário:</span>
            <span className="font-medium">{selectedTime} — {endTime}</span>
            <span className="text-muted-foreground">Duração:</span>
            <span className="font-medium">{selectedService.duration_minutes} min</span>
            <span className="text-muted-foreground">Preço:</span>
            <span className="font-medium text-[var(--primary)]">
              R$ {selectedService.price?.toFixed(2)}
            </span>
          </div>
        </div>
      )}

      <Button
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="gap-2"
        size="lg"
      >
        {saving ? (
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
        ) : (
          <Check className="h-4 w-4" />
        )}
        Confirmar Agendamento
      </Button>
    </div>
  );
}
