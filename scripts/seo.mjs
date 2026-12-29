import fs from 'node:fs';
const origin = 'https://a2stacks.com';
const brand = 'A2Stacks Technologies';
const pages = {
  '': [
    'Software Engineering in Odisha',
    'Work directly with engineers in Odisha on business websites, custom web apps, CRM and ERP systems, AI assistants and Android apps.'
  ],
  services: [
    'Software Development Services',
    'Compare website, web app, automation, AI and Android services and choose a starting point for your business project.'
  ],
  pricing: [
    'Business Website Pricing from ₹5,999',
    'See the one-page website package, delivery time and exclusions. Request a written quote for a web app, CRM, AI assistant or Android app.'
  ],
  'web-development': [
    'Websites and Web Apps in Odisha',
    'Plan a responsive business website, booking tool or customer portal with engineers serving Bhubaneswar, Angul and businesses across India.'
  ],
  'enterprise-software': [
    'Custom CRM and ERP Development',
    'Bring sales, approvals and operations together with custom business software built around your team’s roles and workflows.'
  ],
  'ai-development': [
    'AI Development Services in Odisha',
    'Explore document assistants, AI chatbots and integrations that help staff find answers and handle routine customer questions.'
  ],
  'ai-agents': [
    'AI Agents for Business Workflows',
    'Design an AI agent with controlled access to business tools, clear approval steps and a handoff to your team.'
  ],
  automation: [
    'Business Workflow Automation',
    'Connect forms, records and alerts to cut repeated data entry and give your team clearer approval workflows.'
  ],
  'mobile-app-development': [
    'Android App Development in Bhubaneswar',
    'Plan a custom Android application for customers or field teams, including API integration and mobile workflows.'
  ],
  'case-studies': [
    'CADLAB Website Case Study',
    'See how A2Stacks built a responsive website for CADLAB to showcase geospatial services and route project inquiries.'
  ],
  insights: [
    'Business Software Guides',
    'Compare custom CRM options and explore practical decisions about AI agents, workflow automation and business applications.'
  ],
  careers: [
    'Engineering Careers',
    'Learn how to share your portfolio and contact the A2Stacks Technologies engineering team about career opportunities.'
  ],
  'privacy-policy': [
    'Privacy Policy',
    'Learn how we handle inquiry details, campaign attribution, browser storage, analytics and customer communications.'
  ],
  terms: [
    'Terms of Service',
    'Review project scope, payment, ownership, handover and defect coverage for A2Stacks Technologies software projects.'
  ]
};
const org = {
  '@type': 'Organization',
  '@id': origin + '/#organization',
  name: brand,
  url: origin + '/',
  logo: origin + '/assets/logo-icon.png',
  email: 'info@a2stacks.com',
  telephone: '+917978991323',
  sameAs: [
    'https://www.linkedin.com/company/a2stacks-technologies/',
    'https://www.instagram.com/a2stacks/',
    'https://x.com/a2stackstech',
    'https://github.com/a2stacks'
  ]
};
const provider = { '@id': org['@id'] };
const site = { '@type': 'WebSite', '@id': origin + '/#website', url: origin + '/', name: brand, publisher: provider };
const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;');
for (const [slug, [name, description]] of Object.entries(pages)) {
  const file = (slug ? slug + '/' : '') + 'index.html';
  const url = origin + '/' + slug;
  const title = name + ' | ' + brand;
  const page = {
    '@type': 'WebPage',
    '@id': url + '#page',
    url,
    name: title,
    description,
    isPartOf: { '@id': site['@id'] }
  };
  const graph = [org, site, page];
  if (slug) {
    page.breadcrumb = { '@id': url + '#breadcrumb' };
    graph.push({
      '@type': 'BreadcrumbList',
      ...page.breadcrumb,
      itemListElement: [
        ['Home', origin + '/'],
        [name, url]
      ].map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item }))
    });
  }
  if (
    [
      'web-development',
      'enterprise-software',
      'ai-development',
      'ai-agents',
      'automation',
      'mobile-app-development'
    ].includes(slug)
  ) {
    page.mainEntity = { '@id': url + '#service' };
    graph.push({
      '@type': 'Service',
      ...page.mainEntity,
      name,
      description,
      provider,
      areaServed: ['Bhubaneswar', 'Angul', 'Odisha', 'India']
    });
  }
  if (['', 'pricing', 'web-development'].includes(slug)) {
    graph.push({
      '@type': 'Offer',
      '@id': origin + '/pricing#starter',
      price: '5999',
      priceCurrency: 'INR',
      seller: provider,
      url: origin + '/pricing',
      name: 'Starter business website',
      description:
        'One responsive page, up to five sections, a contact form and one revision. Delivery within five business days after receipt of client copy and images. Domain, hosting and paid integrations cost extra.',
      itemOffered: { '@type': 'Service', name: 'Business website development', provider }
    });
  }
  const image = origin + '/assets/og-banner.png';
  const metadata = {
    description: description,
    'og:title': title,
    'og:description': description,
    'og:url': url,
    'og:type': 'website',
    'og:site_name': brand,
    'og:image': image,
    'og:image:width': '1200',
    'og:image:height': '630',
    'og:image:alt': brand,
    'twitter:card': 'summary_large_image',
    'twitter:image': image,
    'twitter:image:alt': brand,
    'twitter:title': title,
    'twitter:description': description
  };
  const tags = Object.entries(metadata).map(
    ([key, value]) => `  <meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${escape(value)}">`
  );
  const head = [
    `  <title>${escape(title)}</title>`,
    `  <link rel="canonical" href="${url}">`,
    ...tags,
    '  <script type="application/ld+json">',
    JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2),
    '  </script>'
  ].join('\n');
  const html = fs
    .readFileSync(file, 'utf8')
    .replace(/^ *<script type="application\/ld\+json">[\s\S]*?<\/script>\r?\n/gm, '')
    .replace(
      /^ *<(?:title>.*?<\/title|link rel="canonical"[^>]*|meta (?:name|property)="(?:description"|og:|twitter:|geo\.|keywords")[^>]*)>\r?\n/gm,
      ''
    )
    .replace('</head>', head + '\n</head>');
  fs.writeFileSync(file, html);
}
fs.writeFileSync(
  'sitemap.xml',
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...Object.keys(pages).map((slug) => `  <url><loc>${origin}/${slug}</loc></url>`),
    '</urlset>',
    ''
  ].join('\n')
);
const out = 'dist/public';
fs.mkdirSync(out, { recursive: true });
// Refresh published photos so retired images cannot survive incremental builds.
fs.rmSync(out + '/assets/photos', { recursive: true, force: true });
for (const file of [
  'favicon.ico',
  'robots.txt',
  'sitemap.xml',
  'assets',
  ...Object.keys(pages).map((route) => (route ? route + '/' : '') + 'index.html')
]) {
  fs.cpSync(file, out + '/' + file, {
    recursive: true,
    filter: (path) => !path.endsWith('.map') && !/[\\/]photos[\\/](?!cadlab-home\.jpg$)/.test(path)
  });
}
