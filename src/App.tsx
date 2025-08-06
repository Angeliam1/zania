import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SecurityProvider } from "@/components/Security/SecurityProvider";
import { useSecurityHeaders } from "@/hooks/useSecurityHeaders";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import Index from "./pages/Index";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import ProfilePage from "./pages/ProfilePage";
import AboutPage from "./pages/AboutPage";
import OrdersPage from "./pages/OrdersPage";
import AdminPage from "./pages/AdminPage";
import AdminBackend from "./pages/AdminBackend";
import AuthPage from "./components/Auth/AuthPage";
import ContactPage from "./pages/ContactPage";
import ShippingPage from "./pages/ShippingPage";
import ReturnsPage from "./pages/ReturnsPage";
import WarrantyPage from "./pages/WarrantyPage";
import FAQPage from "./pages/FAQPage";
import ComparePage from "./pages/ComparePage";
import DealsPage from "./pages/DealsPage";
import CareersPage from "./pages/CareersPage";
import NotFound from "./pages/NotFound";

const App = () => {
  useSecurityHeaders();
  
  return (
    <AuthProvider>
      <SecurityProvider>
        <CartProvider>
          <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/product/:id" element={<ProductDetailPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/about" element={<AboutPage />} />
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
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </CartProvider>
  </SecurityProvider>
</AuthProvider>
);
};

export default App;
