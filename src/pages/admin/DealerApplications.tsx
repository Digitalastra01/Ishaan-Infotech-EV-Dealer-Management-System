import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, CheckCircle2, XCircle, MessageSquareWarning } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { DealerApplication } from '@/types';
import {
  PageHeader,
  SearchInput,
  StatusBadge,
  Modal,
  EmptyState,
  btnSuccess,
  btnDanger,
  btnSecondary,
  btnPrimary,
  inputCls,
  labelCls,
} from '@/components/ui';
import { formatDate } from '@/utils/format';

export const DealerApplications: React.FC = () => {
  const {
    state,
    approveApplication,
    rejectApplication,
    requestApplicationInfo,
    addApplicationRemark,
  } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState<DealerApplication | null>(null);
  const [remarks, setRemarks] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.applications.filter((a) => {
      const matchQ =
        !q ||
        a.id.toLowerCase().includes(q) ||
        a.applicantName.toLowerCase().includes(q) ||
        a.businessName.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q);
      const matchS = statusFilter === 'All' || a.status === statusFilter;
      return matchQ && matchS;
    });
  }, [state.applications, query, statusFilter]);

  const openDetail = (app: DealerApplication) => {
    setSelected(app);
    setRemarks(app.adminRemarks || '');
  };

  const handleApprove = (app: DealerApplication) => {
    const created = approveApplication(app.id, remarks || undefined);
    if (created) {
      showToast(
        'Application Approved!',
        `Dealer ${created.businessName} auto-created with ID ${created.id} and activated.`,
        'success'
      );
      setSelected(null);
    }
  };

  const handleReject = (app: DealerApplication) => {
    if (!remarks.trim()) {
      showToast('Remarks Required', 'Please enter a rejection reason before rejecting.', 'warning');
      return;
    }
    rejectApplication(app.id, remarks.trim());
    showToast('Application Rejected', `${app.businessName} has been marked as Rejected.`, 'warning');
    setSelected(null);
  };

  const handleRequestInfo = (app: DealerApplication) => {
    if (!remarks.trim()) {
      showToast('Remarks Required', 'Specify what additional information is needed.', 'warning');
      return;
    }
    requestApplicationInfo(app.id, remarks.trim());
    showToast('Info Requested', `Follow-up sent to ${app.applicantName}.`, 'info');
    setSelected(null);
  };

  const counts = {
    pending: state.applications.filter((a) => a.status === 'Pending').length,
    review: state.applications.filter((a) => a.status === 'Under Review').length,
    approved: state.applications.filter((a) => a.status === 'Approved').length,
    rejected: state.applications.filter((a) => a.status === 'Rejected').length,
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Dealer Applications"
        subtitle="Review incoming dealership requests. Approving an application automatically creates an active dealer account."
      />

      {/* Quick status counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Pending Review', val: counts.pending, cls: 'text-amber-600' },
          { label: 'Under Review', val: counts.review, cls: 'text-brand-blue' },
          { label: 'Approved', val: counts.approved, cls: 'text-emerald-600' },
          { label: 'Rejected', val: counts.rejected, cls: 'text-red-600' },
        ].map((c) => (
          <div key={c.label} className="enterprise-card px-4 py-3.5">
            <p className="text-[11px] font-semibold uppercase text-brand-muted">{c.label}</p>
            <p className={`text-2xl font-bold mt-1 ${c.cls}`}>{c.val}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="enterprise-card p-4 flex flex-col sm:flex-row gap-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Search application ID, applicant, business, city..." className="flex-1" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${inputCls} sm:w-52`}>
          {['All', 'Pending', 'Under Review', 'Info Requested', 'Approved', 'Rejected'].map((s) => (
            <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>
          ))}
        </select>
      </div>

      {/* Applications Table */}
      <div className="enterprise-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-brand-border text-brand-muted uppercase text-[10.5px] tracking-wider">
              <tr>
                <th className="py-3 px-4 text-left">Application ID</th>
                <th className="py-3 px-4 text-left">Applicant / Business</th>
                <th className="py-3 px-4 text-left">City / State</th>
                <th className="py-3 px-4 text-left">Contact</th>
                <th className="py-3 px-4 text-left">Applied On</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {filtered.length === 0 ? (
                <tr><td colSpan={7}><EmptyState title="No applications found" /></td></tr>
              ) : (
                filtered.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4 font-bold text-brand-blue whitespace-nowrap">{app.id}</td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-navy">{app.businessName}</p>
                      <p className="text-[11px] text-brand-muted">{app.applicantName} • {app.dealerType}</p>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <p className="text-navy font-medium">{app.city}</p>
                      <p className="text-[11px] text-brand-muted">{app.state}</p>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <p className="text-slate-700">{app.mobile}</p>
                      <p className="text-[11px] text-brand-muted">{app.email}</p>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600">{formatDate(app.applicationDate)}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={app.status} />
                      {app.createdDealerId && (
                        <button
                          onClick={() => navigate(`/admin/dealers/${app.createdDealerId}`)}
                          className="block text-[10.5px] font-semibold text-brand-blue hover:underline mt-0.5"
                        >
                          → {app.createdDealerId}
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button onClick={() => openDetail(app)} className={btnSecondary + ' py-1 px-2.5 text-xs'}>
                          <Eye className="w-3.5 h-3.5" /> Review
                        </button>
                        {app.status !== 'Approved' && app.status !== 'Rejected' && (
                          <button
                            onClick={() => {
                              const created = approveApplication(app.id);
                              if (created) {
                                showToast(
                                  'Dealer Created & Activated',
                                  `${created.businessName} approved as ${created.id}.`,
                                  'success'
                                );
                              }
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review Modal */}
      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `Review Application: ${selected.id}` : ''}
        subtitle={selected?.businessName}
        size="lg"
        footer={
          selected && selected.status !== 'Approved' ? (
            <div className="flex flex-wrap items-center justify-between w-full gap-2">
              <button
                onClick={() => {
                  addApplicationRemark(selected.id, remarks);
                  showToast('Remarks Saved', 'Admin note updated.');
                }}
                className={btnSecondary}
              >
                Save Remarks
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={() => handleRequestInfo(selected)} className={btnPrimary + ' bg-purple-600 hover:bg-purple-700'}>
                  <MessageSquareWarning className="w-4 h-4" /> Request Info
                </button>
                <button onClick={() => handleReject(selected)} className={btnDanger}>
                  <XCircle className="w-4 h-4" /> Reject
                </button>
                <button onClick={() => handleApprove(selected)} className={btnSuccess}>
                  <CheckCircle2 className="w-4 h-4" /> Approve &amp; Create Dealer
                </button>
              </div>
            </div>
          ) : (
            <button onClick={() => setSelected(null)} className={btnSecondary}>Close</button>
          )
        }
      >
        {selected && (
          <div className="space-y-5 text-xs">
            <div className="flex items-center justify-between">
              <StatusBadge status={selected.status} className="text-xs px-3 py-1" />
              <span className="text-brand-muted">Applied on {formatDate(selected.applicationDate)}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-brand-border">
              <div><p className="text-brand-muted">Applicant Name</p><p className="font-semibold text-navy">{selected.applicantName}</p></div>
              <div><p className="text-brand-muted">Business Name</p><p className="font-semibold text-navy">{selected.businessName}</p></div>
              <div><p className="text-brand-muted">Email</p><p className="font-semibold text-navy">{selected.email}</p></div>
              <div><p className="text-brand-muted">Mobile</p><p className="font-semibold text-navy">{selected.mobile}</p></div>
              <div><p className="text-brand-muted">Dealer Type</p><p className="font-semibold text-navy">{selected.dealerType}</p></div>
              <div><p className="text-brand-muted">Territory</p><p className="font-semibold text-navy">{selected.territory}</p></div>
              <div><p className="text-brand-muted">Showroom Area</p><p className="font-semibold text-navy">{selected.showroomAreaSqFt.toLocaleString('en-IN')} sq. ft.</p></div>
              <div><p className="text-brand-muted">Investment Capacity</p><p className="font-semibold text-navy">{selected.investmentCapacity}</p></div>
              <div><p className="text-brand-muted">EV / Auto Experience</p><p className="font-semibold text-navy">{selected.experienceYears} years</p></div>
              <div><p className="text-brand-muted">GST Number</p><p className="font-semibold text-navy">{selected.gstNumber}</p></div>
              <div className="sm:col-span-2"><p className="text-brand-muted">Address</p><p className="font-semibold text-navy">{selected.address}, {selected.city}, {selected.state} – {selected.pinCode}</p></div>
            </div>

            {selected.createdDealerId && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between">
                <span>Dealer account automatically created: <strong>{selected.createdDealerId}</strong></span>
                <button
                  onClick={() => navigate(`/admin/dealers/${selected.createdDealerId}`)}
                  className="underline font-semibold"
                >
                  View Dealer
                </button>
              </div>
            )}

            <div>
              <label className={labelCls}>Admin Remarks</label>
              <textarea
                rows={3}
                className={inputCls}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Enter verification notes, requested documents, or rejection reason..."
                disabled={selected.status === 'Approved'}
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
