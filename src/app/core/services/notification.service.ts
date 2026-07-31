import { Injectable, signal } from '@angular/core';

export type NotificationTone = 'success' | 'error';

export interface AppNotification {
  id: number;
  tone: NotificationTone;
  message: string;
}

const AUTO_DISMISS_MS = 5000;

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly _notifications = signal<AppNotification[]>([]);
  private nextId = 0;

  readonly notifications = this._notifications.asReadonly();

  success(message: string): void {
    this.push('success', message);
  }

  error(message: string): void {
    this.push('error', message);
  }

  dismiss(id: number): void {
    this._notifications.update((list) => list.filter((n) => n.id !== id));
  }

  private push(tone: NotificationTone, message: string): void {
    const id = ++this.nextId;
    this._notifications.update((list) => [...list, { id, tone, message }]);
    setTimeout(() => this.dismiss(id), AUTO_DISMISS_MS);
  }
}
