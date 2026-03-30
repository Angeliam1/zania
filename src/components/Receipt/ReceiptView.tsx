import React, { useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Printer, Mail } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { ReceiptData } from '@/utils/receiptUtils';
import { format } from 'date-fns';
import { toast } from '@/hooks/use-toast';

interface ReceiptViewProps {
  data: ReceiptData;
  variant?: 'digital' | 'thermal';
  showActions?: boolean;
  adminUrl?: string;
  onSendEmail?: () => void;
}

const STORE = {
  name: 'ZANIA',
  tagline: 'Your Smart Marketplace in Kenya',
  phone: '+254 725 333 337',
  email: 'orders@zania.co.ke',
  website: 'zania.co.ke',
  address: 'Nairobi, Kenya',
  returnPolicy: '30-day hassle-free returns on all products.',
  support: 'WhatsApp: +254 725 333 337',
};

const esc = (s?: string | null): string =>
  (s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const buildReceiptHTML = (data: ReceiptData, variant: 'digital' | 'thermal', qrValue: string): string => {
  const isThermal = variant === 'thermal';
  const isInvoice = data.invoiceType === 'tax_invoice';
  const isRefund = data.invoiceType === 'refund';
  const docTitle = isInvoice ? 'TAX INVOICE' : isRefund ? 'REFUND RECEIPT' : '';

  const itemRows = data.items.map((item) => {
    if (isThermal) {
      return `<tr style="border-bottom:1px solid #f0f0f0;">
        <td style="padding:4px 2px;">${esc(item.name)}${item.variant ? `<br><span style="color:#999;font-size:9px;">${esc(item.variant)}</span>` : ''}</td>
        <td style="padding:4px 2px;text-align:right;font-weight:500;">${item.quantity}×${item.unitPrice.toLocaleString()}</td>
      </tr>`;
    }
    return `<tr style="border-bottom:1px solid #f0f0f0;">
      <td style="padding:6px 4px;">${esc(item.name)}${item.variant ? `<br><span style="color:#999;font-size:10px;">${esc(item.variant)}</span>` : ''}</td>
      <td style="padding:6px 4px;text-align:center;">${item.quantity}</td>
      <td style="padding:6px 4px;text-align:right;">KSh ${item.unitPrice.toLocaleString()}</td>
      <td style="padding:6px 4px;text-align:right;font-weight:500;">KSh ${item.subtotal.toLocaleString()}</td>
    </tr>`;
  }).join('');

  const tableHeader = isThermal
    ? `<tr style="font-size:10px;color:#888;text-transform:uppercase;"><th style="padding:4px 2px;text-align:left;font-weight:600;">Item</th><th style="padding:4px 2px;text-align:right;font-weight:600;">Qty×Price</th></tr>`
    : `<tr style="font-size:10px;color:#888;text-transform:uppercase;"><th style="padding:4px 2px;text-align:left;font-weight:600;">Item</th><th style="padding:4px 2px;text-align:center;font-weight:600;">Qty</th><th style="padding:4px 2px;text-align:right;font-weight:600;">Price</th><th style="padding:4px 2px;text-align:right;font-weight:600;">Total</th></tr>`;

  const separator = `<div style="border-top:1px dashed #ccc;margin:12px 0;"></div>`;
  const orderDate = (() => { try { return format(new Date(data.orderDate), 'MMM dd, yyyy HH:mm'); } catch { return data.orderDate; } })();

  return `
    <div style="font-family:'Segoe UI',system-ui,-apple-system,sans-serif;color:#111;${isThermal ? 'width:80mm;font-size:11px;padding:8px;' : 'max-width:600px;margin:0 auto;padding:24px;font-size:13px;'}">
      <!-- Header -->
      <div style="text-align:center;margin-bottom:16px;">
        <h1 style="font-weight:900;margin:0;${isThermal ? 'font-size:16px;' : 'font-size:20px;'}">${STORE.name}</h1>
        ${!isThermal ? `<p style="font-size:11px;color:#888;margin:2px 0 0;">${STORE.tagline}</p>` : ''}
        <div style="font-size:10px;color:#888;margin-top:4px;">
          <p style="margin:1px 0;">${STORE.phone} · ${STORE.website}</p>
          <p style="margin:1px 0;">${STORE.address}</p>
        </div>
        ${docTitle ? `<p style="font-weight:900;margin-top:8px;${isThermal ? 'font-size:12px;' : 'font-size:14px;'}letter-spacing:2px;">${docTitle}</p>` : ''}
      </div>
      ${separator}

      <!-- Receipt & Order Info -->
      <div style="display:grid;${isThermal ? 'grid-template-columns:1fr;gap:4px;' : 'grid-template-columns:1fr 1fr;gap:8px;'}font-size:11px;margin-bottom:12px;">
        <div><span style="color:#888;">${isInvoice ? 'Invoice' : 'Receipt'} #:</span> <span style="font-weight:600;">${esc(data.receiptNumber)}</span></div>
        <div><span style="color:#888;">Order #:</span> <span style="font-weight:600;">${esc(data.orderNumber)}</span></div>
        <div><span style="color:#888;">Date:</span> ${esc(orderDate)}</div>
        <div><span style="color:#888;">Payment:</span> <span style="text-transform:capitalize;">${esc(data.paymentMethod)}</span></div>
      </div>

      ${isInvoice && data.businessName ? `
        ${separator}
        <div style="font-size:11px;margin-bottom:12px;">
          <p style="font-weight:600;color:#888;text-transform:uppercase;font-size:10px;margin:0 0 4px;">Bill To (Business)</p>
          <p style="font-weight:500;margin:0;">${esc(data.businessName)}</p>
          ${data.businessTaxId ? `<p style="margin:0;">Tax ID: ${esc(data.businessTaxId)}</p>` : ''}
          ${data.vatNumber ? `<p style="margin:0;">VAT #: ${esc(data.vatNumber)}</p>` : ''}
        </div>
      ` : ''}

      ${separator}

      <!-- Customer -->
      <div style="font-size:11px;margin-bottom:12px;">
        <p style="font-weight:600;color:#888;text-transform:uppercase;font-size:10px;margin:0 0 4px;">Customer</p>
        <p style="font-weight:500;margin:0;">${esc(data.customer.name)}</p>
        ${data.customer.phone ? `<p style="margin:0;">${esc(data.customer.phone)}</p>` : ''}
        ${data.customer.email ? `<p style="margin:0;">${esc(data.customer.email)}</p>` : ''}
        ${data.customer.address ? `<p style="margin:0;">${esc(data.customer.address)}${data.customer.city ? `, ${esc(data.customer.city)}` : ''}${data.customer.county ? `, ${esc(data.customer.county)}` : ''}</p>` : ''}
      </div>

      ${separator}

      <!-- Items -->
      <table style="width:100%;border-collapse:collapse;font-size:11px;">
        <thead>${tableHeader}</thead>
        <tbody>${itemRows}</tbody>
      </table>

      ${separator}

      <!-- Summary -->
      <div style="font-size:11px;">
        <div style="display:flex;justify-content:space-between;margin:4px 0;"><span style="color:#888;">Subtotal</span><span>KSh ${data.subtotal.toLocaleString()}</span></div>
        ${data.discount > 0 ? `<div style="display:flex;justify-content:space-between;margin:4px 0;color:#16a34a;"><span>Discount</span><span>-KSh ${data.discount.toLocaleString()}</span></div>` : ''}
        <div style="display:flex;justify-content:space-between;margin:4px 0;"><span style="color:#888;">Shipping</span><span>${data.shippingFee === 0 ? 'FREE' : `KSh ${data.shippingFee.toLocaleString()}`}</span></div>
        ${(data.tax > 0 || isInvoice) ? `<div style="display:flex;justify-content:space-between;margin:4px 0;"><span style="color:#888;">VAT/Tax${data.taxRate ? ` (${data.taxRate}%)` : ''}</span><span>KSh ${(data.tax || 0).toLocaleString()}</span></div>` : ''}
        <div style="border-top:1px solid #ccc;margin:8px 0;"></div>
        <div style="display:flex;justify-content:space-between;font-weight:900;${isThermal ? 'font-size:14px;' : 'font-size:16px;'}">
          <span>${isRefund ? 'TOTAL REFUNDED' : 'TOTAL PAID'}</span>
          <span>KSh ${data.total.toLocaleString()}</span>
        </div>
      </div>

      <!-- QR Code placeholder text -->
      <div style="text-align:center;margin:16px 0;" id="qr-placeholder">
        <p style="font-size:9px;color:#aaa;">${qrValue}</p>
        <p style="font-size:9px;color:#aaa;margin-top:4px;">Scan to track your order</p>
      </div>

      ${separator}

      <!-- Footer -->
      <div style="text-align:center;font-size:10px;color:#888;">
        <p style="font-weight:600;margin:2px 0;">Thank you for shopping with ${STORE.name}!</p>
        <p style="margin:2px 0;">${STORE.returnPolicy}</p>
        <p style="margin:2px 0;">Support: ${STORE.support}</p>
      </div>
    </div>
  `;
};

const ReceiptView: React.FC<ReceiptViewProps> = ({
  data,
  variant = 'digital',
  showActions = true,
  adminUrl,
  onSendEmail,
}) => {
  const receiptRef = useRef<HTMLDivElement>(null);
  const qrValue = adminUrl || `${window.location.origin}/track-order?order=${data.orderNumber}`;

  const openReceiptWindow = useCallback((action: 'print' | 'pdf') => {
    const html = buildReceiptHTML(data, variant, qrValue);
    const win = window.open('', '_blank');
    if (!win) {
      toast({ title: 'Popup blocked', description: 'Please allow popups for this site to print/download receipts.', variant: 'destructive' });
      return;
    }
    win.document.write(`<!DOCTYPE html><html><head><title>Receipt ${data.receiptNumber}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #fff; }
        @media print {
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .no-print { display: none !important; }
        }
      </style></head><body>
      <div class="no-print" style="text-align:center;padding:12px;background:#f5f5f5;font-family:system-ui,sans-serif;font-size:13px;color:#555;">
        ${action === 'pdf' ? 'To save as PDF: select <b>"Save as PDF"</b> as your printer destination below.' : 'Select your printer and click Print.'}
      </div>
      ${html}
      </body></html>`);
    win.document.close();
    setTimeout(() => {
      win.focus();
      win.print();
    }, 400);
  }, [data, variant, qrValue]);

  const isThermal = variant === 'thermal';
  const isInvoice = data.invoiceType === 'tax_invoice';
  const isRefund = data.invoiceType === 'refund';
  const docTitle = isInvoice ? 'TAX INVOICE' : isRefund ? 'REFUND RECEIPT' : '';

  return (
    <div className="space-y-4">
      {showActions && (
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button size="sm" variant="outline" onClick={() => openReceiptWindow('print')}>
            <Printer className="h-4 w-4 mr-1.5" /> Print
          </Button>
          <Button size="sm" variant="outline" onClick={() => openReceiptWindow('pdf')}>
            <Download className="h-4 w-4 mr-1.5" /> Download PDF
          </Button>
          {onSendEmail && (
            <Button size="sm" variant="outline" onClick={onSendEmail}>
              <Mail className="h-4 w-4 mr-1.5" /> Email Receipt
            </Button>
          )}
        </div>
      )}

      <div
        ref={receiptRef}
        className={`bg-white text-black rounded-xl border shadow-sm ${
          isThermal ? 'max-w-[80mm] text-[11px] p-3' : 'max-w-[600px] p-6'
        }`}
      >
        {/* Header */}
        <div className="text-center mb-4">
          <h1 className={`font-black ${isThermal ? 'text-base' : 'text-xl'}`}>
            {STORE.name}
          </h1>
          {!isThermal && (
            <p className="text-[11px] text-gray-500 mt-0.5">{STORE.tagline}</p>
          )}
          <div className="text-[10px] text-gray-500 mt-1 space-y-0.5">
            <p>{STORE.phone} · {STORE.website}</p>
            <p>{STORE.address}</p>
          </div>
          {docTitle && (
            <p className={`font-black mt-2 ${isThermal ? 'text-xs' : 'text-sm'} tracking-widest`}>
              {docTitle}
            </p>
          )}
        </div>

        <div className="border-t border-dashed border-gray-300 my-3" />

        {/* Receipt & Order Info */}
        <div className={`grid ${isThermal ? 'grid-cols-1 gap-1' : 'grid-cols-2 gap-3'} text-[11px] mb-3`}>
          <div>
            <span className="text-gray-500">{isInvoice ? 'Invoice' : 'Receipt'} #:</span>{' '}
            <span className="font-semibold">{data.receiptNumber}</span>
          </div>
          <div>
            <span className="text-gray-500">Order #:</span>{' '}
            <span className="font-semibold">{data.orderNumber}</span>
          </div>
          <div>
            <span className="text-gray-500">Date:</span>{' '}
            {format(new Date(data.orderDate), 'MMM dd, yyyy HH:mm')}
          </div>
          <div>
            <span className="text-gray-500">Payment:</span>{' '}
            <span className="capitalize">{data.paymentMethod}</span>
          </div>
        </div>

        {/* Business info for tax invoice */}
        {isInvoice && data.businessName && (
          <>
            <div className="border-t border-dashed border-gray-300 my-3" />
            <div className="text-[11px] mb-3">
              <p className="font-semibold text-gray-500 uppercase text-[10px] mb-1">Bill To (Business)</p>
              <p className="font-medium">{data.businessName}</p>
              {data.businessTaxId && <p>Tax ID: {data.businessTaxId}</p>}
              {data.vatNumber && <p>VAT #: {data.vatNumber}</p>}
            </div>
          </>
        )}

        <div className="border-t border-dashed border-gray-300 my-3" />

        {/* Customer Info */}
        <div className="text-[11px] mb-3">
          <p className="font-semibold text-gray-500 uppercase text-[10px] mb-1">Customer</p>
          <p className="font-medium">{data.customer.name}</p>
          {data.customer.phone && <p>{data.customer.phone}</p>}
          {data.customer.email && <p>{data.customer.email}</p>}
          {data.customer.address && (
            <p>{data.customer.address}{data.customer.city ? `, ${data.customer.city}` : ''}{data.customer.county ? `, ${data.customer.county}` : ''}</p>
          )}
        </div>

        <div className="border-t border-dashed border-gray-300 my-3" />

        {/* Items Table */}
        <table className="w-full">
          <thead>
            <tr className="text-[10px] text-gray-500 uppercase">
              <th className="py-1 text-left font-semibold">Item</th>
              {!isThermal && <th className="py-1 text-center font-semibold">Qty</th>}
              {!isThermal && <th className="py-1 text-right font-semibold">Price</th>}
              <th className="py-1 text-right font-semibold">{isThermal ? 'Qty×Price' : 'Total'}</th>
            </tr>
          </thead>
          <tbody className="text-[11px]">
            {data.items.map((item, i) => (
              <tr key={i} className="border-b border-gray-100">
                <td className="py-1.5">
                  {item.name}
                  {item.variant && <span className="text-gray-400 text-[10px] block">{item.variant}</span>}
                </td>
                {!isThermal && <td className="py-1.5 text-center">{item.quantity}</td>}
                {!isThermal && <td className="py-1.5 text-right">KSh {item.unitPrice.toLocaleString()}</td>}
                <td className="py-1.5 text-right font-medium">
                  {isThermal ? `${item.quantity}×${item.unitPrice.toLocaleString()}` : `KSh ${item.subtotal.toLocaleString()}`}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border-t border-dashed border-gray-300 my-3" />

        {/* Summary */}
        <div className="text-[11px] space-y-1">
          <div className="flex justify-between">
            <span className="text-gray-500">Subtotal</span>
            <span>KSh {data.subtotal.toLocaleString()}</span>
          </div>
          {data.discount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Discount</span>
              <span>-KSh {data.discount.toLocaleString()}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-gray-500">Shipping</span>
            <span>{data.shippingFee === 0 ? 'FREE' : `KSh ${data.shippingFee.toLocaleString()}`}</span>
          </div>
          {(data.tax > 0 || isInvoice) && (
            <div className="flex justify-between">
              <span className="text-gray-500">VAT/Tax{data.taxRate ? ` (${data.taxRate}%)` : ''}</span>
              <span>KSh {(data.tax || 0).toLocaleString()}</span>
            </div>
          )}
          <div className="border-t border-gray-300 my-1" />
          <div className={`flex justify-between font-black ${isThermal ? 'text-sm' : 'text-base'}`}>
            <span>{isRefund ? 'TOTAL REFUNDED' : 'TOTAL PAID'}</span>
            <span>KSh {data.total.toLocaleString()}</span>
          </div>
        </div>

        {/* QR Code */}
        <div className="text-center my-4">
          <QRCodeSVG value={qrValue} size={isThermal ? 80 : 100} level="M" />
          <p className="text-[9px] text-gray-400 mt-1">Scan to track your order</p>
        </div>

        {/* Footer */}
        <div className="border-t border-dashed border-gray-300 my-3" />
        <div className="text-center text-[10px] text-gray-500 space-y-1">
          <p className="font-semibold">Thank you for shopping with {STORE.name}!</p>
          <p>{STORE.returnPolicy}</p>
          <p>Support: {STORE.support}</p>
        </div>
      </div>
    </div>
  );
};

export default ReceiptView;
