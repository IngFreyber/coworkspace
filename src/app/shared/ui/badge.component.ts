import { Component, Input } from '@angular/core';

export type BadgeTone = 'success' | 'warning' | 'neutral' | 'danger' | 'info';

const TONE_CLASSES: Record<BadgeTone, string> = {
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  warning: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  neutral: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  danger: 'bg-rose-50 text-rose-700 ring-rose-600/20',
  info: 'bg-sky-50 text-sky-700 ring-sky-600/20',
};

@Component({
  selector: 'app-badge',
  standalone: true,
  template: `
    <span
      class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset whitespace-nowrap"
      [class]="TONE_CLASSES[tone]"
    >
      <ng-content></ng-content>
    </span>
  `,
})
export class BadgeComponent {
  @Input({ required: true }) tone!: BadgeTone;

  protected readonly TONE_CLASSES = TONE_CLASSES;
}
