import test from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeHtml,
  formatSafeBotText,
  validateInquiryData,
  buildMailtoFallback,
  formatWhatsAppBrief,
  findBotReply,
  resolvePlanToService,
  buildSafeContactRedirectUrl,
  sanitizeCampaignParams,
  extractAutofillEntities,
  KNOWLEDGE_BASE
} from '../assets/js/config.js';
import { trackConversion, resetAnalyticsSessionForTests } from '../assets/js/analytics.js';

test('escapeHtml neutralizes XSS payloads', () => {
  const input = '<img src=x onerror="alert(1)"> & \'test\'';
  const out = escapeHtml(input);
  assert.equal(out.includes('<'), false);
  assert.equal(out.includes('>'), false);
  assert.equal(out.includes('&lt;img'), true);
  assert.equal(out.includes('&#39;test&#39;'), true);
});

test('formatSafeBotText preserves safe bold & https links while escaping HTML', () => {
  const out = formatSafeBotText('Hello **Team** <script>evil()</script> [CADLAB](https://cadlab.co.in)');
  assert.equal(out.includes('<strong>Team</strong>'), true);
  assert.equal(out.includes('&lt;script&gt;'), true);
  assert.equal(out.includes('<a href="https://cadlab.co.in"'), true);
});

test('formatSafeBotText blocks javascript: URLs', () => {
  const out = formatSafeBotText('[Click](javascript:alert(1))');
  assert.equal(out.includes('<a '), false);
});

test('validateInquiryData rejects invalid inputs and rapid spam', () => {
  const now = 10000;
  assert.equal(
    validateInquiryData({ name: 'A', email: 'a@b.com', message: 'Long enough message' }, { now })?.field,
    'userName'
  );
  assert.equal(
    validateInquiryData({ name: 'Ananta', email: 'bad', message: 'Long enough message' }, { now })?.field,
    'userEmail'
  );
  assert.equal(
    validateInquiryData({ name: 'Ananta', email: 'a@b.com', message: 'short' }, { now })?.field,
    'userMessage'
  );
  assert.ok(
    validateInquiryData(
      { name: 'Ananta', email: 'a@b.com', message: 'Long enough message' },
      { formLoadedAt: 9000, now }
    )?.error
  );
  assert.equal(
    validateInquiryData(
      { name: 'Ananta', email: 'a@b.com', message: 'Long enough message' },
      { formLoadedAt: 1000, now }
    ),
    null
  );
});

test('formatWhatsAppBrief returns clean greeting when empty and structured brief when populated', () => {
  const emptyMsg = formatWhatsAppBrief({});
  assert.equal(emptyMsg.includes('discuss a project with your engineers'), true);

  const filledMsg = formatWhatsAppBrief({
    name: 'Acme Corp',
    email: 'cto@acme.com',
    service: 'AI chatbot',
    budget: 'Growth / Custom',
    message: 'Need a custom support agent.'
  });
  assert.equal(filledMsg.includes('*Client / Org:* Acme Corp'), true);
  assert.equal(filledMsg.includes('*Service Required:* AI chatbot'), true);
});

test('buildMailtoFallback encodes recipient and subject', () => {
  const url = buildMailtoFallback({
    name: 'Test User',
    email: 'test@example.com',
    service: 'Web',
    budget: 'MVP',
    message: 'Need a website.'
  });
  assert.equal(url.startsWith('mailto:inquiry@a2stacks.com?subject='), true);
});

test('findBotReply matches domain queries, ₹5,999 pricing, and omits misleading chatbot self-claims', () => {
  const pricing = findBotReply('What is your pricing?');
  assert.equal(pricing.reply.includes('milestone-based pricing'), true);
  assert.equal(pricing.reply.includes('₹5,999'), true);
  assert.equal(
    pricing.actions.some((a) => a.action === 'navigate' && a.value === '/pricing'),
    true
  );

  const aiReply = findBotReply('Can you build AI chatbots?');
  assert.equal(aiReply.reply.toLowerCase().includes('just like me'), false);
  for (const item of KNOWLEDGE_BASE) {
    assert.equal(item.reply.toLowerCase().includes('just like me'), false);
  }

  const fallback = findBotReply('completely unrelated xyz123');
  assert.equal(fallback.actions.length > 0, true);
});

test('trackConversion strips sensitive PII fields and deduplicates keyed events', () => {
  resetAnalyticsSessionForTests();
  const evt = trackConversion(
    'inquiry_success',
    {
      service: 'AI chatbot',
      name: 'Secret Name',
      email: 'secret@example.com',
      message: 'Sensitive project details',
      phone: '+919999999999'
    },
    'key-123'
  );
  assert.equal(evt.event, 'inquiry_success');
  assert.equal(evt.service, 'AI chatbot');
  assert.equal('name' in evt, false);
  assert.equal('email' in evt, false);
  assert.equal('message' in evt, false);
  assert.equal('phone' in evt, false);

  const duplicate = trackConversion('inquiry_success', { service: 'AI chatbot' }, 'key-123');
  assert.equal(duplicate, null);
});

test('sanitizeCampaignParams accepts only strict allowlisted UTM values without PII or HTML', () => {
  const clean = sanitizeCampaignParams(
    '?utm_source=Instagram&utm_medium=Paid_Social&utm_campaign=Website-5999<script>&email=bad@a.com&ref=https://evil.test'
  );
  assert.deepEqual(clean, {
    utm_source: 'instagram',
    utm_medium: 'paid_social'
  });
  assert.equal('email' in clean, false);
  assert.equal('ref' in clean, false);
  assert.deepEqual(
    sanitizeCampaignParams('?utm_source=janedoe&utm_content=9000000000&utm_campaign=jane@example.com'),
    {}
  );
  assert.deepEqual(sanitizeCampaignParams('?utm_source=instagram&utm_source=private'), {});
});

test('buildSafeContactRedirectUrl never embeds PII and allows only verified services or plans', () => {
  assert.equal(
    buildSafeContactRedirectUrl('Website design & development', 'business-website'),
    '/?service=Website+design+%26+development&plan=business-website#contact'
  );
  assert.equal(buildSafeContactRedirectUrl('UnknownHack', 'bad-plan'), '/#contact');
  assert.equal(resolvePlanToService('business-website'), 'Website design & development');
});

test('extractAutofillEntities extracts contact details and service only on autofill intent', () => {
  assert.equal(extractAutofillEntities('What is your pricing?'), null);
  const parsed = extractAutofillEntities(
    'autofill: my name is Priya Nair, email priya@acme.in, website for growth tier'
  );
  assert.equal(parsed.name, 'Priya Nair');
  assert.equal(parsed.email, 'priya@acme.in');
  assert.equal(parsed.service, 'Website design & development');
  assert.equal(parsed.budget, 'Growth / Custom');
});
