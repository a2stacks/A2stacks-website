/** Interactive architecture example, CADLAB preview and FAQ. */
export function initAnimations() {
  const flows = [
    [
      ['Project brief', 'Collect a visitor’s requirements'],
      ['Secure API', 'Verify the request and filter spam'],
      ['Database', 'Save the brief and queue an email']
    ],
    [
      ['Customer question', 'Receive a message from a visitor'],
      ['Knowledge search', 'Find relevant product information'],
      ['Guided response', 'Suggest an answer for review']
    ],
    [
      ['New lead', 'Capture a sales opportunity'],
      ['Assignment', 'Route it to the right person'],
      ['Follow-up', 'Schedule the next conversation']
    ]
  ];
  const buttons = document.querySelectorAll('.flow-switch button');
  buttons.forEach((button, index) =>
    button.addEventListener('click', () => {
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
      document.querySelector('.flow-title span:last-child').textContent = 'A² / 0' + (index + 1);
      document.querySelectorAll('.flow-demo li').forEach((row, i) => {
        row.firstElementChild.textContent = flows[index][i][0];
        row.lastElementChild.textContent = flows[index][i][1];
      });
    })
  );
  document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible', 'visible'));
  // 8. Interactive FAQ Accordion
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const trigger = item.querySelector('.faq-trigger');
    const content = item.querySelector('.faq-content');
    trigger?.addEventListener('click', () => {
      const isOpen = item.classList.contains('active');
      faqItems.forEach((other) => {
        if (other !== item) {
          other.classList.remove('active');
          other.querySelector('.faq-trigger')?.setAttribute('aria-expanded', 'false');
          const otherContent = other.querySelector('.faq-content');
          if (otherContent) otherContent.style.maxHeight = '0px';
        }
      });
      if (!isOpen) {
        item.classList.add('active');
        trigger.setAttribute('aria-expanded', 'true');
        if (content) content.style.maxHeight = `${content.scrollHeight}px`;
      } else {
        item.classList.remove('active');
        trigger.setAttribute('aria-expanded', 'false');
        if (content) content.style.maxHeight = '0px';
      }
    });
  });
}
