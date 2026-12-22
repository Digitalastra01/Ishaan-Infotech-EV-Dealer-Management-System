import React, { useState, useEffect } from 'react';
import { Save, Store } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { PageHeader, StatusBadge, btnPrimary, inputCls, labelCls } from '@/components/ui';

export const DealerProfile: React.FC = () => {
  const { currentDealer, updateDealer } = useApp();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    contactPerson: currentDealer.contactPerson,
    email: currentDealer.email,
    mobile: currentDealer.mobile,
    alternateNumber: currentDealer.alternateNumber || '',
    address: currentDealer.address,
    city: currentDealer.city,
    state: currentDealer.state,
    pinCode: currentDealer.pinCode,
  });

  useEffect(() => {
    setForm({
      contactPerson: currentDealer.contactPerson,
      email: currentDealer.email,
      mobile: currentDealer.mobile,
      alternateNumber: currentDealer.alternateNumber || '',
      address: currentDealer.address,
      city: currentDealer.city,
      state: currentDealer.state,
      pinCode: currentDealer.pinCode,
    });
  }, [currentDealer]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateDealer(currentDealer.id, form);
    showToast('Profile Updated', 'Your business contact details have been saved and synced with Admin.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="My Dealer Profile"
        subtitle="Manage your permitted contact and showroom delivery details."
        actions={<StatusBadge status={currentDealer.status} className="px-3 py-1 text-xs" />}
      />

      <div className="enterprise-card p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-navy text-white flex items-center justify-center shrink-0">
          <Store className="w-7 h-7 text-brand-green" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-navy">{currentDealer.businessName}</h2>
          <p className="text-xs text-brand-muted">
            Dealer ID: <strong className="text-brand-blue">{currentDealer.id}</strong> • {currentDealer.dealerType} • Territory: {currentDealer.territory}
          </p>
          <p className="text-xs text-slate-600 mt-0.5">GSTIN: {currentDealer.gstNumber || 'N/A'}</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="enterprise-card p-6 space-y-5">
        <h3 className="text-sm font-bold text-navy border-b border-brand-border pb-2.5">Editable Contact &amp; Address Fields</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className={labelCls}>Dealer ID (Read-Only)</label><input disabled className={`${inputCls} bg-slate-100 text-slate-500`} value={currentDealer.id} /></div>
          <div><label className={labelCls}>Business Name (Read-Only)</label><input disabled className={`${inputCls} bg-slate-100 text-slate-500`} value={currentDealer.businessName} /></div>
          <div><label className={labelCls}>Contact Person *</label><input required className={inputCls} value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} /></div>
          <div><label className={labelCls}>Email *</label><input type="email" required className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><label className={labelCls}>Mobile Number *</label><input required className={inputCls} value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></div>
          <div><label className={labelCls}>Alternate Number</label><input className={inputCls} value={form.alternateNumber} onChange={(e) => setForm({ ...form, alternateNumber: e.target.value })} /></div>
          <div className="sm:col-span-2"><label className={labelCls}>Showroom / Warehouse Address *</label><input required className={inputCls} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <div><label className={labelCls}>City *</label><input required className={inputCls} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
          <div><label className={labelCls}>State *</label><input required className={inputCls} value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} /></div>
          <div><label className={labelCls}>PIN Code *</label><input required className={inputCls} value={form.pinCode} onChange={(e) => setForm({ ...form, pinCode: e.target.value })} /></div>
          <div><label className={labelCls}>Assigned Territory (Read-Only)</label><input disabled className={`${inputCls} bg-slate-100 text-slate-500`} value={currentDealer.territory} /></div>
        </div>
        <button type="submit" className={btnPrimary}>
          <Save className="w-4 h-4" /> Save Profile Changes
        </button>
      </form>
    </div>
  );
};
