import test from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeHtml,
  formatSafeBotText,
  validateInquiryData,
  buildMailtoFallback,
  formatWhatsAppBrief,
  findBotReply
} from '../assets/js/config.js';
import { trackConversion } from '../assets/js/analytics.js';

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
  assert.equal(url.startsWith('mailto:a2stacksofficial@gmail.com?subject='), true);
});

test('findBotReply matches domain queries and falls back cleanly', () => {
  const pricing = findBotReply('What is your pricing?');
  assert.equal(pricing.reply.includes('milestone-based pricing'), true);

  const fallback = findBotReply('completely unrelated xyz123');
  assert.equal(fallback.actions.length > 0, true);
});

test('trackConversion strips sensitive PII fields', () => {
  const evt = trackConversion('inquiry_success', {
    service: 'AI chatbot',
    name: 'Secret Name',
    email: 'secret@example.com',
    message: 'Sensitive project details'
  });
  assert.equal(evt.event, 'inquiry_success');
  assert.equal(evt.service, 'AI chatbot');
  assert.equal('name' in evt, false);
  assert.equal('email' in evt, false);
  assert.equal('message' in evt, false);
});
