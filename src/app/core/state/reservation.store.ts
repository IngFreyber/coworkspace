import { Injectable, signal } from '@angular/core';
import { MOCK_RESERVATIONS } from '../data/mock-reservations';
import { Reservation, ReservationDraft } from '../models/reservation.model';
import { ReservationRulesService } from '../rules/reservation-rules.service';
import { SpaceStore } from './space.store';

export type ReservationRuleViolation =
  | 'unknown-space'
  | 'past-datetime'
  | 'business-hours'
  | 'duration'
  | 'capacity'
  | 'overbooking';

export interface ReservationValidationError {
  rule: ReservationRuleViolation;
  message: string;
}

export type CreateReservationResult =
  | { success: true; reservation: Reservation }
  | { success: false; errors: ReservationValidationError[] };

@Injectable({ providedIn: 'root' })
export class ReservationStore {
  private readonly _reservations = signal<Reservation[]>([...MOCK_RESERVATIONS]);

  readonly reservations = this._reservations.asReadonly();

  constructor(
    private readonly spaceStore: SpaceStore,
    private readonly rules: ReservationRulesService
  ) {}

  getById(id: number): Reservation | undefined {
    return this._reservations().find((r) => r.id === id);
  }

  getBySpaceAndDateRange(spaceId: number, fromDate: string, toDate: string): Reservation[] {
    return this._reservations().filter(
      (r) => r.spaceId === spaceId && r.date >= fromDate && r.date <= toDate
    );
  }

  create(draft: ReservationDraft, now: Date = new Date()): CreateReservationResult {
    const space = this.spaceStore.getById(draft.spaceId);
    if (!space) {
      return {
        success: false,
        errors: [{ rule: 'unknown-space', message: 'El espacio seleccionado no existe.' }],
      };
    }

    const errors: ReservationValidationError[] = [];

    if (!this.rules.isInTheFuture(draft.date, draft.startTime, now)) {
      errors.push({
        rule: 'past-datetime',
        message: 'No se puede reservar un horario que ya pasó.',
      });
    }

    if (!this.rules.isWithinBusinessHours(draft.startTime, draft.endTime)) {
      errors.push({
        rule: 'business-hours',
        message: 'El horario de la reserva debe estar entre las 08:00 y las 20:00.',
      });
    }

    if (!this.rules.isValidDuration(draft.startTime, draft.endTime)) {
      errors.push({
        rule: 'duration',
        message: 'La reserva debe durar entre 1 y 6 horas.',
      });
    }

    if (!this.rules.isWithinCapacity(draft.attendeesCount, space)) {
      errors.push({
        rule: 'capacity',
        message: `El espacio admite un máximo de ${space.capacity} personas.`,
      });
    }

    if (
      this.rules.hasOverbookingConflict(this._reservations(), draft.spaceId, draft.date, draft.startTime, draft.endTime)
    ) {
      errors.push({
        rule: 'overbooking',
        message: 'Ya existe una reserva confirmada que se cruza con este horario.',
      });
    }

    if (errors.length > 0) {
      return { success: false, errors };
    }

    const reservation: Reservation = {
      ...draft,
      id: this.nextId(),
      status: 'confirmed',
    };

    this._reservations.update((list) => [...list, reservation]);
    return { success: true, reservation };
  }

  cancel(id: number, now: Date = new Date()): Reservation | undefined {
    let cancelled: Reservation | undefined;

    this._reservations.update((list) =>
      list.map((r) => {
        if (r.id !== id || r.status !== 'confirmed') {
          return r;
        }
        const withPenalty = this.rules.shouldApplyCancellationPenalty(r, now);
        cancelled = { ...r, status: withPenalty ? 'cancelled-with-penalty' : 'cancelled' };
        return cancelled;
      })
    );

    return cancelled;
  }

  markAsCompleted(id: number): Reservation | undefined {
    let updated: Reservation | undefined;

    this._reservations.update((list) =>
      list.map((r) => {
        if (r.id !== id || r.status !== 'confirmed') {
          return r;
        }
        updated = { ...r, status: 'completed' };
        return updated;
      })
    );

    return updated;
  }

  private nextId(): number {
    return this._reservations().reduce((max, r) => Math.max(max, r.id), 0) + 1;
  }
}
