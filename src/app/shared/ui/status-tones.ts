import { ReservationStatus } from '../../core/models/reservation.model';
import { SpaceStatus } from '../../core/models/space.model';
import { BadgeTone } from './badge.component';

export const SPACE_STATUS_TONE: Record<SpaceStatus, BadgeTone> = {
  available: 'success',
  occupied: 'warning',
  maintenance: 'neutral',
};

export const RESERVATION_STATUS_TONE: Record<ReservationStatus, BadgeTone> = {
  confirmed: 'success',
  completed: 'info',
  cancelled: 'neutral',
  'cancelled-with-penalty': 'danger',
};
