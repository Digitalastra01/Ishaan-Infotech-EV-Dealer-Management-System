import React, { useState, useEffect } from 'react';
import { Save, RotateCcw } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { PageHeader, ConfirmDialog, btnPrimary, btnDanger, inputCls, labelCls } from '@/components/ui';

export const AdminSettings: React.FC = () => {
  const { state, updateSettings, resetDemoData } = useApp();
  const { showToast } = useToast();
  const [form, setForm] = useState(state.settings);
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    setForm(state.settings);
  }, [state.settings]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
    showToast('Settings Saved', 'Company profile and preferences updated.');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Settings"
        subtitle="Configure Ishaan Infotech company details, admin profile, notifications, and demo options."
      />

      <form onSubmit={handleSave} className="space-y-5">
        <div className="enterprise-card p-6 space-y-4">
          <h3 className="text-sm font-bold text-navy border-b border-brand-border pb-2.5">Company Profile &amp; GST Business Info</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className={labelCls}>Company Name</label><input className={inputCls} value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} /></div>
            <div><label className={labelCls}>Tagline</label><input className={inputCls} value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} /></div>
            <div><label className={labelCls}>GSTIN (Sample)</label><input className={inputCls} value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} /></div>
            <div><label className={labelCls}>PAN (Sample)</label><input className={inputCls} value={form.pan} onChange={(e) => setForm({ ...form, pan: e.target.value })} /></div>
            <div><label className={labelCls}>Email</label><input className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><label className={labelCls}>Phone</label><input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="sm:col-span-2"><label className={labelCls}>Registered Office Address</label><input className={inputCls} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
            <div><label className={labelCls}>City</label><input className={inputCls} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
            <div><label className={labelCls}>State</label><input className={inputCls} value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} /></div>
          </div>
        </div>

        <div className="enterprise-card p-6 space-y-4">
          <h3 className="text-sm font-bold text-navy border-b border-brand-border pb-2.5">Admin Profile</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div><label className={labelCls}>Full Name</label><input className={inputCls} value={form.adminName} onChange={(e) => setForm({ ...form, adminName: e.target.value })} /></div>
            <div><label className={labelCls}>Email</label><input className={inputCls} value={form.adminEmail} onChange={(e) => setForm({ ...form, adminEmail: e.target.value })} /></div>
            <div><label className={labelCls}>Role Title</label><input className={inputCls} value={form.adminRole} onChange={(e) => setForm({ ...form, adminRole: e.target.value })} /></div>
            <div><label className={labelCls}>Phone</label><input className={inputCls} value={form.adminPhone} onChange={(e) => setForm({ ...form, adminPhone: e.target.value })} /></div>
          </div>
        </div>

        <div className="enterprise-card p-6 space-y-3">
          <h3 className="text-sm font-bold text-navy border-b border-brand-border pb-2.5">Notification Preferences &amp; Demo Config</h3>
          {[
            { key: 'notifyOnNewOrder' as const, label: 'Notify on new dealer spare parts orders' },
            { key: 'notifyOnLowStock' as const, label: 'Notify when product stock hits minimum threshold' },
            { key: 'notifyOnWarrantyClaim' as const, label: 'Notify on incoming warranty claims' },
            { key: 'notifyOnDealerApplication' as const, label: 'Notify on new dealership applications' },
            { key: 'demoModeBanner' as const, label: 'Display DEMO ENVIRONMENT badge in header' },
          ].map((item) => (
            <label key={item.key} className="flex items-center justify-between gap-3 py-1.5 text-sm cursor-pointer">
              <span className="text-slate-700">{item.label}</span>
              <input
                type="checkbox"
                checked={form[item.key]}
                onChange={(e) => setForm({ ...form, [item.key]: e.target.checked })}
                className="w-4 h-4 accent-brand-blue"
              />
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button type="submit" className={btnPrimary}>
            <Save className="w-4 h-4" /> Save Settings
          </button>
          <button type="button" onClick={() => setResetOpen(true)} className={btnDanger}>
            <RotateCcw className="w-4 h-4" /> Reset Demo Data
          </button>
        </div>
      </form>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
          showToast('Demo Data Restored', 'All records reset to original sample dataset.', 'info');
        }}
        title="Reset All Demo Data?"
        message="This will clear all local browser changes (new dealers, orders, claims, stock adjustments) and restore the initial exhibition dataset."
        confirmLabel="Reset Demo Data"
      />
    </div>
  );
};
