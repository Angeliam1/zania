import React, { useState, useRef } from 'react';
import { useAdminBanners } from '@/hooks/useBanners';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Trash2, Plus, Image, Upload, Edit, Loader2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const BannerManager = () => {
  const { banners, loading, createBanner, updateBanner, deleteBanner, refetch } = useAdminBanners();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [formData, setFormData] = useState({ 
    image_url: '', 
    title: '', 
    subtitle: '', 
    link_url: '/',
    display_order: 0
  });
  const [previewUrl, setPreviewUrl] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({ title: 'Please select an image file', variant: 'destructive' });
      return;
    }

    setUploading(true);
    setPreviewUrl(URL.createObjectURL(file));

    try {
      const fileName = `banner-${Date.now()}-${Math.random().toString(36).substring(7)}.${file.name.split('.').pop()}`;
      const filePath = `banners/${fileName}`;

      const { data, error } = await supabase.storage
        .from('product-images')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(data.path);

      setFormData(prev => ({ ...prev, image_url: urlData.publicUrl }));
      toast({ title: 'Image uploaded successfully' });
    } catch (error: any) {
      toast({ title: 'Upload failed', description: error.message, variant: 'destructive' });
      setPreviewUrl('');
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async () => {
    if (!formData.image_url) {
      toast({ title: 'Please upload an image', variant: 'destructive' });
      return;
    }
    try {
      await createBanner(formData);
      setFormData({ image_url: '', title: '', subtitle: '', link_url: '/', display_order: 0 });
      setPreviewUrl('');
      setIsAddOpen(false);
      toast({ title: 'Banner created successfully' });
    } catch (e) {
      toast({ title: 'Error creating banner', variant: 'destructive' });
    }
  };

  const handleEdit = (banner: any) => {
    setEditingBanner(banner);
    setFormData({
      image_url: banner.image_url,
      title: banner.title || '',
      subtitle: banner.subtitle || '',
      link_url: banner.link_url || '/',
      display_order: banner.display_order || 0
    });
    setPreviewUrl(banner.image_url);
    setIsEditOpen(true);
  };

  const handleUpdate = async () => {
    if (!editingBanner) return;
    try {
      await updateBanner(editingBanner.id, formData);
      setIsEditOpen(false);
      setEditingBanner(null);
      setPreviewUrl('');
      toast({ title: 'Banner updated successfully' });
    } catch (e) {
      toast({ title: 'Error updating banner', variant: 'destructive' });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this banner?')) return;
    try {
      await deleteBanner(id);
      toast({ title: 'Banner deleted' });
    } catch (e) {
      toast({ title: 'Error deleting banner', variant: 'destructive' });
    }
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    try {
      await updateBanner(id, { is_active: isActive });
      toast({ title: isActive ? 'Banner activated' : 'Banner deactivated' });
    } catch (e) {
      toast({ title: 'Error updating banner', variant: 'destructive' });
    }
  };

  const BannerForm = ({ isEdit = false }: { isEdit?: boolean }) => (
    <div className="space-y-4">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileSelect}
      />
      
      <div className="space-y-2">
        <Label>Banner Image</Label>
        <div 
          className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 transition-colors"
          onClick={() => fileInputRef.current?.click()}
        >
          {uploading ? (
            <div className="py-8">
              <Loader2 className="w-8 h-8 mx-auto animate-spin text-primary" />
              <p className="mt-2 text-sm text-muted-foreground">Uploading...</p>
            </div>
          ) : previewUrl ? (
            <div className="relative">
              <img src={previewUrl} alt="Preview" className="max-h-40 mx-auto rounded" />
              <p className="mt-2 text-sm text-muted-foreground">Click to change image</p>
            </div>
          ) : (
            <div className="py-8">
              <Upload className="w-8 h-8 mx-auto text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">Click to upload banner image</p>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">Title (Optional)</Label>
        <Input 
          id="title"
          placeholder="Banner Title" 
          value={formData.title} 
          onChange={e => setFormData({...formData, title: e.target.value})} 
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="subtitle">Subtitle (Optional)</Label>
        <Input 
          id="subtitle"
          placeholder="Banner Subtitle" 
          value={formData.subtitle} 
          onChange={e => setFormData({...formData, subtitle: e.target.value})} 
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="link">Link URL</Label>
        <Input 
          id="link"
          placeholder="/products or /deals" 
          value={formData.link_url} 
          onChange={e => setFormData({...formData, link_url: e.target.value})} 
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="order">Display Order</Label>
        <Input 
          id="order"
          type="number"
          placeholder="0" 
          value={formData.display_order} 
          onChange={e => setFormData({...formData, display_order: parseInt(e.target.value) || 0})} 
        />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button variant="outline" onClick={() => {
          isEdit ? setIsEditOpen(false) : setIsAddOpen(false);
          setPreviewUrl('');
          setFormData({ image_url: '', title: '', subtitle: '', link_url: '/', display_order: 0 });
        }}>
          Cancel
        </Button>
        <Button onClick={isEdit ? handleUpdate : handleCreate} disabled={uploading || !formData.image_url}>
          {isEdit ? 'Update Banner' : 'Add Banner'}
        </Button>
      </div>
    </div>
  );

  if (loading) {
    return <div className="text-center py-8">Loading banners...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Image className="w-6 h-6" />
            Banner Manager
          </h1>
          <p className="text-muted-foreground">Manage hero slider banners</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add Banner
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add New Banner</DialogTitle>
            </DialogHeader>
            <BannerForm />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {banners.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No banners yet. Add your first banner above.
            </CardContent>
          </Card>
        ) : (
          banners.map(banner => (
            <Card key={banner.id}>
              <CardContent className="flex items-center gap-4 p-4">
                <img 
                  src={banner.image_url} 
                  alt={banner.title || 'Banner'} 
                  className="w-32 h-20 object-cover rounded" 
                />
                <div className="flex-1">
                  <p className="font-medium">{banner.title || 'No Title'}</p>
                  <p className="text-sm text-muted-foreground">{banner.subtitle || 'No subtitle'}</p>
                  <p className="text-xs text-muted-foreground">Order: {banner.display_order}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Active</span>
                    <Switch 
                      checked={banner.is_active || false}
                      onCheckedChange={(checked) => handleToggleActive(banner.id, checked)}
                    />
                  </div>
                  <Button variant="outline" size="icon" onClick={() => handleEdit(banner)}>
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button variant="destructive" size="icon" onClick={() => handleDelete(banner.id)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Banner</DialogTitle>
          </DialogHeader>
          <BannerForm isEdit />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BannerManager;
