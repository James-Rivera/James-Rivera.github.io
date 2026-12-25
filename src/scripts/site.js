import { initTheme } from './theme.js';
import { initCounters, initPipeline, initReveals, initScrollWords, initSteps, initTiles } from './motion.js';
import { initCursorAndClock, initDetailRows, initPrinciples, initQuestions, initSwaps } from './interactions.js';

initTheme();
initReveals();
initScrollWords();
initCounters();
initSteps();
initTiles();
initPipeline();
initDetailRows();
initPrinciples();
initQuestions();
initSwaps();
initCursorAndClock();

const hero = document.querySelector('.hero-editorial');
const railLabel = document.querySelector('[data-rail-label]');
const railFill = document.querySelector('[data-rail-fill]');
const sections = [...document.querySelectorAll('[data-screen-label]')];
let scrollFrame = 0;

const updateScroll = () => {
  scrollFrame = 0;
  const viewport = innerHeight;
  if (hero) document.body.toggleAttribute('data-past-hero', hero.getBoundingClientRect().bottom <= 1);
  if (railFill) {
    const distance = document.documentElement.scrollHeight - viewport;
    railFill.style.height = `${Math.max(0, Math.min(1, scrollY / Math.max(1, distance))) * 100}%`;
  }
  if (railLabel) {
    let current = 'Hero';
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= viewport * 0.45) current = section.dataset.screenLabel;
    });
    railLabel.textContent = current;
  }
};

if (hero || railFill || railLabel) {
  addEventListener('scroll', () => {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }, { passive: true });
  addEventListener('resize', updateScroll, { passive: true });
  updateScroll();
}

const spine = document.querySelector('.timeline-spine');
if (spine) {
  const fill = spine.querySelector('b');
  new IntersectionObserver(([entry], observer) => {
    if (!entry.isIntersecting) return;
    fill?.classList.add('is-running');
    observer.disconnect();
  }, { threshold: 0.15 }).observe(spine);
}
