import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Minus, Plus, CheckCircle2, ShoppingCart, ArrowRight, Store } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { Order, PaymentMethod } from '@/types';
import { PageHeader, EmptyState, btnPrimary, btnSecondary, inputCls, labelCls } from '@/components/ui';
import { formatINR } from '@/utils/format';

export const CartOrdering: React.FC = () => {
  const { state, currentDealer, updateCartQuantity, removeFromCart, placeOrder } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState(
    `${currentDealer.address}, ${currentDealer.city}, ${currentDealer.state} – ${currentDealer.pinCode}`
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Credit Account');
  const [notes, setNotes] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const enrichedCart = state.cart
    .map((ci) => {
      const product = state.products.find((p) => p.id === ci.productId);
      if (!product) return null;
      const lineSubtotal = product.dealerPrice * ci.quantity;
      const lineTax = Math.round((lineSubtotal * product.gstRate) / 100);
      return { ...ci, product, lineSubtotal, lineTax };
    })
    .filter((x): x is NonNullable<typeof x> => !!x);

  const subtotal = enrichedCart.reduce((s, x) => s + x.lineSubtotal, 0);
  const taxTotal = enrichedCart.reduce((s, x) => s + x.lineTax, 0);
  const grandTotal = subtotal + taxTotal;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const res = placeOrder({ paymentMethod, shippingAddress, notes });
    if (!res.ok) {
      showToast('Order Failed', res.message, 'error');
      return;
    }
    setConfirmedOrder(res.order || null);
    showToast('Order Placed Successfully!', `${res.order?.id} sent to Admin & inventory deducted.`);
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto mt-6">
        <div className="enterprise-card p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-navy">Order Confirmed!</h2>
            <p className="text-sm text-brand-muted mt-1">
              Your order has been logged, HQ inventory has been automatically updated, and Admin has been notified.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-brand-border grid grid-cols-2 gap-3 text-xs text-left">
            <div><p className="text-brand-muted">Order ID</p><p className="text-sm font-bold text-brand-blue">{confirmedOrder.id}</p></div>
            <div><p className="text-brand-muted">Invoice Number</p><p className="text-sm font-bold text-navy">{confirmedOrder.invoiceNumber}</p></div>
            <div><p className="text-brand-muted">Payment Method</p><p className="font-semibold text-navy">{confirmedOrder.paymentMethod}</p></div>
            <div><p className="text-brand-muted">Grand Total (incl. GST)</p><p className="text-sm font-bold text-emerald-700">{formatINR(confirmedOrder.totalAmount)}</p></div>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button onClick={() => navigate(`/dealer/orders/${confirmedOrder.id}`)} className={btnPrimary}>
              View Order &amp; Timeline <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={() => navigate('/dealer/products')} className={btnSecondary}>
              Continue Browsing
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Spare Parts Ordering & Checkout"
        subtitle="Review quantities, calculate GST, select simulated payment mode, and confirm your order."
        actions={
          <button onClick={() => navigate('/dealer/products')} className={btnSecondary}>
            <Store className="w-4 h-4" /> Add More Products
          </button>
        }
      />

      {enrichedCart.length === 0 ? (
        <div className="enterprise-card">
          <EmptyState
            title="Your ordering cart is empty"
            description="Browse vehicles, batteries, chargers, and spare parts to build your purchase order."
            action={
              <button onClick={() => navigate('/dealer/products')} className={btnPrimary}>
                <ShoppingCart className="w-4 h-4" /> Browse Products
              </button>
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
          {/* Cart Items */}
          <div className="enterprise-card overflow-hidden xl:col-span-2">
            <div className="px-5 py-3.5 border-b border-brand-border">
              <h3 className="text-sm font-bold text-navy">Cart Items ({enrichedCart.reduce((s, x) => s + x.quantity, 0)} units)</h3>
            </div>
            <div className="divide-y divide-brand-border">
              {enrichedCart.map(({ product, quantity, lineSubtotal, lineTax }) => (
                <div key={product.id} className="p-4 flex flex-col sm:flex-row sm:items-center gap-4">
                  <img src={product.image} alt={product.name} className="w-16 h-16 rounded-lg object-cover border border-brand-border bg-brand-bg shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-navy truncate">{product.name}</p>
                    <p className="text-[11px] text-brand-muted">
                      SKU: {product.sku} • {formatINR(product.dealerPrice)} / {product.unit} • GST {product.gstRate}%
                    </p>
                    <p className="text-[11px] text-emerald-700 font-medium mt-0.5">Available in HQ stock: {product.stock}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center border border-brand-border rounded-lg overflow-hidden">
                      <button
                        onClick={() => updateCartQuantity(product.id, quantity - 1)}
                        className="p-1.5 hover:bg-slate-100"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-9 text-center text-xs font-bold text-navy">{quantity}</span>
                      <button
                        onClick={() => {
                          const res = updateCartQuantity(product.id, quantity + 1);
                          if (!res.ok) showToast('Stock Limit', res.message, 'warning');
                        }}
                        className="p-1.5 hover:bg-slate-100"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="text-right min-w-[92px]">
                      <p className="text-sm font-bold text-navy">{formatINR(lineSubtotal)}</p>
                      <p className="text-[10.5px] text-brand-muted">+ {formatINR(lineTax)} GST</p>
                    </div>
                    <button
                      onClick={() => removeFromCart(product.id)}
                      className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Checkout Panel */}
          <form onSubmit={handleCheckout} className="enterprise-card p-5 space-y-4">
            <h3 className="text-sm font-bold text-navy border-b border-brand-border pb-2.5">Order Summary &amp; Checkout</h3>

            <div>
              <label className={labelCls}>Delivery Address *</label>
              <textarea
                rows={3}
                required
                className={inputCls}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
              />
            </div>

            <div>
              <label className={labelCls}>Payment Method (Simulated Demo Only)</label>
              <div className="space-y-2">
                {(['Credit Account', 'Demo COD', 'Simulated Online Payment'] as PaymentMethod[]).map((pm) => (
                  <label
                    key={pm}
                    className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                      paymentMethod === pm
                        ? 'border-brand-blue bg-blue-50/70 text-navy'
                        : 'border-brand-border bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === pm}
                      onChange={() => setPaymentMethod(pm)}
                      className="accent-brand-blue"
                    />
                    {pm}
                  </label>
                ))}
              </div>
              <p className="text-[10.5px] text-brand-muted mt-1.5">
                No real payment gateway is connected. All checkout transactions are simulated.
              </p>
            </div>

            <div>
              <label className={labelCls}>Order Notes (Optional)</label>
              <input className={inputCls} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Urgent dispatch / preferred transporter..." />
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-brand-border space-y-1.5 text-xs">
              <div className="flex justify-between"><span className="text-brand-muted">Taxable Subtotal</span><span className="font-semibold">{formatINR(subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-brand-muted">Estimated GST</span><span className="font-semibold">{formatINR(taxTotal)}</span></div>
              <div className="flex justify-between pt-2 border-t border-brand-border text-sm font-bold text-navy">
                <span>Grand Total</span>
                <span>{formatINR(grandTotal)}</span>
              </div>
            </div>

            <button type="submit" className={btnPrimary + ' w-full py-2.5'}>
              Confirm &amp; Place Order <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
