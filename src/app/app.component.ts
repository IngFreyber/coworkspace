import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ToastContainerComponent } from './shared/ui/toast-container.component';

interface NavLink {
  path: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule, ToastContainerComponent],
  templateUrl: './app.component.html',
})
export class AppComponent {
  readonly navLinks: NavLink[] = [
    { path: '/spaces', label: 'Espacios', icon: 'meeting_room' },
    { path: '/reservations', label: 'Reservas', icon: 'event_available' },
    { path: '/calendar', label: 'Calendario', icon: 'calendar_month' },
    { path: '/reports', label: 'Reportes', icon: 'bar_chart' },
  ];

  readonly mobileMenuOpen = signal(false);

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
