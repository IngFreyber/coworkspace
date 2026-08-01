import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NotificationService } from '../../core/services/notification.service';
import { ReservationStore } from '../../core/state/reservation.store';
import { ReservationListComponent } from './reservation-list.component';

function createFixture() {
  TestBed.configureTestingModule({
    imports: [ReservationListComponent],
    providers: [provideRouter([])],
  });
  return TestBed.createComponent(ReservationListComponent);
}

describe('ReservationListComponent', () => {
  it('lists every reservation when there is no filter applied', () => {
    const fixture = createFixture();
    const store = TestBed.inject(ReservationStore);

    expect(fixture.componentInstance.filteredReservations().length).toBe(store.reservations().length);
  });

  it('filters by date', () => {
    const fixture = createFixture();
    fixture.componentInstance.dateFilter.set('2026-06-15');

    const results = fixture.componentInstance.filteredReservations();
    expect(results.length).toBe(2); // reservas #1 y #2 son del 2026-06-15
    expect(results.every((r) => r.date === '2026-06-15')).toBe(true);
  });

  it('filters by space', () => {
    const fixture = createFixture();
    fixture.componentInstance.spaceFilter.set(2);

    const results = fixture.componentInstance.filteredReservations();
    expect(results.every((r) => r.spaceId === 2)).toBe(true);
    expect(results.length).toBe(1);
  });

  it('filters by status', () => {
    const fixture = createFixture();
    const store = TestBed.inject(ReservationStore);
    store.cancel(1, new Date('2026-06-13T10:00:00'));

    fixture.componentInstance.statusFilter.set('cancelled');
    const results = fixture.componentInstance.filteredReservations();

    expect(results.map((r) => r.id)).toEqual([1]);
  });

  it('sorts reservations chronologically', () => {
    const fixture = createFixture();
    const results = fixture.componentInstance.filteredReservations();
    const keys = results.map((r) => r.date + r.startTime);
    const sortedKeys = [...keys].sort();
    expect(keys).toEqual(sortedKeys);
  });

  it('resets every filter through clearFilters', () => {
    const fixture = createFixture();
    const { componentInstance } = fixture;
    componentInstance.dateFilter.set('2026-06-15');
    componentInstance.spaceFilter.set(1);
    componentInstance.statusFilter.set('confirmed');

    componentInstance.clearFilters();

    expect(componentInstance.dateFilter()).toBe('');
    expect(componentInstance.spaceFilter()).toBe('all');
    expect(componentInstance.statusFilter()).toBe('all');
  });

  it('updates each filter signal through its change handler', () => {
    const fixture = createFixture();
    const { componentInstance } = fixture;

    componentInstance.onDateFilterChange({ target: { value: '2026-06-16' } } as unknown as Event);
    expect(componentInstance.dateFilter()).toBe('2026-06-16');

    componentInstance.onSpaceFilterChange({ target: { value: '3' } } as unknown as Event);
    expect(componentInstance.spaceFilter()).toBe(3);

    componentInstance.onSpaceFilterChange({ target: { value: 'all' } } as unknown as Event);
    expect(componentInstance.spaceFilter()).toBe('all');

    componentInstance.onStatusFilterChange({ target: { value: 'completed' } } as unknown as Event);
    expect(componentInstance.statusFilter()).toBe('completed');
  });

  it('resolves the space name for a reservation and falls back for an unknown id', () => {
    const fixture = createFixture();
    expect(fixture.componentInstance.spaceName(1)).toBe('Sala Aurora');
    expect(fixture.componentInstance.spaceName(999)).toBe('Espacio eliminado');
  });

  describe('cancellation flow', () => {
    it('flags when cancelling a reservation will apply a penalty', () => {
      const fixture = createFixture();
      // La fecha actual real está muy lejos de las reservas mock (2026-06), así que siempre hay penalización.
      expect(fixture.componentInstance.willApplyPenalty(1)).toBe(true);
      expect(fixture.componentInstance.willApplyPenalty(999)).toBe(false);
    });

    it('shows the inline confirmation and hides it again on dismiss', () => {
      const fixture = createFixture();
      const { componentInstance } = fixture;

      componentInstance.askCancelConfirmation(1);
      expect(componentInstance.confirmingCancelId()).toBe(1);

      componentInstance.dismissCancelConfirmation();
      expect(componentInstance.confirmingCancelId()).toBeUndefined();
    });

    it('cancels the reservation, notifies success and clears the confirmation state', () => {
      const fixture = createFixture();
      const successSpy = jest.spyOn(TestBed.inject(NotificationService), 'success');
      const store = TestBed.inject(ReservationStore);

      fixture.componentInstance.askCancelConfirmation(1);
      fixture.componentInstance.confirmCancel(1);

      expect(store.getById(1)?.status).toBe('cancelled-with-penalty');
      expect(successSpy).toHaveBeenCalledWith(expect.stringContaining('penalización'));
      expect(fixture.componentInstance.confirmingCancelId()).toBeUndefined();
    });

    it('notifies an error when the reservation cannot be cancelled', () => {
      const fixture = createFixture();
      const errorSpy = jest.spyOn(TestBed.inject(NotificationService), 'error');

      fixture.componentInstance.confirmCancel(999);

      expect(errorSpy).toHaveBeenCalled();
    });
  });

  describe('markAsCompleted', () => {
    it('marks a confirmed reservation as completed and notifies success', () => {
      const fixture = createFixture();
      const store = TestBed.inject(ReservationStore);
      const successSpy = jest.spyOn(TestBed.inject(NotificationService), 'success');

      fixture.componentInstance.markAsCompleted(1);

      expect(store.getById(1)?.status).toBe('completed');
      expect(successSpy).toHaveBeenCalled();
    });

    it('notifies an error when the reservation cannot be completed', () => {
      const fixture = createFixture();
      const errorSpy = jest.spyOn(TestBed.inject(NotificationService), 'error');

      fixture.componentInstance.markAsCompleted(999);

      expect(errorSpy).toHaveBeenCalled();
    });
  });
});
