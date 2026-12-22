import React, { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useApp } from '@/context/AppContext';
import { PageHeader, StatusBadge, btnPrimary, inputCls } from '@/components/ui';
import { formatDate, formatINR, formatINRCompact, getInventoryStatus } from '@/utils/format';
import { exportToCSV } from '@/utils/export';

type ReportTab = 'dealers' | 'sales' | 'orders' | 'inventory' | 'warranty' | 'leads';

export const ReportsAnalytics: React.FC = () => {
  const { state } = useApp();
  const [tab, setTab] = useState<ReportTab>('dealers');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const inRange = (dt: string) => {
    if (dateFrom && dt < dateFrom) return false;
    if (dateTo && dt > dateTo) return false;
    return true;
  };

  const dealerReport = useMemo(() => {
    return state.dealers.map((d) => {
      const ords = state.orders.filter((o) => o.dealerId === d.id && inRange(o.orderDate));
      const rev = ords.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.totalAmount, 0);
      const claims = state.warrantyClaims.filter((c) => c.dealerId === d.id).length;
      return { id: d.id, name: d.businessName, city: d.city, state: d.state, status: d.status, orders: ords.length, revenue: rev, claims };
    }).sort((a, b) => b.revenue - a.revenue);
  }, [state.dealers, state.orders, state.warrantyClaims, dateFrom, dateTo]);

  const filteredOrders = useMemo(() => state.orders.filter((o) => inRange(o.orderDate)), [state.orders, dateFrom, dateTo]);
  const filteredClaims = useMemo(() => state.warrantyClaims.filter((c) => inRange(c.claimDate)), [state.warrantyClaims, dateFrom, dateTo]);
  const filteredLeads = useMemo(() => state.leads.filter((l) => inRange(l.createdDate)), [state.leads, dateFrom, dateTo]);

  const chartData = useMemo(() => {
    if (tab === 'dealers' || tab === 'sales') {
      return dealerReport.slice(0, 7).map((d) => ({ label: d.name.split(' ')[0], value: d.revenue }));
    }
    if (tab === 'orders') {
      const m: Record<string, number> = {};
      filteredOrders.forEach((o) => { m[o.status] = (m[o.status] || 0) + 1; });
      return Object.entries(m).map(([label, value]) => ({ label, value }));
    }
    if (tab === 'inventory') {
      return state.products.slice(0, 8).map((p) => ({ label: p.sku.replace('II-', ''), value: p.stock }));
    }
    if (tab === 'warranty') {
      const m: Record<string, number> = {};
      filteredClaims.forEach((c) => { m[c.issueCategory] = (m[c.issueCategory] || 0) + 1; });
      return Object.entries(m).map(([label, value]) => ({ label: label.replace(' Issue', ''), value }));
    }
    const m: Record<string, number> = {};
    filteredLeads.forEach((l) => { m[l.status] = (m[l.status] || 0) + 1; });
    return Object.entries(m).map(([label, value]) => ({ label, value }));
  }, [tab, dealerReport, filteredOrders, state.products, filteredClaims, filteredLeads]);

  const handleExport = () => {
    if (tab === 'dealers') {
      exportToCSV('dealer-performance-report.csv', ['Dealer ID', 'Business Name', 'City', 'State', 'Status', 'Orders', 'Revenue INR', 'Warranty Claims'],
        dealerReport.map((r) => [r.id, r.name, r.city, r.state, r.status, r.orders, r.revenue, r.claims]));
    } else if (tab === 'sales' || tab === 'orders') {
      exportToCSV(`${tab}-report.csv`, ['Order ID', 'Invoice #', 'Dealer', 'City', 'Date', 'Qty', 'Subtotal', 'GST', 'Total INR', 'Payment', 'Status'],
        filteredOrders.map((o) => [o.id, o.invoiceNumber, o.businessName, o.city, o.orderDate, o.totalQuantity, o.subtotal, o.taxAmount, o.totalAmount, o.paymentStatus, o.status]));
    } else if (tab === 'inventory') {
      exportToCSV('inventory-report.csv', ['SKU', 'Product', 'Category', 'Stock', 'Min Level', 'Dealer Price', 'Status'],
        state.products.map((p) => [p.sku, p.name, p.category, p.stock, p.minStockLevel, p.dealerPrice, getInventoryStatus(p.stock, p.minStockLevel)]));
    } else if (tab === 'warranty') {
      exportToCSV('warranty-claims-report.csv', ['Claim ID', 'Dealer', 'Product', 'Serial #', 'Issue Category', 'Claim Date', 'Status'],
        filteredClaims.map((c) => [c.id, c.businessName, c.productName, c.serialNumber, c.issueCategory, c.claimDate, c.status]));
    } else {
      exportToCSV('lead-conversion-report.csv', ['Lead ID', 'Business', 'Contact', 'City', 'Source', 'Exec', 'Value INR', 'Stage'],
        filteredLeads.map((l) => [l.id, l.businessName, l.contactPerson, l.city, l.source, l.assignedExec, l.estimatedValue, l.status]));
    }
  };

  const tabs: { key: ReportTab; label: string }[] = [
    { key: 'dealers', label: 'Dealer Performance' },
    { key: 'sales', label: 'Sales Report' },
    { key: 'orders', label: 'Order Report' },
    { key: 'inventory', label: 'Inventory Report' },
    { key: 'warranty', label: 'Warranty Report' },
    { key: 'leads', label: 'Lead Conversion' },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Generate filterable business reports with interactive charts and CSV exports."
        actions={
          <button onClick={handleExport} className={btnPrimary}>
            <Download className="w-4 h-4" /> Export Current Report (CSV)
          </button>
        }
      />

      {/* Tabs & Date Filters */}
      <div className="enterprise-card p-4 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                tab === t.key ? 'bg-navy text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-brand-border text-xs">
          <span className="font-semibold text-brand-muted">Date Range:</span>
          <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className={`${inputCls} w-auto`} />
          <span className="text-slate-400">to</span>
          <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className={`${inputCls} w-auto`} />
          {(dateFrom || dateTo) && (
            <button onClick={() => { setDateFrom(''); setDateTo(''); }} className="text-brand-blue font-semibold hover:underline">
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Report Chart */}
      <div className="enterprise-card p-5">
        <h3 className="text-sm font-bold text-navy mb-3">
          {tabs.find((t) => t.key === tab)?.label} Overview
        </h3>
        <div className="h-[240px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip formatter={(v: number) => (tab === 'dealers' || tab === 'sales' ? formatINR(v) : v)} />
              <Bar dataKey="value" fill="#2563EB" radius={[6, 6, 0, 0]} barSize={32} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Report Table */}
      <div className="enterprise-card overflow-hidden">
        <div className="overflow-x-auto">
          {tab === 'dealers' && (
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-brand-border text-brand-muted uppercase text-[10.5px]">
                <tr>
                  <th className="py-2.5 px-4 text-left">Dealer ID</th>
                  <th className="py-2.5 px-4 text-left">Business</th>
                  <th className="py-2.5 px-4 text-left">City / State</th>
                  <th className="py-2.5 px-4 text-center">Orders</th>
                  <th className="py-2.5 px-4 text-right">Revenue</th>
                  <th className="py-2.5 px-4 text-center">Claims</th>
                  <th className="py-2.5 px-4 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {dealerReport.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-bold text-brand-blue">{d.id}</td>
                    <td className="py-2.5 px-4 font-semibold text-navy">{d.name}</td>
                    <td className="py-2.5 px-4">{d.city}, {d.state}</td>
                    <td className="py-2.5 px-4 text-center font-semibold">{d.orders}</td>
                    <td className="py-2.5 px-4 text-right font-bold">{formatINR(d.revenue)}</td>
                    <td className="py-2.5 px-4 text-center">{d.claims}</td>
                    <td className="py-2.5 px-4"><StatusBadge status={d.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {(tab === 'sales' || tab === 'orders') && (
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-brand-border text-brand-muted uppercase text-[10.5px]">
                <tr>
                  <th className="py-2.5 px-4 text-left">Order ID</th>
                  <th className="py-2.5 px-4 text-left">Dealer</th>
                  <th className="py-2.5 px-4 text-left">Date</th>
                  <th className="py-2.5 px-4 text-center">Qty</th>
                  <th className="py-2.5 px-4 text-right">Total INR</th>
                  <th className="py-2.5 px-4 text-left">Payment</th>
                  <th className="py-2.5 px-4 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {filteredOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-bold text-brand-blue">{o.id}</td>
                    <td className="py-2.5 px-4 font-semibold text-navy">{o.businessName}</td>
                    <td className="py-2.5 px-4">{formatDate(o.orderDate)}</td>
                    <td className="py-2.5 px-4 text-center">{o.totalQuantity}</td>
                    <td className="py-2.5 px-4 text-right font-bold">{formatINR(o.totalAmount)}</td>
                    <td className="py-2.5 px-4"><StatusBadge status={o.paymentStatus} /></td>
                    <td className="py-2.5 px-4"><StatusBadge status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'inventory' && (
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-brand-border text-brand-muted uppercase text-[10.5px]">
                <tr>
                  <th className="py-2.5 px-4 text-left">SKU</th>
                  <th className="py-2.5 px-4 text-left">Product</th>
                  <th className="py-2.5 px-4 text-left">Category</th>
                  <th className="py-2.5 px-4 text-center">Stock</th>
                  <th className="py-2.5 px-4 text-center">Min</th>
                  <th className="py-2.5 px-4 text-right">Stock Value</th>
                  <th className="py-2.5 px-4 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {state.products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-bold text-slate-700">{p.sku}</td>
                    <td className="py-2.5 px-4 font-semibold text-navy">{p.name}</td>
                    <td className="py-2.5 px-4">{p.category}</td>
                    <td className="py-2.5 px-4 text-center font-bold">{p.stock}</td>
                    <td className="py-2.5 px-4 text-center">{p.minStockLevel}</td>
                    <td className="py-2.5 px-4 text-right font-semibold">{formatINRCompact(p.stock * p.dealerPrice)}</td>
                    <td className="py-2.5 px-4"><StatusBadge status={getInventoryStatus(p.stock, p.minStockLevel)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'warranty' && (
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-brand-border text-brand-muted uppercase text-[10.5px]">
                <tr>
                  <th className="py-2.5 px-4 text-left">Claim ID</th>
                  <th className="py-2.5 px-4 text-left">Dealer</th>
                  <th className="py-2.5 px-4 text-left">Product</th>
                  <th className="py-2.5 px-4 text-left">Issue</th>
                  <th className="py-2.5 px-4 text-left">Date</th>
                  <th className="py-2.5 px-4 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {filteredClaims.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-bold text-brand-blue">{c.id}</td>
                    <td className="py-2.5 px-4 font-semibold text-navy">{c.businessName}</td>
                    <td className="py-2.5 px-4">{c.productName}</td>
                    <td className="py-2.5 px-4">{c.issueCategory}</td>
                    <td className="py-2.5 px-4">{formatDate(c.claimDate)}</td>
                    <td className="py-2.5 px-4"><StatusBadge status={c.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {tab === 'leads' && (
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-brand-border text-brand-muted uppercase text-[10.5px]">
                <tr>
                  <th className="py-2.5 px-4 text-left">Lead ID</th>
                  <th className="py-2.5 px-4 text-left">Business</th>
                  <th className="py-2.5 px-4 text-left">City</th>
                  <th className="py-2.5 px-4 text-left">Source</th>
                  <th className="py-2.5 px-4 text-right">Est. Value</th>
                  <th className="py-2.5 px-4 text-left">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {filteredLeads.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-bold text-brand-blue">{l.id}</td>
                    <td className="py-2.5 px-4 font-semibold text-navy">{l.businessName}</td>
                    <td className="py-2.5 px-4">{l.city}</td>
                    <td className="py-2.5 px-4">{l.source}</td>
                    <td className="py-2.5 px-4 text-right font-semibold">{formatINRCompact(l.estimatedValue)}</td>
                    <td className="py-2.5 px-4"><StatusBadge status={l.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
