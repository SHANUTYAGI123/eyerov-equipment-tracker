import mongoose, { Document, Schema, Types } from 'mongoose';
import { EQUIPMENT_STATUSES, EquipmentStatus } from '../types';
import { getNextSequence } from './Counter';

export interface IEquipment extends Document {
  assetCode: string;
  name: string;
  type: string;
  status: EquipmentStatus;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const equipmentSchema = new Schema<IEquipment>(
  {
    assetCode: {
      type: String,
      unique: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Equipment name is required'],
      trim: true,
      minlength: [2, 'Equipment name must be at least 2 characters'],
      maxlength: [120, 'Equipment name cannot exceed 120 characters'],
    },
    type: {
      type: String,
      required: [true, 'Equipment type is required'],
      trim: true,
      maxlength: [60, 'Equipment type cannot exceed 60 characters'],
    },
    status: {
      type: String,
      enum: EQUIPMENT_STATUSES,
      default: 'OPERATIONAL',
      required: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret: Record<string, unknown>) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

const TYPE_PREFIX_MAP: Record<string, string> = {
  Camera: 'CAM',
  Thruster: 'THR',
  Sensor: 'SNS',
  Battery: 'BAT',
  Communication: 'COM',
  Controller: 'CTL',
  Other: 'OTH',
};

function getTypePrefix(type: string): string {
  return TYPE_PREFIX_MAP[type] ?? 'OTH';
}

equipmentSchema.pre('save', async function (next) {
  if (!this.assetCode) {
    const prefix = getTypePrefix(this.type);
    const seq = await getNextSequence(`equipment:${prefix}`, 0);
    this.assetCode = `${prefix}-${String(seq).padStart(3, '0')}`;
  }
  next();
});

equipmentSchema.index({ name: 'text', assetCode: 'text' });
equipmentSchema.index({ status: 1, type: 1 });
equipmentSchema.index({ updatedAt: -1 });
equipmentSchema.index({ createdAt: -1 });

export const Equipment = mongoose.model<IEquipment>('Equipment', equipmentSchema);
