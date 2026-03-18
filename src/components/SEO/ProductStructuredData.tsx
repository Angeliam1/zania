import React from 'react';
import { Helmet } from 'react-helmet-async';

interface ProductStructuredDataProps {
  name: string;
  description: string;
  image: string;
  price: number;
  originalPrice?: number;
  currency?: string;
  sku?: string;
  brand?: string;
  rating?: number;
  reviewCount?: number;
  inStock: boolean;
  url: string;
  category?: string;
}

const ProductStructuredData: React.FC<ProductStructuredDataProps> = ({
  name, description, image, price, originalPrice, currency = 'KES',
  sku, brand, rating, reviewCount, inStock, url, category,
}) => {
  const schema: any = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    description,
    image,
    url,
    sku: sku || undefined,
    brand: brand ? { '@type': 'Brand', name: brand } : undefined,
    category: category || undefined,
    offers: {
      '@type': 'Offer',
      price: price.toFixed(2),
      priceCurrency: currency,
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url,
      seller: { '@type': 'Organization', name: 'ZANIA' },
      ...(originalPrice && originalPrice > price ? {
        priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      } : {}),
    },
  };

  if (rating && reviewCount) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: rating.toFixed(1),
      reviewCount,
      bestRating: '5',
      worstRating: '1',
    };
  }

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};

export default ProductStructuredData;
