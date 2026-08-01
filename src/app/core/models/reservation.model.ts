export type ReservationPurpose = 'meeting' | 'individual-work' | 'training' | 'event';

export const RESERVATION_PURPOSE_LABELS: Record<ReservationPurpose, string> = {
  meeting: 'Reunión',
  'individual-work': 'Trabajo individual',
  training: 'Capacitación',
  event: 'Evento',
};

export type ReservationStatus = 'confirmed' | 'completed' | 'cancelled' | 'cancelled-with-penalty';

export const RESERVATION_STATUS_LABELS: Record<ReservationStatus, string> = {
  confirmed: 'Confirmada',
  completed: 'Completada',
  cancelled: 'Cancelada',
  'cancelled-with-penalty': 'Cancelada con penalización',
};

export interface Reservation {
  id: number;
  spaceId: number;
  date: string;
  startTime: string;
  endTime: string;
  requesterName: string;
  purpose: ReservationPurpose;
  attendeesCount: number;
  status: ReservationStatus;
}

export type ReservationDraft = Omit<Reservation, 'id' | 'status'>;

// Estados que representan una ocupación real del espacio (a diferencia de una cancelación, que la libera).
export const OCCUPYING_RESERVATION_STATUSES: ReservationStatus[] = ['confirmed', 'completed'];
