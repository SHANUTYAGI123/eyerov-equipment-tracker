import { useState } from 'react';
import { Activity, ArrowRight, Calendar, Clock, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { EquipmentFormModal, EquipmentFormValues } from '../components/EquipmentFormModal';
import { EquipmentHealthChart } from '../components/EquipmentHealthChart';
import { EquipmentTypeIcon } from '../components/EquipmentTypeIcon';
import { StatusBadge } from '../components/StatusBadge';
import { SummaryCards } from '../components/SummaryCards';
import { Button } from '../components/ui/button';
import { Skeleton } from '../components/ui/skeleton';
import { useActivity } from '../context/ActivityContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useCreateEquipment, useEquipmentList } from '../hooks/useEquipment';
import { getApiErrorMessage } from '../services/api';
import { formatRelativeTime } from '../utils/formatters';

export function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { activities } = useActivity();
  const isAdmin = user?.role === 'ADMIN';
  const [isAddOpen, setIsAddOpen] = useState(false);

  const { data, isLoading, isError, refetch } = useEquipmentList({
    sortBy: 'updatedAt',
    sortOrder: 'desc',
    page: 1,
    limit: 6,
  });

  const createMutation = useCreateEquipment();

  const handleCreate = async (values: EquipmentFormValues) => {
    try {
      await createMutation.mutateAsync(values);
      showToast('Equipment registered in fleet inventory', 'success');
      setIsAddOpen(false);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to add equipment'), 'error');
    }
  };

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6"
    >
      {/* Welcome Header */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-800/90 bg-[#0D1728] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-[#22D3EE]">
            <Calendar className="h-3.5 w-3.5" />
            <span>{formattedDate}</span>
          </div>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#F8FAFC]">
            Welcome back, {user?.name}
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Monitor subsea ROV hardware readiness, operational status, and live telemetry across all active units.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button variant="secondary" asChild>
            <Link to="/equipment">
              Inventory
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          {isAdmin && (
            <Button onClick={() => setIsAddOpen(true)}>
              <Plus className="h-4 w-4" />
              Add Equipment
            </Button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <SummaryCards stats={data?.stats} isLoading={isLoading} />

      {/* Recharts Visualizations */}
      <EquipmentHealthChart stats={data?.stats} isLoading={isLoading} />

      {/* Lower Two-Column Grid: Recently Updated + Live Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-slate-800/90 bg-[#0D1728] lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#22D3EE]" />
              <h2 className="text-sm font-semibold text-[#F8FAFC]">
                Recently Updated Equipment
              </h2>
            </div>
            <Link
              to="/equipment"
              className="text-xs font-medium text-[#22D3EE] hover:underline"
            >
              View all →
            </Link>
          </div>

          {isError ? (
            <div className="p-8 text-center">
              <p className="text-sm text-rose-400">Failed to load equipment summary.</p>
              <Button variant="secondary" size="sm" onClick={() => refetch()} className="mt-3">
                Retry
              </Button>
            </div>
          ) : isLoading ? (
            <div className="divide-y divide-slate-800/80 p-5 space-y-3">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="flex items-center justify-between pt-3 first:pt-0">
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                  <Skeleton className="h-6 w-24 rounded-md" />
                </div>
              ))}
            </div>
          ) : !data?.items.length ? (
            <div className="p-6">
              <EmptyState
                icon={Clock}
                title="No Equipment Registered"
                description="Add your first ROV camera, thruster, or sensor to start monitoring."
                action={
                  isAdmin ? (
                    <Button size="sm" onClick={() => setIsAddOpen(true)}>
                      <Plus className="h-4 w-4" />
                      Add Equipment
                    </Button>
                  ) : undefined
                }
              />
            </div>
          ) : (
            <div className="divide-y divide-slate-800/80">
              {data.items.map((item) => (
                <Link
                  key={item._id}
                  to={`/equipment/${item._id}`}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-[#111E32]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-[#111E32]">
                      <EquipmentTypeIcon type={item.type} />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#F8FAFC]">
                        {item.name}
                      </p>
                      <p className="text-xs text-[#94A3B8]">
                        {item.type} · Updated {formatRelativeTime(item.updatedAt)}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={item.status} className="shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Live Session Activity */}
        <section className="rounded-xl border border-slate-800/90 bg-[#0D1728]">
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#22D3EE]" />
              <h2 className="text-sm font-semibold text-[#F8FAFC]">Recent Live Activity</h2>
            </div>
            <Link to="/activity" className="text-xs font-medium text-[#22D3EE] hover:underline">
              Log →
            </Link>
          </div>

          <div className="p-5">
            {activities.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-800 bg-[#080F1D]/60 p-6 text-center">
                <Activity className="mx-auto h-6 w-6 text-slate-600" />
                <p className="mt-2 text-xs font-medium text-slate-300">
                  Listening for live events
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Real-time status changes and updates appear here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {activities.slice(0, 5).map((act) => (
                  <div
                    key={act.id}
                    className="rounded-lg border border-slate-800 bg-[#111E32] p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-semibold text-white">
                        {act.equipmentName}
                      </p>
                      <span className="shrink-0 text-[10px] text-[#94A3B8]">
                        {formatRelativeTime(act.timestamp)}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-[#22D3EE]">
                        {act.action.replace('_', ' ')}
                      </span>
                      {act.newStatus && <StatusBadge status={act.newStatus} />}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      <EquipmentFormModal
        isOpen={isAddOpen}
        isSubmitting={createMutation.isPending}
        onClose={() => setIsAddOpen(false)}
        onSubmit={handleCreate}
      />
    </motion.div>
  );
}
