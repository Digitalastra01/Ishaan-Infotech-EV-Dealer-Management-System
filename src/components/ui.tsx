import React, { useEffect } from 'react';
import { X, AlertTriangle, ChevronLeft, ChevronRight, Search, Inbox } from 'lucide-react';
import { cn } from '@/utils/format';

// Status Badge
const STATUS_STYLES: Record<string, string> = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Inactive: 'bg-slate-100 text-slate-600 border-slate-200',
  Suspended: 'bg-red-50 text-red-700 border-red-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  'Under Review': 'bg-blue-50 text-blue-700 border-blue-200',
  'Info Requested': 'bg-purple-50 text-purple-700 border-purple-200',
  'Additional Information Required': 'bg-purple-50 text-purple-700 border-purple-200',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
  Dispatched: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Delivered: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  Submitted: 'bg-sky-50 text-sky-700 border-sky-200',
  Resolved: 'bg-teal-50 text-teal-700 border-teal-200',
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Credit: 'bg-blue-50 text-blue-700 border-blue-200',
  'Demo COD': 'bg-slate-100 text-slate-700 border-slate-200',
  'In Stock': 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Low Stock': 'bg-amber-50 text-amber-700 border-amber-200',
  'Out of Stock': 'bg-red-50 text-red-700 border-red-200',
  New: 'bg-sky-50 text-sky-700 border-sky-200',
  Contacted: 'bg-blue-50 text-blue-700 border-blue-200',
  'Meeting Scheduled': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Negotiation: 'bg-amber-50 text-amber-700 border-amber-200',
  Converted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Lost: 'bg-rose-50 text-rose-700 border-rose-200',
};

export const StatusBadge: React.FC<{ status: string; className?: string }> = ({ status, className }) => {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap',
        style,
        className
      )}
    >
      {status}
    </span>
  );
};

// KPI Stat Card
interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  accent?: 'blue' | 'green' | 'amber' | 'navy' | 'red' | 'indigo';
  onClick?: () => void;
}

const ACCENT_MAP = {
  blue: 'bg-blue-50 text-brand-blue',
  green: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  navy: 'bg-slate-100 text-navy',
  red: 'bg-red-50 text-red-600',
  indigo: 'bg-indigo-50 text-indigo-600',
};

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  accent = 'blue',
  onClick,
}) => (
  <div
    onClick={onClick}
    className={cn(
      'enterprise-card p-5 flex items-start justify-between gap-3',
      onClick && 'cursor-pointer hover:border-brand-blue/40 hover:shadow-card-hover'
    )}
  >
    <div className="min-w-0">
      <p className="text-xs font-semibold text-brand-muted uppercase tracking-wider">{title}</p>
      <p className="text-2xl font-bold text-navy mt-1.5 tracking-tight truncate">{value}</p>
      {subtitle && <p className="text-xs text-slate-500 mt-1 truncate">{subtitle}</p>}
    </div>
    <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', ACCENT_MAP[accent])}>
      {icon}
    </div>
  </div>
);

// Page Header
export const PageHeader: React.FC<{
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  back?: React.ReactNode;
}> = ({ title, subtitle, actions, back }) => (
  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
    <div>
      {back && <div className="mb-1.5">{back}</div>}
      <h1 className="text-xl sm:text-2xl font-bold text-navy tracking-tight">{title}</h1>
      {subtitle && <p className="text-sm text-brand-muted mt-0.5">{subtitle}</p>}
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
  </div>
);

// Modal Dialog
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  children: React.ReactNode;
  footer?: React.ReactNode;
}

const SIZE_MAP = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export const Modal: React.FC<ModalProps> = ({ open, onClose, title, subtitle, size = 'md', children, footer }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/50 backdrop-blur-[2px] no-print">
      <div className="absolute inset-0" onClick={onClose} />
      <div
        className={cn(
          'relative bg-white rounded-2xl shadow-2xl border border-brand-border w-full flex flex-col max-h-[90vh]',
          SIZE_MAP[size]
        )}
      >
        <div className="flex items-start justify-between px-6 py-4 border-b border-brand-border shrink-0">
          <div>
            <h2 className="text-lg font-bold text-navy">{title}</h2>
            {subtitle && <p className="text-xs text-brand-muted mt-0.5">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-navy hover:bg-slate-100 rounded-lg p-1.5 transition"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">{children}</div>
        {footer && (
          <div className="px-6 py-3.5 border-t border-brand-border bg-slate-50/70 rounded-b-2xl flex items-center justify-end gap-2.5 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

// Confirm Dialog
export const ConfirmDialog: React.FC<{
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
}> = ({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger = true }) => (
  <Modal
    open={open}
    onClose={onClose}
    title={title}
    size="sm"
    footer={
      <>
        <button onClick={onClose} className={btnSecondary}>
          Cancel
        </button>
        <button
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={cn(
            'px-4 py-2 rounded-lg text-sm font-semibold text-white transition',
            danger ? 'bg-red-600 hover:bg-red-700' : 'bg-brand-blue hover:bg-brand-blue-hover'
          )}
        >
          {confirmLabel}
        </button>
      </>
    }
  >
    <div className="flex items-start gap-3">
      <div className={cn('p-2.5 rounded-xl shrink-0', danger ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-brand-blue')}>
        <AlertTriangle className="w-5 h-5" />
      </div>
      <p className="text-sm text-slate-600 leading-relaxed pt-1">{message}</p>
    </div>
  </Modal>
);

// Pagination
export const Pagination: React.FC<{
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (p: number) => void;
}> = ({ page, totalPages, totalItems, pageSize, onPageChange }) => {
  if (totalItems === 0) return null;
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-2 px-4 py-3 border-t border-brand-border text-xs text-brand-muted">
      <span>
        Showing <strong className="text-navy">{start}</strong>–<strong className="text-navy">{end}</strong> of{' '}
        <strong className="text-navy">{totalItems}</strong>
      </span>
      <div className="flex items-center gap-1.5">
        <button
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page <= 1}
          className="p-1.5 rounded-lg border border-brand-border bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <span className="px-2.5 font-semibold text-navy">
          {page} / {Math.max(1, totalPages)}
        </span>
        <button
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page >= totalPages}
          className="p-1.5 rounded-lg border border-brand-border bg-white hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// Search Input
export const SearchInput: React.FC<{
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  className?: string;
}> = ({ value, onChange, placeholder = 'Search...', className }) => (
  <div className={cn('relative', className)}>
    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-brand-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-blue/25 focus:border-brand-blue transition"
    />
  </div>
);

// Empty State
export const EmptyState: React.FC<{
  title: string;
  description?: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
    <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
      <Inbox className="w-6 h-6" />
    </div>
    <h3 className="text-sm font-semibold text-navy">{title}</h3>
    {description && <p className="text-xs text-brand-muted mt-1 max-w-sm">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

// Reusable input/button classes exported for consistency
export const inputCls =
  'w-full px-3 py-2 text-sm bg-white border border-brand-border rounded-lg text-navy placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-blue/25 focus:border-brand-blue transition';
export const labelCls = 'block text-xs font-semibold text-slate-700 mb-1.5';
export const btnPrimary =
  'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-brand-blue hover:bg-brand-blue-hover transition disabled:opacity-50 disabled:cursor-not-allowed shadow-sm';
export const btnSecondary =
  'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 bg-white border border-brand-border hover:bg-slate-50 transition disabled:opacity-50';
export const btnSuccess =
  'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition disabled:opacity-50';
export const btnDanger =
  'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-red-600 hover:bg-red-700 transition disabled:opacity-50';
