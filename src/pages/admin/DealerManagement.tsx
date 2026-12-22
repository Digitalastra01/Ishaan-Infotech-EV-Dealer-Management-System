import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Eye, Edit2, Ban, CheckCircle, ArrowUpDown } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { Dealer, DealerStatus, DealerType } from '@/types';
import {
  PageHeader,
  SearchInput,
  StatusBadge,
  Pagination,
  Modal,
  EmptyState,
  btnPrimary,
  btnSecondary,
  inputCls,
  labelCls,
} from '@/components/ui';
import { formatINR } from '@/utils/format';

const EMPTY_FORM: Omit<Dealer, 'id' | 'joinedDate'> = {
  dealerName: '',
  businessName: '',
  contactPerson: '',
  email: '',
  mobile: '',
  alternateNumber: '',
  address: '',
  city: '',
  state: '',
  pinCode: '',
  gstNumber: '',
  dealerType: 'Authorized Dealer',
  territory: '',
  status: 'Active',
  creditLimit: 1000000,
};

export const DealerManagement: React.FC = () => {
  const { state, addDealer, updateDealer, setDealerStatus } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [stateFilter, setStateFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortKey, setSortKey] = useState<'id' | 'businessName' | 'city' | 'orders' | 'purchases'>('id');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setEditingId(null);
      setForm(EMPTY_FORM);
      setModalOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const dealerStats = useMemo(() => {
    const map = new Map<string, { orders: number; purchases: number }>();
    state.orders.forEach((o) => {
      const cur = map.get(o.dealerId) || { orders: 0, purchases: 0 };
      cur.orders += 1;
      if (o.status !== 'Cancelled') cur.purchases += o.totalAmount;
      map.set(o.dealerId, cur);
    });
    return map;
  }, [state.orders]);

  const cities = useMemo(() => ['All', ...Array.from(new Set(state.dealers.map((d) => d.city))).sort()], [state.dealers]);
  const states = useMemo(() => ['All', ...Array.from(new Set(state.dealers.map((d) => d.state))).sort()], [state.dealers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = state.dealers.filter((d) => {
      const matchesQ =
        !q ||
        d.id.toLowerCase().includes(q) ||
        d.dealerName.toLowerCase().includes(q) ||
        d.businessName.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.mobile.toLowerCase().includes(q);
      const matchesCity = cityFilter === 'All' || d.city === cityFilter;
      const matchesState = stateFilter === 'All' || d.state === stateFilter;
      const matchesStatus = statusFilter === 'All' || d.status === statusFilter;
      return matchesQ && matchesCity && matchesState && matchesStatus;
    });

    list.sort((a, b) => {
      const sa = dealerStats.get(a.id) || { orders: 0, purchases: 0 };
      const sb = dealerStats.get(b.id) || { orders: 0, purchases: 0 };
      let cmp = 0;
      if (sortKey === 'id') cmp = a.id.localeCompare(b.id);
      else if (sortKey === 'businessName') cmp = a.businessName.localeCompare(b.businessName);
      else if (sortKey === 'city') cmp = a.city.localeCompare(b.city);
      else if (sortKey === 'orders') cmp = sa.orders - sb.orders;
      else if (sortKey === 'purchases') cmp = sa.purchases - sb.purchases;
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return list;
  }, [state.dealers, query, cityFilter, stateFilter, statusFilter, sortKey, sortDir, dealerStats]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const toggleSort = (key: typeof sortKey) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (d: Dealer) => {
    setEditingId(d.id);
    setForm({
      dealerName: d.dealerName,
      businessName: d.businessName,
      contactPerson: d.contactPerson,
      email: d.email,
      mobile: d.mobile,
      alternateNumber: d.alternateNumber || '',
      address: d.address,
      city: d.city,
      state: d.state,
      pinCode: d.pinCode,
      gstNumber: d.gstNumber,
      dealerType: d.dealerType,
      territory: d.territory,
      status: d.status,
      creditLimit: d.creditLimit || 1000000,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.dealerName.trim() || !form.businessName.trim() || !form.city.trim()) {
      showToast('Validation Error', 'Dealer name, business name, and city are required.', 'error');
      return;
    }
    if (editingId) {
      updateDealer(editingId, form);
      showToast('Dealer Updated', `Saved changes for ${form.businessName} (${editingId}).`);
    } else {
      const created = addDealer(form);
      showToast('Dealer Created', `${created.businessName} assigned ID ${created.id}.`);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Dealer Management"
        subtitle={`Manage ${state.dealers.length} authorized EV dealers, distributors, and service partners across India.`}
        actions={
          <button onClick={openAdd} className={btnPrimary}>
            <Plus className="w-4 h-4" /> Add Dealer
          </button>
        }
      />

      {/* Filters */}
      <div className="enterprise-card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <SearchInput
          value={query}
          onChange={(v) => { setQuery(v); setPage(1); }}
          placeholder="Search ID, name, business, city..."
          className="lg:col-span-2"
        />
        <select value={cityFilter} onChange={(e) => { setCityFilter(e.target.value); setPage(1); }} className={inputCls}>
          {cities.map((c) => <option key={c} value={c}>{c === 'All' ? 'All Cities' : c}</option>)}
        </select>
        <select value={stateFilter} onChange={(e) => { setStateFilter(e.target.value); setPage(1); }} className={inputCls}>
          {states.map((s) => <option key={s} value={s}>{s === 'All' ? 'All States' : s}</option>)}
        </select>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className={inputCls}>
          {['All', 'Active', 'Inactive', 'Suspended'].map((st) => (
            <option key={st} value={st}>{st === 'All' ? 'All Statuses' : st}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="enterprise-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-brand-border text-brand-muted uppercase text-[10.5px] tracking-wider">
              <tr>
                <th className="py-3 px-4 text-left">
                  <button onClick={() => toggleSort('id')} className="inline-flex items-center gap-1 hover:text-navy">
                    Dealer ID <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 text-left">
                  <button onClick={() => toggleSort('businessName')} className="inline-flex items-center gap-1 hover:text-navy">
                    Business / Dealer <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 text-left">
                  <button onClick={() => toggleSort('city')} className="inline-flex items-center gap-1 hover:text-navy">
                    City / State <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 text-left">Contact</th>
                <th className="py-3 px-4 text-center">
                  <button onClick={() => toggleSort('orders')} className="inline-flex items-center gap-1 hover:text-navy">
                    Orders <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 text-right">
                  <button onClick={() => toggleSort('purchases')} className="inline-flex items-center gap-1 hover:text-navy">
                    Total Purchases <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {paginated.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <EmptyState title="No dealers match your filters" description="Try clearing the search or filter selections." />
                  </td>
                </tr>
              ) : (
                paginated.map((d) => {
                  const st = dealerStats.get(d.id) || { orders: 0, purchases: 0 };
                  return (
                    <tr key={d.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3 px-4 font-bold text-brand-blue whitespace-nowrap">{d.id}</td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-navy">{d.businessName}</p>
                        <p className="text-[11px] text-brand-muted">{d.dealerName} • {d.dealerType}</p>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <p className="font-medium text-navy">{d.city}</p>
                        <p className="text-[11px] text-brand-muted">{d.state}</p>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <p className="text-slate-700">{d.contactPerson}</p>
                        <p className="text-[11px] text-brand-muted">{d.mobile}</p>
                      </td>
                      <td className="py-3 px-4 text-center font-semibold text-navy">{st.orders}</td>
                      <td className="py-3 px-4 text-right font-semibold text-navy whitespace-nowrap">{formatINR(st.purchases)}</td>
                      <td className="py-3 px-4"><StatusBadge status={d.status} /></td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => navigate(`/admin/dealers/${d.id}`)}
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-blue-50 hover:text-brand-blue"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => openEdit(d)}
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-navy"
                            title="Edit Dealer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          {d.status === 'Active' ? (
                            <button
                              onClick={() => {
                                setDealerStatus(d.id, 'Suspended');
                                showToast('Dealer Suspended', `${d.businessName} marked as Suspended.`, 'warning');
                              }}
                              className="p-1.5 rounded-lg text-amber-600 hover:bg-amber-50"
                              title="Suspend Dealer"
                            >
                              <Ban className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setDealerStatus(d.id, 'Active');
                                showToast('Dealer Activated', `${d.businessName} is now Active.`);
                              }}
                              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50"
                              title="Activate Dealer"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={page} totalPages={totalPages} totalItems={filtered.length} pageSize={pageSize} onPageChange={setPage} />
      </div>

      {/* Add / Edit Dealer Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? `Edit Dealer (${editingId})` : 'Add New Dealer'}
        subtitle="Dealer ID is generated automatically upon saving new dealer records."
        size="xl"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className={btnSecondary}>Cancel</button>
            <button form="dealer-form" type="submit" className={btnPrimary}>
              {editingId ? 'Save Changes' : 'Create Dealer'}
            </button>
          </>
        }
      >
        <form id="dealer-form" onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Dealer Name *</label>
            <input required className={inputCls} value={form.dealerName} onChange={(e) => setForm({ ...form, dealerName: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Business Name *</label>
            <input required className={inputCls} value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Contact Person *</label>
            <input required className={inputCls} value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Email *</label>
            <input type="email" required className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Mobile Number *</label>
            <input required className={inputCls} value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} placeholder="+91 98XXXXXXXX" />
          </div>
          <div>
            <label className={labelCls}>Alternate Number</label>
            <input className={inputCls} value={form.alternateNumber} onChange={(e) => setForm({ ...form, alternateNumber: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Address *</label>
            <input required className={inputCls} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>City *</label>
            <input required className={inputCls} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>State *</label>
            <input required className={inputCls} value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>PIN Code *</label>
            <input required className={inputCls} value={form.pinCode} onChange={(e) => setForm({ ...form, pinCode: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>GST Number</label>
            <input className={inputCls} value={form.gstNumber} onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Dealer Type</label>
            <select
              className={inputCls}
              value={form.dealerType}
              onChange={(e) => setForm({ ...form, dealerType: e.target.value as DealerType })}
            >
              <option value="Authorized Dealer">Authorized Dealer</option>
              <option value="Distributor">Distributor</option>
              <option value="Service Partner">Service Partner</option>
              <option value="Sub-Dealer">Sub-Dealer</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Assigned Territory</label>
            <input className={inputCls} value={form.territory} onChange={(e) => setForm({ ...form, territory: e.target.value })} />
          </div>
          <div>
            <label className={labelCls}>Account Status</label>
            <select
              className={inputCls}
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as DealerStatus })}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Credit Limit (INR)</label>
            <input
              type="number"
              min={0}
              className={inputCls}
              value={form.creditLimit}
              onChange={(e) => setForm({ ...form, creditLimit: Number(e.target.value) })}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
