/**
 * Shared configuration constants and pure, testable utility functions
 * for A2Stacks Technologies.
 */

export const CONTACT_EMAIL = 'inquiry@a2stacks.com';
export const CONTACT_PHONE = '+917978991323';
export const WHATSAPP_NUMBER = '917978991323';

export const ALLOWED_SERVICES = [
  'Website design & development',
  'Portfolio website',
  'Custom CRM system',
  'AI-integrated dashboard',
  'AI chatbot',
  'Web software',
  'Android application',
  'Something else'
];

export const BUDGET_TIERS = ['Starter / MVP', 'Growth / Custom', 'Enterprise Scale', 'Flexible / TBD'];

const PLAN_TO_SERVICE = {
  'business-website': 'Website design & development',
  'custom-web-app': 'Web software',
  'crm-erp': 'Custom CRM system',
  'ai-android': 'AI chatbot',
  ai: 'AI chatbot',
  android: 'Android application'
};

export function resolvePlanToService(planSlug) {
  const key = String(planSlug || '')
    .trim()
    .toLowerCase();
  return PLAN_TO_SERVICE[key] || '';
}

export function buildSafeContactRedirectUrl(service = '', plan = '') {
  const params = new URLSearchParams();
  if (service && ALLOWED_SERVICES.includes(service)) {
    params.set('service', service);
  }
  const cleanPlan = String(plan || '')
    .trim()
    .toLowerCase();
  if (cleanPlan && cleanPlan in PLAN_TO_SERVICE) {
    params.set('plan', cleanPlan);
  }
  const qs = params.toString();
  return qs ? `/?${qs}#contact` : '/#contact';
}

export function sanitizeCampaignParams(searchString) {
  const out = {};
  const identifiers = {
    utm_source: ['instagram', 'linkedin', 'facebook', 'x', 'google', 'bing'],
    utm_medium: ['paid_social', 'social', 'organic', 'referral', 'cpc'],
    utm_campaign: ['starter_5999', 'web_launch', 'q4_launch'],
    utm_content: []
  };
  const params = new URLSearchParams(searchString || '');
  for (const [key, approved] of Object.entries(identifiers)) {
    const values = params.getAll(key);
    if (values.length !== 1) continue;
    const value = values[0].toLowerCase();
    if (approved.includes(value)) out[key] = value;
  }
  return out;
}

export function extractAutofillEntities(text) {
  const raw = String(text || '');
  const lower = raw.toLowerCase();
  const isAutofillIntent =
    lower.includes('autofill') ||
    lower.includes('fill') ||
    lower.includes('my name is') ||
    lower.includes('i am ') ||
    lower.includes("i'm ") ||
    lower.includes('contact me') ||
    (lower.includes('@') &&
      (lower.includes('need') || lower.includes('want') || lower.includes('project') || lower.includes('build')));

  if (!isAutofillIntent) return null;

  const entities = {};

  const nameMatch = raw.match(
    /(?:my name is|i am|i'm|name[:\s]+)\s*([a-zA-Z\s]{2,35}?)(?=,|\.|and|email|phone|call|number|for|looking|need|want|$)/i
  );
  if (nameMatch?.[1]) entities.name = nameMatch[1].trim();

  const emailMatch = raw.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/i);
  if (emailMatch?.[1]) entities.email = emailMatch[1].trim();

  const phoneMatch = raw.match(/(?:\+91[\s-]?)?([6-9]\d{9}|\d{10,12})/);
  if (phoneMatch?.[0]) entities.phone = phoneMatch[0].trim();

  if (lower.includes('website') || lower.includes('web design') || lower.includes('landing')) {
    entities.service = 'Website design & development';
  } else if (lower.includes('portfolio')) {
    entities.service = 'Portfolio website';
  } else if (lower.includes('crm')) {
    entities.service = 'Custom CRM system';
  } else if (lower.includes('dashboard') || lower.includes('analytics')) {
    entities.service = 'AI-integrated dashboard';
  } else if (lower.includes('chatbot') || lower.includes('ai agent') || lower.includes('bot')) {
    entities.service = 'AI chatbot';
  } else if (lower.includes('android') || lower.includes('mobile app')) {
    entities.service = 'Android application';
  } else if (lower.includes('software') || lower.includes('erp')) {
    entities.service = 'Web software';
  }

  if (lower.includes('enterprise')) {
    entities.budget = 'Enterprise Scale';
  } else if (lower.includes('growth') || lower.includes('custom tier')) {
    entities.budget = 'Growth / Custom';
  } else if (lower.includes('starter') || lower.includes('mvp')) {
    entities.budget = 'Starter / MVP';
  }

  entities.message = raw.length > 25 ? raw : 'Client submitted project brief via A2Stacks Guided Assistant.';
  return entities;
}

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatSafeBotText(rawText) {
  let safe = escapeHtml(rawText);
  safe = safe.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  safe = safe.replace(
    /\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" style="color:var(--accent-cyan);text-decoration:underline;">$1</a>'
  );
  safe = safe.replace(/\n/g, '<br>');
  return safe;
}

export function validateInquiryData(
  data,
  {
    formLoadedAt = 0,
    lastSuccessfulSubmitAt = 0,
    now = Date.now(),
    hasServiceSelect = true,
    serviceSelected = true
  } = {}
) {
  if (!data || typeof data !== 'object') {
    return { field: null, error: 'Invalid inquiry data.' };
  }
  if (!data.name || data.name.trim().length < 2) {
    return { field: 'userName', error: 'Please enter your name or organization (at least 2 characters).' };
  }
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!data.email || !emailRe.test(data.email.trim())) {
    return { field: 'userEmail', error: 'Please enter a valid email address.' };
  }
  if (hasServiceSelect && !serviceSelected) {
    return { field: 'userService', error: 'Please select the primary capability required.' };
  }
  if (!data.message || data.message.trim().length < 10) {
    return { field: 'userMessage', error: 'Please share a brief project overview (at least 10 characters).' };
  }
  if (formLoadedAt && now - formLoadedAt < 2500) {
    return { field: null, error: 'Please take a moment to review your inquiry before submitting.' };
  }
  if (lastSuccessfulSubmitAt && now - lastSuccessfulSubmitAt < 15000) {
    return { field: null, error: 'Your inquiry was just received. Please wait a few seconds before sending another.' };
  }
  return null;
}

export function buildMailtoFallback(data) {
  const subject = encodeURIComponent(`Project Brief: ${data.name} // A2Stacks Technologies`);
  const bodyContent = `PROJECT INITIATION BRIEF // A2Stacks Technologies
-----------------------------------------
Client Name / Org : ${data.name}
Email Address     : ${data.email}
Phone / WhatsApp  : ${data.phone || 'Not specified'}
Required Scope    : ${data.service}
Budget Tier       : ${data.budget}

PROJECT REQUIREMENTS & VISION:
${data.message}

-----------------------------------------
Prepared for A2Stacks Technologies
Senior Engineers: Asutosh Sahu & Ananta Kishore Swain`;
  return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${encodeURIComponent(bodyContent)}`;
}

export function formatWhatsAppBrief(data) {
  const hasData =
    data &&
    ((data.name && data.name.trim() !== '') ||
      (data.message && data.message.trim() !== '') ||
      (data.service && data.service !== 'General Project Consultation') ||
      (data.phone && data.phone.trim() !== ''));

  if (!hasData) {
    return 'Hello a2stacks technologies, I would like to discuss a project with your engineers.';
  }

  return `*PROJECT INQUIRY — a2stacks technologies*
-----------------------------------------
*Client / Org:* ${data.name || 'Anonymous Client'}
*Email:* ${data.email || 'N/A'}
*Phone:* ${data.phone || 'N/A'}
*Service Required:* ${data.service}
*Estimated Scope / Budget:* ${data.budget}
*Project Overview:*
${data.message || 'Ready to discuss requirements with your engineers.'}
-----------------------------------------
_Prepared on a2stacks.com_`;
}

export const KNOWLEDGE_BASE = [
  {
    keywords: [
      'hello',
      'hi',
      'hey',
      'namaste',
      'good morning',
      'good evening',
      'who are you',
      'what are you',
      'about you'
    ],
    reply:
      'Hello! I am the **A2Stacks Guided Assistant**, a rule-based studio guide helping visitors navigate capabilities, pricing, and project inquiries. Led by **Asutosh Sahu** and **Ananta Kishore Swain**, we build business websites, custom CRM/ERP portals, AI workflows, and Android apps.\n\nHow can I help with your project today?',
    actions: [
      { label: '⚡ Explore Services', action: 'scroll', value: '#services' },
      { label: '₹ Pricing & Models', action: 'navigate', value: '/pricing' },
      { label: '🚀 CADLAB Case Study', action: 'cadlab' },
      { label: '💬 Chat on WhatsApp', action: 'whatsapp', isWa: true }
    ]
  },
  {
    keywords: [
      'service',
      'services',
      'capabilities',
      'what do you do',
      'what can you do',
      'offer',
      'disciplines',
      'build'
    ],
    reply:
      'We build four core business software solutions:\n\n• **Business Websites**: Fast, mobile-friendly websites designed for better search visibility and lead generation (starting at **₹5,999**).\n• **Custom Web Applications**: Customer portals, booking tools, and dashboards built for your workflows.\n• **CRM, ERP & Internal Tools**: Manage staff, customers, and operations in one secure system without recurring per-user seat fees.\n• **AI Assistants & Android Apps**: Document-grounded customer/internal AI tools and native Android applications.',
    actions: [
      { label: 'View Capabilities', action: 'navigate', value: '/services' },
      { label: 'View Pricing', action: 'navigate', value: '/pricing' },
      { label: 'Start a Project', action: 'scroll', value: '#contact' },
      { label: 'Chat on WhatsApp', action: 'whatsapp', isWa: true }
    ]
  },
  {
    keywords: ['website', 'web design', 'landing page', 'redesign', 'frontend', 'responsive', 'seo'],
    reply:
      'We build fast, mobile-friendly business websites designed for better search visibility and clear customer inquiries—with **Business Websites starting at ₹5,999** (final quotation depends on project scope).\n\n• Clean layout tailored to your business\n• Mobile & desktop ready\n• Search metadata and direct WhatsApp + form inquiry routing',
    actions: [
      { label: 'See ₹5,999 Website Pricing', action: 'navigate', value: '/pricing' },
      { label: 'Select Website Service', action: 'service', value: 'Website design & development' },
      { label: 'Inspect CADLAB Live ↗', action: 'cadlab' }
    ]
  },
  {
    keywords: ['crm', 'erp', 'software', 'business software', 'inventory', 'management', 'workflow', 'pipeline'],
    reply:
      'Instead of paying recurring per-seat licenses for rigid software, we build **custom CRM and enterprise portals** so you can manage staff, customers, and operations in one secure system tailored to your business.\n\n• Custom lead routing, approvals, and records\n• Billing & inventory workflows without per-user fees\n• Full ownership of your codebase and data',
    actions: [
      { label: 'Select Custom CRM', action: 'service', value: 'Custom CRM system' },
      { label: 'Discuss Your Requirements', action: 'whatsapp', isWa: true }
    ]
  },
  {
    keywords: ['ai', 'chatbot', 'bot', 'artificial intelligence', 'llm', 'gemini', 'openai', 'agent', 'automation'],
    reply:
      'We build practical AI capabilities tailored to real business workflows:\n\n• **Document-Grounded AI Assistants** that answer questions using your business documents\n• **Workflow Automation Agents** for lead triage, summaries, and structured data routing\n• **Decision & Operations Dashboards** for anomaly flags and management reporting\n\n*(Note: This website guide itself uses deterministic rule matching so answers stay fast and accurate.)*',
    actions: [
      { label: 'Select AI Integration', action: 'service', value: 'AI chatbot' },
      { label: 'Explore AI Services', action: 'navigate', value: '/ai-agents' },
      { label: 'Chat on WhatsApp', action: 'whatsapp', isWa: true }
    ]
  },
  {
    keywords: ['portfolio', 'personal website', 'creator', 'executive', 'personal brand'],
    reply:
      'We design distinctive portfolio websites for consultants, executives, and founders who need clear positioning, fast load speeds, and direct inquiry workflows.',
    actions: [{ label: 'Select Portfolio Service', action: 'service', value: 'Portfolio website' }]
  },
  {
    keywords: ['android', 'app', 'apps', 'mobile', 'apk', 'play store', 'ios', 'smartphone'],
    reply:
      'We build dependable native Android applications designed for everyday business operations, smooth mobile responsiveness, and offline resilience.',
    actions: [{ label: 'Select Android Service', action: 'service', value: 'Android application' }]
  },
  {
    keywords: ['cadlab', 'case study', 'portfolio work', 'proof', 'past project', 'client'],
    reply:
      'Our featured client project is **CADLAB** ([cadlab.co.in](https://cadlab.co.in)), where A2Stacks engineered the corporate web architecture and responsive customer inquiry platform.\n\nWe also highlight our leads’ institutional work (Creative Techno College portal, Student Zone Android app, CTC Staff Management System) and independent applied AI projects.',
    actions: [
      { label: 'Visit CADLAB Live ↗', action: 'cadlab' },
      { label: 'Explore Case Studies', action: 'navigate', value: '/case-studies' }
    ]
  },
  {
    keywords: [
      'founder',
      'founders',
      'asutosh',
      'ananta',
      'sahu',
      'swain',
      'team',
      'who made',
      'leadership',
      'engineers',
      'profiles',
      'github',
      'linkedin'
    ],
    reply:
      '**A2Stacks Technologies** is led directly by our senior engineers:\n\n• **Asutosh Sahu** (Lead Software Architect & Head of Engineering Dept)\n  Profiles: [LinkedIn](https://www.linkedin.com/in/asutosh-sahu-b3219426b/) · [GitHub](https://github.com/Asutosh-0/)\n\n• **Ananta Kishore Swain** (Lead AI & Systems Engineer)\n  Profiles: [LinkedIn](https://www.linkedin.com/in/ananta-kishore-swain-6282472bb/) · [GitHub](https://github.com/ananta12-d) · [Portfolio](https://ananta-portfolio-beta.vercel.app/)\n\nYou work directly with technical leads from scoping through launch.',
    actions: [
      { label: 'Meet Engineering Team', action: 'scroll', value: '#engineers' },
      { label: 'Start a Project', action: 'scroll', value: '#contact' }
    ]
  },
  {
    keywords: ['time', 'timeline', 'how long', 'duration', 'weeks', 'delivery', 'schedule', 'turnaround', 'fast'],
    reply:
      'Written timelines are confirmed in your scope proposal before build starts. Once scope is locked, we provide weekly progress demonstrations and staging previews until launch.',
    actions: [
      { label: 'View Delivery Process', action: 'scroll', value: '#process' },
      { label: 'Discuss Your Requirements', action: 'whatsapp', isWa: true }
    ]
  },
  {
    keywords: ['price', 'pricing', 'cost', 'how much', 'budget', 'quote', 'rate', 'fee', 'charges', 'packages', '5999'],
    reply:
      'We offer transparent, milestone-based pricing matched to your project scope:\n\n• **Business Websites**: Starting at **₹5,999**. This covers one responsive page with up to five sections, a contact form and one revision. We deliver within five business days after you supply copy and images. Domain, hosting and paid integrations cost extra.\n• **Custom Web Applications**: Scope-based quotation\n• **CRM, ERP & Enterprise Software**: Custom quotation\n• **AI Solutions & Android Apps**: Custom quotation\n\nAll scoped builds include a **30-day post-launch defect warranty** upon handover.',
    actions: [
      { label: 'View Full Pricing Page', action: 'navigate', value: '/pricing' },
      { label: 'Request a Quote', action: 'scroll', value: '#contact' },
      { label: 'Chat on WhatsApp', action: 'whatsapp', isWa: true }
    ]
  },
  {
    keywords: ['ownership', 'intellectual property', 'ip', 'code', 'license', 'lock-in', 'contract', 'rights'],
    reply:
      '**You retain 100% intellectual property ownership.** Upon final project settlement, all custom-written source code, database schemas, and project assets belong to you.',
    actions: [{ label: 'Read Terms of Service', action: 'navigate', value: '/terms' }]
  },
  {
    keywords: [
      'contact',
      'email',
      'phone',
      'whatsapp',
      'call',
      'address',
      'location',
      'office',
      'where are you',
      'odisha',
      'angul',
      'bhubaneswar',
      'bharatpur'
    ],
    reply:
      'Direct studio contact details:\n\n• **Email**: inquiry@a2stacks.com\n• **Call / WhatsApp**: +91 79789 91323\n• **Locations**: Angul, Odisha · Bharatpur, Bhubaneswar, Odisha\n\nOur engineers aim to review project inquiries within 12 business hours.',
    actions: [
      { label: 'Chat on WhatsApp', action: 'whatsapp', isWa: true },
      { label: 'Open Inquiry Form', action: 'scroll', value: '#contact' }
    ]
  },
  {
    keywords: ['hire', 'start', 'book', 'collaborate', 'work with you', 'proposal', 'kickoff', 'meet'],
    reply:
      'To start a project, share a quick summary through our inquiry form or message us directly on WhatsApp at **+91 79789 91323** with what you want to build.',
    actions: [
      { label: 'Start a Project', action: 'scroll', value: '#contact' },
      { label: 'View Pricing', action: 'navigate', value: '/pricing' },
      { label: 'Chat on WhatsApp', action: 'whatsapp', isWa: true }
    ]
  }
];

export function findBotReply(userQuery) {
  const q = String(userQuery || '')
    .toLowerCase()
    .trim();
  for (const item of KNOWLEDGE_BASE) {
    for (const kw of item.keywords) {
      if (q.includes(kw)) {
        return { reply: item.reply, actions: item.actions || [] };
      }
    }
  }
  return {
    reply:
      'I can guide you to our services, transparent pricing (including Business Websites starting at ₹5,999), case studies, or project inquiry options. What are you looking to build?',
    actions: [
      { label: 'View Pricing', action: 'navigate', value: '/pricing' },
      { label: 'Explore Services', action: 'scroll', value: '#services' },
      { label: 'Request a Quote', action: 'scroll', value: '#contact' },
      { label: 'Chat on WhatsApp', action: 'whatsapp', isWa: true }
    ]
  };
}
