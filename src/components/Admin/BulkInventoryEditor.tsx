import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Save, Loader2, Package, Search, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface ProductInventory {
  id: string;
  name: string;
  sku: string;
  price: number;
  stock_quantity: number;
  original_price: number;
  original_stock: number;
  hasChanges: boolean;
}

const BulkInventoryEditor = () => {
  const [products, setProducts] = useState<ProductInventory[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('id, name, sku, price, stock_quantity')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;

      setProducts((data || []).map(p => ({
        ...p,
        original_price: p.price,
        original_stock: p.stock_quantity,
        hasChanges: false,
      })));
    } catch (error) {
      console.error('Error fetching products:', error);
      toast({
        title: "Error",
        description: "Failed to fetch products",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handlePriceChange = (id: string, value: string) => {
    const numValue = parseFloat(value) || 0;
    setProducts(prev => prev.map(p => {
      if (p.id === id) {
        return {
          ...p,
          price: numValue,
          hasChanges: numValue !== p.original_price || p.stock_quantity !== p.original_stock,
        };
      }
      return p;
    }));
  };

  const handleStockChange = (id: string, value: string) => {
    const numValue = parseInt(value) || 0;
    setProducts(prev => prev.map(p => {
      if (p.id === id) {
        return {
          ...p,
          stock_quantity: numValue,
          hasChanges: p.price !== p.original_price || numValue !== p.original_stock,
        };
      }
      return p;
    }));
  };

  const handleSaveAll = async () => {
    const changedProducts = products.filter(p => p.hasChanges);
    
    if (changedProducts.length === 0) {
      toast({
        title: "No changes",
        description: "No products have been modified",
      });
      return;
    }

    setSaving(true);
    try {
      for (const product of changedProducts) {
        const { error } = await supabase
          .from('products')
          .update({
            price: product.price,
            stock_quantity: product.stock_quantity,
            updated_at: new Date().toISOString(),
          })
          .eq('id', product.id);

        if (error) throw error;
      }

      toast({
        title: "Success",
        description: `Updated ${changedProducts.length} product(s)`,
      });

      // Refresh to get updated data
      await fetchProducts();
    } catch (error) {
      console.error('Error saving products:', error);
      toast({
        title: "Error",
        description: "Failed to save changes",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const changedCount = products.filter(p => p.hasChanges).length;

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-muted-foreground">Loading inventory...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Package className="h-6 w-6 text-primary" />
            Bulk Inventory Editor
          </h2>
          <p className="text-muted-foreground">
            Update prices and stock levels for multiple products at once
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={fetchProducts} disabled={saving}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button 
            onClick={handleSaveAll} 
            disabled={changedCount === 0 || saving}
            className="gap-2"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save All Changes
            {changedCount > 0 && (
              <Badge variant="secondary" className="ml-1">
                {changedCount}
              </Badge>
            )}
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="text-sm text-muted-foreground">
              {filteredProducts.length} products
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-[40%]">Product</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead className="text-right">Price (KSh)</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProducts.map((product) => (
                  <TableRow 
                    key={product.id}
                    className={product.hasChanges ? 'bg-primary/5' : ''}
                  >
                    <TableCell>
                      <div className="font-medium text-sm line-clamp-2">
                        {product.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="text-xs bg-muted px-2 py-1 rounded">
                        {product.sku}
                      </code>
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        value={product.price}
                        onChange={(e) => handlePriceChange(product.id, e.target.value)}
                        className="w-28 text-right ml-auto"
                        min="0"
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        value={product.stock_quantity}
                        onChange={(e) => handleStockChange(product.id, e.target.value)}
                        className="w-24 text-right ml-auto"
                        min="0"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      {product.hasChanges ? (
                        <Badge className="bg-primary/20 text-primary border-primary/30">
                          Modified
                        </Badge>
                      ) : product.stock_quantity <= 5 ? (
                        <Badge variant="destructive">Low Stock</Badge>
                      ) : (
                        <Badge variant="secondary">OK</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              No products found matching "{searchTerm}"
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default BulkInventoryEditor;