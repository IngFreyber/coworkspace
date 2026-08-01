import { ReservationRulesService } from '../rules/reservation-rules.service';
import { ReservationStore } from '../state/reservation.store';
import { SpaceStore } from '../state/space.store';
import { ReportService } from './report.service';

describe('ReportService', () => {
  let spaceStore: SpaceStore;
  let reservationStore: ReservationStore;
  let reportService: ReportService;

  beforeEach(() => {
    spaceStore = new SpaceStore();
    reservationStore = new ReservationStore(spaceStore, new ReservationRulesService());
    reportService = new ReportService(reservationStore, spaceStore);
  });

  describe('buildReport', () => {
    it('computes totals for a space with a single reservation in range', () => {
      // Reserva mock #1: Sala Aurora (id 1), 2026-06-15, 10:00-12:00 (2 horas), Confirmada
      const report = reportService.buildReport(1, '2026-06-15', '2026-06-15');

      expect(report.totalReservations).toBe(1);
      expect(report.totalReservedHours).toBe(2);
      expect(report.occupancyPercentage).toBeCloseTo((2 / 12) * 100, 5);
      expect(report.penalizedCancellations).toBe(0);
    });

    it('returns zeroed totals when there are no reservations in the range', () => {
      const report = reportService.buildReport(1, '2026-01-01', '2026-01-01');

      expect(report.totalReservations).toBe(0);
      expect(report.totalReservedHours).toBe(0);
      expect(report.occupancyPercentage).toBe(0);
    });

    it('excludes cancelled reservations from the occupancy totals', () => {
      reservationStore.cancel(1, new Date('2026-06-13T10:00:00'));

      const report = reportService.buildReport(1, '2026-06-15', '2026-06-15');

      expect(report.totalReservations).toBe(0);
      expect(report.totalReservedHours).toBe(0);
    });

    it('counts a reservation cancelled with penalty separately from the occupancy totals', () => {
      reservationStore.cancel(1, new Date('2026-06-14T12:00:00')); // menos de 24h de anticipación

      const report = reportService.buildReport(1, '2026-06-15', '2026-06-15');

      expect(report.totalReservations).toBe(0);
      expect(report.penalizedCancellations).toBe(1);
    });

    it('sums hours across multiple reservations in the range', () => {
      reservationStore.create(
        {
          spaceId: 1,
          date: '2026-06-16',
          startTime: '09:00',
          endTime: '11:00',
          requesterName: 'Otro usuario',
          purpose: 'meeting',
          attendeesCount: 2,
        },
        new Date('2026-06-15T08:00:00')
      );

      const report = reportService.buildReport(1, '2026-06-15', '2026-06-16');

      expect(report.totalReservations).toBe(2);
      expect(report.totalReservedHours).toBe(4); // 2h + 2h
    });
  });

  describe('rankSpacesByOccupancy', () => {
    it('sorts spaces by occupancy percentage, highest first', () => {
      // El 2026-06-15: Sala Aurora ocupa 2h, Sala Nebula ocupa 3h.
      const ranking = reportService.rankSpacesByOccupancy('2026-06-15', '2026-06-15');
      const nebula = ranking.find((r) => r.spaceName === 'Sala Nebula')!;
      const aurora = ranking.find((r) => r.spaceName === 'Sala Aurora')!;

      expect(ranking[0].spaceName).toBe('Sala Nebula');
      expect(nebula.occupancyPercentage).toBeGreaterThan(aurora.occupancyPercentage);
    });

    it('includes every space even when it has no reservations in the range', () => {
      const ranking = reportService.rankSpacesByOccupancy('2026-01-01', '2026-01-01');
      expect(ranking.length).toBe(spaceStore.spaces().length);
      expect(ranking.every((r) => r.occupancyPercentage === 0)).toBe(true);
    });
  });

  describe('topOccupiedSpace', () => {
    it('returns the space with the highest occupancy in the period', () => {
      const top = reportService.topOccupiedSpace('2026-06-15', '2026-06-15');
      expect(top?.spaceName).toBe('Sala Nebula');
    });
  });
});
