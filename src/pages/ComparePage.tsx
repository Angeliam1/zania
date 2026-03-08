import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { X, Plus, Star, ShoppingCart, Scale, Check, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCompare } from '@/context/CompareContext';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';
import { useCart } from '@/context/CartContext';
import { convertDatabaseProductToProduct } from '@/utils/productUtils';
import { toast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const ComparePage = () => {
  const { compareIds, removeFromCompare, addToCompare, clearCompare } = useCompare();
  const { products: dbProducts } = useDatabaseProducts();
  const { addItem } = useCart();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  // Get product details for compare items
  const selectedProducts = compareIds
    .map(id => {
      const dbProduct = dbProducts.find(p => p.id === id);
      if (!dbProduct) return null;
      const product = convertDatabaseProductToProduct(dbProduct);
      return { ...product, stockLevel: dbProduct.stock_quantity, warranty: (dbProduct as any).warranty, weight: (dbProduct as any).weight, dimensions: (dbProduct as any).dimensions, description: dbProduct.description };
    })
    .filter(Boolean) as Array<ReturnType<typeof convertDatabaseProductToProduct> & { stockLevel: number; warranty: string | null; weight: number | null; dimensions: string | null; description: string | null }>;

  const availableProducts = dbProducts.filter(p => !compareIds.includes(p.id));

  const handleAddToCart = (product: any) => {
    addItem(product);
    toast({
      title: "Added to cart",
      description: `${product.name} added to your cart.`,
    });
  };

  const handleAddProduct = (productId: string) => {
    addToCompare(productId);
    setIsDialogOpen(false);
  };

  const features = [
    { key: 'price', label: 'Price' },
    { key: 'category', label: 'Category' },
    { key: 'brand', label: 'Brand' },
    { key: 'stock', label: 'Stock Status' },
    { key: 'rating', label: 'Rating' },
    { key: 'warranty', label: 'Warranty' },
    { key: 'weight', label: 'Weight' },
    { key: 'dimensions', label: 'Dimensions' },
    { key: 'description', label: 'Description' },
  ];

  const getFeatureValue = (product: typeof selectedProducts[0], featureKey: string) => {
    switch (featureKey) {
      case 'price': {
        const lowestPrice = Math.min(...selectedProducts.map(p => p.price || Infinity));
        const isBest = selectedProducts.length > 1 && product.price === lowestPrice;
        return (
          <div className={cn("font-bold text-lg text-primary", isBest && "ring-2 ring-green-500/50 rounded-lg p-1")}>
            KSh {product.price?.toLocaleString()}
            {product.originalPrice && (
              <span className="text-sm text-muted-foreground line-through ml-2">
                KSh {product.originalPrice.toLocaleString()}
              </span>
            )}
            {isBest && <Badge className="ml-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 text-[10px] px-1">Lowest</Badge>}
          </div>
        );
      }
      case 'category':
        return <Badge variant="secondary">{product.category || 'Uncategorized'}</Badge>;
      case 'brand':
        return <span className="font-medium">{product.brand || 'Unknown'}</span>;
      case 'stock':
        return product.stockLevel > 0 ? (
          <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
            <Check className="w-3 h-3 mr-1" />
            In Stock ({product.stockLevel})
          </Badge>
        ) : (
          <Badge variant="destructive">Out of Stock</Badge>
        );
      case 'rating': {
        const bestRating = Math.max(...selectedProducts.map(p => p.rating || 0));
        const isBest = selectedProducts.length > 1 && (product.rating || 0) === bestRating && bestRating > 0;
        return (
          <div className={cn("flex items-center gap-1 justify-center", isBest && "ring-2 ring-green-500/50 rounded-lg p-1")}>
            <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
            <span className="font-medium">{product.rating?.toFixed(1) || 'N/A'}</span>
            <span className="text-muted-foreground text-sm">({product.reviews || 0})</span>
            {isBest && <Badge className="ml-1 bg-green-100 text-green-800 text-[10px] px-1">Best</Badge>}
          </div>
        );
      }
      case 'warranty':
        return <span className="text-sm">{product.warranty || 'Not specified'}</span>;
      case 'weight':
        return <span className="text-sm">{product.weight ? `${product.weight} kg` : 'Not specified'}</span>;
      case 'dimensions':
        return <span className="text-sm">{product.dimensions || 'Not specified'}</span>;
      case 'description':
        return <p className="text-xs text-muted-foreground text-left line-clamp-3">{product.description || 'No description'}</p>;
      default:
        return 'N/A';
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <div className="flex-1 container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Scale className="w-8 h-8 text-primary" />
              Compare Products
            </h1>
            <p className="text-muted-foreground mt-1">
              Compare up to 4 products side by side
            </p>
          </div>
          {selectedProducts.length > 0 && (
            <Button variant="outline" onClick={clearCompare} className="gap-2">
              <Trash2 className="w-4 h-4" />
              Clear All
            </Button>
          )}
        </div>

        {selectedProducts.length === 0 ? (
          <Card className="text-center py-16">
            <CardContent>
              <Scale className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <h3 className="text-xl font-semibold mb-2">No products to compare</h3>
              <p className="text-muted-foreground mb-6">
                Add products from the product pages using the compare button
              </p>
              <Link to="/products">
                <Button>
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Browse Products
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr>
                  <th className="p-4 text-left bg-muted/50 font-semibold min-w-[150px]">
                    Product
                  </th>
                  {selectedProducts.map((product) => (
                    <th key={product.id} className="p-4 text-center bg-muted/50 min-w-[250px]">
                      <div className="relative">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full hover:bg-destructive hover:text-destructive-foreground"
                          onClick={() => removeFromCompare(product.id)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                        <Link to={`/product/${product.id}`}>
                          <div className="aspect-square w-32 mx-auto bg-gray-100 rounded-lg mb-3 overflow-hidden hover:opacity-80 transition-opacity">
                            <img
                              src={product.image || '/placeholder.svg'}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <h3 className="font-medium text-sm line-clamp-2 hover:text-primary transition-colors">
                            {product.name}
                          </h3>
                        </Link>
                      </div>
                    </th>
                  ))}
                  {selectedProducts.length < 4 && (
                    <th className="p-4 text-center bg-muted/50 min-w-[200px]">
                      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogTrigger asChild>
                          <Button variant="outline" className="border-dashed border-2">
                            <Plus className="w-4 h-4 mr-2" />
                            Add Product
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-3xl max-h-[80vh]">
                          <DialogHeader>
                            <DialogTitle>Select a Product to Compare</DialogTitle>
                          </DialogHeader>
                          <ScrollArea className="h-[60vh] pr-4">
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                              {availableProducts.map((product) => (
                                <Card 
                                  key={product.id} 
                                  className="cursor-pointer hover:shadow-md transition-shadow"
                                  onClick={() => handleAddProduct(product.id)}
                                >
                                  <CardContent className="p-3">
                                    <div className="aspect-square bg-gray-100 rounded-lg mb-2 overflow-hidden">
                                      <img
                                        src={product.image_url || '/placeholder.svg'}
                                        alt={product.name}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                    <h4 className="font-medium text-xs line-clamp-2 mb-1">
                                      {product.name}
                                    </h4>
                                    <p className="text-sm font-bold text-primary">
                                      KSh {product.price?.toLocaleString()}
                                    </p>
                                  </CardContent>
                                </Card>
                              ))}
                            </div>
                          </ScrollArea>
                        </DialogContent>
                      </Dialog>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {features.map((feature, index) => (
                  <tr key={feature.key} className={index % 2 === 0 ? 'bg-background' : 'bg-muted/30'}>
                    <td className="p-4 font-medium border-t">{feature.label}</td>
                    {selectedProducts.map((product) => (
                      <td key={product.id} className="p-4 text-center border-t">
                        {getFeatureValue(product, feature.key)}
                      </td>
                    ))}
                    {selectedProducts.length < 4 && (
                      <td className="p-4 text-center border-t text-muted-foreground">-</td>
                    )}
                  </tr>
                ))}
                <tr className="bg-background">
                  <td className="p-4 font-medium border-t">Actions</td>
                  {selectedProducts.map((product) => (
                    <td key={product.id} className="p-4 text-center border-t">
                      <div className="flex flex-col gap-2">
                        <Button
                          onClick={() => handleAddToCart(product)}
                          disabled={product.stockLevel <= 0}
                          className="w-full"
                        >
                          <ShoppingCart className="w-4 h-4 mr-2" />
                          Add to Cart
                        </Button>
                        <Link to={`/product/${product.id}`} className="w-full">
                          <Button variant="outline" className="w-full">
                            View Details
                          </Button>
                        </Link>
                      </div>
                    </td>
                  ))}
                  {selectedProducts.length < 4 && (
                    <td className="p-4 text-center border-t">-</td>
                  )}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
      
      <Footer />
    </div>
  );
};

export default ComparePage;
