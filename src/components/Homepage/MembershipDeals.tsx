import React from 'react';
import { Crown, ArrowRight, Percent, Gift } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';

const tiers = [
  { name: 'Silver', discount: '3%', color: 'from-slate-300 to-slate-400', points: '500' },
  { name: 'Gold', discount: '5%', color: 'from-amber-400 to-yellow-500', points: '2,000' },
  { name: 'Platinum', discount: '10%', color: 'from-purple-400 to-violet-500', points: '5,000' },
];

const MembershipDeals = () => {
  const { user } = useAuth();

  return (
    <section className="px-3 md:px-4 lg:px-6 py-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-purple-500/10 rounded-xl flex items-center justify-center">
            <Crown className="w-4 h-4 text-purple-600" />
          </div>
          <div>
            <h2 className="text-lg font-black text-foreground tracking-tight">Membership Perks</h2>
            <p className="text-xs text-muted-foreground">Earn points, unlock discounts</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {tiers.map((tier) => (
          <div key={tier.name} className="bg-card rounded-2xl border border-border/30 p-4 text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
            <div className={`w-10 h-10 bg-gradient-to-br ${tier.color} rounded-xl flex items-center justify-center mx-auto mb-2.5 shadow-md`}>
              <Percent className="w-4 h-4 text-white" />
            </div>
            <h3 className="text-sm font-bold text-foreground">{tier.name}</h3>
            <p className="text-2xl font-black text-primary mt-1">{tier.discount}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">off all orders</p>
            <p className="text-[10px] text-muted-foreground mt-2 bg-muted/50 rounded-lg py-1">
              {tier.points}+ points
            </p>
          </div>
        ))}
      </div>

      {!user && (
        <div className="mt-3 text-center">
          <Link to="/auth">
            <Button variant="outline" size="sm" className="rounded-xl text-xs font-semibold gap-1.5">
              <Gift className="w-3.5 h-3.5" />
              Join Free & Start Earning
              <ArrowRight className="w-3 h-3" />
            </Button>
          </Link>
        </div>
      )}
    </section>
  );
};

export default MembershipDeals;
