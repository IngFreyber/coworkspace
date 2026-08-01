import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { ReservationStore } from '../../core/state/reservation.store';
import { OccupancyCalendarComponent } from './occupancy-calendar.component';

function createFixture(queryParams: Record<string, string> = {}) {
  TestBed.configureTestingModule({
    imports: [OccupancyCalendarComponent],
    providers: [
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { queryParamMap: convertToParamMap(queryParams) } },
      },
    ],
  });
  return TestBed.createComponent(OccupancyCalendarComponent);
}

describe('OccupancyCalendarComponent', () => {
  it('preselects the space coming from the spaceId query param', () => {
    const fixture = createFixture({ spaceId: '2' });
    expect(fixture.componentInstance.spaceId()).toBe(2);
  });

  it('falls back to the first space when there is no query param', () => {
    const fixture = createFixture();
    expect(fixture.componentInstance.spaceId()).toBe(1);
  });

  it('builds the day range from dateFrom to dateTo, inclusive', () => {
    const fixture = createFixture();
    const { componentInstance } = fixture;
    componentInstance.dateFrom.set('2026-06-15');
    componentInstance.dateTo.set('2026-06-17');

    expect(componentInstance.days()).toEqual(['2026-06-15', '2026-06-16', '2026-06-17']);
  });

  it('reports an invalid range and returns no days when "hasta" is before "desde"', () => {
    const fixture = createFixture();
    const { componentInstance } = fixture;
    componentInstance.dateFrom.set('2026-06-17');
    componentInstance.dateTo.set('2026-06-15');

    expect(componentInstance.rangeIsValid()).toBe(false);
    expect(componentInstance.days()).toEqual([]);
  });

  it('finds the reservation covering a given day and hour', () => {
    const fixture = createFixture({ spaceId: '1' });
    const { componentInstance } = fixture;
    componentInstance.dateFrom.set('2026-06-15');
    componentInstance.dateTo.set('2026-06-15');

    // Reserva mock #1: Sala Aurora, 2026-06-15, 10:00-12:00
    expect(componentInstance.slotFor('2026-06-15', '11:00')?.requesterName).toBe('María López');
    expect(componentInstance.slotFor('2026-06-15', '09:00')).toBeUndefined();
    expect(componentInstance.slotFor('2026-06-15', '12:00')).toBeUndefined();
  });

  it('does not treat a cancelled reservation as occupying its slot', () => {
    const fixture = createFixture({ spaceId: '1' });
    const store = TestBed.inject(ReservationStore);
    store.cancel(1, new Date('2026-06-13T10:00:00'));

    const { componentInstance } = fixture;
    componentInstance.dateFrom.set('2026-06-15');
    componentInstance.dateTo.set('2026-06-15');

    expect(componentInstance.slotFor('2026-06-15', '11:00')).toBeUndefined();
  });

  it('selects and clears the detail of a reservation', () => {
    const fixture = createFixture({ spaceId: '1' });
    const { componentInstance } = fixture;
    componentInstance.dateFrom.set('2026-06-15');
    componentInstance.dateTo.set('2026-06-15');

    const slot = componentInstance.slotFor('2026-06-15', '11:00')!;
    componentInstance.selectSlot(slot);
    expect(componentInstance.selectedReservation()?.id).toBe(slot.id);

    componentInstance.closeDetail();
    expect(componentInstance.selectedReservation()).toBeUndefined();
  });

  it('updates the space, date range and clears the selection through the change handlers', () => {
    const fixture = createFixture({ spaceId: '1' });
    const { componentInstance } = fixture;
    componentInstance.selectedReservation.set({
      id: 1,
      spaceId: 1,
      date: '2026-06-15',
      startTime: '10:00',
      endTime: '12:00',
      requesterName: 'María López',
      purpose: 'meeting',
      attendeesCount: 5,
      status: 'confirmed',
    });

    componentInstance.onSpaceChange({ target: { value: '2' } } as unknown as Event);
    expect(componentInstance.spaceId()).toBe(2);
    expect(componentInstance.selectedReservation()).toBeUndefined();

    componentInstance.onDateFromChange({ target: { value: '2026-06-20' } } as unknown as Event);
    expect(componentInstance.dateFrom()).toBe('2026-06-20');

    componentInstance.onDateToChange({ target: { value: '2026-06-25' } } as unknown as Event);
    expect(componentInstance.dateTo()).toBe('2026-06-25');
  });
});
