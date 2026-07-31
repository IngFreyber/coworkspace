import { Injectable, computed, signal } from '@angular/core';
import { MOCK_SPACES } from '../data/mock-spaces';
import { Space } from '../models/space.model';

@Injectable({ providedIn: 'root' })
export class SpaceStore {
  private readonly _spaces = signal<Space[]>([...MOCK_SPACES]);

  readonly spaces = this._spaces.asReadonly();
  readonly availableSpaces = computed(() => this._spaces().filter((s) => s.status === 'available'));

  getById(id: number): Space | undefined {
    return this._spaces().find((s) => s.id === id);
  }
}
