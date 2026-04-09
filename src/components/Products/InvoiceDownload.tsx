import React from 'react';
import { Button } from '@/components/ui/button';
import { FileDown } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface OrderItem {
  product_name?: string;
  name?: string;
  price?: number;
  quantity?: number;
  product?: { name?: string; price?: number };
}

interface Props {
  order: {
    order_number: string;
    created_at: string;
    total_amount: number;
    delivery_fee?: number;
    subtotal?: number;
    payment_method?: string;
    order_items?: OrderItem[];
    items?: OrderItem[];
    shipping_info?: any;
  };
}

const InvoiceDownload: React.FC<Props> = ({ order }) => {
  const handleDownload = () => {
    const rawItems = order.order_items || order.items || [];
    const items = rawItems.map((item: any) => {
      const name = item.product_name || item.name || item.product?.name || 'Unknown';
      const price = item.price || item.product?.price || 0;
      const qty = item.quantity || 1;
      return { name, price, qty, total: price * qty };
    });

    const date = new Date(order.created_at).toLocaleDateString('en-KE', {
      year: 'numeric', month: 'long', day: 'numeric',
    });

    const shipping = order.shipping_info || {};
    const customerName = shipping.name || 'Guest';
    const customerPhone = shipping.phone || '';
    const address = [shipping.address, shipping.city, shipping.county].filter(Boolean).join(', ');

    const itemsRows = items.map(i =>
      `<tr><td style="padding:8px;border-bottom:1px solid #eee">${i.name}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:center">${i.qty}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:right">KSh ${i.price.toLocaleString()}</td><td style="padding:8px;border-bottom:1px solid #eee;text-align:right">KSh ${i.total.toLocaleString()}</td></tr>`
    ).join('');

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Invoice #${order.order_number}</title><style>body{font-family:system-ui,sans-serif;margin:40px;color:#222}table{width:100%;border-collapse:collapse}th{text-align:left;padding:8px;border-bottom:2px solid #333;font-size:13px}td{font-size:13px}.header{display:flex;justify-content:space-between;margin-bottom:30px}.logo{font-size:24px;font-weight:900;color:#D32F2F}.total-row td{font-weight:700;border-top:2px solid #333;padding-top:12px}</style></head><body>
<div class="header"><div><div class="logo">ZANIA</div><div style="font-size:12px;color:#666;margin-top:4px">Your Smart Marketplace</div></div><div style="text-align:right"><div style="font-size:18px;font-weight:700">INVOICE</div><div style="font-size:12px;color:#666">#${order.order_number}</div><div style="font-size:12px;color:#666">${date}</div></div></div>
<div style="display:flex;gap:40px;margin-bottom:30px"><div><div style="font-size:11px;color:#999;text-transform:uppercase;margin-bottom:4px">Bill To</div><div style="font-weight:600">${customerName}</div><div style="font-size:12px;color:#666">${customerPhone}</div><div style="font-size:12px;color:#666">${address}</div></div><div><div style="font-size:11px;color:#999;text-transform:uppercase;margin-bottom:4px">Payment</div><div style="font-size:12px">${order.payment_method || 'N/A'}</div></div></div>
<table><thead><tr><th>Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Price</th><th style="text-align:right">Total</th></tr></thead><tbody>${itemsRows}
<tr><td colspan="3" style="padding:8px;text-align:right;color:#666">Subtotal</td><td style="padding:8px;text-align:right">KSh ${(order.subtotal || order.total_amount).toLocaleString()}</td></tr>
<tr><td colspan="3" style="padding:8px;text-align:right;color:#666">Delivery</td><td style="padding:8px;text-align:right">${order.delivery_fee ? 'KSh ' + order.delivery_fee.toLocaleString() : 'Free'}</td></tr>
<tr class="total-row"><td colspan="3" style="padding:8px;text-align:right">Total</td><td style="padding:8px;text-align:right;font-size:16px">KSh ${order.total_amount.toLocaleString()}</td></tr>
</tbody></table>
<div style="margin-top:40px;padding-top:20px;border-top:1px solid #eee;text-align:center;font-size:11px;color:#999">ZANIA · zania.co.ke · +254 725 333 337</div>
</body></html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${order.order_number}.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: 'Invoice downloaded', description: 'Open the file in your browser and print to PDF.' });
  };

  return (
    <Button variant="outline" size="sm" onClick={handleDownload} className="rounded-xl">
      <FileDown className="w-3.5 h-3.5 mr-1.5" />
      Invoice
    </Button>
  );
};

export default InvoiceDownload;
