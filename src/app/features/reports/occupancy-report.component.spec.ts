import { TestBed } from '@angular/core/testing';
import { OccupancyReportComponent } from './occupancy-report.component';

function createFixture() {
  TestBed.configureTestingModule({ imports: [OccupancyReportComponent] });
  return TestBed.createComponent(OccupancyReportComponent);
}

describe('OccupancyReportComponent', () => {
  it('defaults to the first space', () => {
    const fixture = createFixture();
    expect(fixture.componentInstance.spaceId()).toBe(1);
  });

  it('builds a report for the selected space and range', () => {
    const fixture = createFixture();
    const { componentInstance } = fixture;
    componentInstance.spaceId.set(1);
    componentInstance.dateFrom.set('2026-06-15');
    componentInstance.dateTo.set('2026-06-15');

    const report = componentInstance.report();
    expect(report?.totalReservations).toBe(1);
    expect(report?.totalReservedHours).toBe(2);
  });

  it('returns no report when the range is invalid', () => {
    const fixture = createFixture();
    const { componentInstance } = fixture;
    componentInstance.dateFrom.set('2026-06-17');
    componentInstance.dateTo.set('2026-06-15');

    expect(componentInstance.rangeIsValid()).toBe(false);
    expect(componentInstance.report()).toBeUndefined();
    expect(componentInstance.topSpace()).toBeUndefined();
  });

  it('exposes the space with the highest occupancy for the period', () => {
    const fixture = createFixture();
    const { componentInstance } = fixture;
    componentInstance.dateFrom.set('2026-06-15');
    componentInstance.dateTo.set('2026-06-15');

    expect(componentInstance.topSpace()?.spaceName).toBe('Sala Nebula');
  });

  it('updates space and date range through the change handlers', () => {
    const fixture = createFixture();
    const { componentInstance } = fixture;

    componentInstance.onSpaceChange({ target: { value: '3' } } as unknown as Event);
    expect(componentInstance.spaceId()).toBe(3);

    componentInstance.onDateFromChange({ target: { value: '2026-06-01' } } as unknown as Event);
    expect(componentInstance.dateFrom()).toBe('2026-06-01');

    componentInstance.onDateToChange({ target: { value: '2026-06-30' } } as unknown as Event);
    expect(componentInstance.dateTo()).toBe('2026-06-30');
  });
});
