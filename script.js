// Footer year
const yearEl = document.getElementById('year');
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

// Theme toggle. A small script in each page's <head> applies the saved theme before first paint.
const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
  const labelToggle = () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    themeToggle.setAttribute('aria-label', `Switch to ${next} mode`);
  };
  labelToggle();
  themeToggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try {
      localStorage.setItem('theme', root.dataset.theme);
    } catch {
      // Storage can be blocked. The theme still changes for this visit.
    }
    labelToggle();
  });
}

// The navigation gets a solid background once the page scrolls, and marks the current section
const navbar = document.getElementById('navbar');
if (navbar) {
  const sectionLinks = [...navbar.querySelectorAll('.nav-links a[href^="#"]')].map((link) => ({
    link,
    section: document.querySelector(link.getAttribute('href')),
  }));

  const updateNav = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);

    const atEnd = window.innerHeight + window.scrollY >= root.scrollHeight - 2;
    const passed = sectionLinks.filter(({ section }) => section.getBoundingClientRect().top <= window.innerHeight * 0.35);
    const current = atEnd ? sectionLinks.at(-1) : passed.at(-1);
    sectionLinks.forEach((item) => {
      if (item === current) {
        item.link.setAttribute('aria-current', 'true');
      } else {
        item.link.removeAttribute('aria-current');
      }
    });
  };
  updateNav();
  window.addEventListener('scroll', updateNav, { passive: true });
  window.addEventListener('resize', updateNav);

  // Menu on phones and tablets
  const menuToggle = document.getElementById('menuToggle');
  const setMenu = (open) => {
    navbar.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.textContent = open ? 'Close' : 'Menu';
  };
  menuToggle.addEventListener('click', () => setMenu(!navbar.classList.contains('menu-open')));
  document.addEventListener('click', (event) => {
    if (!navbar.contains(event.target) || event.target.closest('.nav-links a')) {
      setMenu(false);
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && navbar.classList.contains('menu-open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });
}

// Back to top appears after the first screen
const toTop = document.getElementById('toTop');
if (toTop) {
  const updateToTop = () => toTop.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.8);
  updateToTop();
  window.addEventListener('scroll', updateToTop, { passive: true });
  toTop.addEventListener('click', (event) => {
    event.preventDefault();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });
}

// Long sections fold on small screens and stay open on larger ones
const folds = document.querySelectorAll('.fold');
if (folds.length) {
  const smallScreen = window.matchMedia('(max-width: 900px)');
  const syncFolds = () => {
    folds.forEach((fold) => {
      fold.open = !smallScreen.matches;
      fold.querySelector('summary').tabIndex = smallScreen.matches ? 0 : -1;
    });
  };
  syncFolds();
  smallScreen.addEventListener('change', syncFolds);

  // A link to a folded section opens it
  const openLinkedFold = () => {
    const fold = location.hash && document.getElementById(location.hash.slice(1))?.querySelector(':scope > .wrap > .fold');
    if (fold) {
      fold.open = true;
    }
  };
  openLinkedFold();
  window.addEventListener('hashchange', openLinkedFold);
}

// Contact form
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
  const button = contactForm.querySelector('button[type="submit"]');
  const status = contactForm.querySelector('.form-status');

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    button.disabled = true;
    button.textContent = 'Sending…';
    status.textContent = '';

    try {
      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: new FormData(contactForm),
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        throw new Error(`Form service returned ${response.status}`);
      }
      contactForm.reset();
      status.textContent = 'Message sent. Thank you.';
    } catch {
      status.textContent = 'Your message was not sent. Check your connection and try again, or message me on LinkedIn.';
    } finally {
      button.disabled = false;
      button.textContent = 'Send message';
    }
  });
}
