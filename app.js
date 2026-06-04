/**
 * app.js – MoodBrew Café Core Application Logic
 * ===============================================
 * Contains:
 *  - AI Coffee Engine (rule-based, OpenAI-ready)
 *  - Toast notification system
 *  - Utility helpers
 *  - Dashboard chat controller
 *  - Mood history controller
 */

// ══════════════════════════════════════════════════
// 1. AI COFFEE ENGINE
//    Rule-based now. Replace getCoffeeFromAI() with
//    an OpenAI call when ready — same return shape.
// ══════════════════════════════════════════════════

/**
 * Complete coffee knowledge base.
 * Each entry has: name, emoji, description, tags, moods[], keywords[]
 */
const COFFEE_MENU = [
  {
    name: 'Espresso',
    emoji: '☕',
    description: 'A bold, concentrated shot of pure coffee energy. When life squeezes you hard, this double shot reminds you that pressure creates diamonds — and great espresso.',
    tags: ['Bold', 'Intense', 'Quick', 'Classic'],
    moods: ['stressed', 'anxious', 'overwhelmed', 'pressure'],
    keywords: ['stress', 'stressed', 'overwhelm', 'anxious', 'busy', 'tension', 'work', 'deadline', 'pressure', 'rush', 'hurry']
  },
  {
    name: 'Cold Brew',
    emoji: '🧊',
    description: 'Smooth, slow-steeped perfection served over ice. Brewed for 12+ hours — just like how rest and patience restore your energy. Cool, calm, caffeinated.',
    tags: ['Smooth', 'Refreshing', 'Strong', 'Slow-Steeped'],
    moods: ['tired', 'exhausted', 'sleepy', 'drained'],
    keywords: ['tired', 'exhausted', 'sleepy', 'fatigue', 'drained', 'energy', 'wake up', 'sleep', 'sluggish', 'no energy', 'worn out', 'tired af']
  },
  {
    name: 'Caramel Latte',
    emoji: '🍮',
    description: 'Warm espresso swirled with velvety steamed milk and ribbons of golden caramel. A cup that celebrates life\'s sweet moments with every sip.',
    tags: ['Sweet', 'Warm', 'Celebratory', 'Joyful'],
    moods: ['happy', 'joyful', 'excited', 'celebratory'],
    keywords: ['happy', 'joy', 'excited', 'great', 'amazing', 'wonderful', 'fantastic', 'awesome', 'good', 'celebrate', 'win', 'love', 'cheerful', 'elated', 'ecstatic', 'pumped']
  },
  {
    name: 'Cappuccino',
    emoji: '🫧',
    description: 'The gentle comfort of equal parts espresso, steamed milk, and microfoam — like a warm hug in a cup. It won\'t fix everything, but it makes today softer.',
    tags: ['Comforting', 'Balanced', 'Warm', 'Gentle'],
    moods: ['sad', 'melancholy', 'down', 'blue', 'lonely'],
    keywords: ['sad', 'sadness', 'down', 'depressed', 'lonely', 'blue', 'unhappy', 'upset', 'cry', 'miss', 'heartbreak', 'grief', 'loss', 'gloomy', 'melancholy', 'empty']
  },
  {
    name: 'Mocha',
    emoji: '🍫',
    description: 'Rich espresso, silky steamed milk, and the deep embrace of dark chocolate — the language of romance in liquid form. Share it, or keep it all to yourself.',
    tags: ['Rich', 'Romantic', 'Indulgent', 'Chocolate'],
    moods: ['romantic', 'love', 'affectionate', 'passionate'],
    keywords: ['romantic', 'romance', 'love', 'date', 'crush', 'relationship', 'affection', 'passionate', 'warm feelings', 'soft', 'intimate', 'heart', 'sweet', 'tender', 'dreamy']
  },
  {
    name: 'Flat White',
    emoji: '🤍',
    description: 'Precise, focused, and efficient — a double ristretto with micro-textured milk. No frills, just results. Perfect for when your mind is sharp and you have work to do.',
    tags: ['Focused', 'Clean', 'Productive', 'Sharp'],
    moods: ['focused', 'productive', 'motivated', 'determined'],
    keywords: ['focus', 'focused', 'productive', 'motivated', 'work', 'study', 'grind', 'concentrate', 'determine', 'goal', 'achieve', 'hustle', 'ambitious', 'driven']
  },
  {
    name: 'Iced Matcha Latte',
    emoji: '🍵',
    description: 'Ceremonial-grade matcha whisked to a vibrant green, flowing over oat milk and ice. For the soul that seeks balance, clarity, and a mindful moment in a chaotic world.',
    tags: ['Calm', 'Mindful', 'Balanced', 'Zen'],
    moods: ['calm', 'peaceful', 'mindful', 'balanced'],
    keywords: ['calm', 'peaceful', 'relaxed', 'mindful', 'zen', 'balanced', 'serene', 'meditate', 'chill', 'tranquil', 'quiet', 'still', 'breathe', 'gentle', 'soft']
  },
  {
    name: 'Macchiato',
    emoji: '🎨',
    description: 'A "marked" espresso — bold at heart, with just a touch of milk. For those who color outside the lines and bring something entirely their own to the world.',
    tags: ['Creative', 'Bold', 'Artistic', 'Unique'],
    moods: ['creative', 'artistic', 'inspired', 'imaginative'],
    keywords: ['creative', 'create', 'inspire', 'art', 'design', 'write', 'imagine', 'brainstorm', 'idea', 'vision', 'craft', 'build', 'invent', 'curious', 'explore']
  },
  {
    name: 'Americano',
    emoji: '🌊',
    description: 'Espresso diluted with hot water — simple, honest, enduring. Sometimes the best answer to life\'s complexity is the clearest, most straightforward path forward.',
    tags: ['Simple', 'Clean', 'Honest', 'Grounding'],
    moods: ['confused', 'lost', 'uncertain', 'overwhelmed'],
    keywords: ['confused', 'lost', 'uncertain', 'unsure', 'anxious', 'overwhelmed', 'clarity', 'direction', 'grounded', 'stuck', 'overthink', 'complicated', 'clear']
  },
  {
    name: 'Irish Coffee',
    emoji: '🫖',
    description: 'The legendary blend of hot coffee, Irish whiskey, and a cloud of whipped cream. For when the evening deserves to be celebrated — or at least survived with grace.',
    tags: ['Celebratory', 'Warm', 'Spirited', 'Evening'],
    moods: ['social', 'celebratory', 'festive', 'evening'],
    keywords: ['party', 'social', 'friends', 'celebrate', 'evening', 'night', 'fun', 'laugh', 'enjoy', 'gather', 'festive', 'holiday', 'special', 'occasion', 'cheer']
  }
];

/**
 * Default / fallback coffee (when no mood match)
 */
const DEFAULT_COFFEE = {
  name: 'Barista\'s Choice',
  emoji: '✨',
  description: 'When the mood is undefined, the barista chooses. This mystery blend is crafted from intuition, seasonal ingredients, and a touch of café magic. Trust the process.',
  tags: ['Mystery', 'Curated', 'Special', 'Unique']
};

/**
 * Analyze mood text and return a coffee recommendation.
 *
 * FUTURE OpenAI upgrade: Replace this function's body with:
 * ```
 * const response = await fetch('https://api.openai.com/v1/chat/completions', {
 *   method: 'POST',
 *   headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
 *   body: JSON.stringify({
 *     model: 'gpt-4',
 *     messages: [
 *       { role: 'system', content: BARISTA_SYSTEM_PROMPT },
 *       { role: 'user', content: moodText }
 *     ]
 *   })
 * });
 * const data = await response.json();
 * // Parse the JSON in data.choices[0].message.content
 * ```
 *
 * @param {string} moodText - Raw user input
 * @returns {Object} { coffee, confidence, baristaTake }
 */
function analyzeMood(moodText) {
  const text = moodText.toLowerCase().trim();
  const words = text.split(/\s+/);

  let bestMatch = null;
  let bestScore = 0;

  for (const coffee of COFFEE_MENU) {
    let score = 0;

    // Exact mood match (high weight)
    for (const mood of coffee.moods) {
      if (text.includes(mood)) score += 10;
    }

    // Keyword match
    for (const kw of coffee.keywords) {
      if (text.includes(kw)) score += 5;
      // Partial word match
      for (const word of words) {
        if (kw.startsWith(word) && word.length > 3) score += 2;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestMatch = coffee;
    }
  }

  const coffee     = bestScore > 0 ? bestMatch : DEFAULT_COFFEE;
  const confidence = bestScore > 8 ? 'High' : bestScore > 4 ? 'Medium' : 'Intuitive';

  return { coffee, confidence, score: bestScore };
}

/**
 * Generate the barista's full text response.
 * @param {string} moodText
 * @param {Object} coffee
 * @param {string} userName
 * @returns {string} Markdown-ish barista message
 */
function generateBaristaResponse(moodText, coffee, userName = 'Friend') {
  const firstName = userName.split(' ')[0];

  const intros = [
    `I hear you, ${firstName}. `,
    `Ah, ${firstName} — `,
    `Reading between the lines, ${firstName}: `,
    `${firstName}, your energy tells me `,
    `Based on your vibe, ${firstName}, `
  ];

  const transitions = [
    'For a moment like this, there\'s only one answer:',
    'What your soul needs right now is nothing less than:',
    'The perfect cup has already been decided:',
    'Let me introduce you to your next cup:',
    'I\'m already pulling your shot:'
  ];

  const closings = [
    'Enjoy every sip. ☕',
    'Let this one take care of you.',
    'Sometimes the right coffee changes everything.',
    'You deserve this moment.',
    'Brewed with intention, just for you.'
  ];

  const intro      = intros[Math.floor(Math.random() * intros.length)];
  const transition = transitions[Math.floor(Math.random() * transitions.length)];
  const closing    = closings[Math.floor(Math.random() * closings.length)];

  return `${intro}the mood coming through is *"${moodText}"*.\n\n${transition}\n\n${closing}`;
}

// ══════════════════════════════════════════════════
// 2. TOAST NOTIFICATION SYSTEM
// ══════════════════════════════════════════════════

/**
 * Show a toast notification
 * @param {string} message
 * @param {'success'|'error'|'info'} type
 * @param {number} duration - ms before auto-dismiss
 */
function showToast(message, type = 'info', duration = 4000) {
  const icons = { success: '✅', error: '❌', info: '☕' };

  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || '☕'}</span>
    <span class="toast-message">${message}</span>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 350);
  }, duration);
}

// ══════════════════════════════════════════════════
// 3. UTILITY HELPERS
// ══════════════════════════════════════════════════

/**
 * Format a Firestore timestamp or Date to readable string
 * @param {Object|Date|string} ts
 * @returns {string}
 */
function formatTimestamp(ts) {
  let date;
  if (!ts) return '';
  if (ts.toDate) date = ts.toDate();            // Firestore Timestamp
  else if (ts instanceof Date) date = ts;
  else date = new Date(ts);                      // ISO string

  const now  = new Date();
  const diff = now - date;
  const secs = Math.floor(diff / 1000);
  const mins = Math.floor(secs / 60);
  const hrs  = Math.floor(mins / 60);
  const days = Math.floor(hrs / 24);

  if (secs < 60)   return 'just now';
  if (mins < 60)   return `${mins}m ago`;
  if (hrs  < 24)   return `${hrs}h ago`;
  if (days < 7)    return `${days}d ago`;

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Debounce a function
 * @param {function} fn
 * @param {number} ms
 * @returns {function}
 */
function debounce(fn, ms = 300) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

/**
 * Escape HTML to prevent XSS
 * @param {string} str
 * @returns {string}
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Sleep for ms milliseconds (async)
 * @param {number} ms
 * @returns {Promise<void>}
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Auto-resize a textarea to fit content
 * @param {HTMLTextAreaElement} el
 */
function autoResizeTextarea(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 140) + 'px';
}

// ══════════════════════════════════════════════════
// 4. DASHBOARD CHAT CONTROLLER
// ══════════════════════════════════════════════════

const ChatController = (() => {
  let currentUser = null;
  let historyUnsubscribe = null;
  let isProcessing = false;

  // DOM references (set on init)
  let els = {};

  /**
   * Initialize the chat interface
   * @param {User|Object} user - Firebase user or mock user
   */
  function init(user) {
    currentUser = user;

    els = {
      messages:      document.getElementById('chat-messages'),
      textarea:      document.getElementById('mood-input'),
      sendBtn:       document.getElementById('send-btn'),
      typingIndicator: document.getElementById('typing-indicator'),
      historyList:   document.getElementById('history-list'),
      historyEmpty:  document.getElementById('history-empty'),
      moodChips:     document.querySelectorAll('.mood-chip'),
      moodCounter:   document.getElementById('mood-counter'),
      userNameEl:    document.getElementById('user-display-name'),
      userEmailEl:   document.getElementById('user-display-email'),
      userAvatarEl:  document.getElementById('user-avatar'),
      sidebarToggle: document.getElementById('sidebar-toggle'),
      sidebar:       document.getElementById('sidebar'),
      sidebarOverlay:document.getElementById('sidebar-overlay'),
      logoutBtn:     document.getElementById('logout-btn')
    };

    // Set user info in UI
    if (els.userNameEl) {
      els.userNameEl.textContent = user.displayName || user.email || 'Coffee Lover';
    }
    if (els.userEmailEl) {
      els.userEmailEl.textContent = user.email || '';
    }
    if (els.userAvatarEl) {
      const initials = (user.displayName || user.email || 'C')[0].toUpperCase();
      els.userAvatarEl.textContent = initials;
    }

    bindEvents();
    loadMoodHistory();
    renderWelcomeMessage();
  }

  /** Bind all event listeners */
  function bindEvents() {
    // Send button
    if (els.sendBtn) {
      els.sendBtn.addEventListener('click', handleSend);
    }

    // Textarea – Enter to send (Shift+Enter for newline)
    if (els.textarea) {
      els.textarea.addEventListener('keydown', e => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          handleSend();
        }
      });
      els.textarea.addEventListener('input', () => {
        autoResizeTextarea(els.textarea);
        updateSendBtnState();
      });
    }

    // Mood chips
    els.moodChips.forEach(chip => {
      chip.addEventListener('click', () => {
        if (els.textarea) {
          els.textarea.value = chip.dataset.mood || chip.textContent.trim().replace(/^[^\w]+/, '');
          autoResizeTextarea(els.textarea);
          updateSendBtnState();
          els.textarea.focus();
        }
      });
    });

    // Sidebar toggle (mobile)
    if (els.sidebarToggle) {
      els.sidebarToggle.addEventListener('click', toggleSidebar);
    }
    if (els.sidebarOverlay) {
      els.sidebarOverlay.addEventListener('click', closeSidebar);
    }

    // Logout
    if (els.logoutBtn) {
      els.logoutBtn.addEventListener('click', handleLogout);
    }
  }

  /** Show/hide sidebar on mobile */
  function toggleSidebar() {
    els.sidebar.classList.toggle('open');
    els.sidebarOverlay.classList.toggle('show');
  }
  function closeSidebar() {
    els.sidebar.classList.remove('open');
    els.sidebarOverlay.classList.remove('show');
  }

  /** Handle logout */
  async function handleLogout() {
    try {
      if (window.MoodBrewFirebase && !window.MoodBrewFirebase.isMockMode()) {
        await window.MoodBrewFirebase.signOut();
      }
      if (historyUnsubscribe) historyUnsubscribe();
      window.location.href = 'index.html';
    } catch (err) {
      showToast('Error signing out. Please try again.', 'error');
    }
  }

  /** Toggle send button state based on input */
  function updateSendBtnState() {
    if (els.sendBtn) {
      els.sendBtn.disabled = !els.textarea?.value?.trim() || isProcessing;
    }
  }

  /** Render the initial welcome message */
  function renderWelcomeMessage() {
    const name = (currentUser.displayName || currentUser.email || 'friend').split(' ')[0];
    appendMessage('bot', `Welcome back, **${name}**! ☕\n\nI'm Brew, your personal AI barista. Tell me how you're feeling right now — in a word, a sentence, or even a stream of consciousness.\n\nI'll craft the perfect coffee recommendation just for you.`);
  }

  /** Handle send action */
  async function handleSend() {
    const text = els.textarea?.value?.trim();
    if (!text || isProcessing) return;

    isProcessing = true;
    updateSendBtnState();

    // Clear input
    if (els.textarea) {
      els.textarea.value = '';
      autoResizeTextarea(els.textarea);
    }

    // Show user message
    appendMessage('user', text);

    // Show typing indicator
    showTyping();

    // Simulate AI "thinking" time (1.5–2.5s for realism)
    await sleep(1000 + Math.random() * 1200);

    // Get coffee recommendation
    const { coffee, confidence } = analyzeMood(text);
    const baristaSpeech = generateBaristaResponse(text, coffee, currentUser.displayName || 'Friend');

    // Hide typing, show response
    hideTyping();
    appendMessage('bot', baristaSpeech, coffee);

    // Save to Firestore (or mock storage)
    await saveHistory(text, coffee);

    isProcessing = false;
    updateSendBtnState();

    // Scroll to bottom
    scrollToBottom();
  }

  /**
   * Append a message to the chat
   * @param {'bot'|'user'} role
   * @param {string} text
   * @param {Object|null} coffee - If provided, shows coffee card
   */
  function appendMessage(role, text, coffee = null) {
    if (!els.messages) return;

    const now = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    const avatarEmoji = role === 'bot' ? '☕' : (currentUser.displayName || '🧑')[0];

    // Parse basic markdown (bold, italic)
    const parsedText = parseBasicMarkdown(escapeHtml(text));

    const coffeeCardHtml = coffee ? `
      <div class="coffee-card">
        <span class="coffee-card-emoji">${coffee.emoji}</span>
        <div class="coffee-card-name">${escapeHtml(coffee.name)}</div>
        <div class="coffee-card-desc">${escapeHtml(coffee.description)}</div>
        <div class="coffee-card-tags">
          ${(coffee.tags || []).map(t => `<span class="coffee-tag">${escapeHtml(t)}</span>`).join('')}
        </div>
      </div>
    ` : '';

    const msgHtml = `
      <div class="message ${role}">
        <div class="msg-avatar">${avatarEmoji}</div>
        <div class="msg-content">
          <div class="msg-bubble">${parsedText}</div>
          ${coffeeCardHtml}
          <div class="msg-time">${now}</div>
        </div>
      </div>
    `;

    els.messages.insertAdjacentHTML('beforeend', msgHtml);
    scrollToBottom();
  }

  /** Show the typing indicator */
  function showTyping() {
    if (els.typingIndicator) {
      els.typingIndicator.classList.add('visible');
      scrollToBottom();
    }
  }

  /** Hide the typing indicator */
  function hideTyping() {
    if (els.typingIndicator) {
      els.typingIndicator.classList.remove('visible');
    }
  }

  /** Scroll chat to bottom */
  function scrollToBottom() {
    if (els.messages) {
      requestAnimationFrame(() => {
        els.messages.scrollTop = els.messages.scrollHeight;
      });
    }
  }

  /** Save mood + coffee to Firestore or mock storage */
  async function saveHistory(moodInput, coffee) {
    try {
      if (window.MoodBrewFirebase && !window.MoodBrewFirebase.isMockMode()) {
        await window.MoodBrewFirebase.saveMoodHistory(currentUser.uid, moodInput, coffee);
      } else {
        // Mock mode: push to in-memory array
        const item = {
          id:          'mock-' + Date.now(),
          moodInput,
          coffeeName:  coffee.name,
          coffeeEmoji: coffee.emoji,
          coffeeDesc:  coffee.description,
          coffeeTags:  coffee.tags || [],
          createdAt:   new Date().toISOString()
        };
        window.MoodBrewFirebase?.mockDB?.history?.unshift(item);
        renderHistoryItem(item, true);
        updateMoodCounter();
      }
    } catch (err) {
      console.warn('Could not save mood history:', err);
    }
  }

  /** Load and render mood history */
  async function loadMoodHistory() {
    if (!els.historyList) return;

    try {
      if (window.MoodBrewFirebase && !window.MoodBrewFirebase.isMockMode()) {
        // Real-time listener
        historyUnsubscribe = window.MoodBrewFirebase.listenMoodHistory(
          currentUser.uid,
          items => {
            renderHistoryList(items);
            updateMoodCounter(items.length);
          }
        );
      } else {
        // Mock mode: render empty initially
        renderHistoryList([]);
      }
    } catch (err) {
      console.warn('Could not load history:', err);
      renderHistoryList([]);
    }
  }

  /** Render full history list */
  function renderHistoryList(items) {
    if (!els.historyList) return;

    if (items.length === 0) {
      if (els.historyEmpty) els.historyEmpty.style.display = 'flex';
      return;
    }

    if (els.historyEmpty) els.historyEmpty.style.display = 'none';
    els.historyList.innerHTML = '';

    items.forEach(item => renderHistoryItem(item, false));
  }

  /** Render a single history item */
  function renderHistoryItem(item, prepend = false) {
    if (!els.historyList) return;
    if (els.historyEmpty) els.historyEmpty.style.display = 'none';

    const timeStr = formatTimestamp(item.timestamp || item.createdAt);

    const html = `
      <div class="history-item" data-id="${escapeHtml(item.id)}">
        <div class="history-item-header">
          <div class="history-coffee-name">${item.coffeeEmoji} ${escapeHtml(item.coffeeName)}</div>
          <div class="history-item-date">${timeStr}</div>
        </div>
        <div class="history-mood-text">"${escapeHtml(item.moodInput)}"</div>
      </div>
    `;

    if (prepend) {
      els.historyList.insertAdjacentHTML('afterbegin', html);
    } else {
      els.historyList.insertAdjacentHTML('beforeend', html);
    }
  }

  /** Update the mood counter badge */
  function updateMoodCounter(count = null) {
    if (!els.moodCounter) return;
    if (count !== null) {
      els.moodCounter.textContent = count > 99 ? '99+' : String(count);
    } else {
      const current = parseInt(els.moodCounter.textContent) || 0;
      els.moodCounter.textContent = current + 1;
    }
  }

  /** Parse **bold** and *italic* in text */
  function parseBasicMarkdown(text) {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');
  }

  return { init };
})();

// ══════════════════════════════════════════════════
// 5. LANDING PAGE ENHANCEMENTS
// ══════════════════════════════════════════════════

function initLandingPage() {
  // Navbar scroll effect
  const navbar = document.querySelector('.navbar');
  if (navbar) {
    window.addEventListener('scroll', debounce(() => {
      navbar.classList.toggle('scrolled', window.scrollY > 40);
    }, 20));
  }

  // Animate stats counter
  const statNumbers = document.querySelectorAll('.stat-number[data-target]');
  if (statNumbers.length) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    statNumbers.forEach(el => observer.observe(el));
  }

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Pricing toggle
  const toggle = document.getElementById('billing-toggle');
  const yearlyBadge = document.getElementById('yearly-savings');
  const priceAmounts = document.querySelectorAll('.price-amount[data-monthly][data-yearly]');

  if (toggle) {
    toggle.addEventListener('click', () => {
      toggle.classList.toggle('active');
      const isYearly = toggle.classList.contains('active');
      if (yearlyBadge) yearlyBadge.style.opacity = isYearly ? '1' : '0.4';
      priceAmounts.forEach(el => {
        el.textContent = isYearly ? el.dataset.yearly : el.dataset.monthly;
      });
    });
  }

  // Hamburger menu
  const hamburger = document.querySelector('.nav-hamburger');
  const navLinks  = document.querySelector('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      navLinks.style.display = navLinks.style.display === 'flex' ? 'none' : 'flex';
    });
  }

  // Feature card entrance animation
  const featureCards = document.querySelectorAll('.feature-card, .pricing-card, .hiw-step');
  if (featureCards.length) {
    const cardObserver = new IntersectionObserver(entries => {
      entries.forEach((entry, i) => {
        if (entry.isIntersecting) {
          setTimeout(() => {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
          }, i * 80);
          cardObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    featureCards.forEach(card => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(20px)';
      card.style.transition = 'opacity 0.5s var(--transition), transform 0.5s var(--transition)';
      cardObserver.observe(card);
    });
  }
}

/** Animate a counter from 0 to data-target */
function animateCounter(el) {
  const target  = parseInt(el.dataset.target) || 0;
  const suffix  = el.dataset.suffix || '';
  const duration = 1500;
  const start   = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target).toLocaleString() + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ══════════════════════════════════════════════════
// 6. PAGE INIT ROUTER
// ══════════════════════════════════════════════════

document.addEventListener('DOMContentLoaded', () => {
  const page = document.body.dataset.page;

  // Apply page transition
  document.querySelector('.page-wrapper')?.classList.add('page-transition');

  // Loading screen (dashboard only)
  const loadingScreen = document.getElementById('loading-screen');
  if (loadingScreen) {
    setTimeout(() => loadingScreen.classList.add('hidden'), 1800);
  }

  switch (page) {
    case 'landing':
      initLandingPage();
      break;

    case 'dashboard':
      initDashboard();
      break;

    case 'login':
      initAuthPage();
      break;
  }
});

/** Initialize dashboard page */
async function initDashboard() {
  const FB = window.MoodBrewFirebase;

  if (FB && FB.isMockMode()) {
    // Mock mode: use demo user
    showToast('Running in demo mode — configure Firebase to enable full features.', 'info', 6000);
    ChatController.init(FB.mockDB.user);
    return;
  }

  if (FB) {
    try {
      const user = await FB.requireAuth('login.html');
      ChatController.init(user);
    } catch (err) {
      // requireAuth handles redirect
    }
  }
}

/** Initialize auth page */
function initAuthPage() {
  const FB = window.MoodBrewFirebase;
  if (FB && !FB.isMockMode()) {
    FB.redirectIfLoggedIn('dashboard.html');
  }

  const loginTab  = document.getElementById('tab-login');
  const signupTab = document.getElementById('tab-signup');
  const loginForm = document.getElementById('login-form');
  const signupForm= document.getElementById('signup-form');

  function showLogin() {
    loginTab?.classList.add('active');
    signupTab?.classList.remove('active');
    if (loginForm)  loginForm.style.display  = 'block';
    if (signupForm) signupForm.style.display = 'none';
  }
  function showSignup() {
    signupTab?.classList.add('active');
    loginTab?.classList.remove('active');
    if (signupForm) signupForm.style.display = 'block';
    if (loginForm)  loginForm.style.display  = 'none';
  }

  loginTab?.addEventListener('click', showLogin);
  signupTab?.addEventListener('click', showSignup);
  document.getElementById('switch-to-signup')?.addEventListener('click', e => { e.preventDefault(); showSignup(); });
  document.getElementById('switch-to-login')?.addEventListener('click', e => { e.preventDefault(); showLogin(); });

  // Login form submit
  document.getElementById('login-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const email    = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;
    const btn      = document.getElementById('login-btn');
    const errEl    = document.getElementById('login-error');

    setAuthLoading(btn, true, 'Signing in…');
    hideAuthMessage(errEl);

    try {
      if (FB && !FB.isMockMode()) {
        await FB.signIn(email, password);
        showToast('Welcome back! ☕', 'success');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 500);
      } else {
        // Mock login
        await sleep(1000);
        showToast('Signed in (demo mode) ☕', 'success');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 500);
      }
    } catch (err) {
      const msg = getFriendlyAuthError(err.code || err.message);
      showAuthMessage(errEl, msg, 'error');
    } finally {
      setAuthLoading(btn, false, 'Sign In');
    }
  });

  // Signup form submit
  document.getElementById('signup-form')?.addEventListener('submit', async e => {
    e.preventDefault();
    const name     = document.getElementById('signup-name').value.trim();
    const email    = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const btn      = document.getElementById('signup-btn');
    const errEl    = document.getElementById('signup-error');

    if (password.length < 6) {
      showAuthMessage(errEl, 'Password must be at least 6 characters.', 'error');
      return;
    }

    setAuthLoading(btn, true, 'Creating account…');
    hideAuthMessage(errEl);

    try {
      if (FB && !FB.isMockMode()) {
        await FB.signUp(email, password, name);
        showToast('Account created! Your first cup awaits ☕', 'success');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 800);
      } else {
        await sleep(1200);
        showToast('Account created (demo mode) ☕', 'success');
        setTimeout(() => { window.location.href = 'dashboard.html'; }, 800);
      }
    } catch (err) {
      const msg = getFriendlyAuthError(err.code || err.message);
      showAuthMessage(errEl, msg, 'error');
    } finally {
      setAuthLoading(btn, false, 'Create Account');
    }
  });
}

function setAuthLoading(btn, loading, text) {
  if (!btn) return;
  btn.disabled = loading;
  btn.textContent = text;
}
function showAuthMessage(el, msg, type) {
  if (!el) return;
  el.textContent = msg;
  el.className = type === 'error' ? 'auth-error show' : 'auth-success show';
}
function hideAuthMessage(el) {
  if (!el) return;
  el.className = el.className.replace(' show', '');
}
function getFriendlyAuthError(code) {
  const map = {
    'auth/user-not-found':      'No account found with this email.',
    'auth/wrong-password':      'Incorrect password. Please try again.',
    'auth/invalid-email':       'Please enter a valid email address.',
    'auth/email-already-in-use':'This email is already registered. Try signing in.',
    'auth/weak-password':       'Password should be at least 6 characters.',
    'auth/too-many-requests':   'Too many attempts. Please wait and try again.',
    'auth/network-request-failed': 'Network error. Check your connection.',
    'auth/invalid-credential':  'Invalid credentials. Please check and try again.'
  };
  return map[code] || 'Something went wrong. Please try again.';
}

// Expose globals
window.MoodBrew = {
  analyzeMood,
  generateBaristaResponse,
  showToast,
  formatTimestamp,
  ChatController,
  COFFEE_MENU
};
