import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'spaces' },
  {
    path: 'spaces',
    loadComponent: () =>
      import('./features/spaces/spaces-list.component').then((m) => m.SpacesListComponent),
    title: 'Espacios | CoworkSpace',
  },
  {
    path: 'reservations',
    loadComponent: () =>
      import('./features/reservations/reservation-list.component').then(
        (m) => m.ReservationListComponent
      ),
    title: 'Reservas | CoworkSpace',
  },
  {
    path: 'reservations/new',
    loadComponent: () =>
      import('./features/reservations/reservation-form.component').then(
        (m) => m.ReservationFormComponent
      ),
    title: 'Nueva reserva | CoworkSpace',
  },
  {
    path: 'calendar',
    loadComponent: () =>
      import('./features/occupancy-calendar/occupancy-calendar.component').then(
        (m) => m.OccupancyCalendarComponent
      ),
    title: 'Calendario | CoworkSpace',
  },
  {
    path: 'reports',
    loadComponent: () =>
      import('./features/reports/occupancy-report.component').then(
        (m) => m.OccupancyReportComponent
      ),
    title: 'Reportes | CoworkSpace',
  },
  { path: '**', redirectTo: 'spaces' },
];
