import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronRight, Smartphone, Laptop, Tv, Headphones, Gamepad2, Home, Zap, Tag } from 'lucide-react';
import { useCategories } from '@/hooks/useCategories';
import { useDatabaseProducts } from '@/hooks/useDatabaseProducts';

const categoryIcons: Record<string, React.ElementType> = {
  'Smartphones': Smartphone,
  'Phones': Smartphone,
  'Laptops': Laptop,
  'TVs': Tv,
  'Audio': Headphones,
  'Gaming': Gamepad2,
  'Home': Home,
  'Accessories': Zap,
};

const MegaMenu = () => {
  const { categories } = useCategories();
  const { products } = useDatabaseProducts();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const parentCategories = categories.filter(c => !c.parent_id);
  const getSubcategories = (parentId: string) => categories.filter(c => c.parent_id === parentId);
  const getCategoryProducts = (categoryName: string) =>
    products.filter(p => (p as any).category?.toLowerCase().includes(categoryName.toLowerCase())).slice(0, 3);

  const handleMouseEnter = () => {
    clearTimeout(timeoutRef.current);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
      setActiveCategory(null);
    }, 200);
  };

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  return (
    <div className="relative" ref={menuRef} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
      <button className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-primary-foreground/80 hover:text-primary-foreground transition-colors">
        All Categories
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 z-50 bg-card border border-border rounded-xl shadow-2xl shadow-black/10 min-w-[700px] animate-fade-in overflow-hidden">
          <div className="flex">
            {/* Categories List */}
            <div className="w-56 bg-muted/30 border-r border-border/30 py-2">
              {parentCategories.length > 0 ? parentCategories.map(cat => {
                const Icon = categoryIcons[cat.name] || Tag;
                return (
                  <div
                    key={cat.id}
                    className={`flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors text-sm ${
                      activeCategory === cat.id ? 'bg-primary/10 text-primary font-semibold' : 'text-foreground hover:bg-muted/50'
                    }`}
                    onMouseEnter={() => setActiveCategory(cat.id)}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${activeCategory === cat.id ? 'bg-primary/20' : 'bg-muted'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="flex-1">{cat.name}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                );
              }) : (
                // Fallback static categories
                ['Smartphones', 'Laptops', 'TVs', 'Audio', 'Gaming', 'Home'].map(name => {
                  const Icon = categoryIcons[name] || Tag;
                  return (
                    <Link
                      key={name}
                      to={`/products?category=${name}`}
                      className="flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors text-sm text-foreground hover:bg-muted/50"
                      onClick={() => setIsOpen(false)}
                    >
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-muted">
                        <Icon className="w-4 h-4" />
                      </div>
                      <span>{name}</span>
                    </Link>
                  );
                })
              )}

              <div className="border-t border-border/30 mt-2 pt-2 px-4">
                <Link
                  to="/products"
                  className="flex items-center gap-2 py-2 text-xs font-semibold text-primary hover:underline"
                  onClick={() => setIsOpen(false)}
                >
                  Browse All Products →
                </Link>
              </div>
            </div>

            {/* Subcategories & Featured Products */}
            <div className="flex-1 p-5 min-h-[300px]">
              {activeCategory ? (
                <div className="space-y-5">
                  <div>
                    <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Subcategories</h4>
                    <div className="grid grid-cols-2 gap-1.5">
                      {getSubcategories(activeCategory).map(sub => (
                        <Link
                          key={sub.id}
                          to={`/products?category=${encodeURIComponent(sub.name)}`}
                          className="px-3 py-2 text-sm text-foreground hover:bg-primary/5 hover:text-primary rounded-lg transition-colors"
                          onClick={() => setIsOpen(false)}
                        >
                          {sub.name}
                        </Link>
                      ))}
                      {getSubcategories(activeCategory).length === 0 && (
                        <p className="text-xs text-muted-foreground col-span-2">No subcategories</p>
                      )}
                    </div>
                  </div>

                  {(() => {
                    const cat = categories.find(c => c.id === activeCategory);
                    const featuredProducts = cat ? getCategoryProducts(cat.name) : [];
                    if (featuredProducts.length === 0) return null;
                    return (
                      <div>
                        <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">Popular in this Category</h4>
                        <div className="grid grid-cols-3 gap-3">
                          {featuredProducts.map(p => (
                            <Link
                              key={p.id}
                              to={`/product/${p.id}`}
                              className="group bg-muted/20 rounded-xl p-3 hover:bg-muted/40 transition-colors"
                              onClick={() => setIsOpen(false)}
                            >
                              <div className="aspect-square mb-2 rounded-lg overflow-hidden bg-background flex items-center justify-center">
                                {p.image_url || p.image ? (
                                  <img src={p.image_url || p.image || ''} alt={p.name} className="w-full h-full object-contain p-1" />
                                ) : (
                                  <span className="text-2xl">📦</span>
                                )}
                              </div>
                              <p className="text-xs font-medium line-clamp-2 group-hover:text-primary transition-colors">{p.name}</p>
                              <p className="text-xs font-bold text-primary mt-1">KSh {p.price.toLocaleString()}</p>
                            </Link>
                          ))}
                        </div>
                      </div>
                    );
                  })()}
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-muted-foreground">
                  <div className="text-center">
                    <p className="text-sm font-medium">Hover over a category</p>
                    <p className="text-xs mt-1">to see subcategories and featured products</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MegaMenu;
