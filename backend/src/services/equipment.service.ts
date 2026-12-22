import mongoose, { FilterQuery } from 'mongoose';
import { Equipment, IEquipment } from '../models/Equipment';
import { emitEquipmentEvent } from '../sockets/socket';
import { EquipmentStatus, PaginationMeta } from '../types';
import { ApiError } from '../utils/ApiError';

export interface ListEquipmentParams {
  search?: string;
  status?: EquipmentStatus;
  type?: string;
  sortBy: 'createdAt' | 'updatedAt' | 'name';
  sortOrder: 'asc' | 'desc';
  page: number;
  limit: number;
}

export interface EquipmentStats {
  total: number;
  operational: number;
  underMaintenance: number;
  faulty: number;
  decommissioned: number;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function ensureValidObjectId(id: string): void {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, `Invalid equipment ID: ${id}`);
  }
}

export async function listEquipment(params: ListEquipmentParams): Promise<{
  items: IEquipment[];
  pagination: PaginationMeta;
  stats: EquipmentStats;
}> {
  const filter: FilterQuery<IEquipment> = {};

  if (params.status) {
    filter.status = params.status;
  }

  if (params.type && params.type !== 'ALL') {
    filter.type = params.type;
  }

  if (params.search && params.search.trim().length > 0) {
    const safeRegex = new RegExp(escapeRegex(params.search.trim()), 'i');
    filter.$or = [{ name: safeRegex }, { type: safeRegex }, { assetCode: safeRegex }];
  }

  const sortDirection = params.sortOrder === 'asc' ? 1 : -1;
  const skip = (params.page - 1) * params.limit;

  const [items, total, statusCounts] = await Promise.all([
    Equipment.find(filter)
      .populate('createdBy', 'name email role')
      .sort({ [params.sortBy]: sortDirection, _id: -1 })
      .skip(skip)
      .limit(params.limit),
    Equipment.countDocuments(filter),
    Equipment.aggregate<{ _id: EquipmentStatus; count: number }>([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  const countsMap = statusCounts.reduce<Record<string, number>>((acc, row) => {
    acc[row._id] = row.count;
    return acc;
  }, {});

  const stats: EquipmentStats = {
    total:
      (countsMap.OPERATIONAL || 0) +
      (countsMap.UNDER_MAINTENANCE || 0) +
      (countsMap.FAULTY || 0) +
      (countsMap.DECOMMISSIONED || 0),
    operational: countsMap.OPERATIONAL || 0,
    underMaintenance: countsMap.UNDER_MAINTENANCE || 0,
    faulty: countsMap.FAULTY || 0,
    decommissioned: countsMap.DECOMMISSIONED || 0,
  };

  return {
    items,
    pagination: {
      page: params.page,
      limit: params.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / params.limit)),
    },
    stats,
  };
}

export async function getEquipmentById(id: string): Promise<IEquipment> {
  ensureValidObjectId(id);
  const equipment = await Equipment.findById(id).populate('createdBy', 'name email role');
  if (!equipment) {
    throw new ApiError(404, 'Equipment not found');
  }
  return equipment;
}

export async function createEquipment(
  data: { name: string; type: string; status: EquipmentStatus },
  userId: string
): Promise<IEquipment> {
  const created = await Equipment.create({
    name: data.name,
    type: data.type,
    status: data.status,
    createdBy: new mongoose.Types.ObjectId(userId),
  });

  const populated = await Equipment.findById(created._id).populate(
    'createdBy',
    'name email role'
  );
  const result = populated ?? created;

  emitEquipmentEvent('equipment:created', result.toJSON());
  return result;
}

export async function updateEquipment(
  id: string,
  data: { name?: string; type?: string; status?: EquipmentStatus }
): Promise<IEquipment> {
  ensureValidObjectId(id);

  const existing = await Equipment.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Equipment not found');
  }

  if (data.name !== undefined) existing.name = data.name;
  if (data.type !== undefined) existing.type = data.type;
  if (data.status !== undefined) existing.status = data.status;

  await existing.save();

  const updated = await Equipment.findById(existing._id).populate(
    'createdBy',
    'name email role'
  );
  const result = updated ?? existing;

  emitEquipmentEvent('equipment:updated', result.toJSON());
  return result;
}

export async function updateEquipmentStatus(
  id: string,
  status: EquipmentStatus
): Promise<IEquipment> {
  ensureValidObjectId(id);

  const existing = await Equipment.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Equipment not found');
  }

  existing.status = status;
  await existing.save();

  const updated = await Equipment.findById(existing._id).populate(
    'createdBy',
    'name email role'
  );
  const result = updated ?? existing;

  emitEquipmentEvent('equipment:statusChanged', result.toJSON());
  return result;
}

export async function deleteEquipment(id: string): Promise<{ id: string }> {
  ensureValidObjectId(id);

  const deleted = await Equipment.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(404, 'Equipment not found');
  }

  emitEquipmentEvent('equipment:deleted', { id });
  return { id };
}
