import React from 'react';

interface StructuredDataProps {
  type: 'WebSite' | 'Product' | 'Organization' | 'BreadcrumbList';
  data: any;
}

export const StructuredData = ({ type, data }: StructuredDataProps) => {
  const generateSchema = () => {
    const baseSchema = {
      '@context': 'https://schema.org',
      '@type': type,
      ...data,
    };

    if (type === 'WebSite') {
      return {
        ...baseSchema,
        url: 'https://digitalden.com',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: 'https://digitalden.com/search?q={search_term_string}',
          },
          'query-input': 'required name=search_term_string',
        },
      };
    }

    return baseSchema;
  };

  React.useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(generateSchema());
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, [type, data]);

  return null;
};