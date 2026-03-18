import { Link } from 'react-router-dom';
import { Home, Search, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import KilimallHeader from '@/components/Kilimall/KilimallHeader';
import KilimallBottomNav from '@/components/Kilimall/KilimallBottomNav';

const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background pb-24 md:pb-0">
      <KilimallHeader />
      <div className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="text-center max-w-sm space-y-6">
          <div className="text-8xl font-black text-primary/20">404</div>
          <div>
            <h1 className="text-2xl font-black text-foreground mb-2">Page Not Found</h1>
            <p className="text-sm text-muted-foreground">
              The page you're looking for doesn't exist or has been moved.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild className="rounded-xl h-11 font-bold">
              <Link to="/"><Home className="w-4 h-4 mr-2" /> Go Home</Link>
            </Button>
            <Button asChild variant="outline" className="rounded-xl h-11 font-bold">
              <Link to="/products"><Search className="w-4 h-4 mr-2" /> Browse Products</Link>
            </Button>
          </div>
        </div>
      </div>
      <KilimallBottomNav />
    </div>
  );
};

export default NotFound;
