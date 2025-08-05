import React, { useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { X, Plus, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useProducts } from '@/hooks/useProducts';

const ComparePage = () => {
  const { products } = useProducts();
  const [selectedProducts, setSelectedProducts] = useState<any[]>([]);
  const [showProductSelector, setShowProductSelector] = useState(false);

  const addProduct = (product: any) => {
    if (selectedProducts.length < 3 && !selectedProducts.find(p => p.id === product.id)) {
      setSelectedProducts([...selectedProducts, product]);
      setShowProductSelector(false);
    }
  };

  const removeProduct = (productId: string) => {
    setSelectedProducts(selectedProducts.filter(p => p.id !== productId));
  };

  const features = ['Price', 'Category', 'Rating', 'Stock Status'];

  return (
    <div className="min-h-screen">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4">Compare Products</h1>
          <p className="text-muted-foreground">Compare up to 3 products side by side</p>
        </div>

        <div className="grid gap-6">
          {selectedProducts.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <h3 className="text-xl font-semibold mb-4">No products selected</h3>
                <p className="text-muted-foreground mb-6">Add products to start comparing</p>
                <Button onClick={() => setShowProductSelector(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-full">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {selectedProducts.map((product) => (
                    <Card key={product.id} className="relative">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute top-2 right-2 z-10"
                        onClick={() => removeProduct(product.id)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                      
                      <CardHeader>
                        <div className="aspect-square bg-gray-100 rounded-lg mb-4 overflow-hidden">
                          <img
                            src={product.image || '/placeholder.svg'}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <CardTitle className="text-lg">{product.name}</CardTitle>
                      </CardHeader>
                      
                      <CardContent className="space-y-4">
                        {features.map((feature) => (
                          <div key={feature} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
                            <span className="text-sm font-medium">{feature}:</span>
                            <span className="text-sm">
                              {feature === 'Price' && `KES ${product.price?.toLocaleString() || 'N/A'}`}
                              {feature === 'Category' && (
                                <Badge variant="secondary">{product.categories?.name || 'Uncategorized'}</Badge>
                              )}
                              {feature === 'Rating' && (
                                <div className="flex items-center gap-1">
                                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                  <span>4.5</span>
                                </div>
                              )}
                              {feature === 'Stock Status' && (
                                <Badge variant={product.stock_quantity > 0 ? "default" : "destructive"}>
                                  {product.stock_quantity > 0 ? 'In Stock' : 'Out of Stock'}
                                </Badge>
                              )}
                            </span>
                          </div>
                        ))}
                        
                        <Link to={`/product/${product.id}`}>
                          <Button className="w-full mt-4">View Details</Button>
                        </Link>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {selectedProducts.length < 3 && (
                    <Card className="border-dashed border-2 border-gray-300">
                      <CardContent className="flex items-center justify-center h-full min-h-[400px]">
                        <Button 
                          variant="outline" 
                          onClick={() => setShowProductSelector(true)}
                          className="flex flex-col items-center gap-2 h-auto py-6"
                        >
                          <Plus className="w-8 h-8" />
                          <span>Add Product</span>
                        </Button>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Product Selector Modal */}
        {showProductSelector && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-4xl max-h-[80vh] overflow-hidden">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Select a Product</CardTitle>
                <Button variant="ghost" onClick={() => setShowProductSelector(false)}>
                  <X className="w-4 h-4" />
                </Button>
              </CardHeader>
              <CardContent className="overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {products.filter(product => !selectedProducts.find(p => p.id === product.id)).map((product) => (
                    <Card key={product.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => addProduct(product)}>
                      <CardContent className="p-4">
                        <div className="aspect-square bg-gray-100 rounded-lg mb-3 overflow-hidden">
                          <img
                            src={product.image || '/placeholder.svg'}
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <h3 className="font-medium text-sm mb-1">{product.name}</h3>
                        <p className="text-sm text-muted-foreground">KES {product.price?.toLocaleString()}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
      
      <Footer />
    </div>
  );
};

export default ComparePage;