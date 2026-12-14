/* ==========================================================================
   MILLE ET UNE FEUILLES
   Script principal (accueil + devis)
   Chaque fonction vérifie que ses éléments existent : le même fichier
   fonctionne sur toutes les pages.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initHeaderShadow();
  initHeroTypewriter();
  initCollectionsCarousel();
  initGallerySlider();
  initScrollReveal();
  initDevisPreselect();
  const year = document.getElementById('current-year');
  if (year) year.textContent = new Date().getFullYear();
});

/* ==========================================================================
   1. MENU MOBILE
   ========================================================================== */

function initMobileNav() {
  const burger = document.getElementById('burger');
  const nav = document.getElementById('main-nav');
  if (!burger || !nav) return;

  burger.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(isOpen));
    burger.setAttribute('aria-label', isOpen ? 'Fermer le menu' : 'Ouvrir le menu');
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', 'Ouvrir le menu');
    });
  });
}

/* ==========================================================================
   2. OMBRE DU HEADER AU SCROLL
   ========================================================================== */

function initHeaderShadow() {
  const header = document.getElementById('site-header');
  if (!header) return;
  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
  window.addEventListener('scroll', update, { passive: true });
  update();
}

/* ==========================================================================
   3. EFFET MACHINE À ÉCRIRE — TITRE DU HERO
   ========================================================================== */

function initHeroTypewriter() {
  const el = document.getElementById('heroTypewriter');
  if (!el) return;

  const words = ['mariages', 'anniversaires', 'événements pro', 'moments'];

  const TYPING_SPEED = 100;
  const ERASING_SPEED = 60;
  const PAUSE_AFTER_WORD = 1600;
  const PAUSE_BEFORE_NEXT = 300;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = words[0];
    return;
  }

  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function tick() {
    const currentWord = words[wordIndex];

    if (!isDeleting) {
      charIndex++;
      el.textContent = currentWord.slice(0, charIndex);
      if (charIndex === currentWord.length) {
        isDeleting = true;
        setTimeout(tick, PAUSE_AFTER_WORD);
        return;
      }
      setTimeout(tick, TYPING_SPEED);
    } else {
      charIndex--;
      el.textContent = currentWord.slice(0, charIndex);
      if (charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        setTimeout(tick, PAUSE_BEFORE_NEXT);
        return;
      }
      setTimeout(tick, ERASING_SPEED);
    }
  }

  tick();
}

/* ==========================================================================
   4. CARROUSEL DES PRESTATIONS
   ========================================================================== */

function initCollectionsCarousel() {
  const track = document.querySelector('.carousel__track');
  const prevBtn = document.getElementById('carouselPrev');
  const nextBtn = document.getElementById('carouselNext');
  if (!track || !prevBtn || !nextBtn) return;

  function getScrollAmount() {
    const card = track.querySelector('.card');
    if (!card) return 300;
    const gap = parseFloat(window.getComputedStyle(track).gap) || 24;
    return card.offsetWidth + gap;
  }

  function updateArrowStates() {
    const { scrollLeft, scrollWidth, clientWidth } = track;
    prevBtn.classList.toggle('disabled', scrollLeft <= 5);
    nextBtn.classList.toggle('disabled', scrollLeft + clientWidth >= scrollWidth - 5);
  }

  prevBtn.addEventListener('click', () => track.scrollBy({ left: -getScrollAmount(), behavior: 'smooth' }));
  nextBtn.addEventListener('click', () => track.scrollBy({ left: getScrollAmount(), behavior: 'smooth' }));
  track.addEventListener('scroll', updateArrowStates, { passive: true });
  window.addEventListener('resize', updateArrowStates);
  updateArrowStates();
}

/* ==========================================================================
   5. SLIDER GALERIE
   ========================================================================== */

function initGallerySlider() {
  const track = document.getElementById('gallery-track');
  const prevBtn = document.getElementById('gallery-prev');
  const nextBtn = document.getElementById('gallery-next');
  if (!track) return;

  const slides = Array.from(track.children);
  let index = 0;

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(${-index * 100}%)`;
  }

  prevBtn?.addEventListener('click', () => goTo(index - 1));
  nextBtn?.addEventListener('click', () => goTo(index + 1));

  // Swipe tactile
  let startX = 0;
  track.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', (e) => {
    const diff = e.changedTouches[0].clientX - startX;
    if (Math.abs(diff) > 40) goTo(diff > 0 ? index - 1 : index + 1);
  });
}

/* ==========================================================================
   6. APPARITION AU SCROLL
   ========================================================================== */

function initScrollReveal() {
  const targets = document.querySelectorAll('.carousel, .approach__inner, .section__title, .value, .reveal');
  if (!targets.length) return;

  targets.forEach((el) => el.classList.add('reveal'));

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  targets.forEach((el) => observer.observe(el));
}

/* ==========================================================================
   7. DEVIS — présélection de la prestation via ?prestation=arche
   (les cartes de l'accueil pointent vers devis.html?prestation=<slug>)
   ========================================================================== */

function initDevisPreselect() {
  const select = document.getElementById('prestation');
  if (!select) return;

  const slug = new URLSearchParams(window.location.search).get('prestation');
  if (!slug) return;

  const option = Array.from(select.options).find((o) => o.dataset.slug === slug);
  if (option) select.value = option.value || option.textContent.trim();
}