import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Menu, Home, Smartphone, Laptop, Tv, ShoppingCart, User, Phone, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

const MobileMenu = () => {
  const menuItems = [
    { icon: Home, label: 'Home', href: '/' },
    { icon: Smartphone, label: 'Smartphones', href: '/products?category=Electronics&subcategory=Smartphones' },
    { icon: Laptop, label: 'Laptops', href: '/products?category=Electronics&subcategory=Laptops' },
    { icon: Tv, label: 'Electronics', href: '/products?category=Electronics' },
    { icon: ShoppingCart, label: 'Appliances', href: '/products?category=Appliances' },
  ];

  const accountItems = [
    { icon: User, label: 'My Account', href: '/auth' },
    { icon: ShoppingCart, label: 'My Orders', href: '/orders' },
    { icon: Phone, label: 'Support', href: '/contact' },
  ];

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Open menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80 overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="text-left text-xl font-bold text-primary">
            Digital Den
          </SheetTitle>
        </SheetHeader>
        
        <div className="mt-6 space-y-4 pb-8">
          {/* Main Navigation */}
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
              Categories
            </h3>
            <nav className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.href}
                    className="flex items-center gap-3 px-3 py-2 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <Separator />

          {/* Account Section */}
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
              Account
            </h3>
            <nav className="space-y-1">
              {accountItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    to={item.href}
                    className="flex items-center gap-3 px-3 py-2 text-sm rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <Separator />

          {/* Contact Info */}
          <div className="pt-4">
            <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
              Contact
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="h-4 w-4" />
                <span>+254725333337</span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>Githunguri town, Kiambu County</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-6 space-y-3">
            <Link to="/auth">
              <Button className="w-full" size="lg">
                Sign In
              </Button>
            </Link>
            <Link to="/auth">
              <Button variant="outline" className="w-full" size="lg">
                Create Account
              </Button>
            </Link>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default MobileMenu;