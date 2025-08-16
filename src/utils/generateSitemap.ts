// Utility to generate dynamic sitemap for better SEO
export const generateProductSitemap = (products: any[]) => {
  const baseUrl = 'https://digitalden.com';
  
  const productUrls = products.map(product => {
    const slug = product.name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
    return {
      url: `${baseUrl}/product/${slug}`,
      lastmod: new Date().toISOString().split('T')[0],
      changefreq: 'weekly',
      priority: '0.8'
    };
  });

  return productUrls;
};

export const generateCategorySitemap = () => {
  const baseUrl = 'https://digitalden.com';
  
  const categories = [
    'tv-television',
    'smartphones',
    'home-appliances', 
    'dispensers',
    'kitchen-appliances',
    'phone-accessories',
    'gaming',
    'computers-laptops',
    'cameras',
    'audio-headphones'
  ];

  return categories.map(category => ({
    url: `${baseUrl}/products/${category}`,
    lastmod: new Date().toISOString().split('T')[0],
    changefreq: 'daily',
    priority: '0.9'
  }));
};

export const generateBrandSitemap = () => {
  const baseUrl = 'https://digitalden.com';
  
  const brands = [
    'vitron',
    'hisense', 
    'gld-tv',
    'samsung',
    'apple-iphone',
    'tecno',
    'infinix',
    'lg',
    'sony'
  ];

  return brands.map(brand => ({
    url: `${baseUrl}/brand/${brand}`,
    lastmod: new Date().toISOString().split('T')[0],
    changefreq: 'weekly', 
    priority: '0.7'
  }));
};