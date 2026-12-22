import { AuthenticatedRequest } from '../middleware/auth.middleware';
import * as equipmentService from '../services/equipment.service';
import { EquipmentStatus } from '../types';
import { asyncHandler } from '../utils/asyncHandler';

export const getAllEquipment = asyncHandler(async (req, res) => {
  const query = req.query as unknown as {
    search?: string;
    status?: EquipmentStatus;
    type?: string;
    sortBy: 'createdAt' | 'updatedAt' | 'name';
    sortOrder: 'asc' | 'desc';
    page: number;
    limit: number;
  };

  const result = await equipmentService.listEquipment(query);

  res.status(200).json({
    success: true,
    message: 'Equipment retrieved successfully',
    data: {
      items: result.items,
      stats: result.stats,
    },
    pagination: result.pagination,
  });
});

export const getEquipmentById = asyncHandler(async (req, res) => {
  const item = await equipmentService.getEquipmentById(String(req.params.id));
  res.status(200).json({
    success: true,
    message: 'Equipment details retrieved successfully',
    data: item,
  });
});

export const createEquipment = asyncHandler(async (req: AuthenticatedRequest, res) => {
  const item = await equipmentService.createEquipment(req.body, req.user!.id);
  res.status(201).json({
    success: true,
    message: 'Equipment created successfully',
    data: item,
  });
});

export const updateEquipment = asyncHandler(async (req, res) => {
  const item = await equipmentService.updateEquipment(String(req.params.id), req.body);
  res.status(200).json({
    success: true,
    message: 'Equipment updated successfully',
    data: item,
  });
});

export const updateEquipmentStatus = asyncHandler(async (req, res) => {
  const item = await equipmentService.updateEquipmentStatus(
    String(req.params.id),
    req.body.status
  );
  res.status(200).json({
    success: true,
    message: 'Equipment status updated successfully',
    data: item,
  });
});

export const deleteEquipment = asyncHandler(async (req, res) => {
  const result = await equipmentService.deleteEquipment(String(req.params.id));
  res.status(200).json({
    success: true,
    message: 'Equipment deleted successfully',
    data: result,
  });
});
