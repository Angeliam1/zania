import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOHeadProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: string;
}

const SEOHead: React.FC<SEOHeadProps> = ({
  title = 'Digital Den - Premium Electronics Store in Kenya',
  description = 'Shop authentic electronics, home appliances, and bedding at Digital Den. Fast delivery across Kenya with 100% genuine products and competitive prices.',
  keywords = 'electronics, home appliances, bedding, Kenya, smartphones, laptops, authentic products, free delivery',
  image = '/logo.png',
  url = 'https://digitalden.co.ke',
  type = 'website'
}) => {
  const fullTitle = title.includes('Digital Den') ? title : `${title} | Digital Den`;
  
  return (
    <Helmet>
      {/* Essential Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content="Digital Den" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="robots" content="index, follow" />
      <link rel="canonical" href={url} />

      {/* Open Graph Tags */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content="Digital Den" />
      <meta property="og:locale" content="en_US" />

      {/* Twitter Card Tags */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      {/* Additional SEO Meta Tags */}
      <meta name="theme-color" content="#3b82f6" />
      <meta name="application-name" content="Digital Den" />
      <meta name="msapplication-TileColor" content="#3b82f6" />
      
      {/* Schema.org structured data */}
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Store",
          "name": "Digital Den",
          "description": description,
          "url": url,
          "image": image,
          "address": {
            "@type": "PostalAddress",
            "addressCountry": "KE"
          },
          "telephone": "+254725333337",
          "openingHours": "Mo-Su 08:00-22:00",
          "paymentAccepted": ["Cash", "Credit Card", "Mobile Money"],
          "priceRange": "$$",
          "hasOfferCatalog": {
            "@type": "OfferCatalog",
            "name": "Electronics and Appliances",
            "itemListElement": [
              {
                "@type": "Offer",
                "itemOffered": {
                  "@type": "Product",
                  "name": "Electronics"
                }
              }
            ]
          }
        })}
      </script>
    </Helmet>
  );
};

export default SEOHead;