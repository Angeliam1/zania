import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import {
  Store, Shield, DollarSign, BarChart3, Loader2, CheckCircle, ArrowRight, ArrowLeft,
  FileText, Building2, Phone, Mail, MapPin, CreditCard, Smartphone, TrendingUp,
  Award, Users, Package, Zap, Globe
} from 'lucide-react';

interface VendorOnboardingProps {
  onComplete: () => void;
}

const STEPS = ['Welcome', 'Agreement', 'Business Details', 'Payout Setup', 'Review & Submit'];

const VendorOnboarding: React.FC<VendorOnboardingProps> = ({ onComplete }) => {
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [form, setForm] = useState({
    store_name: '',
    store_description: '',
    business_registration: '',
    kra_pin: '',
    phone: '',
    email: user?.email || '',
    address: '',
    payout_method: 'mpesa' as 'mpesa' | 'bank',
    mpesa_number: '',
    bank_name: '',
    bank_account_number: '',
    bank_account_name: '',
  });

  const updateForm = (field: string, value: string) => setForm(f => ({ ...f, [field]: value }));

  const canProceed = () => {
    switch (step) {
      case 0: return true;
      case 1: return agreed;
      case 2: return form.store_name.trim().length >= 3 && form.phone.trim().length >= 9;
      case 3: return form.payout_method === 'mpesa'
        ? form.mpesa_number.trim().length >= 9
        : form.bank_name.trim() && form.bank_account_number.trim() && form.bank_account_name.trim();
      default: return true;
    }
  };

  const handleSubmit = async () => {
    if (!user) return;
    setSubmitting(true);
    const { error } = await supabase.from('vendors').insert({
      user_id: user.id,
      store_name: form.store_name,
      store_description: form.store_description,
      business_registration: form.business_registration || null,
      kra_pin: form.kra_pin || null,
      phone: form.phone,
      email: form.email,
      address: form.address,
      payout_method: form.payout_method,
      mpesa_number: form.payout_method === 'mpesa' ? form.mpesa_number : null,
      bank_name: form.payout_method === 'bank' ? form.bank_name : null,
      bank_account_number: form.payout_method === 'bank' ? form.bank_account_number : null,
      bank_account_name: form.payout_method === 'bank' ? form.bank_account_name : null,
      agreed_to_terms: true,
      agreed_at: new Date().toISOString(),
    } as any);
    if (error) {
      toast({ title: 'Submission failed', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Application submitted!', description: 'Our team will review your application within 24-48 hours.' });
      onComplete();
    }
    setSubmitting(false);
  };

  // Step 0: Welcome / Landing
  const renderWelcome = () => (
    <div className="space-y-6">
      <div className="text-center">
        <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Store className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-2xl md:text-3xl font-black tracking-tight">Sell on ZANIA Marketplace</h1>
        <p className="text-muted-foreground mt-2 max-w-md mx-auto text-sm">
          Join Kenya's fastest-growing multi-vendor marketplace. Reach thousands of customers and grow your business.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[
          { icon: Users, title: 'Thousands of Buyers', desc: 'Access a large, active customer base across Kenya' },
          { icon: DollarSign, title: 'Low 10% Commission', desc: 'Keep 90% of every sale you make on the platform' },
          { icon: TrendingUp, title: 'Sales Dashboard', desc: 'Real-time analytics, orders, and performance tracking' },
          { icon: Zap, title: 'AI-Powered Tools', desc: 'Auto-generate product descriptions, specs & SEO tags' },
          { icon: Smartphone, title: 'M-Pesa Payouts', desc: 'Get paid directly to M-Pesa or your bank account' },
          { icon: Shield, title: 'Seller Protection', desc: 'Dispute resolution and fraud prevention built-in' },
        ].map(({ icon: Icon, title, desc }) => (
          <Card key={title} className="border-border/40">
            <CardContent className="p-4 flex gap-3">
              <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-semibold text-sm">{title}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-muted/30 border-border/40">
        <CardContent className="p-4">
          <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary" /> How It Works
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            {[
              { step: '1', label: 'Apply', desc: 'Fill out your business details' },
              { step: '2', label: 'Get Approved', desc: 'Our team verifies your info' },
              { step: '3', label: 'List Products', desc: 'Add products with AI tools' },
              { step: '4', label: 'Start Earning', desc: 'Receive orders and payouts' },
            ].map(s => (
              <div key={s.step} className="text-center">
                <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center mx-auto font-bold text-sm mb-1.5">{s.step}</div>
                <p className="text-xs font-bold">{s.label}</p>
                <p className="text-[10px] text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-4">
          <h3 className="font-bold text-sm mb-2">Commission & Payout Policy</h3>
          <ul className="text-xs text-muted-foreground space-y-1.5">
            <li className="flex items-start gap-2"><CheckCircle className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" /> Standard commission: <strong className="text-foreground">10%</strong> per sale (negotiable for high-volume sellers)</li>
            <li className="flex items-start gap-2"><CheckCircle className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" /> Payouts processed weekly via M-Pesa or bank transfer</li>
            <li className="flex items-start gap-2"><CheckCircle className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" /> Minimum payout threshold: KSh 500</li>
            <li className="flex items-start gap-2"><CheckCircle className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" /> Transparent dashboard with real-time earnings tracking</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );

  // Step 1: Agreement
  const renderAgreement = () => (
    <div className="space-y-5">
      <div className="text-center">
        <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-3">
          <FileText className="w-7 h-7 text-primary" />
        </div>
        <h2 className="text-xl font-black">Vendor Agreement</h2>
        <p className="text-xs text-muted-foreground mt-1">Please review and accept before proceeding</p>
      </div>

      <Card className="border-border/40">
        <CardContent className="p-4 max-h-64 overflow-y-auto">
          <h4 className="font-bold text-sm mb-2">ZANIA Marketplace Vendor Terms & Conditions</h4>
          <div className="text-xs text-muted-foreground space-y-3 leading-relaxed">
            <p><strong className="text-foreground">1. Eligibility:</strong> Vendors must be registered businesses or individuals with valid identification operating in Kenya. By joining ZANIA, you confirm you have the legal authority to sell the listed products.</p>
            <p><strong className="text-foreground">2. Commission & Fees:</strong> ZANIA charges a standard 10% commission on each completed sale. Commission rates may vary by product category and can be negotiated for high-volume sellers. All fees are deducted before payout.</p>
            <p><strong className="text-foreground">3. Product Listings:</strong> All products must comply with Kenyan laws. ZANIA reserves the right to remove listings that violate policies, contain misleading information, or infringe intellectual property. Counterfeit goods are strictly prohibited.</p>
            <p><strong className="text-foreground">4. Order Fulfillment:</strong> Vendors must fulfill orders within the stated delivery timeline. Consistent failure to fulfill orders may result in account suspension. Vendors are responsible for packaging and shipping quality.</p>
            <p><strong className="text-foreground">5. Payouts:</strong> Earnings are processed weekly. Minimum payout is KSh 500. Payouts are made via M-Pesa or bank transfer as configured in your vendor profile. ZANIA is not liable for delays caused by payment processors.</p>
            <p><strong className="text-foreground">6. Returns & Disputes:</strong> Vendors must honor the ZANIA return policy. Disputes are handled through the platform's resolution center. ZANIA's decision on disputes is final.</p>
            <p><strong className="text-foreground">7. Account Suspension:</strong> ZANIA may suspend or terminate vendor accounts for policy violations, fraudulent activity, consistently low ratings, or non-compliance with terms.</p>
            <p><strong className="text-foreground">8. Data & Privacy:</strong> Vendor data is handled per ZANIA's privacy policy. Customer data shared for order fulfillment must not be used for marketing without consent.</p>
            <p><strong className="text-foreground">9. Liability:</strong> ZANIA is a marketplace platform and does not take ownership of products. Vendors are solely responsible for product quality, accuracy, and legal compliance.</p>
            <p><strong className="text-foreground">10. Amendments:</strong> ZANIA reserves the right to update these terms. Vendors will be notified of material changes and continued use constitutes acceptance.</p>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-start gap-3 p-4 bg-muted/30 rounded-xl border border-border/40">
        <Checkbox
          id="agree"
          checked={agreed}
          onCheckedChange={(checked) => setAgreed(checked === true)}
          className="mt-0.5"
        />
        <label htmlFor="agree" className="text-sm cursor-pointer leading-relaxed">
          I have read, understood, and agree to the <strong>ZANIA Marketplace Vendor Terms & Conditions</strong> and the{' '}
          <span className="text-primary underline cursor-pointer">Vendor Agreement</span>. I confirm that all information I provide is accurate.
        </label>
      </div>

      {!agreed && (
        <p className="text-xs text-destructive text-center">You must accept the terms to proceed</p>
      )}
    </div>
  );

  // Step 2: Business Details
  const renderBusinessDetails = () => (
    <div className="space-y-5">
      <div className="text-center">
        <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-3">
          <Building2 className="w-7 h-7 text-primary" />
        </div>
        <h2 className="text-xl font-black">Business Details</h2>
        <p className="text-xs text-muted-foreground mt-1">Tell us about your business</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Store / Business Name *</label>
          <Input value={form.store_name} onChange={e => updateForm('store_name', e.target.value)} placeholder="e.g. TechWorld Kenya" className="mt-1" />
        </div>
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Store Description</label>
          <Textarea value={form.store_description} onChange={e => updateForm('store_description', e.target.value)} placeholder="Describe what you sell and your business..." className="mt-1" rows={3} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Business Registration / Certificate</label>
            <Input value={form.business_registration} onChange={e => updateForm('business_registration', e.target.value)} placeholder="Registration number (optional)" className="mt-1" />
            <p className="text-[10px] text-muted-foreground mt-0.5">Optional now, may be required for verification</p>
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">KRA PIN</label>
            <Input value={form.kra_pin} onChange={e => updateForm('kra_pin', e.target.value)} placeholder="e.g. A012345678X" className="mt-1" />
            <p className="text-[10px] text-muted-foreground mt-0.5">Required for tax compliance</p>
          </div>
        </div>

        <div className="border-t border-border/40 pt-4">
          <h3 className="text-sm font-bold mb-3 flex items-center gap-2"><Phone className="w-4 h-4 text-primary" /> Contact Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Phone Number *</label>
              <Input value={form.phone} onChange={e => updateForm('phone', e.target.value)} placeholder="+254 7XX XXX XXX" className="mt-1" />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Email *</label>
              <Input value={form.email} onChange={e => updateForm('email', e.target.value)} placeholder="business@email.com" className="mt-1" />
            </div>
          </div>
          <div className="mt-3">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Business Address</label>
            <Input value={form.address} onChange={e => updateForm('address', e.target.value)} placeholder="Physical business location" className="mt-1" />
          </div>
        </div>
      </div>
    </div>
  );

  // Step 3: Payout Setup
  const renderPayoutSetup = () => (
    <div className="space-y-5">
      <div className="text-center">
        <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-3">
          <CreditCard className="w-7 h-7 text-primary" />
        </div>
        <h2 className="text-xl font-black">Payout Setup</h2>
        <p className="text-xs text-muted-foreground mt-1">How would you like to receive your earnings?</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card
          className={`cursor-pointer transition-all ${form.payout_method === 'mpesa' ? 'border-primary ring-2 ring-primary/20' : 'border-border/40 hover:border-border'}`}
          onClick={() => updateForm('payout_method', 'mpesa')}
        >
          <CardContent className="p-4 text-center">
            <Smartphone className="w-8 h-8 mx-auto mb-2 text-emerald-500" />
            <p className="font-bold text-sm">M-Pesa</p>
            <p className="text-[10px] text-muted-foreground">Instant payouts</p>
          </CardContent>
        </Card>
        <Card
          className={`cursor-pointer transition-all ${form.payout_method === 'bank' ? 'border-primary ring-2 ring-primary/20' : 'border-border/40 hover:border-border'}`}
          onClick={() => updateForm('payout_method', 'bank')}
        >
          <CardContent className="p-4 text-center">
            <Building2 className="w-8 h-8 mx-auto mb-2 text-blue-500" />
            <p className="font-bold text-sm">Bank Transfer</p>
            <p className="text-[10px] text-muted-foreground">1-3 business days</p>
          </CardContent>
        </Card>
      </div>

      {form.payout_method === 'mpesa' ? (
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">M-Pesa Phone Number *</label>
          <Input value={form.mpesa_number} onChange={e => updateForm('mpesa_number', e.target.value)} placeholder="+254 7XX XXX XXX" className="mt-1" />
          <p className="text-[10px] text-muted-foreground mt-1">This is where your earnings will be sent</p>
        </div>
      ) : (
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Bank Name *</label>
            <Select value={form.bank_name} onValueChange={v => updateForm('bank_name', v)}>
              <SelectTrigger className="mt-1"><SelectValue placeholder="Select your bank" /></SelectTrigger>
              <SelectContent>
                {['Equity Bank', 'KCB Bank', 'Co-operative Bank', 'ABSA Kenya', 'Stanbic Bank', 'Standard Chartered', 'NCBA Bank', 'I&M Bank', 'DTB Bank', 'Family Bank', 'Other'].map(b => (
                  <SelectItem key={b} value={b}>{b}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Account Name *</label>
            <Input value={form.bank_account_name} onChange={e => updateForm('bank_account_name', e.target.value)} placeholder="Name on the account" className="mt-1" />
          </div>
          <div>
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Account Number *</label>
            <Input value={form.bank_account_number} onChange={e => updateForm('bank_account_number', e.target.value)} placeholder="Bank account number" className="mt-1" />
          </div>
        </div>
      )}
    </div>
  );

  // Step 4: Review
  const renderReview = () => (
    <div className="space-y-5">
      <div className="text-center">
        <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-3">
          <CheckCircle className="w-7 h-7 text-primary" />
        </div>
        <h2 className="text-xl font-black">Review & Submit</h2>
        <p className="text-xs text-muted-foreground mt-1">Please verify your details before submitting</p>
      </div>

      <Card className="border-border/40">
        <CardContent className="p-4 space-y-4">
          <div>
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Store Name</p>
            <p className="font-semibold text-sm">{form.store_name}</p>
          </div>
          {form.store_description && (
            <div>
              <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Description</p>
              <p className="text-sm text-muted-foreground">{form.store_description}</p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            {form.business_registration && (
              <div>
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">Business Reg.</p>
                <p className="text-sm">{form.business_registration}</p>
              </div>
            )}
            {form.kra_pin && (
              <div>
                <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">KRA PIN</p>
                <p className="text-sm">{form.kra_pin}</p>
              </div>
            )}
          </div>
          <div className="border-t border-border/40 pt-3">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Contact</p>
            <p className="text-sm">{form.phone} · {form.email}</p>
            {form.address && <p className="text-xs text-muted-foreground">{form.address}</p>}
          </div>
          <div className="border-t border-border/40 pt-3">
            <p className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-1">Payout Method</p>
            <Badge variant="secondary" className="text-xs">
              {form.payout_method === 'mpesa' ? `M-Pesa: ${form.mpesa_number}` : `Bank: ${form.bank_name} - ${form.bank_account_number}`}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-amber-500/5 border-amber-500/20">
        <CardContent className="p-4">
          <p className="text-xs text-muted-foreground">
            <strong className="text-foreground">What happens next?</strong><br />
            Our team will review your application within <strong>24-48 hours</strong>. You'll receive an email/SMS notification once approved. After approval, you can immediately start listing products and accepting orders.
          </p>
        </CardContent>
      </Card>
    </div>
  );

  const stepContent = [renderWelcome, renderAgreement, renderBusinessDetails, renderPayoutSetup, renderReview];

  return (
    <div className="max-w-2xl mx-auto">
      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                i < step ? 'bg-primary text-primary-foreground' :
                i === step ? 'bg-primary text-primary-foreground ring-2 ring-primary/30' :
                'bg-muted text-muted-foreground'
              }`}>
                {i < step ? <CheckCircle className="w-4 h-4" /> : i + 1}
              </div>
              {i < STEPS.length - 1 && (
                <div className={`hidden sm:block w-8 md:w-12 h-0.5 mx-1 ${i < step ? 'bg-primary' : 'bg-muted'}`} />
              )}
            </div>
          ))}
        </div>
        <p className="text-xs text-center text-muted-foreground font-medium">{STEPS[step]}</p>
      </div>

      {/* Content */}
      {stepContent[step]()}

      {/* Navigation */}
      <div className="flex justify-between mt-6 gap-3">
        <Button
          variant="outline"
          onClick={() => setStep(s => s - 1)}
          disabled={step === 0}
          className="rounded-xl"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button
            onClick={() => setStep(s => s + 1)}
            disabled={!canProceed()}
            className="rounded-xl flex-1 sm:flex-none"
          >
            Continue <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        ) : (
          <Button
            onClick={handleSubmit}
            disabled={submitting}
            className="rounded-xl flex-1 sm:flex-none bg-primary"
          >
            {submitting ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Submitting...</> : 'Submit Application'}
          </Button>
        )}
      </div>
    </div>
  );
};

export default VendorOnboarding;
