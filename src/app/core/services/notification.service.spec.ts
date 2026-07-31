import { TestBed } from '@angular/core/testing';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotificationService);
  });

  afterEach(() => {
    jest.clearAllTimers();
  });

  it('starts empty', () => {
    expect(service.notifications()).toEqual([]);
  });

  it('pushes a success notification', () => {
    service.success('Reserva creada');
    expect(service.notifications()).toEqual([{ id: 1, tone: 'success', message: 'Reserva creada' }]);
  });

  it('pushes an error notification', () => {
    service.error('Algo salió mal');
    expect(service.notifications()[0]).toMatchObject({ tone: 'error', message: 'Algo salió mal' });
  });

  it('assigns increasing ids to each notification', () => {
    service.success('Uno');
    service.success('Dos');
    expect(service.notifications().map((n) => n.id)).toEqual([1, 2]);
  });

  it('dismisses a notification by id', () => {
    service.success('Uno');
    const id = service.notifications()[0].id;
    service.dismiss(id);
    expect(service.notifications()).toEqual([]);
  });

  it('auto-dismisses a notification after 5 seconds', () => {
    jest.useFakeTimers();
    service.success('Uno');
    expect(service.notifications().length).toBe(1);

    jest.advanceTimersByTime(5000);
    expect(service.notifications().length).toBe(0);

    jest.useRealTimers();
  });
});
