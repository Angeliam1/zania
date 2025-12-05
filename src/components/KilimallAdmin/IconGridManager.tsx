import React, { useState } from 'react';
import { useAdminIconGrid } from '@/hooks/useIconGrid';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Grid3X3, Plus, Trash2, Edit } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import * as LucideIcons from 'lucide-react';

const availableIcons = [
  'Package', 'Smartphone', 'Tv', 'Laptop', 'Headphones', 'Watch', 
  'Camera', 'Gamepad2', 'Music', 'Gift', 'Shirt', 'Home',
  'Car', 'Zap', 'Star', 'Heart', 'ShoppingBag', 'Percent'
];

const IconGridManager = () => {
  const { items, loading, updateItem, createItem, deleteItem, refetch } = useAdminIconGrid();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [formData, setFormData] = useState({
    label: '',
    icon_name: 'Package',
    icon_color: '#D32F2F',
    bg_color: '#FFEBEE',
    link_url: '/products',
    display_order: 0
  });

  const resetForm = () => {
    setFormData({
      label: '',
      icon_name: 'Package',
      icon_color: '#D32F2F',
      bg_color: '#FFEBEE',
      link_url: '/products',
      display_order: 0
    });
    setEditingItem(null);
  };

  const handleCreate = async () => {
    if (!formData.label) {
      toast({ title: 'Label is required', variant: 'destructive' });
      return;
    }
    try {
      await createItem(formData);
      resetForm();
      setIsAddOpen(false);
      toast({ title: 'Icon added successfully' });
    } catch {
      toast({ title: 'Error creating icon', variant: 'destructive' });
    }
  };

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setFormData({
      label: item.label,
      icon_name: item.icon_name || 'Package',
      icon_color: item.icon_color || '#D32F2F',
      bg_color: item.bg_color || '#FFEBEE',
      link_url: item.link_url || '/products',
      display_order: item.display_order || 0
    });
    setIsEditOpen(true);
  };

  const handleUpdate = async () => {
    if (!editingItem) return;
    try {
      await updateItem(editingItem.id, formData);
      resetForm();
      setIsEditOpen(false);
      toast({ title: 'Icon updated successfully' });
    } catch {
      toast({ title: 'Error updating icon', variant: 'destructive' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this icon?')) return;
    try {
      await deleteItem(id);
      toast({ title: 'Icon deleted' });
    } catch {
      toast({ title: 'Error deleting icon', variant: 'destructive' });
    }
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      await updateItem(id, { is_active: isActive });
      toast({ title: isActive ? 'Icon activated' : 'Icon deactivated' });
    } catch {
      toast({ title: 'Error updating icon', variant: 'destructive' });
    }
  };

  const getIconComponent = (iconName: string) => {
    const Icon = (LucideIcons as any)[iconName];
    return Icon || LucideIcons.Package;
  };

  const IconForm = ({ isEdit = false }: { isEdit?: boolean }) => (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="label">Label *</Label>
        <Input
          id="label"
          value={formData.label}
          onChange={e => setFormData({ ...formData, label: e.target.value })}
          placeholder="Electronics"
        />
      </div>

      <div className="space-y-2">
        <Label>Icon</Label>
        <div className="grid grid-cols-6 gap-2 p-3 border rounded-lg max-h-40 overflow-y-auto">
          {availableIcons.map(iconName => {
            const Icon = getIconComponent(iconName);
            return (
              <button
                key={iconName}
                type="button"
                className={`p-2 rounded flex items-center justify-center transition-colors ${
                  formData.icon_name === iconName
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted hover:bg-muted/80'
                }`}
                onClick={() => setFormData({ ...formData, icon_name: iconName })}
              >
                <Icon className="w-5 h-5" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="icon_color">Icon Color</Label>
          <div className="flex gap-2">
            <Input
              id="icon_color"
              value={formData.icon_color}
              onChange={e => setFormData({ ...formData, icon_color: e.target.value })}
            />
            <input
              type="color"
              value={formData.icon_color}
              onChange={e => setFormData({ ...formData, icon_color: e.target.value })}
              className="w-10 h-10 rounded cursor-pointer"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="bg_color">Background Color</Label>
          <div className="flex gap-2">
            <Input
              id="bg_color"
              value={formData.bg_color}
              onChange={e => setFormData({ ...formData, bg_color: e.target.value })}
            />
            <input
              type="color"
              value={formData.bg_color}
              onChange={e => setFormData({ ...formData, bg_color: e.target.value })}
              className="w-10 h-10 rounded cursor-pointer"
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="link_url">Link URL</Label>
        <Input
          id="link_url"
          value={formData.link_url}
          onChange={e => setFormData({ ...formData, link_url: e.target.value })}
          placeholder="/products?category=electronics"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="display_order">Display Order</Label>
        <Input
          id="display_order"
          type="number"
          value={formData.display_order}
          onChange={e => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
        />
      </div>

      {/* Preview */}
      <div className="space-y-2">
        <Label>Preview</Label>
        <div className="flex justify-center p-4 bg-muted rounded-lg">
          <div className="flex flex-col items-center gap-2">
            <div
              className="w-14 h-14 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: formData.bg_color }}
            >
              {React.createElement(getIconComponent(formData.icon_name), {
                className: "w-7 h-7",
                style: { color: formData.icon_color }
              })}
            </div>
            <span className="text-xs font-medium">{formData.label || 'Label'}</span>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button variant="outline" onClick={() => {
          resetForm();
          isEdit ? setIsEditOpen(false) : setIsAddOpen(false);
        }}>
          Cancel
        </Button>
        <Button onClick={isEdit ? handleUpdate : handleCreate}>
          {isEdit ? 'Update Icon' : 'Add Icon'}
        </Button>
      </div>
    </div>
  );

  if (loading) {
    return <div className="text-center py-8">Loading icons...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Grid3X3 className="w-6 h-6" />
            Icon Grid Manager
          </h1>
          <p className="text-muted-foreground">Manage homepage category icons</p>
        </div>

        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add Icon
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Icon</DialogTitle>
            </DialogHeader>
            <IconForm />
          </DialogContent>
        </Dialog>
      </div>

      {/* Icons Grid Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
            {items.filter(i => i.is_active).map(item => {
              const Icon = getIconComponent(item.icon_name || 'Package');
              return (
                <div key={item.id} className="flex flex-col items-center gap-2">
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: item.bg_color || '#FFEBEE' }}
                  >
                    <Icon
                      className="w-7 h-7"
                      style={{ color: item.icon_color || '#D32F2F' }}
                    />
                  </div>
                  <span className="text-xs font-medium text-center">{item.label}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Icons List */}
      <div className="grid gap-3">
        {items.map(item => {
          const Icon = getIconComponent(item.icon_name || 'Package');
          return (
            <Card key={item.id}>
              <CardContent className="flex items-center gap-4 p-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: item.bg_color || '#FFEBEE' }}
                >
                  <Icon
                    className="w-6 h-6"
                    style={{ color: item.icon_color || '#D32F2F' }}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium">{item.label}</p>
                  <p className="text-sm text-muted-foreground truncate">{item.link_url}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Active</span>
                    <Switch
                      checked={item.is_active || false}
                      onCheckedChange={(checked) => handleToggleActive(item.id, checked)}
                    />
                  </div>
                  <Button variant="outline" size="icon" onClick={() => handleEdit(item)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="destructive" size="icon" onClick={() => handleDelete(item.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Icon</DialogTitle>
          </DialogHeader>
          <IconForm isEdit />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default IconGridManager;
