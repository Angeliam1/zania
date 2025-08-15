import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, Check } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface DeliveryConfirmationProps {
  order: any;
  onConfirm?: () => void;
}

export const DeliveryConfirmation = ({ order, onConfirm }: DeliveryConfirmationProps) => {
  const [deliveryCode, setDeliveryCode] = useState('');
  const [notes, setNotes] = useState('');
  const [isConfirming, setIsConfirming] = useState(false);
  const { toast } = useToast();

  const handleConfirmDelivery = async () => {
    if (!deliveryCode.trim()) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please enter the delivery code",
      });
      return;
    }

    // Check if delivery code matches
    if (deliveryCode.toUpperCase() !== order.delivery_code?.toUpperCase()) {
      toast({
        variant: "destructive",
        title: "Invalid Code",
        description: "The delivery code you entered is incorrect",
      });
      return;
    }

    setIsConfirming(true);
    try {
      // Create delivery confirmation record
      const { error: confirmError } = await supabase
        .from('delivery_confirmations')
        .insert({
          order_id: order.id,
          confirmed_by: order.user_id,
          delivery_code: deliveryCode,
          notes: notes.trim() || null
        });

      if (confirmError) throw confirmError;

      // Update order status to delivered
      const { error: updateError } = await supabase
        .from('orders')
        .update({ 
          status: 'delivered',
          delivery_confirmed_at: new Date().toISOString()
        })
        .eq('id', order.id);

      if (updateError) throw updateError;

      toast({
        title: "Delivery Confirmed",
        description: "Thank you! Your delivery has been confirmed successfully.",
      });

      onConfirm?.();
    } catch (error) {
      console.error('Error confirming delivery:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to confirm delivery. Please try again.",
      });
    } finally {
      setIsConfirming(false);
    }
  };

  if (order.status === 'delivered' && order.delivery_confirmed_at) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Check className="h-5 w-5 text-green-600" />
            Delivery Confirmed
          </CardTitle>
          <CardDescription>
            This order was successfully delivered and confirmed on{' '}
            {new Date(order.delivery_confirmed_at).toLocaleDateString()}
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (order.status !== 'out_for_delivery' || !order.delivery_code) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          Confirm Delivery
        </CardTitle>
        <CardDescription>
          Your order is out for delivery. Enter the delivery code provided by the delivery person to confirm receipt.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="deliveryCode">Delivery Code</Label>
          <Input
            id="deliveryCode"
            type="text"
            placeholder="Enter delivery code"
            value={deliveryCode}
            onChange={(e) => setDeliveryCode(e.target.value)}
            className="uppercase"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="notes">Notes (Optional)</Label>
          <Textarea
            id="notes"
            placeholder="Any feedback about the delivery..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
          />
        </div>
      </CardContent>
      <CardFooter>
        <Button 
          onClick={handleConfirmDelivery}
          disabled={isConfirming || !deliveryCode.trim()}
          className="w-full"
        >
          {isConfirming ? 'Confirming...' : 'Confirm Delivery'}
        </Button>
      </CardFooter>
    </Card>
  );
};