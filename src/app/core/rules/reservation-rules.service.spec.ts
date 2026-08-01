import { Reservation } from '../models/reservation.model';
import { Space } from '../models/space.model';
import { ReservationRulesService } from './reservation-rules.service';

function buildReservation(overrides: Partial<Reservation> = {}): Reservation {
  return {
    id: 1,
    spaceId: 1,
    date: '2026-06-15',
    startTime: '10:00',
    endTime: '12:00',
    requesterName: 'María López',
    purpose: 'meeting',
    attendeesCount: 4,
    status: 'confirmed',
    ...overrides,
  };
}

function buildSpace(overrides: Partial<Space> = {}): Space {
  return {
    id: 1,
    name: 'Sala Aurora',
    type: 'meeting-room',
    capacity: 6,
    pricePerHour: 25,
    features: ['wifi'],
    status: 'available',
    ...overrides,
  };
}

describe('ReservationRulesService', () => {
  let rules: ReservationRulesService;

  beforeEach(() => {
    rules = new ReservationRulesService();
  });

  describe('RN-01 · prevención de overbooking', () => {
    const existing = [buildReservation({ spaceId: 1, date: '2026-06-15', startTime: '10:00', endTime: '12:00' })];

    it('bloquea una reserva que se solapa parcialmente (11:00-13:00)', () => {
      expect(rules.hasOverbookingConflict(existing, 1, '2026-06-15', '11:00', '13:00')).toBe(true);
    });

    it('bloquea una reserva que empieza justo cuando termina la existente (12:00-14:00)', () => {
      expect(rules.hasOverbookingConflict(existing, 1, '2026-06-15', '12:00', '14:00')).toBe(true);
    });

    it('permite una reserva sin solapamiento en el mismo espacio', () => {
      expect(rules.hasOverbookingConflict(existing, 1, '2026-06-15', '13:00', '15:00')).toBe(false);
    });

    it('permite el mismo horario en un espacio distinto', () => {
      expect(rules.hasOverbookingConflict(existing, 2, '2026-06-15', '10:00', '12:00')).toBe(false);
    });

    it('permite el mismo horario en otra fecha', () => {
      expect(rules.hasOverbookingConflict(existing, 1, '2026-06-16', '10:00', '12:00')).toBe(false);
    });

    it('ignora reservas que no están en estado Confirmada', () => {
      const cancelled = [buildReservation({ status: 'cancelled' })];
      expect(rules.hasOverbookingConflict(cancelled, 1, '2026-06-15', '11:00', '13:00')).toBe(false);
    });
  });

  describe('RN-02 · restricción de horario laboral (08:00-20:00)', () => {
    it('acepta un rango completamente dentro del horario laboral', () => {
      expect(rules.isWithinBusinessHours('08:00', '10:00')).toBe(true);
      expect(rules.isWithinBusinessHours('18:00', '20:00')).toBe(true);
    });

    it('rechaza una reserva que empieza antes de las 08:00', () => {
      expect(rules.isWithinBusinessHours('07:00', '09:00')).toBe(false);
    });

    it('rechaza una reserva que termina después de las 20:00', () => {
      expect(rules.isWithinBusinessHours('19:00', '21:00')).toBe(false);
    });
  });

  describe('RN-03 · duración mínima y máxima', () => {
    it('acepta la duración mínima de 1 hora', () => {
      expect(rules.isValidDuration('10:00', '11:00')).toBe(true);
    });

    it('acepta la duración máxima de 6 horas', () => {
      expect(rules.isValidDuration('08:00', '14:00')).toBe(true);
    });

    it('rechaza una duración menor a 1 hora', () => {
      expect(rules.isValidDuration('10:00', '10:30')).toBe(false);
    });

    it('rechaza una duración mayor a 6 horas', () => {
      expect(rules.isValidDuration('08:00', '15:00')).toBe(false);
    });
  });

  describe('RN-04 · cancelación con regla de tiempo', () => {
    it('no aplica penalización si faltan más de 24 horas', () => {
      const now = new Date('2026-06-13T10:00:00');
      const reservation = buildReservation({ date: '2026-06-15', startTime: '10:00' });
      expect(rules.shouldApplyCancellationPenalty(reservation, now)).toBe(false);
    });

    it('no aplica penalización justo a las 24 horas de anticipación', () => {
      const now = new Date('2026-06-14T10:00:00');
      const reservation = buildReservation({ date: '2026-06-15', startTime: '10:00' });
      expect(rules.shouldApplyCancellationPenalty(reservation, now)).toBe(false);
    });

    it('aplica penalización con menos de 24 horas de anticipación', () => {
      const now = new Date('2026-06-14T12:00:00');
      const reservation = buildReservation({ date: '2026-06-15', startTime: '10:00' });
      expect(rules.shouldApplyCancellationPenalty(reservation, now)).toBe(true);
    });

    it('aplica penalización cuando la reserva ya empezó o pasó', () => {
      const now = new Date('2026-06-16T10:00:00');
      const reservation = buildReservation({ date: '2026-06-15', startTime: '10:00' });
      expect(rules.shouldApplyCancellationPenalty(reservation, now)).toBe(true);
    });
  });

  describe('RN-05 · capacidad del espacio', () => {
    it('acepta un número de asistentes igual a la capacidad', () => {
      const space = buildSpace({ capacity: 6 });
      expect(rules.isWithinCapacity(6, space)).toBe(true);
    });

    it('acepta un número de asistentes menor a la capacidad', () => {
      const space = buildSpace({ capacity: 6 });
      expect(rules.isWithinCapacity(3, space)).toBe(true);
    });

    it('rechaza un número de asistentes mayor a la capacidad', () => {
      const space = buildSpace({ capacity: 6 });
      expect(rules.isWithinCapacity(7, space)).toBe(false);
    });
  });

  describe('isInTheFuture · no permitir reservar un horario ya transcurrido', () => {
    const now = new Date('2026-06-15T12:00:00');

    it('acepta una fecha futura sin importar la hora', () => {
      expect(rules.isInTheFuture('2026-06-16', '00:00', now)).toBe(true);
    });

    it('acepta hoy con una hora posterior a la actual', () => {
      expect(rules.isInTheFuture('2026-06-15', '13:00', now)).toBe(true);
    });

    it('rechaza hoy con una hora anterior a la actual', () => {
      expect(rules.isInTheFuture('2026-06-15', '08:00', now)).toBe(false);
    });

    it('rechaza una fecha anterior a hoy', () => {
      expect(rules.isInTheFuture('2026-06-14', '23:00', now)).toBe(false);
    });
  });
});
