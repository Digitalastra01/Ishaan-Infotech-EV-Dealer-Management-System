import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Download } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { PageHeader, SearchInput, StatusBadge, EmptyState, inputCls } from '@/components/ui';
import { formatDate, formatINR } from '@/utils/format';
import { downloadInvoicePDF } from '@/utils/export';

export const MyOrders: React.FC = () => {
  const { state, currentDealer } = useApp();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const myOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.orders.filter((o) => {
      if (o.dealerId !== currentDealer.id) return false;
      const matchQ = !q || o.id.toLowerCase().includes(q) || o.items.some((i) => i.productName.toLowerCase().includes(q));
      const matchS = statusFilter === 'All' || o.status === statusFilter;
      return matchQ && matchS;
    });
  }, [state.orders, currentDealer.id, query, statusFilter]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Orders"
        subtitle={`Order history, dispatch tracking, timelines, and GST invoices for ${currentDealer.businessName} (${currentDealer.id}).`}
      />

      <div className="enterprise-card p-4 flex flex-col sm:flex-row gap-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Search order ID or product..." className="flex-1" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${inputCls} sm:w-52`}>
          {['All', 'Pending', 'Approved', 'Dispatched', 'Delivered', 'Cancelled'].map((s) => (
            <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>
          ))}
        </select>
      </div>

      <div className="enterprise-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-brand-border text-brand-muted uppercase text-[10.5px]">
              <tr>
                <th className="py-3 px-4 text-left">Order ID</th>
                <th className="py-3 px-4 text-left">Order Date</th>
                <th className="py-3 px-4 text-left">Products</th>
                <th className="py-3 px-4 text-center">Qty</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-left">Payment</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {myOrders.length === 0 ? (
                <tr><td colSpan={8}><EmptyState title="No orders found" description="Place your first order from Browse Products." /></td></tr>
              ) : (
                myOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4 font-bold text-brand-blue whitespace-nowrap">
                      <button onClick={() => navigate(`/dealer/orders/${o.id}`)} className="hover:underline">
                        {o.id}
                      </button>
                      {o.trackingNumber && (
                        <p className="text-[10.5px] font-medium text-indigo-600 mt-0.5">TRK: {o.trackingNumber}</p>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600">{formatDate(o.orderDate)}</td>
                    <td className="py-3 px-4 max-w-[220px]">
                      <p className="truncate text-slate-700">{o.items.map((i) => i.productName).join(', ')}</p>
                    </td>
                    <td className="py-3 px-4 text-center font-semibold">{o.totalQuantity}</td>
                    <td className="py-3 px-4 text-right font-bold text-navy whitespace-nowrap">{formatINR(o.totalAmount)}</td>
                    <td className="py-3 px-4"><StatusBadge status={o.paymentStatus} /></td>
                    <td className="py-3 px-4"><StatusBadge status={o.status} /></td>
                    <td className="py-3 px-4">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => navigate(`/dealer/orders/${o.id}`)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-brand-border hover:bg-blue-50 hover:text-brand-blue font-semibold"
                        >
                          <Eye className="w-3.5 h-3.5" /> Track
                        </button>
                        <button
                          onClick={() => downloadInvoicePDF(o, currentDealer, state.settings)}
                          className="p-1.5 rounded-lg border border-brand-border hover:bg-slate-100 text-slate-600"
                          title="Download PDF Invoice"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
