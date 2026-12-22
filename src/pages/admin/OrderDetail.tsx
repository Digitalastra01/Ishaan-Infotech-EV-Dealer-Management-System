import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Truck,
  PackageCheck,
  XCircle,
  FileText,
  Download,
  Printer,
  MapPin,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { InvoiceSheet } from '@/components/InvoiceSheet';
import {
  PageHeader,
  StatusBadge,
  Modal,
  ConfirmDialog,
  btnPrimary,
  btnSecondary,
  btnSuccess,
  btnDanger,
  inputCls,
  labelCls,
} from '@/components/ui';
import { formatDate, formatDateTime, formatINR } from '@/utils/format';
import { downloadInvoicePDF } from '@/utils/export';

export const OrderDetail: React.FC<{ viewMode: 'admin' | 'dealer' }> = ({ viewMode }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, updateOrderStatus } = useApp();
  const { showToast } = useToast();

  const order = state.orders.find((o) => o.id === id);
  const dealer = order ? state.dealers.find((d) => d.id === order.dealerId) : undefined;

  const [dispatchOpen, setDispatchOpen] = useState(false);
  const [trackingNumber, setTrackingNumber] = useState(order?.trackingNumber || '');
  const [courierPartner, setCourierPartner] = useState(order?.courierPartner || 'BlueDart Surface');
  const [expectedDelivery, setExpectedDelivery] = useState(order?.expectedDelivery || '');
  const [cancelOpen, setCancelOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);

  useEffect(() => {
    setTrackingNumber(order?.trackingNumber || '');
    setCourierPartner(order?.courierPartner || 'BlueDart Surface');
    setExpectedDelivery(order?.expectedDelivery || '');
  }, [order?.id, order?.trackingNumber, order?.courierPartner, order?.expectedDelivery]);

  if (!order) {
    return (
      <div className="enterprise-card p-10 text-center space-y-3">
        <p className="font-bold text-navy">Order not found</p>
        <button onClick={() => navigate(viewMode === 'admin' ? '/admin/orders' : '/dealer/orders')} className={btnSecondary}>
          Back to Orders
        </button>
      </div>
    );
  }

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    const res = updateOrderStatus(order.id, 'Dispatched', {
      trackingNumber: trackingNumber || `BD${Math.floor(100000 + Math.random() * 900000)}`,
      courierPartner,
      expectedDelivery,
    });
    if (res.ok) showToast('Order Dispatched', `${order.id} dispatched with tracking info.`);
    setDispatchOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        back={
          <button
            onClick={() => navigate(viewMode === 'admin' ? '/admin/orders' : '/dealer/orders')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-muted hover:text-navy"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Orders
          </button>
        }
        title={`Order ${order.id}`}
        subtitle={`Invoice ${order.invoiceNumber} • Placed on ${formatDate(order.orderDate)}`}
        actions={
          <>
            <StatusBadge status={order.status} className="text-xs px-3 py-1" />
            <button onClick={() => setInvoiceOpen(true)} className={btnSecondary}>
              <FileText className="w-4 h-4" /> View Invoice
            </button>
            <button
              onClick={() => downloadInvoicePDF(order, dealer, state.settings)}
              className={btnPrimary}
            >
              <Download className="w-4 h-4" /> PDF Invoice
            </button>
          </>
        }
      />

      {/* Admin Action Bar */}
      {viewMode === 'admin' && order.status !== 'Delivered' && order.status !== 'Cancelled' && (
        <div className="enterprise-card p-4 flex flex-wrap items-center justify-between gap-3 bg-blue-50/40 border-blue-200/70">
          <div className="text-xs">
            <p className="font-bold text-navy">Order Fulfillment Actions</p>
            <p className="text-brand-muted">Changes update the Dealer Portal and order timeline immediately.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {order.status === 'Pending' && (
              <button
                onClick={() => {
                  updateOrderStatus(order.id, 'Approved');
                  showToast('Order Approved', `${order.id} is now Approved.`);
                }}
                className={btnSuccess}
              >
                <CheckCircle2 className="w-4 h-4" /> Approve Order
              </button>
            )}
            {(order.status === 'Pending' || order.status === 'Approved') && (
              <button
                onClick={() => {
                  setTrackingNumber(order.trackingNumber || `II-TRK-${Math.floor(100000 + Math.random() * 899999)}`);
                  setDispatchOpen(true);
                }}
                className={btnPrimary + ' bg-indigo-600 hover:bg-indigo-700'}
              >
                <Truck className="w-4 h-4" /> Mark as Dispatched
              </button>
            )}
            {order.status === 'Dispatched' && (
              <button
                onClick={() => {
                  updateOrderStatus(order.id, 'Delivered');
                  showToast('Order Delivered', `${order.id} marked as Delivered.`);
                }}
                className={btnSuccess}
              >
                <PackageCheck className="w-4 h-4" /> Mark as Delivered
              </button>
            )}
            <button onClick={() => setCancelOpen(true)} className={btnDanger}>
              <XCircle className="w-4 h-4" /> Cancel Order
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Main Column */}
        <div className="xl:col-span-2 space-y-5">
          {/* Items Table */}
          <div className="enterprise-card overflow-hidden">
            <div className="px-5 py-3.5 border-b border-brand-border">
              <h3 className="text-sm font-bold text-navy">Ordered Products ({order.totalQuantity} units)</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 text-brand-muted uppercase text-[10.5px]">
                  <tr>
                    <th className="py-2.5 px-4 text-left">Product / SKU</th>
                    <th className="py-2.5 px-4 text-center">Qty</th>
                    <th className="py-2.5 px-4 text-right">Unit Price</th>
                    <th className="py-2.5 px-4 text-center">GST</th>
                    <th className="py-2.5 px-4 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {order.items.map((item) => (
                    <tr key={item.productId}>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-navy">{item.productName}</p>
                        <p className="text-[11px] text-brand-muted">{item.sku} • {item.category}</p>
                      </td>
                      <td className="py-3 px-4 text-center font-semibold">{item.quantity}</td>
                      <td className="py-3 px-4 text-right">{formatINR(item.unitPrice)}</td>
                      <td className="py-3 px-4 text-center">{item.gstRate}%</td>
                      <td className="py-3 px-4 text-right font-semibold text-navy">{formatINR(item.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 bg-slate-50 border-t border-brand-border flex justify-end">
              <div className="w-full max-w-xs space-y-1.5 text-xs">
                <div className="flex justify-between"><span className="text-brand-muted">Taxable Subtotal</span><span className="font-semibold">{formatINR(order.subtotal)}</span></div>
                <div className="flex justify-between"><span className="text-brand-muted">Total GST</span><span className="font-semibold">{formatINR(order.taxAmount)}</span></div>
                <div className="flex justify-between pt-2 border-t border-brand-border text-sm font-bold text-navy">
                  <span>Grand Total</span>
                  <span>{formatINR(order.totalAmount)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Order Timeline */}
          <div className="enterprise-card p-5">
            <h3 className="text-sm font-bold text-navy mb-4">Order Lifecycle Timeline</h3>
            <div className="space-y-4">
              {order.timeline.map((ev, idx) => (
                <div key={ev.id} className="flex gap-3.5 relative">
                  {idx < order.timeline.length - 1 && (
                    <div className="absolute left-[11px] top-6 bottom-[-16px] w-0.5 bg-slate-200" />
                  )}
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 z-10 ${
                    ev.status === 'Cancelled' ? 'bg-red-100 text-red-600' : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 pb-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold text-navy">{ev.title}</p>
                      <span className="text-[11px] text-brand-muted">{formatDateTime(ev.timestamp)}</span>
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5">{ev.description}</p>
                    <p className="text-[10.5px] text-slate-400 mt-0.5">By {ev.actor}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Side Info Cards */}
        <div className="space-y-5 text-xs">
          <div className="enterprise-card p-5 space-y-2.5">
            <h3 className="text-sm font-bold text-navy border-b border-brand-border pb-2">Dealer Information</h3>
            <p className="font-bold text-navy">{order.businessName}</p>
            <p className="text-slate-600">{order.dealerName} ({order.dealerId})</p>
            <p className="text-slate-600 flex items-start gap-1.5 pt-1">
              <MapPin className="w-3.5 h-3.5 text-brand-muted shrink-0 mt-0.5" />
              <span>{order.shippingAddress}, {order.city}, {order.state}</span>
            </p>
            {dealer && <p className="text-slate-600">Mobile: {dealer.mobile}</p>}
          </div>

          <div className="enterprise-card p-5 space-y-2.5">
            <h3 className="text-sm font-bold text-navy border-b border-brand-border pb-2">Payment &amp; Dispatch</h3>
            <div className="flex justify-between"><span className="text-brand-muted">Payment Method</span><span className="font-semibold text-navy">{order.paymentMethod}</span></div>
            <div className="flex justify-between items-center"><span className="text-brand-muted">Payment Status</span><StatusBadge status={order.paymentStatus} /></div>
            {order.courierPartner && (
              <div className="flex justify-between pt-2 border-t border-brand-border">
                <span className="text-brand-muted">Courier Partner</span>
                <span className="font-semibold text-navy">{order.courierPartner}</span>
              </div>
            )}
            {order.trackingNumber && (
              <div className="flex justify-between">
                <span className="text-brand-muted">Tracking #</span>
                <span className="font-bold text-brand-blue">{order.trackingNumber}</span>
              </div>
            )}
            {order.expectedDelivery && (
              <div className="flex justify-between">
                <span className="text-brand-muted">Expected Delivery</span>
                <span className="font-semibold text-navy">{formatDate(order.expectedDelivery)}</span>
              </div>
            )}
            {order.stockRestored && (
              <p className="p-2 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-[11px]">
                Inventory stock was restored once upon cancellation.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Dispatch Modal */}
      <Modal
        open={dispatchOpen}
        onClose={() => setDispatchOpen(false)}
        title={`Dispatch Order ${order.id}`}
        subtitle="Tracking details become visible immediately to the Dealer."
        size="sm"
        footer={
          <>
            <button onClick={() => setDispatchOpen(false)} className={btnSecondary}>Cancel</button>
            <button form="dispatch-form" type="submit" className={btnPrimary}>Confirm Dispatch</button>
          </>
        }
      >
        <form id="dispatch-form" onSubmit={handleDispatch} className="space-y-4">
          <div>
            <label className={labelCls}>Courier Partner</label>
            <select className={inputCls} value={courierPartner} onChange={(e) => setCourierPartner(e.target.value)}>
              <option>BlueDart Surface</option>
              <option>Delhivery Freight</option>
              <option>Safexpress</option>
              <option>TCI Express</option>
              <option>VRL Logistics</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Tracking / LR Number *</label>
            <input required className={inputCls} value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Expected Delivery Date</label>
            <input type="date" className={inputCls} value={expectedDelivery} onChange={(e) => setExpectedDelivery(e.target.value)} />
          </div>
        </form>
      </Modal>

      {/* Cancel Confirm */}
      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => {
          const res = updateOrderStatus(order.id, 'Cancelled', { notes: 'Cancelled by Admin from Order Details.' });
          showToast('Order Cancelled', res.message, 'warning');
        }}
        title={`Cancel Order ${order.id}?`}
        message="Cancelling this order will automatically restore the reserved product stock to inventory exactly once."
        confirmLabel="Cancel Order & Restore Stock"
      />

      {/* Invoice Modal */}
      <Modal
        open={invoiceOpen}
        onClose={() => setInvoiceOpen(false)}
        title={`GST Invoice – ${order.invoiceNumber}`}
        size="xl"
        footer={
          <>
            <button onClick={() => window.print()} className={btnSecondary}>
              <Printer className="w-4 h-4" /> Print Invoice
            </button>
            <button onClick={() => downloadInvoicePDF(order, dealer, state.settings)} className={btnPrimary}>
              <Download className="w-4 h-4" /> Download PDF
            </button>
          </>
        }
      >
        <InvoiceSheet order={order} dealer={dealer} settings={state.settings} />
      </Modal>
    </div>
  );
};
