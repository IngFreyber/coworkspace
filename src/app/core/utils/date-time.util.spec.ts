import {
  combineDateAndTime,
  durationInMinutes,
  hoursBetween,
  minutesToTime,
  timeRangesOverlap,
  timeToMinutes,
} from './date-time.util';

describe('timeToMinutes', () => {
  it('converts HH:mm to minutes since midnight', () => {
    expect(timeToMinutes('00:00')).toBe(0);
    expect(timeToMinutes('08:30')).toBe(510);
    expect(timeToMinutes('20:00')).toBe(1200);
  });
});

describe('minutesToTime', () => {
  it('converts minutes since midnight back to HH:mm', () => {
    expect(minutesToTime(0)).toBe('00:00');
    expect(minutesToTime(510)).toBe('08:30');
    expect(minutesToTime(1200)).toBe('20:00');
  });
});

describe('durationInMinutes', () => {
  it('computes the gap between two times', () => {
    expect(durationInMinutes('10:00', '12:00')).toBe(120);
    expect(durationInMinutes('08:00', '08:30')).toBe(30);
  });
});

describe('timeRangesOverlap', () => {
  it('detects a plain overlap', () => {
    expect(timeRangesOverlap('10:00', '12:00', '11:00', '13:00')).toBe(true);
  });

  it('treats a reservation starting exactly when another ends as a conflict', () => {
    expect(timeRangesOverlap('10:00', '12:00', '12:00', '14:00')).toBe(true);
    expect(timeRangesOverlap('10:00', '12:00', '08:00', '10:00')).toBe(true);
  });

  it('does not flag ranges with a gap between them', () => {
    expect(timeRangesOverlap('10:00', '12:00', '13:00', '14:00')).toBe(false);
  });
});

describe('combineDateAndTime + hoursBetween', () => {
  it('builds a Date from date/time strings and measures hours between two dates', () => {
    const start = combineDateAndTime('2026-07-31', '10:00');
    const end = combineDateAndTime('2026-08-01', '10:00');
    expect(hoursBetween(start, end)).toBe(24);
  });
});
