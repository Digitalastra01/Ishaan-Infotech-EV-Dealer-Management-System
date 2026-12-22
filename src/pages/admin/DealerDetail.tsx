import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, MapPin, Building2, ShoppingBag, IndianRupee, Clock, CheckCircle2, ShieldAlert, ArrowLeftRight } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { KpiCard, PageHeader, StatusBadge, btnSecondary, btnPrimary } from '@/components/ui';
import { formatDate, formatDateTime, formatINR, formatINRCompact } from '@/utils/format';

export const DealerDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, setDealerStatus, setActiveDealer, switchRole } = useApp();
  const { showToast } = useToast();

  const dealer = state.dealers.find((d) => d.id === id);
  if (!dealer) {
    return (
      <div className="enterprise-card p-10 text-center space-y-3">
        <p className="text-base font-bold text-navy">Dealer not found</p>
        <button onClick={() => navigate('/admin/dealers')} className={btnSecondary}>Back to Dealers</button>
      </div>
    );
  }

  const orders = state.orders.filter((o) => o.dealerId === dealer.id);
  const claims = state.warrantyClaims.filter((c) => c.dealerId === dealer.id);
  const activities = state.activityLog.filter((a) => a.dealerId === dealer.id);
  const totalPurchases = orders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.totalAmount, 0);
  const pendingOrders = orders.filter((o) => o.status === 'Pending' || o.status === 'Approved').length;
  const completedOrders = orders.filter((o) => o.status === 'Delivered').length;

  const openAsDealer = () => {
    setActiveDealer(dealer.id);
    switchRole('dealer');
    showToast(`Viewing as ${dealer.businessName}`, `Switched to Dealer Portal (${dealer.id})`, 'info');
    navigate('/dealer/dashboard');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        back={
          <button
            onClick={() => navigate('/admin/dealers')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-muted hover:text-navy"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dealer Management
          </button>
        }
        title={dealer.businessName}
        subtitle={`${dealer.id} • ${dealer.dealerType} • Territory: ${dealer.territory}`}
        actions={
          <>
            <StatusBadge status={dealer.status} className="px-3 py-1 text-xs" />
            <button onClick={openAsDealer} className={btnPrimary}>
              <ArrowLeftRight className="w-4 h-4" /> Open Dealer Portal
            </button>
            <button
              onClick={() => {
                const next = dealer.status === 'Active' ? 'Suspended' : 'Active';
                setDealerStatus(dealer.id, next);
                showToast('Status Updated', `${dealer.businessName} is now ${next}.`, next === 'Active' ? 'success' : 'warning');
              }}
              className={btnSecondary}
            >
              {dealer.status === 'Active' ? 'Suspend Dealer' : 'Activate Dealer'}
            </button>
          </>
        }
      />

      {/* Performance KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard title="Total Orders" value={orders.length} icon={<ShoppingBag className="w-5 h-5" />} accent="blue" />
        <KpiCard title="Total Purchases" value={formatINRCompact(totalPurchases)} subtitle={formatINR(totalPurchases)} icon={<IndianRupee className="w-5 h-5" />} accent="green" />
        <KpiCard title="Pending Orders" value={pendingOrders} icon={<Clock className="w-5 h-5" />} accent="amber" />
        <KpiCard title="Completed Orders" value={completedOrders} icon={<CheckCircle2 className="w-5 h-5" />} accent="indigo" />
        <KpiCard title="Warranty Claims" value={claims.length} icon={<ShieldAlert className="w-5 h-5" />} accent="red" />
      </div>

      {/* Business & Contact Details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="enterprise-card p-5 space-y-4">
          <h3 className="text-sm font-bold text-navy border-b border-brand-border pb-2.5">Business &amp; Contact Information</h3>
          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <Building2 className="w-4 h-4 text-brand-muted shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-navy">{dealer.contactPerson}</p>
                <p className="text-brand-muted">GST: {dealer.gstNumber || 'Not Provided'}</p>
                <p className="text-brand-muted">Joined: {formatDate(dealer.joinedDate)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-brand-muted shrink-0" />
              <span className="text-slate-700">{dealer.email}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-brand-muted shrink-0" />
              <span className="text-slate-700">{dealer.mobile}{dealer.alternateNumber ? ` / ${dealer.alternateNumber}` : ''}</span>
            </div>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-brand-muted shrink-0 mt-0.5" />
              <span className="text-slate-700">{dealer.address}, {dealer.city}, {dealer.state} – {dealer.pinCode}</span>
            </div>
            <div className="pt-2 border-t border-brand-border flex justify-between">
              <span className="text-brand-muted">Approved Credit Limit</span>
              <span className="font-bold text-navy">{formatINR(dealer.creditLimit || 0)}</span>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="enterprise-card overflow-hidden lg:col-span-2">
          <div className="px-5 py-3.5 border-b border-brand-border">
            <h3 className="text-sm font-bold text-navy">Recent Orders &amp; Transactions</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-brand-muted uppercase text-[10.5px]">
                <tr>
                  <th className="py-2.5 px-4 text-left">Order ID</th>
                  <th className="py-2.5 px-4 text-left">Date</th>
                  <th className="py-2.5 px-4 text-center">Qty</th>
                  <th className="py-2.5 px-4 text-right">Amount</th>
                  <th className="py-2.5 px-4 text-left">Payment</th>
                  <th className="py-2.5 px-4 text-left">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {orders.length === 0 ? (
                  <tr><td colSpan={6} className="p-6 text-center text-brand-muted">No orders placed yet.</td></tr>
                ) : (
                  orders.map((o) => (
                    <tr
                      key={o.id}
                      onClick={() => navigate(`/admin/orders/${o.id}`)}
                      className="hover:bg-slate-50 cursor-pointer"
                    >
                      <td className="py-2.5 px-4 font-semibold text-brand-blue">{o.id}</td>
                      <td className="py-2.5 px-4 text-slate-600">{formatDate(o.orderDate)}</td>
                      <td className="py-2.5 px-4 text-center">{o.totalQuantity}</td>
                      <td className="py-2.5 px-4 text-right font-semibold">{formatINR(o.totalAmount)}</td>
                      <td className="py-2.5 px-4"><StatusBadge status={o.paymentStatus} /></td>
                      <td className="py-2.5 px-4"><StatusBadge status={o.status} /></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Warranty Claims & Activity History */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="enterprise-card overflow-hidden">
          <div className="px-5 py-3.5 border-b border-brand-border">
            <h3 className="text-sm font-bold text-navy">Warranty Claims</h3>
          </div>
          <div className="divide-y divide-brand-border">
            {claims.length === 0 ? (
              <p className="p-6 text-xs text-brand-muted text-center">No warranty claims filed by this dealer.</p>
            ) : (
              claims.map((c) => (
                <button
                  key={c.id}
                  onClick={() => navigate(`/admin/warranty-claims/${c.id}`)}
                  className="w-full px-5 py-3 flex items-center justify-between text-left hover:bg-slate-50"
                >
                  <div>
                    <p className="text-xs font-semibold text-navy">{c.id} – {c.productName}</p>
                    <p className="text-[11px] text-brand-muted">{c.issueCategory} • {formatDate(c.claimDate)}</p>
                  </div>
                  <StatusBadge status={c.status} />
                </button>
              ))
            )}
          </div>
        </div>

        <div className="enterprise-card overflow-hidden">
          <div className="px-5 py-3.5 border-b border-brand-border">
            <h3 className="text-sm font-bold text-navy">Activity History</h3>
          </div>
          <div className="divide-y divide-brand-border">
            {activities.length === 0 ? (
              <p className="p-6 text-xs text-brand-muted text-center">No recent activity logged.</p>
            ) : (
              activities.map((a) => (
                <div key={a.id} className="px-5 py-3 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="font-semibold text-navy">{a.title}</span>
                    <span className="text-[10.5px] text-brand-muted">{formatDateTime(a.timestamp)}</span>
                  </div>
                  <p className="text-slate-600 mt-0.5">{a.description}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
