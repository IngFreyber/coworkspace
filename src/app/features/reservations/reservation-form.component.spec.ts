import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap, provideRouter } from '@angular/router';
import { NotificationService } from '../../core/services/notification.service';
import { ReservationStore } from '../../core/state/reservation.store';
import { ReservationFormComponent } from './reservation-form.component';

function createFixture(queryParams: Record<string, string> = {}) {
  TestBed.configureTestingModule({
    imports: [ReservationFormComponent],
    providers: [
      provideRouter([]),
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { queryParamMap: convertToParamMap(queryParams) } },
      },
    ],
  });
  return TestBed.createComponent(ReservationFormComponent);
}

describe('ReservationFormComponent', () => {
  it('preselects the space coming from the spaceId query param', () => {
    const fixture = createFixture({ spaceId: '2' });
    fixture.detectChanges();

    expect(fixture.componentInstance.form.controls.spaceId.value).toBe(2);
  });

  it('is invalid while required fields are empty', () => {
    const fixture = createFixture();
    fixture.detectChanges();

    expect(fixture.componentInstance.form.invalid).toBe(true);
  });

  it('flags a reservation scheduled today for a time that already passed', () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-08-10T14:00:00'));

    const fixture = createFixture();
    fixture.detectChanges();

    expect(fixture.componentInstance.today).toBe('2026-08-10');

    fixture.componentInstance.form.setValue({
      spaceId: 4,
      date: '2026-08-10',
      startTime: '08:00',
      endTime: '10:00',
      requesterName: 'Test User',
      purpose: 'individual-work',
      attendeesCount: 1,
    });

    expect(fixture.componentInstance.form.errors?.['pastDatetime']).toBe(true);

    jest.useRealTimers();
  });

  it('flags a reservation outside business hours', () => {
    const fixture = createFixture();
    fixture.detectChanges();

    fixture.componentInstance.form.setValue({
      spaceId: 4,
      date: '2026-08-10',
      startTime: '07:00',
      endTime: '08:30',
      requesterName: 'Test User',
      purpose: 'individual-work',
      attendeesCount: 1,
    });

    expect(fixture.componentInstance.form.errors?.['businessHours']).toBe(true);
  });

  it('flags a reservation that exceeds the space capacity', () => {
    const fixture = createFixture();
    fixture.detectChanges();

    fixture.componentInstance.form.setValue({
      spaceId: 4, // Espacio Open, capacidad 1
      date: '2026-08-10',
      startTime: '09:00',
      endTime: '10:00',
      requesterName: 'Test User',
      purpose: 'individual-work',
      attendeesCount: 3,
    });

    expect(fixture.componentInstance.form.errors?.['capacity']).toBe(true);
  });

  it('creates the reservation and navigates to /reservations on success', () => {
    const fixture = createFixture();
    fixture.detectChanges();

    const store = TestBed.inject(ReservationStore);
    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, 'navigate').mockResolvedValue(true);
    const successSpy = jest.spyOn(TestBed.inject(NotificationService), 'success');

    fixture.componentInstance.form.setValue({
      spaceId: 4,
      date: '2026-08-10',
      startTime: '09:00',
      endTime: '10:00',
      requesterName: 'Test User',
      purpose: 'individual-work',
      attendeesCount: 1,
    });

    fixture.componentInstance.submit();

    expect(successSpy).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/reservations']);
    expect(store.reservations().some((r) => r.requesterName === 'Test User')).toBe(true);
  });

  it('shows an error notification and does not navigate when submitting an invalid form', () => {
    const fixture = createFixture();
    fixture.detectChanges();

    const router = TestBed.inject(Router);
    const navigateSpy = jest.spyOn(router, 'navigate');
    const errorSpy = jest.spyOn(TestBed.inject(NotificationService), 'error');

    fixture.componentInstance.submit();

    expect(errorSpy).toHaveBeenCalled();
    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('does not list group errors before the user interacts with the form', () => {
    const fixture = createFixture();
    fixture.detectChanges();

    expect(fixture.componentInstance.groupErrorMessages).toEqual([]);
  });

  it('lists group-level validation messages once the form is dirty', () => {
    const fixture = createFixture();
    fixture.detectChanges();

    fixture.componentInstance.form.setValue({
      spaceId: 4,
      date: '2026-08-10',
      startTime: '07:00',
      endTime: '08:30',
      requesterName: 'Test User',
      purpose: 'individual-work',
      attendeesCount: 1,
    });
    fixture.componentInstance.form.markAsDirty();

    expect(fixture.componentInstance.groupErrorMessages).toContain(
      'El horario debe estar completamente entre las 08:00 y las 20:00.'
    );
  });

  it('surfaces store-level errors as notifications when the store rejects on submit', () => {
    const fixture = createFixture();
    fixture.detectChanges();

    const store = TestBed.inject(ReservationStore);
    const errorSpy = jest.spyOn(TestBed.inject(NotificationService), 'error');

    fixture.componentInstance.form.setValue({
      spaceId: 4,
      date: '2026-08-10',
      startTime: '09:00',
      endTime: '10:00',
      requesterName: 'Test User',
      purpose: 'individual-work',
      attendeesCount: 1,
    });

    // Otra reserva ocupa el mismo horario justo después de que el formulario ya se validó como correcto.
    store.create({
      spaceId: 4,
      date: '2026-08-10',
      startTime: '09:00',
      endTime: '10:00',
      requesterName: 'Otro usuario',
      purpose: 'meeting',
      attendeesCount: 1,
    });

    fixture.componentInstance.submit();

    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('Ya existe una reserva confirmada'));
  });
});
