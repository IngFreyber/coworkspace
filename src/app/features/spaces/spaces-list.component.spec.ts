import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { MOCK_SPACES } from '../../core/data/mock-spaces';
import { SpacesListComponent } from './spaces-list.component';

describe('SpacesListComponent', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [SpacesListComponent],
      providers: [provideRouter([])],
    });
  });

  it('renders a card for every space', () => {
    const fixture = TestBed.createComponent(SpacesListComponent);
    fixture.detectChanges();

    const cards = fixture.nativeElement.querySelectorAll('article');
    expect(cards.length).toBe(MOCK_SPACES.length);
  });

  it('shows the space name and its status label', () => {
    const fixture = TestBed.createComponent(SpacesListComponent);
    fixture.detectChanges();

    const text = (fixture.nativeElement.textContent as string).replace(/\s+/g, ' ');
    expect(text).toContain('Sala Aurora');
    expect(text).toContain('En mantenimiento');
  });

  it('renders "Reservar" as a disabled button for a space under maintenance', () => {
    const fixture = TestBed.createComponent(SpacesListComponent);
    fixture.detectChanges();

    const disabledButtons: HTMLButtonElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('button[disabled]')
    );
    expect(disabledButtons.some((b) => b.textContent?.trim() === 'Reservar')).toBe(true);

    // Un espacio disponible sí debe navegar al formulario mediante un enlace real.
    const reserveLinks: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('a')).filter(
      (a: HTMLAnchorElement) => a.textContent?.trim() === 'Reservar'
    );
    expect(reserveLinks.length).toBe(MOCK_SPACES.filter((s) => s.status !== 'maintenance').length);
  });
});
