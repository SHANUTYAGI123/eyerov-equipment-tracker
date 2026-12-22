export const USER_ROLES = ['ADMIN', 'OPERATOR'] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const EQUIPMENT_STATUSES = [
  'OPERATIONAL',
  'UNDER_MAINTENANCE',
  'FAULTY',
  'DECOMMISSIONED',
] as const;
export type EquipmentStatus = (typeof EQUIPMENT_STATUSES)[number];

export const EQUIPMENT_TYPES = [
  'Camera',
  'Thruster',
  'Sensor',
  'Battery',
  'Communication',
  'Controller',
  'Other',
] as const;
export type EquipmentType = (typeof EQUIPMENT_TYPES)[number];

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
  pagination?: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}

export type SocketEventName =
  | 'equipment:created'
  | 'equipment:updated'
  | 'equipment:statusChanged'
  | 'equipment:deleted';
