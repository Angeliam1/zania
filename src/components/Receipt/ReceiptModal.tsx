import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Receipt, Printer, Download, FileText, Mail, RefreshCw, Loader2 } from 'lucide-react';
import ReceiptView from './ReceiptView';
import { buildReceiptData, ReceiptData, saveReceiptToDatabase, sendReceiptEmail, fetchReceiptByOrderId } from '@/utils/receiptUtils';
import { toast } from '@/hooks/use-toast';

interface ReceiptModalProps {
  order: any;
  trigger?: React.ReactNode;
  isAdmin?: boolean;
}

const ReceiptModal: React.FC<ReceiptModalProps> = ({ order, trigger, isAdmin = false }) => {
  const [open, setOpen] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);

  useEffect(() => {
    if (open && order) {
      // Try to load from DB first, fallback to building fresh
      const loadReceipt = async () => {
        if (order.id) {
          const saved = await fetchReceiptByOrderId(order.id);
          if (saved) {
            setReceiptData(saved);
            return;
          }
        }
        setReceiptData(buildReceiptData(order));
      };
      loadReceipt();
    }
  }, [open, order]);

  if (!order) return null;

  const data = receiptData || buildReceiptData(order);
  const adminUrl = isAdmin
    ? `${window.location.origin}/admin?tab=orders&id=${order.id || order.order_number}`
    : undefined;

  const handleSaveToDb = async () => {
    if (!order.id) {
      toast({ title: 'Cannot save', description: 'Order has no database ID.', variant: 'destructive' });
      return;
    }
    setIsSaving(true);
    const ok = await saveReceiptToDatabase(order.id, data);
    setIsSaving(false);
    toast({
      title: ok ? 'Receipt saved' : 'Save failed',
      description: ok ? `Receipt ${data.receiptNumber} persisted.` : 'Could not save receipt. Try again.',
      variant: ok ? 'default' : 'destructive',
    });
  };

  const handleSendEmail = async (email?: string) => {
    setIsSendingEmail(true);
    const ok = await sendReceiptEmail(data, email);
    setIsSendingEmail(false);
    toast({
      title: ok ? 'Email sent!' : 'Email failed',
      description: ok ? `Receipt sent to ${email || data.customer.email}` : 'Could not send email. Check address.',
      variant: ok ? 'default' : 'destructive',
    });
  };

  const handleRegenerate = () => {
    const fresh = buildReceiptData(order);
    setReceiptData(fresh);
    toast({ title: 'Regenerated', description: `New receipt # ${fresh.receiptNumber}` });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Receipt className="h-4 w-4 mr-1.5" />
            Receipt
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Receipt — {data.receiptNumber}
          </DialogTitle>
        </DialogHeader>

        {/* Admin action bar */}
        {isAdmin && (
          <div className="flex flex-wrap gap-2 border-b pb-3 mb-2">
            <Button size="sm" variant="outline" onClick={() => handleSendEmail()} disabled={isSendingEmail}>
              {isSendingEmail ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Mail className="h-4 w-4 mr-1.5" />}
              {isSendingEmail ? 'Sending...' : 'Email Receipt'}
            </Button>
            <Button size="sm" variant="outline" onClick={handleSaveToDb} disabled={isSaving}>
              {isSaving ? <Loader2 className="h-4 w-4 mr-1.5 animate-spin" /> : <Download className="h-4 w-4 mr-1.5" />}
              Save to DB
            </Button>
            <Button size="sm" variant="outline" onClick={handleRegenerate}>
              <RefreshCw className="h-4 w-4 mr-1.5" /> Regenerate
            </Button>
          </div>
        )}

        <Tabs defaultValue="digital" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="digital">
              <Download className="h-4 w-4 mr-1.5" /> Digital Receipt
            </TabsTrigger>
            <TabsTrigger value="thermal">
              <Printer className="h-4 w-4 mr-1.5" /> Print Receipt
            </TabsTrigger>
          </TabsList>
          <TabsContent value="digital" className="mt-4">
            <ReceiptView data={data} variant="digital" adminUrl={adminUrl} onSendEmail={!isAdmin ? handleSendEmail : undefined} />
          </TabsContent>
          <TabsContent value="thermal" className="mt-4">
            <ReceiptView data={data} variant="thermal" adminUrl={adminUrl} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default ReceiptModal;
