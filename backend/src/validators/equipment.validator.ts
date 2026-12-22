import { z } from 'zod';
import { EQUIPMENT_STATUSES, EQUIPMENT_TYPES } from '../types';

export const createEquipmentSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, 'Equipment name must be at least 2 characters')
      .max(120, 'Equipment name cannot exceed 120 characters'),
    type: z.enum(EQUIPMENT_TYPES, {
      errorMap: () => ({ message: `Type must be one of: ${EQUIPMENT_TYPES.join(', ')}` }),
    }),
    status: z.enum(EQUIPMENT_STATUSES).default('OPERATIONAL'),
  }),
});

export const updateEquipmentSchema = z.object({
  body: z
    .object({
      name: z
        .string()
        .trim()
        .min(2, 'Equipment name must be at least 2 characters')
        .max(120, 'Equipment name cannot exceed 120 characters')
        .optional(),
      type: z
        .enum(EQUIPMENT_TYPES, {
          errorMap: () => ({ message: `Type must be one of: ${EQUIPMENT_TYPES.join(', ')}` }),
        })
        .optional(),
      status: z.enum(EQUIPMENT_STATUSES).optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field must be provided for update',
    }),
});

export const updateStatusSchema = z.object({
  body: z.object({
    status: z.enum(EQUIPMENT_STATUSES, {
      errorMap: () => ({ message: `Status must be one of: ${EQUIPMENT_STATUSES.join(', ')}` }),
    }),
  }),
});

export const listEquipmentQuerySchema = z.object({
  query: z.object({
    search: z.string().trim().optional(),
    status: z.enum(EQUIPMENT_STATUSES).optional(),
    type: z.string().trim().optional(),
    sortBy: z.enum(['createdAt', 'updatedAt', 'name']).default('updatedAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  }),
});
