import { Injectable } from '@angular/core';
import { OCCUPYING_RESERVATION_STATUSES } from '../models/reservation.model';
import { BUSINESS_HOURS_END, BUSINESS_HOURS_START } from '../rules/reservation-rules.service';
import { ReservationStore } from '../state/reservation.store';
import { SpaceStore } from '../state/space.store';
import { datesInRange, durationInMinutes } from '../utils/date-time.util';

const BUSINESS_HOURS_PER_DAY = durationInMinutes(BUSINESS_HOURS_START, BUSINESS_HOURS_END) / 60;

export interface OccupancyReport {
  spaceId: number;
  totalReservations: number;
  totalReservedHours: number;
  occupancyPercentage: number;
  penalizedCancellations: number;
}

export interface SpaceOccupancyRanking {
  spaceId: number;
  spaceName: string;
  occupancyPercentage: number;
}

@Injectable({ providedIn: 'root' })
export class ReportService {
  constructor(
    private readonly reservationStore: ReservationStore,
    private readonly spaceStore: SpaceStore
  ) {}

  buildReport(spaceId: number, fromDate: string, toDate: string): OccupancyReport {
    const reservations = this.reservationStore.getBySpaceAndDateRange(spaceId, fromDate, toDate);
    const occupying = reservations.filter((r) => OCCUPYING_RESERVATION_STATUSES.includes(r.status));

    const totalReservedHours = occupying.reduce(
      (sum, r) => sum + durationInMinutes(r.startTime, r.endTime) / 60,
      0
    );
    const totalAvailableHours = datesInRange(fromDate, toDate).length * BUSINESS_HOURS_PER_DAY;

    return {
      spaceId,
      totalReservations: occupying.length,
      totalReservedHours,
      occupancyPercentage: totalAvailableHours > 0 ? (totalReservedHours / totalAvailableHours) * 100 : 0,
      penalizedCancellations: reservations.filter((r) => r.status === 'cancelled-with-penalty').length,
    };
  }

  rankSpacesByOccupancy(fromDate: string, toDate: string): SpaceOccupancyRanking[] {
    return this.spaceStore
      .spaces()
      .map((space) => ({
        spaceId: space.id,
        spaceName: space.name,
        occupancyPercentage: this.buildReport(space.id, fromDate, toDate).occupancyPercentage,
      }))
      .sort((a, b) => b.occupancyPercentage - a.occupancyPercentage);
  }

  topOccupiedSpace(fromDate: string, toDate: string): SpaceOccupancyRanking | undefined {
    return this.rankSpacesByOccupancy(fromDate, toDate)[0];
  }
}
