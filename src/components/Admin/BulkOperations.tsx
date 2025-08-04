import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { 
  Upload, 
  Download, 
  FileSpreadsheet, 
  Package, 
  Percent,
  CheckCircle2,
  XCircle,
  Info
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { useCategories } from '@/hooks/useCategories';

interface BulkUpdateResult {
  success: number;
  failed: number;
  errors: string[];
}

const BulkOperations = () => {
  const { products, refetch } = useDatabaseProducts();
  const { categories } = useCategories();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [lastResult, setLastResult] = useState<BulkUpdateResult | null>(null);
  const [priceUpdateValue, setPriceUpdateValue] = useState('');
  const [priceUpdateType, setPriceUpdateType] = useState<'percentage' | 'amount'>('percentage');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Generate CSV template
  const downloadTemplate = () => {
    const headers = [
      'sku',
      'name', 
      'description',
      'price',
      'cost',
      'stock_quantity',
      'min_stock_level',
      'category_id',
      'barcode'
    ];
    
    const csvContent = [
      headers.join(','),
      // Add one example row
      'EXAMPLE001,"Sample Product","This is a sample product",999.99,500.00,50,10,"' + (categories[0]?.id || '') + '",1234567890123'
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'products-template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Export current products
  const exportProducts = () => {
    if (!products?.length) {
      toast({
        title: "No data",
        description: "No products to export",
        variant: "destructive",
      });
      return;
    }

    const headers = [
      'sku',
      'name', 
      'description',
      'price',
      'cost',
      'stock_quantity',
      'min_stock_level',
      'category_id',
      'barcode',
      'is_active'
    ];
    
    const csvContent = [
      headers.join(','),
      ...products.map(product => [
        product.sku,
        `"${product.name}"`,
        `"${product.description || ''}"`,
        product.price,
        product.cost,
        product.stock_quantity,
        product.min_stock_level,
        product.category_id || '',
        product.barcode || '',
        product.is_active
      ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `products-export-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Parse CSV content
  const parseCSV = (content: string) => {
    const lines = content.split('\n').filter(line => line.trim());
    if (lines.length < 2) throw new Error('CSV must have at least a header and one data row');
    
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const requiredHeaders = ['sku', 'name', 'price'];
    
    for (const required of requiredHeaders) {
      if (!headers.includes(required)) {
        throw new Error(`Missing required column: ${required}`);
      }
    }
    
    const products = [];
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      if (values.length !== headers.length) continue;
      
      const product: any = {};
      headers.forEach((header, index) => {
        let value: any = values[index]?.trim().replace(/"/g, '');
        
        // Convert numeric fields
        if (['price', 'cost', 'stock_quantity', 'min_stock_level'].includes(header)) {
          value = parseFloat(value) || 0;
        }
        // Convert boolean fields
        else if (header === 'is_active') {
          value = value.toLowerCase() === 'true' || value === '1';
        }
        
        product[header] = value;
      });
      
      products.push(product);
    }
    
    return products;
  };

  // Handle bulk import
  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      toast({
        title: "Invalid file type",
        description: "Please select a CSV file",
        variant: "destructive",
      });
      return;
    }

    try {
      setUploading(true);
      setProgress(0);
      
      const content = await file.text();
      const parsedProducts = parseCSV(content);
      
      const result: BulkUpdateResult = {
        success: 0,
        failed: 0,
        errors: []
      };

      for (let i = 0; i < parsedProducts.length; i++) {
        try {
          const product = parsedProducts[i];
          setProgress((i / parsedProducts.length) * 100);
          
          const { error } = await supabase
            .from('products')
            .upsert(product, { onConflict: 'sku' });
          
          if (error) throw error;
          result.success++;
        } catch (error) {
          result.failed++;
          result.errors.push(`Row ${i + 2}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
      }
      
      setLastResult(result);
      setProgress(100);
      
      toast({
        title: "Import completed",
        description: `${result.success} products imported, ${result.failed} failed`,
      });
      
      refetch();
    } catch (error) {
      toast({
        title: "Import failed",
        description: error instanceof Error ? error.message : 'Unknown error',
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  // Handle bulk price update
  const handlePriceUpdate = async () => {
    if (!priceUpdateValue) {
      toast({
        title: "Invalid input",
        description: "Please enter a value for price update",
        variant: "destructive",
      });
      return;
    }

    const value = parseFloat(priceUpdateValue);
    if (isNaN(value)) {
      toast({
        title: "Invalid input",
        description: "Please enter a valid number",
        variant: "destructive",
      });
      return;
    }

    try {
      setUploading(true);
      
      // Update manually since RPC functions don't exist yet
      if (!products) throw new Error('No products found');
      
      for (const product of products) {
        const newPrice = priceUpdateType === 'percentage' 
          ? product.price * (1 + value / 100)
          : product.price + value;
        
        await supabase
          .from('products')
          .update({ price: Math.max(0, newPrice) })
          .eq('id', product.id);
      }
      
      toast({
        title: "Success",
        description: `Prices updated by ${value}${priceUpdateType === 'percentage' ? '%' : ' KSh'}`,
      });
      
      refetch();
    } catch (error) {
      // If RPC doesn't exist, update manually
      try {
        if (!products) throw new Error('No products found');
        
        for (const product of products) {
          const newPrice = priceUpdateType === 'percentage' 
            ? product.price * (1 + value / 100)
            : product.price + value;
          
          await supabase
            .from('products')
            .update({ price: Math.max(0, newPrice) })
            .eq('id', product.id);
        }
        
        toast({
          title: "Success",
          description: `Prices updated by ${value}${priceUpdateType === 'percentage' ? '%' : ' KSh'}`,
        });
        
        refetch();
      } catch (fallbackError) {
        toast({
          title: "Update failed",
          description: fallbackError instanceof Error ? fallbackError.message : 'Unknown error',
          variant: "destructive",
        });
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Bulk Operations</h2>
        <p className="text-muted-foreground">Manage products in bulk with import/export and batch updates</p>
      </div>

      <Tabs defaultValue="import" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="import">Import/Export</TabsTrigger>
          <TabsTrigger value="prices">Bulk Price Update</TabsTrigger>
          <TabsTrigger value="results">Results</TabsTrigger>
        </TabsList>

        <TabsContent value="import">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Import Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Import Products
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Upload CSV File</Label>
                  <Input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv"
                    onChange={handleFileImport}
                    disabled={uploading}
                  />
                </div>
                
                {uploading && (
                  <div className="space-y-2">
                    <Label>Import Progress</Label>
                    <Progress value={progress} />
                    <p className="text-sm text-muted-foreground">{Math.round(progress)}% complete</p>
                  </div>
                )}
                
                <Button 
                  onClick={downloadTemplate} 
                  variant="outline" 
                  className="w-full"
                >
                  <FileSpreadsheet className="h-4 w-4 mr-2" />
                  Download CSV Template
                </Button>
                
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="flex items-start gap-2">
                    <Info className="h-4 w-4 text-blue-500 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-blue-900 dark:text-blue-100">CSV Format Requirements:</p>
                      <ul className="text-blue-700 dark:text-blue-200 mt-1 space-y-1">
                        <li>• Required: sku, name, price</li>
                        <li>• Optional: description, cost, stock_quantity, etc.</li>
                        <li>• Use double quotes for text with commas</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Export Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="h-5 w-5" />
                  Export Products
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Export all products to CSV format for backup or editing
                </p>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium">Total Products</p>
                    <p className="text-2xl font-bold">{products?.length || 0}</p>
                  </div>
                  <div>
                    <p className="font-medium">Categories</p>
                    <p className="text-2xl font-bold">{categories?.length || 0}</p>
                  </div>
                </div>
                
                <Button 
                  onClick={exportProducts} 
                  className="w-full"
                  disabled={!products?.length}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export to CSV
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="prices">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Percent className="h-5 w-5" />
                Bulk Price Update
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Update Type</Label>
                  <div className="flex gap-2">
                    <Button
                      variant={priceUpdateType === 'percentage' ? 'default' : 'outline'}
                      onClick={() => setPriceUpdateType('percentage')}
                      className="flex-1"
                    >
                      Percentage
                    </Button>
                    <Button
                      variant={priceUpdateType === 'amount' ? 'default' : 'outline'}
                      onClick={() => setPriceUpdateType('amount')}
                      className="flex-1"
                    >
                      Fixed Amount
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label>
                    Value ({priceUpdateType === 'percentage' ? '%' : 'KSh'})
                  </Label>
                  <Input
                    type="number"
                    value={priceUpdateValue}
                    onChange={(e) => setPriceUpdateValue(e.target.value)}
                    placeholder={priceUpdateType === 'percentage' ? 'e.g., 10' : 'e.g., 100'}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>&nbsp;</Label>
                  <Button 
                    onClick={handlePriceUpdate}
                    disabled={uploading || !priceUpdateValue}
                    className="w-full"
                  >
                    <Package className="h-4 w-4 mr-2" />
                    Update All Prices
                  </Button>
                </div>
              </div>
              
              <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <div className="flex items-start gap-2">
                  <Info className="h-4 w-4 text-yellow-500 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-yellow-900 dark:text-yellow-100">Warning:</p>
                    <p className="text-yellow-700 dark:text-yellow-200 mt-1">
                      This will update prices for ALL products. This action cannot be undone. 
                      Consider exporting your data first.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="results">
          <Card>
            <CardHeader>
              <CardTitle>Last Operation Results</CardTitle>
            </CardHeader>
            <CardContent>
              {lastResult ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                      <span className="font-medium">Success: {lastResult.success}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <XCircle className="h-5 w-5 text-red-500" />
                      <span className="font-medium">Failed: {lastResult.failed}</span>
                    </div>
                  </div>
                  
                  {lastResult.errors.length > 0 && (
                    <div className="space-y-2">
                      <Label>Errors:</Label>
                      <div className="max-h-48 overflow-y-auto border rounded-lg p-3 bg-red-50 dark:bg-red-900/20">
                        {lastResult.errors.map((error, index) => (
                          <p key={index} className="text-sm text-red-700 dark:text-red-200">
                            {error}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium">No operations yet</h3>
                  <p className="text-muted-foreground">
                    Results from your bulk operations will appear here
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default BulkOperations;