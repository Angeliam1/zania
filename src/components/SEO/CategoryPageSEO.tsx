import React from 'react';
import { MetaTags } from './MetaTags';
import { StructuredData } from './StructuredData';
import { generateBreadcrumbSchema } from '@/utils/seoHelpers';

interface CategoryPageSEOProps {
  categoryName: string;
  description?: string;
  productCount?: number;
  brands?: string[];
}

export const CategoryPageSEO = ({ 
  categoryName, 
  description, 
  productCount,
  brands = []
}: CategoryPageSEOProps) => {
  const isTV = categoryName.toLowerCase().includes('tv');
  const isPhone = categoryName.toLowerCase().includes('phone');
  const isAppliance = categoryName.toLowerCase().includes('appliance') || 
                     categoryName.toLowerCase().includes('dispenser');

  let title = `${categoryName} Kenya - Best Prices & Brands | Digital Den`;
  let metaDescription = description || `Shop ${categoryName} in Kenya at best prices.`;
  let keywords = `${categoryName} Kenya, buy ${categoryName} Kenya`;

  // Customize for specific categories with target brands
  if (isTV) {
    title = `${categoryName} Kenya - VITRON, Hisense, GLD TV | Digital Den`;
    metaDescription = `Shop ${categoryName} in Kenya. Best deals on VITRON TV, Hisense Smart TV, GLD TV, Samsung TV. Genuine products, fast delivery nationwide.`;
    keywords = `VITRON TV Kenya, Hisense TV Kenya, GLD TV Kenya, Samsung TV Kenya, Smart TV Kenya, ${categoryName} Kenya, LED TV Kenya, TV price Kenya`;
  } else if (isPhone) {
    title = `${categoryName} Kenya - Samsung, iPhone, Tecno | Digital Den`;
    metaDescription = `Shop latest ${categoryName} in Kenya. Samsung Galaxy, iPhone, Tecno, Infinix phones. Best prices, genuine products, fast delivery.`;
    keywords = `Samsung phones Kenya, iPhone Kenya, Tecno phones Kenya, Infinix Kenya, ${categoryName} Kenya, smartphone Kenya, phone price Kenya`;
  } else if (isAppliance) {
    title = `${categoryName} Kenya - Water Dispensers & Home Appliances | Digital Den`;
    metaDescription = `Shop ${categoryName} in Kenya. Water dispensers, kitchen appliances, home appliances. Best brands, genuine products, fast delivery.`;
    keywords = `water dispensers Kenya, kitchen appliances Kenya, ${categoryName} Kenya, home appliances Kenya`;
  }

  // Add brand-specific keywords
  if (brands.length > 0) {
    const brandKeywords = brands.map(brand => `${brand} Kenya, ${brand} ${categoryName}`).join(', ');
    keywords += `, ${brandKeywords}`;
  }

  if (productCount) {
    metaDescription += ` Choose from ${productCount}+ products.`;
  }

  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: 'Products', url: '/products' },
    { name: categoryName }
  ]);

  return (
    <>
      <MetaTags
        title={title}
        description={metaDescription}
        keywords={keywords}
        type="website"
      />
      <StructuredData type="BreadcrumbList" data={breadcrumbSchema} />
    </>
  );
};