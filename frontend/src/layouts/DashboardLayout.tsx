import React, { useState } from 'react';
import {
  Activity,
  Anchor,
  Bell,
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  PackageSearch,
  Search,
  Shield,
  X,
} from 'lucide-react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ConnectionIndicator } from '../components/ConnectionIndicator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../components/ui/tooltip';
import { useActivity } from '../context/ActivityContext';
import { useAuth } from '../context/AuthContext';
import { useEquipmentSocket } from '../hooks/useEquipmentSocket';
import { cn } from '../lib/utils';
import { formatRelativeTime } from '../utils/formatters';

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/equipment', label: 'Equipment', icon: PackageSearch, end: false },
  { to: '/activity', label: 'Activity Log', icon: Activity, end: true },
];

function getPageTitle(pathname: string): string {
  if (pathname === '/') return 'Fleet Overview';
  if (pathname === '/equipment') return 'Equipment Management';
  if (pathname.startsWith('/equipment/')) return 'Equipment Details';
  if (pathname === '/activity') return 'Live Activity Log';
  return 'EyeROV Console';
}

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const { activities } = useActivity();
  const navigate = useNavigate();
  const location = useLocation();
  const connectionState = useEquipmentSocket();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearch.trim();
    navigate(q ? `/equipment?search=${encodeURIComponent(q)}` : '/equipment');
  };

  const pageTitle = getPageTitle(location.pathname);

  const renderNavLinks = (isMobile = false) =>
    NAV_ITEMS.map((item) => {
      const Icon = item.icon;
      const link = (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={() => isMobile && setMobileOpen(false)}
          className={({ isActive }) =>
            cn(
              'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150',
              isActive
                ? 'bg-[#22D3EE]/12 text-[#22D3EE] border border-[#22D3EE]/25 shadow-sm'
                : 'text-[#94A3B8] hover:bg-[#111E32] hover:text-[#F8FAFC] border border-transparent',
              collapsed && !isMobile && 'justify-center px-2'
            )
          }
        >
          <Icon className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
        </NavLink>
      );

      if (collapsed && !isMobile) {
        return (
          <Tooltip key={item.to}>
            <TooltipTrigger asChild>{link}</TooltipTrigger>
            <TooltipContent side="right">{item.label}</TooltipContent>
          </Tooltip>
        );
      }

      return link;
    });

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-screen bg-[#080F1D] text-[#F8FAFC]">
        {/* Desktop Sidebar */}
        <aside
          className={cn(
            'hidden lg:flex sticky top-0 h-screen flex-col border-r border-slate-800/90 bg-[#0D1728] transition-all duration-200 shrink-0',
            collapsed ? 'w-[72px]' : 'w-64'
          )}
        >
          <div className="flex h-16 items-center justify-between border-b border-slate-800/90 px-4">
            <NavLink to="/" className="flex items-center gap-2.5 overflow-hidden">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#22D3EE]/30 bg-[#22D3EE]/10 text-[#22D3EE]">
                <Anchor className="h-5 w-5" />
              </div>
              {!collapsed && (
                <div className="leading-tight">
                  <span className="block text-sm font-bold tracking-wider text-white uppercase">
                    EyeROV
                  </span>
                  <span className="block text-[11px] font-medium text-[#22D3EE]">
                    Subsea Ops
                  </span>
                </div>
              )}
            </NavLink>

            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              className="rounded-md p-1.5 text-slate-400 hover:bg-[#17263B] hover:text-white transition-colors"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          </div>

          <nav className="flex-1 space-y-1.5 p-3" aria-label="Sidebar navigation">
            {renderNavLinks(false)}
          </nav>

          <div className="border-t border-slate-800/90 p-3">
            <div
              className={cn(
                'flex items-center gap-3 rounded-lg border border-slate-800 bg-[#111E32] p-2.5',
                collapsed && 'justify-center'
              )}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#22D3EE]/15 text-xs font-bold text-[#22D3EE]">
                {user?.name?.charAt(0).toUpperCase() || 'O'}
              </div>
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-white">{user?.name}</p>
                  <p className="truncate text-[10px] font-medium uppercase tracking-wider text-[#94A3B8]">
                    {user?.role}
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className={cn(
                'mt-2 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 hover:bg-rose-500/10 hover:text-rose-300 transition-colors',
                collapsed && 'justify-center px-2'
              )}
            >
              <LogOut className="h-4 w-4 shrink-0" />
              {!collapsed && <span>Sign Out</span>}
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="fixed inset-y-0 left-0 flex w-72 flex-col border-r border-slate-800 bg-[#0D1728] shadow-2xl">
              <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#22D3EE]/30 bg-[#22D3EE]/10 text-[#22D3EE]">
                    <Anchor className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-bold tracking-wider text-white uppercase">
                    EyeROV Ops
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-[#17263B] hover:text-white"
                  aria-label="Close navigation menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="flex-1 space-y-1.5 p-3">{renderNavLinks(true)}</nav>

              <div className="border-t border-slate-800 p-4">
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#22D3EE]/15 text-sm font-bold text-[#22D3EE]">
                    {user?.name?.charAt(0).toUpperCase() || 'O'}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{user?.name}</p>
                    <p className="text-xs text-[#94A3B8]">{user?.role}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#111E32] py-2 text-xs font-medium text-slate-200 hover:bg-[#17263B]"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </button>
              </div>
            </aside>
          </div>
        )}

        {/* Main Content Column */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-800/90 bg-[#080F1D]/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-slate-800 bg-[#0D1728] p-2 text-slate-300 hover:bg-[#111E32] lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#94A3B8]">
                  EyeROV / {pageTitle}
                </p>
              </div>
            </div>

            <form onSubmit={handleGlobalSearch} className="hidden md:block flex-1 max-w-sm">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                <input
                  type="search"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Jump to equipment search..."
                  aria-label="Global equipment search"
                  className="h-9 w-full rounded-lg border border-slate-800 bg-[#0D1728] pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-[#22D3EE] focus:outline-none"
                />
              </div>
            </form>

            <div className="flex items-center gap-2.5">
              <ConnectionIndicator state={connectionState} />

              {/* Live Activity Bell */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="relative rounded-lg border border-slate-800 bg-[#0D1728] p-2 text-slate-300 hover:bg-[#111E32] hover:text-white transition-colors"
                    aria-label="Recent live updates"
                  >
                    <Bell className="h-4 w-4" />
                    {activities.length > 0 && (
                      <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#22D3EE]" />
                    )}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-72">
                  <DropdownMenuLabel>Live Session Events</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {activities.length === 0 ? (
                    <div className="px-3 py-4 text-center text-xs text-[#94A3B8]">
                      No live updates received in this session yet.
                    </div>
                  ) : (
                    activities.slice(0, 5).map((act) => (
                      <DropdownMenuItem
                        key={act.id}
                        onClick={() =>
                          act.action !== 'DELETED' && navigate(`/equipment/${act.equipmentId}`)
                        }
                        className="flex flex-col items-start gap-0.5 py-2"
                      >
                        <span className="font-medium text-white truncate w-full">
                          {act.equipmentName}
                        </span>
                        <span className="text-[11px] text-[#94A3B8]">
                          {act.action.replace('_', ' ')} · {formatRelativeTime(act.timestamp)}
                        </span>
                      </DropdownMenuItem>
                    ))
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Profile Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0D1728] px-2.5 py-1.5 text-left hover:bg-[#111E32] transition-colors"
                  >
                    <div className="flex h-6 w-6 items-center justify-center rounded bg-[#22D3EE]/15 text-xs font-bold text-[#22D3EE]">
                      {user?.name?.charAt(0).toUpperCase() || 'O'}
                    </div>
                    <span className="hidden sm:inline text-xs font-medium text-slate-200">
                      {user?.name}
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuLabel className="flex items-center gap-1.5">
                    <Shield className="h-3 w-3 text-[#22D3EE]" />
                    {user?.role} Account
                  </DropdownMenuLabel>
                  <div className="px-2.5 pb-1.5 text-xs text-[#94A3B8] truncate">
                    {user?.email}
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-rose-300 focus:text-rose-200">
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          {connectionState === 'RECONNECTING' && (
            <div className="border-b border-amber-500/20 bg-amber-500/10 px-4 py-2 text-center text-xs font-medium text-amber-200">
              WebSocket connection interrupted — reconnecting automatically. Displayed data may be briefly stale.
            </div>
          )}

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
