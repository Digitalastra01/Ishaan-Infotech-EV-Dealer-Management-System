import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Store,
  LogOut,
  RotateCcw,
  RefreshCw,
  UserPlus,
  ShoppingBag,
  ShieldAlert,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { PageHeader, ConfirmDialog, btnPrimary, btnSecondary, btnDanger } from '@/components/ui';

export const DemoControlCenter: React.FC = () => {
  const {
    state,
    switchRole,
    logout,
    resetDemoData,
    loadSampleApplication,
    loadSampleOrder,
    loadSampleClaim,
    setActiveDealer,
  } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [resetOpen, setResetOpen] = useState(false);

  const scenarios = [
    'Open Admin Portal → Dealer Applications → Approve a pending application → Verify new dealer auto-created & KPI updates.',
    'Switch to Dealer Portal → Browse Products → Add products to cart → Place order → Note generated Order ID.',
    'Switch to Admin Portal → Open Orders → Approve the newly created order → Mark as Dispatched with tracking number.',
    'Switch to Dealer Portal → Open My Orders → Verify updated status, courier tracking & order timeline.',
    'Submit a new Warranty Claim from Dealer Portal with serial number & issue description.',
    'Switch to Admin Portal → Open Warranty Claims → Review claim → Add remarks → Approve claim.',
    'Switch to Dealer Portal → Open Warranty Claims → Show updated claim status & Admin remarks live.',
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Demo Control Center"
        subtitle="Built specifically for live EV industry exhibitions and executive walkthroughs."
        actions={
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            DEMO ENVIRONMENT – SAMPLE BUSINESS DATA
          </span>
        }
      />

      {/* Current Session Snapshot */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        {[
          { label: 'Dealers', val: state.dealers.length },
          { label: 'Applications', val: state.applications.length },
          { label: 'Products', val: state.products.length },
          { label: 'Orders', val: state.orders.length },
          { label: 'Claims', val: state.warrantyClaims.length },
          { label: 'CRM Leads', val: state.leads.length },
        ].map((s) => (
          <div key={s.label} className="enterprise-card px-4 py-3 text-center">
            <p className="text-[11px] font-semibold text-brand-muted uppercase">{s.label}</p>
            <p className="text-xl font-bold text-navy mt-0.5">{s.val}</p>
          </div>
        ))}
      </div>

      {/* Portal Switching & Data Seeding Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="enterprise-card p-5 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-brand-blue flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-navy">Switch to Admin Portal</h3>
          <p className="text-xs text-brand-muted">Jump directly to Company HQ dashboard and full network controls.</p>
          <button
            onClick={() => { switchRole('admin'); navigate('/admin/dashboard'); }}
            className={btnPrimary + ' w-full'}
          >
            Open Admin Dashboard
          </button>
        </div>

        <div className="enterprise-card p-5 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Store className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-navy">Switch to Dealer Portal</h3>
          <p className="text-xs text-brand-muted">Switch immediately into the active Dealer account without signing out.</p>
          <div className="flex gap-2">
            <select
              value={state.auth.currentDealerId}
              onChange={(e) => setActiveDealer(e.target.value)}
              className="flex-1 px-2.5 py-2 text-xs border border-brand-border rounded-lg bg-white"
            >
              {state.dealers.slice(0, 10).map((d) => (
                <option key={d.id} value={d.id}>{d.id} – {d.city}</option>
              ))}
            </select>
            <button
              onClick={() => {
                switchRole('dealer');
                showToast('Dealer Portal Active', `Viewing ${state.auth.currentDealerId}`, 'info');
                navigate('/dealer/dashboard');
              }}
              className={btnPrimary + ' bg-emerald-600 hover:bg-emerald-700 shrink-0'}
            >
              Open
            </button>
          </div>
        </div>

        <div className="enterprise-card p-5 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-navy flex items-center justify-center">
            <LogOut className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-navy">Return to Login Screen</h3>
          <p className="text-xs text-brand-muted">Showcase the branded login screen with demo credentials to new visitors.</p>
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className={btnSecondary + ' w-full'}
          >
            Go to Login Screen
          </button>
        </div>

        <div className="enterprise-card p-5 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <UserPlus className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-navy">Load Sample Dealer Application</h3>
          <p className="text-xs text-brand-muted">Inject a fresh pending dealership application from Mysuru into the queue.</p>
          <button
            onClick={() => {
              const app = loadSampleApplication();
              showToast('Application Loaded', `${app.businessName} (${app.id}) ready for review.`);
            }}
            className={btnSecondary + ' w-full'}
          >
            Inject Sample Application
          </button>
        </div>

        <div className="enterprise-card p-5 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-navy">Load Sample Order</h3>
          <p className="text-xs text-brand-muted">Create a new Pending order for DEALER001 and automatically deduct stock.</p>
          <button
            onClick={() => {
              const ord = loadSampleOrder();
              if (ord) showToast('Sample Order Created', `${ord.id} created & stock deducted.`);
              else showToast('Insufficient Stock', 'Restock products before generating sample order.', 'warning');
            }}
            className={btnSecondary + ' w-full'}
          >
            Inject Sample Order
          </button>
        </div>

        <div className="enterprise-card p-5 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-navy">Load Sample Warranty Claim</h3>
          <p className="text-xs text-brand-muted">Add a submitted battery warranty claim for instant admin review testing.</p>
          <button
            onClick={() => {
              const c = loadSampleClaim();
              showToast('Sample Claim Created', `${c.id} added to Warranty Claims.`);
            }}
            className={btnSecondary + ' w-full'}
          >
            Inject Sample Claim
          </button>
        </div>
      </div>

      {/* Reset Dataset Card */}
      <div className="enterprise-card p-5 border-red-200 bg-red-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-red-100 text-red-600 shrink-0">
            <RotateCcw className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-navy">Reset Demo Data / Restore Initial Dataset</h3>
            <p className="text-xs text-slate-600 mt-0.5">
              Wipes all local browser modifications and restores the clean 16-dealer, 22-order, 14-product, 14-claim exhibition dataset.
            </p>
          </div>
        </div>
        <div className="flex gap-2 shrink-0">
          <button onClick={() => setResetOpen(true)} className={btnSecondary}>
            <RefreshCw className="w-4 h-4" /> Restore Initial Dataset
          </button>
          <button onClick={() => setResetOpen(true)} className={btnDanger}>
            <RotateCcw className="w-4 h-4" /> Reset Demo Data
          </button>
        </div>
      </div>

      {/* Live Demo Instructions */}
      <div className="enterprise-card p-6 space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-brand-blue" />
          <h3 className="text-sm font-bold text-navy">Live Expo Demonstration Script (7 End-to-End Scenarios)</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {scenarios.map((sc, i) => (
            <div key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-brand-border text-xs">
              <span className="w-6 h-6 rounded-full bg-navy text-white text-[11px] font-bold flex items-center justify-center shrink-0">
                {i + 1}
              </span>
              <p className="text-slate-700 leading-relaxed pt-0.5">{sc}</p>
            </div>
          ))}
        </div>
        <p className="text-[11px] text-brand-muted flex items-center gap-1.5 pt-2 border-t border-brand-border">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          Frontend-only demo: no real payment processing, live vehicle GPS tracking, SMS/WhatsApp, or hardware telemetry is connected.
        </p>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
          showToast('Dataset Restored', 'All demo data has been reset to its initial state.', 'info');
        }}
        title="Reset & Restore Initial Dataset?"
        message="All dealers added, orders placed, claims updated, and inventory changes in this browser will be reset back to the default sample data."
        confirmLabel="Yes, Restore Dataset"
      />
    </div>
  );
};
