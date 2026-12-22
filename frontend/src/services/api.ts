import axios from 'axios';
import {
  Equipment,
  EquipmentListResponse,
  EquipmentQueryParams,
  EquipmentStatus,
  User,
  UserRole,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const TOKEN_STORAGE_KEY = 'eyerov_auth_token';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function getApiErrorMessage(error: unknown, fallback = 'An unexpected error occurred'): string {
  if (axios.isAxiosError(error)) {
    return (error.response?.data as { message?: string } | undefined)?.message || error.message || fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}

export const authApi = {
  async login(payload: { email: string; password: string }): Promise<{ user: User; token: string }> {
    const res = await apiClient.post('/auth/login', payload);
    return res.data.data;
  },

  async register(payload: {
    name: string;
    email: string;
    password: string;
    role?: UserRole;
    adminSecret?: string;
  }): Promise<{ user: User; token: string }> {
    const res = await apiClient.post('/auth/register', payload);
    return res.data.data;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async getMe(): Promise<User> {
    const res = await apiClient.get('/auth/me');
    return res.data.data.user;
  },
};

export const equipmentApi = {
  async list(params: EquipmentQueryParams): Promise<EquipmentListResponse> {
    const cleanParams: Record<string, string | number> = {};
    if (params.search) cleanParams.search = params.search;
    if (params.status) cleanParams.status = params.status;
    if (params.type && params.type !== 'ALL') cleanParams.type = params.type;
    if (params.sortBy) cleanParams.sortBy = params.sortBy;
    if (params.sortOrder) cleanParams.sortOrder = params.sortOrder;
    if (params.page) cleanParams.page = params.page;
    if (params.limit) cleanParams.limit = params.limit;

    const res = await apiClient.get('/equipment', { params: cleanParams });
    return {
      items: res.data.data.items,
      stats: res.data.data.stats,
      pagination: res.data.pagination,
    };
  },

  async getById(id: string): Promise<Equipment> {
    const res = await apiClient.get(`/equipment/${id}`);
    return res.data.data;
  },

  async create(payload: { name: string; type: string; status: EquipmentStatus }): Promise<Equipment> {
    const res = await apiClient.post('/equipment', payload);
    return res.data.data;
  },

  async update(
    id: string,
    payload: { name?: string; type?: string; status?: EquipmentStatus }
  ): Promise<Equipment> {
    const res = await apiClient.patch(`/equipment/${id}`, payload);
    return res.data.data;
  },

  async updateStatus(id: string, status: EquipmentStatus): Promise<Equipment> {
    const res = await apiClient.patch(`/equipment/${id}/status`, { status });
    return res.data.data;
  },

  async remove(id: string): Promise<{ id: string }> {
    const res = await apiClient.delete(`/equipment/${id}`);
    return res.data.data;
  },
};
