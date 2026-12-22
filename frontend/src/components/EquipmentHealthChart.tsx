import { Activity } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EquipmentStats } from '../types';
import { EmptyState } from './EmptyState';
import { Skeleton } from './ui/skeleton';

interface EquipmentHealthChartProps {
  stats?: EquipmentStats;
  isLoading: boolean;
}

export function EquipmentHealthChart({ stats, isLoading }: EquipmentHealthChartProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1728] p-5">
          <Skeleton className="h-5 w-44 mb-4" />
          <Skeleton className="h-56 w-full" />
        </div>
        <div className="rounded-xl border border-slate-800/90 bg-[#0D1728] p-5">
          <Skeleton className="h-5 w-44 mb-4" />
          <Skeleton className="h-56 w-full" />
        </div>
      </div>
    );
  }

  if (!stats || stats.total === 0) {
    return (
      <EmptyState
        icon={Activity}
        title="No Fleet Telemetry Yet"
        description="Add equipment items to view status distribution and operational readiness charts."
      />
    );
  }

  const statusData = [
    { name: 'Operational', value: stats.operational, color: '#10B981' },
    { name: 'Maintenance', value: stats.underMaintenance, color: '#F59E0B' },
    { name: 'Faulty', value: stats.faulty, color: '#F43F5E' },
    { name: 'Decommissioned', value: stats.decommissioned, color: '#64748B' },
  ];

  const nonOperational = stats.underMaintenance + stats.faulty + stats.decommissioned;
  const readinessData = [
    { name: 'Operational', value: stats.operational, color: '#22D3EE' },
    { name: 'Non-Operational', value: nonOperational, color: '#334155' },
  ];

  const readinessPct = Math.round((stats.operational / stats.total) * 100);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {/* Status Distribution Bar Chart */}
      <div className="rounded-xl border border-slate-800/90 bg-[#0D1728] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC]">
              Equipment Distribution by Status
            </h3>
            <p className="text-xs text-[#94A3B8]">Live counts across all subsystems</p>
          </div>
        </div>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={statusData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
              <XAxis
                dataKey="name"
                tick={{ fill: '#94A3B8', fontSize: 11 }}
                axisLine={{ stroke: '#1E293B' }}
                tickLine={false}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: '#94A3B8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                cursor={{ fill: 'rgba(34, 211, 238, 0.06)' }}
                contentStyle={{
                  backgroundColor: '#080F1D',
                  borderColor: '#334155',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#F8FAFC',
                }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={44}>
                {statusData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Operational vs Non-Operational Donut */}
      <div className="rounded-xl border border-slate-800/90 bg-[#0D1728] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC]">
              Operational vs Non-Operational
            </h3>
            <p className="text-xs text-[#94A3B8]">Current fleet readiness ratio</p>
          </div>
          <span className="rounded-md border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-2.5 py-1 text-xs font-semibold text-[#22D3EE]">
            {readinessPct}% Ready
          </span>
        </div>

        <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={readinessData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={76}
                  paddingAngle={3}
                  stroke="none"
                >
                  {readinessData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#080F1D',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#F8FAFC',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-3">
            {readinessData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-lg border border-slate-800 bg-[#111E32] px-3.5 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-xs font-medium text-slate-200">{item.name}</span>
                </div>
                <span className="text-sm font-bold tabular-nums text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
