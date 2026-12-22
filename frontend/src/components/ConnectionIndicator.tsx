import { RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { SocketConnectionState } from '../types';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';

interface ConnectionIndicatorProps {
  state: SocketConnectionState;
}

export function ConnectionIndicator({ state }: ConnectionIndicatorProps) {
  const content =
    state === 'LIVE' ? (
      <div className="inline-flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold tracking-wider text-emerald-300">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
        </span>
        <Wifi className="h-3 w-3" />
        <span>LIVE</span>
      </div>
    ) : state === 'RECONNECTING' ? (
      <div className="inline-flex items-center gap-2 rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold tracking-wider text-amber-300">
        <RefreshCw className="h-3 w-3 animate-spin" />
        <span>RECONNECTING</span>
      </div>
    ) : (
      <div className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-[#111E32] px-2.5 py-1 text-[11px] font-semibold tracking-wider text-slate-400">
        <WifiOff className="h-3 w-3" />
        <span>OFFLINE</span>
      </div>
    );

  const tooltipText =
    state === 'LIVE'
      ? 'Real-time Socket.IO stream connected'
      : state === 'RECONNECTING'
      ? 'Reconnecting to real-time stream; data may be slightly stale'
      : 'Offline — real-time updates paused';

  return (
    <Tooltip>
      <TooltipTrigger asChild>{content}</TooltipTrigger>
      <TooltipContent>{tooltipText}</TooltipContent>
    </Tooltip>
  );
}
