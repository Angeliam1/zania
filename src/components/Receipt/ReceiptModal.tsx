import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Receipt, Printer, Download, FileText } from 'lucide-react';
import ReceiptView from './ReceiptView';
import { buildReceiptData, ReceiptData } from '@/utils/receiptUtils';

interface ReceiptModalProps {
  order: any;
  trigger?: React.ReactNode;
  isAdmin?: boolean;
}

const ReceiptModal: React.FC<ReceiptModalProps> = ({ order, trigger, isAdmin = false }) => {
  const [open, setOpen] = useState(false);

  if (!order) return null;

  const receiptData = buildReceiptData(order);
  const adminUrl = isAdmin
    ? `${window.location.origin}/admin?tab=orders&id=${order.id || order.order_number}`
    : undefined;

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
            Receipt — {receiptData.receiptNumber}
          </DialogTitle>
        </DialogHeader>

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
            <ReceiptView data={receiptData} variant="digital" adminUrl={adminUrl} />
          </TabsContent>
          <TabsContent value="thermal" className="mt-4">
            <ReceiptView data={receiptData} variant="thermal" adminUrl={adminUrl} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default ReceiptModal;
