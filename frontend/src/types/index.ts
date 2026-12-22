export type UserRole = 'ADMIN' | 'OPERATOR';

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

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface EquipmentCreator {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Equipment {
  _id: string;
  assetCode?: string;
  name: string;
  type: EquipmentType | string;
  status: EquipmentStatus;
  createdBy: EquipmentCreator | string;
  createdAt: string;
  updatedAt: string;
}

export interface EquipmentStats {
  total: number;
  operational: number;
  underMaintenance: number;
  faulty: number;
  decommissioned: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface EquipmentListResponse {
  items: Equipment[];
  stats: EquipmentStats;
  pagination: PaginationMeta;
}

export interface EquipmentQueryParams {
  search?: string;
  status?: EquipmentStatus | '';
  type?: string;
  sortBy?: 'createdAt' | 'updatedAt' | 'name';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export type SocketConnectionState = 'LIVE' | 'RECONNECTING' | 'OFFLINE';
