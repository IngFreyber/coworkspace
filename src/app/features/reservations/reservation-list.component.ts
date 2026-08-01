import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { BadgeComponent } from '../../shared/ui/badge.component';
import { RESERVATION_STATUS_TONE } from '../../shared/ui/status-tones';
import {
  RESERVATION_PURPOSE_LABELS,
  RESERVATION_STATUS_LABELS,
  ReservationStatus,
} from '../../core/models/reservation.model';
import { NotificationService } from '../../core/services/notification.service';
import { ReservationRulesService } from '../../core/rules/reservation-rules.service';
import { ReservationStore } from '../../core/state/reservation.store';
import { SpaceStore } from '../../core/state/space.store';

const STATUS_FILTER_OPTIONS: ReservationStatus[] = ['confirmed', 'completed', 'cancelled', 'cancelled-with-penalty'];

@Component({
  selector: 'app-reservation-list',
  standalone: true,
  imports: [DatePipe, RouterLink, MatIconModule, BadgeComponent],
  templateUrl: './reservation-list.component.html',
})
export class ReservationListComponent {
  private readonly reservationStore = inject(ReservationStore);
  private readonly spaceStore = inject(SpaceStore);
  private readonly rules = inject(ReservationRulesService);
  private readonly notifications = inject(NotificationService);

  readonly spaces = this.spaceStore.spaces;
  readonly statusLabels = RESERVATION_STATUS_LABELS;
  readonly statusTone = RESERVATION_STATUS_TONE;
  readonly purposeLabels = RESERVATION_PURPOSE_LABELS;
  readonly statusOptions = STATUS_FILTER_OPTIONS;

  readonly dateFilter = signal('');
  readonly spaceFilter = signal<number | 'all'>('all');
  readonly statusFilter = signal<ReservationStatus | 'all'>('all');

  readonly confirmingCancelId = signal<number | undefined>(undefined);

  readonly filteredReservations = computed(() => {
    const date = this.dateFilter();
    const spaceId = this.spaceFilter();
    const status = this.statusFilter();

    return this.reservationStore
      .reservations()
      .filter((r) => (date ? r.date === date : true))
      .filter((r) => (spaceId === 'all' ? true : r.spaceId === spaceId))
      .filter((r) => (status === 'all' ? true : r.status === status))
      .slice()
      .sort((a, b) => (a.date + a.startTime).localeCompare(b.date + b.startTime));
  });

  spaceName(spaceId: number): string {
    return this.spaceStore.getById(spaceId)?.name ?? 'Espacio eliminado';
  }

  onDateFilterChange(event: Event): void {
    this.dateFilter.set((event.target as HTMLInputElement).value);
  }

  onSpaceFilterChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.spaceFilter.set(value === 'all' ? 'all' : Number(value));
  }

  onStatusFilterChange(event: Event): void {
    this.statusFilter.set((event.target as HTMLSelectElement).value as ReservationStatus | 'all');
  }

  clearFilters(): void {
    this.dateFilter.set('');
    this.spaceFilter.set('all');
    this.statusFilter.set('all');
  }

  willApplyPenalty(reservationId: number): boolean {
    const reservation = this.reservationStore.getById(reservationId);
    return reservation ? this.rules.shouldApplyCancellationPenalty(reservation) : false;
  }

  askCancelConfirmation(id: number): void {
    this.confirmingCancelId.set(id);
  }

  dismissCancelConfirmation(): void {
    this.confirmingCancelId.set(undefined);
  }

  confirmCancel(id: number): void {
    const cancelled = this.reservationStore.cancel(id);
    this.confirmingCancelId.set(undefined);

    if (!cancelled) {
      this.notifications.error('No fue posible cancelar la reserva.');
      return;
    }

    this.notifications.success(
      cancelled.status === 'cancelled-with-penalty'
        ? 'Reserva cancelada con penalización por la cercanía a la fecha.'
        : 'Reserva cancelada correctamente.'
    );
  }

  markAsCompleted(id: number): void {
    const updated = this.reservationStore.markAsCompleted(id);
    if (!updated) {
      this.notifications.error('No fue posible actualizar la reserva.');
      return;
    }
    this.notifications.success('Reserva marcada como completada.');
  }
}
