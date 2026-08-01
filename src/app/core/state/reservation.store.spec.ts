import { TestBed } from '@angular/core/testing';
import { MOCK_RESERVATIONS } from '../data/mock-reservations';
import { ReservationDraft } from '../models/reservation.model';
import { ReservationStore } from './reservation.store';

function buildDraft(overrides: Partial<ReservationDraft> = {}): ReservationDraft {
  return {
    spaceId: 4, // Espacio Open, capacidad 1
    date: '2026-08-10',
    startTime: '09:00',
    endTime: '10:00',
    requesterName: 'Test User',
    purpose: 'individual-work',
    attendeesCount: 1,
    ...overrides,
  };
}

// Anterior a todas las fechas usadas en los drafts de estos tests, para que "isInTheFuture" no interfiera.
const NOW = new Date('2026-06-15T08:00:00');

describe('ReservationStore', () => {
  let store: ReservationStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(ReservationStore);
  });

  it('seeds with the mock reservations', () => {
    expect(store.reservations().length).toBe(MOCK_RESERVATIONS.length);
  });

  describe('getById', () => {
    it('finds a reservation by id', () => {
      expect(store.getById(1)?.requesterName).toBe('María López');
      expect(store.getById(999)).toBeUndefined();
    });
  });

  describe('create', () => {
    it('creates a reservation when every rule passes', () => {
      const result = store.create(buildDraft(), NOW);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.reservation.status).toBe('confirmed');
        expect(result.reservation.id).toBeGreaterThan(0);
      }
      expect(store.reservations()).toContainEqual(expect.objectContaining({ requesterName: 'Test User' }));
    });

    it('rejects an unknown space', () => {
      const result = store.create(buildDraft({ spaceId: 999 }), NOW);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errors.map((e) => e.rule)).toEqual(['unknown-space']);
      }
    });

    it('rejects a reservation for a time slot that has already passed', () => {
      const result = store.create(
        buildDraft({ date: '2026-06-15', startTime: '09:00', endTime: '10:00' }),
        new Date('2026-06-15T14:00:00')
      );

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errors.some((e) => e.rule === 'past-datetime')).toBe(true);
      }
    });

    it('rejects a reservation outside business hours', () => {
      const result = store.create(buildDraft({ startTime: '07:00', endTime: '08:30' }), NOW);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errors.some((e) => e.rule === 'business-hours')).toBe(true);
      }
    });

    it('rejects a reservation shorter than 1 hour', () => {
      const result = store.create(buildDraft({ startTime: '09:00', endTime: '09:30' }), NOW);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errors.some((e) => e.rule === 'duration')).toBe(true);
      }
    });

    it('rejects a reservation exceeding the space capacity', () => {
      const result = store.create(buildDraft({ spaceId: 1, attendeesCount: 10 }), NOW); // Sala Aurora, capacidad 6

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errors.some((e) => e.rule === 'capacity')).toBe(true);
      }
    });

    it('rejects a reservation that overlaps an existing confirmed one', () => {
      // La reserva #1 del mock ocupa Sala Aurora (id 1) de 10:00 a 12:00 el 2026-06-15
      const result = store.create(
        buildDraft({ spaceId: 1, date: '2026-06-15', startTime: '11:00', endTime: '13:00', attendeesCount: 2 }),
        NOW
      );

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errors.some((e) => e.rule === 'overbooking')).toBe(true);
      }
    });

    it('accepts a reservation right after another one ends when it does not touch the boundary', () => {
      const result = store.create(
        buildDraft({ spaceId: 1, date: '2026-06-15', startTime: '13:00', endTime: '14:00', attendeesCount: 2 }),
        NOW
      );

      expect(result.success).toBe(true);
    });
  });

  describe('cancel', () => {
    it('cancels without penalty when there is more than 24 hours of notice', () => {
      const now = new Date('2026-06-13T10:00:00'); // reserva #1 empieza el 15 a las 10:00
      const cancelled = store.cancel(1, now);

      expect(cancelled?.status).toBe('cancelled');
    });

    it('applies a penalty when there is less than 24 hours of notice', () => {
      const now = new Date('2026-06-14T12:00:00');
      const cancelled = store.cancel(1, now);

      expect(cancelled?.status).toBe('cancelled-with-penalty');
    });

    it('does nothing when the reservation is not confirmed', () => {
      const now = new Date('2026-06-13T10:00:00');
      store.cancel(1, now);
      const secondAttempt = store.cancel(1, now);

      expect(secondAttempt).toBeUndefined();
    });

    it('does nothing for a non-existent reservation', () => {
      expect(store.cancel(999)).toBeUndefined();
    });
  });

  describe('markAsCompleted', () => {
    it('marks a confirmed reservation as completed', () => {
      const updated = store.markAsCompleted(1);
      expect(updated?.status).toBe('completed');
    });

    it('does nothing when the reservation is not confirmed', () => {
      store.markAsCompleted(1);
      expect(store.markAsCompleted(1)).toBeUndefined();
    });
  });

  describe('getBySpaceAndDateRange', () => {
    it('filters reservations by space and date range', () => {
      const results = store.getBySpaceAndDateRange(1, '2026-06-01', '2026-06-30');
      expect(results.map((r) => r.id)).toEqual([1]);
    });

    it('returns an empty array when nothing matches', () => {
      expect(store.getBySpaceAndDateRange(1, '2026-01-01', '2026-01-31')).toEqual([]);
    });
  });
});
