import { TestBed } from '@angular/core/testing';
import { NotificationService } from '../../core/services/notification.service';
import { ToastContainerComponent } from './toast-container.component';

describe('ToastContainerComponent', () => {
  it('renders a toast for every active notification', () => {
    TestBed.configureTestingModule({ imports: [ToastContainerComponent] });
    const fixture = TestBed.createComponent(ToastContainerComponent);
    const notifications = TestBed.inject(NotificationService);

    notifications.success('Reserva creada');
    notifications.error('Algo salió mal');
    fixture.detectChanges();

    const toasts: HTMLElement[] = fixture.nativeElement.querySelectorAll('div.rounded-lg');
    expect(toasts.length).toBe(2);
    expect(fixture.nativeElement.textContent).toContain('Reserva creada');
    expect(fixture.nativeElement.textContent).toContain('Algo salió mal');
  });

  it('dismisses a notification when its close button is clicked', () => {
    TestBed.configureTestingModule({ imports: [ToastContainerComponent] });
    const fixture = TestBed.createComponent(ToastContainerComponent);
    const notifications = TestBed.inject(NotificationService);

    notifications.success('Reserva creada');
    fixture.detectChanges();

    const closeButton: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    closeButton.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('div.rounded-lg').length).toBe(0);
  });
});
