import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings } from 'lucide-react';

const AdminSettings = () => {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold flex items-center gap-2"><Settings className="w-6 h-6" />Settings</h1>
      <Card>
        <CardHeader><CardTitle>Store Configuration</CardTitle></CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Settings coming soon. Use Supabase dashboard for advanced configuration.</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminSettings;
