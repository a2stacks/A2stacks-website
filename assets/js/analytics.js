/**
 * Lightweight, privacy-safe session state & interaction tracking.
 */

export function initAnalytics() {
  const userActivity = {
    currentSection: 'hero',
    visitedSections: new Set(['hero']),
    timeOnSite: 0,
    serviceInterests: [],
    lastCardClicked: null,
    hasInteractedWithBot: false
  };

  setInterval(() => {
    userActivity.timeOnSite++;
  }, 1000);

  document.querySelectorAll('.service-card').forEach((card) => {
    card.addEventListener('click', () => {
      const title = card.querySelector('.service-title')?.textContent?.trim();
      if (title) {
        userActivity.lastCardClicked = title;
        if (!userActivity.serviceInterests.includes(title)) {
          userActivity.serviceInterests.push(title);
        }
      }
    });
  });

  return userActivity;
}
