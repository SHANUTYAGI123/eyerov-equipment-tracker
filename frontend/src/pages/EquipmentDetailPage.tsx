import { useState } from 'react';
import { ArrowLeft, Calendar, Clock, Pencil, Trash2, User } from 'lucide-react';
import { motion } from 'motion/react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';
import { EquipmentFormModal, EquipmentFormValues } from '../components/EquipmentFormModal';
import { EquipmentTypeIcon } from '../components/EquipmentTypeIcon';
import { StatusBadge } from '../components/StatusBadge';
import { Button } from '../components/ui/button';
import { Skeleton } from '../components/ui/skeleton';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  useDeleteEquipment,
  useEquipmentDetail,
  useUpdateEquipment,
  useUpdateEquipmentStatus,
} from '../hooks/useEquipment';
import { cn } from '../lib/utils';
import { getApiErrorMessage } from '../services/api';
import { EQUIPMENT_STATUSES, EquipmentStatus } from '../types';
import { formatTimestamp, STATUS_META } from '../utils/formatters';

export function EquipmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();
  const isAdmin = user?.role === 'ADMIN';

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  const { data: item, isLoading, isError } = useEquipmentDetail(id);
  const updateMutation = useUpdateEquipment();
  const statusMutation = useUpdateEquipmentStatus();
  const deleteMutation = useDeleteEquipment();

  const handleStatusChange = async (status: EquipmentStatus) => {
    if (!item) return;
    try {
      await statusMutation.mutateAsync({ id: item._id, status });
      showToast(`Status updated to ${STATUS_META[status].label}`, 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update status'), 'error');
    }
  };

  const handleEditSubmit = async (values: EquipmentFormValues) => {
    if (!item) return;
    try {
      await updateMutation.mutateAsync({ id: item._id, payload: values });
      showToast('Equipment updated', 'success');
      setIsEditOpen(false);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update equipment'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!item) return;
    try {
      await deleteMutation.mutateAsync(item._id);
      showToast('Equipment deleted', 'success');
      navigate('/equipment', { replace: true });
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete equipment'), 'error');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  if (isError || !item) {
    return (
      <div className="rounded-xl border border-slate-800 bg-[#0D1728] p-10 text-center">
        <p className="text-sm text-rose-400">Equipment record not found or failed to load.</p>
        <Button variant="secondary" size="sm" asChild className="mt-4">
          <Link to="/equipment">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Inventory
          </Link>
        </Button>
      </div>
    );
  }

  const creatorName =
    typeof item.createdBy === 'object' && item.createdBy !== null
      ? item.createdBy.name
      : 'System Operator';

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <Link
        to="/equipment"
        className="inline-flex items-center gap-2 text-sm font-medium text-[#94A3B8] hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Equipment Management
      </Link>

      <div className="rounded-xl border border-slate-800/90 bg-[#0D1728] p-6 shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-800 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-[#111E32]">
              <EquipmentTypeIcon type={item.type} className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC]">
                  {item.name}
                </h1>
                <StatusBadge status={item.status} />
              </div>
              <p className="mt-1.5 text-sm text-[#94A3B8]">
                Subsystem: <span className="font-medium text-slate-200">{item.type}</span> · Asset ID:{' '}
                <code className="rounded bg-[#080F1D] px-2 py-0.5 font-mono text-xs text-[#22D3EE] border border-slate-800">
                  {item.assetCode || '—'}
                </code>
              </p>
            </div>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setIsEditOpen(true)}>
                <Pencil className="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button variant="destructive" size="sm" onClick={() => setIsDeleteOpen(true)}>
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
            </div>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-slate-800 bg-[#111E32] p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#94A3B8]">
              <User className="h-3.5 w-3.5 text-[#22D3EE]" />
              Created By
            </div>
            <p className="mt-2 text-sm font-semibold text-white">{creatorName}</p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#111E32] p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#94A3B8]">
              <Calendar className="h-3.5 w-3.5 text-[#22D3EE]" />
              Created At
            </div>
            <p className="mt-2 text-sm font-semibold text-white">
              {formatTimestamp(item.createdAt)}
            </p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#111E32] p-4">
            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[#94A3B8]">
              <Clock className="h-3.5 w-3.5 text-[#22D3EE]" />
              Last Updated
            </div>
            <p className="mt-2 text-sm font-semibold text-white">
              {formatTimestamp(item.updatedAt)}
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-slate-800 pt-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            Operational Status Control (Broadcasts Live to All Connected Consoles)
          </p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {EQUIPMENT_STATUSES.map((status) => {
              const active = item.status === status;
              return (
                <button
                  key={status}
                  type="button"
                  disabled={statusMutation.isPending || active}
                  onClick={() => handleStatusChange(status)}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all',
                    active
                      ? 'border-[#22D3EE] bg-[#22D3EE]/15 text-[#22D3EE] cursor-default'
                      : 'border-slate-700/80 bg-[#080F1D] text-slate-300 hover:border-slate-600 hover:bg-[#111E32]'
                  )}
                >
                  <span className={cn('h-2 w-2 rounded-full', STATUS_META[status].dotClass)} />
                  {STATUS_META[status].label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <EquipmentFormModal
        isOpen={isEditOpen}
        initialItem={item}
        isSubmitting={updateMutation.isPending}
        onClose={() => setIsEditOpen(false)}
        onSubmit={handleEditSubmit}
      />

      <DeleteConfirmModal
        item={isDeleteOpen ? item : null}
        isDeleting={deleteMutation.isPending}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDelete}
      />
    </motion.div>
  );
}
