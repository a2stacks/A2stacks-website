/**
 * A2Stacks Technologies — Modular Application Entry Point
 */

import { initTheme } from './theme.js';
import { initAnalytics } from './analytics.js';
import { initAnimations } from './animations.js';
import { initContact } from './contact.js';
import { initChatbot } from './chatbot.js';
import { initNavigation } from './navigation.js';

initTheme();
const userActivity = initAnalytics();
initAnimations();
const contactApi = initContact();
const chatbotApi = initChatbot(userActivity, contactApi);
initNavigation(userActivity, (sectionId) => {
  chatbotApi.updateSpeechBubble(sectionId);
});

import './experience.js';
