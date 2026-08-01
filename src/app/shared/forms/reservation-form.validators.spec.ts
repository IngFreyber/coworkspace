import { FormControl, FormGroup } from '@angular/forms';
import { ReservationRulesService } from '../../core/rules/reservation-rules.service';
import { ReservationStore } from '../../core/state/reservation.store';
import { SpaceStore } from '../../core/state/space.store';
import {
  businessHoursValidator,
  capacityValidator,
  durationValidator,
  notInThePastValidator,
  overbookingValidator,
} from './reservation-form.validators';

function buildGroup(overrides: Record<string, unknown> = {}): FormGroup {
  return new FormGroup({
    spaceId: new FormControl(overrides['spaceId'] ?? 1),
    date: new FormControl(overrides['date'] ?? '2026-06-15'),
    startTime: new FormControl(overrides['startTime'] ?? '10:00'),
    endTime: new FormControl(overrides['endTime'] ?? '11:00'),
    attendeesCount: new FormControl(overrides['attendeesCount'] ?? 2),
  });
}

describe('businessHoursValidator', () => {
  const validator = businessHoursValidator(new ReservationRulesService());

  it('passes when the range is within business hours', () => {
    expect(validator(buildGroup())).toBeNull();
  });

  it('fails when the reservation starts before business hours', () => {
    expect(validator(buildGroup({ startTime: '07:00' }))).toEqual({ businessHours: true });
  });

  it('fails when the reservation ends after business hours', () => {
    expect(validator(buildGroup({ startTime: '19:00', endTime: '21:00' }))).toEqual({ businessHours: true });
  });
});

describe('durationValidator', () => {
  const validator = durationValidator(new ReservationRulesService());

  it('passes for a valid range within 1 and 6 hours', () => {
    expect(validator(buildGroup())).toBeNull();
  });

  it('fails when the end time is not after the start time', () => {
    expect(validator(buildGroup({ startTime: '10:00', endTime: '10:00' }))).toEqual({ invalidRange: true });
  });

  it('fails when the duration is under 1 hour', () => {
    expect(validator(buildGroup({ startTime: '10:00', endTime: '10:30' }))).toEqual({ duration: true });
  });

  it('fails when the duration is over 6 hours', () => {
    expect(validator(buildGroup({ startTime: '08:00', endTime: '15:00' }))).toEqual({ duration: true });
  });
});

describe('notInThePastValidator', () => {
  const validator = notInThePastValidator(new ReservationRulesService());

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-06-15T12:00:00'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('passes for a future date', () => {
    expect(validator(buildGroup({ date: '2026-06-16', startTime: '09:00' }))).toBeNull();
  });

  it('passes for today with a time later than now', () => {
    expect(validator(buildGroup({ date: '2026-06-15', startTime: '13:00' }))).toBeNull();
  });

  it('fails for today with a time earlier than now', () => {
    expect(validator(buildGroup({ date: '2026-06-15', startTime: '08:00' }))).toEqual({ pastDatetime: true });
  });

  it('fails for a date in the past', () => {
    expect(validator(buildGroup({ date: '2026-06-14', startTime: '23:00' }))).toEqual({ pastDatetime: true });
  });
});

describe('capacityValidator', () => {
  const validator = capacityValidator(new ReservationRulesService(), new SpaceStore());

  it('passes when the number of attendees fits the space capacity', () => {
    expect(validator(buildGroup({ spaceId: 1, attendeesCount: 6 }))).toBeNull(); // Sala Aurora, capacidad 6
  });

  it('fails when attendees exceed the space capacity', () => {
    expect(validator(buildGroup({ spaceId: 1, attendeesCount: 7 }))).toEqual({ capacity: true });
  });
});

describe('overbookingValidator', () => {
  const rules = new ReservationRulesService();
  const spaceStore = new SpaceStore();
  const reservationStore = new ReservationStore(spaceStore, rules);
  const validator = overbookingValidator(rules, reservationStore);

  it('passes when there is no conflicting confirmed reservation', () => {
    expect(
      validator(buildGroup({ spaceId: 1, date: '2026-06-15', startTime: '13:00', endTime: '14:00' }))
    ).toBeNull();
  });

  it('fails when the slot overlaps an existing confirmed reservation', () => {
    expect(
      validator(buildGroup({ spaceId: 1, date: '2026-06-15', startTime: '11:00', endTime: '13:00' }))
    ).toEqual({ overbooking: true });
  });
});
