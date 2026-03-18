export const generateProductSchema = (product: any) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: product.name,
  description: product.description,
  image: product.image,
  sku: product.id,
  brand: {
    '@type': 'Brand',
    name: product.brand || 'ZANIA'
  },
  offers: {
    '@type': 'Offer',
    price: product.price,
    priceCurrency: 'KES',
    availability: product.stock > 0 
      ? 'https://schema.org/InStock'
      : 'https://schema.org/OutOfStock',
    seller: {
      '@type': 'Organization',
      name: 'ZANIA'
    }
  },
  aggregateRating: product.rating && {
    '@type': 'AggregateRating',
    ratingValue: product.rating,
    reviewCount: product.reviewCount || 1
  }
});

export const generateBreadcrumbSchema = (items: Array<{ name: string; url?: string }>) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: item.url ? `https://zania.co.ke${item.url}` : undefined
  }))
});

export const generateOrganizationSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'ZANIA',
  description: 'Your smart marketplace for electronics, appliances, and more in Kenya.',
  url: 'https://zania.co.ke',
  logo: 'https://zania.co.ke/logo.png',
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+254725333337',
    contactType: 'Customer Service',
    availableLanguage: 'English'
  },
  sameAs: [
    'https://facebook.com/zaniakenya',
    'https://twitter.com/zaniakenya',
    'https://instagram.com/zaniakenya'
  ]
});

export const updateMetaTags = (title: string, description: string, image?: string) => {
  document.title = title;
  
  const metaDescription = document.querySelector('meta[name="description"]');
  if (metaDescription) {
    metaDescription.setAttribute('content', description);
  }
  
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) {
    ogTitle.setAttribute('content', title);
  }
  
  const ogDescription = document.querySelector('meta[property="og:description"]');
  if (ogDescription) {
    ogDescription.setAttribute('content', description);
  }
  
  if (image) {
    const ogImage = document.querySelector('meta[property="og:image"]');
    if (ogImage) {
      ogImage.setAttribute('content', image);
    }
  }
};