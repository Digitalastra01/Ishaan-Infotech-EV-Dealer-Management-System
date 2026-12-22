import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  IndianRupee,
  ShieldAlert,
  Store,
  ShoppingCart,
  ArrowRight,
  AlertTriangle,
  FileCheck2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { KpiCard, PageHeader, StatusBadge, btnPrimary, btnSecondary } from '@/components/ui';
import { formatDate, formatINR, formatINRCompact } from '@/utils/format';

export const DealerDashboard: React.FC = () => {
  const { state, currentDealer } = useApp();
  const navigate = useNavigate();

  const myOrders = useMemo(
    () => state.orders.filter((o) => o.dealerId === currentDealer.id),
    [state.orders, currentDealer.id]
  );
  const myClaims = useMemo(
    () => state.warrantyClaims.filter((c) => c.dealerId === currentDealer.id),
    [state.warrantyClaims, currentDealer.id]
  );

  const stats = useMemo(() => {
    const pending = myOrders.filter((o) => o.status === 'Pending' || o.status === 'Approved' || o.status === 'Dispatched').length;
    const completed = myOrders.filter((o) => o.status === 'Delivered').length;
    const totalPurchases = myOrders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.totalAmount, 0);
    const activeClaims = myClaims.filter((c) => c.status !== 'Resolved' && c.status !== 'Rejected').length;
    return { total: myOrders.length, pending, completed, totalPurchases, activeClaims };
  }, [myOrders, myClaims]);

  const frequentProducts = useMemo(() => {
    const map = new Map<string, number>();
    myOrders.forEach((o) => o.items.forEach((i) => map.set(i.productId, (map.get(i.productId) || 0) + i.quantity)));
    const sorted = Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 4);
    if (sorted.length === 0) return state.products.slice(0, 4);
    return sorted
      .map(([pid]) => state.products.find((p) => p.id === pid))
      .filter((p): p is NonNullable<typeof p> => !!p);
  }, [myOrders, state.products]);

  const lowStock = state.products.filter((p) => p.stock <= p.minStockLevel).slice(0, 4);
  const newProducts = state.products.slice(0, 3);
  const myNotifs = state.notifications
    .filter((n) => n.audience === 'dealer' && (!n.dealerId || n.dealerId === currentDealer.id))
    .slice(0, 4);

  const statusCounts = ['Pending', 'Approved', 'Dispatched', 'Delivered', 'Cancelled'].map((st) => ({
    label: st,
    count: myOrders.filter((o) => o.status === st).length,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${currentDealer.businessName}`}
        subtitle={`${currentDealer.id} • ${currentDealer.dealerType} • ${currentDealer.city}, ${currentDealer.state} (Territory: ${currentDealer.territory})`}
        actions={
          <>
            <button onClick={() => navigate('/dealer/warranty-claims')} className={btnSecondary}>
              <ShieldAlert className="w-4 h-4" /> Submit Claim
            </button>
            <button onClick={() => navigate('/dealer/products')} className={btnPrimary}>
              <Store className="w-4 h-4" /> Browse Catalogue
            </button>
          </>
        }
      />

      {/* Dealer KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard title="Total Orders" value={stats.total} icon={<ShoppingBag className="w-5 h-5" />} accent="blue" onClick={() => navigate('/dealer/orders')} />
        <KpiCard title="Open / In-Transit" value={stats.pending} icon={<Clock className="w-5 h-5" />} accent="amber" onClick={() => navigate('/dealer/orders')} />
        <KpiCard title="Completed Orders" value={stats.completed} icon={<CheckCircle2 className="w-5 h-5" />} accent="green" onClick={() => navigate('/dealer/orders')} />
        <KpiCard title="Total Purchases" value={formatINRCompact(stats.totalPurchases)} subtitle={formatINR(stats.totalPurchases)} icon={<IndianRupee className="w-5 h-5" />} accent="indigo" />
        <KpiCard title="Active Claims" value={stats.activeClaims} icon={<ShieldAlert className="w-5 h-5" />} accent="red" onClick={() => navigate('/dealer/warranty-claims')} />
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Order Spare Parts', icon: ShoppingCart, to: '/dealer/products', cls: 'text-brand-blue bg-blue-50' },
          { label: 'Track My Orders', icon: ShoppingBag, to: '/dealer/orders', cls: 'text-indigo-600 bg-indigo-50' },
          { label: 'Register Warranty', icon: FileCheck2, to: '/dealer/warranty-registration', cls: 'text-emerald-600 bg-emerald-50' },
          { label: 'Raise Warranty Claim', icon: ShieldAlert, to: '/dealer/warranty-claims', cls: 'text-amber-600 bg-amber-50' },
        ].map((q) => (
          <button
            key={q.label}
            onClick={() => navigate(q.to)}
            className="enterprise-card-hover p-4 flex items-center gap-3 text-left"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${q.cls}`}>
              <q.icon className="w-5 h-5" />
            </div>
            <span className="text-xs font-bold text-navy">{q.label}</span>
          </button>
        ))}
      </div>

      {/* Order Status Overview + Recent Orders */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="enterprise-card overflow-hidden xl:col-span-2">
          <div className="px-5 py-4 border-b border-brand-border flex items-center justify-between">
            <h3 className="text-sm font-bold text-navy">Recent Orders</h3>
            <button onClick={() => navigate('/dealer/orders')} className="text-xs font-semibold text-brand-blue hover:underline inline-flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-brand-muted uppercase text-[10.5px]">
                <tr>
                  <th className="py-2.5 px-4 text-left">Order ID</th>
                  <th className="py-2.5 px-4 text-left">Date</th>
                  <th className="py-2.5 px-4 text-center">Qty</th>
                  <th className="py-2.5 px-4 text-right">Amount</th>
                  <th className="py-2.5 px-4 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {myOrders.slice(0, 5).map((o) => (
                  <tr key={o.id} onClick={() => navigate(`/dealer/orders/${o.id}`)} className="hover:bg-slate-50 cursor-pointer">
                    <td className="py-3 px-4 font-bold text-brand-blue">{o.id}</td>
                    <td className="py-3 px-4 text-slate-600">{formatDate(o.orderDate)}</td>
                    <td className="py-3 px-4 text-center">{o.totalQuantity}</td>
                    <td className="py-3 px-4 text-right font-semibold text-navy">{formatINR(o.totalAmount)}</td>
                    <td className="py-3 px-4"><StatusBadge status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="enterprise-card p-5 space-y-4">
          <h3 className="text-sm font-bold text-navy">Order Status Overview</h3>
          <div className="space-y-2.5">
            {statusCounts.map((s) => (
              <div key={s.label} className="flex items-center justify-between text-xs py-1">
                <StatusBadge status={s.label} />
                <span className="font-bold text-navy">{s.count} orders</span>
              </div>
            ))}
          </div>
          <div className="pt-3 border-t border-brand-border">
            <h4 className="text-xs font-bold text-navy mb-2">Recent Notifications</h4>
            <div className="space-y-2">
              {myNotifs.length === 0 ? (
                <p className="text-[11px] text-brand-muted">No new notifications.</p>
              ) : (
                myNotifs.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => n.link && navigate(n.link)}
                    className="w-full text-left p-2 rounded-lg bg-slate-50 hover:bg-blue-50/50 transition text-[11px]"
                  >
                    <p className="font-semibold text-navy">{n.title}</p>
                    <p className="text-brand-muted truncate">{n.message}</p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Frequently Purchased, New Products & Low Stock Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="enterprise-card p-5 space-y-3">
          <h3 className="text-sm font-bold text-navy">Frequently Purchased Products</h3>
          {frequentProducts.map((p) => (
            <button
              key={p.id}
              onClick={() => navigate(`/dealer/products/${p.id}`)}
              className="w-full flex items-center gap-3 p-2 -mx-2 rounded-lg hover:bg-slate-50 text-left"
            >
              <img src={p.image} alt={p.name} className="w-11 h-11 rounded-lg object-cover border border-brand-border shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-navy truncate">{p.name}</p>
                <p className="text-[11px] text-brand-muted">{formatINR(p.dealerPrice)} / {p.unit}</p>
              </div>
              <span className="text-[10.5px] font-bold text-brand-blue">Order</span>
            </button>
          ))}
        </div>

        <div className="enterprise-card p-5 space-y-3">
          <h3 className="text-sm font-bold text-navy">New &amp; Featured Catalogue</h3>
          {newProducts.map((p) => (
            <button
              key={p.id}
              onClick={() => navigate(`/dealer/products/${p.id}`)}
              className="w-full flex items-center gap-3 p-2 -mx-2 rounded-lg hover:bg-slate-50 text-left"
            >
              <img src={p.image} alt={p.name} className="w-11 h-11 rounded-lg object-cover border border-brand-border shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-navy truncate">{p.name}</p>
                <p className="text-[11px] text-brand-muted">{p.category} • {formatINR(p.dealerPrice)}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="enterprise-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h3 className="text-sm font-bold text-navy">HQ Low Stock Information</h3>
          </div>
          {lowStock.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-2 text-xs py-1.5 border-b border-brand-border last:border-0">
              <div className="min-w-0">
                <p className="font-semibold text-navy truncate">{p.name}</p>
                <p className="text-[11px] text-brand-muted">{p.stock} {p.unit} remaining</p>
              </div>
              <StatusBadge status={p.stock === 0 ? 'Out of Stock' : 'Low Stock'} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
