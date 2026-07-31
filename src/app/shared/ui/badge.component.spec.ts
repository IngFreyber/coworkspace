import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BadgeComponent } from './badge.component';

@Component({
  standalone: true,
  imports: [BadgeComponent],
  template: `<app-badge tone="success">Disponible</app-badge>`,
})
class HostComponent {}

describe('BadgeComponent', () => {
  it('renders the projected content with the tone classes', () => {
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();

    const span: HTMLElement = fixture.nativeElement.querySelector('span');
    expect(span.textContent?.trim()).toBe('Disponible');
    expect(span.className).toContain('bg-emerald-50');
  });
});
