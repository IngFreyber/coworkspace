import { Space } from '../models/space.model';

export const MOCK_SPACES: Space[] = [
  {
    id: 1,
    name: 'Sala Aurora',
    type: 'meeting-room',
    capacity: 6,
    pricePerHour: 25,
    features: ['wifi', 'projector'],
    status: 'available',
  },
  {
    id: 2,
    name: 'Sala Nebula',
    type: 'conference-room',
    capacity: 20,
    pricePerHour: 75,
    features: ['wifi', 'videoconference', 'whiteboard'],
    status: 'available',
  },
  {
    id: 3,
    name: 'Hub Creativo',
    type: 'private-office',
    capacity: 4,
    pricePerHour: 40,
    features: ['wifi', 'whiteboard'],
    status: 'maintenance',
  },
  {
    id: 4,
    name: 'Espacio Open',
    type: 'shared-desk',
    capacity: 1,
    pricePerHour: 10,
    features: ['wifi'],
    status: 'available',
  },
  {
    id: 5,
    name: 'Sala Zen',
    type: 'meeting-room',
    capacity: 8,
    pricePerHour: 35,
    features: ['wifi', 'projector', 'whiteboard'],
    status: 'available',
  },
];
