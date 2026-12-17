/**
 * ============================================================================
 * PORTFOLIO JAVASCRIPT LOGIC
 * Clean, lightweight Vanilla JavaScript for interactive portfolio features
 * ============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbarScroll();
  initTypewriter();
  initMobileNavClose();
  initAboutTabs();
  initSmoothScroll();
  initScrollSpy();
  initContactForm();
  initCvDownload();
  initAiAssistant();
});

/**
 * 1. Navbar Scroll Transition
 * Changes the navbar background from transparent to royal blue when scrolled.
 */
function initNavbarScroll() {
  const navbar = document.querySelector('.custom-navbar');
  if (!navbar) return;

  const handleScroll = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  // Run once on load and attach to scroll event
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });
}

/**
 * 2. Dynamic Typewriter Effect
 * Cycles through titles with human-like typing and deleting animations.
 */
function initTypewriter() {
  const typewriterElement = document.getElementById('typewriter-text');
  if (!typewriterElement) return;

  const phrases = [
    'An AI/ML Engineer.',
    'A Python Developer.',
    'A Software Engineer.',
    'A Deep Learning Enthusiast.'
  ];

  let phraseIndex = 0;
  let characterIndex = 0;
  let isDeleting = false;
  const typingSpeed = 100;    // Milliseconds per character while typing
  const deletingSpeed = 50;   // Milliseconds per character while erasing
  const pauseAfterTyping = 1800; // Pause before erasing
  const pauseBeforeNext = 400;   // Pause before typing next word

  function tick() {
    const currentPhrase = phrases[phraseIndex];

    if (isDeleting) {
      // Erase character
      typewriterElement.textContent = currentPhrase.substring(0, characterIndex - 1);
      characterIndex--;
    } else {
      // Add character
      typewriterElement.textContent = currentPhrase.substring(0, characterIndex + 1);
      characterIndex++;
    }

    let delay = isDeleting ? deletingSpeed : typingSpeed;

    // Word completely typed
    if (!isDeleting && characterIndex === currentPhrase.length) {
      delay = pauseAfterTyping;
      isDeleting = true;
    } else if (isDeleting && characterIndex === 0) {
      // Word completely erased
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = pauseBeforeNext;
    }

    setTimeout(tick, delay);
  }

  // Start the typewriter sequence
  setTimeout(tick, 300);
}

/**
 * 3. Mobile Navigation Auto-Close
 * Automatically collapses the mobile navbar when a user clicks on any nav link.
 */
function initMobileNavClose() {
  const navLinks = document.querySelectorAll('.custom-navbar .nav-link');
  const navbarCollapse = document.querySelector('.navbar-collapse');

  if (!navbarCollapse) return;

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navbarCollapse.classList.contains('show')) {
        // Use Bootstrap's collapse API if available or toggle class
        if (window.bootstrap && window.bootstrap.Collapse) {
          const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse) || new bootstrap.Collapse(navbarCollapse);
          bsCollapse.hide();
        } else {
          navbarCollapse.classList.remove('show');
        }
      }
    });
  });
}

// State tracker to temporarily prevent ScrollSpy from overriding active link during click-triggered smooth scroll
let isClickScrolling = false;
let clickScrollTimer = null;

/**
 * Helper: Updates the active navbar link indicator
 */
function setActiveNavLink(targetHref) {
  if (!targetHref) return;
  const navLinks = document.querySelectorAll('#portfolioNavbar .nav-link');
  navLinks.forEach(link => {
    if (link.getAttribute('href') === targetHref) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    } else {
      link.classList.remove('active');
      link.removeAttribute('aria-current');
    }
  });
}

/**
 * Helper: Activates tab inside About section and syncs content pane
 */
function activateAboutTab(tabButtonSelector) {
  const tabBtn = document.querySelector(tabButtonSelector);
  if (!tabBtn) return;

  if (window.bootstrap && window.bootstrap.Tab) {
    const tabInstance = bootstrap.Tab.getOrCreateInstance(tabBtn);
    tabInstance.show();
  } else {
    tabBtn.click();
  }

  // Fallback explicit activation to ensure active class and aria-selected are set
  const targetId = tabBtn.getAttribute('data-bs-target');
  const allTabs = document.querySelectorAll('#aboutTabs button');
  allTabs.forEach(btn => {
    btn.classList.remove('active');
    btn.setAttribute('aria-selected', 'false');
  });
  tabBtn.classList.add('active');
  tabBtn.setAttribute('aria-selected', 'true');

  const tabPanes = document.querySelectorAll('#aboutTabContent .tab-pane');
  tabPanes.forEach(pane => pane.classList.remove('show', 'active'));
  const targetPane = document.querySelector(targetId);
  if (targetPane) {
    targetPane.classList.add('show', 'active');
  }
}

/**
 * 4. About Section Tabs
 * Ensures robust tab switching between About Me, Skills, and Experience,
 * and synchronizes navbar active indicator when inside About section.
 */
function initAboutTabs() {
  const tabButtons = document.querySelectorAll('#aboutTabs button[data-bs-toggle="tab"]');
  if (!tabButtons.length) return;

  tabButtons.forEach(button => {
    button.addEventListener('click', (e) => {
      const targetId = button.getAttribute('data-bs-target');

      // Update navbar active state if about section is currently in view
      const aboutSection = document.querySelector('#about');
      if (aboutSection) {
        const rect = aboutSection.getBoundingClientRect();
        if (rect.top <= 120 && rect.bottom >= 120) {
          if (targetId === '#skills') {
            setActiveNavLink('#skills');
          } else if (targetId === '#experience') {
            setActiveNavLink('#experience');
          } else {
            setActiveNavLink('#about');
          }
        }
      }

      // Fallback tab activation if Bootstrap Tab JS is unavailable
      if (!window.bootstrap || !window.bootstrap.Tab) {
        e.preventDefault();
        tabButtons.forEach(btn => {
          btn.classList.remove('active');
          btn.setAttribute('aria-selected', 'false');
        });
        button.classList.add('active');
        button.setAttribute('aria-selected', 'true');

        const tabPanes = document.querySelectorAll('#aboutTabContent .tab-pane');
        tabPanes.forEach(pane => pane.classList.remove('show', 'active'));

        const targetPane = document.querySelector(targetId);
        if (targetPane) {
          targetPane.classList.add('show', 'active');
        }
      }
    });
  });
}

/**
 * 5. Smooth Anchor Scrolling & Navbar Click Handling
 * Immediately updates active navbar pill on click, activates corresponding About tabs for Skills/Experience,
 * and scrolls smoothly to target section.
 */
function initSmoothScroll() {
  const allAnchorLinks = document.querySelectorAll('a[href^="#"]');

  allAnchorLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId === '#' || !targetId) return;

      const isNavLink = link.classList.contains('nav-link');

      // 1. Immediately update active class on navbar links
      if (isNavLink) {
        setActiveNavLink(targetId);
      } else {
        const matchingNavLink = document.querySelector(`#portfolioNavbar a[href="${targetId}"]`);
        if (matchingNavLink) {
          setActiveNavLink(targetId);
        }
      }

      // 2. Temporarily lock ScrollSpy during smooth scroll animation
      isClickScrolling = true;
      clearTimeout(clickScrollTimer);
      clickScrollTimer = setTimeout(() => {
        isClickScrolling = false;
      }, 950);

      // 3. Handle direct deep-linking to About section tabs
      if (targetId === '#skills') {
        activateAboutTab('#skills-tab');
      } else if (targetId === '#experience') {
        activateAboutTab('#experience-tab');
      } else if (targetId === '#about') {
        activateAboutTab('#aboutme-tab');
      }

      // 4. Scroll smoothly to target section
      const targetElement = (targetId === '#skills' || targetId === '#experience')
        ? document.querySelector('#about')
        : document.querySelector(targetId);

      if (targetElement) {
        e.preventDefault();
        const navOffset = 70; // Height of the fixed navbar
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - navOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}

/**
 * 6. Dynamic ScrollSpy
 * Automatically updates navbar active pill as user scrolls through sections,
 * with bottom-of-page contact highlighting and tab-awareness for About/Skills/Experience.
 */
function initScrollSpy() {
  const sections = [
    { href: '#home', el: document.querySelector('#home') },
    { href: '#about', el: document.querySelector('#about') },
    { href: '#services', el: document.querySelector('#services') },
    { href: '#portfolio', el: document.querySelector('#portfolio') },
    { href: '#contact', el: document.querySelector('#contact') }
  ];

  function onScroll() {
    if (isClickScrolling) return;

    const scrollPos = window.scrollY || window.pageYOffset;
    const windowHeight = window.innerHeight;
    const documentHeight = document.documentElement.scrollHeight;

    // Check if user is scrolled near bottom of page -> ensure Contact is active
    if (windowHeight + scrollPos >= documentHeight - 60) {
      setActiveNavLink('#contact');
      return;
    }

    // Determine currently visible section (checking bottom-most sections first)
    const navOffset = 110;
    let currentHref = '#home';

    for (let i = sections.length - 1; i >= 0; i--) {
      const section = sections[i];
      if (section.el) {
        const top = section.el.offsetTop - navOffset;
        if (scrollPos >= top) {
          currentHref = section.href;
          break;
        }
      }
    }

    // When inside #about, reflect the currently active tab (About Me, Skills, or Experience)
    if (currentHref === '#about') {
      const activeTab = document.querySelector('#aboutTabs button.active');
      if (activeTab) {
        const tabTarget = activeTab.getAttribute('data-bs-target');
        if (tabTarget === '#skills') {
          currentHref = '#skills';
        } else if (tabTarget === '#experience') {
          currentHref = '#experience';
        } else {
          currentHref = '#about';
        }
      }
    }

    setActiveNavLink(currentHref);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  // Run once initially on load
  onScroll();
}

/**
 * 7. Contact Form Validation & Confirmation
 * Handles client-side validation, asynchronous Web3Forms submission,
 * loading state indicators, and confirmation feedback.
 */
function initContactForm() {
  const contactForm = document.getElementById('contactForm');
  if (!contactForm) return;

  const alertContainer = document.getElementById('contactFormAlert');
  const submitBtn = document.getElementById('contactSubmitBtn');

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('contactName');
    const emailInput = document.getElementById('contactEmail');
    const subjectInput = document.getElementById('contactSubject');
    const messageInput = document.getElementById('contactMessage');

    const name = nameInput ? nameInput.value.trim() : '';
    const email = emailInput ? emailInput.value.trim() : '';
    const subject = subjectInput ? subjectInput.value.trim() : '';
    const message = messageInput ? messageInput.value.trim() : '';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let isValid = true;
    let errorMessage = '';

    // Field-level validation
    if (!name) {
      isValid = false;
      errorMessage = 'Please provide your full name.';
      nameInput.classList.add('is-invalid');
    } else {
      nameInput.classList.remove('is-invalid');
    }

    if (!email || !emailRegex.test(email)) {
      isValid = false;
      if (!errorMessage) errorMessage = 'Please provide a valid email address.';
      emailInput.classList.add('is-invalid');
    } else {
      emailInput.classList.remove('is-invalid');
    }

    if (!subject) {
      isValid = false;
      if (!errorMessage) errorMessage = 'Please enter a message subject.';
      subjectInput.classList.add('is-invalid');
    } else {
      subjectInput.classList.remove('is-invalid');
    }

    if (!message || message.length < 5) {
      isValid = false;
      if (!errorMessage) errorMessage = 'Please enter a message with at least 5 characters.';
      messageInput.classList.add('is-invalid');
    } else {
      messageInput.classList.remove('is-invalid');
    }

    if (!alertContainer) return;

    if (!isValid) {
      alertContainer.className = 'alert alert-danger d-flex align-items-center gap-2 mb-4';
      alertContainer.innerHTML = `<i class="bi bi-exclamation-triangle-fill fs-5"></i><div>${errorMessage}</div>`;
      alertContainer.classList.remove('d-none');
      return;
    }

    // Success: Clear validation errors
    [nameInput, emailInput, subjectInput, messageInput].forEach(input => {
      if (input) input.classList.remove('is-invalid');
    });

    const safeName = name.replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
    }[m]));

    // Button loading state
    const originalBtnContent = submitBtn ? submitBtn.innerHTML : 'SEND MESSAGE <i class="bi bi-arrow-right"></i>';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>SENDING...';
    }

    // Prepare FormData for Web3Forms API
    const formData = new FormData(contactForm);

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData
      });

      const result = await response.json();

      if (result.success) {
        alertContainer.className = 'alert alert-success d-flex align-items-center gap-2 mb-4';
        alertContainer.innerHTML = `<i class="bi bi-check-circle-fill fs-5"></i><div><strong>Thank you, ${safeName}!</strong> Your message has been sent successfully. Saqlain will get back to you shortly.</div>`;
        alertContainer.classList.remove('d-none');
        contactForm.reset();
      } else {
        alertContainer.className = 'alert alert-danger d-flex align-items-center gap-2 mb-4';
        alertContainer.innerHTML = `<i class="bi bi-exclamation-triangle-fill fs-5"></i><div>${result.message || 'Something went wrong while sending your message. Please try again or email directly.'}</div>`;
        alertContainer.classList.remove('d-none');
      }
    } catch (error) {
      alertContainer.className = 'alert alert-danger d-flex align-items-center gap-2 mb-4';
      alertContainer.innerHTML = `<i class="bi bi-exclamation-triangle-fill fs-5"></i><div>Network error encountered. Please check your connection or email directly at <a href="mailto:saqlain.mushtaqbalti@gmail.com" class="text-danger fw-bold">saqlain.mushtaqbalti@gmail.com</a>.</div>`;
      alertContainer.classList.remove('d-none');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnContent;
      }
    }
  });

  // Clear invalid styling on input typing
  ['contactName', 'contactEmail', 'contactSubject', 'contactMessage'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => {
        el.classList.remove('is-invalid');
        if (alertContainer && alertContainer.classList.contains('alert-danger')) {
          alertContainer.classList.add('d-none');
        }
      });
    }
  });
}

/**
 * 8. Reliable PDF CV Download Handler
 * Forces programmatic blob download over HTTP/HTTPS with clean fallback for file:// protocol.
 */
function initCvDownload() {
  const cvButtons = document.querySelectorAll('.cv-download-btn');
  if (!cvButtons.length) return;

  cvButtons.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const pdfUrl = btn.getAttribute('href') || 'assets/Saqlain_Mushtaq_CV.pdf';
      const fileName = btn.getAttribute('download') || 'Saqlain_Mushtaq_CV.pdf';

      // Fallback for local file:// protocol testing
      if (window.location.protocol === 'file:') {
        e.preventDefault();
        window.open(pdfUrl, '_blank', 'noopener,noreferrer');
        return;
      }

      e.preventDefault();

      try {
        const response = await fetch(pdfUrl);
        if (!response.ok) throw new Error('Network response was not ok');
        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);

        const tempLink = document.createElement('a');
        tempLink.style.display = 'none';
        tempLink.href = blobUrl;
        tempLink.download = fileName;
        document.body.appendChild(tempLink);
        tempLink.click();

        setTimeout(() => {
          if (tempLink.parentNode) {
            document.body.removeChild(tempLink);
          }
          window.URL.revokeObjectURL(blobUrl);
        }, 200);
      } catch (err) {
        // Fallback: open in a new tab without navigating away from the current page
        window.open(pdfUrl, '_blank', 'noopener,noreferrer');
      }
    });
  });
}

/**
 * 9. n8n Personal AI Assistant (Floating Chat Widget)
 * Handles localStorage webhook/sessionId persistence, session message cache,
 * Markdown/bullet-point rendering, typing indicator, and resilient error handling.
 */
function initAiAssistant() {
  const DEFAULT_WEBHOOK_URL = 'https://saqoo.app.n8n.cloud/webhook/saqlain-assistant';
  const STORAGE_KEY_WEBHOOK = 'saqlain_ai_webhook_url';
  const STORAGE_KEY_SESSION = 'saqlain_ai_session_id';
  const STORAGE_KEY_MESSAGES = 'saqlain_ai_chat_messages_v2';
  const REQUEST_TIMEOUT_MS = 45000;

  const chatContainers = Array.from(document.querySelectorAll('[data-ai-chat]'));
  if (!chatContainers.length) return;

  // Safe Storage Helpers
  function safeStorageGet(storage, key) {
    try {
      return storage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeStorageSet(storage, key, value) {
    try {
      storage.setItem(key, value);
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  function generateSessionId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return 'saqlain-' + window.crypto.randomUUID();
    }
    return 'saqlain-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  }

  function getOrCreateSessionId() {
    let id = safeStorageGet(window.localStorage, STORAGE_KEY_SESSION);
    if (!id || !id.trim()) {
      id = generateSessionId();
      safeStorageSet(window.localStorage, STORAGE_KEY_SESSION, id);
    }
    return id;
  }

  function loadWebhookUrl() {
    const saved = safeStorageGet(window.localStorage, STORAGE_KEY_WEBHOOK);
    return (saved && /^https?:\/\//i.test(saved.trim())) ? saved.trim() : DEFAULT_WEBHOOK_URL;
  }

  function formatTimestamp(dateObj) {
    const d = dateObj instanceof Date ? dateObj : new Date();
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function createWelcomeMessage() {
    return {
      role: 'assistant',
      content: "Hi! I'm Saqlain's AI Assistant. Ask me anything about his education, skills, projects, or experience—or pick a quick prompt below.",
      time: formatTimestamp(new Date()),
      isError: false
    };
  }

  function loadInitialMessages() {
    const raw = safeStorageGet(window.sessionStorage, STORAGE_KEY_MESSAGES);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      } catch {
        // Ignore corrupted cache
      }
    }
    return [createWelcomeMessage()];
  }

  // Shared Application State
  const state = {
    sessionId: getOrCreateSessionId(),
    webhookUrl: loadWebhookUrl(),
    messages: loadInitialMessages(),
    isLoading: false
  };

  function persistMessages() {
    safeStorageSet(window.sessionStorage, STORAGE_KEY_MESSAGES, JSON.stringify(state.messages.slice(-50)));
  }

  // HTML Escape & Safe Markdown Renderer
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatInlineMarkdown(escapedLine) {
    // Preserve inline code spans and rendered links as opaque tokens so
    // later regex passes (URL/email/italic/bold) never double-link or mangle URLs.
    const tokens = [];
    function stash(html) {
      const idx = tokens.length;
      tokens.push(html);
      return `\u0000TOK${idx}\u0000`;
    }

    let text = escapedLine.replace(/`([^`]+)`/g, (_, code) => stash(`<code>${code}</code>`));

    // Markdown links: [label](https://... or mailto:...)
    text = text.replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)/gi, (_, label, url) => {
      const targetAttr = /^https?:\/\//i.test(url) ? ' target="_blank" rel="noopener noreferrer"' : '';
      return stash(`<a href="${url}"${targetAttr}>${label}</a>`);
    });

    // Auto-link bare URLs
    text = text.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/gi, (_, prefix, url) => {
      let cleanUrl = url;
      let trailing = '';
      const punctMatch = cleanUrl.match(/[.,!?;:]+$/);
      if (punctMatch) {
        trailing = punctMatch[0];
        cleanUrl = cleanUrl.slice(0, -trailing.length);
      }
      return `${prefix}${stash(`<a href="${cleanUrl}" target="_blank" rel="noopener noreferrer">${cleanUrl}</a>`)}${trailing}`;
    });

    // Auto-link bare emails
    text = text.replace(/(^|[\s(])([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, (_, prefix, email) => {
      return `${prefix}${stash(`<a href="mailto:${email}">${email}</a>`)}`;
    });

    // Bold (**text** or __text__)
    text = text.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    text = text.replace(/__([^_]+)__/g, '<strong>$1</strong>');

    // Italic (*text*)
    text = text.replace(/(^|[^\w*])\*([^*\n]+)\*(?=[^\w*]|$)/g, '$1<em>$2</em>');

    // Restore tokens
    text = text.replace(/\u0000TOK(\d+)\u0000/g, (_, idx) => tokens[Number(idx)] || '');

    return text;
  }

  function renderAiMarkdown(rawText) {
    const normalized = String(rawText || '').replace(/\r\n/g, '\n').trim();
    if (!normalized) return '';

    // Extract fenced code blocks first
    const codeBlocks = [];
    const withPlaceholders = normalized.replace(/```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g, (_, _lang, code) => {
      const idx = codeBlocks.length;
      codeBlocks.push(`<pre><code>${escapeHtml(code.replace(/\n$/, ''))}</code></pre>`);
      return `\n\u0000BLOCK${idx}\u0000\n`;
    });

    const lines = withPlaceholders.split('\n');
    const htmlParts = [];
    let listType = null; // 'ul' | 'ol' | null
    let paragraphLines = [];

    function flushParagraph() {
      if (!paragraphLines.length) return;
      htmlParts.push(`<p>${paragraphLines.map(l => formatInlineMarkdown(escapeHtml(l))).join('<br>')}</p>`);
      paragraphLines = [];
    }

    function closeList() {
      if (listType) {
        htmlParts.push(`</${listType}>`);
        listType = null;
      }
    }

    lines.forEach(line => {
      const trimmed = line.trim();

      // Code block placeholder
      const blockMatch = trimmed.match(/^\u0000BLOCK(\d+)\u0000$/);
      if (blockMatch) {
        flushParagraph();
        closeList();
        htmlParts.push(codeBlocks[Number(blockMatch[1])] || '');
        return;
      }

      // Blank line
      if (!trimmed) {
        flushParagraph();
        closeList();
        return;
      }

      // Headings (# to ####)
      const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
      if (headingMatch) {
        flushParagraph();
        closeList();
        const level = Math.min(headingMatch[1].length + 1, 4);
        htmlParts.push(`<h${level}>${formatInlineMarkdown(escapeHtml(headingMatch[2]))}</h${level}>`);
        return;
      }

      // Unordered bullet list (- , * , • )
      const ulMatch = trimmed.match(/^(?:[-*•])\s+(.+)$/);
      if (ulMatch) {
        flushParagraph();
        if (listType !== 'ul') {
          closeList();
          htmlParts.push('<ul>');
          listType = 'ul';
        }
        htmlParts.push(`<li>${formatInlineMarkdown(escapeHtml(ulMatch[1]))}</li>`);
        return;
      }

      // Ordered list (1. , 2. )
      const olMatch = trimmed.match(/^\d+[.)]\s+(.+)$/);
      if (olMatch) {
        flushParagraph();
        if (listType !== 'ol') {
          closeList();
          htmlParts.push('<ol>');
          listType = 'ol';
        }
        htmlParts.push(`<li>${formatInlineMarkdown(escapeHtml(olMatch[1]))}</li>`);
        return;
      }

      // Regular text line
      closeList();
      paragraphLines.push(trimmed);
    });

    flushParagraph();
    closeList();

    return htmlParts.join('');
  }

  // Render Messages & Typing Indicator across all synchronized containers
  function renderAllChats() {
    chatContainers.forEach(container => {
      const viewport = container.querySelector('[data-ai-messages]');
      if (!viewport) return;

      const fragment = document.createDocumentFragment();

      state.messages.forEach(msg => {
        const row = document.createElement('div');
        row.className = `ai-msg ai-msg--${msg.role}${msg.isError ? ' ai-msg--error' : ''}`;

        const avatar = document.createElement('div');
        avatar.className = 'ai-msg-avatar';
        avatar.setAttribute('aria-hidden', 'true');
        avatar.innerHTML = msg.role === 'user'
          ? '<i class="bi bi-person-fill"></i>'
          : (msg.isError ? '<i class="bi bi-exclamation-triangle-fill"></i>' : '<i class="bi bi-robot"></i>');

        const body = document.createElement('div');
        body.className = 'ai-msg-body';

        const bubble = document.createElement('div');
        bubble.className = 'ai-msg-bubble';
        if (msg.role === 'user') {
          bubble.textContent = msg.content;
        } else {
          bubble.innerHTML = renderAiMarkdown(msg.content);
        }

        const time = document.createElement('span');
        time.className = 'ai-msg-time';
        time.textContent = msg.time || '';

        body.appendChild(bubble);
        body.appendChild(time);
        row.appendChild(avatar);
        row.appendChild(body);
        fragment.appendChild(row);
      });

      if (state.isLoading) {
        const typingRow = document.createElement('div');
        typingRow.className = 'ai-msg ai-msg--assistant ai-msg--typing';
        typingRow.setAttribute('aria-label', 'AI Assistant is typing');
        typingRow.innerHTML = `
          <div class="ai-msg-avatar" aria-hidden="true"><i class="bi bi-robot"></i></div>
          <div class="ai-msg-body">
            <div class="ai-msg-bubble ai-typing-bubble">
              <span class="ai-typing-dots" aria-hidden="true"><span></span><span></span><span></span></span>
              <span class="ai-typing-label">Thinking...</span>
            </div>
          </div>
        `;
        fragment.appendChild(typingRow);
      }

      viewport.innerHTML = '';
      viewport.appendChild(fragment);
      viewport.scrollTop = viewport.scrollHeight;

      // Sync disabled states on inputs, buttons, and chips
      const sendBtn = container.querySelector('[data-ai-send-btn]');
      const chips = container.querySelectorAll('[data-ai-prompt]');
      if (sendBtn) sendBtn.disabled = state.isLoading;
      chips.forEach(chip => {
        chip.disabled = state.isLoading;
      });
    });
  }

  function syncSettingsUI(feedbackText, isError) {
    chatContainers.forEach(container => {
      const input = container.querySelector('[data-ai-webhook-input]');
      const sessionDisplay = container.querySelector('[data-ai-session-display]');
      const feedbackEl = container.querySelector('[data-ai-settings-feedback]');

      if (input) input.value = state.webhookUrl;
      if (sessionDisplay) sessionDisplay.textContent = state.sessionId;
      if (feedbackEl && typeof feedbackText === 'string') {
        feedbackEl.textContent = feedbackText;
        feedbackEl.classList.toggle('is-error', Boolean(isError));
      }
    });
  }

  // Extract reply string from n8n JSON (object or array) or plain text fallback
  function extractReplyText(rawText) {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) return '';

    try {
      const parsed = JSON.parse(trimmed);
      const item = Array.isArray(parsed) ? parsed[0] : parsed;

      if (typeof item === 'string') {
        return item.trim();
      }

      if (item && typeof item === 'object') {
        const direct = item.reply || item.output || item.response || item.text || item.message;
        if (typeof direct === 'string' && direct.trim()) {
          return direct.trim();
        }
        if (item.data && typeof item.data === 'object') {
          const nested = item.data.reply || item.data.output || item.data.response || item.data.text;
          if (typeof nested === 'string' && nested.trim()) {
            return nested.trim();
          }
        }
      }
    } catch {
      // Plain text fallback
      return trimmed;
    }

    return trimmed;
  }

  // Send Message to n8n Webhook
  async function sendMessage(rawInput) {
    const message = String(rawInput || '').trim();
    if (!message || state.isLoading) return;

    state.messages.push({
      role: 'user',
      content: message,
      time: formatTimestamp(new Date()),
      isError: false
    });
    state.isLoading = true;
    persistMessages();
    renderAllChats();

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(state.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: message,
          sessionId: state.sessionId
        }),
        signal: controller.signal
      });

      const rawText = await response.text();

      if (!response.ok) {
        let friendlyError = `The AI Assistant returned an unexpected error (HTTP ${response.status}). Please try again shortly.`;
        if (response.status === 404) {
          friendlyError = 'The n8n AI Assistant webhook is currently inactive or unavailable (HTTP 404). Please ensure the workflow is active, verify the Webhook URL via the **Settings (gear)** icon above, or reach Saqlain directly at saqlain.mushtaqbalti@gmail.com.';
        } else if (response.status >= 500) {
          friendlyError = `The AI Assistant encountered a temporary server error (HTTP ${response.status}). Please try again in a moment, or email saqlain.mushtaqbalti@gmail.com.`;
        }
        state.messages.push({
          role: 'assistant',
          content: friendlyError,
          time: formatTimestamp(new Date()),
          isError: true
        });
      } else {
        const reply = extractReplyText(rawText) || 'I received an empty response from the assistant. Please try rephrasing your question.';
        state.messages.push({
          role: 'assistant',
          content: reply,
          time: formatTimestamp(new Date()),
          isError: false
        });
      }
    } catch (error) {
      let friendlyError = 'Unable to connect to the AI Assistant right now. This may be due to a network issue, CORS configuration, or an inactive n8n webhook. You can check or update the Webhook URL using the **Settings (gear)** icon, or contact Saqlain at saqlain.mushtaqbalti@gmail.com.';
      if (error && error.name === 'AbortError') {
        friendlyError = 'The AI Assistant took too long to respond and the request timed out. Please try again in a moment.';
      }
      state.messages.push({
        role: 'assistant',
        content: friendlyError,
        time: formatTimestamp(new Date()),
        isError: true
      });
    } finally {
      clearTimeout(timeoutId);
      state.isLoading = false;
      persistMessages();
      renderAllChats();
    }
  }

  function clearConversation() {
    if (state.isLoading) return;
    state.sessionId = generateSessionId();
    safeStorageSet(window.localStorage, STORAGE_KEY_SESSION, state.sessionId);
    state.messages = [createWelcomeMessage()];
    persistMessages();
    syncSettingsUI('Chat cleared & new session started.', false);
    renderAllChats();
  }

  // Bind Events on Floating Chat Widget
  chatContainers.forEach(container => {
    const form = container.querySelector('[data-ai-form]');
    const input = container.querySelector('[data-ai-input]');
    const clearBtn = container.querySelector('[data-ai-action="clear"]');
    const settingsToggleBtn = container.querySelector('[data-ai-action="toggle-settings"]');
    const settingsPanel = container.querySelector('[data-ai-settings-panel]');
    const webhookInput = container.querySelector('[data-ai-webhook-input]');
    const saveWebhookBtn = container.querySelector('[data-ai-action="save-webhook"]');
    const resetWebhookBtn = container.querySelector('[data-ai-action="reset-webhook"]');
    const promptChips = container.querySelectorAll('[data-ai-prompt]');

    if (form && input) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text || state.isLoading) return;
        input.value = '';
        sendMessage(text);
      });
    }

    promptChips.forEach(chip => {
      chip.addEventListener('click', () => {
        const promptText = chip.getAttribute('data-ai-prompt') || chip.textContent;
        sendMessage(promptText);
      });
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', clearConversation);
    }

    if (settingsToggleBtn && settingsPanel) {
      settingsToggleBtn.addEventListener('click', () => {
        const isHidden = settingsPanel.hasAttribute('hidden');
        if (isHidden) {
          settingsPanel.removeAttribute('hidden');
          settingsToggleBtn.setAttribute('aria-expanded', 'true');
          syncSettingsUI('', false);
          if (webhookInput) webhookInput.focus();
        } else {
          settingsPanel.setAttribute('hidden', '');
          settingsToggleBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    if (saveWebhookBtn && webhookInput) {
      const saveHandler = () => {
        const candidate = webhookInput.value.trim();
        try {
          const parsed = new URL(candidate);
          if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
            throw new Error('Invalid protocol');
          }
          state.webhookUrl = parsed.toString();
          safeStorageSet(window.localStorage, STORAGE_KEY_WEBHOOK, state.webhookUrl);
          syncSettingsUI('Webhook URL saved to browser storage.', false);
        } catch {
          syncSettingsUI('Please enter a valid http:// or https:// webhook URL.', true);
        }
      };

      saveWebhookBtn.addEventListener('click', saveHandler);
      webhookInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          saveHandler();
        }
      });
    }

    if (resetWebhookBtn) {
      resetWebhookBtn.addEventListener('click', () => {
        state.webhookUrl = DEFAULT_WEBHOOK_URL;
        safeStorageSet(window.localStorage, STORAGE_KEY_WEBHOOK, state.webhookUrl);
        syncSettingsUI('Reset to default Production Webhook URL.', false);
      });
    }
  });

  // Floating Chat Widget Open / Close Behavior
  const widgetRoot = document.getElementById('aiWidgetRoot');
  const widgetPanel = document.getElementById('aiWidgetPanel');
  const widgetLauncher = document.getElementById('aiWidgetLauncher');
  const widgetCloseBtn = document.getElementById('aiWidgetCloseBtn');

  function setWidgetOpen(open) {
    if (!widgetRoot || !widgetPanel || !widgetLauncher) return;
    widgetRoot.classList.toggle('is-open', open);
    widgetLauncher.setAttribute('aria-expanded', String(open));
    widgetLauncher.setAttribute('aria-label', open ? "Close Saqlain's AI Assistant chat" : "Open Saqlain's AI Assistant chat");
    widgetPanel.setAttribute('aria-hidden', String(!open));

    if (open) {
      const widgetMessages = widgetPanel.querySelector('[data-ai-messages]');
      if (widgetMessages) {
        widgetMessages.scrollTop = widgetMessages.scrollHeight;
      }
      const widgetInput = widgetPanel.querySelector('[data-ai-input]');
      if (widgetInput) {
        setTimeout(() => widgetInput.focus(), 180);
      }
    }
  }

  if (widgetLauncher) {
    widgetLauncher.addEventListener('click', () => {
      const isOpen = widgetRoot && widgetRoot.classList.contains('is-open');
      setWidgetOpen(!isOpen);
    });
  }

  if (widgetCloseBtn) {
    widgetCloseBtn.addEventListener('click', () => setWidgetOpen(false));
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && widgetRoot && widgetRoot.classList.contains('is-open')) {
      setWidgetOpen(false);
    }
  });

  // Initial Render
  syncSettingsUI('', false);
  renderAllChats();
}
