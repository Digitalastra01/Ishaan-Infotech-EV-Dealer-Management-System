import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CompanySettings, Dealer, Order } from '@/types';
import { formatDate, numberToWordsINR } from './format';

export function exportToCSV(filename: string, headers: string[], rows: (string | number | undefined)[][]) {
  const escape = (val: string | number | undefined) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

const fmtPDF = (n: number) =>
  `Rs. ${new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)}`;

export function downloadInvoicePDF(order: Order, dealer: Dealer | undefined, settings: CompanySettings) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header band
  doc.setFillColor(16, 27, 45);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(32, 201, 151);
  doc.rect(0, 34, pageWidth, 1.5, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(settings.companyName.toUpperCase(), 14, 15);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(203, 213, 225);
  doc.text(settings.tagline, 14, 21);
  doc.text('EV Dealer & Distributor Management System  |  DEMO TAX INVOICE', 14, 27);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('TAX INVOICE', pageWidth - 14, 15, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Invoice #: ${order.invoiceNumber}`, pageWidth - 14, 21, { align: 'right' });
  doc.text(`Order #: ${order.id}`, pageWidth - 14, 26, { align: 'right' });
  doc.text(`Date: ${formatDate(order.orderDate)}`, pageWidth - 14, 31, { align: 'right' });

  // Company & Billing Info
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.text('SOLD BY (SUPPLIER)', 14, 45);
  doc.text('BILL TO / SHIP TO (DEALER)', 110, 45);

  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  const sellerLines = [
    settings.companyName,
    settings.address,
    `${settings.city}, ${settings.state} - ${settings.pinCode}`,
    `GSTIN: ${settings.gstin}`,
    `PAN: ${settings.pan}`,
    `Phone: ${settings.phone} | ${settings.email}`,
  ];
  doc.text(sellerLines, 14, 51);

  const buyerLines = [
    order.businessName,
    `Attn: ${order.dealerName} (${order.dealerId})`,
    order.shippingAddress,
    `${order.city}, ${order.state}${dealer?.pinCode ? ' - ' + dealer.pinCode : ''}`,
    `GSTIN: ${dealer?.gstNumber || 'Unregistered (Demo)'}`,
    `Phone: ${dealer?.mobile || 'N/A'}`,
  ];
  doc.text(buyerLines, 110, 51);

  // Meta bar
  doc.setFillColor(245, 247, 250);
  doc.rect(14, 79, pageWidth - 28, 12, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.rect(14, 79, pageWidth - 28, 12, 'S');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.text(`Payment Method: ${order.paymentMethod}`, 18, 86.5);
  doc.text(`Payment Status: ${order.paymentStatus}`, 90, 86.5);
  doc.text(`Order Status: ${order.status}`, 148, 86.5);

  // Items table
  const tableRows = order.items.map((item, idx) => {
    const taxable = item.unitPrice * item.quantity;
    const tax = (taxable * item.gstRate) / 100;
    return [
      String(idx + 1),
      `${item.productName}\nSKU: ${item.sku}`,
      item.category,
      String(item.quantity),
      fmtPDF(item.unitPrice),
      `${item.gstRate}%`,
      fmtPDF(tax),
      fmtPDF(taxable + tax),
    ];
  });

  autoTable(doc, {
    startY: 97,
    head: [['#', 'Product Description', 'Category', 'Qty', 'Unit Price', 'GST', 'GST Amt', 'Total']],
    body: tableRows,
    theme: 'grid',
    headStyles: { fillColor: [16, 27, 45], textColor: 255, fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
    columnStyles: {
      0: { cellWidth: 8, halign: 'center' },
      1: { cellWidth: 50 },
      2: { cellWidth: 28 },
      3: { cellWidth: 12, halign: 'center' },
      4: { cellWidth: 22, halign: 'right' },
      5: { cellWidth: 12, halign: 'center' },
      6: { cellWidth: 22, halign: 'right' },
      7: { cellWidth: 28, halign: 'right' },
    },
    margin: { left: 14, right: 14 },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY || 140;

  // Totals box
  const cgst = order.taxAmount / 2;
  const sgst = order.taxAmount / 2;
  const summaryX = pageWidth - 88;
  let y = finalY + 8;

  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Taxable Subtotal:', summaryX, y);
  doc.text(fmtPDF(order.subtotal), pageWidth - 14, y, { align: 'right' });
  y += 6;
  doc.text('CGST (9%):', summaryX, y);
  doc.text(fmtPDF(cgst), pageWidth - 14, y, { align: 'right' });
  y += 6;
  doc.text('SGST (9%):', summaryX, y);
  doc.text(fmtPDF(sgst), pageWidth - 14, y, { align: 'right' });
  y += 4;
  doc.setFillColor(16, 27, 45);
  doc.rect(summaryX - 3, y, 77, 10, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('GRAND TOTAL:', summaryX, y + 6.5);
  doc.text(fmtPDF(order.totalAmount), pageWidth - 14, y + 6.5, { align: 'right' });

  // Amount in words & bank details on left
  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text('Amount in Words:', 14, finalY + 10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(numberToWordsINR(order.totalAmount), 14, finalY + 15, { maxWidth: 92 });

  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'bold');
  doc.text('Bank Details (Sample Demo Data):', 14, finalY + 26);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(
    [
      `Bank: ${settings.bankName}`,
      `A/C No: ${settings.accountNumber}`,
      `IFSC: ${settings.ifsc}`,
    ],
    14,
    finalY + 31
  );

  // Disclaimer footer
  doc.setDrawColor(226, 232, 240);
  doc.line(14, 274, pageWidth - 14, 274);
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    'DEMO DOCUMENT: Generated by Ishaan Infotech EV Dealer & Distributor Management System using sample business data. Not a real tax invoice.',
    pageWidth / 2,
    280,
    { align: 'center' }
  );
  doc.text('Authorised Signatory (Demo) – Ishaan Infotech', pageWidth - 14, 268, { align: 'right' });

  doc.save(`${order.invoiceNumber.replace(/\//g, '-')}.pdf`);
}
