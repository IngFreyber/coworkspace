import { TestBed } from '@angular/core/testing';
import { MOCK_SPACES } from '../data/mock-spaces';
import { SpaceStore } from './space.store';

describe('SpaceStore', () => {
  let store: SpaceStore;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(SpaceStore);
  });

  it('seeds with the mock spaces', () => {
    expect(store.spaces().length).toBe(MOCK_SPACES.length);
  });

  it('exposes only spaces marked as available', () => {
    const available = store.availableSpaces();
    expect(available.every((s) => s.status === 'available')).toBe(true);
    expect(available.some((s) => s.name === 'Hub Creativo')).toBe(false);
  });

  it('finds a space by id', () => {
    expect(store.getById(1)?.name).toBe('Sala Aurora');
    expect(store.getById(999)).toBeUndefined();
  });
});
