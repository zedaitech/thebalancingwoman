/* The Balancing Woman: shared behaviour for every page */

/* ==========================================================================
   Site config: the one place to change the number, socials and domain
   ========================================================================== */

const CONFIG = {
  domain: 'thebalancingwoman.in',
  whatsappNumber: '919482348005',
  defaultClassType: 'a YogaHamsia class',
  messageTemplate: "Hi Hamsikha, I found your website and I'd like to enquire about {classType}.",
  namedMessageTemplate: "Hi Hamsikha, I'm {name}. I found your website and I'd like to enquire about {classType}.",
  email: 'yogahamsia@gmail.com',
  socials: {
    instagram: 'https://www.instagram.com/yogahamsia/',
    youtube: 'https://www.youtube.com/@thebalancingwoman',
    linkedin: 'https://in.linkedin.com/in/hamsikha-arun',
    facebook: 'https://www.facebook.com/share/1CNFcZLKkU/',
    x: 'https://x.com/yogahamsia',
    // Replace with the Google Business Profile link once it is available
    googleBusiness: 'https://www.google.com/maps/search/?api=1&query=YogaHamsia%20Bengaluru',
  },
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* ==========================================================================
   Links built from the config
   Button with a class type:  <a data-whatsapp="prenatal yoga">
   Button with its own text:  <a data-whatsapp data-whatsapp-message="Hi Hamsikha, ...">
   ========================================================================== */

function buildWhatsappUrl(message) {
  return `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

function initConfigLinks() {
  document.querySelectorAll('[data-whatsapp]').forEach((link) => {
    const classType = link.dataset.whatsapp || CONFIG.defaultClassType;
    const message = link.dataset.whatsappMessage || CONFIG.messageTemplate.replace('{classType}', classType);
    link.href = buildWhatsappUrl(message);
  });

  document.querySelectorAll('[data-social]').forEach((link) => {
    const url = CONFIG.socials[link.dataset.social];
    if (url) link.href = url;
  });

  document.querySelectorAll('[data-email]').forEach((link) => {
    link.href = `mailto:${CONFIG.email}`;
  });

  document.querySelectorAll('[data-year]').forEach((node) => {
    node.textContent = new Date().getFullYear();
  });
}

/* ==========================================================================
   Header: solid after scrolling
   ========================================================================== */

function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;

  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

/* ==========================================================================
   Mobile menu: full-screen overlay
   ========================================================================== */

function initMenu() {
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-menu]');
  if (!toggle || !menu) return;

  const background = document.querySelectorAll('main, footer, .whatsapp-float');
  const desktop = window.matchMedia('(min-width: 60rem)');

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.classList.toggle('is-open', open);
    document.documentElement.classList.toggle('is-menu-open', open);
    background.forEach((node) => {
      node.inert = open;
    });
  };

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  menu.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });

  desktop.addEventListener('change', () => setOpen(false));
}

/* ==========================================================================
   Breath: the animation is pure CSS, this only adds the pause control
   ========================================================================== */

function initBreath() {
  document.querySelectorAll('[data-breath]').forEach((breath) => {
    breath.addEventListener('click', () => {
      const paused = breath.classList.toggle('is-paused');
      breath.setAttribute('aria-label', `Breathe in, breathe out. ${paused ? 'Resume' : 'Pause'} animation`);
    });
  });
}

/* ==========================================================================
   Motion setup: heading word masks and reveal stagger
   ========================================================================== */

function initHeadings() {
  if (prefersReducedMotion.matches) return;

  document.querySelectorAll('main h2:not(.visually-hidden)').forEach((heading) => {
    const text = heading.textContent.trim();
    heading.setAttribute('aria-label', text);
    heading.dataset.split = '';
    heading.textContent = '';
    text.split(/\s+/).forEach((word, index) => {
      const mask = document.createElement('span');
      const inner = document.createElement('span');
      mask.className = 'word';
      mask.setAttribute('aria-hidden', 'true');
      inner.textContent = word;
      inner.style.setProperty('--w', index);
      mask.append(inner);
      heading.append(mask, ' ');
    });
  });
}

function initStagger() {
  const groups = '.teach__grid, .numbers__list, .steps__list, .instagram__grid, .badges, .details, .credentials, .tick-list--row, .companies__points, .timeline__list';
  document.querySelectorAll(groups).forEach((group) => {
    group.querySelectorAll('[data-reveal]').forEach((item, index) => {
      item.style.setProperty('--i', index);
    });
  });
}

/* ==========================================================================
   Scroll reveal and balance line
   ========================================================================== */

function initReveal() {
  const targets = document.querySelectorAll('[data-reveal], .balance-line, .frame, [data-split]');

  if (!('IntersectionObserver' in window)) {
    targets.forEach((target) => target.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px' });

  targets.forEach((target) => observer.observe(target));
}

/* ==========================================================================
   Carousel: native scroll snap handles swiping; controls and timer sit on top
   ========================================================================== */

const CAROUSEL_INTERVAL = 6000;

function initCarousel(carousel) {
  const track = carousel.querySelector('[data-carousel-track]');
  const slides = [...carousel.querySelectorAll('[data-carousel-slide]')];
  const controls = carousel.querySelector('[data-carousel-controls]');
  const dotsWrap = carousel.querySelector('[data-carousel-dots]');
  const pauseButton = carousel.querySelector('[data-carousel-pause]');
  const status = carousel.querySelector('[data-carousel-status]');
  if (!track || slides.length < 2) return;

  let current = 0;
  let timer = null;
  let userPaused = prefersReducedMotion.matches;
  let hovering = false;
  let focused = false;
  let onScreen = false;

  controls.hidden = false;

  const dots = slides.map((_, index) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel__dot';
    dot.setAttribute('aria-label', `Show testimonial ${index + 1} of ${slides.length}`);
    dot.addEventListener('click', () => goTo(index, true));
    dotsWrap.append(dot);
    return dot;
  });

  function markCurrent(index) {
    current = index;
    dots.forEach((dot, dotIndex) => {
      dot.setAttribute('aria-current', String(dotIndex === index));
    });
  }

  function goTo(index, fromUser = false) {
    const target = (index + slides.length) % slides.length;
    track.scrollTo({
      left: slides[target].offsetLeft,
      behavior: prefersReducedMotion.matches ? 'auto' : 'smooth',
    });
    markCurrent(target);
    if (fromUser) {
      status.textContent = `Testimonial ${target + 1} of ${slides.length}`;
      restartTimer();
    }
  }

  function restartTimer() {
    clearInterval(timer);
    timer = setInterval(() => {
      if (!userPaused && !hovering && !focused && onScreen && !document.hidden) {
        goTo(current + 1);
      }
    }, CAROUSEL_INTERVAL);
  }

  function renderPauseButton() {
    pauseButton.setAttribute('aria-label', userPaused ? 'Resume testimonial rotation' : 'Pause testimonial rotation');
    pauseButton.querySelector('[data-icon-pause]').hidden = userPaused;
    pauseButton.querySelector('[data-icon-play]').hidden = !userPaused;
  }

  carousel.querySelector('[data-carousel-prev]').addEventListener('click', () => goTo(current - 1, true));
  carousel.querySelector('[data-carousel-next]').addEventListener('click', () => goTo(current + 1, true));

  pauseButton.addEventListener('click', () => {
    userPaused = !userPaused;
    renderPauseButton();
  });

  carousel.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(current + (event.key === 'ArrowRight' ? 1 : -1), true);
    }
  });

  // Keeps dots in step with touch swipes; a programmatic scroll lands on the same index
  let scrollFrame = null;
  track.addEventListener('scroll', () => {
    if (scrollFrame) return;
    scrollFrame = requestAnimationFrame(() => {
      scrollFrame = null;
      const position = track.scrollLeft / track.clientWidth;
      const index = Math.round(position);
      if (Math.abs(position - index) < 0.02 && index !== current) markCurrent(index);
    });
  }, { passive: true });

  carousel.addEventListener('mouseenter', () => { hovering = true; });
  carousel.addEventListener('mouseleave', () => { hovering = false; });
  carousel.addEventListener('focusin', () => { focused = true; });
  carousel.addEventListener('focusout', (event) => {
    if (!carousel.contains(event.relatedTarget)) focused = false;
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      onScreen = entries[0].isIntersecting;
    }).observe(carousel);
  } else {
    onScreen = true;
  }

  markCurrent(0);
  renderPauseButton();
  restartTimer();
}

/* ==========================================================================
   Video: the iframe loads only on click; without JS the link opens YouTube
   ========================================================================== */

function initVideo() {
  document.querySelectorAll('[data-video]').forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();

      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube-nocookie.com/embed/${link.dataset.video}?autoplay=1&rel=0`;
      iframe.title = link.dataset.videoTitle;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      // YouTube refuses to play (error 153) when the embed doesn't say which site it is on
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';

      const frame = document.createElement('div');
      frame.className = link.className; // keeps shape modifiers such as video--short
      frame.append(iframe);
      link.replaceWith(frame);
      iframe.focus();
    });
  });
}

/* ==========================================================================
   Filter chips: testimonial wall
   ========================================================================== */

function initFilters() {
  document.querySelectorAll('[data-filters]').forEach((group) => {
    const chips = [...group.querySelectorAll('[data-filter]')];
    const items = document.querySelectorAll(`#${group.dataset.filters} [data-category]`);
    const status = document.querySelector(`[data-filter-status="${group.dataset.filters}"]`);

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        const filter = chip.dataset.filter;
        let shown = 0;

        chips.forEach((other) => other.setAttribute('aria-pressed', String(other === chip)));
        items.forEach((item) => {
          const match = filter === 'all' || item.dataset.category === filter;
          item.hidden = !match;
          if (match) shown += 1;
        });

        status.textContent = `Showing ${shown} ${shown === 1 ? 'story' : 'stories'}: ${chip.textContent.trim()}`;
      });
    });

    // A link such as testimonials.html#general opens with that filter on
    const preset = chips.find((chip) => location.hash === `#${chip.dataset.filter}`);
    if (preset) {
      preset.click();
      group.scrollIntoView();
    }
  });
}

/* ==========================================================================
   Enquiry builder: class type and name become the WhatsApp message
   ========================================================================== */

function initEnquiryBuilder() {
  const builder = document.querySelector('[data-enquiry]');
  if (!builder) return;

  const nameInput = builder.querySelector('[data-enquiry-name]');
  const preview = builder.querySelector('[data-enquiry-preview]');
  const send = builder.querySelector('[data-enquiry-send]');

  const update = () => {
    const checked = builder.querySelector('input[name="class-type"]:checked');
    const classType = checked ? checked.value : CONFIG.defaultClassType;
    const name = nameInput.value.trim();
    const template = name ? CONFIG.namedMessageTemplate : CONFIG.messageTemplate;
    const message = template
      .replace('{classType}', () => classType)
      .replace('{name}', () => name);

    preview.textContent = message;
    send.href = buildWhatsappUrl(message);
  };

  builder.addEventListener('input', update);
  builder.addEventListener('change', update);
  builder.addEventListener('submit', (event) => event.preventDefault());
  update();
}

/* ==========================================================================
   Stage journey: tabs for where a visitor is right now
   ========================================================================== */

function initStages() {
  document.querySelectorAll('[data-stages]').forEach((stages) => {
    const tabs = [...stages.querySelectorAll('[role="tab"]')];
    const panels = stages.querySelectorAll('[role="tabpanel"]');

    const select = (tab, moveFocus = false) => {
      tabs.forEach((other) => {
        const on = other === tab;
        other.setAttribute('aria-selected', String(on));
        other.tabIndex = on ? 0 : -1;
      });
      panels.forEach((panel) => {
        panel.classList.toggle('is-active', panel.id === tab.getAttribute('aria-controls'));
      });
      if (moveFocus) tab.focus();
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(tab));
      tab.addEventListener('keydown', (event) => {
        const moves = {
          ArrowRight: tabs[(index + 1) % tabs.length],
          ArrowDown: tabs[(index + 1) % tabs.length],
          ArrowLeft: tabs[(index - 1 + tabs.length) % tabs.length],
          ArrowUp: tabs[(index - 1 + tabs.length) % tabs.length],
          Home: tabs[0],
          End: tabs[tabs.length - 1],
        };
        if (moves[event.key]) {
          event.preventDefault();
          select(moves[event.key], true);
        }
      });
    });
  });
}

/* ==========================================================================
   Guided breath: the circle is CSS; this keeps the words in time and ends it
   ========================================================================== */

const BREATH_ROUNDS = 3;
const BREATH_PHASE = 4000;

function initMoment() {
  document.querySelectorAll('[data-moment]').forEach((moment) => {
    const word = moment.querySelector('[data-moment-word]');
    const toggle = moment.querySelector('[data-moment-toggle]');
    const restWord = word.textContent;
    let timer = null;

    const reset = (text = restWord, label = 'Begin') => {
      clearTimeout(timer);
      timer = null;
      moment.classList.remove('is-breathing');
      word.textContent = text;
      toggle.textContent = label;
    };

    const run = (phase) => {
      if (phase === BREATH_ROUNDS * 2) {
        reset('That is how every class begins.', 'Breathe again');
        moment.classList.add('is-done');
        return;
      }
      word.textContent = phase % 2 === 0 ? 'Breathe in' : 'Breathe out';
      timer = setTimeout(() => run(phase + 1), BREATH_PHASE);
    };

    toggle.addEventListener('click', () => {
      if (timer) {
        reset();
        return;
      }
      moment.classList.remove('is-done');
      moment.classList.add('is-breathing');
      toggle.textContent = 'Stop';
      run(0);
    });
  });
}

/* ==========================================================================
   Lightbox: <a href="image.webp" data-lightbox> opens the image full size.
   Without JS (or without <dialog>), the link simply opens the image.
   ========================================================================== */

function initLightbox() {
  const links = document.querySelectorAll('[data-lightbox]');
  if (!links.length || typeof HTMLDialogElement !== 'function') return;

  const dialog = document.createElement('dialog');
  dialog.className = 'lightbox';
  dialog.innerHTML = '<button class="lightbox__close" type="button" aria-label="Close">&times;</button><img alt="">';
  document.body.append(dialog);

  const img = dialog.querySelector('img');
  dialog.querySelector('.lightbox__close').addEventListener('click', () => dialog.close());
  // A click on the dark backdrop (outside the image) closes it
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });

  links.forEach((link) => {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      const source = link.closest('.badge-card')?.querySelector('img') || link.querySelector('img');
      img.src = link.href;
      img.alt = source ? source.alt : '';
      dialog.showModal();
    });
  });
}

/* ==========================================================================
   Start
   ========================================================================== */

initConfigLinks();
initHeader();
initMenu();
initBreath();
initHeadings();
initStagger();
initReveal();
document.querySelectorAll('[data-carousel]').forEach(initCarousel);
initVideo();
initFilters();
initEnquiryBuilder();
initStages();
initMoment();
initLightbox();
