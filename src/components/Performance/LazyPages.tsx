import { lazy } from 'react';

// Lazy load heavy admin components
export const AdminDashboard = lazy(() => import('@/pages/AdminDashboard'));
export const AdminBackend = lazy(() => import('@/pages/AdminBackend'));
export const ProductDetailPage = lazy(() => import('@/pages/ProductDetailPage'));
export const ProductsPage = lazy(() => import('@/pages/ProductsPage'));

// Lazy load secondary pages
export const AboutPage = lazy(() => import('@/pages/AboutPage'));
export const ContactPage = lazy(() => import('@/pages/ContactPage'));
export const FAQPage = lazy(() => import('@/pages/FAQPage'));
export const CareersPage = lazy(() => import('@/pages/CareersPage'));