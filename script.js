const navLinks = Array.from(document.querySelectorAll('.main-nav a'));
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute('href')))
  .filter(Boolean);
const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
const searchInput = document.querySelector('#product-search');
const filterButtons = Array.from(document.querySelectorAll('.filter-button'));
const galleryStatus = document.querySelector('#gallery-status');
const backToTop = document.querySelector('.back-to-top');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let activeFilter = 'all';
let lastFocusedElement = null;

const normalize = (value) => value.toLowerCase().trim();

const WHATSAPP_NUMBER = '255757333359';
const WHATSAPP_BASE_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

// Shopping Cart Management
let cart = JSON.parse(localStorage.getItem('homestyles-cart')) || [];

const cartButton = document.querySelector('.cart-button');
const cartPanel = document.querySelector('.cart-panel');
const cartOverlay = document.querySelector('.cart-overlay');
const cartClose = document.querySelector('.cart-close');
const cartItemsContainer = document.querySelector('.cart-items');
const cartCount = document.querySelector('.cart-count');
const cartTotalPrice = document.querySelector('.cart-total-price');
const checkoutBtn = document.querySelector('.checkout-btn');
const continueShoppingBtn = document.querySelector('.continue-shopping-btn');

const updateCartUI = () => {
  cartCount.textContent = cart.length;
  cartItemsContainer.innerHTML = '';

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = '<div class="empty-cart"><p>Your cart is empty</p></div>';
    cartTotalPrice.textContent = 'TZS.0/=';
    checkoutBtn.disabled = true;
    return;
  }

  let total = 0;

  cart.forEach((item, index) => {
    const priceNum = parseInt(item.price.replace(/[^\d]/g, '')) || 0;
    total += priceNum;

    const cartItemEl = document.createElement('div');
    cartItemEl.className = 'cart-item';
    cartItemEl.innerHTML = `
      <div class="cart-item-details">
        <div class="cart-item-name">${item.code}</div>
        <div class="cart-item-price">${item.price}</div>
      </div>
      <button class="cart-item-remove" type="button" data-index="${index}">✕</button>
    `;

    const removeBtn = cartItemEl.querySelector('.cart-item-remove');
    removeBtn.addEventListener('click', () => {
      cart.splice(index, 1);
      localStorage.setItem('homestyles-cart', JSON.stringify(cart));
      updateCartUI();
    });

    cartItemsContainer.appendChild(cartItemEl);
  });

  cartTotalPrice.textContent = `TZS.${total.toLocaleString()}/=`;
  checkoutBtn.disabled = false;
};

const addToCart = (code, price, description) => {
  cart.push({ code, price, description });
  localStorage.setItem('homestyles-cart', JSON.stringify(cart));
  updateCartUI();
  cartPanel.classList.add('open');
  cartOverlay.classList.add('open');
};

cartButton.addEventListener('click', () => {
  cartPanel.classList.toggle('open');
  cartOverlay.classList.toggle('open');
});

cartClose.addEventListener('click', () => {
  cartPanel.classList.remove('open');
  cartOverlay.classList.remove('open');
});

cartOverlay.addEventListener('click', () => {
  cartPanel.classList.remove('open');
  cartOverlay.classList.remove('open');
});

continueShoppingBtn.addEventListener('click', () => {
  cartPanel.classList.remove('open');
  cartOverlay.classList.remove('open');
});

checkoutBtn.addEventListener('click', () => {
  if (cart.length === 0) return;

  let message = `Hi! I would like to order these lamps:\n\n`;
  let total = 0;

  cart.forEach((item) => {
    message += `📦 *${item.code}* - ${item.price}\n`;
    const priceNum = parseInt(item.price.replace(/[^\d]/g, '')) || 0;
    total += priceNum;
  });

  message += `\n💰 *Total: TZS.${total.toLocaleString()}/=*\n\nPlease confirm availability and provide delivery details.`;

  const encodedMessage = encodeURIComponent(message);
  window.open(`${WHATSAPP_BASE_URL}?text=${encodedMessage}`, '_blank');

  // Clear cart and close panel
  cart = [];
  localStorage.setItem('homestyles-cart', JSON.stringify(cart));
  cartPanel.classList.remove('open');
  cartOverlay.classList.remove('open');
  updateCartUI();
});

// Initialize cart UI
updateCartUI();

galleryItems.forEach((item) => {
  const image = item.querySelector('img');
  const code = item.querySelector('.lamp-code')?.textContent || 'lamp';
  const description = item.querySelector('.lamp-code')?.parentElement?.querySelector('p')?.textContent || '';
  const price = item.querySelector('.lamp-price')?.textContent || '';
  const imageSrc = image?.src || '';
  const text = item.textContent || '';
  const type = code.startsWith('RL') ? 'floor' : 'table';

  const formattedPrice = price.startsWith('TZS') ? price : `TZS.${price}`;

  item.dataset.type = type;
  item.dataset.search = normalize(`${code} ${text} ${type} lamp`);
  item.dataset.lampCode = code;
  item.dataset.lampPrice = formattedPrice;
  item.dataset.lampDescription = description;
  item.dataset.lampImage = imageSrc;
  
  // Update displayed price to include TZS. prefix
  const priceEl = item.querySelector('.lamp-price');
  if (priceEl) {
    priceEl.textContent = formattedPrice;
  }
  item.tabIndex = 0;
  item.setAttribute('role', 'button');
  item.setAttribute('aria-label', `View details for ${code}`);

  if (image) {
    image.loading = 'lazy';
    image.decoding = 'async';
  }

  const figcaption = item.querySelector('figcaption');
  if (figcaption) {
    const priceEl = item.querySelector('.lamp-price');

    if (priceEl) {
      const handleAddToCart = (event) => {
        event.stopPropagation();
        addToCart(code, formattedPrice, description);
      };

      priceEl.classList.add('price-link');
      priceEl.setAttribute('role', 'button');
      priceEl.setAttribute('tabindex', '0');
      priceEl.setAttribute('aria-label', `Add ${code} to cart`);
      priceEl.addEventListener('click', handleAddToCart);
      priceEl.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          handleAddToCart(event);
        }
      });
    }
  }
});

const updateActiveNav = () => {
  if (!sections.length) return;

  const current = sections.reduce((active, section) => {
    const top = section.getBoundingClientRect().top;
    return top <= 140 ? section : active;
  }, sections[0]);

  navLinks.forEach((link) => {
    link.classList.toggle('active', link.getAttribute('href') === `#${current?.id}`);
  });
};

const updateFilterButtons = () => {
  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === activeFilter;
    button.classList.toggle('active', isActive);
    button.setAttribute('aria-pressed', String(isActive));
  });
};

const applyFilters = () => {
  const query = normalize(searchInput?.value || '');
  let visibleCount = 0;

  galleryItems.forEach((item) => {
    const matchesType = activeFilter === 'all' || item.dataset.type === activeFilter;
    const matchesQuery = !query || item.dataset.search.includes(query);
    const isVisible = matchesType && matchesQuery;

    item.hidden = !isVisible;
    if (isVisible) visibleCount += 1;
  });

  const productWord = visibleCount === 1 ? 'product' : 'products';
  if (galleryStatus) {
    galleryStatus.textContent = `Showing ${visibleCount} ${productWord}.`;
  }
};

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter || 'all';
    updateFilterButtons();
    applyFilters();
  });
});

searchInput?.addEventListener('input', applyFilters);

const updateScrollControls = () => {
  updateActiveNav();
  backToTop?.classList.toggle('show', window.scrollY > 520);
};

backToTop?.addEventListener('click', () => {
  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
  });
});

window.addEventListener('scroll', updateScrollControls, { passive: true });
window.addEventListener('load', () => {
  updateActiveNav();
  updateFilterButtons();
  applyFilters();
});
