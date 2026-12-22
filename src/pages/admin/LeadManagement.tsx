import React, { useMemo, useState } from 'react';
import { Plus, LayoutGrid, List, Edit2, Trash2, Calendar, MessageSquare, ArrowRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { Lead, LeadStatus } from '@/types';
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
import { formatDate, formatDateTime, formatINRCompact } from '@/utils/format';

const STAGES: LeadStatus[] = ['New', 'Contacted', 'Meeting Scheduled', 'Negotiation', 'Converted', 'Lost'];
const EXECS = ['Neha Sharma', 'Raghav Menon', 'Kavita Rao', 'Amit Kulkarni'];

const EMPTY_LEAD: Omit<Lead, 'id' | 'createdDate' | 'notes'> = {
  businessName: '',
  contactPerson: '',
  city: '',
  state: '',
  mobile: '',
  email: '',
  source: 'EV Expo 2026',
  assignedExec: 'Neha Sharma',
  status: 'New',
  estimatedValue: 1000000,
  nextFollowUpDate: new Date().toISOString().split('T')[0],
};

export const LeadManagement: React.FC = () => {
  const { state, addLead, updateLead, deleteLead, addLeadNote, updateLeadStatus } = useApp();
  const { showToast } = useToast();

  const [view, setView] = useState<'table' | 'kanban'>('kanban');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_LEAD);

  const [detailLead, setDetailLead] = useState<Lead | null>(null);
  const [newNote, setNewNote] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.leads.filter((l) => {
      const matchQ =
        !q ||
        l.id.toLowerCase().includes(q) ||
        l.businessName.toLowerCase().includes(q) ||
        l.contactPerson.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q);
      const matchS = statusFilter === 'All' || l.status === statusFilter;
      return matchQ && matchS;
    });
  }, [state.leads, query, statusFilter]);

  const activeDetail = detailLead ? state.leads.find((l) => l.id === detailLead.id) || null : null;

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_LEAD);
    setModalOpen(true);
  };

  const openEdit = (l: Lead) => {
    setEditingId(l.id);
    setForm({
      businessName: l.businessName,
      contactPerson: l.contactPerson,
      city: l.city,
      state: l.state,
      mobile: l.mobile,
      email: l.email,
      source: l.source,
      assignedExec: l.assignedExec,
      status: l.status,
      estimatedValue: l.estimatedValue,
      nextFollowUpDate: l.nextFollowUpDate,
    });
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateLead(editingId, form);
      showToast('Lead Updated', `${form.businessName} saved.`);
    } else {
      const created = addLead(form);
      showToast('Lead Added', `${created.businessName} (${created.id}) added to pipeline.`);
    }
    setModalOpen(false);
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDetail || !newNote.trim()) return;
    addLeadNote(activeDetail.id, newNote.trim());
    setNewNote('');
    showToast('Note Added', 'Follow-up note recorded in lead history.');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Lead Management & CRM"
        subtitle="Track EV dealership acquisition pipeline from exhibition leads to onboarding."
        actions={
          <>
            <div className="flex bg-slate-200/70 p-1 rounded-lg">
              <button
                onClick={() => setView('kanban')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition ${view === 'kanban' ? 'bg-white text-navy shadow-sm' : 'text-slate-600'}`}
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Kanban
              </button>
              <button
                onClick={() => setView('table')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition ${view === 'table' ? 'bg-white text-navy shadow-sm' : 'text-slate-600'}`}
              >
                <List className="w-3.5 h-3.5" /> Table
              </button>
            </div>
            <button onClick={openAdd} className={btnPrimary}>
              <Plus className="w-4 h-4" /> Add Lead
            </button>
          </>
        }
      />

      <div className="enterprise-card p-4 flex flex-col sm:flex-row gap-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Search business, contact, city, lead ID..." className="flex-1" />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${inputCls} sm:w-52`}>
          <option value="All">All Pipeline Stages</option>
          {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {view === 'kanban' ? (
        <div className="overflow-x-auto pb-3">
          <div className="grid grid-flow-col auto-cols-[270px] gap-4">
            {STAGES.map((stage) => {
              const items = filtered.filter((l) => l.status === stage);
              const nextStage = STAGES[STAGES.indexOf(stage) + 1];
              return (
                <div key={stage} className="bg-slate-100/80 border border-brand-border rounded-xl p-3 flex flex-col gap-2.5 min-h-[340px]">
                  <div className="flex items-center justify-between px-1 pb-1">
                    <StatusBadge status={stage} />
                    <span className="text-xs font-bold text-slate-600">{items.length}</span>
                  </div>
                  {items.map((lead) => (
                    <div
                      key={lead.id}
                      onClick={() => setDetailLead(lead)}
                      className="bg-white border border-brand-border rounded-xl p-3.5 shadow-sm hover:shadow-md hover:border-brand-blue/40 cursor-pointer transition space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold text-navy leading-snug">{lead.businessName}</p>
                        <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                          {formatINRCompact(lead.estimatedValue)}
                        </span>
                      </div>
                      <p className="text-[11px] text-brand-muted">{lead.contactPerson} • {lead.city}</p>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[10.5px] text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> {formatDate(lead.nextFollowUpDate)}
                        </span>
                        {nextStage && stage !== 'Converted' && stage !== 'Lost' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              updateLeadStatus(lead.id, nextStage);
                              showToast('Stage Updated', `${lead.businessName} → ${nextStage}`);
                            }}
                            className="inline-flex items-center gap-0.5 text-brand-blue font-semibold hover:underline"
                            title={`Move to ${nextStage}`}
                          >
                            Next <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {items.length === 0 && (
                    <div className="flex-1 flex items-center justify-center text-[11px] text-slate-400">
                      No leads in stage
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="enterprise-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 border-b border-brand-border text-brand-muted uppercase text-[10.5px]">
                <tr>
                  <th className="py-3 px-4 text-left">Lead ID</th>
                  <th className="py-3 px-4 text-left">Business / Contact</th>
                  <th className="py-3 px-4 text-left">City / Source</th>
                  <th className="py-3 px-4 text-left">Assigned Exec</th>
                  <th className="py-3 px-4 text-left">Follow-up</th>
                  <th className="py-3 px-4 text-right">Est. Value</th>
                  <th className="py-3 px-4 text-left">Stage</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {filtered.length === 0 ? (
                  <tr><td colSpan={8}><EmptyState title="No leads found" /></td></tr>
                ) : (
                  filtered.map((l) => (
                    <tr key={l.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-bold text-brand-blue">{l.id}</td>
                      <td className="py-3 px-4">
                        <button onClick={() => setDetailLead(l)} className="font-semibold text-navy hover:text-brand-blue text-left">
                          {l.businessName}
                        </button>
                        <p className="text-[11px] text-brand-muted">{l.contactPerson} • {l.mobile}</p>
                      </td>
                      <td className="py-3 px-4"><p className="text-navy">{l.city}, {l.state}</p><p className="text-[11px] text-brand-muted">{l.source}</p></td>
                      <td className="py-3 px-4 text-slate-700">{l.assignedExec}</td>
                      <td className="py-3 px-4 whitespace-nowrap text-slate-600">{formatDate(l.nextFollowUpDate)}</td>
                      <td className="py-3 px-4 text-right font-semibold text-navy">{formatINRCompact(l.estimatedValue)}</td>
                      <td className="py-3 px-4"><StatusBadge status={l.status} /></td>
                      <td className="py-3 px-4">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => setDetailLead(l)} className="p-1.5 rounded hover:bg-blue-50 text-brand-blue" title="Notes & History">
                            <MessageSquare className="w-4 h-4" />
                          </button>
                          <button onClick={() => openEdit(l)} className="p-1.5 rounded hover:bg-slate-100 text-slate-600" title="Edit">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button onClick={() => setDeleteTarget(l)} className="p-1.5 rounded hover:bg-red-50 text-red-600" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Lead Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? `Edit Lead (${editingId})` : 'Add New Lead'}
        size="lg"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className={btnSecondary}>Cancel</button>
            <button form="lead-form" type="submit" className={btnPrimary}>{editingId ? 'Save Lead' : 'Create Lead'}</button>
          </>
        }
      >
        <form id="lead-form" onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div><label className={labelCls}>Business Name *</label><input required className={inputCls} value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} /></div>
          <div><label className={labelCls}>Contact Person *</label><input required className={inputCls} value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} /></div>
          <div><label className={labelCls}>City *</label><input required className={inputCls} value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></div>
          <div><label className={labelCls}>State *</label><input required className={inputCls} value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} /></div>
          <div><label className={labelCls}>Mobile *</label><input required className={inputCls} value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></div>
          <div><label className={labelCls}>Email *</label><input type="email" required className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div>
            <label className={labelCls}>Lead Source</label>
            <select className={inputCls} value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value as Lead['source'] })}>
              {['EV Expo 2026', 'Website Inquiry', 'Dealer Referral', 'Cold Outreach', 'IndiaMART', 'LinkedIn'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Assigned Sales Executive</label>
            <select className={inputCls} value={form.assignedExec} onChange={(e) => setForm({ ...form, assignedExec: e.target.value })}>
              {EXECS.map((ex) => <option key={ex}>{ex}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Pipeline Stage</label>
            <select className={inputCls} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as LeadStatus })}>
              {STAGES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Next Follow-up Date</label>
            <input type="date" className={inputCls} value={form.nextFollowUpDate} onChange={(e) => setForm({ ...form, nextFollowUpDate: e.target.value })} />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Estimated Deal Value (INR)</label>
            <input type="number" min={0} className={inputCls} value={form.estimatedValue} onChange={(e) => setForm({ ...form, estimatedValue: Number(e.target.value) })} />
          </div>
        </form>
      </Modal>

      {/* Lead Detail & Notes Modal */}
      <Modal
        open={!!activeDetail}
        onClose={() => setDetailLead(null)}
        title={activeDetail?.businessName || ''}
        subtitle={activeDetail ? `${activeDetail.id} • ${activeDetail.contactPerson} • ${activeDetail.city}, ${activeDetail.state}` : ''}
        size="lg"
        footer={<button onClick={() => setDetailLead(null)} className={btnSecondary}>Close</button>}
      >
        {activeDetail && (
          <div className="space-y-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 rounded-xl border border-brand-border">
              <div className="flex items-center gap-2">
                <span className="text-brand-muted font-semibold">Stage:</span>
                <select
                  className="px-2.5 py-1 rounded-lg border border-brand-border bg-white font-semibold text-navy"
                  value={activeDetail.status}
                  onChange={(e) => {
                    updateLeadStatus(activeDetail.id, e.target.value as LeadStatus);
                    showToast('Stage Updated', `${activeDetail.businessName} → ${e.target.value}`);
                  }}
                >
                  {STAGES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => { setDetailLead(null); openEdit(activeDetail); }} className={btnSecondary + ' py-1 px-2.5 text-xs'}>
                  <Edit2 className="w-3.5 h-3.5" /> Edit
                </button>
                <button onClick={() => { setDetailLead(null); setDeleteTarget(activeDetail); }} className="px-2.5 py-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 font-semibold">
                  Delete
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div><p className="text-brand-muted">Source</p><p className="font-semibold text-navy">{activeDetail.source}</p></div>
              <div><p className="text-brand-muted">Executive</p><p className="font-semibold text-navy">{activeDetail.assignedExec}</p></div>
              <div><p className="text-brand-muted">Est. Value</p><p className="font-semibold text-emerald-700">{formatINRCompact(activeDetail.estimatedValue)}</p></div>
              <div><p className="text-brand-muted">Next Follow-up</p><p className="font-semibold text-navy">{formatDate(activeDetail.nextFollowUpDate)}</p></div>
            </div>

            <form onSubmit={handleAddNote} className="flex gap-2">
              <input
                className={inputCls}
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Add a follow-up call note or meeting summary..."
              />
              <button type="submit" className={btnPrimary + ' shrink-0'}>Add Note</button>
            </form>

            <div className="space-y-2.5 max-h-60 overflow-y-auto">
              {activeDetail.notes.length === 0 ? (
                <p className="text-center text-brand-muted py-4">No follow-up notes yet.</p>
              ) : (
                activeDetail.notes.map((n) => (
                  <div key={n.id} className="p-3 rounded-lg bg-slate-50 border border-brand-border">
                    <p className="text-slate-800">{n.text}</p>
                    <p className="text-[10.5px] text-brand-muted mt-1">{n.author} • {formatDateTime(n.timestamp)}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteLead(deleteTarget.id);
            showToast('Lead Deleted', `${deleteTarget.businessName} removed.`, 'warning');
          }
        }}
        title="Delete Lead"
        message={`Remove lead "${deleteTarget?.businessName}" (${deleteTarget?.id}) from the CRM pipeline?`}
        confirmLabel="Delete Lead"
      />
    </div>
  );
};
