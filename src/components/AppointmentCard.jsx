import { Clock, User, Scissors, Trash2, CheckCircle2, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const statusConfig = {
  agendado: { label: 'Agendado', className: 'bg-blue-100 text-blue-800 hover:bg-blue-100' },
  concluido: { label: 'Concluído', className: 'bg-green-100 text-green-800 hover:bg-green-100' },
  cancelado: { label: 'Cancelado', className: 'bg-red-100 text-red-800 hover:bg-red-100' },
};

export default function AppointmentCard({
  appointment,
  onComplete,
  onCancel,
  onDelete,
  showDate = false,
}) {
  const config = statusConfig[appointment.status] || statusConfig.agendado;

  return (
    <div className="group bg-card rounded-xl border p-4 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <Badge className={config.className}>{config.label}</Badge>
            {showDate && (
              <span className="text-xs text-muted-foreground">{appointment.date}</span>
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="font-medium truncate">{appointment.client_name}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Scissors className="h-4 w-4 text-muted-foreground shrink-0" />
              <span className="truncate">{appointment.service_name}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4 shrink-0" />
              <span>{appointment.time} — {appointment.end_time}</span>
              <span className="text-xs">({appointment.duration_minutes}min)</span>
            </div>
          </div>

          {appointment.notes && (
            <p className="mt-2 text-xs text-muted-foreground italic">
              {appointment.notes}
            </p>
          )}

          <p className="mt-2 text-sm font-semibold text-[var(--primary)]">
            R$ {appointment.price?.toFixed(2)}
          </p>
        </div>

        <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {appointment.status === 'agendado' && onComplete && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
              onClick={() => onComplete(appointment.id)}
              title="Marcar como concluído"
            >
              <CheckCircle2 className="h-4 w-4" />
            </Button>
          )}
          {appointment.status === 'agendado' && onCancel && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-orange-600 hover:text-orange-700 hover:bg-orange-50"
              onClick={() => onCancel(appointment.id)}
              title="Cancelar"
            >
              <XCircle className="h-4 w-4" />
            </Button>
          )}
          {onDelete && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive hover:bg-red-50"
              onClick={() => onDelete(appointment.id)}
              title="Excluir"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
