import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Eye, Upload } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { IssueCategory } from '@/types';
import {
  PageHeader,
  StatusBadge,
  Modal,
  EmptyState,
  btnPrimary,
  btnSecondary,
  inputCls,
  labelCls,
} from '@/components/ui';
import { formatDate } from '@/utils/format';

const ISSUE_CATS: IssueCategory[] = [
  'Battery Issue',
  'Motor Issue',
  'Controller Issue',
  'Charging Issue',
  'Electrical Issue',
  'Physical Damage',
  'Other',
];

export const DealerWarrantyClaims: React.FC = () => {
  const { state, currentDealer, submitWarrantyClaim } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [modalOpen, setModalOpen] = useState(false);
  const [productId, setProductId] = useState(state.products[3]?.id || state.products[0]?.id || '');
  const [serialNumber, setSerialNumber] = useState('');
  const [purchaseDate, setPurchaseDate] = useState('2026-06-01');
  const [issueCategory, setIssueCategory] = useState<IssueCategory>('Battery Issue');
  const [description, setDescription] = useState('');
  const [documentName, setDocumentName] = useState('');
  const [documentDataUrl, setDocumentDataUrl] = useState('');

  const myClaims = state.warrantyClaims.filter((c) => c.dealerId === currentDealer.id);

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
    const claim = submitWarrantyClaim({
      productId,
      serialNumber,
      purchaseDate,
      issueCategory,
      description,
      documentName,
      documentDataUrl,
    });
    showToast('Warranty Claim Submitted', `Claim ${claim.id} is now visible to Admin Portal.`);
    setModalOpen(false);
    setSerialNumber('');
    setDescription('');
    setDocumentName('');
    setDocumentDataUrl('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Warranty Claims"
        subtitle="Submit warranty claims, track live Admin remarks, and respond to additional information requests."
        actions={
          <button onClick={() => setModalOpen(true)} className={btnPrimary}>
            <Plus className="w-4 h-4" /> Submit Warranty Claim
          </button>
        }
      />

      <div className="enterprise-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-brand-border text-brand-muted uppercase text-[10.5px]">
              <tr>
                <th className="py-3 px-4 text-left">Claim ID</th>
                <th className="py-3 px-4 text-left">Product / Serial #</th>
                <th className="py-3 px-4 text-left">Issue</th>
                <th className="py-3 px-4 text-left">Claim Date</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-left">Latest Admin Remarks</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {myClaims.length === 0 ? (
                <tr><td colSpan={7}><EmptyState title="No warranty claims yet" description="Click 'Submit Warranty Claim' to raise a new claim." /></td></tr>
              ) : (
                myClaims.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4 font-bold text-brand-blue whitespace-nowrap">
                      <button onClick={() => navigate(`/dealer/warranty-claims/${c.id}`)} className="hover:underline">
                        {c.id}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-navy">{c.productName}</p>
                      <p className="text-[11px] font-mono text-brand-muted">{c.serialNumber}</p>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">{c.issueCategory}</td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600">{formatDate(c.claimDate)}</td>
                    <td className="py-3 px-4"><StatusBadge status={c.status} /></td>
                    <td className="py-3 px-4 max-w-[240px]">
                      <p className="text-slate-600 truncate">{c.adminRemarks || '—'}</p>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => navigate(`/dealer/warranty-claims/${c.id}`)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-brand-border hover:bg-blue-50 hover:text-brand-blue font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submit Claim Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Submit New Warranty Claim"
        subtitle="Submitted claims immediately appear in Admin Warranty Claims queue."
        size="lg"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className={btnSecondary}>Cancel</button>
            <button form="claim-form" type="submit" className={btnPrimary}>Submit Claim</button>
          </>
        }
      >
        <form id="claim-form" onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className={labelCls}>Product Name *</label>
            <select className={inputCls} value={productId} onChange={(e) => setProductId(e.target.value)}>
              {state.products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Serial Number *</label>
            <input required className={inputCls} value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} placeholder="SN-BAT48-2026-9901" />
          </div>
          <div>
            <label className={labelCls}>Purchase Date *</label>
            <input type="date" required className={inputCls} value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Issue Category *</label>
            <select className={inputCls} value={issueCategory} onChange={(e) => setIssueCategory(e.target.value as IssueCategory)}>
              {ISSUE_CATS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Supporting Document (Optional)</label>
            <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-dashed border-brand-border bg-slate-50 hover:bg-slate-100 text-xs font-medium text-slate-600 cursor-pointer">
              <Upload className="w-4 h-4 text-brand-blue" />
              <span className="truncate">{documentName || 'Attach photo or PDF...'}</span>
              <input type="file" onChange={handleFile} className="hidden" />
            </label>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Issue Description *</label>
            <textarea
              rows={3}
              required
              className={inputCls}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the defect, error code, voltage reading, or symptom..."
            />
          </div>
        </form>
      </Modal>
    </div>
  );
};
