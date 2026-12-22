import React, { useState, useMemo, useRef, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  Package,
  Boxes,
  ShoppingBag,
  ShieldAlert,
  TrendingUp,
  Target,
  FileBarChart2,
  Settings,
  Sliders,
  Search,
  Bell,
  Calendar,
  LogOut,
  ChevronDown,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  ArrowLeftRight,
  ShoppingCart,
  Store,
  FileCheck2,
  FileText,
  UserCircle,
  ShieldCheck,
  CheckCheck,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { BrandLogo } from '@/components/Logo';
import { Role } from '@/types';
import { formatDateTime, formatTodayHeader } from '@/utils/format';

interface NavItem {
  to: string;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: number;
}

export const PortalLayout: React.FC<{ role: Role }> = ({ role }) => {
  const {
    state,
    currentDealer,
    logout,
    switchRole,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const pendingApps = state.applications.filter(
    (a) => a.status === 'Pending' || a.status === 'Under Review' || a.status === 'Info Requested'
  ).length;
  const pendingOrders = state.orders.filter((o) => o.status === 'Pending').length;
  const openClaims = state.warrantyClaims.filter(
    (c) => c.status !== 'Resolved' && c.status !== 'Rejected' && c.status !== 'Approved'
  ).length;
  const cartCount = state.cart.reduce((s, c) => s + c.quantity, 0);

  const adminNav: NavItem[] = [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/dealers', label: 'Dealer Management', icon: Users },
    { to: '/admin/applications', label: 'Dealer Applications', icon: UserPlus, badge: pendingApps },
    { to: '/admin/products', label: 'Product Catalogue', icon: Package },
    { to: '/admin/inventory', label: 'Inventory Management', icon: Boxes },
    { to: '/admin/orders', label: 'Spare Parts Orders', icon: ShoppingBag, badge: pendingOrders },
    { to: '/admin/warranty-claims', label: 'Warranty Claims', icon: ShieldAlert, badge: openClaims },
    { to: '/admin/sales', label: 'Sales & Revenue', icon: TrendingUp },
    { to: '/admin/leads', label: 'Lead Management', icon: Target },
    { to: '/admin/reports', label: 'Reports & Analytics', icon: FileBarChart2 },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
    { to: '/admin/demo-control', label: 'Demo Control Center', icon: Sliders },
  ];

  const dealerNav: NavItem[] = [
    { to: '/dealer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/dealer/products', label: 'Browse Products', icon: Store },
    { to: '/dealer/cart', label: 'Spare Parts Ordering', icon: ShoppingCart, badge: cartCount },
    { to: '/dealer/orders', label: 'My Orders', icon: ShoppingBag },
    { to: '/dealer/warranty-registration', label: 'Warranty Registration', icon: FileCheck2 },
    { to: '/dealer/warranty-claims', label: 'Warranty Claims', icon: ShieldAlert },
    { to: '/dealer/invoices', label: 'Invoices', icon: FileText },
    { to: '/dealer/profile', label: 'My Profile', icon: UserCircle },
  ];

  const navItems = role === 'admin' ? adminNav : dealerNav;

  const myNotifications = useMemo(
    () =>
      state.notifications.filter((n) => {
        if (role === 'admin') return n.audience === 'admin' || n.audience === 'both';
        return (n.audience === 'dealer' && (!n.dealerId || n.dealerId === currentDealer.id)) || n.audience === 'both';
      }),
    [state.notifications, role, currentDealer.id]
  );
  const unreadCount = myNotifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { type: string; label: string; sub: string; path: string }[] = [];

    if (role === 'admin') {
      state.dealers
        .filter((d) => d.businessName.toLowerCase().includes(q) || d.id.toLowerCase().includes(q) || d.city.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((d) => results.push({ type: 'Dealer', label: d.businessName, sub: `${d.id} • ${d.city}`, path: `/admin/dealers/${d.id}` }));
      state.products
        .filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((p) => results.push({ type: 'Product', label: p.name, sub: p.sku, path: '/admin/products' }));
      state.orders
        .filter((o) => o.id.toLowerCase().includes(q) || o.businessName.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((o) => results.push({ type: 'Order', label: o.id, sub: `${o.businessName} • ${o.status}`, path: `/admin/orders/${o.id}` }));
      state.warrantyClaims
        .filter((c) => c.id.toLowerCase().includes(q) || c.productName.toLowerCase().includes(q) || c.serialNumber.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((c) => results.push({ type: 'Claim', label: c.id, sub: `${c.productName} • ${c.status}`, path: `/admin/warranty-claims/${c.id}` }));
    } else {
      state.products
        .filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
        .slice(0, 4)
        .forEach((p) => results.push({ type: 'Product', label: p.name, sub: p.sku, path: `/dealer/products/${p.id}` }));
      state.orders
        .filter((o) => o.dealerId === currentDealer.id && o.id.toLowerCase().includes(q))
        .slice(0, 3)
        .forEach((o) => results.push({ type: 'Order', label: o.id, sub: o.status, path: `/dealer/orders/${o.id}` }));
      state.warrantyClaims
        .filter((c) => c.dealerId === currentDealer.id && (c.id.toLowerCase().includes(q) || c.productName.toLowerCase().includes(q)))
        .slice(0, 3)
        .forEach((c) => results.push({ type: 'Claim', label: c.id, sub: `${c.productName} • ${c.status}`, path: `/dealer/warranty-claims/${c.id}` }));
    }
    return results;
  }, [searchQuery, state, role, currentDealer.id]);

  const handleRoleSwitch = () => {
    const target: Role = role === 'admin' ? 'dealer' : 'admin';
    switchRole(target);
    showToast(
      target === 'admin' ? 'Switched to Admin Portal' : 'Switched to Dealer Portal',
      target === 'dealer' ? `Viewing ${currentDealer.businessName} (${currentDealer.id})` : 'Full network control enabled',
      'info'
    );
    navigate(target === 'admin' ? '/admin/dashboard' : '/dealer/dashboard');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const sidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-navy text-white select-none">
      <div className={`h-16 px-4 flex items-center justify-between border-b border-white/10 shrink-0`}>
        <BrandLogo
          variant="light"
          collapsed={!isMobile && collapsed}
          subtitle={role === 'admin' ? 'Admin Portal' : 'Dealer Portal'}
        />
        {isMobile && (
          <button onClick={() => setMobileOpen(false)} className="text-slate-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Role indicator chip */}
      {(!collapsed || isMobile) && (
        <div className="px-4 pt-4 pb-2">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-xs">
            {role === 'admin' ? (
              <>
                <ShieldCheck className="w-4 h-4 text-brand-green shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-white truncate">Company HQ</p>
                  <p className="text-[10px] text-slate-400 truncate">Super Admin Control</p>
                </div>
              </>
            ) : (
              <>
                <Store className="w-4 h-4 text-brand-green shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold text-white truncate">{currentDealer.businessName}</p>
                  <p className="text-[10px] text-slate-400 truncate">{currentDealer.id} • {currentDealer.city}</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-2 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              title={!isMobile && collapsed ? item.label : undefined}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors group ${
                  isActive
                    ? 'bg-brand-blue text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
                } ${!isMobile && collapsed ? 'justify-center' : ''}`
              }
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              {(!collapsed || isMobile) && (
                <>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-brand-green text-navy min-w-[20px] text-center">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom branding & collapse toggle */}
      <div className="p-3 border-t border-white/10 space-y-2 shrink-0">
        {(!collapsed || isMobile) && (
          <button
            onClick={handleRoleSwitch}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg bg-brand-green/15 hover:bg-brand-green/25 text-brand-green border border-brand-green/30 text-xs font-semibold transition"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            Switch to {role === 'admin' ? 'Dealer' : 'Admin'} Portal
          </button>
        )}
        {!isMobile && (
          <button
            onClick={() => setCollapsed((c) => !c)}
            className="w-full flex items-center justify-center gap-2 py-1.5 px-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 text-xs transition"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : (
              <>
                <PanelLeftClose className="w-4 h-4" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-brand-bg text-brand-text">
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-30 transition-all duration-200 no-print ${
          collapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex no-print">
          <div className="fixed inset-0 bg-navy/60 backdrop-blur-[1px]" onClick={() => setMobileOpen(false)} />
          <div className="relative w-[270px] max-w-[85vw] h-full z-10">{sidebarContent(true)}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
          collapsed ? 'lg:pl-[72px]' : 'lg:pl-[260px]'
        }`}
      >
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 h-16 bg-white border-b border-brand-border px-4 sm:px-6 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Global Search */}
            <div ref={searchRef} className="relative w-full max-w-md hidden sm:block">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchOpen(true);
                }}
                placeholder={
                  role === 'admin'
                    ? 'Search dealers, orders, SKUs, claims...'
                    : 'Search products, orders, claims...'
                }
                className="w-full pl-9 pr-3 py-1.5 text-sm bg-brand-bg border border-brand-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-blue/25 focus:border-brand-blue focus:bg-white transition"
              />
              {searchOpen && searchQuery.trim() && (
                <div className="absolute left-0 right-0 mt-1.5 bg-white border border-brand-border rounded-xl shadow-xl overflow-hidden z-50">
                  {searchResults.length === 0 ? (
                    <div className="p-4 text-xs text-brand-muted text-center">No matching records found.</div>
                  ) : (
                    <div className="divide-y divide-brand-border max-h-80 overflow-y-auto">
                      {searchResults.map((r, i) => (
                        <button
                          key={`${r.type}-${r.label}-${i}`}
                          onClick={() => {
                            navigate(r.path);
                            setSearchOpen(false);
                            setSearchQuery('');
                          }}
                          className="w-full flex items-center justify-between px-4 py-2.5 text-left hover:bg-slate-50 transition"
                        >
                          <div>
                            <p className="text-xs font-semibold text-navy">{r.label}</p>
                            <p className="text-[11px] text-brand-muted">{r.sub}</p>
                          </div>
                          <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            {r.type}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Demo Mode Badge */}
            {state.settings.demoModeBanner && (
              <span className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[10.5px] font-bold tracking-wide">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                DEMO ENVIRONMENT – SAMPLE BUSINESS DATA
              </span>
            )}

            {/* Current Date */}
            <div className="hidden md:flex items-center gap-1.5 text-xs text-brand-muted font-medium px-2.5 py-1.5 rounded-lg bg-brand-bg border border-brand-border">
              <Calendar className="w-3.5 h-3.5" />
              {formatTodayHeader()}
            </div>

            {/* Dealer Quick Cart Button */}
            {role === 'dealer' && (
              <button
                onClick={() => navigate('/dealer/cart')}
                className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition"
                title="View Cart"
              >
                <ShoppingCart className="w-[18px] h-[18px]" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-brand-blue text-white text-[10px] font-bold flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {/* Instant Role Switcher */}
            <button
              onClick={handleRoleSwitch}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-brand-blue/30 bg-blue-50/70 hover:bg-blue-100 text-brand-blue text-xs font-semibold transition"
              title="Switch portal instantly without logging out"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              {role === 'admin' ? 'Dealer View' : 'Admin View'}
            </button>

            {/* Notifications Dropdown */}
            <div ref={notifRef} className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition"
                aria-label="Notifications"
              >
                <Bell className="w-[18px] h-[18px]" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-brand-border rounded-xl shadow-xl z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-brand-border bg-slate-50/70">
                    <span className="text-sm font-bold text-navy">
                      Notifications {unreadCount > 0 && `(${unreadCount})`}
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={() => markAllNotificationsRead(role)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand-blue hover:underline"
                      >
                        <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-brand-border">
                    {myNotifications.length === 0 ? (
                      <p className="p-6 text-center text-xs text-brand-muted">No notifications yet.</p>
                    ) : (
                      myNotifications.slice(0, 12).map((n) => (
                        <button
                          key={n.id}
                          onClick={() => {
                            markNotificationRead(n.id);
                            setNotifOpen(false);
                            if (n.link) navigate(n.link);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition ${
                            !n.read ? 'bg-blue-50/40' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-semibold text-navy">{n.title}</p>
                            {!n.read && <span className="w-2 h-2 rounded-full bg-brand-blue shrink-0 mt-1" />}
                          </div>
                          <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{n.message}</p>
                          <p className="text-[10px] text-slate-400 mt-1">{formatDateTime(n.timestamp)}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div ref={profileRef} className="relative">
              <button
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-lg hover:bg-slate-100 transition border border-transparent hover:border-brand-border"
              >
                <div className="w-7 h-7 rounded-full bg-navy text-white text-xs font-bold flex items-center justify-center">
                  {role === 'admin'
                    ? state.settings.adminName.charAt(0)
                    : currentDealer.dealerName.charAt(0)}
                </div>
                <div className="hidden md:block text-left leading-tight">
                  <p className="text-xs font-semibold text-navy max-w-[120px] truncate">
                    {role === 'admin' ? state.settings.adminName : currentDealer.dealerName}
                  </p>
                  <p className="text-[10px] text-brand-muted">
                    {role === 'admin' ? 'Super Admin' : currentDealer.id}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden md:block" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-brand-border rounded-xl shadow-xl z-50 overflow-hidden py-1">
                  <div className="px-4 py-2.5 border-b border-brand-border">
                    <p className="text-xs font-bold text-navy truncate">
                      {role === 'admin' ? state.settings.adminName : currentDealer.businessName}
                    </p>
                    <p className="text-[11px] text-brand-muted truncate">
                      {role === 'admin' ? state.settings.adminEmail : currentDealer.email}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      navigate(role === 'admin' ? '/admin/settings' : '/dealer/profile');
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    {role === 'admin' ? 'Portal Settings' : 'My Profile'}
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      handleRoleSwitch();
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-medium text-brand-blue hover:bg-blue-50 flex items-center gap-2"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    Switch to {role === 'admin' ? 'Dealer Portal' : 'Admin Portal'}
                  </button>
                  <div className="border-t border-brand-border my-1" />
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      handleLogout();
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="px-6 py-3.5 border-t border-brand-border bg-white text-[11px] text-brand-muted flex flex-col sm:flex-row items-center justify-between gap-2 no-print">
          <span>
            <strong className="text-navy">{state.settings.companyName}</strong> – EV Dealer &amp; Distributor Management System •{' '}
            {state.settings.tagline}
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
            DEMO MODE – Sample Data (Frontend Only)
          </span>
        </footer>
      </div>
    </div>
  );
};
