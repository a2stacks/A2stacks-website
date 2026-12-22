/**
 * A2Stacks Guided Assistant — Rule-Based Context Guide,
 * Verified Form Autofill & XSS-Safe Message Rendering.
 */

import {
  WHATSAPP_NUMBER,
  ALLOWED_SERVICES,
  extractAutofillEntities,
  buildSafeContactRedirectUrl,
  validateInquiryData,
  formatWhatsAppBrief,
  formatSafeBotText,
  findBotReply
} from './config.js';
import { trackConversion } from './analytics.js';
import { showToast } from './contact.js';

export function initChatbot(userActivity, contactApi) {
  const botTrigger = document.getElementById('botTrigger');
  const wavingArm = document.getElementById('wavingArm');
  const aaChatbotWindow = document.getElementById('aaChatbotWindow');
  const chatCloseBtn = document.getElementById('chatCloseBtn');
  const chatResetBtn = document.getElementById('chatResetBtn');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const chatMessages = document.getElementById('chatMessages');
  const botSpeechBubble = document.getElementById('botSpeechBubble');
  const bubbleText = document.getElementById('bubbleText');
  const bubbleEmoji = document.getElementById('bubbleEmoji');
  const bubbleCloseBtn = document.getElementById('bubbleCloseBtn');
  const chatChips = document.querySelectorAll('.chat-chip');

  const sectionAdvisorData = {
    hero: {
      emoji: '👋',
      text: 'Looking for a business website, CRM portal, or AI workflow? Ask me about scope or pricing!'
    },
    about: {
      emoji: '💡',
      text: 'Curious how direct engineer collaboration works at A2Stacks? Ask our rule-based studio guide!'
    },
    services: { emoji: '⚡', text: 'Exploring capabilities? Ask which option matches your operational workflow!' },
    work: {
      emoji: '🚀',
      text: 'Reviewing CADLAB? Ask me about its architecture or project attribution!'
    },
    pricing: {
      emoji: '₹',
      text: 'Business Websites start at ₹5,999. Ask for transparent engagement model details!'
    },
    process: { emoji: '🛠', text: 'Want to see our 4-phase scope, staging, and 30-day warranty process?' },
    engineers: {
      emoji: '🤝',
      text: 'Meet Asutosh Sahu & Ananta Kishore Swain—ask about their engineering work.'
    },
    faq: { emoji: '❓', text: 'Questions on IP ownership, pricing, or timelines? Ask me directly!' },
    contact: {
      emoji: '✨',
      text: 'Ready to start? Tell me your project goals and I can help pre-fill the inquiry form!'
    }
  };

  let currentAdvisorSection = 'hero';
  let isBubbleDismissed = false;
  let isChatOpen = false;
  let lastExtractedContext = null;

  function triggerMascotWave() {
    if (!wavingArm) return;
    wavingArm.style.animation = 'none';
    void wavingArm.offsetWidth;
    wavingArm.style.animation = 'handWaveAnim 1.2s ease-in-out 3';
    setTimeout(() => {
      wavingArm.style.animation = 'handWaveAnim 2.5s ease-in-out infinite';
    }, 3600);
  }

  function updateSpeechBubble(sectionId) {
    if (!botSpeechBubble || isBubbleDismissed || isChatOpen) return;
    if (sectionAdvisorData[sectionId] && sectionId !== currentAdvisorSection) {
      currentAdvisorSection = sectionId;
      const data = sectionAdvisorData[sectionId];
      botSpeechBubble.classList.add('bubble-hidden');
      setTimeout(() => {
        if (bubbleEmoji) bubbleEmoji.textContent = data.emoji;
        if (bubbleText) bubbleText.textContent = data.text;
        botSpeechBubble.classList.remove('bubble-hidden');
        triggerMascotWave();
      }, 350);
    }
  }

  function getContextualGreeting() {
    const sec = userActivity?.currentSection || 'hero';
    const lastService =
      userActivity?.lastCardClicked ||
      (userActivity?.serviceInterests?.length > 0
        ? userActivity.serviceInterests[userActivity.serviceInterests.length - 1]
        : null);
    const hasFormOnPage = Boolean(document.getElementById('contactForm'));

    if (lastService) {
      return {
        text: `I noticed you were looking at **${lastService}**.\n\nShare your requirements here—if the project form is on this page, I can pre-fill matching details, or open WhatsApp for a direct engineering chat.`,
        actions: [
          {
            label: hasFormOnPage ? 'Pre-fill Service in Form' : 'Open Form with Service',
            action: 'service',
            value: lastService
          },
          { label: 'View Pricing', action: 'navigate', value: '/pricing' },
          { label: 'Chat on WhatsApp', action: 'whatsapp', isWa: true }
        ]
      };
    }

    if (sec === 'services') {
      return {
        text: `You are browsing our **Capabilities & Services**.\n\nBusiness Websites start at **₹5,999** (scope-dependent final quotation), and CRM, ERP, AI, and Android systems are quoted to scope.`,
        actions: [
          { label: 'Website Architecture', action: 'service', value: 'Website design & development' },
          { label: 'Custom CRM / ERP', action: 'service', value: 'Custom CRM system' },
          { label: 'AI Assistants', action: 'service', value: 'AI chatbot' },
          { label: 'View Pricing', action: 'navigate', value: '/pricing' }
        ]
      };
    }

    if (sec === 'work') {
      return {
        text: `Reviewing **CADLAB** ([cadlab.co.in](https://cadlab.co.in))?\n\nBuilt cleanly from scratch for clear corporate positioning and mobile responsiveness. Would you like a similar web presence or custom system?`,
        actions: [
          { label: 'Inspect CADLAB Live ↗', action: 'cadlab' },
          { label: 'Request Similar Build', action: 'service', value: 'Website design & development' },
          { label: 'Chat on WhatsApp', action: 'whatsapp', isWa: true }
        ]
      };
    }

    return {
      text: `Hello! I am the **A2Stacks Guided Assistant**—a rule-based studio guide for projects led by **Asutosh Sahu** & **Ananta Kishore Swain**.\n\nI can answer questions about services and pricing (**Business Websites starting at ₹5,999**), or help prepare your project brief.`,
      actions: [
        { label: 'View Pricing', action: 'navigate', value: '/pricing' },
        { label: 'Explore Services', action: 'scroll', value: '#services' },
        { label: 'Request a Quote', action: 'scroll', value: '#contact' },
        { label: 'Chat on WhatsApp', action: 'whatsapp', isWa: true }
      ]
    };
  }

  function openChatWindow() {
    if (!isChatOpen) trackConversion('chatbot_open');
    isChatOpen = true;
    aaChatbotWindow?.classList.add('open');
    aaChatbotWindow?.setAttribute('aria-hidden', 'false');
    botTrigger?.classList.add('chat-open');
    botTrigger?.setAttribute('aria-expanded', 'true');
    botTrigger?.setAttribute('aria-label', 'Close A2Stacks Guided Assistant');
    botSpeechBubble?.classList.add('bubble-hidden');
    if (!userActivity?.hasInteractedWithBot) initChatConversation();
    setTimeout(() => chatInput?.focus(), 120);
  }

  function closeChatWindow(restoreFocus = false) {
    if (!isChatOpen) return;
    isChatOpen = false;
    aaChatbotWindow?.classList.remove('open');
    aaChatbotWindow?.setAttribute('aria-hidden', 'true');
    botTrigger?.classList.remove('chat-open');
    botTrigger?.setAttribute('aria-expanded', 'false');
    botTrigger?.setAttribute('aria-label', 'Open A2Stacks Guided Assistant');
    if (restoreFocus) botTrigger?.focus();
  }

  function parseAndAutofillForm(text) {
    const entities = extractAutofillEntities(text);
    if (!entities) return null;

    lastExtractedContext = { ...entities };
    const contactForm = document.getElementById('contactForm');
    if (!contactForm) {
      return { hasForm: false, entities, filledFields: [] };
    }

    const filledFields = [];
    const setField = (id, val, label) => {
      const el = document.getElementById(id);
      if (!el || !val) return false;
      if (id === 'userService' && !Array.from(el.options || []).some((o) => o.value === val)) {
        return false;
      }
      el.value = val;
      el.removeAttribute('aria-invalid');
      document.getElementById(`${id}-error`)?.remove();
      el.removeAttribute('aria-errormessage');
      el.style.borderColor = '#10b981';
      setTimeout(() => {
        el.style.borderColor = '';
      }, 2500);
      filledFields.push(label);
      return true;
    };

    if (entities.name) setField('userName', entities.name, 'Name');
    if (entities.email) setField('userEmail', entities.email, 'Email');
    if (entities.phone) setField('userPhone', entities.phone, 'Phone');
    if (entities.service) setField('userService', entities.service, 'Service');
    if (entities.message) setField('userMessage', entities.message, 'Overview');

    if (entities.budget) {
      const budgetPills = document.querySelectorAll('.budget-pill');
      const bInput = document.getElementById('budgetInput');
      if (budgetPills.length > 0 && bInput) {
        let matched = false;
        budgetPills.forEach((p) => {
          const isMatch = p.getAttribute('data-budget') === entities.budget;
          if (isMatch) matched = true;
          p.classList.toggle('active', isMatch);
          p.setAttribute('aria-pressed', String(isMatch));
        });
        if (matched) {
          bInput.value = entities.budget;
          filledFields.push('Budget Tier');
        }
      }
    }

    return { hasForm: true, entities, filledFields };
  }

  function handleActionClick(actionType, value) {
    if (actionType === 'navigate' && value) {
      window.location.href = value;
    } else if (actionType === 'scroll' && value) {
      const target = document.querySelector(value);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        if (window.innerWidth <= 768) closeChatWindow(false);
      } else {
        window.location.href = value.startsWith('#') ? `/${value}` : value;
      }
    } else if (actionType === 'view_form') {
      const contactEl = document.getElementById('contact');
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: 'smooth' });
        if (window.innerWidth <= 768) closeChatWindow(false);
      } else {
        const svc = lastExtractedContext?.service || '';
        window.location.href = buildSafeContactRedirectUrl(svc);
      }
    } else if (actionType === 'transmit_whatsapp') {
      const hasForm = Boolean(document.getElementById('contactForm'));
      if (hasForm && contactApi?.sendViaWhatsApp) {
        contactApi.sendViaWhatsApp(contactApi.getFormData());
        appendMessage(
          'bot',
          'WhatsApp brief draft is ready below. Review the message and click **Open WhatsApp** to send it when ready.'
        );
      } else {
        const waText = formatWhatsAppBrief(lastExtractedContext || {});
        const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;
        trackConversion('whatsapp_click', {
          service: lastExtractedContext?.service || 'General',
          channel: 'assistant_draft'
        });
        window.open(waUrl, '_blank', 'noopener,noreferrer');
        appendMessage(
          'bot',
          'Opened WhatsApp in a new tab with your draft details. Review and send the message there whenever ready.'
        );
      }
    } else if (actionType === 'transmit_email') {
      const formEl = document.getElementById('contactForm');
      if (!formEl || !contactApi?.sendViaEmail) {
        const svc = lastExtractedContext?.service || '';
        window.location.href = buildSafeContactRedirectUrl(svc);
        return;
      }
      const data = contactApi.getFormData();
      const serviceSelect = document.getElementById('userService');
      const validationError = validateInquiryData(data, {
        hasServiceSelect: Boolean(serviceSelect),
        serviceSelected: Boolean(serviceSelect && serviceSelect.value)
      });
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      contactApi.sendViaEmail(data);
      if (validationError) {
        appendMessage(
          'bot',
          `Before submitting, please fix the highlighted field in the form (**${validationError.error}**).`
        );
      } else {
        appendMessage(
          'bot',
          `Proceeding to security verification in the form below. Confirmation for **${CONTACT_TARGET_LABEL()}** will appear once storage is verified.`
        );
      }
    } else if (actionType === 'service' && value) {
      const serviceSelect = document.getElementById('userService');
      if (serviceSelect && ALLOWED_SERVICES.includes(value)) {
        serviceSelect.value = value;
        serviceSelect.style.borderColor = 'var(--accent-gold)';
        setTimeout(() => {
          serviceSelect.style.borderColor = '';
        }, 2500);
        trackConversion('service_select', { service: value, section: 'assistant' });
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
        showToast(`Selected "${value}" in Project Form`, '⚡');
        if (window.innerWidth <= 768) closeChatWindow(false);
      } else {
        window.location.href = buildSafeContactRedirectUrl(value);
      }
    } else if (actionType === 'whatsapp') {
      const msg = encodeURIComponent(
        'Hello a2stacks technologies, I was reviewing your website and would like to discuss a project.'
      );
      trackConversion('whatsapp_click', { section: userActivity?.currentSection || 'assistant', channel: 'assistant' });
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank', 'noopener,noreferrer');
    } else if (actionType === 'cadlab') {
      trackConversion('case_study_view', { case_study: 'cadlab_live', section: 'assistant' }, 'cs_cadlab_live');
      window.open('https://cadlab.co.in', '_blank', 'noopener,noreferrer');
    } else if (actionType === 'link' && value) {
      window.open(value, '_blank', 'noopener,noreferrer');
    } else if (actionType === 'query' && value) {
      handleUserSubmit(value);
    }
  }

  function CONTACT_TARGET_LABEL() {
    return 'A2Stacks Inquiry Storage';
  }

  function appendMessage(sender, text, actions = []) {
    if (!chatMessages) return;
    const msgEl = document.createElement('div');
    msgEl.className = `chat-msg ${sender === 'user' ? 'user' : 'bot'}`;

    const avatarEl = document.createElement('div');
    avatarEl.className = 'msg-avatar';
    if (sender === 'bot') {
      avatarEl.innerHTML = `<svg width="18" height="18" viewBox="0 0 48 48" fill="none"><path d="M24 38L8 30L24 22L40 30L24 38Z" stroke="#d4af37" stroke-width="3" fill="rgba(212,175,55,0.2)"/><path d="M24 28L8 20L24 12L40 20L24 28Z" stroke="#d4af37" stroke-width="3" fill="rgba(212,175,55,0.3)"/><path d="M24 18L12 12L24 6L36 12L24 18Z" stroke="#00f0ff" stroke-width="3.5" fill="rgba(0,240,255,0.4)"/><circle cx="24" cy="12" r="3" fill="#00f0ff"/></svg>`;
    } else {
      avatarEl.textContent = 'YOU';
    }

    const bubbleEl = document.createElement('div');
    bubbleEl.className = 'msg-bubble';

    const textDiv = document.createElement('div');
    if (sender === 'user') textDiv.textContent = text;
    else textDiv.innerHTML = formatSafeBotText(text);
    bubbleEl.appendChild(textDiv);

    if (actions && actions.length > 0) {
      const actionsRow = document.createElement('div');
      actionsRow.className = 'msg-actions-row';
      actions.forEach((act) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        let btnCls = 'msg-action-btn';
        if (act.isWa || act.action === 'transmit_whatsapp') btnCls += ' wa-btn';
        if (act.action === 'transmit_email') btnCls += ' email-btn';
        if (act.action === 'view_form') btnCls += ' view-form-btn';
        btn.className = btnCls;
        btn.textContent = act.label;
        btn.addEventListener('click', () => handleActionClick(act.action, act.value || ''));
        actionsRow.appendChild(btn);
      });
      bubbleEl.appendChild(actionsRow);
    }

    msgEl.appendChild(avatarEl);
    msgEl.appendChild(bubbleEl);
    chatMessages.appendChild(msgEl);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function showTypingIndicator() {
    if (!chatMessages) return null;
    const indicator = document.createElement('div');
    indicator.className = 'chat-msg bot typing-wrapper';
    indicator.id = 'botTypingIndicator';
    indicator.innerHTML = `
      <div class="msg-avatar"><svg width="18" height="18" viewBox="0 0 48 48" fill="none"><path d="M24 38L8 30L24 22L40 30L24 38Z" stroke="#d4af37" stroke-width="3" fill="rgba(212,175,55,0.2)"/><path d="M24 28L8 20L24 12L40 20L24 28Z" stroke="#d4af37" stroke-width="3" fill="rgba(212,175,55,0.3)"/><path d="M24 18L12 12L24 6L36 12L24 18Z" stroke="#00f0ff" stroke-width="3.5" fill="rgba(0,240,255,0.4)"/><circle cx="24" cy="12" r="3" fill="#00f0ff"/></svg></div>
      <div class="bot-typing-dots"><span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span></div>`;
    chatMessages.appendChild(indicator);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return indicator;
  }

  function handleUserSubmit(overrideQuery = null) {
    const text = overrideQuery || chatInput?.value?.trim();
    if (!text) return;

    trackConversion('chatbot_interaction');
    if (userActivity) userActivity.hasInteractedWithBot = true;
    appendMessage('user', text);
    if (!overrideQuery && chatInput) chatInput.value = '';

    showTypingIndicator();
    setTimeout(() => {
      document.getElementById('botTypingIndicator')?.remove();
      const autofillResult = parseAndAutofillForm(text);
      if (autofillResult) {
        const { hasForm, entities, filledFields } = autofillResult;
        if (!hasForm) {
          const detectedService = entities.service ? ` (**${entities.service}**)` : '';
          appendMessage(
            'bot',
            `The full project inquiry form is on the homepage, so no fields were populated on this page.\n\nYou can jump straight to the homepage inquiry form${detectedService} or open a WhatsApp draft directly—your personal details are never placed in URLs.`,
            [
              { label: 'Go to Inquiry Form', action: 'view_form' },
              { label: 'Open WhatsApp Draft', action: 'transmit_whatsapp', isWa: true }
            ]
          );
          return;
        }

        if (filledFields.length === 0) {
          appendMessage(
            'bot',
            'I could not match specific form fields from that message. Scroll down to complete your inquiry details directly or ask about services and pricing.',
            [{ label: 'Open Inquiry Form', action: 'view_form' }]
          );
          return;
        }

        const replyMsg =
          `**Populated matching fields in the Project Inquiry Form:**\n\n` +
          `• **Fields Populated**: ${filledFields.join(', ')}\n` +
          (entities.name && filledFields.includes('Name') ? `• **Name**: ${entities.name}\n` : '') +
          (entities.email && filledFields.includes('Email') ? `• **Email**: ${entities.email}\n` : '') +
          (entities.phone && filledFields.includes('Phone') ? `• **Phone**: ${entities.phone}\n` : '') +
          (entities.service && filledFields.includes('Service') ? `• **Capability**: ${entities.service}\n` : '') +
          (entities.budget && filledFields.includes('Budget Tier') ? `• **Budget Tier**: ${entities.budget}\n` : '') +
          `\nPlease review the form before submitting or prepare a WhatsApp draft.`;

        appendMessage('bot', replyMsg, [
          { label: 'Open WhatsApp Draft', action: 'transmit_whatsapp', isWa: true },
          { label: 'Validate & Submit Form', action: 'transmit_email' },
          { label: 'Inspect Form', action: 'view_form' }
        ]);
        showToast(`Populated ${filledFields.length} form field(s)`, '✨');
        return;
      }

      const botResponse = findBotReply(text);
      appendMessage('bot', botResponse.reply, botResponse.actions);
    }, 450);
  }

  function initChatConversation() {
    if (!chatMessages) return;
    chatMessages.innerHTML = '';
    const greeting = getContextualGreeting();
    appendMessage('bot', greeting.text, greeting.actions);
    chatMessages.scrollTop = 0;
  }

  bubbleCloseBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    isBubbleDismissed = true;
    botSpeechBubble?.classList.add('bubble-hidden');
  });
  botSpeechBubble?.addEventListener('click', openChatWindow);
  botTrigger?.addEventListener('click', () => (isChatOpen ? closeChatWindow(true) : openChatWindow()));
  chatCloseBtn?.addEventListener('click', () => closeChatWindow(true));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isChatOpen) {
      e.preventDefault();
      closeChatWindow(true);
    }
  });
  chatForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    handleUserSubmit();
  });

  chatChips.forEach((chip) => {
    chip.addEventListener('click', function () {
      const chipKey = this.getAttribute('data-chip');
      const chipQueries = {
        services: 'What services do you offer?',
        cadlab: 'Tell me about your CADLAB project',
        timelines: 'What is your project timeline?',
        pricing: 'How does your pricing work?',
        founders: 'Who are the senior engineers?',
        engineers: 'Who are the senior engineers?',
        ai: 'Can you build AI agents for our business?',
        whatsapp: 'I want to chat with your engineers on WhatsApp'
      };
      handleUserSubmit(chipQueries[chipKey] || this.textContent.trim());
    });
  });

  chatResetBtn?.addEventListener('click', () => {
    if (userActivity) userActivity.hasInteractedWithBot = false;
    lastExtractedContext = null;
    initChatConversation();
  });

  return { updateSpeechBubble };
}
