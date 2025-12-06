import React, { useState } from 'react';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { useCategories } from '@/hooks/useCategories';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { Search, FolderInput, Loader2, Package, CheckSquare } from 'lucide-react';

const BulkProductManager = () => {
  const { products, loading, refetch } = useDatabaseProducts();
  const { categories } = useCategories();
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());
  const [targetCategoryId, setTargetCategoryId] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategoryId, setFilterCategoryId] = useState<string>('all');
  const [isMoving, setIsMoving] = useState(false);

  const toggleProduct = (productId: string) => {
    setSelectedProducts(prev => {
      const newSet = new Set(prev);
      if (newSet.has(productId)) {
        newSet.delete(productId);
      } else {
        newSet.add(productId);
      }
      return newSet;
    });
  };

  const selectAll = () => {
    setSelectedProducts(new Set(filteredProducts.map(p => p.id)));
  };

  const deselectAll = () => {
    setSelectedProducts(new Set());
  };

  const handleBulkMove = async () => {
    if (selectedProducts.size === 0) {
      toast({ title: 'No products selected', variant: 'destructive' });
      return;
    }
    if (!targetCategoryId) {
      toast({ title: 'Select a target category', variant: 'destructive' });
      return;
    }

    setIsMoving(true);
    try {
      const { error } = await supabase
        .from('products')
        .update({ category_id: targetCategoryId === 'none' ? null : targetCategoryId })
        .in('id', Array.from(selectedProducts));

      if (error) throw error;

      toast({ 
        title: 'Products moved successfully', 
        description: `${selectedProducts.size} products moved to new category` 
      });
      setSelectedProducts(new Set());
      setTargetCategoryId('');
      refetch();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsMoving(false);
    }
  };

  const handleBulkFlashSale = async (enable: boolean) => {
    if (selectedProducts.size === 0) {
      toast({ title: 'No products selected', variant: 'destructive' });
      return;
    }

    setIsMoving(true);
    try {
      const { error } = await supabase
        .from('products')
        .update({ is_flash_sale: enable })
        .in('id', Array.from(selectedProducts));

      if (error) throw error;

      toast({ 
        title: enable ? 'Added to Flash Sale' : 'Removed from Flash Sale', 
        description: `${selectedProducts.size} products updated` 
      });
      setSelectedProducts(new Set());
      refetch();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } finally {
      setIsMoving(false);
    }
  };

  // Get category name by id
  const getCategoryName = (categoryId: string | null) => {
    if (!categoryId) return 'Uncategorized';
    return categories?.find(c => c.id === categoryId)?.name || 'Unknown';
  };

  // Filter products
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategoryId === 'all' || 
      (filterCategoryId === 'none' ? !p.category_id : p.category_id === filterCategoryId);
    return matchesSearch && matchesCategory;
  });

  // Get parent categories and their subcategories for the select
  const parentCategories = categories?.filter((c: any) => !c.parent_id) || [];
  const getSubcategories = (parentId: string) => 
    categories?.filter((c: any) => c.parent_id === parentId) || [];

  if (loading) {
    return <div className="text-center py-8">Loading products...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <FolderInput className="w-6 h-6" />
          Bulk Product Operations
        </h1>
        <p className="text-muted-foreground">Move multiple products between categories at once</p>
      </div>

      {/* Bulk Actions Bar */}
      {selectedProducts.size > 0 && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="py-4">
            <div className="flex flex-wrap items-center gap-4">
              <Badge variant="secondary" className="text-lg px-4 py-2">
                {selectedProducts.size} selected
              </Badge>
              
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Move to:</span>
                <Select value={targetCategoryId} onValueChange={setTargetCategoryId}>
                  <SelectTrigger className="w-[200px]">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Uncategorized</SelectItem>
                    {parentCategories.map((cat: any) => (
                      <React.Fragment key={cat.id}>
                        <SelectItem value={cat.id}>{cat.name}</SelectItem>
                        {getSubcategories(cat.id).map((subcat: any) => (
                          <SelectItem key={subcat.id} value={subcat.id}>
                            ↳ {subcat.name}
                          </SelectItem>
                        ))}
                      </React.Fragment>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={handleBulkMove} disabled={isMoving || !targetCategoryId}>
                  {isMoving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                  Move Products
                </Button>
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleBulkFlashSale(true)}
                  disabled={isMoving}
                >
                  Add to Flash Sale
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => handleBulkFlashSale(false)}
                  disabled={isMoving}
                >
                  Remove from Flash Sale
                </Button>
                <Button variant="ghost" size="sm" onClick={deselectAll}>
                  Clear Selection
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search products..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterCategoryId} onValueChange={setFilterCategoryId}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="none">Uncategorized</SelectItem>
            {parentCategories.map((cat: any) => (
              <React.Fragment key={cat.id}>
                <SelectItem value={cat.id}>{cat.name}</SelectItem>
                {getSubcategories(cat.id).map((subcat: any) => (
                  <SelectItem key={subcat.id} value={subcat.id}>
                    ↳ {subcat.name}
                  </SelectItem>
                ))}
              </React.Fragment>
            ))}
          </SelectContent>
        </Select>
        <Button variant="outline" onClick={selectAll}>
          <CheckSquare className="w-4 h-4 mr-2" />
          Select All ({filteredProducts.length})
        </Button>
      </div>

      {/* Products Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox
                    checked={selectedProducts.size === filteredProducts.length && filteredProducts.length > 0}
                    onCheckedChange={(checked) => checked ? selectAll() : deselectAll()}
                  />
                </TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Current Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Flash Sale</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No products found</p>
                  </TableCell>
                </TableRow>
              ) : (
                filteredProducts.map(product => (
                  <TableRow 
                    key={product.id}
                    className={selectedProducts.has(product.id) ? 'bg-primary/5' : ''}
                  >
                    <TableCell>
                      <Checkbox
                        checked={selectedProducts.has(product.id)}
                        onCheckedChange={() => toggleProduct(product.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image_url || '/placeholder.svg'}
                          alt={product.name}
                          className="w-10 h-10 object-cover rounded"
                        />
                        <span className="font-medium truncate max-w-[200px]">{product.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {getCategoryName(product.category_id)}
                      </Badge>
                    </TableCell>
                    <TableCell>KSh {product.price?.toLocaleString()}</TableCell>
                    <TableCell>{product.stock_quantity}</TableCell>
                    <TableCell>
                      {product.is_flash_sale ? (
                        <Badge className="bg-destructive">Flash Sale</Badge>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default BulkProductManager;