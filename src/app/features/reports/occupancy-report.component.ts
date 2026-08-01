import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ReportService } from '../../core/services/report.service';
import { SpaceStore } from '../../core/state/space.store';
import { addDays, todayIso } from '../../core/utils/date-time.util';

@Component({
  selector: 'app-occupancy-report',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './occupancy-report.component.html',
})
export class OccupancyReportComponent {
  private readonly reportService = inject(ReportService);
  private readonly spaceStore = inject(SpaceStore);

  readonly spaces = this.spaceStore.spaces;

  readonly spaceId = signal<number | undefined>(this.spaceStore.spaces()[0]?.id);
  readonly dateFrom = signal(todayIso());
  readonly dateTo = signal(addDays(todayIso(), 6));

  readonly rangeIsValid = computed(() => this.dateTo() >= this.dateFrom());

  readonly selectedSpaceName = computed(() => this.spaceStore.getById(this.spaceId() ?? -1)?.name);

  readonly report = computed(() => {
    const spaceId = this.spaceId();
    if (spaceId === undefined || !this.rangeIsValid()) {
      return undefined;
    }
    return this.reportService.buildReport(spaceId, this.dateFrom(), this.dateTo());
  });

  readonly topSpace = computed(() => {
    if (!this.rangeIsValid()) {
      return undefined;
    }
    return this.reportService.topOccupiedSpace(this.dateFrom(), this.dateTo());
  });

  onSpaceChange(event: Event): void {
    this.spaceId.set(Number((event.target as HTMLSelectElement).value));
  }

  onDateFromChange(event: Event): void {
    this.dateFrom.set((event.target as HTMLInputElement).value);
  }

  onDateToChange(event: Event): void {
    this.dateTo.set((event.target as HTMLInputElement).value);
  }
}
