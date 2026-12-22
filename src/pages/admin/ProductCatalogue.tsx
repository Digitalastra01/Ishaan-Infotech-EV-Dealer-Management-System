import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Edit2, Trash2, Eye, Upload } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { Product, ProductCategory, ProductStatus } from '@/types';
import {
  PageHeader,
  SearchInput,
  StatusBadge,
  Modal,
  ConfirmDialog,
  EmptyState,
  btnPrimary,
  btnSecondary,
  inputCls,
  labelCls,
} from '@/components/ui';
import { formatINR, getInventoryStatus } from '@/utils/format';

const CATEGORIES: ProductCategory[] = [
  'Electric Rickshaws',
  'Electric Scooters',
  'Lithium Batteries',
  'EV Chargers',
  'Spare Parts',
];

const DEFAULT_IMG_BY_CAT: Record<ProductCategory, string> = {
  'Electric Rickshaws': '/products/erickshaw-passenger.jpg',
  'Electric Scooters': '/products/urban-escooter.jpg',
  'Lithium Batteries': '/products/lithium-battery.jpg',
  'EV Chargers': '/products/ev-charger.jpg',
  'Spare Parts': '/products/ev-spare-parts.jpg',
};

const EMPTY_PRODUCT: Omit<Product, 'id' | 'lastUpdated'> = {
  name: '',
  sku: '',
  category: 'Spare Parts',
  description: '',
  dealerPrice: 0,
  mrp: 0,
  stock: 20,
  minStockLevel: 5,
  status: 'Active',
  image: '/products/ev-spare-parts.jpg',
  unit: 'Unit',
  warrantyMonths: 12,
  gstRate: 18,
  specs: { Origin: 'India', Warranty: 'Standard Manufacturer' },
};

export const ProductCatalogue: React.FC = () => {
  const { state, addProduct, updateProduct, deleteProduct } = useApp();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [availFilter, setAvailFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [viewProd, setViewProd] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setEditingId(null);
      setForm(EMPTY_PRODUCT);
      setModalOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.products.filter((p) => {
      const inv = getInventoryStatus(p.stock, p.minStockLevel);
      const matchQ = !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      const matchCat = catFilter === 'All' || p.category === catFilter;
      const matchAvail = availFilter === 'All' || inv === availFilter;
      return matchQ && matchCat && matchAvail;
    });
  }, [state.products, query, catFilter, availFilter]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      sku: p.sku,
      category: p.category,
      description: p.description,
      dealerPrice: p.dealerPrice,
      mrp: p.mrp,
      stock: p.stock,
      minStockLevel: p.minStockLevel,
      status: p.status,
      image: p.image,
      unit: p.unit,
      warrantyMonths: p.warrantyMonths,
      gstRate: p.gstRate,
      specs: p.specs,
    });
    setModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, image: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.sku.trim() || form.dealerPrice <= 0) {
      showToast('Validation Error', 'Product name, SKU, and positive dealer price are required.', 'error');
      return;
    }
    if (editingId) {
      updateProduct(editingId, form);
      showToast('Product Updated', `${form.name} synced immediately to Dealer Portal.`);
    } else {
      addProduct(form);
      showToast('Product Added', `${form.name} is now live in the Dealer Catalogue.`);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Product Catalogue"
        subtitle="Changes made here reflect immediately inside the Dealer Browse Products & Ordering catalogue."
        actions={
          <button onClick={openAdd} className={btnPrimary}>
            <Plus className="w-4 h-4" /> Add Product
          </button>
        }
      />

      {/* Filters */}
      <div className="enterprise-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Search product name or SKU..." />
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className={inputCls}>
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={availFilter} onChange={(e) => setAvailFilter(e.target.value)} className={inputCls}>
          {['All', 'In Stock', 'Low Stock', 'Out of Stock'].map((a) => (
            <option key={a} value={a}>{a === 'All' ? 'All Availability' : a}</option>
          ))}
        </select>
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="enterprise-card"><EmptyState title="No products found" description="Try adjusting your filters or add a new EV product." /></div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map((p) => {
            const inv = getInventoryStatus(p.stock, p.minStockLevel);
            return (
              <div key={p.id} className="enterprise-card-hover overflow-hidden flex flex-col">
                <div className="relative h-44 bg-brand-bg border-b border-brand-border flex items-center justify-center overflow-hidden">
                  <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                  <div className="absolute top-2.5 right-2.5">
                    <StatusBadge status={inv} />
                  </div>
                  <div className="absolute top-2.5 left-2.5">
                    <span className="px-2 py-0.5 rounded-md bg-navy/85 text-white text-[10px] font-semibold">
                      {p.category}
                    </span>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <p className="text-[11px] font-semibold text-brand-muted">{p.sku}</p>
                  <h3 className="text-sm font-bold text-navy mt-0.5 line-clamp-1">{p.name}</h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 flex-1">{p.description}</p>

                  <div className="mt-3 pt-3 border-t border-brand-border flex items-end justify-between">
                    <div>
                      <p className="text-[10px] uppercase font-semibold text-brand-muted">Dealer Price</p>
                      <p className="text-base font-bold text-navy">{formatINR(p.dealerPrice)}</p>
                      <p className="text-[10.5px] text-slate-400 line-through">MRP {formatINR(p.mrp)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] uppercase font-semibold text-brand-muted">Stock</p>
                      <p className={`text-sm font-bold ${p.stock === 0 ? 'text-red-600' : p.stock <= p.minStockLevel ? 'text-amber-600' : 'text-emerald-600'}`}>
                        {p.stock} {p.unit}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-1.5">
                    <button onClick={() => setViewProd(p)} className="py-1.5 rounded-lg border border-brand-border text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center justify-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                    <button onClick={() => openEdit(p)} className="py-1.5 rounded-lg border border-brand-border text-xs font-semibold text-brand-blue hover:bg-blue-50 inline-flex items-center justify-center gap-1">
                      <Edit2 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button onClick={() => setDeleteTarget(p)} className="py-1.5 rounded-lg border border-brand-border text-xs font-semibold text-red-600 hover:bg-red-50 inline-flex items-center justify-center gap-1">
                      <Trash2 className="w-3.5 h-3.5" /> Del
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Product' : 'Add New Product'}
        size="lg"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className={btnSecondary}>Cancel</button>
            <button form="product-form" type="submit" className={btnPrimary}>
              {editingId ? 'Save Product' : 'Create Product'}
            </button>
          </>
        }
      >
        <form id="product-form" onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 flex items-center gap-4 p-3 rounded-xl bg-slate-50 border border-brand-border">
            <img src={form.image} alt="Preview" className="w-20 h-20 rounded-lg object-cover border border-brand-border bg-white shrink-0" />
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-navy">Product Image Preview</p>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-brand-border text-xs font-semibold text-brand-blue cursor-pointer hover:bg-blue-50 transition">
                <Upload className="w-3.5 h-3.5" /> Upload Image
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
              <p className="text-[11px] text-brand-muted">Or select a category to auto-pick a studio image.</p>
            </div>
          </div>

          <div>
            <label className={labelCls}>Product Name *</label>
            <input required className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>SKU *</label>
            <input required className={inputCls} value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <select
              className={inputCls}
              value={form.category}
              onChange={(e) => {
                const cat = e.target.value as ProductCategory;
                setForm({ ...form, category: cat, image: editingId ? form.image : DEFAULT_IMG_BY_CAT[cat] });
              }}
            >
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Product Status</label>
            <select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ProductStatus })}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Dealer Price (INR) *</label>
            <input type="number" min={1} required className={inputCls} value={form.dealerPrice} onChange={(e) => setForm({ ...form, dealerPrice: Number(e.target.value) })} />
          </div>
          <div>
            <label className={labelCls}>MRP (INR) *</label>
            <input type="number" min={1} required className={inputCls} value={form.mrp} onChange={(e) => setForm({ ...form, mrp: Number(e.target.value) })} />
          </div>
          <div>
            <label className={labelCls}>Available Stock *</label>
            <input type="number" min={0} required className={inputCls} value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} />
          </div>
          <div>
            <label className={labelCls}>Minimum Stock Level</label>
            <input type="number" min={0} className={inputCls} value={form.minStockLevel} onChange={(e) => setForm({ ...form, minStockLevel: Number(e.target.value) })} />
          </div>
          <div>
            <label className={labelCls}>GST Rate (%)</label>
            <select className={inputCls} value={form.gstRate} onChange={(e) => setForm({ ...form, gstRate: Number(e.target.value) })}>
              <option value={5}>5% (EV Vehicles)</option>
              <option value={12}>12%</option>
              <option value={18}>18% (Batteries / Chargers / Spares)</option>
              <option value={28}>28%</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Warranty (Months)</label>
            <input type="number" min={0} className={inputCls} value={form.warrantyMonths} onChange={(e) => setForm({ ...form, warrantyMonths: Number(e.target.value) })} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Description</label>
            <textarea rows={3} className={inputCls} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
        </form>
      </Modal>

      {/* Product Detail Modal */}
      <Modal
        open={!!viewProd}
        onClose={() => setViewProd(null)}
        title={viewProd?.name || ''}
        subtitle={viewProd ? `${viewProd.category} • SKU: ${viewProd.sku}` : ''}
        size="md"
        footer={<button onClick={() => setViewProd(null)} className={btnSecondary}>Close</button>}
      >
        {viewProd && (
          <div className="space-y-4 text-xs">
            <img src={viewProd.image} alt={viewProd.name} className="w-full h-52 object-cover rounded-xl border border-brand-border" />
            <p className="text-slate-600 leading-relaxed">{viewProd.description}</p>
            <div className="grid grid-cols-3 gap-3 p-3 bg-slate-50 rounded-xl border border-brand-border">
              <div><p className="text-brand-muted">Dealer Price</p><p className="text-sm font-bold text-navy">{formatINR(viewProd.dealerPrice)}</p></div>
              <div><p className="text-brand-muted">MRP</p><p className="text-sm font-bold text-slate-600">{formatINR(viewProd.mrp)}</p></div>
              <div><p className="text-brand-muted">Stock</p><p className="text-sm font-bold text-emerald-700">{viewProd.stock} {viewProd.unit}</p></div>
            </div>
            <div>
              <p className="font-bold text-navy mb-2">Technical Specifications</p>
              <div className="divide-y divide-brand-border border border-brand-border rounded-lg">
                {Object.entries(viewProd.specs).map(([k, v]) => (
                  <div key={k} className="flex justify-between px-3 py-2">
                    <span className="text-brand-muted">{k}</span>
                    <span className="font-semibold text-navy">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteProduct(deleteTarget.id);
            showToast('Product Deleted', `${deleteTarget.name} removed from both portals.`, 'warning');
          }
        }}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name}" (${deleteTarget?.sku})? This will also remove it from the Dealer Catalogue.`}
        confirmLabel="Delete Product"
      />
    </div>
  );
};
