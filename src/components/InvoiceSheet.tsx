import React from 'react';
import { CompanySettings, Dealer, Order } from '@/types';
import { formatDate, formatINR, numberToWordsINR } from '@/utils/format';
import { Zap } from 'lucide-react';

interface InvoiceSheetProps {
  order: Order;
  dealer?: Dealer;
  settings: CompanySettings;
}

export const InvoiceSheet: React.FC<InvoiceSheetProps> = ({ order, dealer, settings }) => {
  const cgst = order.taxAmount / 2;
  const sgst = order.taxAmount / 2;

  return (
    <div className="invoice-print-sheet bg-white border border-brand-border rounded-xl overflow-hidden text-navy">
      {/* Header */}
      <div className="bg-navy text-white px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b-4 border-brand-green">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-brand-blue to-brand-green flex items-center justify-center">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight uppercase">{settings.companyName}</h2>
            <p className="text-xs text-slate-300">{settings.tagline}</p>
            <p className="text-[10px] text-brand-green uppercase font-semibold tracking-wider mt-0.5">
              Demo Tax Invoice – Sample Business Data
            </p>
          </div>
        </div>
        <div className="sm:text-right text-xs space-y-0.5">
          <p className="text-base font-bold tracking-wide">TAX INVOICE</p>
          <p className="text-slate-300">Invoice #: <span className="text-white font-semibold">{order.invoiceNumber}</span></p>
          <p className="text-slate-300">Order #: <span className="text-white font-semibold">{order.id}</span></p>
          <p className="text-slate-300">Date: <span className="text-white font-semibold">{formatDate(order.orderDate)}</span></p>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Parties */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
          <div className="p-4 rounded-lg bg-slate-50 border border-brand-border space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-muted mb-1.5">Sold By (Supplier)</p>
            <p className="font-bold text-sm text-navy">{settings.companyName}</p>
            <p className="text-slate-600">{settings.address}</p>
            <p className="text-slate-600">{settings.city}, {settings.state} – {settings.pinCode}</p>
            <p className="text-slate-700 font-medium pt-1">GSTIN: {settings.gstin}</p>
            <p className="text-slate-600">PAN: {settings.pan} | {settings.phone}</p>
          </div>
          <div className="p-4 rounded-lg bg-slate-50 border border-brand-border space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-brand-muted mb-1.5">Bill To / Ship To (Dealer)</p>
            <p className="font-bold text-sm text-navy">{order.businessName}</p>
            <p className="text-slate-600">Attn: {order.dealerName} ({order.dealerId})</p>
            <p className="text-slate-600">{order.shippingAddress}</p>
            <p className="text-slate-600">
              {order.city}, {order.state}{dealer?.pinCode ? ` – ${dealer.pinCode}` : ''}
            </p>
            <p className="text-slate-700 font-medium pt-1">GSTIN: {dealer?.gstNumber || 'N/A (Demo)'}</p>
            <p className="text-slate-600">Mobile: {dealer?.mobile || 'N/A'}</p>
          </div>
        </div>

        {/* Meta strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-blue-50/60 border border-blue-100 rounded-lg px-4 py-3">
          <div>
            <p className="text-brand-muted text-[10px] uppercase font-semibold">Payment Method</p>
            <p className="font-semibold text-navy">{order.paymentMethod}</p>
          </div>
          <div>
            <p className="text-brand-muted text-[10px] uppercase font-semibold">Payment Status</p>
            <p className="font-semibold text-navy">{order.paymentStatus}</p>
          </div>
          <div>
            <p className="text-brand-muted text-[10px] uppercase font-semibold">Order Status</p>
            <p className="font-semibold text-navy">{order.status}</p>
          </div>
          <div>
            <p className="text-brand-muted text-[10px] uppercase font-semibold">Place of Supply</p>
            <p className="font-semibold text-navy">{order.state}</p>
          </div>
        </div>

        {/* Line Items */}
        <div className="overflow-x-auto border border-brand-border rounded-lg">
          <table className="w-full text-xs">
            <thead className="bg-navy text-white text-left">
              <tr>
                <th className="py-2.5 px-3 font-semibold">#</th>
                <th className="py-2.5 px-3 font-semibold">Product & SKU</th>
                <th className="py-2.5 px-3 font-semibold">Category</th>
                <th className="py-2.5 px-3 font-semibold text-center">Qty</th>
                <th className="py-2.5 px-3 font-semibold text-right">Unit Price</th>
                <th className="py-2.5 px-3 font-semibold text-center">GST %</th>
                <th className="py-2.5 px-3 font-semibold text-right">Tax Amt</th>
                <th className="py-2.5 px-3 font-semibold text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-border">
              {order.items.map((item, idx) => {
                const taxable = item.unitPrice * item.quantity;
                const tax = Math.round((taxable * item.gstRate) / 100);
                return (
                  <tr key={item.productId}>
                    <td className="py-2.5 px-3 text-slate-500">{idx + 1}</td>
                    <td className="py-2.5 px-3">
                      <p className="font-semibold text-navy">{item.productName}</p>
                      <p className="text-[11px] text-brand-muted">SKU: {item.sku}</p>
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">{item.category}</td>
                    <td className="py-2.5 px-3 text-center font-medium">{item.quantity}</td>
                    <td className="py-2.5 px-3 text-right">{formatINR(item.unitPrice)}</td>
                    <td className="py-2.5 px-3 text-center">{item.gstRate}%</td>
                    <td className="py-2.5 px-3 text-right">{formatINR(tax)}</td>
                    <td className="py-2.5 px-3 text-right font-semibold">{formatINR(taxable + tax)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 border border-brand-border">
              <p className="text-[10px] uppercase font-bold text-brand-muted mb-1">Amount in Words</p>
              <p className="font-semibold text-navy">{numberToWordsINR(order.totalAmount)}</p>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-brand-border space-y-0.5">
              <p className="text-[10px] uppercase font-bold text-brand-muted mb-1">Bank Details (Sample Demo)</p>
              <p>Bank: <span className="font-medium">{settings.bankName}</span></p>
              <p>Account No: <span className="font-medium">{settings.accountNumber}</span></p>
              <p>IFSC Code: <span className="font-medium">{settings.ifsc}</span></p>
            </div>
          </div>
          <div className="rounded-lg border border-brand-border overflow-hidden text-xs">
            <div className="flex justify-between px-4 py-2.5 border-b border-brand-border">
              <span className="text-slate-600">Taxable Subtotal</span>
              <span className="font-semibold">{formatINR(order.subtotal, true)}</span>
            </div>
            <div className="flex justify-between px-4 py-2 border-b border-brand-border">
              <span className="text-slate-600">CGST (50% of GST)</span>
              <span>{formatINR(cgst, true)}</span>
            </div>
            <div className="flex justify-between px-4 py-2 border-b border-brand-border">
              <span className="text-slate-600">SGST (50% of GST)</span>
              <span>{formatINR(sgst, true)}</span>
            </div>
            <div className="flex justify-between px-4 py-3 bg-navy text-white text-sm font-bold">
              <span>Grand Total (INR)</span>
              <span>{formatINR(order.totalAmount, true)}</span>
            </div>
          </div>
        </div>

        {/* Footer note */}
        <div className="pt-4 border-t border-brand-border flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-[11px] text-brand-muted">
          <p className="max-w-md">
            <strong>Disclaimer:</strong> This is a simulated GST-style demonstration invoice generated by{' '}
            {settings.companyName} EV DMS using sample business data. It is not a legally valid tax invoice.
          </p>
          <div className="sm:text-right">
            <p className="font-semibold text-navy">For {settings.companyName}</p>
            <p className="mt-4 text-[10px] uppercase tracking-wider">Authorised Signatory (Demo)</p>
          </div>
        </div>
      </div>
    </div>
  );
};
