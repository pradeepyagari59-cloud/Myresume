(function () {
  'use strict';

  const html = document.documentElement;
  const header = document.querySelector('.site-header');
  const progressBar = document.querySelector('.scroll-progress');
  const themeToggle = document.getElementById('themeToggle');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('main > section'));
  const bioCard = document.getElementById('bioCard');
  const copyEmailBtn = document.getElementById('copyEmailBtn');
  const toast = document.getElementById('toast');

  // Theme Toggle
  function getPreferredTheme() {
    try {
      const saved = localStorage.getItem('theme');
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (e) {}
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function applyTheme(theme) {
    html.setAttribute('data-theme', theme);
    if (themeToggle) {
      const next = theme === 'dark' ? 'light' : 'dark';
      themeToggle.setAttribute('aria-label', `Switch to ${next} theme`);
      themeToggle.setAttribute('title', `Switch to ${next} theme`);
    }
    try {
      localStorage.setItem('theme', theme);
    } catch (e) {}
  }

  applyTheme(html.getAttribute('data-theme') || getPreferredTheme());

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = html.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  // Scroll UI: header state + top progress hairline + active nav link
  let ticking = false;

  function updateScrollUI() {
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress})`;
    }

    if (header) {
      header.classList.toggle('scrolled', scrollY > 18);
    }

    let currentId = sections[0] ? sections[0].id : 'hero';
    const marker = scrollY + window.innerHeight * 0.35;
    for (const section of sections) {
      if (marker >= section.offsetTop) {
        currentId = section.id;
      }
    }

    for (const link of navLinks) {
      link.classList.toggle('active', link.dataset.section === currentId);
    }

    ticking = false;
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollUI);
        ticking = true;
      }
    },
    { passive: true }
  );

  updateScrollUI();

  // Scroll reveal animations
  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16, rootMargin: '0px 0px -40px 0px' }
    );

    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Subtle spotlight hover effect on Bio Data card
  if (bioCard && window.matchMedia('(pointer: fine)').matches) {
    bioCard.addEventListener('pointermove', (event) => {
      const rect = bioCard.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      bioCard.style.setProperty('--spot-x', `${x}px`);
      bioCard.style.setProperty('--spot-y', `${y}px`);
    });
  }

  // Copy email helper with toast feedback
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove('show');
    }, 2000);
  }

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const value = copyEmailBtn.dataset.copy;
      if (!value) return;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(value);
        } else {
          const temp = document.createElement('textarea');
          temp.value = value;
          temp.setAttribute('readonly', '');
          temp.style.position = 'fixed';
          temp.style.opacity = '0';
          document.body.appendChild(temp);
          temp.select();
          document.execCommand('copy');
          document.body.removeChild(temp);
        }

        copyEmailBtn.classList.add('copied');
        showToast('Email copied');
        window.setTimeout(() => copyEmailBtn.classList.remove('copied'), 1800);
      } catch (e) {
        showToast('Could not copy email');
      }
    });
  }
})();
