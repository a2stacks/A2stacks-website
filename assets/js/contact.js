/**
 * Contact Form Transmission Suite, Toast Notifications, Budget Pills,
 * Service Pre-fill, Web3Forms / Vercel API Submission & WhatsApp Briefs.
 */

import {
  CONTACT_EMAIL,
  WHATSAPP_NUMBER,
  WEB3FORMS_ACCESS_KEY,
  validateInquiryData,
  buildMailtoFallback,
  formatWhatsAppBrief
} from './config.js';
import { trackConversion } from './analytics.js';

export function showToast(message, icon = '✦') {
  const toastContainer = document.getElementById('toastContainer');
  if (!toastContainer) return;

  const toast = document.createElement('div');
  toast.className = 'toast';

  const iconSpan = document.createElement('span');
  iconSpan.style.color = 'var(--gold-primary)';
  iconSpan.textContent = icon;

  const msgSpan = document.createElement('span');
  msgSpan.textContent = message;

  toast.appendChild(iconSpan);
  toast.appendChild(msgSpan);
  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px)';
    setTimeout(() => toast.remove(), 400);
  }, 3200);
}

export function initContact() {
  const contactForm = document.getElementById('contactForm');
  const contactFallback = document.getElementById('contactFallback');
  if (contactForm) {
    contactForm.hidden = false;
    if (contactFallback) contactFallback.hidden = true;
  }

  // Service pre-fill from query string or service cards
  const requestedService = new URLSearchParams(location.search).get('service');
  const serviceSelect = document.getElementById('userService');
  if (serviceSelect && Array.from(serviceSelect.options).some((o) => o.value === requestedService)) {
    serviceSelect.value = requestedService;
  }

  document.querySelectorAll('[data-select-service]').forEach((link) => {
    link.addEventListener('click', function () {
      const targetService = this.getAttribute('data-select-service');
      if (serviceSelect && targetService) {
        serviceSelect.value = targetService;
        serviceSelect.style.borderColor = 'var(--gold-primary)';
        serviceSelect.style.boxShadow = '0 0 15px var(--gold-glow)';
        setTimeout(() => {
          serviceSelect.style.borderColor = '';
          serviceSelect.style.boxShadow = '';
        }, 2000);
      }
    });
  });

  // Budget pills
  const budgetPills = document.querySelectorAll('.budget-pill');
  const budgetInput = document.getElementById('budgetInput');
  budgetPills.forEach((pill) => {
    pill.addEventListener('click', function () {
      budgetPills.forEach((p) => p.classList.remove('active'));
      this.classList.add('active');
      if (budgetInput) budgetInput.value = this.getAttribute('data-budget') || 'Starter / MVP';
    });
  });

  // Copy official email
  document.getElementById('copyEmailBtn')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      showToast('Official email copied to clipboard!', '✓');
    } catch {
      showToast(CONTACT_EMAIL, '✉');
    }
  });

  const whatsappSubmitBtn = document.getElementById('whatsappSubmitBtn');
  const chooseEmailBtn = document.getElementById('chooseEmailBtn');
  const chooseWhatsAppBtn = document.getElementById('chooseWhatsAppBtn');
  const dispatchChannelInput = document.getElementById('dispatchChannelInput');
  const submitBtnText = document.getElementById('submitBtnText');
  const submitBtn = document.getElementById('submitBtn');
  const formHintText = document.getElementById('formHintText');
  const contactDraft = document.getElementById('contactDraft');
  const contactDraftTitle = document.getElementById('contactDraftTitle');
  const contactDraftLink = document.getElementById('contactDraftLink');
  const contactDraftGmail = document.getElementById('contactDraftGmail');
  const contactDraftCopy = document.getElementById('contactDraftCopy');
  const contactDraftStatus = document.getElementById('contactDraftStatus');
  const contactDraftText = document.getElementById('contactDraftText');
  const formStatusPanel = document.getElementById('formStatusPanel');
  const formStatusTitle = document.getElementById('formStatusTitle');
  const formStatusMessage = document.getElementById('formStatusMessage');
  const formStatusActions = document.getElementById('formStatusActions');
  const retrySubmitBtn = document.getElementById('retrySubmitBtn');
  const fallbackMailtoLink = document.getElementById('fallbackMailtoLink');

  const formLoadedAt = Date.now();
  let lastSuccessfulSubmitAt = 0;
  let lastPendingPayload = null;

  function setDispatchChannel(channel) {
    if (dispatchChannelInput) dispatchChannelInput.value = channel;
    const isWa = channel === 'whatsapp';
    chooseEmailBtn?.classList.toggle('active', !isWa);
    chooseWhatsAppBtn?.classList.toggle('active', isWa);
    chooseEmailBtn?.setAttribute('aria-pressed', String(!isWa));
    chooseWhatsAppBtn?.setAttribute('aria-pressed', String(isWa));
    if (submitBtnText) submitBtnText.textContent = isWa ? 'Send via WhatsApp' : 'Send Project Inquiry';
    if (submitBtn) submitBtn.classList.toggle('button-whatsapp-active', isWa);
    if (formHintText) {
      formHintText.textContent = isWa
        ? 'Formats your project brief and opens WhatsApp directly.'
        : 'Submits directly to our engineering team. Expect a response within 12 business hours.';
    }
  }

  function setFormStatus(state, title, message, mailtoUrl = '') {
    if (!formStatusPanel) return;
    formStatusPanel.classList.remove('is-loading', 'is-success', 'is-error');
    if (state) formStatusPanel.classList.add(`is-${state}`);
    if (formStatusTitle) formStatusTitle.textContent = title;
    if (formStatusMessage) formStatusMessage.textContent = message;
    if (formStatusActions) formStatusActions.hidden = state !== 'error';
    if (fallbackMailtoLink && mailtoUrl) fallbackMailtoLink.href = mailtoUrl;
    formStatusPanel.hidden = false;
  }

  function getFormData() {
    if (!contactForm) return null;
    const formData = new FormData(contactForm);
    return {
      name: formData.get('name')?.toString().trim() || '',
      email: formData.get('email')?.toString().trim() || '',
      phone: formData.get('phone')?.toString().trim() || '',
      service: formData.get('service')?.toString().trim() || 'General Project Consultation',
      budget: formData.get('budget')?.toString().trim() || 'Flexible / TBD',
      message: formData.get('message')?.toString().trim() || '',
      channel: dispatchChannelInput?.value || 'email',
      botcheck: Boolean(contactForm.querySelector('input[name="botcheck"]')?.checked)
    };
  }

  function openContactDraft({ text, url, label, gmailUrl }) {
    if (!contactDraft || !contactDraftText || !contactDraftLink) return;
    contactDraftText.value = text;
    contactDraftText.hidden = true;
    if (contactDraftStatus) contactDraftStatus.textContent = 'Review the draft and send it in the app you choose.';
    contactDraftLink.href = url;
    contactDraftLink.textContent = label;
    contactDraftLink.target = gmailUrl ? '_self' : '_blank';
    if (contactDraftGmail) {
      contactDraftGmail.hidden = !gmailUrl;
      if (gmailUrl) contactDraftGmail.href = gmailUrl;
    }
    contactDraft.hidden = false;
    contactDraftTitle?.focus();
    contactDraftLink.click();
  }

  contactDraftCopy?.addEventListener('click', async () => {
    const text = contactDraftText?.value || '';
    try {
      await navigator.clipboard.writeText(text);
      if (contactDraftStatus && contactDraftText?.value === text) {
        contactDraftStatus.textContent = 'Draft copied.';
      }
    } catch {
      if (contactDraftStatus) contactDraftStatus.textContent = 'Copy the draft from the selected text below.';
      if (contactDraftText) {
        contactDraftText.hidden = false;
        contactDraftText.focus();
        contactDraftText.select();
      }
    }
  });

  function sendViaWhatsApp(data) {
    trackConversion('whatsapp_brief_open', {
      service: data?.service || 'General',
      budget: data?.budget || 'TBD'
    });
    const waText = formatWhatsAppBrief(data);
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;
    openContactDraft({ text: waText, url: waUrl, label: 'Open WhatsApp' });
  }

  async function submitToWeb3Forms(data) {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `Project Brief: ${data.name} // A2Stacks Technologies`,
        from_name: 'A2Stacks Website',
        name: data.name,
        email: data.email,
        phone: data.phone || 'Not specified',
        service: data.service,
        budget: data.budget,
        message: data.message,
        botcheck: data.botcheck
      })
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success) {
      throw new Error(json.message || `Submission rejected (${res.status})`);
    }
    return json;
  }

  async function sendViaEmail(data) {
    const sel = document.getElementById('userService');
    const validationError = validateInquiryData(data, {
      formLoadedAt,
      lastSuccessfulSubmitAt,
      hasServiceSelect: Boolean(sel),
      serviceSelected: Boolean(sel && sel.value)
    });

    if (validationError) {
      setFormStatus('error', 'Check Your Details', validationError.error, buildMailtoFallback(data));
      showToast(validationError.error, '⚠');
      if (validationError.field) document.getElementById(validationError.field)?.focus();
      return;
    }

    if (data.botcheck) {
      setFormStatus('error', 'Submission Blocked', 'Automated spam submission detected.');
      return;
    }

    lastPendingPayload = data;
    trackConversion('inquiry_attempt', { service: data.service, budget: data.budget, channel: 'email' });
    const mailtoUrl = buildMailtoFallback(data);
    if (submitBtn) submitBtn.disabled = true;
    if (submitBtnText) submitBtnText.textContent = 'Sending Inquiry...';
    setFormStatus('loading', 'Transmitting Inquiry...', 'Validating and delivering your project brief to our engineering team.');

    try {
      let delivered = false;
      let serverFallbackNeeded = false;

      try {
        const apiRes = await fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data)
        });
        const apiJson = await apiRes.json().catch(() => ({}));
        if (apiRes.ok && apiJson.ok) {
          delivered = true;
        } else if (apiRes.status === 404 || (apiRes.status === 503 && apiJson.code === 'SERVER_EMAIL_NOT_CONFIGURED')) {
          serverFallbackNeeded = true;
        } else {
          throw new Error(apiJson.error || `Server error (${apiRes.status})`);
        }
      } catch (apiErr) {
        if (apiErr.name === 'TypeError') serverFallbackNeeded = true;
        else if (!serverFallbackNeeded) throw apiErr;
      }

      if (!delivered && serverFallbackNeeded) {
        if (!WEB3FORMS_ACCESS_KEY) throw new Error('No inquiry delivery endpoint is currently configured.');
        await submitToWeb3Forms(data);
        delivered = true;
      }

      if (!delivered) throw new Error('Inquiry could not be confirmed by the delivery service.');

      lastSuccessfulSubmitAt = Date.now();
      lastPendingPayload = null;
      trackConversion('inquiry_success', { service: data.service, budget: data.budget, channel: 'email' });
      contactForm?.reset();
      if (contactDraft) contactDraft.hidden = true;
      setFormStatus(
        'success',
        'Inquiry Received',
        `Thank you, ${data.name}. Your brief has been delivered to our senior engineers. Expect a response within 12 business hours.`
      );
      showToast('Inquiry received! Our engineers will respond within 12 business hours.', '✓');
    } catch (err) {
      trackConversion('inquiry_failure', { service: data.service, budget: data.budget, channel: 'email' });
      setFormStatus(
        'error',
        'Delivery Failed — Please Retry',
        `${err.message || 'Network or service error occurred.'} Your details are preserved above—click Retry Submission or open your email app.`,
        mailtoUrl
      );
      showToast('Inquiry delivery failed. You can retry or send via email app.', '⚠');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
      if (submitBtnText) {
        submitBtnText.textContent = dispatchChannelInput?.value === 'whatsapp' ? 'Send via WhatsApp' : 'Send Project Inquiry';
      }
    }
  }

  chooseEmailBtn?.addEventListener('click', () => setDispatchChannel('email'));
  chooseWhatsAppBtn?.addEventListener('click', () => setDispatchChannel('whatsapp'));

  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = getFormData();
    if (!data) return;
    if (data.channel === 'whatsapp') sendViaWhatsApp(data);
    else sendViaEmail(data);
  });

  whatsappSubmitBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    sendViaWhatsApp(getFormData());
  });

  retrySubmitBtn?.addEventListener('click', () => {
    const payload = lastPendingPayload || getFormData();
    if (payload) sendViaEmail(payload);
  });

  return { setDispatchChannel, getFormData, sendViaWhatsApp, sendViaEmail };
}
