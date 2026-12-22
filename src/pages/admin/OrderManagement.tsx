import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, CheckCircle2, Truck } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import {
  PageHeader,
  SearchInput,
  StatusBadge,
  Pagination,
  EmptyState,
  inputCls,
} from '@/components/ui';
import { formatDate, formatINR } from '@/utils/format';

export const OrderManagement: React.FC = () => {
  const { state, updateOrderStatus } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.orders.filter((o) => {
      const matchQ =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.dealerId.toLowerCase().includes(q) ||
        o.businessName.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        o.items.some((i) => i.productName.toLowerCase().includes(q));
      const matchS = statusFilter === 'All' || o.status === statusFilter;
      const matchP = paymentFilter === 'All' || o.paymentStatus === paymentFilter;
      return matchQ && matchS && matchP;
    });
  }, [state.orders, query, statusFilter, paymentFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Spare Parts & Vehicle Orders"
        subtitle="Approve, dispatch, deliver, or cancel dealer orders. Status updates reflect immediately in the Dealer Portal."
      />

      <div className="enterprise-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <SearchInput value={query} onChange={(v) => { setQuery(v); setPage(1); }} placeholder="Search order ID, dealer, city, product..." />
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className={inputCls}>
          {['All', 'Pending', 'Approved', 'Dispatched', 'Delivered', 'Cancelled'].map((s) => (
            <option key={s} value={s}>{s === 'All' ? 'All Order Statuses' : s}</option>
          ))}
        </select>
        <select value={paymentFilter} onChange={(e) => { setPaymentFilter(e.target.value); setPage(1); }} className={inputCls}>
          {['All', 'Paid', 'Pending', 'Credit', 'Demo COD'].map((p) => (
            <option key={p} value={p}>{p === 'All' ? 'All Payment Statuses' : p}</option>
          ))}
        </select>
      </div>

      <div className="enterprise-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-brand-border text-brand-muted uppercase text-[10.5px] tracking-wider">
              <tr>
                <th className="py-3 px-4 text-left">Order ID</th>
                <th className="py-3 px-4 text-left">Dealer / City</th>
                <th className="py-3 px-4 text-left">Products</th>
                <th className="py-3 px-4 text-center">Qty</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-left">Date</th>
                <th className="py-3 px-4 text-left">Payment</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {paginated.length === 0 ? (
                <tr><td colSpan={9}><EmptyState title="No orders match your filters" /></td></tr>
              ) : (
                paginated.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4 font-bold text-brand-blue whitespace-nowrap">
                      <button onClick={() => navigate(`/admin/orders/${o.id}`)} className="hover:underline">
                        {o.id}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-navy">{o.businessName}</p>
                      <p className="text-[11px] text-brand-muted">{o.dealerId} • {o.city}</p>
                    </td>
                    <td className="py-3 px-4 max-w-[200px]">
                      <p className="text-slate-700 truncate">{o.items.map((i) => i.productName).join(', ')}</p>
                    </td>
                    <td className="py-3 px-4 text-center font-semibold text-navy">{o.totalQuantity}</td>
                    <td className="py-3 px-4 text-right font-semibold text-navy whitespace-nowrap">{formatINR(o.totalAmount)}</td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600">{formatDate(o.orderDate)}</td>
                    <td className="py-3 px-4"><StatusBadge status={o.paymentStatus} /></td>
                    <td className="py-3 px-4"><StatusBadge status={o.status} /></td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => navigate(`/admin/orders/${o.id}`)}
                          className="p-1.5 rounded-lg text-slate-600 hover:bg-blue-50 hover:text-brand-blue"
                          title="View Order Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {o.status === 'Pending' && (
                          <button
                            onClick={() => {
                              updateOrderStatus(o.id, 'Approved');
                              showToast('Order Approved', `${o.id} moved to Approved.`);
                            }}
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50"
                            title="Quick Approve"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                        )}
                        {o.status === 'Approved' && (
                          <button
                            onClick={() => navigate(`/admin/orders/${o.id}`)}
                            className="p-1.5 rounded-lg text-indigo-600 hover:bg-indigo-50"
                            title="Dispatch with Tracking"
                          >
                            <Truck className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={page} totalPages={totalPages} totalItems={filtered.length} pageSize={pageSize} onPageChange={setPage} />
      </div>
    </div>
  );
};
