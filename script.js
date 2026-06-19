// ===== Gallery slider =====
const sliderTrack = document.getElementById('slider-track');
const sliderDots = document.getElementById('slider-dots');
const prevBtn = document.getElementById('slider-prev');
const nextBtn = document.getElementById('slider-next');
const slides = sliderTrack ? Array.from(sliderTrack.children) : [];

if (sliderTrack && slides.length) {
  let current = 0;
  let autoplayTimer = null;

  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.className = 'dot';
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    sliderDots.appendChild(dot);
  });
  const dots = Array.from(sliderDots.children);

  function render() {
    sliderTrack.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
  }

  function goTo(i) {
    current = (i + slides.length) % slides.length;
    render();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function startAutoplay() {
    stopAutoplay();
    autoplayTimer = setInterval(next, 5000);
  }
  function stopAutoplay() {
    if (autoplayTimer) clearInterval(autoplayTimer);
  }

  nextBtn.addEventListener('click', () => { next(); startAutoplay(); });
  prevBtn.addEventListener('click', () => { prev(); startAutoplay(); });

  const sliderEl = document.getElementById('slider');
  sliderEl.addEventListener('mouseenter', stopAutoplay);
  sliderEl.addEventListener('mouseleave', startAutoplay);

  sliderEl.setAttribute('tabindex', '0');
  sliderEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { next(); startAutoplay(); }
    if (e.key === 'ArrowLeft') { prev(); startAutoplay(); }
  });

  // Touch swipe support
  let touchStartX = 0;
  sliderEl.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    stopAutoplay();
  }, { passive: true });
  sliderEl.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].clientX - touchStartX;
    if (diff > 40) prev();
    else if (diff < -40) next();
    startAutoplay();
  }, { passive: true });

  render();
  startAutoplay();
}

// ===== Mobile nav toggle =====
const navToggle = document.getElementById('nav-toggle');
const mainNav = document.getElementById('main-nav');

navToggle.addEventListener('click', () => {
  const isOpen = mainNav.classList.toggle('is-open');
  navToggle.setAttribute('aria-expanded', String(isOpen));
});

mainNav.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    mainNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

// ===== Open / closed status badge =====
function updateStatus() {
  const dot = document.getElementById('status-dot');
  const text = document.getElementById('status-text');
  const now = new Date();
  const day = now.getDay(); // 0 = Sunday
  const minutes = now.getHours() * 60 + now.getMinutes();

  let openMin, closeMin;
  if (day === 0) {
    openMin = 8 * 60;
    closeMin = 13 * 60;
  } else {
    openMin = 5 * 60;
    closeMin = 22 * 60;
  }

  const isOpen = minutes >= openMin && minutes < closeMin;
  dot.classList.toggle('open', isOpen);
  dot.classList.toggle('closed', !isOpen);
  text.textContent = isOpen ? 'Open now' : 'Closed — opens next session';
}
updateStatus();

// ===== Scroll reveal =====
const revealEls = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

revealEls.forEach(el => revealObserver.observe(el));

// ===== Join form (demo — no backend) =====
const joinForm = document.getElementById('join-form');
const formNote = document.getElementById('form-note');

joinForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = joinForm.name.value.trim();
  const phone = joinForm.phone.value.trim();

  formNote.classList.remove('success', 'error');

  if (!name || !phone) {
    formNote.textContent = 'Please fill in your name and phone number.';
    formNote.classList.add('error');
    return;
  }

  const phonePattern = /^[0-9+\s-]{7,15}$/;
  if (!phonePattern.test(phone)) {
    formNote.textContent = 'That phone number doesn\'t look right — please check it.';
    formNote.classList.add('error');
    return;
  }

  formNote.textContent = `Thanks, ${name.split(' ')[0]}. A trainer will call you at ${phone} to book your free session.`;
  formNote.classList.add('success');
  joinForm.reset();
  joinForm.plan.value = 'monthly';
});