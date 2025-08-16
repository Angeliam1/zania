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
  name: 'Digital Den Kenya',
  description: 'Kenya\'s #1 electronics store. Shop VITRON TV, Hisense Smart TV, GLD TV, Samsung phones, iPhone, dispensers & home appliances.',
  url: 'https://digitalden.com',
  logo: 'https://digitalden.com/logo.png',
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'Kenya',
    addressRegion: 'Nairobi'
  },
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+254735333394',
    contactType: 'Customer Service',
    availableLanguage: ['English', 'Swahili'],
    areaServed: 'Kenya'
  },
  sameAs: [
    'https://facebook.com/digitalden',
    'https://twitter.com/digitalden',
    'https://instagram.com/digitalden'
  ],
  keywords: 'VITRON TV Kenya, Hisense TV Kenya, GLD TV Kenya, Samsung phones Kenya, iPhone Kenya, electronics Kenya, water dispensers Kenya'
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