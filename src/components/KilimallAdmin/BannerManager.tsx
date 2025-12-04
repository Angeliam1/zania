import React, { useState } from 'react';
import { useAdminBanners } from '@/hooks/useBanners';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trash2, Plus, Image } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const BannerManager = () => {
  const { banners, loading, createBanner, updateBanner, deleteBanner } = useAdminBanners();
  const [newBanner, setNewBanner] = useState({ image_url: '', title: '', subtitle: '', link_url: '/' });

  const handleCreate = async () => {
    if (!newBanner.image_url) { toast({ title: 'Image URL required', variant: 'destructive' }); return; }
    try {
      await createBanner(newBanner);
      setNewBanner({ image_url: '', title: '', subtitle: '', link_url: '/' });
      toast({ title: 'Banner created' });
    } catch (e) { toast({ title: 'Error', variant: 'destructive' }); }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Banner Manager</h1>
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Plus className="w-5 h-5" />Add Banner</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Input placeholder="Image URL" value={newBanner.image_url} onChange={e => setNewBanner({...newBanner, image_url: e.target.value})} />
          <Input placeholder="Title" value={newBanner.title} onChange={e => setNewBanner({...newBanner, title: e.target.value})} />
          <Input placeholder="Subtitle" value={newBanner.subtitle} onChange={e => setNewBanner({...newBanner, subtitle: e.target.value})} />
          <Input placeholder="Link URL" value={newBanner.link_url} onChange={e => setNewBanner({...newBanner, link_url: e.target.value})} />
          <Button onClick={handleCreate}>Add Banner</Button>
        </CardContent>
      </Card>
      <div className="grid gap-4">
        {banners.map(banner => (
          <Card key={banner.id}>
            <CardContent className="flex items-center gap-4 p-4">
              <img src={banner.image_url} alt={banner.title || ''} className="w-24 h-16 object-cover rounded" />
              <div className="flex-1"><p className="font-medium">{banner.title || 'No Title'}</p><p className="text-sm text-muted-foreground">{banner.subtitle}</p></div>
              <Button variant="destructive" size="icon" onClick={() => deleteBanner(banner.id)}><Trash2 className="w-4 h-4" /></Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default BannerManager;
