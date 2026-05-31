import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/catalog',
          '/product',
          '/orders',
          '/api/products',
          '/api/reviews',
        ],
        disallow: [
          '/admin',
          '/cart',
          '/checkout',
          '/api/auth',
          '/api/orders',
          '/api/sales',
          '/api/upload',
          '/api/newsletter',
          '/api/payments',
        ],
      },
    ],
    sitemap: 'https://example.com/sitemap.xml', // Replace with actual domain
  };
}
