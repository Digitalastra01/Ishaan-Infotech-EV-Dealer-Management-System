import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  MessageSquareWarning,
  ShieldCheck,
  FileText,
  Clock,
  Send,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { ClaimStatus } from '@/types';
import {
  PageHeader,
  StatusBadge,
  btnPrimary,
  btnSecondary,
  btnSuccess,
  btnDanger,
  inputCls,
  labelCls,
} from '@/components/ui';
import { formatDate, formatDateTime, isWarrantyValid } from '@/utils/format';

export const WarrantyClaimDetail: React.FC<{ viewMode: 'admin' | 'dealer' }> = ({ viewMode }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, updateClaimStatus, submitClaimAdditionalInfo } = useApp();
  const { showToast } = useToast();

  const claim = state.warrantyClaims.find((c) => c.id === id);
  const [remarks, setRemarks] = useState(claim?.adminRemarks || '');
  const [dealerReply, setDealerReply] = useState('');
  const [replyDoc, setReplyDoc] = useState('');

  useEffect(() => {
    setRemarks(claim?.adminRemarks || '');
  }, [claim?.id, claim?.adminRemarks]);

  if (!claim) {
    return (
      <div className="enterprise-card p-10 text-center space-y-3">
        <p className="font-bold text-navy">Warranty claim not found</p>
        <button
          onClick={() => navigate(viewMode === 'admin' ? '/admin/warranty-claims' : '/dealer/warranty-claims')}
          className={btnSecondary}
        >
          Back to Claims
        </button>
      </div>
    );
  }

  const valid = isWarrantyValid(claim.warrantyValidUntil);

  const act = (status: ClaimStatus) => {
    updateClaimStatus(claim.id, status, remarks);
    showToast(`Claim ${status}`, `Admin update saved and synced to Dealer Portal.`, status === 'Rejected' ? 'warning' : 'success');
  };

  const handleDealerReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dealerReply.trim()) return;
    submitClaimAdditionalInfo(claim.id, dealerReply.trim(), replyDoc || undefined);
    showToast('Information Submitted', 'Admin has been notified and claim moved to Under Review.');
    setDealerReply('');
    setReplyDoc('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        back={
          <button
            onClick={() => navigate(viewMode === 'admin' ? '/admin/warranty-claims' : '/dealer/warranty-claims')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-muted hover:text-navy"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Warranty Claims
          </button>
        }
        title={`Claim ${claim.id}`}
        subtitle={`${claim.productName} • Serial: ${claim.serialNumber}`}
        actions={<StatusBadge status={claim.status} className="text-xs px-3 py-1" />}
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 space-y-5">
          {/* Core Info Card */}
          <div className="enterprise-card p-5 space-y-4 text-xs">
            <h3 className="text-sm font-bold text-navy border-b border-brand-border pb-2.5">Claim &amp; Product Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <div><p className="text-brand-muted">Dealer</p><p className="font-semibold text-navy">{claim.businessName}</p><p className="text-[11px] text-brand-muted">{claim.dealerId}</p></div>
              <div><p className="text-brand-muted">Product</p><p className="font-semibold text-navy">{claim.productName}</p></div>
              <div><p className="text-brand-muted">Serial Number</p><p className="font-bold font-mono text-navy">{claim.serialNumber}</p></div>
              <div><p className="text-brand-muted">Purchase Date</p><p className="font-semibold text-navy">{formatDate(claim.purchaseDate)}</p></div>
              <div><p className="text-brand-muted">Claim Date</p><p className="font-semibold text-navy">{formatDate(claim.claimDate)}</p></div>
              <div>
                <p className="text-brand-muted">Warranty Validity</p>
                <p className={`font-bold inline-flex items-center gap-1 ${valid ? 'text-emerald-700' : 'text-red-600'}`}>
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {valid ? `Valid till ${formatDate(claim.warrantyValidUntil)}` : `Expired ${formatDate(claim.warrantyValidUntil)}`}
                </p>
              </div>
              <div><p className="text-brand-muted">Issue Category</p><p className="font-semibold text-navy">{claim.issueCategory}</p></div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-brand-border">
              <p className="text-[11px] uppercase font-bold text-brand-muted mb-1">Issue Description</p>
              <p className="text-slate-700 leading-relaxed">{claim.description}</p>
            </div>

            {claim.documentName && (
              <div className="space-y-2">
                <p className="text-[11px] uppercase font-bold text-brand-muted">Supporting Document Preview</p>
                <div className="flex items-center gap-3 p-3 rounded-xl border border-brand-border bg-white">
                  <FileText className="w-6 h-6 text-brand-blue shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-navy truncate">{claim.documentName}</p>
                    <p className="text-[11px] text-brand-muted">Uploaded demo attachment</p>
                  </div>
                </div>
                {claim.documentDataUrl && claim.documentDataUrl.startsWith('data:image') && (
                  <img src={claim.documentDataUrl} alt="Claim document" className="max-h-56 rounded-xl border border-brand-border object-contain bg-slate-50" />
                )}
              </div>
            )}

            {claim.adminRemarks && (
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200">
                <p className="text-[11px] uppercase font-bold text-brand-blue mb-1">Official Admin Remarks</p>
                <p className="text-slate-800 leading-relaxed font-medium">{claim.adminRemarks}</p>
              </div>
            )}

            {claim.additionalInfoResponse && (
              <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
                <p className="text-[11px] uppercase font-bold text-emerald-700 mb-1">Dealer Additional Information</p>
                <p className="text-slate-800 leading-relaxed">{claim.additionalInfoResponse}</p>
              </div>
            )}
          </div>

          {/* Admin Review Panel */}
          {viewMode === 'admin' && (
            <div className="enterprise-card p-5 space-y-4">
              <h3 className="text-sm font-bold text-navy">Admin Review &amp; Decision</h3>
              <div>
                <label className={labelCls}>Admin Remarks (visible immediately to Dealer)</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Enter technical review findings, replacement details, or requested documents..."
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => act('Under Review')} className={btnSecondary}>
                  <Clock className="w-4 h-4" /> Mark Under Review
                </button>
                <button onClick={() => act('Additional Information Required')} className={btnPrimary + ' bg-purple-600 hover:bg-purple-700'}>
                  <MessageSquareWarning className="w-4 h-4" /> Request Info
                </button>
                <button onClick={() => act('Approved')} className={btnSuccess}>
                  <CheckCircle2 className="w-4 h-4" /> Approve Claim
                </button>
                <button onClick={() => act('Rejected')} className={btnDanger}>
                  <XCircle className="w-4 h-4" /> Reject Claim
                </button>
                <button onClick={() => act('Resolved')} className={btnPrimary}>
                  <ShieldCheck className="w-4 h-4" /> Mark Resolved
                </button>
              </div>
            </div>
          )}

          {/* Dealer Additional Info Form */}
          {viewMode === 'dealer' && claim.status === 'Additional Information Required' && (
            <form onSubmit={handleDealerReply} className="enterprise-card p-5 space-y-4 border-purple-200 bg-purple-50/30">
              <h3 className="text-sm font-bold text-purple-900">Submit Requested Additional Information</h3>
              <div>
                <label className={labelCls}>Your Response *</label>
                <textarea
                  rows={3}
                  required
                  className={inputCls}
                  value={dealerReply}
                  onChange={(e) => setDealerReply(e.target.value)}
                  placeholder="Provide the readings, photos, or verification requested by Admin..."
                />
              </div>
              <div>
                <label className={labelCls}>Attach Updated Document (Optional)</label>
                <input
                  type="file"
                  className="text-xs"
                  onChange={(e) => setReplyDoc(e.target.files?.[0]?.name || '')}
                />
              </div>
              <button type="submit" className={btnPrimary}>
                <Send className="w-4 h-4" /> Submit to Admin
              </button>
            </form>
          )}
        </div>

        {/* Claim Timeline */}
        <div className="enterprise-card p-5 h-fit">
          <h3 className="text-sm font-bold text-navy mb-4">Claim Timeline</h3>
          <div className="space-y-4">
            {claim.timeline.map((ev, idx) => (
              <div key={ev.id} className="flex gap-3 relative">
                {idx < claim.timeline.length - 1 && (
                  <div className="absolute left-[11px] top-6 bottom-[-16px] w-0.5 bg-slate-200" />
                )}
                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 z-10 ${
                  ev.status === 'Rejected' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-brand-blue'
                }`}>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <div className="flex-1 text-xs">
                  <p className="font-bold text-navy">{ev.title}</p>
                  <p className="text-slate-600 mt-0.5">{ev.description}</p>
                  <p className="text-[10.5px] text-slate-400 mt-1">{formatDateTime(ev.timestamp)} • {ev.actor}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
