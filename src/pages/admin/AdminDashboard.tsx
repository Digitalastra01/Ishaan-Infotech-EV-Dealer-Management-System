import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  UserCheck,
  UserPlus,
  ShoppingBag,
  ShieldAlert,
  IndianRupee,
  Plus,
  Package,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useApp } from '@/context/AppContext';
import { KpiCard, PageHeader, StatusBadge, btnPrimary, btnSecondary } from '@/components/ui';
import { formatDate, formatINR, formatINRCompact } from '@/utils/format';

const STATUS_COLORS: Record<string, string> = {
  Pending: '#F59E0B',
  Approved: '#2563EB',
  Dispatched: '#6366F1',
  Delivered: '#20C997',
  Cancelled: '#EF4444',
};

export const AdminDashboard: React.FC = () => {
  const { state } = useApp();
  const navigate = useNavigate();

  const metrics = useMemo(() => {
    const totalDealers = state.dealers.length;
    const activeDealers = state.dealers.filter((d) => d.status === 'Active').length;
    const pendingApps = state.applications.filter(
      (a) => a.status === 'Pending' || a.status === 'Under Review' || a.status === 'Info Requested'
    ).length;
    const validOrders = state.orders.filter((o) => o.status !== 'Cancelled');
    const totalOrders = state.orders.length;
    const totalRevenue = validOrders.reduce((s, o) => s + o.totalAmount, 0);
    const pendingClaims = state.warrantyClaims.filter(
      (c) => c.status === 'Submitted' || c.status === 'Under Review' || c.status === 'Additional Information Required'
    ).length;
    return { totalDealers, activeDealers, pendingApps, totalOrders, totalRevenue, pendingClaims };
  }, [state]);

  const monthlyRevenue = useMemo(() => {
    const map = new Map<string, { month: string; revenue: number; orders: number; sortKey: string }>();
    state.orders
      .filter((o) => o.status !== 'Cancelled')
      .forEach((o) => {
        const d = new Date(o.orderDate);
        const sortKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
        const cur = map.get(sortKey) || { month: label, revenue: 0, orders: 0, sortKey };
        cur.revenue += o.totalAmount;
        cur.orders += 1;
        map.set(sortKey, cur);
      });
    return Array.from(map.values()).sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  }, [state.orders]);

  const cityDistribution = useMemo(() => {
    const map = new Map<string, number>();
    state.dealers.forEach((d) => {
      map.set(d.state, (map.get(d.state) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([stateName, count]) => ({ name: stateName.length > 13 ? stateName.slice(0, 12) + '…' : stateName, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 7);
  }, [state.dealers]);

  const orderStatusData = useMemo(() => {
    const counts: Record<string, number> = { Pending: 0, Approved: 0, Dispatched: 0, Delivered: 0, Cancelled: 0 };
    state.orders.forEach((o) => {
      counts[o.status] = (counts[o.status] || 0) + 1;
    });
    return Object.entries(counts)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value }));
  }, [state.orders]);

  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; revenue: number }>();
    state.orders
      .filter((o) => o.status !== 'Cancelled')
      .forEach((o) => {
        o.items.forEach((item) => {
          const cur = map.get(item.productId) || { name: item.productName, qty: 0, revenue: 0 };
          cur.qty += item.quantity;
          cur.revenue += item.lineTotal;
          map.set(item.productId, cur);
        });
      });
    return Array.from(map.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [state.orders]);

  const topDealers = useMemo(() => {
    const map = new Map<string, { id: string; name: string; city: string; orders: number; revenue: number }>();
    state.orders
      .filter((o) => o.status !== 'Cancelled')
      .forEach((o) => {
        const cur = map.get(o.dealerId) || { id: o.dealerId, name: o.businessName, city: o.city, orders: 0, revenue: 0 };
        cur.orders += 1;
        cur.revenue += o.totalAmount;
        map.set(o.dealerId, cur);
      });
    return Array.from(map.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [state.orders]);

  const lowStockProducts = useMemo(
    () => state.products.filter((p) => p.stock <= p.minStockLevel).sort((a, b) => a.stock - b.stock).slice(0, 5),
    [state.products]
  );

  const recentDealers = [...state.dealers]
    .sort((a, b) => b.joinedDate.localeCompare(a.joinedDate))
    .slice(0, 5);

  const recentOrders = [...state.orders].slice(0, 6);
  const openClaims = state.warrantyClaims
    .filter((c) => c.status !== 'Resolved' && c.status !== 'Rejected')
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Executive Admin Dashboard"
        subtitle="Live pan-India EV dealer network, spare parts orders, warranty claims, and revenue overview."
        actions={
          <>
            <button onClick={() => navigate('/admin/dealers?action=add')} className={btnSecondary}>
              <Plus className="w-4 h-4" /> Add Dealer
            </button>
            <button onClick={() => navigate('/admin/products?action=add')} className={btnPrimary}>
              <Package className="w-4 h-4" /> Add Product
            </button>
          </>
        }
      />

      {/* Quick Actions Strip */}
      <div className="enterprise-card p-3 flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-brand-muted px-2">Quick Actions:</span>
        {[
          { label: 'View Orders', to: '/admin/orders' },
          { label: 'Review Applications', to: '/admin/applications', count: metrics.pendingApps },
          { label: 'Review Warranty Claims', to: '/admin/warranty-claims', count: metrics.pendingClaims },
          { label: 'Manage Inventory', to: '/admin/inventory', count: lowStockProducts.length },
          { label: 'Demo Control Center', to: '/admin/demo-control' },
        ].map((qa) => (
          <button
            key={qa.label}
            onClick={() => navigate(qa.to)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-bg hover:bg-blue-50 text-navy hover:text-brand-blue border border-brand-border transition"
          >
            {qa.label}
            {qa.count !== undefined && qa.count > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-brand-blue text-white text-[10px]">{qa.count}</span>
            )}
          </button>
        ))}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard
          title="Total Dealers"
          value={metrics.totalDealers}
          subtitle="Live demo network"
          icon={<Users className="w-5 h-5" />}
          accent="navy"
          onClick={() => navigate('/admin/dealers')}
        />
        <KpiCard
          title="Active Dealers"
          value={metrics.activeDealers}
          subtitle={`${Math.round((metrics.activeDealers / Math.max(1, metrics.totalDealers)) * 100)}% active rate`}
          icon={<UserCheck className="w-5 h-5" />}
          accent="green"
          onClick={() => navigate('/admin/dealers')}
        />
        <KpiCard
          title="Pending Approvals"
          value={metrics.pendingApps}
          subtitle="Dealer applications"
          icon={<UserPlus className="w-5 h-5" />}
          accent="amber"
          onClick={() => navigate('/admin/applications')}
        />
        <KpiCard
          title="Total Orders"
          value={metrics.totalOrders}
          subtitle={`${state.orders.filter((o) => o.status === 'Pending').length} awaiting approval`}
          icon={<ShoppingBag className="w-5 h-5" />}
          accent="blue"
          onClick={() => navigate('/admin/orders')}
        />
        <KpiCard
          title="Pending Claims"
          value={metrics.pendingClaims}
          subtitle="Warranty desk queue"
          icon={<ShieldAlert className="w-5 h-5" />}
          accent="red"
          onClick={() => navigate('/admin/warranty-claims')}
        />
        <KpiCard
          title="Total Revenue"
          value={formatINRCompact(metrics.totalRevenue)}
          subtitle={formatINR(metrics.totalRevenue)}
          icon={<IndianRupee className="w-5 h-5" />}
          accent="indigo"
          onClick={() => navigate('/admin/sales')}
        />
      </div>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="enterprise-card p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-navy">Monthly Sales &amp; Revenue Trend</h3>
              <p className="text-xs text-brand-muted">Cumulative dealer order value (INR)</p>
            </div>
            <button onClick={() => navigate('/admin/sales')} className="text-xs font-semibold text-brand-blue hover:underline flex items-center gap-1">
              Full Analytics <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyRevenue}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value: number) => [formatINR(value), 'Revenue']}
                  contentStyle={{ borderRadius: '10px', borderColor: '#E2E8F0', fontSize: '12px' }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="enterprise-card p-5">
          <h3 className="text-sm font-bold text-navy">Order Status Distribution</h3>
          <p className="text-xs text-brand-muted mb-3">Breakdown across {metrics.totalOrders} total orders</p>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={orderStatusData}
                  cx="50%"
                  cy="45%"
                  innerRadius={56}
                  outerRadius={88}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {orderStatusData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#94A3B8'} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '10px', borderColor: '#E2E8F0', fontSize: '12px' }} />
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Secondary Charts & Lists Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="enterprise-card p-5">
          <h3 className="text-sm font-bold text-navy">State-wise Dealer Distribution</h3>
          <p className="text-xs text-brand-muted mb-3">Active &amp; registered partners by state</p>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cityDistribution} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={88} tick={{ fontSize: 11, fill: '#1E293B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', borderColor: '#E2E8F0', fontSize: '12px' }} />
                <Bar dataKey="count" fill="#20C997" radius={[0, 6, 6, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="enterprise-card p-5">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-bold text-navy">Top Selling Products</h3>
              <p className="text-xs text-brand-muted">By taxable sales value</p>
            </div>
          </div>
          <div className="space-y-3">
            {topProducts.map((p, idx) => (
              <div key={p.name} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-6 h-6 rounded-md bg-slate-100 text-navy text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-navy truncate">{p.name}</p>
                    <p className="text-[11px] text-brand-muted">{p.qty} units sold</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-navy whitespace-nowrap">{formatINRCompact(p.revenue)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="enterprise-card p-5">
          <h3 className="text-sm font-bold text-navy">Top Performing Dealers</h3>
          <p className="text-xs text-brand-muted mb-3">Highest cumulative purchase value</p>
          <div className="space-y-3">
            {topDealers.map((d) => (
              <button
                key={d.id}
                onClick={() => navigate(`/admin/dealers/${d.id}`)}
                className="w-full flex items-center justify-between gap-3 text-left hover:bg-slate-50 p-1.5 -mx-1.5 rounded-lg transition"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-navy truncate">{d.name}</p>
                  <p className="text-[11px] text-brand-muted">{d.city} • {d.orders} orders</p>
                </div>
                <span className="text-xs font-bold text-emerald-700 whitespace-nowrap">{formatINRCompact(d.revenue)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Operational Tables Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Recent Orders */}
        <div className="enterprise-card overflow-hidden xl:col-span-2">
          <div className="px-5 py-4 border-b border-brand-border flex items-center justify-between">
            <h3 className="text-sm font-bold text-navy">Recent Spare Parts &amp; Vehicle Orders</h3>
            <button onClick={() => navigate('/admin/orders')} className="text-xs font-semibold text-brand-blue hover:underline">
              View All Orders
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-brand-muted uppercase text-[10.5px] tracking-wider">
                <tr>
                  <th className="py-2.5 px-4 text-left">Order ID</th>
                  <th className="py-2.5 px-4 text-left">Dealer</th>
                  <th className="py-2.5 px-4 text-left">Date</th>
                  <th className="py-2.5 px-4 text-right">Amount</th>
                  <th className="py-2.5 px-4 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {recentOrders.map((o) => (
                  <tr
                    key={o.id}
                    onClick={() => navigate(`/admin/orders/${o.id}`)}
                    className="hover:bg-slate-50 cursor-pointer transition"
                  >
                    <td className="py-3 px-4 font-semibold text-brand-blue">{o.id}</td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-navy">{o.businessName}</p>
                      <p className="text-[11px] text-brand-muted">{o.city}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{formatDate(o.orderDate)}</td>
                    <td className="py-3 px-4 text-right font-semibold text-navy">{formatINR(o.totalAmount)}</td>
                    <td className="py-3 px-4"><StatusBadge status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="enterprise-card overflow-hidden">
          <div className="px-5 py-4 border-b border-brand-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-bold text-navy">Low Stock Alerts</h3>
            </div>
            <button onClick={() => navigate('/admin/inventory')} className="text-xs font-semibold text-brand-blue hover:underline">
              Restock
            </button>
          </div>
          <div className="divide-y divide-brand-border">
            {lowStockProducts.length === 0 ? (
              <p className="p-6 text-xs text-brand-muted text-center">All products are well stocked.</p>
            ) : (
              lowStockProducts.map((p) => (
                <div key={p.id} className="px-5 py-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-navy truncate">{p.name}</p>
                    <p className="text-[11px] text-brand-muted">SKU: {p.sku} • Min: {p.minStockLevel}</p>
                  </div>
                  <StatusBadge status={p.stock === 0 ? 'Out of Stock' : 'Low Stock'} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Dealer Registrations & Open Warranty Claims */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="enterprise-card overflow-hidden">
          <div className="px-5 py-4 border-b border-brand-border flex items-center justify-between">
            <h3 className="text-sm font-bold text-navy">Recent Dealer Registrations</h3>
            <button onClick={() => navigate('/admin/dealers')} className="text-xs font-semibold text-brand-blue hover:underline">
              All Dealers
            </button>
          </div>
          <div className="divide-y divide-brand-border">
            {recentDealers.map((d) => (
              <button
                key={d.id}
                onClick={() => navigate(`/admin/dealers/${d.id}`)}
                className="w-full px-5 py-3 flex items-center justify-between text-left hover:bg-slate-50 transition"
              >
                <div>
                  <p className="text-xs font-semibold text-navy">{d.businessName}</p>
                  <p className="text-[11px] text-brand-muted">{d.id} • {d.city}, {d.state} • Joined {formatDate(d.joinedDate)}</p>
                </div>
                <StatusBadge status={d.status} />
              </button>
            ))}
          </div>
        </div>

        <div className="enterprise-card overflow-hidden">
          <div className="px-5 py-4 border-b border-brand-border flex items-center justify-between">
            <h3 className="text-sm font-bold text-navy">Pending Warranty Claims</h3>
            <button onClick={() => navigate('/admin/warranty-claims')} className="text-xs font-semibold text-brand-blue hover:underline">
              Review Queue
            </button>
          </div>
          <div className="divide-y divide-brand-border">
            {openClaims.map((c) => (
              <button
                key={c.id}
                onClick={() => navigate(`/admin/warranty-claims/${c.id}`)}
                className="w-full px-5 py-3 flex items-center justify-between text-left hover:bg-slate-50 transition"
              >
                <div className="min-w-0 pr-3">
                  <p className="text-xs font-semibold text-navy truncate">{c.id} – {c.productName}</p>
                  <p className="text-[11px] text-brand-muted truncate">{c.businessName} • {c.issueCategory}</p>
                </div>
                <StatusBadge status={c.status} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
