export const generateProductSchema = (product: any) => ({
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: product.name,
  description: product.description,
  image: product.image,
  sku: product.id,
  brand: {
    '@type': 'Brand',
    name: product.brand || 'Digital Den'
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
      name: 'Digital Den'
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
    item: item.url ? `https://digitalden.com${item.url}` : undefined
  }))
});

export const generateOrganizationSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Digital Den',
  description: 'Premium electronics store with the best deals on smartphones, laptops, gaming gear and more.',
  url: 'https://digitalden.com',
  logo: 'https://digitalden.com/logo.png',
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+254-xxx-xxxx',
    contactType: 'Customer Service',
    availableLanguage: 'English'
  },
  sameAs: [
    'https://facebook.com/digitalden',
    'https://twitter.com/digitalden',
    'https://instagram.com/digitalden'
  ]
});

export const updateMetaTags = (title: string, description: string, image?: string) => {
  // Update title
  document.title = title;
  
  // Update meta description
  const metaDescription = document.querySelector('meta[name="description"]');
  if (metaDescription) {
    metaDescription.setAttribute('content', description);
  }
  
  // Update Open Graph tags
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