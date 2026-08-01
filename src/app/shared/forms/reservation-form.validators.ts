import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { ReservationRulesService } from '../../core/rules/reservation-rules.service';
import { ReservationStore } from '../../core/state/reservation.store';
import { SpaceStore } from '../../core/state/space.store';

export function businessHoursValidator(rules: ReservationRulesService): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const startTime = group.get('startTime')?.value;
    const endTime = group.get('endTime')?.value;
    if (!startTime || !endTime) {
      return null;
    }
    return rules.isWithinBusinessHours(startTime, endTime) ? null : { businessHours: true };
  };
}

export function durationValidator(rules: ReservationRulesService): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const startTime = group.get('startTime')?.value;
    const endTime = group.get('endTime')?.value;
    if (!startTime || !endTime) {
      return null;
    }
    if (endTime <= startTime) {
      return { invalidRange: true };
    }
    return rules.isValidDuration(startTime, endTime) ? null : { duration: true };
  };
}

export function notInThePastValidator(rules: ReservationRulesService): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const date = group.get('date')?.value;
    const startTime = group.get('startTime')?.value;
    if (!date || !startTime) {
      return null;
    }
    return rules.isInTheFuture(date, startTime) ? null : { pastDatetime: true };
  };
}

export function capacityValidator(rules: ReservationRulesService, spaceStore: SpaceStore): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const spaceId = group.get('spaceId')?.value;
    const attendeesCount = group.get('attendeesCount')?.value;
    const space = spaceId ? spaceStore.getById(Number(spaceId)) : undefined;
    if (!attendeesCount || !space) {
      return null;
    }
    return rules.isWithinCapacity(Number(attendeesCount), space) ? null : { capacity: true };
  };
}

export function overbookingValidator(rules: ReservationRulesService, reservationStore: ReservationStore): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const spaceId = group.get('spaceId')?.value;
    const date = group.get('date')?.value;
    const startTime = group.get('startTime')?.value;
    const endTime = group.get('endTime')?.value;
    if (!spaceId || !date || !startTime || !endTime) {
      return null;
    }
    const conflict = rules.hasOverbookingConflict(
      reservationStore.reservations(),
      Number(spaceId),
      date,
      startTime,
      endTime
    );
    return conflict ? { overbooking: true } : null;
  };
}
