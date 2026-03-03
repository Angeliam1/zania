import React from 'react';
import { Crown, Star, Gift, ArrowRight, Copy, Check } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';
import { useLoyalty } from '@/hooks/useLoyalty';
import { toast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';

const LoyaltyWidget = () => {
  const { user } = useAuth();
  const { points, tier, referralCode, isLoading } = useLoyalty();
  const [copied, setCopied] = React.useState(false);

  if (!user) {
    return (
      <div className="px-3 md:px-4 py-4">
        <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border-primary/20 rounded-2xl overflow-hidden">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/15 rounded-xl flex items-center justify-center shrink-0">
              <Crown className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-sm">Join Digital Den Rewards</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Earn points, get discounts & exclusive deals</p>
            </div>
            <Link to="/auth">
              <Button size="sm" className="rounded-xl text-xs shrink-0">
                Join <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const copyReferralCode = () => {
    if (referralCode) {
      navigator.clipboard.writeText(`https://digitalden.co.ke/?ref=${referralCode}`);
      setCopied(true);
      toast({ title: 'Referral link copied!' });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) return null;

  const tierColors: Record<string, string> = {
    Bronze: 'from-amber-700/20 to-amber-600/5',
    Silver: 'from-slate-400/20 to-slate-300/5',
    Gold: 'from-yellow-500/20 to-yellow-400/5',
    Platinum: 'from-purple-400/20 to-purple-300/5',
  };

  return (
    <div className="px-3 md:px-4 py-4">
      <Card className={`bg-gradient-to-r ${tierColors[tier?.name || 'Bronze'] || tierColors.Bronze} border-border/50 rounded-2xl overflow-hidden`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-card rounded-xl flex items-center justify-center shadow-sm">
                <Star className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-lg">{points.toLocaleString()}</span>
                  <span className="text-xs text-muted-foreground">points</span>
                </div>
                <Badge variant="outline" className="text-[10px] h-5 mt-0.5">
                  {tier?.name || 'Bronze'} Member
                </Badge>
              </div>
            </div>
            <Button variant="outline" size="sm" className="rounded-xl text-xs gap-1.5" onClick={copyReferralCode}>
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              Refer & Earn
            </Button>
          </div>
          
          {/* Next tier progress */}
          {tier?.nextTier && (
            <div className="mt-2">
              <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                <span>{tier.name}</span>
                <span>{tier.nextTier.name} ({tier.nextTier.min_points - points} pts to go)</span>
              </div>
              <div className="h-1.5 bg-border/50 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(100, (points / tier.nextTier.min_points) * 100)}%` }}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default LoyaltyWidget;
