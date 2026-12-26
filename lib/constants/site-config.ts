/**
 * Site Configuration Constants
 * Centralized configuration for metadata, SEO, and site settings
 */

// 링크를 공유할 때 나오는 1200×630 미리보기. 작가 소개에 쓰는 사진(Artist.png)을 자르지 않고
// 한지 바탕의 먹 테두리 안에 앉혔다. 세로 사진을 그대로 주면 메신저가 가로로 잘라 머리가 잘린다
export const SHARE_IMAGE = {
  url: '/Images/Artist/share.jpg',
  width: 1200,
  height: 630,
  alt: '아남 배옥영 작가',
  type: 'image/jpeg',
} as const

export const SITE_CONFIG = {
  name: '아남 배옥영 작가 서예 갤러리',
  title: '아남 배옥영 작가 서예 갤러리',
  description:
    '아남 배옥영 작가의 현대 서예 작품을 온라인으로 감상할 수 있는 디지털 갤러리. 전통 서예의 정신과 현대적 감각이 조화를 이루는 독창적인 작품들을 만나보세요.',
  url: 'https://anam.orientalcalligraphy.org',
  siteName: '아남 배옥영 서예 갤러리',
  creator: '아남 배옥영',
  publisher: 'ANAM Art Gallery',
  locale: 'ko_KR',

  // Artist Information
  artist: {
    name: '아남 배옥영',
    alternateName: ['배옥영', 'ANAM', 'Bae Ok Young'],
    jobTitle: '현대 서예 작가',
    description:
      '한국의 전통 서예와 현대적 감각을 결합한 독창적인 작품 세계를 구축하고 있는 서예 작가',
    birthPlace: '한국',
    nationality: '한국',
    knowsAbout: ['현대 서예', '캘리그래피', '전통 서예', '한국 서예'],
    image: SHARE_IMAGE.url,
    profileUrl: '/artist',
  },

  // SEO Keywords
  keywords: [
    '아남',
    '배옥영',
    '현대서예',
    '서예',
    '캘리그래피',
    '한국서예',
    '전통예술',
    '현대작가',
    '서예전시',
    '붓글씨',
  ],

  // Theme Colors
  theme: {
    color: '#1a1a1a',
    backgroundColor: '#ffffff',
    textColor: '#1a1a1a',
  },

  // 소셜 계정: 작가의 실제 계정이 확인되면 여기에 넣는다. 예전 값(anam.com·instagram.com/anam_art·@anam_art)은
  // 작가 것이 아닌 지어낸 주소였는데 모든 페이지의 twitter:creator·JSON-LD sameAs 로 나갔다
  social: {} as { instagram?: string; website?: string; twitter?: string },

  // Images
  images: {
    share: SHARE_IMAGE,
    logo: '/icons/icon-192x192.png',
    appleTouchIcon: '/icons/icon-192x192.png',
    favicon16: '/icons/icon-16x16.png',
    favicon32: '/icons/icon-32x32.png',
    icon152: '/icons/icon-152x152.png',
    icon192: '/icons/icon-192x192.png',
  },

  // PWA Configuration
  pwa: {
    name: '아남 서예 갤러리',
    shortName: '아남',
    description: '아남 배옥영 작가의 현대 서예 작품 갤러리',
    applicationName: '아남 서예 갤러리',
    appleStatusBarStyle: 'default' as const,
    manifestPath: '/manifest.json',
    browserconfigPath: '/browserconfig.xml',
  },

  // Verification Codes (Update with actual values)
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || '',
    // Add other verification codes as needed
  },

  // Gallery Configuration
  gallery: {
    artform: ['현대 서예', '캘리그래피', '전통 서예'],
    defaultImage: '/Images/default-artwork.jpg',
  },
} as const

// Structured Data Schemas
export const STRUCTURED_DATA = {
  person: {
    '@type': 'Person',
    '@id': `${SITE_CONFIG.url}/#artist`,
    name: SITE_CONFIG.artist.name,
    alternateName: SITE_CONFIG.artist.alternateName,
    jobTitle: SITE_CONFIG.artist.jobTitle,
    description: SITE_CONFIG.artist.description,
    birthPlace: SITE_CONFIG.artist.birthPlace,
    nationality: SITE_CONFIG.artist.nationality,
    knowsAbout: SITE_CONFIG.artist.knowsAbout,
    image: `${SITE_CONFIG.url}${SITE_CONFIG.artist.image}`,
    url: `${SITE_CONFIG.url}/#artist`,
    sameAs: [SITE_CONFIG.social.instagram, SITE_CONFIG.social.website].filter(
      (url): url is string => Boolean(url)
    ),
  },

  website: {
    '@type': 'WebSite',
    '@id': SITE_CONFIG.url,
    name: SITE_CONFIG.siteName,
    description: SITE_CONFIG.description,
    url: SITE_CONFIG.url,
    inLanguage: SITE_CONFIG.locale,
    publisher: {
      '@type': 'Organization',
      name: SITE_CONFIG.publisher,
    },
    author: {
      '@type': 'Person',
      name: SITE_CONFIG.artist.name,
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_CONFIG.url}/#gallery?search={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  },

  artGallery: {
    '@type': 'ArtGallery',
    '@id': `${SITE_CONFIG.url}/#gallery`,
    name: SITE_CONFIG.siteName,
    description:
      '전통 서예와 현대적 감각이 조화를 이루는 독창적인 작품들을 전시하는 온라인 갤러리',
    url: SITE_CONFIG.url,
    image: `${SITE_CONFIG.url}${SITE_CONFIG.images.share.url}`,
    artform: SITE_CONFIG.gallery.artform,
    artist: {
      '@type': 'Person',
      '@id': `${SITE_CONFIG.url}/#artist`,
      name: SITE_CONFIG.artist.name,
    },
    numberOfItems: 58,
    openingHours: 'Mo-Su 00:00-24:00',
    priceRange: 'Free',
  },

  breadcrumb: {
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: '홈',
        item: SITE_CONFIG.url,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: '갤러리',
        item: `${SITE_CONFIG.url}/#gallery`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: '작가소개',
        item: `${SITE_CONFIG.url}/#artist`,
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: '전시정보',
        item: `${SITE_CONFIG.url}/#exhibition`,
      },
      {
        '@type': 'ListItem',
        position: 5,
        name: '연락처',
        item: `${SITE_CONFIG.url}/#contact`,
      },
    ],
  },
} as const

// Helper function to generate structured data JSON-LD
export function generateStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      STRUCTURED_DATA.person,
      STRUCTURED_DATA.website,
      STRUCTURED_DATA.artGallery,
      STRUCTURED_DATA.breadcrumb,
    ],
  }
}
