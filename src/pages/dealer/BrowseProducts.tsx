import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingCart, Eye } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { PageHeader, SearchInput, StatusBadge, EmptyState, btnPrimary, inputCls } from '@/components/ui';
import { formatINR, getInventoryStatus } from '@/utils/format';

export const BrowseProducts: React.FC = () => {
  const { state, addToCart } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [priceFilter, setPriceFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'name' | 'price-asc' | 'price-desc'>('name');

  const cartCount = state.cart.reduce((s, c) => s + c.quantity, 0);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = state.products.filter((p) => {
      if (p.status !== 'Active') return false;
      const matchQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      const matchCat = catFilter === 'All' || p.category === catFilter;
      let matchPrice = true;
      if (priceFilter === 'under10k') matchPrice = p.dealerPrice < 10000;
      else if (priceFilter === '10k-50k') matchPrice = p.dealerPrice >= 10000 && p.dealerPrice <= 50000;
      else if (priceFilter === 'above50k') matchPrice = p.dealerPrice > 50000;
      return matchQ && matchCat && matchPrice;
    });

    list.sort((a, b) => {
      if (sortBy === 'price-asc') return a.dealerPrice - b.dealerPrice;
      if (sortBy === 'price-desc') return b.dealerPrice - a.dealerPrice;
      return a.name.localeCompare(b.name);
    });
    return list;
  }, [state.products, query, catFilter, priceFilter, sortBy]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Browse EV Products & Spare Parts"
        subtitle="Live dealer pricing and stock availability synced directly from Company HQ Catalogue."
        actions={
          <button onClick={() => navigate('/dealer/cart')} className={btnPrimary}>
            <ShoppingCart className="w-4 h-4" /> View Cart ({cartCount})
          </button>
        }
      />

      <div className="enterprise-card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Search product, SKU..." />
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className={inputCls}>
          <option value="All">All Categories</option>
          {['Electric Rickshaws', 'Electric Scooters', 'Lithium Batteries', 'EV Chargers', 'Spare Parts'].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select value={priceFilter} onChange={(e) => setPriceFilter(e.target.value)} className={inputCls}>
          <option value="All">All Price Ranges</option>
          <option value="under10k">Under ₹10,000</option>
          <option value="10k-50k">₹10,000 – ₹50,000</option>
          <option value="above50k">Above ₹50,000</option>
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)} className={inputCls}>
          <option value="name">Sort: Name (A–Z)</option>
          <option value="price-asc">Sort: Price Low → High</option>
          <option value="price-desc">Sort: Price High → Low</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="enterprise-card"><EmptyState title="No products match your search" /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((p) => {
            const inv = getInventoryStatus(p.stock, p.minStockLevel);
            return (
              <div key={p.id} className="enterprise-card-hover overflow-hidden flex flex-col">
                <div
                  onClick={() => navigate(`/dealer/products/${p.id}`)}
                  className="relative h-44 bg-brand-bg border-b border-brand-border cursor-pointer overflow-hidden"
                >
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-200" />
                  <div className="absolute top-2.5 right-2.5"><StatusBadge status={inv} /></div>
                  <div className="absolute top-2.5 left-2.5">
                    <span className="px-2 py-0.5 rounded bg-navy/85 text-white text-[10px] font-semibold">{p.category}</span>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <p className="text-[11px] font-semibold text-brand-muted">{p.sku}</p>
                  <button
                    onClick={() => navigate(`/dealer/products/${p.id}`)}
                    className="text-sm font-bold text-navy hover:text-brand-blue text-left mt-0.5 line-clamp-1"
                  >
                    {p.name}
                  </button>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 flex-1">{p.description}</p>
                  <div className="mt-3 pt-3 border-t border-brand-border flex items-end justify-between">
                    <div>
                      <p className="text-[10px] uppercase font-semibold text-brand-muted">Dealer Price</p>
                      <p className="text-base font-bold text-navy">{formatINR(p.dealerPrice)}</p>
                      <p className="text-[10.5px] text-slate-400">+ {p.gstRate}% GST</p>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-600">{p.stock} avail.</span>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => navigate(`/dealer/products/${p.id}`)}
                      className="px-3 py-2 rounded-lg border border-brand-border text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" /> Details
                    </button>
                    <button
                      disabled={p.stock <= 0}
                      onClick={() => {
                        const res = addToCart(p.id, 1);
                        showToast(res.ok ? 'Added to Cart' : 'Stock Limit', res.message, res.ok ? 'success' : 'warning');
                      }}
                      className="flex-1 py-2 rounded-lg bg-brand-blue hover:bg-brand-blue-hover text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed transition"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" /> {p.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
