import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "next-themes";
import { LanguageProvider } from "@/context/LanguageContext";
import { SecurityProvider } from "@/components/Security/SecurityProvider";
import { SecurityEnhancer } from "@/components/Security/SecurityEnhancer";
import { useSecurityHeaders } from "@/hooks/useSecurityHeaders";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { CompareProvider } from "@/context/CompareContext";
import { Suspense, lazy } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import BackToTop from "@/components/BackToTop";
import CompareFloatingBar from "@/components/CompareFloatingBar";
import { PWAInstallPrompt } from "@/components/PWAInstallPrompt";
import { useCartSync } from "@/hooks/useCartSync";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import ErrorBoundary from "@/components/ErrorBoundary";

// Lazy load pages for better performance
const Index = lazy(() => import("./pages/Index"));
const ProductsPage = lazy(() => import("./pages/ProductsPage"));
const ProductDetailPage = lazy(() => import("./pages/ProductDetailPage"));
const ProfilePage = lazy(() => import("./pages/ProfilePage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const OrderTrackingPage = lazy(() => import("./pages/OrderTrackingPage"));
const OrdersPage = lazy(() => import("./pages/OrdersPage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));
const AdminBackend = lazy(() => import("./pages/KilimallAdmin"));
const AuthPage = lazy(() => import("./components/Auth/AuthPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const ShippingPage = lazy(() => import("./pages/ShippingPage"));
const ReturnsPage = lazy(() => import("./pages/ReturnsPage"));
const WarrantyPage = lazy(() => import("./pages/WarrantyPage"));
const FAQPage = lazy(() => import("./pages/FAQPage"));
const ComparePage = lazy(() => import("./pages/ComparePage"));
const DealsPage = lazy(() => import("./pages/DealsPage"));
const CareersPage = lazy(() => import("./pages/CareersPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const CheckoutPage = lazy(() => import("./pages/CheckoutPage"));
const WishlistPage = lazy(() => import("./pages/WishlistPage"));
const StaffPortal = lazy(() => import("./pages/StaffPortal"));
const VendorDashboard = lazy(() => import("./pages/VendorDashboard"));
const VendorStorePage = lazy(() => import("./pages/VendorStorePage"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: true,
      staleTime: 10_000,
    },
  },
});

// Loading component for Suspense
const PageLoader = () => (
  <div className="min-h-screen bg-background p-8">
    <div className="max-w-7xl mx-auto space-y-6">
      <Skeleton className="h-8 w-64" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
      </div>
      <Skeleton className="h-64 w-full" />
    </div>
  </div>
);

// Hook runner for cart sync (must be inside CartProvider + AuthProvider)
const CartSyncRunner = ({ children }: { children: React.ReactNode }) => {
  useCartSync();
  return <>{children}</>;
};


// Dynamic import error recovery — reload once on chunk mismatch
if (typeof window !== 'undefined') {
  window.addEventListener('error', (e) => {
    if (e.message?.includes('dynamically imported module') || e.message?.includes('Failed to fetch')) {
      if (!sessionStorage.getItem('module_retry')) {
        sessionStorage.setItem('module_retry', '1');
        window.location.reload();
      }
    }
  });
  // Clear retry flag on successful load
  window.addEventListener('load', () => sessionStorage.removeItem('module_retry'));
}

const App = () => {
  useSecurityHeaders();
  
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <LanguageProvider>
          <AuthProvider>
            <SecurityProvider>
              <SecurityEnhancer>
                <CompareProvider>
                  <CartProvider>
                    <CartSyncRunner>
                    <TooltipProvider>
                      <Toaster />
                      <Sonner />
                      <BrowserRouter>
                        <ErrorBoundary>
                          <Suspense fallback={<PageLoader />}>
                            <Routes>
                              <Route path="/" element={<Index />} />
                              <Route path="/products" element={<ProductsPage />} />
                              <Route path="/products/category/:categoryName" element={<ProductsPage />} />
                              <Route path="/product/:id" element={<ProductDetailPage />} />
                              <Route path="/profile" element={<ProfilePage />} />
                              <Route path="/about" element={<AboutPage />} />
                              <Route path="/track-order" element={<OrderTrackingPage />} />
                              <Route path="/orders" element={<OrdersPage />} />
                              <Route path="/admin-old" element={<AdminPage />} />
                              <Route path="/admin/*" element={<AdminBackend />} />
                              <Route path="/auth" element={<AuthPage />} />
                              <Route path="/contact" element={<ContactPage />} />
                              <Route path="/shipping" element={<ShippingPage />} />
                              <Route path="/returns" element={<ReturnsPage />} />
                              <Route path="/warranty" element={<WarrantyPage />} />
                              <Route path="/faq" element={<FAQPage />} />
                              <Route path="/compare" element={<ComparePage />} />
                              <Route path="/deals" element={<DealsPage />} />
                              <Route path="/careers" element={<CareersPage />} />
                              <Route path="/checkout" element={<CheckoutPage />} />
                              <Route path="/wishlist" element={<WishlistPage />} />
                              <Route path="/reset-password" element={<ResetPasswordPage />} />
                              <Route path="/staff" element={<StaffPortal />} />
                              <Route path="/sell" element={<VendorDashboard />} />
                              <Route path="/vendor/:vendorId" element={<VendorStorePage />} />
                              <Route path="*" element={<NotFound />} />
                            </Routes>
                          </Suspense>
                        </ErrorBoundary>
                        <BackToTop />
                        <CompareFloatingBar />
                        <PWAInstallPrompt />
                      </BrowserRouter>
                    </TooltipProvider>
                    </CartSyncRunner>
                  </CartProvider>
                </CompareProvider>
              </SecurityEnhancer>
            </SecurityProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export default App;
