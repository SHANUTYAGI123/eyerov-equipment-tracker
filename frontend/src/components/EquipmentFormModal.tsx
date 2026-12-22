import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Equipment,
  EQUIPMENT_STATUSES,
  EQUIPMENT_TYPES,
  EquipmentStatus,
} from '../types';
import { STATUS_META } from '../utils/formatters';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './ui/dialog';
import { Input } from './ui/input';

const equipmentFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Equipment name must be at least 2 characters')
    .max(120, 'Equipment name cannot exceed 120 characters'),
  type: z.enum(EQUIPMENT_TYPES),
  status: z.enum(EQUIPMENT_STATUSES),
});

export type EquipmentFormValues = z.infer<typeof equipmentFormSchema>;

interface EquipmentFormModalProps {
  isOpen: boolean;
  initialItem?: Equipment | null;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (values: EquipmentFormValues) => Promise<void>;
}

export function EquipmentFormModal({
  isOpen,
  initialItem,
  isSubmitting,
  onClose,
  onSubmit,
}: EquipmentFormModalProps) {
  const isEditing = Boolean(initialItem);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EquipmentFormValues>({
    resolver: zodResolver(equipmentFormSchema),
    defaultValues: {
      name: '',
      type: 'Camera',
      status: 'OPERATIONAL',
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        name: initialItem?.name ?? '',
        type: (EQUIPMENT_TYPES.includes(initialItem?.type as never)
          ? initialItem?.type
          : 'Other') as (typeof EQUIPMENT_TYPES)[number],
        status: (initialItem?.status ?? 'OPERATIONAL') as EquipmentStatus,
      });
    }
  }, [isOpen, initialItem, reset]);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit Equipment' : 'Register New Equipment'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update hardware metadata. Changes broadcast live to all connected operators.'
              : 'Add a new ROV subsystem or sensor to the active fleet inventory.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <div>
            <label htmlFor="equipment-name" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
              Equipment Name
            </label>
            <Input
              id="equipment-name"
              type="text"
              placeholder="e.g., EyeROV TUNA Main HD Camera"
              {...register('name')}
              className="mt-1.5"
            />
            {errors.name && (
              <p className="mt-1.5 text-xs text-rose-400">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="equipment-type" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Subsystem Type
              </label>
              <select
                id="equipment-type"
                {...register('type')}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-700/80 bg-[#080F1D] px-3 text-sm text-slate-100 focus:border-[#22D3EE] focus:outline-none focus:ring-1 focus:ring-[#22D3EE]"
              >
                {EQUIPMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {errors.type && (
                <p className="mt-1.5 text-xs text-rose-400">{errors.type.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="equipment-status" className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                Operational Status
              </label>
              <select
                id="equipment-status"
                {...register('status')}
                className="mt-1.5 h-10 w-full rounded-lg border border-slate-700/80 bg-[#080F1D] px-3 text-sm text-slate-100 focus:border-[#22D3EE] focus:outline-none focus:ring-1 focus:ring-[#22D3EE]"
              >
                {EQUIPMENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_META[status].label}
                  </option>
                ))}
              </select>
              {errors.status && (
                <p className="mt-1.5 text-xs text-rose-400">{errors.status.message}</p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-800 pt-4">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Add Equipment'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
