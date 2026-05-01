/* ═══════════════════════════════════════════════════════════════
   FOODIEHUB - script.js
   Interactive Restaurant Landing Page
═══════════════════════════════════════════════════════════════ */

'use strict';

/* ─── 1. PRELOADER ──────────────────────────────────────────── */
window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;
  setTimeout(() => {
    preloader.classList.add('hidden');
    document.body.style.overflow = 'auto';
    // Trigger hero animations after preloader
    initScrollAnimations();
  }, 1600);
});

// Prevent scroll during preload
document.body.style.overflow = 'hidden';

/* ─── 2. ANNOUNCEMENT BAR ───────────────────────────────────── */
const annClose = document.getElementById('annClose');
const announcementBar = document.getElementById('announcementBar');

if (annClose) {
  annClose.addEventListener('click', () => {
    announcementBar.classList.add('hidden');
    // Adjust nav scroll padding
    document.documentElement.style.setProperty('--ann-height', '0px');
  });
}

/* ─── 3. NAVBAR ─────────────────────────────────────────────── */
const navbar    = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navMenu   = document.getElementById('navMenu');
const navLinks  = document.querySelectorAll('.nav-link');
const backToTop = document.getElementById('backToTop');

function handleNavScroll() {
  const scrollY = window.scrollY;

  // Sticky nav
  navbar.classList.toggle('scrolled', scrollY > 60);

  // Back to top
  if (backToTop) backToTop.classList.toggle('visible', scrollY > 500);

  // Active nav link
  const sections = document.querySelectorAll('section[id]');
  let current = '';

  sections.forEach(section => {
    const sTop = section.offsetTop - 120;
    if (scrollY >= sTop) current = section.getAttribute('id');
  });

  navLinks.forEach(link => {
    const href = link.getAttribute('href').replace('#', '');
    link.classList.toggle('active', href === current);
  });
}

window.addEventListener('scroll', handleNavScroll, { passive: true });

/* ─── 4. MOBILE MENU ────────────────────────────────────────── */
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navMenu.classList.toggle('open');
});

navLinks.forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navMenu.classList.remove('open');
  });
});

document.addEventListener('click', e => {
  if (!navbar.contains(e.target)) {
    hamburger.classList.remove('active');
    navMenu.classList.remove('open');
  }
});

/* ─── 5. BACK TO TOP ────────────────────────────────────────── */
if (backToTop) {
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ─── 6. CART STATE ─────────────────────────────────────────── */
let cart = JSON.parse(localStorage.getItem('fh_cart')) || [];

function saveCart() {
  localStorage.setItem('fh_cart', JSON.stringify(cart));
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

/* ─── 7. CART UI ─────────────────────────────────────────────── */
const cartCount    = document.getElementById('cartCount');
const cartSidebar  = document.getElementById('cartSidebar');
const cartOverlay  = document.getElementById('cartOverlay');
const cartItemsEl  = document.getElementById('cartItems');
const cartEmpty    = document.getElementById('cartEmpty');
const cartFooter   = document.getElementById('cartFooter');
const cartSubtotal = document.getElementById('cartSubtotal');
const cartTotalEl  = document.getElementById('cartTotal');
const cartBtn      = document.getElementById('cartBtn');
const cartClose    = document.getElementById('cartClose');
const clearCartBtn = document.getElementById('clearCart');

function openCart() {
  cartSidebar.classList.add('open');
  cartOverlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartSidebar.classList.remove('open');
  cartOverlay.classList.remove('active');
  document.body.style.overflow = '';
}

cartBtn?.addEventListener('click', openCart);
cartClose?.addEventListener('click', closeCart);
cartOverlay?.addEventListener('click', closeCart);

clearCartBtn?.addEventListener('click', () => {
  cart = [];
  saveCart();
  renderCart();
  showToast('🗑️ Cart cleared!');
});

function renderCart() {
  const count = getCartCount();
  const total = getCartTotal();

  // Update count badge
  if (cartCount) {
    cartCount.textContent = count;
    cartCount.style.animation = 'none';
    cartCount.offsetHeight;
    cartCount.style.animation = 'cartBounce 0.4s cubic-bezier(0.34,1.56,0.64,1)';
  }

  if (!cartItemsEl) return;

  if (cart.length === 0) {
    cartEmpty.style.display = 'flex';
    cartFooter.style.display = 'none';
    cartItemsEl.innerHTML = '';
    cartItemsEl.appendChild(cartEmpty);
    return;
  }

  cartEmpty.style.display = 'none';
  cartFooter.style.display = 'block';

  cartItemsEl.innerHTML = '';

  cart.forEach(item => {
    const itemEl = document.createElement('div');
    itemEl.className = 'cart-item';
    itemEl.innerHTML = `
      <div class="cart-item-emoji">${item.emoji}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
      </div>
      <div class="cart-item-qty">
        <button class="qty-btn" data-id="${item.id}" data-action="decrease">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" data-id="${item.id}" data-action="increase">+</button>
      </div>
      <button class="cart-item-remove" data-id="${item.id}" aria-label="Remove item">
        <i class="fas fa-trash-alt"></i>
      </button>
    `;
    cartItemsEl.appendChild(itemEl);
  });

  // Qty buttons
  cartItemsEl.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id     = btn.getAttribute('data-id');
      const action = btn.getAttribute('data-action');
      const item   = cart.find(i => i.id === id);
      if (!item) return;

      if (action === 'increase') {
        item.qty++;
      } else {
        item.qty--;
        if (item.qty <= 0) {
          cart = cart.filter(i => i.id !== id);
        }
      }
      saveCart();
      renderCart();
    });
  });

  // Remove buttons
  cartItemsEl.querySelectorAll('.cart-item-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      cart = cart.filter(i => i.id !== id);
      saveCart();
      renderCart();
      showToast('🗑️ Item removed from cart');
    });
  });

  // Totals
  if (cartSubtotal) cartSubtotal.textContent = `$${total.toFixed(2)}`;
  if (cartTotalEl)  cartTotalEl.textContent  = `$${total.toFixed(2)}`;
}

// Initial render
renderCart();

/* ─── 8. ADD TO CART ────────────────────────────────────────── */
function addToCart(name, price, emoji) {
  const id = name.toLowerCase().replace(/\s+/g, '-');
  const existing = cart.find(i => i.id === id);

  if (existing) {
    existing.qty++;
  } else {
    cart.push({ id, name, price: parseFloat(price), emoji, qty: 1 });
  }

  saveCart();
  renderCart();
  showToast(`${emoji} <strong>${name}</strong> added to cart!`);
}

// Attach to all "Add to Cart" buttons
document.querySelectorAll('.btn-add-cart').forEach(btn => {
  btn.addEventListener('click', function () {
    const name  = this.getAttribute('data-name');
    const price = this.getAttribute('data-price');
    const emoji = this.getAttribute('data-emoji');

    addToCart(name, price, emoji);

    // Button feedback
    const original = this.innerHTML;
    this.innerHTML  = '<i class="fas fa-check"></i> Added!';
    this.classList.add('added');
    this.disabled = true;

    setTimeout(() => {
      this.innerHTML  = original;
      this.classList.remove('added');
      this.disabled = false;
    }, 1500);
  });
});

/* ─── 9. WISHLIST TOGGLE ────────────────────────────────────── */
document.querySelectorAll('.dish-wishlist').forEach(btn => {
  btn.addEventListener('click', function () {
    const isActive = this.classList.toggle('active');
    const icon     = this.querySelector('i');
    icon.className = isActive ? 'fas fa-heart' : 'far fa-heart';
    showToast(isActive ? '❤️ Added to wishlist!' : '💔 Removed from wishlist');
  });
});

/* ─── 10. TOAST NOTIFICATION ────────────────────────────────── */
const toast    = document.getElementById('toast');
const toastMsg = document.getElementById('toastMsg');
let toastTimer = null;

function showToast(msg) {
  if (!toast) return;
  toastMsg.innerHTML = msg;
  toast.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

/* ─── 11. COUNTDOWN TIMER ───────────────────────────────────── */
const timerHours = document.getElementById('timerHours');
const timerMins  = document.getElementById('timerMins');
const timerSecs  = document.getElementById('timerSecs');

// Set end time to 8 hours from now
const endTime = new Date().getTime() + (8 * 60 * 60 * 1000);

function updateTimer() {
  const now  = new Date().getTime();
  const diff = endTime - now;

  if (diff <= 0) {
    if (timerHours) timerHours.textContent = '00';
    if (timerMins)  timerMins.textContent  = '00';
    if (timerSecs)  timerSecs.textContent  = '00';
    return;
  }

  const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const m = Math.floor((diff / (1000 * 60)) % 60);
  const s = Math.floor((diff / 1000) % 60);

  if (timerHours) timerHours.textContent = String(h).padStart(2, '0');
  if (timerMins)  timerMins.textContent  = String(m).padStart(2, '0');
  if (timerSecs)  timerSecs.textContent  = String(s).padStart(2, '0');
}

updateTimer();
setInterval(updateTimer, 1000);

/* ─── 12. SCROLL ANIMATIONS ─────────────────────────────────── */
function initScrollAnimations() {
  const aosElements = document.querySelectorAll('[data-aos]');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('aos-animate');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  aosElements.forEach(el => observer.observe(el));
}

// Also observe dish cards for stagger
const dishCards = document.querySelectorAll('.dish-card');
const dishObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => {
        entry.target.style.opacity   = '1';
        entry.target.style.transform = 'translateY(0)';
      }, i * 80);
      dishObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

dishCards.forEach(card => {
  card.style.opacity   = '0';
  card.style.transform = 'translateY(30px)';
  card.style.transition = 'opacity 0.6s ease, transform 0.6s cubic-bezier(0.16,1,0.3,1)';
  dishObserver.observe(card);
});

/* ─── 13. NAVBAR ACTIVE ON LOAD ─────────────────────────────── */
window.dispatchEvent(new Event('scroll'));

/* ─── 14. SMOOTH SCROLL ─────────────────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();

    const annH = announcementBar?.classList.contains('hidden') ? 0 : 48;
    const top  = target.offsetTop - 80 - annH;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ─── 15. CATEGORY CARDS HOVER ──────────────────────────────── */
document.querySelectorAll('.category-card').forEach(card => {
  card.addEventListener('mouseenter', function () {
    this.style.zIndex = '2';
  });
  card.addEventListener('mouseleave', function () {
    this.style.zIndex = '1';
  });
});

/* ─── 16. NEWSLETTER FORM ───────────────────────────────────── */
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', e => {
    e.preventDefault();
    const btn  = newsletterForm.querySelector('button');
    const orig = btn.innerHTML;

    btn.innerHTML  = '<i class="fas fa-check"></i> Subscribed!';
    btn.disabled   = true;
    btn.style.background = 'linear-gradient(135deg,#27ae60,#2ecc71)';

    showToast('🎉 Subscribed! Check your email for your 10% OFF code.');
    newsletterForm.reset();

    setTimeout(() => {
      btn.innerHTML = orig;
      btn.disabled  = false;
      btn.style.background = '';
    }, 4000);
  });
}

/* ─── 17. CHECKOUT BUTTON ───────────────────────────────────── */
document.querySelector('.checkout-btn')?.addEventListener('click', () => {
  if (cart.length === 0) {
    showToast('🛒 Your cart is empty!');
    return;
  }
  showToast('✅ Redirecting to checkout...');
  setTimeout(closeCart, 1000);
});

/* ─── 18. PARALLAX HERO ─────────────────────────────────────── */
const heroSection = document.querySelector('.hero');
window.addEventListener('scroll', () => {
  if (!heroSection) return;
  const scrolled = window.scrollY;
  if (scrolled < window.innerHeight) {
    const shapes = heroSection.querySelectorAll('.shape');
    shapes.forEach((s, i) => {
      const speed = 0.1 + i * 0.05;
      s.style.transform = `translateY(${scrolled * speed}px)`;
    });
  }
}, { passive: true });

/* ─── 19. STICKY NAV HIDE ON ANNOUNCEMENT CLOSE ────────────── */
function adjustNavTop() {
  const annH = announcementBar?.classList.contains('hidden') ? 0 : 48;
  navbar.style.top = annH + 'px';
}

// No sticky offset needed since navbar is position:sticky after announcement bar

/* ─── 20. RATING BAR ANIMATION ──────────────────────────────── */
const ratingBars = document.querySelectorAll('.rfill');
const ratingObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const width = entry.target.style.width;
      entry.target.style.width = '0';
      setTimeout(() => {
        entry.target.style.transition = 'width 1s ease';
        entry.target.style.width = width;
      }, 100);
      ratingObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

ratingBars.forEach(bar => ratingObserver.observe(bar));

/* ─── 21. CONSOLE BRANDING ───────────────────────────────────── */
console.log(
  '%c🍔 FoodieHub %c— Delicious Food, Delivered Fast!',
  'color:#e74c3c; font-size:18px; font-weight:900;',
  'color:#f7931e; font-size:14px; font-weight:600;'
);
console.log('%c Built with ❤️ | Order Now at FoodieHub.com', 'color:#888; font-size:11px;');