import { Metadata } from 'next';

export function generateProductMetadata(product: {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category?: { name: string };
  rating?: number;
  reviewCount?: number;
}): Metadata {
  return {
    title: `${product.name} | Флёр - доставка цветов`,
    description: product.description || `Купить ${product.name} с доставкой за 2 часа`,
    openGraph: {
      title: product.name,
      description: product.description,
      images: [{ url: product.imageUrl, width: 1200, height: 630 }],
      type: 'website',
    },
    other: {
      'og:price:amount': (product.price / 100).toString(),
      'og:price:currency': 'RUB',
    },
  };
}

export function generateProductJsonLd(product: {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  rating?: number;
  reviewCount?: number;
}) {
  return {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.imageUrl,
    price: (product.price / 100).toString(),
    priceCurrency: 'RUB',
    ...(product.rating && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.rating.toFixed(1),
        reviewCount: product.reviewCount || 0,
      },
    }),
  };
}

export function generateOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Флёр - студия цветов',
    image: 'https://example.com/logo.png',
    description: 'Авторские букеты и композиции с доставкой за 2 часа',
    telephone: '+7-999-000-00-00',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'ул. Примера, 1',
      addressLocality: 'Город',
      postalCode: '100000',
      addressCountry: 'RU',
    },
  };
}
