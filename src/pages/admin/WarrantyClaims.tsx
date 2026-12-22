import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { PageHeader, SearchInput, StatusBadge, EmptyState, inputCls } from '@/components/ui';
import { formatDate } from '@/utils/format';

export const WarrantyClaims: React.FC = () => {
  const { state } = useApp();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [catFilter, setCatFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.warrantyClaims.filter((c) => {
      const matchQ =
        !q ||
        c.id.toLowerCase().includes(q) ||
        c.dealerId.toLowerCase().includes(q) ||
        c.businessName.toLowerCase().includes(q) ||
        c.productName.toLowerCase().includes(q) ||
        c.serialNumber.toLowerCase().includes(q);
      const matchS = statusFilter === 'All' || c.status === statusFilter;
      const matchC = catFilter === 'All' || c.issueCategory === catFilter;
      return matchQ && matchS && matchC;
    });
  }, [state.warrantyClaims, query, statusFilter, catFilter]);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Warranty Claim Management"
        subtitle="Review dealer warranty claims, inspect serial numbers & documents, and post remarks visible immediately to Dealers."
      />

      <div className="enterprise-card p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <SearchInput value={query} onChange={setQuery} placeholder="Search claim ID, dealer, product, serial #..." />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={inputCls}>
          {['All', 'Submitted', 'Under Review', 'Additional Information Required', 'Approved', 'Rejected', 'Resolved'].map((s) => (
            <option key={s} value={s}>{s === 'All' ? 'All Claim Statuses' : s}</option>
          ))}
        </select>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} className={inputCls}>
          {['All', 'Battery Issue', 'Motor Issue', 'Controller Issue', 'Charging Issue', 'Electrical Issue', 'Physical Damage', 'Other'].map((c) => (
            <option key={c} value={c}>{c === 'All' ? 'All Issue Categories' : c}</option>
          ))}
        </select>
      </div>

      <div className="enterprise-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-brand-border text-brand-muted uppercase text-[10.5px] tracking-wider">
              <tr>
                <th className="py-3 px-4 text-left">Claim ID</th>
                <th className="py-3 px-4 text-left">Dealer</th>
                <th className="py-3 px-4 text-left">Product / Serial #</th>
                <th className="py-3 px-4 text-left">Purchase / Claim Date</th>
                <th className="py-3 px-4 text-left">Issue Category</th>
                <th className="py-3 px-4 text-left">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {filtered.length === 0 ? (
                <tr><td colSpan={7}><EmptyState title="No warranty claims match your filters" /></td></tr>
              ) : (
                filtered.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4 font-bold text-brand-blue whitespace-nowrap">
                      <button onClick={() => navigate(`/admin/warranty-claims/${c.id}`)} className="hover:underline">
                        {c.id}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-navy">{c.businessName}</p>
                      <p className="text-[11px] text-brand-muted">{c.dealerId}</p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-navy">{c.productName}</p>
                      <p className="text-[11px] text-brand-muted font-mono">{c.serialNumber}</p>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600">
                      <p>Buy: {formatDate(c.purchaseDate)}</p>
                      <p className="text-[11px] text-brand-muted">Claim: {formatDate(c.claimDate)}</p>
                    </td>
                    <td className="py-3 px-4 text-slate-700 whitespace-nowrap">{c.issueCategory}</td>
                    <td className="py-3 px-4"><StatusBadge status={c.status} /></td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => navigate(`/admin/warranty-claims/${c.id}`)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-brand-border hover:bg-blue-50 hover:text-brand-blue text-xs font-semibold transition"
                      >
                        <Eye className="w-3.5 h-3.5" /> Review
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
