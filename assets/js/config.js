/**
 * Shared configuration constants and pure, testable utility functions
 * for A2Stacks Technologies.
 */

export const CONTACT_EMAIL = 'a2stacksofficial@gmail.com';
export const CONTACT_PHONE = '+917978991323';
export const WHATSAPP_NUMBER = '917978991323';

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
    '<a href="$2" target="_blank" rel="noopener noreferrer" style="color:#00f0ff;text-decoration:underline;">$1</a>'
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
      'Hello! I am the **A2Stacks Guided Assistant** — your interactive guide to our senior engineering studio. Led by **Asutosh Sahu** (Lead Software Architect & Head of Engineering) and **Ananta Kishore Swain** (Lead AI & Systems Engineer), we craft bespoke websites, custom CRM systems, AI-powered automation, and native Android apps.\n\nHow can I help with your project today?',
    actions: [
      { label: '⚡ Our Capabilities', action: 'scroll', value: '#services' },
      { label: '🚀 CADLAB Case Study', action: 'cadlab' },
      { label: '👤 Senior Engineers', action: 'scroll', value: '#engineers' },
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
      'We offer 8 core engineering disciplines designed for performance and scale:\n\n• **01. Website Architecture**: High-speed, luxury, conversion-tuned websites.\n• **02. Executive Portfolios**: Distinctive digital footprints for industry leaders.\n• **03. Custom CRM & ERP**: Tailored business workflow engines without monthly SaaS fees.\n• **04. AI Dashboards**: Real-time KPI control rooms with predictive analytics.\n• **05. Autonomous AI Chatbots**: 24/7 intelligent domain-trained agents.\n• **06. Enterprise Software**: Inventory, operations, and custom internal SaaS.\n• **07. Android Applications**: Native touch UI with offline sync resilience.\n• **08. Bespoke R&D**: Custom MVP prototyping and architecture audits.',
    actions: [
      { label: 'View Capabilities Grid ↗', action: 'scroll', value: '#services' },
      { label: 'Start Project Enquiry ✍️', action: 'scroll', value: '#contact' },
      { label: 'Direct WhatsApp 💬', action: 'whatsapp', isWa: true }
    ]
  },
  {
    keywords: ['website', 'web design', 'landing page', 'redesign', 'frontend', 'responsive', 'seo'],
    reply:
      'Our websites are engineered with semantic HTML5, modern CSS3, and clean JavaScript. We focus on:\n\n• **Fast loading speeds** with lean, unbloated assets\n• **Technical SEO foundations** (metadata, schema, XML sitemaps)\n• **Custom brand design** tailored to your business\n• **Fluid mobile & desktop responsiveness**',
    actions: [
      { label: 'Select Website Service ✍️', action: 'service', value: 'Website design & development' },
      { label: 'Inspect CADLAB Case Study ↗', action: 'cadlab' }
    ]
  },
  {
    keywords: ['crm', 'erp', 'software', 'business software', 'inventory', 'management', 'workflow', 'pipeline'],
    reply:
      "Instead of paying $50/month per user for generic CRMs that don't match how your team works, we engineer **custom CRM and ERP software** shaped exactly to your operations.\n\n• **Zero recurring per-user license fees**\n• **Automated lead routing & pipeline tracking**\n• **Custom invoicing, GST & inventory sync**\n• **Role-based security permissions & full data privacy**",
    actions: [
      { label: 'Select Custom CRM ✍️', action: 'service', value: 'Custom CRM system' },
      { label: 'Discuss Your Workflow 💬', action: 'whatsapp', isWa: true }
    ]
  },
  {
    keywords: ['ai', 'chatbot', 'bot', 'artificial intelligence', 'llm', 'gemini', 'openai', 'agent', 'automation'],
    reply:
      'We build state-of-the-art AI into everyday business tools:\n\n• **Domain-Trained Chatbots** (just like me!) that handle support & qualify leads 24/7\n• **Autonomous Workflow Agents** for document processing & data entry\n• **AI Analytics Dashboards** powered by Gemini and custom vector databases\n• **WhatsApp AI Bots** integrated into your company database',
    actions: [
      { label: 'Select AI Integration ✍️', action: 'service', value: 'AI chatbot' },
      { label: 'Chat with Engineers 💬', action: 'whatsapp', isWa: true }
    ]
  },
  {
    keywords: ['portfolio', 'personal website', 'creator', 'executive', 'personal brand'],
    reply:
      'We design commanding, cinematic portfolio platforms for consultants, executives, and creative directors looking to establish undeniable industry authority with fluid typography and interactive 3D physics.',
    actions: [{ label: 'Select Portfolio Service ✍️', action: 'service', value: 'Portfolio website' }]
  },
  {
    keywords: ['android', 'app', 'apps', 'mobile', 'apk', 'play store', 'ios', 'smartphone'],
    reply:
      'We develop high-performance Android applications featuring intuitive interfaces, smooth native gestures, background data synchronization, and resilient offline capabilities.',
    actions: [{ label: 'Select Android Service ✍️', action: 'service', value: 'Android application' }]
  },
  {
    keywords: ['cadlab', 'case study', 'portfolio work', 'proof', 'past project', 'client'],
    reply:
      'Our featured client project is **CADLAB** ([cadlab.co.in](https://cadlab.co.in)), where we engineered the corporate web architecture, brand positioning, and responsive frontend.\n\nYou can also explore our full engineering case studies including Creative Techno College, Student Zone Android App, and NyayaVakil AI.',
    actions: [
      { label: 'Visit CADLAB Live ↗', action: 'cadlab' },
      { label: 'Jump to Case Studies Section', action: 'scroll', value: '#work' }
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
      '**A2Stacks Technologies** is driven directly by senior software architects and engineers:\n\n• **Asutosh Sahu** (Lead Software Architect & Head of Engineering Dept)\n  Specialties: Full-Stack Architecture · Distributed Systems · Enterprise Software\n  Projects: Creative Techno College Web & Creative Student Zone Android App\n  Profiles: [LinkedIn](https://www.linkedin.com/in/asutosh-sahu-b3219426b/) · [GitHub](https://github.com/Asutosh-0/)\n\n• **Ananta Kishore Swain** (Lead AI & Systems Engineer)\n  Specialties: Autonomous AI Workflows · Systems Integration · Cloud Infrastructure\n  Projects: NyayaVakil AI Co-Pilot, CTC Staff Management System (SMS), AI Academic Success Tracker & NeuroTraceAI\n  Profiles: [LinkedIn](https://www.linkedin.com/in/ananta-kishore-swain-6282472bb/) · [GitHub](https://github.com/ananta12-d) · [Portfolio](https://ananta-portfolio-beta.vercel.app/)\n\nYou collaborate directly with senior technical leads from day one — zero junior account managers.',
    actions: [
      { label: 'Meet Senior Engineers ↗', action: 'scroll', value: '#engineers' },
      {
        label: "Ananta's LinkedIn ↗",
        action: 'link',
        value: 'https://www.linkedin.com/in/ananta-kishore-swain-6282472bb/'
      },
      { label: "Ananta's GitHub ↗", action: 'link', value: 'https://github.com/ananta12-d' },
      { label: "Asutosh's LinkedIn ↗", action: 'link', value: 'https://www.linkedin.com/in/asutosh-sahu-b3219426b/' },
      { label: "Asutosh's GitHub ↗", action: 'link', value: 'https://github.com/Asutosh-0/' }
    ]
  },
  {
    keywords: ['time', 'timeline', 'how long', 'duration', 'weeks', 'delivery', 'schedule', 'turnaround', 'fast'],
    reply:
      'Our typical execution timelines:\n\n• **High-Impact Corporate Websites**: 2 to 4 weeks\n• **Custom CRM & Enterprise Software**: 4 to 8 weeks\n• **AI Chatbots & Integrations**: 2 to 5 weeks\n• **Rapid MVPs & Prototypes**: 2 to 3 weeks\n\nWe provide weekly milestone demonstrations and live staging links throughout the build.',
    actions: [
      { label: 'Our 4-Phase Blueprint ↗', action: 'scroll', value: '#process' },
      { label: 'Book Kickoff Call 💬', action: 'whatsapp', isWa: true }
    ]
  },
  {
    keywords: ['price', 'pricing', 'cost', 'how much', 'budget', 'quote', 'rate', 'fee', 'charges', 'packages'],
    reply:
      'Because all our builds are tailored to your exact requirements, our pricing is shaped by scope, complexity, and timeline. We offer transparent, milestone-based pricing with zero hidden fees:\n\n• **Starter / MVP Tier**: For high-impact websites & landing pages\n• **Growth / Custom Tier**: For custom CRM software & automated workflows\n• **Enterprise Scale**: For full-stack platforms with AI integration\n\nShare a few details in our project form or on WhatsApp, and we will send a formal proposal within 12 hours!',
    actions: [
      { label: 'Open Project Builder ✍️', action: 'scroll', value: '#contact' },
      { label: 'Quick WhatsApp Quote 💬', action: 'whatsapp', isWa: true }
    ]
  },
  {
    keywords: ['ownership', 'intellectual property', 'ip', 'code', 'license', 'lock-in', 'contract', 'rights'],
    reply:
      '**You retain 100% intellectual property ownership.** Upon final project completion, all source code, database architectures, and design assets belong entirely to you with zero vendor lock-in.',
    actions: [{ label: 'Read FAQ Section ↗', action: 'scroll', value: '#faq' }]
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
      'Direct engineering communication channels:\n\n• **Email**: a2stacksofficial@gmail.com\n• **Call / WhatsApp**: +91 79789 91323\n• **Operational Hubs**: Angul, Odisha · Bharatpur, Bhubaneswar, Odisha\n\nWe guarantee a direct engineering response within 12 business hours!',
    actions: [
      { label: 'Chat on WhatsApp 💬', action: 'whatsapp', isWa: true },
      { label: 'Fill Inquiry Form ✍️', action: 'scroll', value: '#contact' }
    ]
  },
  {
    keywords: ['hire', 'start', 'book', 'collaborate', 'work with you', 'proposal', 'kickoff', 'meet'],
    reply:
      "We are currently accepting select commissions for this quarter! Let's get started:\n\n1. Use our Project Initiation Suite on this page to share your scope\n2. Message our engineers directly on WhatsApp at **+91 79789 91323** for an immediate response.",
    actions: [
      { label: 'Go to Project Form ✍️', action: 'scroll', value: '#contact' },
      { label: 'WhatsApp Instant Brief 💬', action: 'whatsapp', isWa: true }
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
      'I can help clarify our engineering capabilities, timelines, project pricing, or connect you directly with our senior engineers. Would you like to start a project brief or chat on WhatsApp?',
    actions: [
      { label: '⚡ View Services', action: 'scroll', value: '#services' },
      { label: '✍️ Start Project Brief', action: 'scroll', value: '#contact' },
      { label: '💬 WhatsApp Directly', action: 'whatsapp', isWa: true }
    ]
  };
}
