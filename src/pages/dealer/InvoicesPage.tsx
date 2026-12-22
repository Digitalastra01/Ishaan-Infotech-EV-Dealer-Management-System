import React, { useState } from 'react';
import { Eye, Download, Printer } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Order } from '@/types';
import { InvoiceSheet } from '@/components/InvoiceSheet';
import { PageHeader, StatusBadge, Modal, EmptyState, btnPrimary, btnSecondary } from '@/components/ui';
import { formatDate, formatINR } from '@/utils/format';
import { downloadInvoicePDF } from '@/utils/export';

export const InvoicesPage: React.FC = () => {
  const { state, currentDealer } = useApp();
  const [selected, setSelected] = useState<Order | null>(null);

  const myInvoices = state.orders.filter((o) => o.dealerId === currentDealer.id);

  return (
    <div className="space-y-5">
      <PageHeader
        title="GST Invoices"
        subtitle="Preview, print, or download Indian GST-style demo tax invoices for all your orders."
      />

      <div className="enterprise-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 border-b border-brand-border text-brand-muted uppercase text-[10.5px]">
              <tr>
                <th className="py-3 px-4 text-left">Invoice #</th>
                <th className="py-3 px-4 text-left">Order ID</th>
                <th className="py-3 px-4 text-left">Invoice Date</th>
                <th className="py-3 px-4 text-center">Qty</th>
                <th className="py-3 px-4 text-right">Taxable</th>
                <th className="py-3 px-4 text-right">GST</th>
                <th className="py-3 px-4 text-right">Total INR</th>
                <th className="py-3 px-4 text-left">Payment</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {myInvoices.length === 0 ? (
                <tr><td colSpan={9}><EmptyState title="No invoices available yet" /></td></tr>
              ) : (
                myInvoices.map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4 font-bold text-navy whitespace-nowrap">{o.invoiceNumber}</td>
                    <td className="py-3 px-4 font-semibold text-brand-blue whitespace-nowrap">{o.id}</td>
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600">{formatDate(o.orderDate)}</td>
                    <td className="py-3 px-4 text-center">{o.totalQuantity}</td>
                    <td className="py-3 px-4 text-right">{formatINR(o.subtotal)}</td>
                    <td className="py-3 px-4 text-right">{formatINR(o.taxAmount)}</td>
                    <td className="py-3 px-4 text-right font-bold text-navy">{formatINR(o.totalAmount)}</td>
                    <td className="py-3 px-4"><StatusBadge status={o.paymentStatus} /></td>
                    <td className="py-3 px-4">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => setSelected(o)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-brand-border hover:bg-blue-50 hover:text-brand-blue font-semibold"
                        >
                          <Eye className="w-3.5 h-3.5" /> Preview
                        </button>
                        <button
                          onClick={() => downloadInvoicePDF(o, currentDealer, state.settings)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-blue hover:bg-brand-blue-hover text-white font-semibold"
                        >
                          <Download className="w-3.5 h-3.5" /> PDF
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

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected ? `Invoice Preview – ${selected.invoiceNumber}` : ''}
        size="xl"
        footer={
          selected && (
            <>
              <button onClick={() => window.print()} className={btnSecondary}>
                <Printer className="w-4 h-4" /> Print Invoice
              </button>
              <button onClick={() => downloadInvoicePDF(selected, currentDealer, state.settings)} className={btnPrimary}>
                <Download className="w-4 h-4" /> Download PDF
              </button>
            </>
          )
        }
      >
        {selected && <InvoiceSheet order={selected} dealer={currentDealer} settings={state.settings} />}
      </Modal>
    </div>
  );
};
