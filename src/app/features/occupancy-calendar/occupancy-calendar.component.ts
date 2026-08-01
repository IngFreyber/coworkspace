import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { BadgeComponent } from '../../shared/ui/badge.component';
import { RESERVATION_STATUS_TONE } from '../../shared/ui/status-tones';
import { RESERVATION_STATUS_LABELS, RESERVATION_PURPOSE_LABELS, Reservation } from '../../core/models/reservation.model';
import { ReservationStore } from '../../core/state/reservation.store';
import { SpaceStore } from '../../core/state/space.store';
import { addDays, datesInRange, todayIso } from '../../core/utils/date-time.util';

const HOURS: string[] = Array.from({ length: 12 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`);
const OCCUPIED_STATUSES: Reservation['status'][] = ['confirmed', 'completed'];

@Component({
  selector: 'app-occupancy-calendar',
  standalone: true,
  imports: [MatIconModule, BadgeComponent, DatePipe],
  templateUrl: './occupancy-calendar.component.html',
})
export class OccupancyCalendarComponent {
  private readonly spaceStore = inject(SpaceStore);
  private readonly reservationStore = inject(ReservationStore);
  private readonly route = inject(ActivatedRoute);

  readonly hours = HOURS;
  readonly spaces = this.spaceStore.spaces;
  readonly statusLabels = RESERVATION_STATUS_LABELS;
  readonly statusTone = RESERVATION_STATUS_TONE;
  readonly purposeLabels = RESERVATION_PURPOSE_LABELS;

  readonly spaceId = signal<number | undefined>(this.resolveInitialSpaceId());
  readonly dateFrom = signal(todayIso());
  readonly dateTo = signal(addDays(todayIso(), 6));

  readonly selectedReservation = signal<Reservation | undefined>(undefined);

  readonly rangeIsValid = computed(() => this.dateTo() >= this.dateFrom());
  readonly days = computed(() => (this.rangeIsValid() ? datesInRange(this.dateFrom(), this.dateTo()) : []));

  private readonly occupiedReservations = computed(() => {
    const spaceId = this.spaceId();
    if (spaceId === undefined || !this.rangeIsValid()) {
      return [];
    }
    return this.reservationStore
      .getBySpaceAndDateRange(spaceId, this.dateFrom(), this.dateTo())
      .filter((r) => OCCUPIED_STATUSES.includes(r.status));
  });

  onSpaceChange(event: Event): void {
    this.spaceId.set(Number((event.target as HTMLSelectElement).value));
    this.selectedReservation.set(undefined);
  }

  onDateFromChange(event: Event): void {
    this.dateFrom.set((event.target as HTMLInputElement).value);
    this.selectedReservation.set(undefined);
  }

  onDateToChange(event: Event): void {
    this.dateTo.set((event.target as HTMLInputElement).value);
    this.selectedReservation.set(undefined);
  }

  slotFor(day: string, hour: string): Reservation | undefined {
    return this.occupiedReservations().find(
      (r) => r.date === day && r.startTime <= hour && r.endTime > hour
    );
  }

  selectSlot(reservation: Reservation): void {
    this.selectedReservation.set(reservation);
  }

  closeDetail(): void {
    this.selectedReservation.set(undefined);
  }

  private resolveInitialSpaceId(): number | undefined {
    const spaceIdParam = this.route.snapshot.queryParamMap.get('spaceId');
    if (spaceIdParam) {
      return Number(spaceIdParam);
    }
    return this.spaceStore.spaces()[0]?.id;
  }
}
