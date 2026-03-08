import React, { useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Download, Printer, Mail, Loader2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { ReceiptData } from '@/utils/receiptUtils';
import { format } from 'date-fns';

interface ReceiptViewProps {
  data: ReceiptData;
  variant?: 'digital' | 'thermal';
  showActions?: boolean;
  adminUrl?: string;
  onSendEmail?: () => void;
}

const STORE = {
  name: 'Digital Den',
  tagline: 'The Home of Electronics in Kenya',
  phone: '+254 725 333 337',
  email: 'orders@digitalden.co.ke',
  website: 'digitalden.co.ke',
  address: 'Nairobi, Kenya',
  returnPolicy: '30-day hassle-free returns on all products.',
  support: 'WhatsApp: +254 725 333 337',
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

  const handlePrint = () => {
    const content = receiptRef.current;
    if (!content) return;
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(`
      <!DOCTYPE html><html><head><title>Receipt ${data.receiptNumber}</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Segoe UI', system-ui, sans-serif; color: #111; }
        @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
        ${variant === 'thermal' ? `
          body { width: 80mm; font-size: 11px; }
          .receipt-container { padding: 8px; }
          table { font-size: 10px; }
        ` : `
          body { max-width: 600px; margin: 0 auto; padding: 24px; font-size: 13px; }
        `}
        table { width: 100%; border-collapse: collapse; }
        th, td { padding: 6px 4px; text-align: left; border-bottom: 1px solid #eee; }
        th { font-weight: 600; font-size: 11px; text-transform: uppercase; color: #666; }
        .text-right { text-align: right; }
        .font-bold { font-weight: 700; }
        .separator { border-top: 1px dashed #ccc; margin: 12px 0; }
        .text-center { text-align: center; }
        .text-sm { font-size: 11px; }
        .text-muted { color: #888; }
        .qr-section { text-align: center; margin: 16px 0; }
      </style></head><body>
      ${content.innerHTML}
      </body></html>
    `);
    win.document.close();
    setTimeout(() => { win.print(); win.close(); }, 300);
  };

  const isThermal = variant === 'thermal';
  const isInvoice = data.invoiceType === 'tax_invoice';
  const isRefund = data.invoiceType === 'refund';
  const docTitle = isInvoice ? 'TAX INVOICE' : isRefund ? 'REFUND RECEIPT' : '';

  return (
    <div className="space-y-4">
      {showActions && (
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button size="sm" variant="outline" onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-1.5" /> Print
          </Button>
          <Button size="sm" variant="outline" onClick={handlePrint}>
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
