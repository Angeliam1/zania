import React from 'react';
import { MetaTags } from './MetaTags';
import { StructuredData } from './StructuredData';
import { generateProductSchema } from '@/utils/seoHelpers';

interface ProductPageSEOProps {
  product: {
    name: string;
    brand?: string;
    description: string;
    price: number;
    image: string;
    category: string;
    rating?: number;
    reviewCount?: number;
    stock?: number;
  };
}

export const ProductPageSEO = ({ product }: ProductPageSEOProps) => {
  const title = `${product.name} - ${product.brand || 'Digital Den'} | Best Price in Kenya`;
  const description = `Shop ${product.name} at best price in Kenya. ${product.description} Free delivery nationwide. Genuine ${product.brand} products only.`;
  
  // Add Kenya-specific keywords for better local SEO
  const keywords = `${product.name} Kenya, ${product.brand} Kenya, ${product.category} Kenya, ${product.name} price Kenya, ${product.brand} ${product.category}, electronics Kenya, buy ${product.name} online`;

  const productSchema = generateProductSchema({
    ...product,
    id: product.name.toLowerCase().replace(/\s+/g, '-'),
  });

  return (
    <>
      <MetaTags
        title={title}
        description={description}
        keywords={keywords}
        image={product.image}
        type="product"
      />
      <StructuredData type="Product" data={productSchema} />
    </>
  );
};