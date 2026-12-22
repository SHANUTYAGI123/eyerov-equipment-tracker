import { Activity, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { PageHeader } from '../components/PageHeader';
import { StatusBadge } from '../components/StatusBadge';
import { useActivity } from '../context/ActivityContext';
import { useEquipmentList } from '../hooks/useEquipment';
import { formatRelativeTime, formatTimestamp } from '../utils/formatters';

export function ActivityLogPage() {
  const { activities } = useActivity();
  const { data, isLoading } = useEquipmentList({
    sortBy: 'updatedAt',
    sortOrder: 'desc',
    page: 1,
    limit: 10,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Activity Log"
        subtitle="Real-time WebSocket events from this session and recently modified equipment records"
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Live WebSocket Event Stream */}
        <section className="rounded-xl border border-slate-800/90 bg-[#0D1728]">
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#22D3EE]" />
              <h2 className="text-sm font-semibold text-[#F8FAFC]">
                Live Session Socket Stream
              </h2>
            </div>
            <span className="text-xs text-[#94A3B8]">{activities.length} events</span>
          </div>

          <div className="p-5">
            {activities.length === 0 ? (
              <EmptyState
                icon={Activity}
                title="Listening for Live Events"
                description="Create, update, or change the status of any equipment item to see real-time WebSocket events appear here."
              />
            ) : (
              <div className="space-y-3">
                {activities.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#111E32] px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white">
                        {entry.equipmentName}
                      </p>
                      <p className="text-xs text-[#94A3B8]">
                        {entry.action.replace('_', ' ')} · {formatRelativeTime(entry.timestamp)}
                      </p>
                    </div>
                    {entry.newStatus && <StatusBadge status={entry.newStatus} />}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Persisted Recently Modified Records */}
        <section className="rounded-xl border border-slate-800/90 bg-[#0D1728]">
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#22D3EE]" />
              <h2 className="text-sm font-semibold text-[#F8FAFC]">
                Recently Updated Database Records
              </h2>
            </div>
          </div>

          <div className="divide-y divide-slate-800/80">
            {isLoading ? (
              <div className="p-5 text-xs text-[#94A3B8]">Loading recent records...</div>
            ) : !data?.items.length ? (
              <div className="p-5 text-xs text-[#94A3B8]">No equipment records found.</div>
            ) : (
              data.items.map((item) => (
                <Link
                  key={item._id}
                  to={`/equipment/${item._id}`}
                  className="flex items-center justify-between px-5 py-3.5 hover:bg-[#111E32] transition-colors"
                >
                  <div className="min-w-0 pr-3">
                    <p className="truncate text-sm font-medium text-white">{item.name}</p>
                    <p className="text-xs text-[#94A3B8]">
                      {item.type} · {formatTimestamp(item.updatedAt)}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </Link>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
