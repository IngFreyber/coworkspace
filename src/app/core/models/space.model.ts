export type SpaceType = 'meeting-room' | 'shared-desk' | 'private-office' | 'conference-room';

export const SPACE_TYPE_LABELS: Record<SpaceType, string> = {
  'meeting-room': 'Sala de reuniones',
  'shared-desk': 'Escritorio compartido',
  'private-office': 'Oficina privada',
  'conference-room': 'Sala de conferencias',
};

export type SpaceFeature = 'wifi' | 'projector' | 'whiteboard' | 'videoconference';

export const SPACE_FEATURE_LABELS: Record<SpaceFeature, string> = {
  wifi: 'WiFi',
  projector: 'Proyector',
  whiteboard: 'Pizarra',
  videoconference: 'Videoconferencia',
};

export type SpaceStatus = 'available' | 'occupied' | 'maintenance';

export const SPACE_STATUS_LABELS: Record<SpaceStatus, string> = {
  available: 'Disponible',
  occupied: 'Ocupado',
  maintenance: 'En mantenimiento',
};

export interface Space {
  id: number;
  name: string;
  type: SpaceType;
  capacity: number;
  pricePerHour: number;
  features: SpaceFeature[];
  status: SpaceStatus;
}
