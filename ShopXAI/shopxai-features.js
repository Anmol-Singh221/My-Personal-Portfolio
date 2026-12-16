/* ShopXAI feature add-on for the existing HTML/CSS/JS demo store.
 * Search runs against existing .product-card elements. Profile and support are frontend demos.
 */
(function () {
  'use strict';

  const PROFILE_KEY = 'shopxaiProfile';
  const safeParse = (value, fallback) => {
    try { return value ? JSON.parse(value) : fallback; } catch (_) { return fallback; }
  };
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  function upgradeBranding() {
    const logo = $('.nav-logo');
    if (logo && logo.textContent.trim() === 'ShopX') logo.textContent = 'ShopXAI';
    const heroBrand = $('.hero-title span');
    if (heroBrand && heroBrand.textContent.trim() === 'ShopX') heroBrand.textContent = 'ShopXAI';
    $$('.section-title span').forEach((node) => {
      if (node.textContent.trim() === 'Why ShopX') node.textContent = 'Why ShopXAI';
    });
    $$('.footer p').forEach((node) => {
      node.textContent = node.textContent.replace(/\bShopX\b/g, 'ShopXAI');
    });
    document.title = document.title.replace(/\bShopX\b/g, 'ShopXAI');
  }

  function addNavigationLinks() {
    const menu = $('.nav-menu');
    if (!menu) return;
    const cart = $('.nav-cart', menu)?.closest('li');
    const links = [
      { href: 'catalog.html', label: 'All Categories', icon: '▦' },
      { href: 'profile.html', label: 'My Profile', icon: '✦' },
      { href: 'support.html', label: 'AI Support', icon: '◌' }
    ];
    links.forEach((item) => {
      if ($(`a[href="${item.href}"]`, menu)) return;
      const li = document.createElement('li');
      li.className = 'sxai-nav-item';
      const a = document.createElement('a');
      a.className = 'sxai-nav-link';
      a.href = item.href;
      a.textContent = `${item.icon} ${item.label}`;
      if (location.pathname.endsWith(item.href)) a.classList.add('active');
      li.appendChild(a);
      if (cart) menu.insertBefore(li, cart); else menu.appendChild(li);
    });
  }

  function getProductCards() { return $$('.product-card'); }

  function initShopSearch() {
    const shopSection = $('.shop-section');
    if (!shopSection || $('#sxai-search-panel')) return;

    const panel = document.createElement('section');
    panel.className = 'sxai-search-panel';
    panel.id = 'sxai-search-panel';
    panel.setAttribute('aria-label', 'ShopXAI search');
    panel.innerHTML = `
      <h3 class="sxai-search-heading">Find your next favourite</h3>
      <p class="sxai-search-subheading">Search by product name or category, speak your search, or upload a photo for a guided search.</p>
      <form class="sxai-search-form" id="sxai-search-form">
        <div class="sxai-search-input-wrap">
          <span class="sxai-search-symbol" aria-hidden="true">⌕</span>
          <input class="sxai-search-input" id="sxai-search-input" type="search" placeholder="Try ‘headphones’, ‘beauty’ or ‘travel bag’" aria-label="Search products" autocomplete="off">
        </div>
        <button class="sxai-btn sxai-btn-primary" type="submit">Search products</button>
        <button class="sxai-btn" type="button" id="sxai-voice-btn" title="Use voice search">🎙 Voice</button>
        <button class="sxai-btn sxai-btn-quiet" type="button" id="sxai-photo-btn">▧ Search by photo</button>
        <input id="sxai-photo-input" type="file" accept="image/*" hidden>
      </form>
      <div class="sxai-photo-preview" id="sxai-photo-preview" hidden>
        <img class="sxai-photo-image" id="sxai-photo-image" alt="Your selected photo preview">
        <div class="sxai-photo-copy">
          <p><strong>Photo selected.</strong> Add a few words describing the item to find matching products in this demo.</p>
          <div class="sxai-photo-actions">
            <input class="sxai-field" id="sxai-photo-description" type="text" placeholder="e.g. black headphones, watch, travel bag" aria-label="Describe the item in your photo">
            <button class="sxai-btn sxai-btn-primary" id="sxai-photo-search-btn" type="button">Find items</button>
            <button class="sxai-btn" id="sxai-photo-clear-btn" type="button">Remove photo</button>
          </div>
        </div>
      </div>
      <p class="sxai-status" id="sxai-search-status" role="status" aria-live="polite"></p>
      <p class="sxai-note">Voice search depends on browser support and microphone permission. Photo upload currently previews the image; matching uses your description, not automatic AI image recognition.</p>
    `;
    const shopHeader = $('.shop-header', shopSection);
    const categoryBar = $('.category-bar', shopSection);
    if (categoryBar) shopSection.insertBefore(panel, categoryBar);
    else if (shopHeader) shopHeader.after(panel);
    else shopSection.prepend(panel);

    const form = $('#sxai-search-form');
    const input = $('#sxai-search-input');
    const status = $('#sxai-search-status');
    const photoInput = $('#sxai-photo-input');
    const photoPreview = $('#sxai-photo-preview');
    const photoImage = $('#sxai-photo-image');
    let photoUrl = null;
    let activeCategory = 'all';

    function currentCategory() {
      const activeBtn = $('.category-btn.active');
      if (!activeBtn) return activeCategory;
      const match = (activeBtn.getAttribute('onclick') || '').match(/filterProducts\('([^']+)'/);
      return match ? match[1] : activeCategory;
    }

    function applySearch(query, announce = true) {
      const term = (query || '').trim().toLocaleLowerCase();
      activeCategory = currentCategory();
      let visible = 0;
      const cards = getProductCards();
      cards.forEach((card) => {
        const cardCategory = (card.getAttribute('data-category') || '').toLowerCase();
        const text = `${card.innerText || ''} ${$$('img', card).map(img => `${img.alt || ''} ${img.getAttribute('src') || ''}`).join(' ')}`.toLocaleLowerCase();
        const categoryMatch = activeCategory === 'all' || cardCategory === activeCategory;
        const tokens = term.split(/\s+/).filter(token => token.length > 1);
        const textMatch = !term || text.includes(term) || tokens.some(token => text.includes(token));
        const show = categoryMatch && textMatch;
        card.classList.toggle('hidden', !show);
        card.setAttribute('aria-hidden', String(!show));
        if (show) visible++;
      });
      let empty = $('#sxai-no-results');
      if (!empty) {
        empty = document.createElement('div');
        empty.id = 'sxai-no-results';
        empty.className = 'sxai-no-results';
        empty.textContent = 'No matching products found. Try a different search or select All categories.';
        const grid = $('.products-grid') || $('.product-grid') || (cards[0] && cards[0].parentElement);
        if (grid?.parentElement) grid.parentElement.insertBefore(empty, grid.nextSibling);
        else shopSection.appendChild(empty);
      }
      empty.hidden = visible > 0;
      if (announce) {
        status.dataset.kind = visible ? 'success' : 'error';
        status.textContent = visible ? `${visible} product${visible === 1 ? '' : 's'} found.` : 'No products matched. Try a shorter keyword.';
      }
      return visible;
    }

    // Keep the existing category filter and text search working together.
    if (typeof window.filterProducts === 'function' && !window.filterProducts.__sxaiWrapped) {
      const originalFilter = window.filterProducts;
      const wrappedFilter = function (category, button) {
        activeCategory = category || 'all';
        const result = originalFilter.apply(this, arguments);
        applySearch(input.value, false);
        return result;
      };
      wrappedFilter.__sxaiWrapped = true;
      window.filterProducts = wrappedFilter;
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      applySearch(input.value);
    });
    input.addEventListener('input', () => applySearch(input.value, false));

    $('#sxai-voice-btn').addEventListener('click', () => {
      const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!Recognition) {
        status.dataset.kind = 'error';
        status.textContent = 'Voice search is not supported in this browser. Try a Chromium-based browser or use text search.';
        return;
      }
      const recognition = new Recognition();
      recognition.lang = 'en-IN';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      status.dataset.kind = '';
      status.textContent = 'Listening… Please speak your product search.';
      recognition.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript || '';
        input.value = spoken;
        applySearch(spoken);
      };
      recognition.onerror = (event) => {
        status.dataset.kind = 'error';
        status.textContent = event.error === 'not-allowed'
          ? 'Microphone access was blocked. Allow microphone permission in your browser, or use text search.'
          : 'Voice search could not finish. Please try again or type your search.';
      };
      recognition.onend = () => {
        if (status.textContent === 'Listening… Please speak your product search.') status.textContent = 'No speech detected. Try again.';
      };
      try { recognition.start(); } catch (_) {
        status.dataset.kind = 'error';
        status.textContent = 'Voice search is already active. Wait a moment and try again.';
      }
    });

    $('#sxai-photo-btn').addEventListener('click', () => photoInput.click());
    photoInput.addEventListener('change', () => {
      const file = photoInput.files && photoInput.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        status.dataset.kind = 'error';
        status.textContent = 'Please choose an image file.';
        photoInput.value = '';
        return;
      }
      if (photoUrl) URL.revokeObjectURL(photoUrl);
      photoUrl = URL.createObjectURL(file);
      photoImage.src = photoUrl;
      photoPreview.hidden = false;
      $('#sxai-photo-description').focus();
      status.dataset.kind = '';
      status.textContent = 'Photo loaded locally. Add a description to search your catalogue.';
    });
    $('#sxai-photo-search-btn').addEventListener('click', () => {
      const description = $('#sxai-photo-description').value.trim();
      if (!description) {
        status.dataset.kind = 'error';
        status.textContent = 'Add a few words describing the product in your photo to continue.';
        $('#sxai-photo-description').focus();
        return;
      }
      input.value = description;
      applySearch(description);
      document.querySelector('.shop-section')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    $('#sxai-photo-description').addEventListener('keydown', (event) => {
      if (event.key === 'Enter') { event.preventDefault(); $('#sxai-photo-search-btn').click(); }
    });
    $('#sxai-photo-clear-btn').addEventListener('click', () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
      photoUrl = null;
      photoInput.value = '';
      photoImage.removeAttribute('src');
      photoPreview.hidden = true;
      $('#sxai-photo-description').value = '';
      status.dataset.kind = '';
      status.textContent = 'Photo removed.';
    });

    const params = new URLSearchParams(location.search);
    const initialQuery = params.get('search');
    if (initialQuery) {
      input.value = initialQuery;
      applySearch(initialQuery);
    }
    window.addEventListener('beforeunload', () => { if (photoUrl) URL.revokeObjectURL(photoUrl); });
  }

  function loadProfile() {
    return safeParse(localStorage.getItem(PROFILE_KEY), {
      name: '', budget: '', category: 'all', interests: [], styleNotes: ''
    });
  }

  function initProfile() {
    const form = $('#sxai-profile-form');
    if (!form) return;
    const profile = loadProfile();
    $('#sxai-profile-name').value = profile.name || '';
    $('#sxai-profile-budget').value = profile.budget || '';
    $('#sxai-profile-category').value = profile.category || 'all';
    $('#sxai-profile-notes').value = profile.styleNotes || '';
    $$('input[name="sxai-interest"]', form).forEach((input) => {
      input.checked = (profile.interests || []).includes(input.value);
    });

    const message = $('#sxai-profile-message');
    const list = $('#sxai-recommendations');
    const products = [
      { name: 'Classic Watch', category: 'fashion', price: 120, terms: ['accessories', 'minimal', 'classic', 'work', 'gift'] },
      { name: 'Wireless Headphones', category: 'electronics', price: 80, terms: ['tech', 'travel', 'music', 'work', 'study'] },
      { name: 'Running Shoes', category: 'fashion', price: 80.75, terms: ['fitness', 'sport', 'casual', 'comfort'] },
      { name: 'Travel Bag', category: 'fashion', price: 60, terms: ['travel', 'work', 'weekend', 'casual'] },
      { name: 'Makeup Set', category: 'beauty', price: 450, terms: ['beauty', 'gift', 'glam', 'self-care'] },
      { name: 'Perfume', category: 'beauty', price: 70, terms: ['beauty', 'gift', 'classic', 'daily'] },
      { name: 'Laptop', category: 'electronics', price: 900, terms: ['tech', 'work', 'study', 'productivity'] },
      { name: 'Smartphone', category: 'electronics', price: 540, terms: ['tech', 'travel', 'work', 'daily'] }
    ];

    function renderRecommendations() {
      const saved = loadProfile();
      const interests = (saved.interests || []).map(x => x.toLowerCase());
      const selectedCategory = saved.category || 'all';
      const budget = Number(saved.budget);
      const hasBudget = saved.budget !== '' && Number.isFinite(budget) && budget > 0;
      const ranked = products.map(product => ({
        ...product,
        score: (selectedCategory === 'all' || product.category === selectedCategory ? 2 : -2)
          + product.terms.reduce((score, term) => score + (interests.includes(term) ? 2 : 0), 0)
      })).filter(p => (selectedCategory === 'all' || p.category === selectedCategory) && (!hasBudget || p.price <= budget))
        .sort((a, b) => b.score - a.score).slice(0, 4);
      list.innerHTML = '';
      if (!ranked.length) {
        list.textContent = hasBudget
          ? 'No demo products match this category within your budget. Try increasing the budget or choosing All categories.'
          : 'Choose a category or interests to receive demo recommendations.';
        return;
      }
      ranked.forEach(product => {
        const row = document.createElement('div');
        row.className = 'sxai-recommendation';
        const copy = document.createElement('div');
        const strong = document.createElement('strong'); strong.textContent = product.name;
        const small = document.createElement('small'); small.textContent = `${product.category} · $${product.price} · Suggested from your preferences`; 
        copy.append(strong, small);
        const link = document.createElement('a');
        link.href = `shop.html?search=${encodeURIComponent(product.name)}`;
        link.textContent = 'Find →';
        row.append(copy, link);
        list.appendChild(row);
      });
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = {
        name: $('#sxai-profile-name').value.trim(),
        budget: $('#sxai-profile-budget').value,
        category: $('#sxai-profile-category').value,
        interests: $$('input[name="sxai-interest"]:checked', form).map(input => input.value),
        styleNotes: $('#sxai-profile-notes').value.trim(),
        updatedAt: new Date().toISOString()
      };
      try {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(data));
        message.textContent = 'Preferences saved in this browser. Your recommendations are updated.';
        renderRecommendations();
      } catch (_) {
        message.textContent = 'Could not save preferences in this browser. Check browser storage settings.';
      }
    });
    $('#sxai-profile-reset').addEventListener('click', () => {
      localStorage.removeItem(PROFILE_KEY);
      form.reset();
      $('#sxai-profile-category').value = 'all';
      message.textContent = 'Saved preferences cleared from this browser.';
      renderRecommendations();
    });
    renderRecommendations();
  }

  function initSupport() {
    const form = $('#sxai-support-form');
    if (!form) return;
    const chat = $('#sxai-chat-window');
    const input = $('#sxai-support-input');

    function addMessage(text, who) {
      const bubble = document.createElement('div');
      bubble.className = `sxai-chat-bubble ${who}`;
      bubble.textContent = text;
      chat.appendChild(bubble);
      chat.scrollTop = chat.scrollHeight;
    }

    function getReply(query) {
      const q = query.toLowerCase();
      const orderIdMatch = query.match(/\b(?:ORD|ORDER)[-#\s]?[A-Z0-9-]{3,}\b/i);
      if (/\b(hello|hi|hey|good morning|good evening)\b/.test(q)) {
        return 'Hi! I’m ShopXAI Support. I can guide you about orders, delivery, returns, refunds, and using the website. What do you need help with?';
      }
      if (/\b(return|exchange|wrong item|damaged|replace)\b/.test(q)) {
        return 'The ShopXAI homepage currently mentions a 30-day return window for eligible items. This demo cannot verify an item’s eligibility or create a return request. Keep your order ID and contact the store through the Contact page for help.';
      }
      if (/\b(refund|money back|payment reversed|cancel payment)\b/.test(q)) {
        return 'I can explain the process, but I cannot check payment or refund records in this demo. No live payment provider is connected. Please use the Contact page and include your order ID—never send card details or passwords.';
      }
      if (/\b(delivery|shipping|tracking|where is my order|arrive|courier)\b/.test(q) || orderIdMatch) {
        return 'I cannot retrieve live order status yet because this version has no shared order database or courier connection. Your order ID alone cannot be verified in this demo. Open your checkout confirmation and contact the store if you need a real update.';
      }
      if (/\b(payment|pay|checkout|card|upi)\b/.test(q)) {
        return 'The current project demonstrates a shopping flow, but it is not connected to a real payment gateway. Do not enter real payment details in this demo. A secure backend and trusted payment provider are needed before launch.';
      }
      if (/\b(profile|preferences|recommend|personal)\b/.test(q)) {
        return 'Open My Profile from the navigation to save your interests and preferred category. In this frontend demo, preferences are stored in your current browser only.';
      }
      if (/\b(photo|voice|search)\b/.test(q)) {
        return 'Open the Shop page to search by text or supported voice input. Photo upload currently gives you a local preview; describe the item in words to search the demo catalogue. Automatic visual recognition needs a vision AI integration.';
      }
      if (/\b(contact|human|person|agent|help)\b/.test(q)) {
        return 'For a human follow-up, open the Contact page on this website. This demo chat does not send messages to a support team yet.';
      }
      return 'I can help with delivery, returns, refunds, checkout, your shopping profile, or search features. Tell me which topic you need. Note: I’m a frontend demo and cannot look up private order records.';
    }

    function sendMessage(text) {
      const query = (text || '').trim();
      if (!query) return;
      addMessage(query, 'user');
      addMessage(getReply(query), 'bot');
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      sendMessage(input.value);
      input.value = '';
      input.focus();
    });
    $$('.sxai-quick-question').forEach(button => button.addEventListener('click', () => sendMessage(button.dataset.question || button.textContent)));
  }

  document.addEventListener('DOMContentLoaded', () => {
    upgradeBranding();
    addNavigationLinks();
    initShopSearch();
    initProfile();
    initSupport();
  });
})();
