import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar, CreditCard, CheckCircle, Info } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

interface BNPLPlan {
  id: string;
  name: string;
  installments: number;
  interest_rate: number;
  min_order_amount: number;
  max_order_amount: number;
}

interface BNPLSelectorProps {
  orderTotal: number;
  onSelect: (plan: BNPLPlan | null) => void;
  selectedPlanId?: string | null;
}

const BNPLSelector: React.FC<BNPLSelectorProps> = ({ orderTotal, onSelect, selectedPlanId }) => {
  const [plans, setPlans] = useState<BNPLPlan[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlans = async () => {
      const { data } = await supabase
        .from('bnpl_plans')
        .select('*')
        .eq('is_active', true)
        .order('installments');
      setPlans((data as BNPLPlan[]) || []);
      setLoading(false);
    };
    fetchPlans();
  }, []);

  const eligiblePlans = plans.filter(
    p => orderTotal >= p.min_order_amount && orderTotal <= p.max_order_amount
  );

  if (loading || eligiblePlans.length === 0) return null;

  const calcInstallment = (plan: BNPLPlan) => {
    const totalWithInterest = orderTotal * (1 + plan.interest_rate / 100);
    return Math.ceil(totalWithInterest / plan.installments);
  };

  const calcDueDate = (monthsAhead: number) => {
    const d = new Date();
    d.setMonth(d.getMonth() + monthsAhead);
    return d.toLocaleDateString('en-KE', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <CreditCard className="w-4 h-4 text-primary" />
        <h4 className="font-bold text-sm">Buy Now, Pay Later</h4>
        <Badge className="bg-emerald-500/10 text-emerald-600 border-0 text-[10px]">Available</Badge>
      </div>
      
      <div className="grid gap-2">
        {eligiblePlans.map(plan => {
          const installment = calcInstallment(plan);
          const isSelected = selectedPlanId === plan.id;
          
          return (
            <button
              key={plan.id}
              onClick={() => onSelect(isSelected ? null : plan)}
              className={cn(
                "flex items-center gap-3 p-3 border rounded-xl transition-all text-left w-full",
                isSelected
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border/30 hover:border-primary/30"
              )}
            >
              <div className={cn(
                "w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0",
                isSelected ? "bg-primary/10" : "bg-muted/50"
              )}>
                <Calendar className={cn("w-4 h-4", isSelected ? "text-primary" : "text-muted-foreground")} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm">{plan.name}</span>
                  {plan.interest_rate === 0 && (
                    <Badge className="bg-primary/10 text-primary border-0 text-[10px]">0% Interest</Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {plan.installments} × KSh {installment.toLocaleString()}/mo
                  {plan.interest_rate > 0 && ` (${plan.interest_rate}% interest)`}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-foreground">KSh {installment.toLocaleString()}</p>
                <p className="text-[10px] text-muted-foreground">First due {calcDueDate(1)}</p>
              </div>
              {isSelected && <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />}
            </button>
          );
        })}
      </div>

      {selectedPlanId && (
        <div className="bg-muted/20 rounded-lg p-3 flex items-start gap-2">
          <Info className="w-3.5 h-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
          <p className="text-[10px] text-muted-foreground">
            Pay the first installment today. Remaining payments will be debited monthly via M-Pesa. 
            No hidden fees. Cancel anytime with remaining balance due.
          </p>
        </div>
      )}
    </div>
  );
};

export default BNPLSelector;
