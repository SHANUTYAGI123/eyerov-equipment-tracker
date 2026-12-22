import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { equipmentApi } from '../services/api';
import { EquipmentQueryParams, EquipmentStatus } from '../types';

export const EQUIPMENT_QUERY_KEYS = {
  all: ['equipment'] as const,
  list: (params: EquipmentQueryParams) => ['equipment', 'list', params] as const,
  detail: (id: string) => ['equipment', 'detail', id] as const,
};

export function useEquipmentList(params: EquipmentQueryParams) {
  return useQuery({
    queryKey: EQUIPMENT_QUERY_KEYS.list(params),
    queryFn: () => equipmentApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useEquipmentDetail(id: string | undefined) {
  return useQuery({
    queryKey: EQUIPMENT_QUERY_KEYS.detail(id || ''),
    queryFn: () => equipmentApi.getById(id!),
    enabled: Boolean(id),
  });
}

export function useCreateEquipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: { name: string; type: string; status: EquipmentStatus }) =>
      equipmentApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EQUIPMENT_QUERY_KEYS.all });
    },
  });
}

export function useUpdateEquipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: { name?: string; type?: string; status?: EquipmentStatus };
    }) => equipmentApi.update(id, payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(EQUIPMENT_QUERY_KEYS.detail(updated._id), updated);
      queryClient.invalidateQueries({ queryKey: EQUIPMENT_QUERY_KEYS.all });
    },
  });
}

export function useUpdateEquipmentStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: EquipmentStatus }) =>
      equipmentApi.updateStatus(id, status),
    onSuccess: (updated) => {
      queryClient.setQueryData(EQUIPMENT_QUERY_KEYS.detail(updated._id), updated);
      queryClient.invalidateQueries({ queryKey: EQUIPMENT_QUERY_KEYS.all });
    },
  });
}

export function useDeleteEquipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => equipmentApi.remove(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: EQUIPMENT_QUERY_KEYS.detail(id) });
      queryClient.invalidateQueries({ queryKey: EQUIPMENT_QUERY_KEYS.all });
    },
  });
}
