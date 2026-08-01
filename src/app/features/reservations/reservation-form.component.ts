import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { RESERVATION_PURPOSE_LABELS, ReservationPurpose } from '../../core/models/reservation.model';
import { SPACE_TYPE_LABELS } from '../../core/models/space.model';
import { NotificationService } from '../../core/services/notification.service';
import { ReservationRulesService } from '../../core/rules/reservation-rules.service';
import { todayIso } from '../../core/utils/date-time.util';
import { ReservationStore } from '../../core/state/reservation.store';
import { SpaceStore } from '../../core/state/space.store';
import {
  businessHoursValidator,
  capacityValidator,
  durationValidator,
  notInThePastValidator,
  overbookingValidator,
} from '../../shared/forms/reservation-form.validators';

@Component({
  selector: 'app-reservation-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MatIconModule, CurrencyPipe],
  templateUrl: './reservation-form.component.html',
})
export class ReservationFormComponent {
  private readonly fb = inject(FormBuilder);
  private readonly rules = inject(ReservationRulesService);
  private readonly spaceStore = inject(SpaceStore);
  private readonly reservationStore = inject(ReservationStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationService);

  readonly spaces = this.spaceStore.spaces;
  readonly typeLabels = SPACE_TYPE_LABELS;
  readonly purposeLabels = RESERVATION_PURPOSE_LABELS;
  readonly purposeOptions: ReservationPurpose[] = ['meeting', 'individual-work', 'training', 'event'];
  readonly today = todayIso();

  readonly form = this.fb.group(
    {
      spaceId: this.fb.control<number | null>(null, Validators.required),
      date: this.fb.nonNullable.control<string>(this.today, Validators.required),
      startTime: this.fb.nonNullable.control<string>('', Validators.required),
      endTime: this.fb.nonNullable.control<string>('', Validators.required),
      requesterName: this.fb.nonNullable.control<string>('', [Validators.required, Validators.minLength(2)]),
      purpose: this.fb.control<ReservationPurpose | null>(null, Validators.required),
      attendeesCount: this.fb.control<number | null>(null, [Validators.required, Validators.min(1)]),
    },
    {
      validators: [
        notInThePastValidator(this.rules),
        businessHoursValidator(this.rules),
        durationValidator(this.rules),
        capacityValidator(this.rules, this.spaceStore),
        overbookingValidator(this.rules, this.reservationStore),
      ],
    }
  );

  private readonly selectedSpaceId = toSignal(this.form.controls.spaceId.valueChanges, {
    initialValue: this.form.controls.spaceId.value,
  });

  readonly selectedSpace = computed(() => {
    const id = this.selectedSpaceId();
    return id ? this.spaceStore.getById(id) : undefined;
  });

  constructor() {
    const spaceIdParam = this.route.snapshot.queryParamMap.get('spaceId');
    if (spaceIdParam) {
      this.form.controls.spaceId.setValue(Number(spaceIdParam));
    }
  }

  isInvalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.dirty || control.touched);
  }

  get groupErrorMessages(): string[] {
    const errors = this.form.errors;
    if (!errors || !this.form.dirty) {
      return [];
    }

    const messages: string[] = [];
    if (errors['pastDatetime']) {
      messages.push('No puedes crear una reserva para un horario que ya pasó.');
    }
    if (errors['businessHours']) {
      messages.push('El horario debe estar completamente entre las 08:00 y las 20:00.');
    }
    if (errors['invalidRange']) {
      messages.push('La hora de fin debe ser posterior a la hora de inicio.');
    }
    if (errors['duration']) {
      messages.push('La reserva debe durar entre 1 y 6 horas.');
    }
    if (errors['capacity']) {
      messages.push(`El espacio admite un máximo de ${this.selectedSpace()?.capacity ?? 0} personas.`);
    }
    if (errors['overbooking']) {
      messages.push('Ya existe una reserva confirmada que se cruza con este horario para el espacio elegido.');
    }
    return messages;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.notifications.error('Revisa los campos marcados antes de continuar.');
      return;
    }

    const value = this.form.getRawValue();
    const result = this.reservationStore.create({
      spaceId: value.spaceId!,
      date: value.date,
      startTime: value.startTime,
      endTime: value.endTime,
      requesterName: value.requesterName.trim(),
      purpose: value.purpose!,
      attendeesCount: value.attendeesCount!,
    });

    if (result.success) {
      this.notifications.success('Reserva creada correctamente.');
      this.router.navigate(['/reservations']);
      return;
    }

    result.errors.forEach((error) => this.notifications.error(error.message));
  }
}
