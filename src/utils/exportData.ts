import { format } from 'date-fns';

// CSV Export
export const exportToCSV = (data: any[], filename: string, headers?: Record<string, string>) => {
  if (!data.length) return;

  const keys = Object.keys(data[0]);
  const headerRow = headers 
    ? keys.map(k => headers[k] || k).join(',') 
    : keys.join(',');

  const rows = data.map(item => 
    keys.map(key => {
      let value = item[key];
      if (value === null || value === undefined) return '';
      if (typeof value === 'object') value = JSON.stringify(value);
      // Escape commas and quotes
      if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
        value = `"${value.replace(/"/g, '""')}"`;
      }
      return value;
    }).join(',')
  );

  const csv = [headerRow, ...rows].join('\n');
  downloadFile(csv, `${filename}_${format(new Date(), 'yyyy-MM-dd')}.csv`, 'text/csv');
};

// Simple PDF-like text export (without heavy PDF library)
export const exportToText = (title: string, data: any[], columns: { key: string; label: string }[]) => {
  let content = `${title}\n`;
  content += `Generated: ${format(new Date(), 'PPpp')}\n`;
  content += '='.repeat(80) + '\n\n';

  // Header
  content += columns.map(c => c.label.padEnd(20)).join('') + '\n';
  content += '-'.repeat(80) + '\n';

  // Data rows
  data.forEach(item => {
    content += columns.map(c => {
      let val = item[c.key];
      if (val === null || val === undefined) val = '-';
      if (typeof val === 'object') val = JSON.stringify(val);
      return String(val).substring(0, 18).padEnd(20);
    }).join('') + '\n';
  });

  content += '\n' + '='.repeat(80) + '\n';
  content += `Total Records: ${data.length}\n`;

  downloadFile(content, `${title.replace(/\s+/g, '_')}_${format(new Date(), 'yyyy-MM-dd')}.txt`, 'text/plain');
};

// Order report specific
export const exportOrdersReport = (orders: any[]) => {
  const reportData = orders.map(order => ({
    'Order Number': order.order_number,
    'Date': format(new Date(order.created_at), 'yyyy-MM-dd HH:mm'),
    'Status': order.status,
    'Subtotal': order.subtotal,
    'Delivery Fee': order.delivery_fee || 0,
    'Total': order.total_amount,
    'Payment Method': order.payment_method,
    'Customer': order.shipping_info?.name || 'N/A',
    'City': order.shipping_info?.city || 'N/A',
  }));

  exportToCSV(reportData, 'orders_report');
};

// Products report
export const exportProductsReport = (products: any[]) => {
  const reportData = products.map(p => ({
    'SKU': p.sku,
    'Name': p.name,
    'Price': p.price,
    'Cost': p.cost,
    'Stock': p.stock_quantity,
    'Min Stock': p.min_stock_level,
    'Status': p.is_active ? 'Active' : 'Inactive',
    'Category': p.category_id || 'Uncategorized',
  }));

  exportToCSV(reportData, 'products_report');
};

// Sales summary
export const exportSalesSummary = (orders: any[]) => {
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  const totalOrders = orders.length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  const byStatus = orders.reduce((acc, o) => {
    acc[o.status] = (acc[o.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  let summary = `SALES SUMMARY REPORT\n`;
  summary += `Generated: ${format(new Date(), 'PPpp')}\n`;
  summary += '='.repeat(50) + '\n\n';
  summary += `Total Revenue: KSh ${totalRevenue.toLocaleString()}\n`;
  summary += `Total Orders: ${totalOrders}\n`;
  summary += `Average Order Value: KSh ${avgOrderValue.toFixed(2)}\n\n`;
  summary += 'Orders by Status:\n';
  Object.entries(byStatus).forEach(([status, count]) => {
    summary += `  ${status}: ${count}\n`;
  });

  downloadFile(summary, `sales_summary_${format(new Date(), 'yyyy-MM-dd')}.txt`, 'text/plain');
};

const downloadFile = (content: string, filename: string, mimeType: string) => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
