import { Injectable } from '@angular/core';
import { Reservation } from '../models/reservation.model';
import { Space } from '../models/space.model';
import { combineDateAndTime, durationInMinutes, hoursBetween, timeRangesOverlap } from '../utils/date-time.util';

export const BUSINESS_HOURS_START = '08:00';
export const BUSINESS_HOURS_END = '20:00';
export const MIN_RESERVATION_MINUTES = 60;
export const MAX_RESERVATION_MINUTES = 6 * 60;
export const CANCELLATION_PENALTY_THRESHOLD_HOURS = 24;

@Injectable({ providedIn: 'root' })
export class ReservationRulesService {
  // RN-02
  isWithinBusinessHours(startTime: string, endTime: string): boolean {
    return startTime >= BUSINESS_HOURS_START && endTime <= BUSINESS_HOURS_END;
  }

  // RN-03
  isValidDuration(startTime: string, endTime: string): boolean {
    const duration = durationInMinutes(startTime, endTime);
    return duration >= MIN_RESERVATION_MINUTES && duration <= MAX_RESERVATION_MINUTES;
  }

  // RN-05
  isWithinCapacity(attendeesCount: number, space: Space): boolean {
    return attendeesCount <= space.capacity;
  }

  // No es una de las RN numeradas del enunciado, pero sin esto se puede "confirmar" una reserva
  // para un horario que ya pasó.
  isInTheFuture(date: string, startTime: string, now: Date = new Date()): boolean {
    return combineDateAndTime(date, startTime) >= now;
  }

  // RN-01: solo las reservas "Confirmada" del mismo espacio y fecha compiten por el horario
  hasOverbookingConflict(
    existingReservations: Reservation[],
    spaceId: number,
    date: string,
    startTime: string,
    endTime: string
  ): boolean {
    return existingReservations
      .filter((r) => r.spaceId === spaceId && r.date === date && r.status === 'confirmed')
      .some((r) => timeRangesOverlap(startTime, endTime, r.startTime, r.endTime));
  }

  // RN-04
  shouldApplyCancellationPenalty(reservation: Reservation, now: Date = new Date()): boolean {
    const reservationStart = combineDateAndTime(reservation.date, reservation.startTime);
    return hoursBetween(now, reservationStart) < CANCELLATION_PENALTY_THRESHOLD_HOURS;
  }
}
