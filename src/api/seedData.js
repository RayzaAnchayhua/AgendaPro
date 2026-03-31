const SEED_KEY = 'agendapro_seeded';

function setStore(entityName, data) {
  localStorage.setItem(`agendapro_${entityName}`, JSON.stringify(data));
}

function addMeta(records) {
  const now = new Date().toISOString();
  return records.map((r, i) => ({
    id: `seed_${r._entity || 'x'}_${i + 1}`,
    ...r,
    _entity: undefined,
    created_date: now,
    updated_date: now,
  }));
}

const clients = [
  { full_name: 'Maria Silva', phone: '(11) 99999-1111', email: 'maria@email.com' },
  { full_name: 'João Oliveira', phone: '(11) 99999-2222', email: 'joao@email.com' },
  { full_name: 'Ana Santos', phone: '(11) 99999-3333', email: 'ana@email.com' },
  { full_name: 'Carlos Pereira', phone: '(11) 99999-4444', email: 'carlos@email.com' },
  { full_name: 'Fernanda Costa', phone: '(11) 99999-5555', email: 'fernanda@email.com' },
];

const services = [
  { name: 'Corte de Cabelo', description: 'Corte masculino ou feminino', duration_minutes: 30, price: 50 },
  { name: 'Manicure', description: 'Tratamento e esmaltação das unhas', duration_minutes: 45, price: 35 },
  { name: 'Massagem Relaxante', description: 'Massagem corporal de relaxamento', duration_minutes: 60, price: 120 },
  { name: 'Coloração', description: 'Coloração completa dos cabelos', duration_minutes: 90, price: 150 },
  { name: 'Limpeza de Pele', description: 'Limpeza e hidratação facial', duration_minutes: 60, price: 80 },
];

export function seedIfNeeded() {
  if (localStorage.getItem(SEED_KEY)) return;

  const seededClients = addMeta(clients.map(c => ({ ...c, _entity: 'client' })));
  const seededServices = addMeta(services.map(s => ({ ...s, _entity: 'service' })));

  const appointments = [
    {
      client_id: seededClients[0].id,
      client_name: seededClients[0].full_name,
      service_id: seededServices[0].id,
      service_name: seededServices[0].name,
      date: '2026-03-29',
      time: '09:00',
      end_time: '09:30',
      duration_minutes: 30,
      price: 50,
      status: 'concluido',
      notes: '',
    },
    {
      client_id: seededClients[1].id,
      client_name: seededClients[1].full_name,
      service_id: seededServices[2].id,
      service_name: seededServices[2].name,
      date: '2026-03-29',
      time: '10:00',
      end_time: '11:00',
      duration_minutes: 60,
      price: 120,
      status: 'concluido',
      notes: 'Cliente preferiu pressão leve',
    },
    {
      client_id: seededClients[2].id,
      client_name: seededClients[2].full_name,
      service_id: seededServices[1].id,
      service_name: seededServices[1].name,
      date: '2026-03-29',
      time: '14:00',
      end_time: '14:45',
      duration_minutes: 45,
      price: 35,
      status: 'cancelado',
      notes: '',
    },
    {
      client_id: seededClients[3].id,
      client_name: seededClients[3].full_name,
      service_id: seededServices[3].id,
      service_name: seededServices[3].name,
      date: '2026-03-30',
      time: '09:00',
      end_time: '10:30',
      duration_minutes: 90,
      price: 150,
      status: 'agendado',
      notes: 'Primeira coloração',
    },
    {
      client_id: seededClients[4].id,
      client_name: seededClients[4].full_name,
      service_id: seededServices[4].id,
      service_name: seededServices[4].name,
      date: '2026-03-30',
      time: '11:00',
      end_time: '12:00',
      duration_minutes: 60,
      price: 80,
      status: 'agendado',
      notes: '',
    },
    {
      client_id: seededClients[0].id,
      client_name: seededClients[0].full_name,
      service_id: seededServices[0].id,
      service_name: seededServices[0].name,
      date: '2026-03-30',
      time: '14:00',
      end_time: '14:30',
      duration_minutes: 30,
      price: 50,
      status: 'agendado',
      notes: '',
    },
  ];

  const seededAppointments = addMeta(appointments.map(a => ({ ...a, _entity: 'appt' })));

  setStore('Client', seededClients);
  setStore('Service', seededServices);
  setStore('Appointment', seededAppointments);

  localStorage.setItem(SEED_KEY, 'true');
}
