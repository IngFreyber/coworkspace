import { Reservation } from '../models/reservation.model';

export const MOCK_RESERVATIONS: Reservation[] = [
  {
    id: 1,
    spaceId: 1,
    date: '2026-06-15',
    startTime: '10:00',
    endTime: '12:00',
    requesterName: 'María López',
    purpose: 'meeting',
    attendeesCount: 5,
    status: 'confirmed',
  },
  {
    id: 2,
    spaceId: 2,
    date: '2026-06-15',
    startTime: '14:00',
    endTime: '17:00',
    requesterName: 'Carlos Ruiz',
    purpose: 'training',
    attendeesCount: 15,
    status: 'confirmed',
  },
  {
    id: 3,
    spaceId: 3,
    date: '2026-06-16',
    startTime: '09:00',
    endTime: '11:00',
    requesterName: 'Ana Torres',
    purpose: 'individual-work',
    attendeesCount: 1,
    status: 'confirmed',
  },
];
