(() => {
  const root = document.querySelector('[data-cs-hero]');
  if (!root) return;
  const slides = [...root.querySelectorAll('[data-cs-slide]')];
  const indicators = [...root.querySelectorAll('[data-cs-index]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const playback = root.querySelector('[data-cs-playback]');
  const progress = root.querySelector('[data-cs-progress]');
  const announcement = root.querySelector('[data-cs-announcement]');
  const duration = 6500;
  const ease = getComputedStyle(root).getPropertyValue('--ease-out').trim();
  let index = 0;
  let timer;
  let progressAnimation;
  let entranceAnimations = [];
  let paused = false;
  let hovering = false;
  let inView = true;
  let pointer;
  let instantRevision = 0;
  let playbackWasPaused;

  const canPlay = () => !paused && !hovering && !document.hidden && inView && !reduced.matches;
  function stopClock() {
    clearTimeout(timer);
    progressAnimation?.cancel();
    progressAnimation = undefined;
  }
  function syncPlayback() {
    playback.hidden = reduced.matches;
    const playing = !paused;
    root.dataset.playing = String(canPlay());
    playback.setAttribute('aria-label', playing ? 'Mettre le défilement automatique en pause' : 'Lancer le défilement automatique');
    playback.querySelector('[data-cs-pause-icon]').toggleAttribute('hidden', !playing);
    playback.querySelector('[data-cs-play-icon]').toggleAttribute('hidden', playing);
    playback.querySelector('[data-cs-playback-text]').textContent = playing ? 'Pause' : 'Lecture';
  }
  function schedule() {
    stopClock();
    syncPlayback();
    if (!canPlay()) return;
    progressAnimation = progress.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration, easing: 'linear', fill: 'forwards' });
    timer = setTimeout(() => show(index + 1, 'auto'), duration);
  }
  function pause() {
    paused = true;
    schedule();
  }
  function cancelEntrances() {
    entranceAnimations.forEach(animation => animation.cancel());
    entranceAnimations = [];
  }
  function enter(slide) {
    // Rotation belongs to the outer composition; animate inner wrappers only.
    const parts = [...slide.querySelectorAll('.cs-hero__line > span, .cs-hero__sub, .cs-hero__link')];
    parts.forEach((element, position) => {
      entranceAnimations.push(element.animate([{ opacity: .25, transform: 'translateY(24px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 650, delay: position * 70, easing: ease, fill: 'backwards' }));
    });
    const art = slide.querySelector('.cs-hero__art');
    entranceAnimations.push(art.animate([{ opacity: .2, transform: 'translateX(24px) scale(.97)' }, { opacity: 1, transform: 'translateX(0) scale(1)' }], { duration: 750, delay: 140, easing: ease, fill: 'backwards' }));
    slide.querySelectorAll('[data-cs-art]').forEach((element, position) => {
      entranceAnimations.push(element.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 650, delay: 140 + position * 70, easing: ease, fill: 'backwards' }));
    });
  }
  function show(next, source = 'pointer') {
    const nextIndex = (next + slides.length) % slides.length;
    if (source !== 'auto') paused = true;
    if (nextIndex === index) { schedule(); return; }
    const transferFocus = slides[index].contains(document.activeElement);
    cancelEntrances();
    const instant = reduced.matches || source === 'keyboard';
    const revision = ++instantRevision;
    if (instant) root.dataset.instant = '';
    else delete root.dataset.instant;
    index = nextIndex;
    slides.forEach((slide, position) => {
      const active = position === index;
      slide.classList.toggle('is-active', active);
      slide.setAttribute('aria-hidden', String(!active));
      slide.inert = !active;
    });
    root.dataset.theme = slides[index].dataset.theme;
    indicators.forEach((button, position) => position === index ? button.setAttribute('aria-current', 'true') : button.removeAttribute('aria-current'));
    root.querySelector('[data-cs-current]').textContent = String(index + 1).padStart(2, '0');
    if (source !== 'auto') announcement.textContent = slides[index].getAttribute('aria-label');
    if (transferFocus) slides[index].querySelector('a').focus({ preventScroll: true });
    if (!instant) enter(slides[index]);
    else requestAnimationFrame(() => requestAnimationFrame(() => { if (instantRevision === revision) delete root.dataset.instant; }));
    schedule();
  }

  root.querySelector('[data-cs-controls]').hidden = false;
  const inputSource = event => event.detail === 0 ? 'keyboard' : 'pointer';
  root.querySelector('[data-cs-prev]').addEventListener('click', event => show(index - 1, inputSource(event)));
  root.querySelector('[data-cs-next]').addEventListener('click', event => show(index + 1, inputSource(event)));
  indicators.forEach(button => button.addEventListener('click', event => show(Number(button.dataset.csIndex), inputSource(event))));
  playback.addEventListener('pointerdown', () => { playbackWasPaused = paused; });
  playback.addEventListener('click', event => {
    // Explicit play is allowed while the pointer or keyboard focus stays on the control.
    const start = event.detail === 0 ? paused : playbackWasPaused ?? paused;
    playbackWasPaused = undefined;
    paused = !start;
    if (start) hovering = false;
    schedule();
  });
  root.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const destination = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: slides.length - 1 }[event.key];
    if (destination === undefined || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    event.preventDefault();
    show(destination, 'keyboard');
  });
  root.addEventListener('focusin', pause);
  root.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { hovering = true; schedule(); } });
  root.addEventListener('pointerleave', event => { if (event.pointerType === 'mouse') { hovering = false; schedule(); } });
  root.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse') return;
    pause();
    if (pointer || event.target.closest('a,button')) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    root.setPointerCapture(event.pointerId);
  });
  root.addEventListener('pointerup', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    pointer = undefined;
    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.4) show(index + (dx < 0 ? 1 : -1), 'touch');
  });
  root.addEventListener('pointercancel', () => { pointer = undefined; });
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(entries => { inView = entries[0].isIntersecting; schedule(); }, { threshold: .15 }).observe(root);
  reduced.addEventListener('change', () => { if (reduced.matches) cancelEntrances(); schedule(); });
  if (!reduced.matches) enter(slides[0]);
  schedule();
})();
