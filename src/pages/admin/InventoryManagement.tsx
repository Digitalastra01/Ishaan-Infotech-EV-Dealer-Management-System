import React, { useMemo, useState } from 'react';
import { Package, Boxes, AlertTriangle, XCircle, Plus, Minus, Edit3, History } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { Product } from '@/types';
import {
  KpiCard,
  PageHeader,
  SearchInput,
  StatusBadge,
  Modal,
  btnPrimary,
  btnSecondary,
  inputCls,
  labelCls,
} from '@/components/ui';
import { formatDate, formatDateTime, getInventoryStatus } from '@/utils/format';

export const InventoryManagement: React.FC = () => {
  const { state, adjustStock, updateMinStockLevel } = useApp();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'stock' | 'history'>('stock');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [adjustTarget, setAdjustTarget] = useState<{ product: Product; mode: 'add' | 'reduce' | 'set' } | null>(null);
  const [qty, setQty] = useState(10);
  const [reason, setReason] = useState('');
  const [minLevelTarget, setMinLevelTarget] = useState<Product | null>(null);
  const [minLevelVal, setMinLevelVal] = useState(10);

  const stats = useMemo(() => {
    const totalProducts = state.products.length;
    const totalUnits = state.products.reduce((s, p) => s + p.stock, 0);
    const lowStock = state.products.filter((p) => p.stock > 0 && p.stock <= p.minStockLevel).length;
    const outOfStock = state.products.filter((p) => p.stock === 0).length;
    return { totalProducts, totalUnits, lowStock, outOfStock };
  }, [state.products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.products.filter((p) => {
      const inv = getInventoryStatus(p.stock, p.minStockLevel);
      const matchQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
      const matchS = statusFilter === 'All' || inv === statusFilter;
      return matchQ && matchS;
    });
  }, [state.products, query, statusFilter]);

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget) return;
    const res = adjustStock(adjustTarget.product.id, adjustTarget.mode, qty, reason);
    if (!res.ok) {
      showToast('Stock Error', res.message, 'error');
      return;
    }
    showToast('Inventory Updated', `${adjustTarget.product.name}: ${res.message}`);
    setAdjustTarget(null);
    setReason('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Inventory Management"
        subtitle="Real-time warehouse stock levels linked to Dealer Orders, cancellations, and low-stock alerts."
        actions={
          <div className="flex bg-slate-200/70 p-1 rounded-lg">
            <button
              onClick={() => setTab('stock')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition ${tab === 'stock' ? 'bg-white text-navy shadow-sm' : 'text-slate-600'}`}
            >
              Stock Levels
            </button>
            <button
              onClick={() => setTab('history')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition inline-flex items-center gap-1 ${tab === 'history' ? 'bg-white text-navy shadow-sm' : 'text-slate-600'}`}
            >
              <History className="w-3.5 h-3.5" /> Stock History
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Products" value={stats.totalProducts} icon={<Package className="w-5 h-5" />} accent="navy" />
        <KpiCard title="Total Stock Units" value={stats.totalUnits.toLocaleString('en-IN')} icon={<Boxes className="w-5 h-5" />} accent="blue" />
        <KpiCard title="Low Stock Products" value={stats.lowStock} icon={<AlertTriangle className="w-5 h-5" />} accent="amber" />
        <KpiCard title="Out of Stock" value={stats.outOfStock} icon={<XCircle className="w-5 h-5" />} accent="red" />
      </div>

      {tab === 'stock' ? (
        <>
          <div className="enterprise-card p-4 flex flex-col sm:flex-row gap-3">
            <SearchInput value={query} onChange={setQuery} placeholder="Search SKU, product name, category..." className="flex-1" />
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${inputCls} sm:w-52`}>
              {['All', 'In Stock', 'Low Stock', 'Out of Stock'].map((s) => (
                <option key={s} value={s}>{s === 'All' ? 'All Inventory Status' : s}</option>
              ))}
            </select>
          </div>

          <div className="enterprise-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-brand-border text-brand-muted uppercase text-[10.5px] tracking-wider">
                  <tr>
                    <th className="py-3 px-4 text-left">SKU</th>
                    <th className="py-3 px-4 text-left">Product Name</th>
                    <th className="py-3 px-4 text-left">Category</th>
                    <th className="py-3 px-4 text-center">Available Qty</th>
                    <th className="py-3 px-4 text-center">Min Level</th>
                    <th className="py-3 px-4 text-left">Last Updated</th>
                    <th className="py-3 px-4 text-left">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-brand-border">
                  {filtered.map((p) => {
                    const inv = getInventoryStatus(p.stock, p.minStockLevel);
                    return (
                      <tr key={p.id} className="hover:bg-slate-50 transition">
                        <td className="py-3 px-4 font-bold text-slate-700 whitespace-nowrap">{p.sku}</td>
                        <td className="py-3 px-4 font-semibold text-navy">{p.name}</td>
                        <td className="py-3 px-4 text-slate-600">{p.category}</td>
                        <td className="py-3 px-4 text-center font-bold text-navy">{p.stock}</td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => { setMinLevelTarget(p); setMinLevelVal(p.minStockLevel); }}
                            className="text-brand-blue hover:underline font-semibold"
                            title="Edit minimum stock level"
                          >
                            {p.minStockLevel}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-slate-600 whitespace-nowrap">{formatDate(p.lastUpdated)}</td>
                        <td className="py-3 px-4"><StatusBadge status={inv} /></td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => { setAdjustTarget({ product: p, mode: 'add' }); setQty(10); }}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold"
                              title="Add Stock"
                            >
                              <Plus className="w-3.5 h-3.5" /> Add
                            </button>
                            <button
                              onClick={() => { setAdjustTarget({ product: p, mode: 'reduce' }); setQty(1); }}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-50 text-amber-700 hover:bg-amber-100 font-semibold"
                              title="Reduce Stock"
                            >
                              <Minus className="w-3.5 h-3.5" /> Reduce
                            </button>
                            <button
                              onClick={() => { setAdjustTarget({ product: p, mode: 'set' }); setQty(p.stock); }}
                              className="p-1.5 rounded-md border border-brand-border text-slate-600 hover:bg-slate-100"
                              title="Set Exact Stock"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="enterprise-card overflow-hidden">
          <div className="px-5 py-3.5 border-b border-brand-border">
            <h3 className="text-sm font-bold text-navy">Inventory Movement Ledger</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-brand-border text-brand-muted uppercase text-[10.5px]">
                <tr>
                  <th className="py-2.5 px-4 text-left">Timestamp</th>
                  <th className="py-2.5 px-4 text-left">Product / SKU</th>
                  <th className="py-2.5 px-4 text-left">Type</th>
                  <th className="py-2.5 px-4 text-center">Change</th>
                  <th className="py-2.5 px-4 text-center">Prev → New</th>
                  <th className="py-2.5 px-4 text-left">Reason</th>
                  <th className="py-2.5 px-4 text-left">Actor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {state.stockHistory.map((h) => (
                  <tr key={h.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 whitespace-nowrap text-slate-500">{formatDateTime(h.timestamp)}</td>
                    <td className="py-2.5 px-4">
                      <p className="font-semibold text-navy">{h.productName}</p>
                      <p className="text-[11px] text-brand-muted">{h.sku}</p>
                    </td>
                    <td className="py-2.5 px-4"><span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">{h.changeType}</span></td>
                    <td className={`py-2.5 px-4 text-center font-bold ${h.quantityChange >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {h.quantityChange > 0 ? `+${h.quantityChange}` : h.quantityChange}
                    </td>
                    <td className="py-2.5 px-4 text-center text-slate-600">{h.previousStock} → <strong>{h.newStock}</strong></td>
                    <td className="py-2.5 px-4 text-slate-600">{h.reason}</td>
                    <td className="py-2.5 px-4 text-slate-500 whitespace-nowrap">{h.performedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Adjust Stock Modal */}
      <Modal
        open={!!adjustTarget}
        onClose={() => setAdjustTarget(null)}
        title={
          adjustTarget
            ? `${adjustTarget.mode === 'add' ? 'Add' : adjustTarget.mode === 'reduce' ? 'Reduce' : 'Set'} Stock – ${adjustTarget.product.name}`
            : ''
        }
        subtitle={adjustTarget ? `Current available stock: ${adjustTarget.product.stock} ${adjustTarget.product.unit}` : ''}
        size="sm"
        footer={
          <>
            <button onClick={() => setAdjustTarget(null)} className={btnSecondary}>Cancel</button>
            <button form="adjust-form" type="submit" className={btnPrimary}>Update Stock</button>
          </>
        }
      >
        <form id="adjust-form" onSubmit={handleAdjust} className="space-y-4">
          <div>
            <label className={labelCls}>Quantity</label>
            <input type="number" min={0} required className={inputCls} value={qty} onChange={(e) => setQty(Number(e.target.value))} />
          </div>
          <div>
            <label className={labelCls}>Reason / Reference</label>
            <input className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g., PO-2612 inward batch / audit correction" />
          </div>
        </form>
      </Modal>

      {/* Min Level Modal */}
      <Modal
        open={!!minLevelTarget}
        onClose={() => setMinLevelTarget(null)}
        title="Set Minimum Stock Alert Level"
        subtitle={minLevelTarget?.name}
        size="sm"
        footer={
          <>
            <button onClick={() => setMinLevelTarget(null)} className={btnSecondary}>Cancel</button>
            <button
              onClick={() => {
                if (minLevelTarget) {
                  updateMinStockLevel(minLevelTarget.id, minLevelVal);
                  showToast('Alert Level Saved', `Min level for ${minLevelTarget.name} set to ${minLevelVal}.`);
                  setMinLevelTarget(null);
                }
              }}
              className={btnPrimary}
            >
              Save Level
            </button>
          </>
        }
      >
        <div>
          <label className={labelCls}>Low Stock Alert Threshold</label>
          <input type="number" min={0} className={inputCls} value={minLevelVal} onChange={(e) => setMinLevelVal(Number(e.target.value))} />
        </div>
      </Modal>
    </div>
  );
};
