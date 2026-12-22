import React, { useState } from 'react';
import { CheckCircle2, Upload, FileCheck2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { ProductCategory, WarrantyRegistration } from '@/types';
import { PageHeader, btnPrimary, btnSecondary, inputCls, labelCls } from '@/components/ui';
import { formatDate } from '@/utils/format';

const CATEGORIES: ProductCategory[] = [
  'Electric Rickshaws',
  'Electric Scooters',
  'Lithium Batteries',
  'EV Chargers',
  'Spare Parts',
];

export const WarrantyRegistrationPage: React.FC = () => {
  const { state, currentDealer, registerWarranty } = useApp();
  const { showToast } = useToast();

  const [category, setCategory] = useState<ProductCategory>('Electric Rickshaws');
  const categoryProducts = state.products.filter((p) => p.category === category);
  const [productId, setProductId] = useState(categoryProducts[0]?.id || state.products[0]?.id || '');
  const [serialNumber, setSerialNumber] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split('T')[0]);
  const [dealerInvoiceNumber, setDealerInvoiceNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerMobile, setCustomerMobile] = useState('');
  const [documentName, setDocumentName] = useState('');
  const [documentDataUrl, setDocumentDataUrl] = useState('');
  const [created, setCreated] = useState<WarrantyRegistration | null>(null);

  const myRegistrations = state.warrantyRegistrations.filter((r) => r.dealerId === currentDealer.id);

  const handleCatChange = (c: ProductCategory) => {
    setCategory(c);
    const first = state.products.find((p) => p.category === c);
    if (first) setProductId(first.id);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDocumentName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setDocumentDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const reg = registerWarranty({
      category,
      productId,
      serialNumber,
      purchaseDate,
      dealerInvoiceNumber,
      customerName,
      customerMobile,
      documentName,
      documentDataUrl,
    });
    setCreated(reg);
    showToast('Warranty Registered', `Registration ID ${reg.id} generated successfully.`);
    setSerialNumber('');
    setDealerInvoiceNumber('');
    setCustomerName('');
    setCustomerMobile('');
    setDocumentName('');
    setDocumentDataUrl('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Warranty Registration"
        subtitle="Register end-customer EV products and batteries to activate digital warranty coverage."
      />

      {created && (
        <div className="enterprise-card p-6 border-emerald-200 bg-emerald-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-7 h-7 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-navy">Registration Successful!</h3>
              <p className="text-xs text-slate-700 mt-0.5">
                ID: <strong>{created.id}</strong> • {created.productName} (Serial: <span className="font-mono">{created.serialNumber}</span>) • Valid until{' '}
                <strong>{formatDate(created.warrantyValidUntil)}</strong>
              </p>
            </div>
          </div>
          <button onClick={() => setCreated(null)} className={btnSecondary}>Dismiss</button>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
        <form onSubmit={handleSubmit} className="enterprise-card p-6 space-y-4 xl:col-span-2">
          <h3 className="text-sm font-bold text-navy border-b border-brand-border pb-2.5 flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-brand-blue" /> New Customer Warranty Registration
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Product Category *</label>
              <select className={inputCls} value={category} onChange={(e) => handleCatChange(e.target.value as ProductCategory)}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Product Name *</label>
              <select className={inputCls} value={productId} onChange={(e) => setProductId(e.target.value)}>
                {(categoryProducts.length ? categoryProducts : state.products).map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.warrantyMonths} mo.)</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Serial / Chassis Number *</label>
              <input required className={inputCls} value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} placeholder="SN-EV-2026-XXXX" />
            </div>
            <div>
              <label className={labelCls}>Purchase Date *</label>
              <input type="date" required className={inputCls} value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Dealer Invoice Number *</label>
              <input required className={inputCls} value={dealerInvoiceNumber} onChange={(e) => setDealerInvoiceNumber(e.target.value)} placeholder="GVH/26-27/0501" />
            </div>
            <div>
              <label className={labelCls}>Customer Name *</label>
              <input required className={inputCls} value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Full customer name" />
            </div>
            <div>
              <label className={labelCls}>Customer Mobile *</label>
              <input required className={inputCls} value={customerMobile} onChange={(e) => setCustomerMobile(e.target.value)} placeholder="+91 98XXXXXXXX" />
            </div>
            <div>
              <label className={labelCls}>Upload Purchase Invoice (Demo)</label>
              <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-brand-border bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-600 cursor-pointer">
                <Upload className="w-4 h-4 text-brand-blue" />
                <span className="truncate">{documentName || 'Choose PDF or image...'}</span>
                <input type="file" onChange={handleFile} className="hidden" />
              </label>
            </div>
          </div>
          <button type="submit" className={btnPrimary}>
            Register Warranty Coverage
          </button>
        </form>

        <div className="enterprise-card overflow-hidden">
          <div className="px-5 py-3.5 border-b border-brand-border">
            <h3 className="text-sm font-bold text-navy">Recent Registrations ({myRegistrations.length})</h3>
          </div>
          <div className="divide-y divide-brand-border max-h-[460px] overflow-y-auto">
            {myRegistrations.length === 0 ? (
              <p className="p-6 text-xs text-brand-muted text-center">No registrations recorded yet.</p>
            ) : (
              myRegistrations.map((r) => (
                <div key={r.id} className="p-4 text-xs space-y-1">
                  <div className="flex justify-between gap-2">
                    <span className="font-bold text-brand-blue">{r.id}</span>
                    <span className="text-[11px] text-emerald-700 font-semibold">Valid till {formatDate(r.warrantyValidUntil)}</span>
                  </div>
                  <p className="font-semibold text-navy">{r.productName}</p>
                  <p className="text-brand-muted font-mono text-[11px]">{r.serialNumber}</p>
                  <p className="text-slate-600">{r.customerName} • {r.customerMobile}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
