import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IndianRupee, TrendingUp, ShoppingBag, Calculator, Award, Package, Download } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useApp } from '@/context/AppContext';
import { KpiCard, PageHeader, StatusBadge, btnPrimary, inputCls } from '@/components/ui';
import { formatDate, formatINR, formatINRCompact } from '@/utils/format';
import { exportToCSV } from '@/utils/export';

export const SalesRevenue: React.FC = () => {
  const { state } = useApp();
  const navigate = useNavigate();

  const [period, setPeriod] = useState<'all' | '30d' | '90d' | '180d'>('all');

  const validOrders = useMemo(() => {
    const now = new Date('2026-12-22T23:59:59').getTime();
    return state.orders.filter((o) => {
      if (o.status === 'Cancelled') return false;
      if (period === 'all') return true;
      const days = period === '30d' ? 30 : period === '90d' ? 90 : 180;
      const dt = new Date(o.orderDate).getTime();
      return now - dt <= days * 86400000;
    });
  }, [state.orders, period]);

  const kpis = useMemo(() => {
    const totalRevenue = validOrders.reduce((s, o) => s + o.totalAmount, 0);
    const totalOrders = validOrders.length;
    const avgOrder = totalOrders ? Math.round(totalRevenue / totalOrders) : 0;
    const currentMonth = validOrders
      .filter((o) => o.orderDate.startsWith('2026-12'))
      .reduce((s, o) => s + o.totalAmount, 0);

    const dealerMap = new Map<string, number>();
    const prodMap = new Map<string, number>();
    validOrders.forEach((o) => {
      dealerMap.set(o.businessName, (dealerMap.get(o.businessName) || 0) + o.totalAmount);
      o.items.forEach((i) => prodMap.set(i.productName, (prodMap.get(i.productName) || 0) + i.lineTotal));
    });
    const topDealer = Array.from(dealerMap.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
    const topProduct = Array.from(prodMap.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || '—';
    return { totalRevenue, currentMonth, totalOrders, avgOrder, topDealer, topProduct };
  }, [validOrders]);

  const monthlyData = useMemo(() => {
    const map = new Map<string, { month: string; revenue: number; orders: number; sortKey: string }>();
    validOrders.forEach((o) => {
      const d = new Date(o.orderDate);
      const sortKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      const cur = map.get(sortKey) || { month: label, revenue: 0, orders: 0, sortKey };
      cur.revenue += o.totalAmount;
      cur.orders += 1;
      map.set(sortKey, cur);
    });
    return Array.from(map.values()).sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  }, [validOrders]);

  const productSales = useMemo(() => {
    const map = new Map<string, number>();
    validOrders.forEach((o) =>
      o.items.forEach((i) => map.set(i.productName, (map.get(i.productName) || 0) + i.lineTotal))
    );
    return Array.from(map.entries())
      .map(([name, revenue]) => ({ name: name.length > 18 ? name.slice(0, 17) + '…' : name, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 7);
  }, [validOrders]);

  const cityRevenue = useMemo(() => {
    const map = new Map<string, number>();
    validOrders.forEach((o) => map.set(o.city, (map.get(o.city) || 0) + o.totalAmount));
    return Array.from(map.entries())
      .map(([city, revenue]) => ({ city, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 7);
  }, [validOrders]);

  const dealerPerf = useMemo(() => {
    const map = new Map<string, number>();
    validOrders.forEach((o) => map.set(o.businessName, (map.get(o.businessName) || 0) + o.totalAmount));
    return Array.from(map.entries())
      .map(([name, revenue]) => ({ name: name.length > 18 ? name.slice(0, 17) + '…' : name, revenue }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);
  }, [validOrders]);

  const handleExport = () => {
    exportToCSV(
      'ishaan-ev-sales-report.csv',
      ['Order ID', 'Invoice #', 'Dealer ID', 'Business Name', 'City', 'Date', 'Subtotal', 'GST', 'Total INR', 'Payment Status', 'Order Status'],
      validOrders.map((o) => [
        o.id, o.invoiceNumber, o.dealerId, o.businessName, o.city, o.orderDate, o.subtotal, o.taxAmount, o.totalAmount, o.paymentStatus, o.status,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales & Revenue Analytics"
        subtitle="Indian Rupee (INR) revenue insights across products, cities, and dealer accounts."
        actions={
          <>
            <select value={period} onChange={(e) => setPeriod(e.target.value as typeof period)} className={`${inputCls} w-44`}>
              <option value="all">All Time</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
              <option value="180d">Last 6 Months</option>
            </select>
            <button onClick={handleExport} className={btnPrimary}>
              <Download className="w-4 h-4" /> Export CSV
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard title="Total Revenue" value={formatINRCompact(kpis.totalRevenue)} subtitle={formatINR(kpis.totalRevenue)} icon={<IndianRupee className="w-5 h-5" />} accent="blue" />
        <KpiCard title="Monthly Revenue" value={formatINRCompact(kpis.currentMonth)} subtitle="Dec 2026" icon={<TrendingUp className="w-5 h-5" />} accent="green" />
        <KpiCard title="Total Orders" value={kpis.totalOrders} subtitle="Non-cancelled" icon={<ShoppingBag className="w-5 h-5" />} accent="navy" />
        <KpiCard title="Avg Order Value" value={formatINRCompact(kpis.avgOrder)} subtitle={formatINR(kpis.avgOrder)} icon={<Calculator className="w-5 h-5" />} accent="indigo" />
        <KpiCard title="Top Dealer" value={kpis.topDealer.split(' ')[0]} subtitle={kpis.topDealer} icon={<Award className="w-5 h-5" />} accent="amber" />
        <KpiCard title="Best Product" value={kpis.topProduct.split(' ').slice(0, 2).join(' ')} subtitle={kpis.topProduct} icon={<Package className="w-5 h-5" />} accent="green" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="enterprise-card p-5">
          <h3 className="text-sm font-bold text-navy mb-3">Monthly Revenue Trend</h3>
          <div className="h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="salesRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v: number) => [formatINR(v), 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#2563EB" strokeWidth={2.5} fill="url(#salesRev)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="enterprise-card p-5">
          <h3 className="text-sm font-bold text-navy mb-3">Order Volume Analysis</h3>
          <div className="h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="orders" fill="#101B2D" radius={[6, 6, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="enterprise-card p-5">
          <h3 className="text-sm font-bold text-navy mb-3">Product-wise Sales (Taxable INR)</h3>
          <div className="h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productSales} layout="vertical" margin={{ left: 12, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11, fill: '#1E293B' }} />
                <Tooltip formatter={(v: number) => [formatINR(v), 'Sales']} />
                <Bar dataKey="revenue" fill="#20C997" radius={[0, 6, 6, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="enterprise-card p-5">
          <h3 className="text-sm font-bold text-navy mb-3">City-wise Revenue</h3>
          <div className="h-[270px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cityRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="city" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v: number) => [formatINR(v), 'Revenue']} />
                <Bar dataKey="revenue" fill="#2563EB" radius={[6, 6, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="enterprise-card p-5">
        <h3 className="text-sm font-bold text-navy mb-3">Dealer-wise Sales Performance</h3>
        <div className="h-[240px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dealerPerf}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v: number) => [formatINR(v), 'Revenue']} />
              <Bar dataKey="revenue" fill="#6366F1" radius={[6, 6, 0, 0]} barSize={34} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="enterprise-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-brand-border">
          <h3 className="text-sm font-bold text-navy">Detailed Revenue Transactions</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-brand-border text-brand-muted uppercase text-[10.5px]">
              <tr>
                <th className="py-2.5 px-4 text-left">Order / Invoice</th>
                <th className="py-2.5 px-4 text-left">Dealer / City</th>
                <th className="py-2.5 px-4 text-left">Date</th>
                <th className="py-2.5 px-4 text-right">Taxable</th>
                <th className="py-2.5 px-4 text-right">GST</th>
                <th className="py-2.5 px-4 text-right">Total</th>
                <th className="py-2.5 px-4 text-left">Payment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {validOrders.map((o) => (
                <tr key={o.id} onClick={() => navigate(`/admin/orders/${o.id}`)} className="hover:bg-slate-50 cursor-pointer">
                  <td className="py-2.5 px-4">
                    <p className="font-bold text-brand-blue">{o.id}</p>
                    <p className="text-[11px] text-brand-muted">{o.invoiceNumber}</p>
                  </td>
                  <td className="py-2.5 px-4"><p className="font-semibold text-navy">{o.businessName}</p><p className="text-[11px] text-brand-muted">{o.city}</p></td>
                  <td className="py-2.5 px-4 text-slate-600">{formatDate(o.orderDate)}</td>
                  <td className="py-2.5 px-4 text-right">{formatINR(o.subtotal)}</td>
                  <td className="py-2.5 px-4 text-right">{formatINR(o.taxAmount)}</td>
                  <td className="py-2.5 px-4 text-right font-bold text-navy">{formatINR(o.totalAmount)}</td>
                  <td className="py-2.5 px-4"><StatusBadge status={o.paymentStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
