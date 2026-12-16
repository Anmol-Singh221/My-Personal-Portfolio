/* ShopXAI connected catalogue proof of concept.
   Current source is DummyJSON's sample product feed. It is NOT live merchant inventory. */
(() => {
  'use strict';
  const PRODUCTS_API = 'https://dummyjson.com/products?limit=0';
  const PER_PAGE = 24;
  const state = { products: [], filtered: [], page: 1, query: '', category: '', sort: 'recommended', loading: false };
  const $ = id => document.getElementById(id);
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const slug = value => String(value ?? '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const priceFmt = amount => new Intl.NumberFormat('en-US', { style:'currency', currency:'USD' }).format(Number(amount) || 0);
  const categoryLabel = value => String(value || 'Uncategorised').replace(/-/g,' ').replace(/\b\w/g, c => c.toUpperCase());
  let toastTimer = null;

  function showToast(message) {
    const node = $('sxlive-toast'); node.textContent = message; node.classList.add('visible');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => node.classList.remove('visible'), 2600);
  }
  function setState(title, message, kind='info') {
    const box = $('sxlive-state'); box.hidden = false;
    box.innerHTML = `${kind==='loading' ? '<div class="sxlive-spinner" aria-hidden="true"></div>' : ''}<h3>${escapeHtml(title)}</h3><p>${escapeHtml(message)}</p>`;
    $('sxlive-grid').hidden = true; $('sxlive-retry').hidden = kind !== 'error'; $('sxlive-pagination').hidden = true;
  }
  function normalizeProducts(rawProducts) {
    const products = [];
    const usedImages = new Set();
    for (const raw of rawProducts) {
      if (!raw || raw.id == null || !raw.title) continue;
      const candidates = [...new Set([...(Array.isArray(raw.images) ? raw.images : []), raw.thumbnail].filter(url => typeof url === 'string' && /^https:\/\//i.test(url)))];
      let image = candidates.find(url => !usedImages.has(url));
      // Preserve the product's own original photo if this source does not offer another unique image.
      if (!image) image = candidates[0] || '';
      if (image) usedImages.add(image);
      products.push({
        id: String(raw.id), title: String(raw.title), description: String(raw.description || 'No description provided by the sample feed.'),
        category: String(raw.category || 'uncategorised'), price: Number(raw.price) || 0,
        discountPercentage: Number(raw.discountPercentage) || 0, rating: Number(raw.rating) || 0,
        stock: Number(raw.stock) || 0, brand: String(raw.brand || ''), sku: String(raw.sku || `SAMPLE-${raw.id}`),
        image, images: candidates, tags: Array.isArray(raw.tags) ? raw.tags.map(String) : [], source: 'DummyJSON sample feed'
      });
    }
    return products;
  }
  async function loadProducts() {
    state.loading = true;
    setState('Connecting to product feed', 'Loading product names, descriptions, categories, sample prices and their image URLs…', 'loading');
    $('sxlive-summary').textContent = 'Connecting to sample data API…';
    try {
      const response = await fetch(PRODUCTS_API, { headers: { 'Accept':'application/json' }, cache:'no-store' });
      if (!response.ok) throw new Error(`Product service replied with HTTP ${response.status}.`);
      const payload = await response.json();
      if (!Array.isArray(payload.products) || payload.products.length === 0) throw new Error('The product feed returned no products.');
      state.products = normalizeProducts(payload.products);
      if (!state.products.length) throw new Error('The response had no usable product records.');
      fillCategories(); state.loading = false; runSearch();
      $('sxlive-summary').textContent = `${state.products.length} product records loaded from the sample feed.`;
    } catch (error) {
      state.loading = false;
      setState('Could not load the product feed', 'Check your internet connection or try again. If you opened this page directly as a file, open it using VS Code Live Server instead. Details: ' + (error && error.message ? error.message : 'Unknown network error.'), 'error');
      $('sxlive-summary').textContent = 'Product feed could not be reached.';
    }
  }
  function fillCategories() {
    const select = $('sxlive-category');
    const categories = [...new Set(state.products.map(p => p.category))].sort((a,b) => categoryLabel(a).localeCompare(categoryLabel(b)));
    select.innerHTML = '<option value="">All categories</option>' + categories.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(categoryLabel(c))}</option>`).join('');
  }
  function getFiltered() {
    const query = slug(state.query);
    let result = state.products.filter(p => {
      if (state.category && p.category !== state.category) return false;
      const haystack = slug([p.title,p.brand,p.category,p.description,...p.tags].join(' '));
      return !query || haystack.includes(query);
    });
    if (state.sort === 'price-low') result.sort((a,b) => a.price-b.price || a.title.localeCompare(b.title));
    else if (state.sort === 'price-high') result.sort((a,b) => b.price-a.price || a.title.localeCompare(b.title));
    else if (state.sort === 'rating') result.sort((a,b) => b.rating-a.rating || a.title.localeCompare(b.title));
    else if (state.sort === 'name') result.sort((a,b) => a.title.localeCompare(b.title));
    else result.sort((a,b) => a.id.localeCompare(b.id, undefined, { numeric:true }));
    return result;
  }
  function getSavedWishlist() {
    try { const data=JSON.parse(localStorage.getItem('shopxWishlist') || '[]'); return Array.isArray(data)?data:[]; } catch (_) { return []; }
  }
  function isWished(id) { return getSavedWishlist().some(item => (typeof item==='string'?item:item && String(item.productId)) === String(id)); }
  function toggleWishlist(product) {
    let wish = getSavedWishlist();
    const exists = wish.some(item => (typeof item==='string'?item:item && String(item.productId)) === String(product.id));
    wish = exists ? wish.filter(item => (typeof item==='string'?item:item && String(item.productId)) !== String(product.id)) : [...wish, { productId:String(product.id), name:product.title, category:categoryLabel(product.category), image:product.image, demo:true }];
    try { localStorage.setItem('shopxWishlist', JSON.stringify(wish)); showToast(exists ? 'Removed from your browser wishlist.' : 'Saved to your browser wishlist.'); }
    catch (_) { showToast('This browser could not save the wishlist.'); }
    renderProducts();
  }
  function addToDemoCart(product) {
    // Use a separate cart key because the sample feed is USD; this must not get mixed into the site's INR checkout.
    try {
      const cart = JSON.parse(localStorage.getItem('shopxApiDemoCart') || '[]');
      const existing = cart.find(item => String(item.productId) === String(product.id));
      if (existing) existing.quantity = Math.max(1, Number(existing.quantity) || 1) + 1;
      else cart.push({ productId:String(product.id), name:product.title, price:product.price, currency:'USD', quantity:1, category:categoryLabel(product.category), image:product.image, demo:true });
      localStorage.setItem('shopxApiDemoCart', JSON.stringify(cart));
      showToast('Added to the separate USD demo cart. It has not been sent to checkout.');
    } catch (_) { showToast('Could not save the demo cart in this browser.'); }
  }
  function cardMarkup(p) {
    const image = p.image ? `<img class="sxlive-card-image" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" loading="lazy" decoding="async"><div class="sxlive-image-fallback">Product photo unavailable</div>` : '<div class="sxlive-image-fallback" style="display:block">No product photo in feed</div>';
    const brand = p.brand ? escapeHtml(p.brand) : escapeHtml(categoryLabel(p.category));
    const discount = p.discountPercentage > 0 ? `<span class="sxlive-discount">${Math.round(p.discountPercentage)}% sample discount</span>` : '';
    return `<article class="sxlive-card" data-id="${escapeHtml(p.id)}">
      <div class="sxlive-image-wrap">${image}<span class="sxlive-card-category">${escapeHtml(categoryLabel(p.category))}</span></div>
      <div class="sxlive-card-info"><div class="sxlive-brand">${brand}</div><h3 class="sxlive-product-title">${escapeHtml(p.title)}</h3><p class="sxlive-description">${escapeHtml(p.description)}</p>
      <div class="sxlive-rating-row"><span class="sxlive-rating">★ ${p.rating.toFixed(1)} <span style="color:var(--sxlive-muted)">(sample)</span></span><span>Stock: ${p.stock} <span style="color:var(--sxlive-muted)">(sample)</span></span></div>
      <div class="sxlive-price-row"><strong class="sxlive-price">${priceFmt(p.price)}</strong>${discount}</div>
      <div class="sxlive-actions"><button class="sxlive-button primary" type="button" data-action="details" data-id="${escapeHtml(p.id)}">Product details</button><button class="sxlive-button sxlive-heart" type="button" data-action="wishlist" data-id="${escapeHtml(p.id)}" aria-label="${isWished(p.id)?'Remove from':'Add to'} wishlist">${isWished(p.id)?'♥':'♡'}</button></div>
      </div></article>`;
  }
  function renderProducts() {
    state.filtered = getFiltered();
    const total = state.filtered.length;
    const pages = Math.max(1, Math.ceil(total/PER_PAGE));
    state.page = Math.min(Math.max(1,state.page), pages);
    const start = (state.page-1)*PER_PAGE;
    const pageItems = state.filtered.slice(start,start+PER_PAGE);
    $('sxlive-grid').innerHTML = pageItems.map(cardMarkup).join('');
    $('sxlive-grid').hidden = total === 0;
    $('sxlive-state').hidden = total !== 0;
    if (total === 0) {
      $('sxlive-state').innerHTML = '<h3>No products matched</h3><p>Try a different search or choose “All categories”.</p>';
    }
    $('sxlive-pagination').hidden = total === 0;
    $('sxlive-prev').disabled = state.page <= 1;
    $('sxlive-next').disabled = state.page >= pages;
    $('sxlive-page-label').textContent = `Page ${state.page} of ${pages}`;
    $('sxlive-summary').textContent = total ? `Showing ${start+1}–${Math.min(start+PER_PAGE,total)} of ${total} matching product records · USD sample prices` : 'No matching products.';
    $('sxlive-grid').querySelectorAll('img').forEach(img => img.addEventListener('error', () => {
      img.hidden = true;
      const fallback = img.nextElementSibling;
      if (fallback && fallback.classList.contains('sxlive-image-fallback')) fallback.style.display='block';
    }, { once:true }));
  }
  function runSearch() { state.query = $('sxlive-search').value.trim(); state.category = $('sxlive-category').value; state.sort = $('sxlive-sort').value; state.page = 1; renderProducts(); }
  function openDetails(id) {
    const p = state.products.find(item => String(item.id) === String(id)); if (!p) return;
    const node = $('sxlive-dialog-content');
    node.innerHTML = `<div class="sxlive-detail-grid"><div>${p.image?`<img class="sxlive-detail-image" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}">`:'<div class="sxlive-detail-image">No photo available</div>'}</div><div class="sxlive-detail-content"><div class="sxlive-brand">${escapeHtml(p.brand || categoryLabel(p.category))}</div><h2>${escapeHtml(p.title)}</h2><div class="sxlive-detail-price">${priceFmt(p.price)}</div><p>${escapeHtml(p.description)}</p><div class="sxlive-meta-list"><div><strong>Category:</strong> ${escapeHtml(categoryLabel(p.category))}</div><div><strong>Rating:</strong> ${p.rating.toFixed(1)} / 5 (sample)</div><div><strong>Stock:</strong> ${p.stock} (sample)</div><div><strong>SKU:</strong> ${escapeHtml(p.sku)}</div><div><strong>Data source:</strong> DummyJSON sample feed</div></div><p>These details are demo data and should not be used as a real price or stock promise.</p><button class="sxlive-button primary" type="button" data-detail-add="${escapeHtml(p.id)}">Add to separate demo cart</button></div></div>`;
    if (typeof $('sxlive-detail-dialog').showModal === 'function') $('sxlive-detail-dialog').showModal();
    else showToast('Your browser does not support the product details dialog.');
  }
  function init() {
    $('sxlive-retry').addEventListener('click', loadProducts);
    $('sxlive-search').addEventListener('input', runSearch);
    $('sxlive-clear-search').addEventListener('click', () => { $('sxlive-search').value=''; runSearch(); $('sxlive-search').focus(); });
    $('sxlive-category').addEventListener('change', runSearch);
    $('sxlive-sort').addEventListener('change', runSearch);
    $('sxlive-prev').addEventListener('click', () => { state.page--; renderProducts(); window.scrollTo({top:$('sxlive-grid').getBoundingClientRect().top+window.scrollY-110,behavior:'smooth'}); });
    $('sxlive-next').addEventListener('click', () => { state.page++; renderProducts(); window.scrollTo({top:$('sxlive-grid').getBoundingClientRect().top+window.scrollY-110,behavior:'smooth'}); });
    $('sxlive-grid').addEventListener('click', e => {
      const button = e.target.closest('button[data-action]'); if (!button) return;
      const product = state.products.find(p => p.id === button.dataset.id); if (!product) return;
      if (button.dataset.action === 'details') openDetails(product.id);
      if (button.dataset.action === 'wishlist') toggleWishlist(product);
    });
    $('sxlive-dialog-close').addEventListener('click', () => $('sxlive-detail-dialog').close());
    $('sxlive-detail-dialog').addEventListener('click', e => { if (e.target === $('sxlive-detail-dialog')) $('sxlive-detail-dialog').close(); const b=e.target.closest('[data-detail-add]'); if(b){const p=state.products.find(item=>item.id===b.dataset.detailAdd);if(p)addToDemoCart(p);} });
    loadProducts();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
