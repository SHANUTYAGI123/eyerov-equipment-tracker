import { useEffect, useMemo, useState } from 'react';
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  MoreHorizontal,
  PackageSearch,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Link, useSearchParams } from 'react-router-dom';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';
import { EmptyState } from '../components/EmptyState';
import { EquipmentFormModal, EquipmentFormValues } from '../components/EquipmentFormModal';
import { EquipmentTypeIcon } from '../components/EquipmentTypeIcon';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { Button } from '../components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import { Input } from '../components/ui/input';
import { Skeleton } from '../components/ui/skeleton';
import { useActivity } from '../context/ActivityContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  useCreateEquipment,
  useDeleteEquipment,
  useEquipmentList,
  useUpdateEquipment,
  useUpdateEquipmentStatus,
} from '../hooks/useEquipment';
import { cn } from '../lib/utils';
import { getApiErrorMessage } from '../services/api';
import {
  Equipment,
  EQUIPMENT_STATUSES,
  EQUIPMENT_TYPES,
  EquipmentStatus,
} from '../types';
import { formatTimestamp, STATUS_META } from '../utils/formatters';

export function EquipmentPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { recentlyUpdatedIds } = useActivity();
  const isAdmin = user?.role === 'ADMIN';
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  const [statusFilter, setStatusFilter] = useState<EquipmentStatus | ''>('');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'updatedAt' | 'createdAt' | 'name'>('updatedAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Equipment | null>(null);
  const [deletingItem, setDeletingItem] = useState<Equipment | null>(null);

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) {
      setSearch(q);
      setPage(1);
    }
  }, [searchParams]);

  const { data, isLoading, isError, refetch } = useEquipmentList({
    search,
    status: statusFilter,
    type: typeFilter,
    sortBy,
    sortOrder,
    page,
    limit: 8,
  });

  const createMutation = useCreateEquipment();
  const updateMutation = useUpdateEquipment();
  const statusMutation = useUpdateEquipmentStatus();
  const deleteMutation = useDeleteEquipment();

  const handleOpenCreate = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item: Equipment) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (values: EquipmentFormValues) => {
    try {
      if (editingItem) {
        await updateMutation.mutateAsync({ id: editingItem._id, payload: values });
        showToast(`Updated "${values.name}"`, 'success');
      } else {
        await createMutation.mutateAsync(values);
        showToast(`Added "${values.name}"`, 'success');
      }
      setIsFormOpen(false);
      setEditingItem(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to save equipment'), 'error');
    }
  };

  const handleStatusChange = async (id: string, status: EquipmentStatus) => {
    try {
      await statusMutation.mutateAsync({ id, status });
      showToast(`Status updated to ${STATUS_META[status].label}`, 'success');
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to update status'), 'error');
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingItem) return;
    try {
      await deleteMutation.mutateAsync(deletingItem._id);
      showToast(`Deleted "${deletingItem.name}"`, 'success');
      setDeletingItem(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to delete equipment'), 'error');
    }
  };

  const toggleSort = (field: 'updatedAt' | 'createdAt' | 'name') => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder(field === 'name' ? 'asc' : 'desc');
    }
    setPage(1);
  };

  const columns = useMemo<ColumnDef<Equipment>[]>(
    () => [
      {
        accessorKey: 'name',
        header: () => (
          <button
            type="button"
            onClick={() => toggleSort('name')}
            className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
          >
            Equipment
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        ),
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-[#111E32]">
                <EquipmentTypeIcon type={item.type} />
              </div>
              <Link
                to={`/equipment/${item._id}`}
                className="font-medium text-[#F8FAFC] hover:text-[#22D3EE] transition-colors"
              >
                {item.name}
              </Link>
            </div>
          );
        },
      },
      {
        accessorKey: 'assetCode',
        header: 'Asset ID',
        cell: ({ row }) => (
          <code className="inline-block whitespace-nowrap rounded bg-[#080F1D] px-2 py-0.5 font-mono text-xs text-[#22D3EE] border border-slate-800">
            {row.original.assetCode || '—'}
          </code>
        ),
      },
      {
        accessorKey: 'type',
        header: 'Type',
        cell: ({ row }) => (
          <span className="text-sm text-slate-300">{row.original.type}</span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="flex items-center gap-2.5 whitespace-nowrap">
              <div className="w-[142px] shrink-0">
                <StatusBadge status={item.status} />
              </div>
              <select
                aria-label={`Change status for ${item.name}`}
                value={item.status}
                disabled={statusMutation.isPending}
                onChange={(e) =>
                  handleStatusChange(item._id, e.target.value as EquipmentStatus)
                }
                className="rounded-md border border-slate-700/80 bg-[#080F1D] px-2 py-1 text-xs text-slate-300 focus:border-[#22D3EE] focus:outline-none"
              >
                {EQUIPMENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {STATUS_META[status].label}
                  </option>
                ))}
              </select>
            </div>
          );
        },
      },
      {
        accessorKey: 'updatedAt',
        header: () => (
          <button
            type="button"
            onClick={() => toggleSort('updatedAt')}
            className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
          >
            Last Updated
            <ArrowUpDown className="h-3.5 w-3.5" />
          </button>
        ),
        cell: ({ row }) => (
          <span className="text-xs text-[#94A3B8] whitespace-nowrap">
            {formatTimestamp(row.original.updatedAt)}
          </span>
        ),
      },
      {
        id: 'actions',
        header: () => <span className="sr-only">Actions</span>,
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="flex justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Actions for ${item.name}`}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuLabel>Equipment Actions</DropdownMenuLabel>
                  <DropdownMenuItem asChild>
                    <Link to={`/equipment/${item._id}`}>
                      <Eye className="h-3.5 w-3.5 text-[#22D3EE]" />
                      View Details
                    </Link>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem onClick={() => handleOpenEdit(item)}>
                      <Pencil className="h-3.5 w-3.5 text-slate-300" />
                      Edit Equipment
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuLabel>Quick Status</DropdownMenuLabel>
                  {EQUIPMENT_STATUSES.map((st) => (
                    <DropdownMenuItem
                      key={st}
                      disabled={item.status === st}
                      onClick={() => handleStatusChange(item._id, st)}
                    >
                      <span
                        className={cn(
                          'h-2 w-2 rounded-full',
                          STATUS_META[st].dotClass
                        )}
                      />
                      {STATUS_META[st].label}
                    </DropdownMenuItem>
                  ))}
                  {isAdmin && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => setDeletingItem(item)}
                        className="text-rose-400 focus:bg-rose-500/15 focus:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete Equipment
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    [isAdmin, statusMutation.isPending, sortBy, sortOrder]
  );

  const items = data?.items ?? [];
  const pagination = data?.pagination;
  const stats = data?.stats;

  const table = useReactTable({
    data: items,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      <PageHeader
        title="Equipment Management"
        subtitle="Track, filter, and update ROV subsystems with real-time multi-tab synchronization"
        actions={
          isAdmin ? (
            <Button onClick={handleOpenCreate}>
              <Plus className="h-4 w-4" />
              Add Equipment
            </Button>
          ) : undefined
        }
      />

      {/* Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg border border-slate-800 bg-[#0D1728] px-4 py-2.5 flex items-center justify-between">
          <span className="text-xs text-[#94A3B8]">Operational</span>
          <span className="text-sm font-bold tabular-nums text-emerald-400">
            {stats?.operational ?? 0}
          </span>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0D1728] px-4 py-2.5 flex items-center justify-between">
          <span className="text-xs text-[#94A3B8]">Maintenance</span>
          <span className="text-sm font-bold tabular-nums text-amber-400">
            {stats?.underMaintenance ?? 0}
          </span>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0D1728] px-4 py-2.5 flex items-center justify-between">
          <span className="text-xs text-[#94A3B8]">Faulty</span>
          <span className="text-sm font-bold tabular-nums text-rose-400">
            {stats?.faulty ?? 0}
          </span>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0D1728] px-4 py-2.5 flex items-center justify-between">
          <span className="text-xs text-[#94A3B8]">Decommissioned</span>
          <span className="text-sm font-bold tabular-nums text-slate-400">
            {stats?.decommissioned ?? 0}
          </span>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-800/90 bg-[#0D1728] p-4 md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-500" />
          <Input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search equipment by name, type, or asset ID..."
            aria-label="Search equipment"
            className="pl-9"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as EquipmentStatus | '');
            setPage(1);
          }}
          aria-label="Filter by status"
          className="h-10 rounded-lg border border-slate-700/80 bg-[#080F1D] px-3 text-sm text-slate-100 focus:border-[#22D3EE] focus:outline-none"
        >
          <option value="">All Statuses</option>
          {EQUIPMENT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_META[status].label}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by type"
          className="h-10 rounded-lg border border-slate-700/80 bg-[#080F1D] px-3 text-sm text-slate-100 focus:border-[#22D3EE] focus:outline-none"
        >
          <option value="ALL">All Types</option>
          {EQUIPMENT_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {/* TanStack Table */}
      <div className="overflow-hidden rounded-xl border border-slate-800/90 bg-[#0D1728] shadow-sm">
        {isError ? (
          <div className="p-10 text-center">
            <p className="text-sm text-rose-400">Unable to load equipment records.</p>
            <Button variant="secondary" size="sm" onClick={() => refetch()} className="mt-3">
              Retry Request
            </Button>
          </div>
        ) : isLoading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-11 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={PackageSearch}
              title="No Equipment Found"
              description="No equipment matches your current search or filter criteria."
              action={
                isAdmin ? (
                  <Button size="sm" onClick={handleOpenCreate}>
                    <Plus className="h-4 w-4" />
                    Add Equipment
                  </Button>
                ) : undefined
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-800 text-left">
              <thead className="bg-[#080F1D]/80 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th key={header.id} className="px-5 py-3.5">
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-sm">
                {table.getRowModel().rows.map((row) => {
                  const isHighlighted = recentlyUpdatedIds.has(row.original._id);
                  return (
                    <tr
                      key={row.id}
                      className={cn(
                        'transition-colors duration-300 hover:bg-[#111E32]',
                        isHighlighted && 'bg-[#22D3EE]/10'
                      )}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <td key={cell.id} className="px-5 py-3.5">
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination && pagination.total > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-800 px-5 py-3.5 text-xs text-[#94A3B8] sm:flex-row">
            <p>
              Page <span className="font-semibold text-white">{pagination.page}</span> of{' '}
              <span className="font-semibold text-white">{pagination.totalPages}</span> (
              {pagination.total} total items)
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        )}
      </div>

      <EquipmentFormModal
        isOpen={isFormOpen}
        initialItem={editingItem}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
        onClose={() => {
          setIsFormOpen(false);
          setEditingItem(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <DeleteConfirmModal
        item={deletingItem}
        isDeleting={deleteMutation.isPending}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleDeleteConfirm}
      />
    </motion.div>
  );
}
