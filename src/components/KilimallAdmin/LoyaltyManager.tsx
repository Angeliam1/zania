import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { Crown, Plus, Edit, Trash2, Star, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface MembershipTier {
  id: string;
  name: string;
  min_points: number | null;
  discount_percent: number | null;
  icon: string | null;
  color: string | null;
  benefits: string[] | null;
  created_at: string;
}

const defaultForm = {
  name: '',
  min_points: 0,
  discount_percent: 0,
  icon: '⭐',
  color: '#D32F2F',
  benefits: '',
};

const LoyaltyManager = () => {
  const [tiers, setTiers] = useState<MembershipTier[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTier, setEditingTier] = useState<MembershipTier | null>(null);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);

  const fetchTiers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('membership_tiers')
      .select('*')
      .order('min_points', { ascending: true });

    if (!error && data) setTiers(data);
    setLoading(false);
  };

  useEffect(() => { fetchTiers(); }, []);

  const openCreate = () => {
    setEditingTier(null);
    setForm(defaultForm);
    setDialogOpen(true);
  };

  const openEdit = (tier: MembershipTier) => {
    setEditingTier(tier);
    setForm({
      name: tier.name,
      min_points: tier.min_points ?? 0,
      discount_percent: tier.discount_percent ?? 0,
      icon: tier.icon ?? '⭐',
      color: tier.color ?? '#D32F2F',
      benefits: (tier.benefits ?? []).join(', '),
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast({ title: 'Name is required', variant: 'destructive' });
      return;
    }

    setSaving(true);
    const payload = {
      name: form.name.trim(),
      min_points: Number(form.min_points),
      discount_percent: Number(form.discount_percent),
      icon: form.icon,
      color: form.color,
      benefits: form.benefits.split(',').map(b => b.trim()).filter(Boolean),
    };

    if (editingTier) {
      const { error } = await supabase
        .from('membership_tiers')
        .update(payload)
        .eq('id', editingTier.id);
      if (error) {
        toast({ title: 'Update failed', description: error.message, variant: 'destructive' });
      } else {
        toast({ title: 'Tier updated' });
      }
    } else {
      const { error } = await supabase
        .from('membership_tiers')
        .insert(payload);
      if (error) {
        toast({ title: 'Create failed', description: error.message, variant: 'destructive' });
      } else {
        toast({ title: 'Tier created' });
      }
    }

    setSaving(false);
    setDialogOpen(false);
    fetchTiers();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this tier?')) return;
    const { error } = await supabase.from('membership_tiers').delete().eq('id', id);
    if (error) {
      toast({ title: 'Delete failed', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Tier deleted' });
      fetchTiers();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Crown className="w-6 h-6 text-primary" />
            Loyalty & Membership Tiers
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Manage membership tiers, point thresholds, and benefits
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="w-4 h-4" /> Add Tier
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Star className="w-5 h-5 mx-auto text-primary mb-1" />
            <p className="text-2xl font-bold">{tiers.length}</p>
            <p className="text-xs text-muted-foreground">Total Tiers</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Users className="w-5 h-5 mx-auto text-primary mb-1" />
            <p className="text-2xl font-bold">
              {tiers.reduce((max, t) => Math.max(max, t.discount_percent ?? 0), 0)}%
            </p>
            <p className="text-xs text-muted-foreground">Max Discount</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Crown className="w-5 h-5 mx-auto text-primary mb-1" />
            <p className="text-2xl font-bold">
              {tiers.reduce((max, t) => Math.max(max, t.min_points ?? 0), 0).toLocaleString()}
            </p>
            <p className="text-xs text-muted-foreground">Top Threshold</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Star className="w-5 h-5 mx-auto text-primary mb-1" />
            <p className="text-2xl font-bold">1:100</p>
            <p className="text-xs text-muted-foreground">Points Ratio (KSh)</p>
          </CardContent>
        </Card>
      </div>

      {/* Tiers Table */}
      <Card>
        <CardHeader>
          <CardTitle>Membership Tiers</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center py-8 text-muted-foreground">Loading...</p>
          ) : tiers.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No tiers yet. Create your first one!</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Tier</TableHead>
                    <TableHead>Min Points</TableHead>
                    <TableHead>Discount</TableHead>
                    <TableHead>Benefits</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tiers.map((tier) => (
                    <TableRow key={tier.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{tier.icon || '⭐'}</span>
                          <div>
                            <p className="font-semibold">{tier.name}</p>
                            {tier.color && (
                              <div 
                                className="w-4 h-4 rounded-full border mt-0.5" 
                                style={{ backgroundColor: tier.color }} 
                              />
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>{(tier.min_points ?? 0).toLocaleString()}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{tier.discount_percent ?? 0}%</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {(tier.benefits ?? []).slice(0, 3).map((b, i) => (
                            <Badge key={i} variant="outline" className="text-[10px]">{b}</Badge>
                          ))}
                          {(tier.benefits ?? []).length > 3 && (
                            <Badge variant="outline" className="text-[10px]">+{(tier.benefits!.length - 3)} more</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="icon" onClick={() => openEdit(tier)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button variant="outline" size="icon" onClick={() => handleDelete(tier.id)} className="text-destructive hover:text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingTier ? 'Edit Tier' : 'Create Tier'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Tier Name *</Label>
              <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Gold" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Min Points</Label>
                <Input type="number" value={form.min_points} onChange={e => setForm(f => ({ ...f, min_points: Number(e.target.value) }))} />
              </div>
              <div>
                <Label>Discount %</Label>
                <Input type="number" value={form.discount_percent} onChange={e => setForm(f => ({ ...f, discount_percent: Number(e.target.value) }))} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Icon (emoji)</Label>
                <Input value={form.icon} onChange={e => setForm(f => ({ ...f, icon: e.target.value }))} placeholder="⭐" />
              </div>
              <div>
                <Label>Color</Label>
                <Input type="color" value={form.color} onChange={e => setForm(f => ({ ...f, color: e.target.value }))} />
              </div>
            </div>
            <div>
              <Label>Benefits (comma-separated)</Label>
              <Input value={form.benefits} onChange={e => setForm(f => ({ ...f, benefits: e.target.value }))} placeholder="Free shipping, Priority support, Early access" />
            </div>
            <Button onClick={handleSave} disabled={saving} className="w-full">
              {saving ? 'Saving...' : editingTier ? 'Update Tier' : 'Create Tier'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LoyaltyManager;
