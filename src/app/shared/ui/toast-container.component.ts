import { Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [MatIconModule],
  template: `
    <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-[calc(100%-2rem)] sm:w-96">
      @for (notification of notifications(); track notification.id) {
        <div
          class="flex items-start gap-2 rounded-lg px-4 py-3 shadow-lg text-sm"
          [class]="
            notification.tone === 'success'
              ? 'bg-emerald-600 text-white'
              : 'bg-rose-600 text-white'
          "
        >
          <mat-icon class="!w-5 !h-5 !text-[20px]">
            {{ notification.tone === 'success' ? 'check_circle' : 'error' }}
          </mat-icon>
          <p class="flex-1">{{ notification.message }}</p>
          <button
            type="button"
            class="opacity-80 hover:opacity-100"
            (click)="dismiss(notification.id)"
            aria-label="Cerrar notificación"
          >
            <mat-icon class="!w-4 !h-4 !text-[16px]">close</mat-icon>
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastContainerComponent {
  private readonly notificationService = inject(NotificationService);

  readonly notifications = this.notificationService.notifications;

  dismiss(id: number): void {
    this.notificationService.dismiss(id);
  }
}
