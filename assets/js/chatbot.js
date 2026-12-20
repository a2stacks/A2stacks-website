/**
 * A2Stacks Guided Assistant — Context-Aware UI, Speech Bubble,
 * Form Entity Extraction & XSS-Safe Message Rendering.
 */

import { WHATSAPP_NUMBER, CONTACT_EMAIL, formatSafeBotText, findBotReply } from './config.js';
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
    hero: { emoji: '👋', text: "Hello! Looking to engineer an ambitious website, CRM, or AI system? Let's talk!" },
    about: {
      emoji: '💡',
      text: 'Wondering what makes our independent studio different? Ask me why direct engineer access matters!'
    },
    services: { emoji: '⚡', text: 'Exploring our 8 core capabilities? Ask me which architecture fits your business!' },
    work: {
      emoji: '🚀',
      text: 'Reviewing CADLAB? Ask me about its clean responsive architecture and live deployment!'
    },
    process: { emoji: '🛠', text: 'Curious how our 4-phase execution blueprint guarantees timely delivery?' },
    founders: {
      emoji: '🤝',
      text: 'Meet Asutosh Sahu & Ananta Kishore Swain! Ask me about their technical backgrounds and engineering roles.'
    },
    engineers: {
      emoji: '🤝',
      text: 'Meet Asutosh Sahu & Ananta Kishore Swain! Ask me about their technical backgrounds and engineering roles.'
    },
    faq: { emoji: '❓', text: 'Got questions about code ownership, timelines, or pricing? I have the answers!' },
    contact: {
      emoji: '✨',
      text: 'Ready to discuss your project? I can help you draft your brief or connect on WhatsApp!'
    }
  };

  let currentAdvisorSection = 'hero';
  let isBubbleDismissed = false;
  let isChatOpen = false;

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

    if (lastService) {
      return {
        text: `👋 I noticed you were exploring **${lastService}**!\nWe engineer custom high-performance builds with clean architecture, zero monthly per-seat SaaS lock-in, and 100% source code ownership.\n\nTell me your requirements or say *"autofill form"* and I will prepare your project brief right now!`,
        actions: [
          { label: '⚡ Auto-fill Form for This', action: 'service', value: lastService },
          { label: '💬 Direct WhatsApp', action: 'whatsapp', isWa: true },
          { label: '🚀 View CADLAB Work', action: 'scroll', value: '#work' }
        ]
      };
    }
    if (sec === 'services') {
      return {
        text: `⚡ You are currently exploring our **Capabilities & Services**!\nAre you looking for a bespoke website, custom CRM/ERP workflow, or autonomous AI integrations?\n\nYou can chat with me or say *"my name is..., email..., phone..."* and I will automatically populate our project form on this page for you!`,
        actions: [
          { label: '🌐 Website Architecture', action: 'service', value: 'Website design & development' },
          { label: '📊 Custom CRM / ERP', action: 'service', value: 'Custom CRM system' },
          { label: '🤖 Autonomous AI Agents', action: 'service', value: 'AI chatbot' },
          { label: '📱 Android Applications', action: 'service', value: 'Android application' }
        ]
      };
    }
    if (sec === 'work') {
      return {
        text: `🚀 Reviewing our **CADLAB** flagship case study?\nWe built CADLAB's corporate web presence with clean responsive layouts and modern typography.\n\nWould you like a similar digital footprint for your brand?`,
        actions: [
          { label: 'Inspect CADLAB Live ↗', action: 'cadlab' },
          { label: '✍️ Request Similar Build', action: 'scroll', value: '#contact' },
          { label: '💬 Chat on WhatsApp', action: 'whatsapp', isWa: true }
        ]
      };
    }
    if (sec === 'founders' || sec === 'engineers') {
      return {
        text: `🤝 Meet our senior engineers: **Asutosh Sahu** (Lead Software Architect & Head of Engineering) and **Ananta Kishore Swain** (Lead AI & Systems Engineer).\n\nWhen you partner with A2Stacks Technologies, you collaborate directly with senior technical leads from day one — zero junior account managers.\n\nReady to discuss your technical architecture?`,
        actions: [
          { label: 'Book Kickoff Call 💬', action: 'whatsapp', isWa: true },
          { label: '✍️ Submit Project Brief', action: 'scroll', value: '#contact' },
          { label: "Ananta's GitHub ↗", action: 'link', value: 'https://github.com/ananta12-d' },
          { label: "Asutosh's GitHub ↗", action: 'link', value: 'https://github.com/Asutosh-0/' }
        ]
      };
    }
    return {
      text: `Hello! I am the **A2Stacks Guided Assistant** — here to help you navigate our engineering studio led by **Asutosh Sahu** & **Ananta Kishore Swain**.\n\nI can point you to our technical capabilities, answer common project questions, or **help pre-fill your project inquiry form** from what you type here!\n\nHow can I help with your project today?`,
      actions: [
        { label: '⚡ Explore Capabilities', action: 'scroll', value: '#services' },
        { label: '🚀 CADLAB Case Study', action: 'scroll', value: '#work' },
        { label: '👤 Senior Engineers', action: 'scroll', value: '#engineers' },
        { label: '💬 Chat on WhatsApp', action: 'whatsapp', isWa: true }
      ]
    };
  }

  function openChatWindow() {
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
    const lower = text.toLowerCase();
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
    const filledFields = [];

    const nameMatch = text.match(
      /(?:my name is|i am|i'm|name[:\s]+)\s*([a-zA-Z\s]{2,35}?)(?=,|\.|and|email|phone|call|number|for|looking|need|want|$)/i
    );
    if (nameMatch?.[1]) entities.name = nameMatch[1].trim();

    const emailMatch = text.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/i);
    if (emailMatch?.[1]) entities.email = emailMatch[1].trim();

    const phoneMatch = text.match(/(?:\+91[\s-]?)?([6-9]\d{9}|\d{10,12})/);
    if (phoneMatch?.[0]) entities.phone = phoneMatch[0].trim();

    if (lower.includes('website') || lower.includes('web design') || lower.includes('landing'))
      entities.service = 'Website design & development';
    else if (lower.includes('portfolio')) entities.service = 'Portfolio website';
    else if (lower.includes('crm')) entities.service = 'Custom CRM system';
    else if (lower.includes('dashboard') || lower.includes('analytics')) entities.service = 'AI-integrated dashboard';
    else if (lower.includes('chatbot') || lower.includes('ai agent') || lower.includes('bot'))
      entities.service = 'AI chatbot';
    else if (lower.includes('android') || lower.includes('mobile app')) entities.service = 'Android application';
    else if (lower.includes('software') || lower.includes('erp')) entities.service = 'Web software';

    if (lower.includes('enterprise')) entities.budget = 'Enterprise Scale';
    else if (lower.includes('growth') || lower.includes('custom tier')) entities.budget = 'Growth / Custom';
    else if (lower.includes('starter') || lower.includes('mvp')) entities.budget = 'Starter / MVP';

    entities.message = text.length > 25 ? text : 'Client submitted project brief via A2Stacks Guided Assistant.';

    const setField = (id, val, label) => {
      const el = document.getElementById(id);
      if (el && val) {
        el.value = val;
        el.style.borderColor = '#10b981';
        setTimeout(() => {
          el.style.borderColor = '';
        }, 2500);
        filledFields.push(label);
      }
    };

    if (entities.name) setField('userName', entities.name, 'Name');
    if (entities.email) setField('userEmail', entities.email, 'Email');
    if (entities.phone) setField('userPhone', entities.phone, 'Phone');
    if (entities.service) setField('userService', entities.service, 'Service');
    if (entities.message) setField('userMessage', entities.message, 'Overview');
    if (entities.budget) {
      document.querySelectorAll('.budget-pill').forEach((p) => {
        p.classList.toggle('active', p.getAttribute('data-budget') === entities.budget);
      });
      const bInput = document.getElementById('budgetInput');
      if (bInput) bInput.value = entities.budget;
      filledFields.push('Budget Tier');
    }

    return filledFields.length > 0 ? { entities, filledFields } : null;
  }

  function handleActionClick(actionType, value) {
    if (actionType === 'scroll' && value) {
      const target = document.querySelector(value);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        if (window.innerWidth <= 768) closeChatWindow(false);
      } else {
        window.location.href = `/${value}`;
      }
    } else if (actionType === 'view_form') {
      const contactEl = document.getElementById('contact');
      if (contactEl) {
        contactEl.scrollIntoView({ behavior: 'smooth' });
        if (window.innerWidth <= 768) closeChatWindow(false);
      } else {
        window.location.href = '/#contact';
      }
    } else if (actionType === 'transmit_whatsapp') {
      contactApi?.sendViaWhatsApp(contactApi.getFormData());
      appendMessage('bot', '📲 **Opening WhatsApp!** Your structured project brief is ready.');
    } else if (actionType === 'transmit_email') {
      if (document.getElementById('contactForm')) {
        contactApi?.sendViaEmail(contactApi.getFormData());
        appendMessage('bot', `✉️ **Submitting Inquiry!** Checking delivery to **${CONTACT_EMAIL}**.`);
      } else {
        window.location.href = '/#contact';
      }
    } else if (actionType === 'service' && value) {
      const serviceSelect = document.getElementById('userService');
      if (serviceSelect) {
        serviceSelect.value = value;
        serviceSelect.style.borderColor = 'var(--accent-gold)';
        setTimeout(() => {
          serviceSelect.style.borderColor = '';
        }, 2500);
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
        showToast(`Selected "${value}" in Project Form!`, '⚡');
        if (window.innerWidth <= 768) closeChatWindow(false);
      } else {
        window.location.href = `/?service=${encodeURIComponent(value)}#contact`;
      }
    } else if (actionType === 'whatsapp') {
      const msg = encodeURIComponent(
        'Hello a2stacks technologies, I was chatting with your assistant and would like to discuss a project.'
      );
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank', 'noopener,noreferrer');
    } else if (actionType === 'cadlab') {
      window.open('https://cadlab.co.in', '_blank', 'noopener,noreferrer');
    } else if (actionType === 'link' && value) {
      window.open(value, '_blank', 'noopener,noreferrer');
    } else if (actionType === 'query' && value) {
      handleUserSubmit(value);
    }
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

    if (userActivity) userActivity.hasInteractedWithBot = true;
    appendMessage('user', text);
    if (!overrideQuery && chatInput) chatInput.value = '';

    showTypingIndicator();
    setTimeout(() => {
      document.getElementById('botTypingIndicator')?.remove();
      const autofillResult = parseAndAutofillForm(text);
      if (autofillResult) {
        const { entities, filledFields } = autofillResult;
        const replyMsg =
          `✅ **I've automatically pre-filled the Project Initiation Form for you!**\n\n**Captured Details:**\n` +
          `• **Fields Populated**: ${filledFields.join(', ')}\n` +
          (entities.name ? `• **Name**: ${entities.name}\n` : '') +
          (entities.email ? `• **Email**: ${entities.email}\n` : '') +
          (entities.phone ? `• **Phone**: ${entities.phone}\n` : '') +
          (entities.service ? `• **Capability**: ${entities.service}\n` : '') +
          `\nHow would you like to send this brief to our senior engineers?`;

        appendMessage('bot', replyMsg, [
          { label: '📲 Send via WhatsApp', action: 'transmit_whatsapp', isWa: true },
          { label: '✉️ Send via Email', action: 'transmit_email' },
          { label: '👀 Inspect Filled Form', action: 'view_form' }
        ]);
        showToast('Assistant pre-filled your project brief!', '✨');
        return;
      }

      const botResponse = findBotReply(text);
      appendMessage('bot', botResponse.reply, botResponse.actions);
    }, 550);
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
    initChatConversation();
  });

  initChatConversation();
  return { updateSpeechBubble };
}
