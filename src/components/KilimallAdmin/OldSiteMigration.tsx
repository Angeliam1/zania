import React, { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';
import { Upload, AlertCircle } from 'lucide-react';

const OldSiteMigration = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black">Migrate Products</h1>
        <p className="text-muted-foreground text-sm">Import products from external sources</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-sm">
            <Upload className="w-4 h-4" />
            Product Migration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-xl">
            <AlertCircle className="w-5 h-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm font-medium">Old site migration completed</p>
              <p className="text-xs text-muted-foreground mt-1">
                Products have been migrated from the old digitalden.co.ke site. 
                Old image URLs from the paused storage have been cleared. 
                Please upload fresh product images through the Product Manager.
              </p>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            To add new products, use the <strong>Product Manager</strong> or <strong>CSV Upload</strong> tools.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default OldSiteMigration;
