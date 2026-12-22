import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, ShieldCheck, Minus, Plus } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { PageHeader, StatusBadge, btnPrimary, btnSecondary } from '@/components/ui';
import { formatINR, getInventoryStatus } from '@/utils/format';

export const ProductDetailDealer: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, addToCart } = useApp();
  const { showToast } = useToast();

  const product = state.products.find((p) => p.id === id);
  const [qty, setQty] = useState(1);

  if (!product) {
    return (
      <div className="enterprise-card p-10 text-center space-y-3">
        <p className="font-bold text-navy">Product not found</p>
        <button onClick={() => navigate('/dealer/products')} className={btnSecondary}>Back to Products</button>
      </div>
    );
  }

  const inv = getInventoryStatus(product.stock, product.minStockLevel);

  const handleAdd = () => {
    const res = addToCart(product.id, qty);
    showToast(res.ok ? 'Added to Cart' : 'Cannot Add', res.message, res.ok ? 'success' : 'warning');
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        back={
          <button
            onClick={() => navigate('/dealer/products')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-muted hover:text-navy"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Browse Products
          </button>
        }
        title={product.name}
        subtitle={`${product.category} • SKU: ${product.sku}`}
      />

      <div className="enterprise-card overflow-hidden grid grid-cols-1 md:grid-cols-2">
        <div className="bg-brand-bg border-b md:border-b-0 md:border-r border-brand-border flex items-center justify-center p-4">
          <img src={product.image} alt={product.name} className="w-full max-h-[380px] object-contain rounded-xl" />
        </div>
        <div className="p-6 space-y-5 flex flex-col">
          <div className="flex items-center justify-between">
            <StatusBadge status={inv} />
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="w-4 h-4" /> {product.warrantyMonths} months warranty
            </span>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>

          <div className="p-4 rounded-xl bg-slate-50 border border-brand-border flex items-end justify-between">
            <div>
              <p className="text-[11px] uppercase font-bold text-brand-muted">Dealer Net Price</p>
              <p className="text-2xl font-extrabold text-navy">{formatINR(product.dealerPrice)}</p>
              <p className="text-xs text-slate-500">MRP: <span className="line-through">{formatINR(product.mrp)}</span> • GST {product.gstRate}% extra</p>
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase font-bold text-brand-muted">Available Stock</p>
              <p className="text-lg font-bold text-emerald-700">{product.stock} {product.unit}</p>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold text-navy mb-2">Specifications</p>
            <div className="divide-y divide-brand-border border border-brand-border rounded-lg text-xs">
              {Object.entries(product.specs).map(([k, v]) => (
                <div key={k} className="flex justify-between px-3.5 py-2">
                  <span className="text-brand-muted">{k}</span>
                  <span className="font-semibold text-navy">{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2 mt-auto">
            <div className="flex items-center border border-brand-border rounded-lg overflow-hidden bg-white">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-2.5 hover:bg-slate-100 text-slate-600"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                min={1}
                max={Math.max(1, product.stock)}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Math.min(product.stock || 1, Number(e.target.value))))}
                className="w-14 text-center text-sm font-bold text-navy focus:outline-none"
              />
              <button
                onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
                className="p-2.5 hover:bg-slate-100 text-slate-600"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <button disabled={product.stock <= 0} onClick={handleAdd} className={btnPrimary + ' flex-1 py-2.5'}>
              <ShoppingCart className="w-4 h-4" /> {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
            </button>
            <button onClick={() => navigate('/dealer/cart')} className={btnSecondary + ' py-2.5'}>
              Go to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
