import { AlertTriangle, CheckCircle2, Layers, Wrench } from 'lucide-react';
import { motion } from 'motion/react';
import { EquipmentStats } from '../types';
import { Skeleton } from './ui/skeleton';

interface SummaryCardsProps {
  stats?: EquipmentStats;
  isLoading: boolean;
}

export function SummaryCards({ stats, isLoading }: SummaryCardsProps) {
  const cards = [
    {
      label: 'Total Equipment',
      sublabel: 'Registered fleet assets',
      value: stats?.total ?? 0,
      icon: Layers,
      iconColor: 'text-[#22D3EE]',
      iconBg: 'bg-[#22D3EE]/10 border-[#22D3EE]/25',
    },
    {
      label: 'Operational',
      sublabel: 'Mission-ready units',
      value: stats?.operational ?? 0,
      icon: CheckCircle2,
      iconColor: 'text-emerald-400',
      iconBg: 'bg-emerald-500/10 border-emerald-500/25',
    },
    {
      label: 'Under Maintenance',
      sublabel: 'Scheduled servicing',
      value: stats?.underMaintenance ?? 0,
      icon: Wrench,
      iconColor: 'text-amber-400',
      iconBg: 'bg-amber-500/10 border-amber-500/25',
    },
    {
      label: 'Faulty Units',
      sublabel: 'Requires inspection',
      value: stats?.faulty ?? 0,
      icon: AlertTriangle,
      iconColor: 'text-rose-400',
      iconBg: 'bg-rose-500/10 border-rose-500/25',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card, index) => {
        const Icon = card.icon;
        return (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: index * 0.04 }}
            className="group rounded-xl border border-slate-800/90 bg-[#0D1728] p-5 shadow-sm transition-colors hover:border-slate-700 hover:bg-[#111E32]"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#94A3B8]">
                  {card.label}
                </p>
                <div className="mt-2.5">
                  {isLoading ? (
                    <Skeleton className="h-9 w-16" />
                  ) : (
                    <span className="text-3xl font-bold tabular-nums tracking-tight text-[#F8FAFC]">
                      {card.value}
                    </span>
                  )}
                </div>
              </div>
              <div className={`rounded-lg border p-2.5 ${card.iconBg}`}>
                <Icon className={`h-4 w-4 ${card.iconColor}`} />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">{card.sublabel}</p>
          </motion.div>
        );
      })}
    </div>
  );
}
