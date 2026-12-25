export function initProjectRows() {
  const list = document.querySelector('[data-work-list]');
  const preview = document.querySelector('[data-work-preview]');
  const cursor = document.querySelector('[data-cursor-dot]');
  if (!list) return;

  let targetX = 0;
  let targetY = 0;
  let x = 0;
  let y = 0;
  let visible = false;
  if (preview) {
    const loop = () => {
      x += (targetX - x) * 0.13;
      y += (targetY - y) * 0.13;
      const tilt = Math.max(-9, Math.min(9, (targetX - x) * 0.18));
      preview.style.transform = `translate3d(${x - 180}px,${y - 122}px,0) rotate(${tilt.toFixed(2)}deg) scale(${visible ? 1 : 0.9})`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    list.addEventListener('pointermove', (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
    });
    list.addEventListener('pointerenter', (event) => {
      visible = true;
      targetX = x = event.clientX;
      targetY = y = event.clientY;
      preview.style.opacity = '1';
      cursor?.classList.add('is-previewing');
    });
    list.addEventListener('pointerleave', () => {
      visible = false;
      preview.style.opacity = '0';
      cursor?.classList.remove('is-previewing');
    });
  }

  list.querySelectorAll('[data-row]').forEach((row) => {
    row.addEventListener('pointerenter', () => {
      row.classList.add('is-hovered');
      if (preview) {
        preview.querySelector('strong').textContent = row.querySelector('[data-row-title]')?.textContent || '';
        preview.style.setProperty('--preview-accent', row.closest('.project-row')?.style.getPropertyValue('--project-accent') || 'var(--accent)');
        preview.classList.toggle('is-image', Boolean(row.dataset.previewImage));
        const image = preview.querySelector('img');
        if (image && row.dataset.previewImage) image.src = row.dataset.previewImage;
      }
    });
    row.addEventListener('pointerleave', () => row.classList.remove('is-hovered'));
  });
}

export function initDetailRows() {
  const touch = matchMedia('(hover: none)').matches;
  document.querySelectorAll('[data-erow]').forEach((row) => {
    const open = () => row.classList.add('is-open');
    const close = () => row.classList.remove('is-open');
    if (touch) row.addEventListener('click', () => row.classList.toggle('is-open'));
    else {
      row.addEventListener('mouseenter', open);
      row.addEventListener('mouseleave', close);
    }
  });
}

export function initPrinciples() {
  const wrapper = document.querySelector('[data-principles]');
  const button = document.querySelector('[data-principle-next]');
  const items = [...document.querySelectorAll('[data-principle]')];
  const dots = [...(button?.querySelectorAll('i b') || [])];
  const count = document.querySelector('[data-principle-count]');
  if (!wrapper || !button || items.length < 2) return;
  let index = 0;
  let timer;
  const go = (next) => {
    index = (next + items.length) % items.length;
    wrapper.dataset.index = String(index);
    items.forEach((item, itemIndex) => item.classList.toggle('is-active', itemIndex === index));
    dots.forEach((dot, dotIndex) => dot.classList.toggle('is-active', dotIndex === index));
    if (count) count.textContent = `${String(index + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
  };
  const reset = () => {
    clearInterval(timer);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timer = window.setInterval(() => go(index + 1), 6500);
  };
  button.addEventListener('click', () => {
    go(index + 1);
    reset();
  });
  dots.forEach((dot, dotIndex) => dot.addEventListener('click', (event) => {
    event.stopPropagation();
    go(dotIndex);
    reset();
  }));
  wrapper.querySelectorAll('[data-swap]').forEach((swap) => swap.addEventListener('click', (event) => event.stopPropagation()));
  go(0);
  reset();
}

export function initQuestions() {
  const answer = document.querySelector('[data-answer]');
  const buttons = [...document.querySelectorAll('[data-question]')];
  buttons.forEach((button) => button.addEventListener('click', () => {
    buttons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    if (!answer) return;
    answer.classList.add('is-changing');
    window.setTimeout(() => {
      answer.querySelector('h2').textContent = button.dataset.title || '';
      answer.querySelector('p').textContent = button.dataset.answerCopy || '';
      answer.classList.remove('is-changing');
    }, 180);
  }));
}

export function initAskOverlay() {
  const button = document.querySelector('[data-ask-toggle]');
  const overlay = document.querySelector('[data-ask-overlay]');
  if (!button || !overlay || overlay.dataset.wired) return;
  overlay.dataset.wired = 'true';

  const stage = overlay.querySelector('.ask-stage');
  const list = overlay.querySelector('[data-ask-list]');
  const back = overlay.querySelector('[data-ask-back]');
  const closeButton = overlay.querySelector('[data-ask-close]');
  const questions = [...overlay.querySelectorAll('[data-ask-question]')];
  const answers = [...overlay.querySelectorAll('[data-ask-answer]')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let activeQuestion = -1;
  let previousScroll = 0;
  let washTimer;
  let closeTimer;

  const showAnswer = (index, moveFocus = true) => {
    const previousQuestion = activeQuestion;
    activeQuestion = index;
    list.inert = index >= 0;
    back.inert = index < 0;
    answers.forEach((answer, answerIndex) => { answer.inert = answerIndex !== index; });

    if (!moveFocus) return;
    if (index >= 0) answers[index].querySelector('h3').focus();
    else questions[Math.max(0, previousQuestion)]?.focus();
  };

  const setOrigin = () => {
    const rect = button.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const reach = Math.ceil(Math.hypot(Math.max(centerX, innerWidth - centerX), Math.max(centerY, innerHeight - centerY)));
    overlay.style.setProperty('--ask-origin', `${centerX}px ${centerY}px`);
    overlay.style.setProperty('--ask-radius', `${reach + 1}px`);
  };

  const open = () => {
    if (overlay.open) return;
    previousScroll = scrollY;
    showAnswer(-1, false);
    setOrigin();
    overlay.toggleAttribute('data-wash-finished', motion.matches);
    overlay.showModal();
    // Resolve the collapsed clip before starting the opening transition.
    overlay.getBoundingClientRect();
    overlay.setAttribute('data-expanded', '');
    if (!motion.matches) {
      washTimer = window.setTimeout(() => overlay.setAttribute('data-wash-finished', ''), 580);
    }
  };

  const close = (immediately = false) => {
    if (!overlay.open) return;
    const wasExpanded = overlay.hasAttribute('data-expanded');
    overlay.removeAttribute('data-expanded');
    clearTimeout(washTimer);
    const finish = () => {
      overlay.close();
      button.focus({ preventScroll: true });
      window.scrollTo({ top: previousScroll, behavior: 'instant' });
    };
    if (immediately || motion.matches) finish();
    else if (wasExpanded) closeTimer = window.setTimeout(finish, 740);
  };

  button.hidden = false;
  button.addEventListener('click', open);
  closeButton.addEventListener('click', () => close());
  back.addEventListener('click', () => showAnswer(-1));
  questions.forEach((question, index) => question.addEventListener('click', () => showAnswer(index)));
  overlay.querySelector('a[href="#contact"]')?.addEventListener('click', () => close(true));
  overlay.addEventListener('click', (event) => {
    if (event.target === stage) close();
  });
  overlay.addEventListener('cancel', (event) => {
    event.preventDefault();
    if (activeQuestion >= 0 && overlay.hasAttribute('data-expanded')) showAnswer(-1);
    else close();
  });
  overlay.addEventListener('close', () => {
    clearTimeout(closeTimer);
    clearTimeout(washTimer);
    overlay.removeAttribute('data-expanded');
  });
  addEventListener('resize', () => { if (overlay.open) setOrigin(); }, { passive: true });
}

export function initSwaps() {
  document.querySelectorAll('[data-swap]').forEach((token) => {
    const word = token.querySelector('[data-swap-word]');
    const art = token.querySelector('[data-swap-art]');
    if (!word || !art) return;
    const graph = art.hasAttribute('data-graph');
    const measure = () => {
      token.style.width = 'auto';
      const wordWidth = Math.ceil(word.getBoundingClientRect().width);
      const artWidth = Math.ceil(art.getBoundingClientRect().width);
      token.dataset.wordWidth = String(wordWidth);
      token.dataset.artWidth = String(artWidth || wordWidth);
      token.style.width = `${token.classList.contains('is-open') ? (artWidth || wordWidth) : wordWidth}px`;
    };
    measure();
    document.fonts?.ready.then(measure);
    addEventListener('resize', measure, { passive: true });
    const resetGraph = () => art.querySelectorAll('[data-gnode],[data-gedge],[data-gcheck]').forEach((element) => element.classList.remove('is-active'));
    token.addEventListener('mouseenter', () => {
      measure();
      token.style.width = `${token.dataset.artWidth}px`;
      token.classList.add('is-open');
      if (graph) {
        art.querySelectorAll('[data-gnode]').forEach((node, index) => window.setTimeout(() => {
          node.classList.add('is-active');
          node.querySelector('[data-gcheck]')?.classList.add('is-active');
          [...art.querySelectorAll('[data-gedge]')].slice(index * 3, index * 3 + 3).forEach((edge) => edge.classList.add('is-active'));
        }, index * 260));
      }
    });
    token.addEventListener('mouseleave', () => {
      token.style.width = `${token.dataset.wordWidth}px`;
      token.classList.remove('is-open');
      if (graph) window.setTimeout(resetGraph, 300);
    });
  });
}

export function initCursorAndClock() {
  const cursor = document.querySelector('[data-cursor-dot]');
  const supportsCustomCursor = matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  if (cursor && supportsCustomCursor.matches) {
    document.documentElement.classList.add('has-custom-cursor');
    let x = innerWidth / 2;
    let y = innerHeight / 2;
    let targetX = x;
    let targetY = y;
    let frame = 0;
    const loop = () => {
      x += (targetX - x) * 0.2;
      y += (targetY - y) * 0.2;
      const settled = Math.hypot(targetX - x, targetY - y) < 0.25;
      if (settled) {
        x = targetX;
        y = targetY;
      }
      cursor.style.transform = `translate3d(${x}px,${y}px,0)`;
      frame = settled ? 0 : requestAnimationFrame(loop);
    };
    addEventListener('pointermove', (event) => {
      if (event.pointerType === 'touch') return;
      targetX = event.clientX;
      targetY = event.clientY;
      cursor.style.opacity = '1';
      if (!frame) frame = requestAnimationFrame(loop);
    }, { passive: true });
    document.querySelectorAll('a,button,[data-cursor]').forEach((element) => {
      element.addEventListener('mouseenter', () => cursor.classList.add('is-hovering'));
      element.addEventListener('mouseleave', () => cursor.classList.remove('is-hovering'));
    });
  }

  const clock = document.querySelector('[data-clock]');
  if (clock) {
    const tick = () => {
      clock.textContent = new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Manila', hour12: false });
    };
    tick();
    window.setInterval(tick, 1000);
  }
}
