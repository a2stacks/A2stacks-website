/**
 * Contact Form Transmission Suite, Toast Notifications, Budget Pills,
 * Service Pre-fill, Vercel API Submission & WhatsApp Briefs.
 */

import {
  CONTACT_EMAIL,
  WHATSAPP_NUMBER,
  resolvePlanToService,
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

  // Service pre-fill from query string (?service= or ?plan=) or service cards
  const searchParams = new URLSearchParams(location.search);
  const requestedService = searchParams.get('service') || resolvePlanToService(searchParams.get('plan'));
  const serviceSelect = document.getElementById('userService');
  if (serviceSelect && Array.from(serviceSelect.options).some((o) => o.value === requestedService)) {
    serviceSelect.value = requestedService;
  }

  let hasTrackedFormStart = false;
  function markFormStarted(target) {
    if (hasTrackedFormStart || !target || target.name === 'botcheck') return;
    hasTrackedFormStart = true;
    trackConversion('contact_form_start', { section: 'contact' }, 'contact_form_start');
  }

  serviceSelect?.addEventListener('change', () => {
    if (serviceSelect.value) {
      trackConversion('service_select', { service: serviceSelect.value, section: 'contact_form' });
    }
  });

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

  function clearFieldError(field) {
    if (!field?.id) return;
    field.removeAttribute('aria-invalid');
    document.getElementById(field.id + '-error')?.remove();
    field.removeAttribute('aria-errormessage');
  }
  contactForm?.addEventListener('input', (e) => {
    clearFieldError(e.target);
    markFormStarted(e.target);
  });
  contactForm?.addEventListener('change', (e) => markFormStarted(e.target));

  // Budget pills
  const budgetPills = document.querySelectorAll('.budget-pill');
  const budgetInput = document.getElementById('budgetInput');
  budgetPills.forEach((pill) => {
    pill.addEventListener('click', function () {
      budgetPills.forEach((p) => {
        p.classList.remove('active');
        p.setAttribute('aria-pressed', 'false');
      });
      this.classList.add('active');
      this.setAttribute('aria-pressed', 'true');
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
  let pending,
    busy = false,
    widget,
    token = '',
    loading = false;

  function setDispatchChannel(channel) {
    if (busy) return;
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
    if (fallbackMailtoLink && state === 'error')
      fallbackMailtoLink.href = mailtoUrl || buildMailtoFallback(getFormData());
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
    if (formStatusPanel && !busy) formStatusPanel.hidden = true;
    trackConversion('whatsapp_click', {
      service: data?.service || 'General',
      budget: data?.budget || 'TBD',
      channel: 'whatsapp'
    });
    const waText = formatWhatsAppBrief(data);
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`;
    openContactDraft({ text: waText, url: waUrl, label: 'Open WhatsApp' });
  }

  function verificationError() {
    token = '';
    if (!busy && !formStatusPanel?.classList.contains('is-success') && dispatchChannelInput?.value === 'email')
      setFormStatus(
        'error',
        'Security verification unavailable',
        'Retry verification or open a draft and send it yourself.',
        buildMailtoFallback(getFormData())
      );
    return true;
  }
  async function prepare() {
    if (loading || widget !== undefined) return;
    loading = true;
    try {
      const response = await fetch('/api/inquiry-config', { signal: AbortSignal.timeout(6000) });
      const { siteKey } = await response.json();
      if (!response.ok || !siteKey) throw Error();
      if (!window.turnstile)
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          const timer = setTimeout(() => {
            script.remove();
            reject();
          }, 8000);
          script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
          script.onload = () => {
            clearTimeout(timer);
            resolve();
          };
          script.onerror = () => {
            clearTimeout(timer);
            script.remove();
            reject();
          };
          document.head.append(script);
        });
      const verificationEl = document.getElementById('verification');
      widget = window.turnstile.render('#verification', {
        sitekey: siteKey,
        action: 'inquiry',
        size: verificationEl && verificationEl.clientWidth < 310 ? 'compact' : 'flexible',
        callback: (value) => {
          token = value;
        },
        'expired-callback': () => {
          token = '';
          if (!busy) resetVerification();
        },
        'error-callback': verificationError,
        'timeout-callback': verificationError
      });
    } catch {
      verificationError();
    } finally {
      loading = false;
    }
  }
  function resetVerification() {
    token = '';
    if (widget !== undefined) {
      try {
        window.turnstile.reset(widget);
      } catch {
        widget = undefined;
        document.getElementById('verification').replaceChildren();
      }
    }
  }
  contactForm?.addEventListener(
    'focusin',
    () => {
      if (dispatchChannelInput.value === 'email') prepare();
    },
    { once: true }
  );
  async function sendViaEmail(data) {
    if (busy) return;
    setFormStatus('loading', 'Checking your details', 'Please wait.');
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
      const field = validationError.field ? document.getElementById(validationError.field) : null;
      if (field) {
        clearFieldError(field);
        const note = document.createElement('span');
        note.id = field.id + '-error';
        note.className = 'field-error';
        note.textContent = validationError.error;
        field.after(note);
        field.setAttribute('aria-errormessage', note.id);
        field.setAttribute('aria-invalid', 'true');
        field.focus();
      }
      return;
    }

    if (data.botcheck) {
      setFormStatus('error', 'Submission Blocked', 'Automated spam submission detected.');
      return;
    }

    data = { ...data, channel: 'email' };
    const snapshot = JSON.stringify(data);
    const draft = buildMailtoFallback(data);
    busy = true;
    contactForm.setAttribute('aria-busy', 'true');
    submitBtn.disabled = true;
    retrySubmitBtn.disabled = true;
    let attempted = false;
    try {
      if (!token) {
        setFormStatus('loading', 'Security verification', 'Loading verification...');
        if (widget !== undefined) resetVerification();
        await prepare();
        if (!token) {
          setFormStatus(
            'error',
            'Security verification required',
            'Complete the security check and retry, or send an email draft yourself.',
            draft
          );
          return;
        }
      }
      if (pending?.snapshot !== snapshot) pending = { snapshot, key: crypto.randomUUID() };
      attempted = true;
      trackConversion('inquiry_attempt', { service: data.service, budget: data.budget, channel: 'email' });
      submitBtnText.textContent = 'Sending Inquiry...';
      setFormStatus('loading', 'Sending inquiry', 'Waiting for confirmation...');
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': pending.key },
        signal: AbortSignal.timeout(30000),
        body: JSON.stringify({ ...data, turnstileToken: token })
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok && result?.ok === true && result.stored === true) {
        lastSuccessfulSubmitAt = Date.now();
        const confirmedKey = pending.key;
        pending = null;
        if (JSON.stringify(getFormData()) === snapshot) {
          contactForm.reset();
          budgetPills.forEach((p, i) => {
            p.classList.toggle('active', i === 0);
            p.setAttribute('aria-pressed', String(i === 0));
          });
          budgetInput.value = 'Starter / MVP';
        }
        if (contactDraft) contactDraft.hidden = true;
        fallbackMailtoLink.removeAttribute('href');
        setFormStatus(
          'success',
          'Inquiry Received',
          'Your project brief is saved. No need to send it again—our engineers aim to reply within 12 business hours.'
        );
        trackConversion(
          'inquiry_success',
          { service: data.service, budget: data.budget, channel: 'email' },
          confirmedKey
        );
        return;
      }
      const wait = Number(response.headers.get('Retry-After')) || 60;
      const reason =
        response.status === 429
          ? ['Too many requests', 'Retry in ' + wait + ' seconds.']
          : response.status === 403
            ? ['Security verification failed', 'Complete a fresh security check and retry.']
            : response.status === 422
              ? ['Check your details', 'Please check your email, phone number and project details.']
              : response.status === 409
                ? ['Submission conflict', 'This submission reference was already used. Contact us before resending.']
                : response.status >= 500
                  ? ['Temporarily unavailable', 'Please retry shortly.']
                  : ['Submission failed', 'We could not confirm receipt. Please retry.'];
      setFormStatus('error', ...reason, draft);
      trackConversion('inquiry_failure', {
        service: data.service,
        budget: data.budget,
        channel: 'email',
        status: String(response.status)
      });
    } catch {
      setFormStatus(
        'error',
        'Temporarily unavailable',
        'Receipt could not be confirmed. Your details are preserved. Please retry.',
        draft
      );
      trackConversion('inquiry_failure', {
        service: data.service,
        budget: data.budget,
        channel: 'email',
        status: 'network_error'
      });
    } finally {
      if (attempted) resetVerification();
      busy = false;
      contactForm.setAttribute('aria-busy', 'false');
      submitBtn.disabled = false;
      retrySubmitBtn.disabled = false;
      setDispatchChannel(dispatchChannelInput.value);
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

  fallbackMailtoLink?.addEventListener('click', () => {
    fallbackMailtoLink.href = buildMailtoFallback(getFormData());
  });
  retrySubmitBtn?.addEventListener('click', () => {
    const payload = getFormData();
    if (payload) {
      setDispatchChannel('email');
      contactForm.requestSubmit();
    }
  });

  return { setDispatchChannel, getFormData, sendViaWhatsApp, sendViaEmail };
}
