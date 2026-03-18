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
  title = 'ZANIA - Your Smart Marketplace in Kenya',
  description = 'Shop authentic electronics, home appliances, and bedding at ZANIA. Fast delivery across Kenya with 100% genuine products and competitive prices.',
  keywords = 'electronics, home appliances, bedding, Kenya, smartphones, laptops, authentic products, free delivery, ZANIA',
  image = '/logo.png',
  url = 'https://zania.co.ke',
  type = 'website'
}) => {
  const fullTitle = title.includes('ZANIA') ? title : `${title} | ZANIA`;
  
  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content="ZANIA" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="robots" content="index, follow" />
      <link rel="canonical" href={url} />

      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content="ZANIA" />
      <meta property="og:locale" content="en_US" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />

      <meta name="theme-color" content="#D32F2F" />
      <meta name="application-name" content="ZANIA" />
      <meta name="msapplication-TileColor" content="#D32F2F" />
      
      <script type="application/ld+json">
        {JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Store",
          "name": "ZANIA",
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