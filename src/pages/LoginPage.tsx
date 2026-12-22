import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { useToast } from '@/context/ToastContext';
import { BrandLogo } from '@/components/Logo';
import { ShieldCheck, Store, ArrowRight, CheckCircle2, BatteryCharging, BarChart3, Wrench, Info } from 'lucide-react';
import { Role } from '@/types';
import { inputCls, labelCls } from '@/components/ui';

export const LoginPage: React.FC = () => {
  const { login, state } = useApp();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<Role>('admin');
  const [adminEmail, setAdminEmail] = useState('admin@evcompany.com');
  const [adminPassword, setAdminPassword] = useState('admin123');
  const [dealerId, setDealerId] = useState('DEALER001');
  const [dealerPassword, setDealerPassword] = useState('demo123');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (activeTab === 'admin') {
      if (adminEmail.trim().toLowerCase() === 'admin@evcompany.com' && adminPassword === 'admin123') {
        login('admin');
        showToast('Welcome to Admin Portal', 'Logged in as Super Admin (Demo Mode)', 'success');
        navigate('/admin/dashboard');
      } else {
        setError('Invalid demo admin credentials. Use admin@evcompany.com / admin123.');
      }
    } else {
      const normalized = dealerId.trim().toUpperCase();
      const matched = state.dealers.find((d) => d.id.toUpperCase() === normalized);
      if (matched && dealerPassword === 'demo123') {
        login('dealer', matched.id);
        showToast(`Welcome, ${matched.businessName}`, `Signed into Dealer Portal as ${matched.id}`, 'success');
        navigate('/dealer/dashboard');
      } else if (!matched && normalized === 'DEALER001' && dealerPassword === 'demo123') {
        login('dealer', 'DEALER001');
        navigate('/dealer/dashboard');
      } else {
        setError('Invalid demo dealer credentials. Use DEALER001 / demo123 (or any existing Dealer ID with demo123).');
      }
    }
  };

  const quickLogin = (role: Role) => {
    if (role === 'admin') {
      login('admin');
      showToast('Admin Portal Launched', 'Full network administration active (Demo Data).', 'info');
      navigate('/admin/dashboard');
    } else {
      login('dealer', 'DEALER001');
      showToast('Dealer Portal Launched', 'Viewing GreenVolt Mobility Hub (DEALER001).', 'info');
      navigate('/dealer/dashboard');
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-brand-bg">
      {/* Left Enterprise Showcase Panel */}
      <div className="lg:w-[54%] bg-navy text-white relative overflow-hidden flex flex-col justify-between p-8 sm:p-12 lg:p-16">
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(#20C997 1px, transparent 1px), radial-gradient(#2563EB 1px, transparent 1px)',
            backgroundSize: '36px 36px',
            backgroundPosition: '0 0, 18px 18px',
          }}
        />
        <div className="relative z-10">
          <BrandLogo variant="light" subtitle="EV Dealer & Distributor Management System" />
        </div>

        <div className="relative z-10 my-10 lg:my-0 max-w-xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-green/15 border border-brand-green/30 text-brand-green text-xs font-semibold tracking-wide mb-5">
            <span className="w-2 h-2 rounded-full bg-brand-green" />
            DEMO ENVIRONMENT – SAMPLE BUSINESS DATA
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.12]">
            Powering the Future of <span className="text-brand-green">Electric Mobility</span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base mt-4 leading-relaxed">
            Smart Digital Solutions for EV Manufacturers, E-Rickshaw &amp; Scooter Brands, Battery Suppliers,
            Charger OEMs, and their pan-India Dealer &amp; Distributor Networks.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-8">
            {[
              { icon: Store, title: 'Unified Admin & Dealer Portals', desc: 'Instant role switching on shared live state' },
              { icon: BatteryCharging, title: 'Real-Time Stock & Ordering', desc: 'Auto inventory deduction & cancel restoration' },
              { icon: Wrench, title: 'Warranty & Claim Tracking', desc: 'Serial registrations, remarks & timelines' },
              { icon: BarChart3, title: 'Revenue, CRM & GST Invoices', desc: 'Recharts analytics, Kanban leads & PDF bills' },
            ].map((item) => (
              <div key={item.title} className="p-3.5 rounded-xl bg-white/5 border border-white/10">
                <item.icon className="w-5 h-5 text-brand-green mb-2" />
                <p className="text-sm font-semibold text-white">{item.title}</p>
                <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-6 border-t border-white/10 text-xs text-slate-400">
          <span>© {new Date().getFullYear()} Ishaan Infotech. Live Exhibition Demo Suite.</span>
          <span className="flex items-center gap-1.5 text-slate-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-brand-green" /> Frontend-Only Browser Persistence
          </span>
        </div>
      </div>

      {/* Right Sign-In Panel */}
      <div className="lg:w-[46%] flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <div className="w-full max-w-md space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-navy tracking-tight">Sign in to Demo Portal</h2>
            <p className="text-sm text-brand-muted mt-1">
              Explore both Company Admin and Authorized Dealer experiences in one session.
            </p>
          </div>

          {/* Role Toggle Tabs */}
          <div className="grid grid-cols-2 p-1 bg-slate-200/70 rounded-xl">
            <button
              type="button"
              onClick={() => { setActiveTab('admin'); setError(''); }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold transition ${
                activeTab === 'admin'
                  ? 'bg-white text-navy shadow-sm'
                  : 'text-slate-600 hover:text-navy'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-brand-blue" />
              Super Admin
            </button>
            <button
              type="button"
              onClick={() => { setActiveTab('dealer'); setError(''); }}
              className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold transition ${
                activeTab === 'dealer'
                  ? 'bg-white text-navy shadow-sm'
                  : 'text-slate-600 hover:text-navy'
              }`}
            >
              <Store className="w-4 h-4 text-emerald-600" />
              Dealer Portal
            </button>
          </div>

          <form onSubmit={handleSubmit} className="enterprise-card p-6 space-y-4">
            {activeTab === 'admin' ? (
              <>
                <div>
                  <label className={labelCls}>Admin Email</label>
                  <input
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className={inputCls}
                    placeholder="admin@evcompany.com"
                    required
                  />
                </div>
                <div>
                  <label className={labelCls}>Password</label>
                  <input
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className={inputCls}
                    placeholder="••••••••"
                    required
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className={labelCls}>Dealer ID</label>
                  <input
                    type="text"
                    value={dealerId}
                    onChange={(e) => setDealerId(e.target.value)}
                    className={inputCls}
                    placeholder="DEALER001"
                    required
                  />
                </div>
                <div>
                  <label className={labelCls}>Password</label>
                  <input
                    type="password"
                    value={dealerPassword}
                    onChange={(e) => setDealerPassword(e.target.value)}
                    className={inputCls}
                    placeholder="••••••••"
                    required
                  />
                </div>
              </>
            )}

            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-lg bg-brand-blue hover:bg-brand-blue-hover text-white text-sm font-semibold flex items-center justify-center gap-2 transition shadow-sm"
            >
              Sign in as {activeTab === 'admin' ? 'Admin' : 'Dealer'}
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-2 border-t border-brand-border grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => quickLogin('admin')}
                className="py-2 px-2.5 rounded-lg border border-brand-border bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-navy transition"
              >
                One-Click Admin Demo
              </button>
              <button
                type="button"
                onClick={() => quickLogin('dealer')}
                className="py-2 px-2.5 rounded-lg border border-brand-border bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-navy transition"
              >
                One-Click Dealer Demo
              </button>
            </div>
          </form>

          {/* Clearly Visible Demo Credentials */}
          <div className="rounded-xl border border-blue-200/80 bg-blue-50/70 p-4 space-y-2.5 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-navy">
              <Info className="w-4 h-4 text-brand-blue" />
              Demo Login Credentials (Frontend Showcase Only)
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="bg-white rounded-lg p-2.5 border border-blue-100">
                <p className="font-bold text-brand-blue uppercase text-[10px]">Admin Portal</p>
                <p className="text-slate-700 mt-1">Email: <code className="font-semibold text-navy">admin@evcompany.com</code></p>
                <p className="text-slate-700">Pass: <code className="font-semibold text-navy">admin123</code></p>
              </div>
              <div className="bg-white rounded-lg p-2.5 border border-emerald-100">
                <p className="font-bold text-emerald-700 uppercase text-[10px]">Dealer Portal</p>
                <p className="text-slate-700 mt-1">ID: <code className="font-semibold text-navy">DEALER001</code></p>
                <p className="text-slate-700">Pass: <code className="font-semibold text-navy">demo123</code></p>
              </div>
            </div>
            <p className="text-[11px] text-slate-500">
              All records are sample business data persisted locally in your browser. No real backend or authentication is used.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
