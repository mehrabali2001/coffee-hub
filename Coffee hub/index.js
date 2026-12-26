/**
 * Brew Haha Coffeehouse - Unified Modern & Secure Script
 * Implements safe DOM manipulation, XSS protection, Cart Management,
 * Form Validation, and BrewAI Smart Barista Assistant & Coffee Matchmaker.
 */

// ==========================================
// 1. SECURITY UTILITIES & XSS PREVENTION
// ==========================================
const Security = {
  escapeHTML(str) {
    if (typeof str !== 'string') return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  isValidEmail(email) {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(String(email).trim());
  },

  isValidPhone(phone) {
    const cleaned = String(phone).replace(/[\s\-\(\)\+]/g, '');
    return cleaned.length >= 7 && /^\d+$/.test(cleaned);
  },

  sanitizeInput(input) {
    if (!input) return '';
    return String(input).trim().replace(/[<>]/g, '');
  }
};

// ==========================================
// 2. TOAST NOTIFICATION SYSTEM
// ==========================================
const BrewToast = {
  container: null,

  init() {
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      document.body.appendChild(this.container);
    }
  },

  show(message, type = 'success', duration = 3500) {
    this.init();

    const toast = document.createElement('div');
    toast.className = `brew-toast toast-${type}`;
    
    const icon = document.createElement('i');
    if (type === 'success') {
      icon.className = 'fa-solid fa-circle-check text-success';
    } else if (type === 'error') {
      icon.className = 'fa-solid fa-circle-exclamation text-danger';
    } else {
      icon.className = 'fa-solid fa-circle-info text-info';
    }

    const textSpan = document.createElement('span');
    textSpan.textContent = message;

    toast.appendChild(icon);
    toast.appendChild(textSpan);
    this.container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(-30px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, duration);
  }
};

// ==========================================
// 3. CART SYSTEM (PERSISTENT & SECURE)
// ==========================================
const Cart = {
  items: [],
  STORAGE_KEY: 'brewhaha_cart_data',

  init() {
    this.loadFromStorage();
    this.renderCartUI();
    this.bindEvents();
  },

  loadFromStorage() {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          this.items = parsed.filter(item => 
            item && 
            typeof item.title === 'string' && 
            typeof item.price === 'number' && 
            item.price > 0 &&
            typeof item.quantity === 'number' && 
            item.quantity > 0
          );
        }
      }
    } catch (e) {
      console.warn('Could not load cart from storage', e);
      this.items = [];
    }
  },

  saveToStorage() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.items));
    } catch (e) {
      console.warn('Could not save cart to storage', e);
    }
  },

  addItem(title, price, imgSrc, category = 'General') {
    const cleanTitle = Security.sanitizeInput(title);
    const numPrice = parseFloat(String(price).replace(/[^0-9.]/g, '')) || 0;
    const cleanImg = Security.sanitizeInput(imgSrc) || 'image/coffe-cup.png';

    if (!cleanTitle || numPrice <= 0) {
      BrewToast.show('Invalid product data.', 'error');
      return;
    }

    const existingIndex = this.items.findIndex(item => item.title === cleanTitle);
    if (existingIndex > -1) {
      this.items[existingIndex].quantity += 1;
    } else {
      this.items.push({
        id: 'item_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        title: cleanTitle,
        price: numPrice,
        imgSrc: cleanImg,
        category: category,
        quantity: 1
      });
    }

    this.saveToStorage();
    this.renderCartUI();
    BrewToast.show(`Added "${cleanTitle}" to your cart!`, 'success');
  },

  updateQuantity(id, newQty) {
    const item = this.items.find(it => it.id === id || it.title === id);
    if (item) {
      const qty = parseInt(newQty, 10);
      if (qty <= 0) {
        this.removeItem(id);
      } else {
        item.quantity = qty;
        this.saveToStorage();
        this.renderCartUI();
      }
    }
  },

  removeItem(id) {
    const item = this.items.find(it => it.id === id || it.title === id);
    const itemTitle = item ? item.title : 'Item';
    this.items = this.items.filter(it => it.id !== id && it.title !== id);
    this.saveToStorage();
    this.renderCartUI();
    BrewToast.show(`Removed "${itemTitle}" from cart.`, 'info');
  },

  getTotalCount() {
    return this.items.reduce((total, item) => total + (item.quantity || 1), 0);
  },

  getTotalPrice() {
    return this.items.reduce((total, item) => total + (item.price * (item.quantity || 1)), 0);
  },

  renderCartUI() {
    const totalCount = this.getTotalCount();
    const totalPrice = this.getTotalPrice();

    document.querySelectorAll('.cart-count, .floating-cart-badge').forEach(badge => {
      badge.textContent = totalCount;
      badge.style.display = totalCount > 0 ? 'flex' : 'none';
    });

    document.querySelectorAll('.total-price, .cart-total-display').forEach(el => {
      el.textContent = `₹${totalPrice.toFixed(2)}`;
    });

    const drawerBody = document.querySelector('.cart-drawer-body, .cart-content');
    if (drawerBody) {
      drawerBody.innerHTML = '';

      if (this.items.length === 0) {
        const emptyMsg = document.createElement('div');
        emptyMsg.className = 'text-center py-5 text-muted';
        emptyMsg.innerHTML = `
          <i class="fa-solid fa-mug-hot fa-3x mb-3 text-secondary"></i>
          <p class="mb-0 fw-semibold">Your cart is empty</p>
          <small>Add freshly roasted coffee or treats!</small>
        `;
        drawerBody.appendChild(emptyMsg);
        return;
      }

      this.items.forEach(item => {
        const row = document.createElement('div');
        row.className = 'cart-item-row';

        const img = document.createElement('img');
        img.className = 'cart-item-img';
        img.src = item.imgSrc;
        img.alt = item.title;
        img.onerror = function() { this.src = 'image/coffe-cup.png'; };

        const info = document.createElement('div');
        info.className = 'cart-item-info';

        const title = document.createElement('div');
        title.className = 'cart-item-title';
        title.textContent = item.title;

        const price = document.createElement('div');
        price.className = 'cart-item-price';
        price.textContent = `₹${(item.price * item.quantity).toFixed(2)}`;

        const qtyWrap = document.createElement('div');
        qtyWrap.className = 'cart-item-qty-wrap';

        const minusBtn = document.createElement('button');
        minusBtn.type = 'button';
        minusBtn.className = 'cart-qty-btn';
        minusBtn.textContent = '-';
        minusBtn.onclick = () => Cart.updateQuantity(item.id, item.quantity - 1);

        const qtySpan = document.createElement('span');
        qtySpan.className = 'cart-item-qty';
        qtySpan.textContent = item.quantity;

        const plusBtn = document.createElement('button');
        plusBtn.type = 'button';
        plusBtn.className = 'cart-qty-btn';
        plusBtn.textContent = '+';
        plusBtn.onclick = () => Cart.updateQuantity(item.id, item.quantity + 1);

        qtyWrap.appendChild(minusBtn);
        qtyWrap.appendChild(qtySpan);
        qtyWrap.appendChild(plusBtn);

        info.appendChild(title);
        info.appendChild(price);
        info.appendChild(qtyWrap);

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'btn btn-link cart-item-remove p-0';
        removeBtn.innerHTML = '<i class="fa-solid fa-trash-can"></i>';
        removeBtn.onclick = () => Cart.removeItem(item.id);

        row.appendChild(img);
        row.appendChild(info);
        row.appendChild(removeBtn);

        drawerBody.appendChild(row);
      });
    }
  },

  bindEvents() {
    document.querySelectorAll('.open-cart-btn, #cart-icon, .floating-cart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const drawer = document.querySelector('.cart-drawer');
        const overlay = document.querySelector('.cart-drawer-overlay');
        if (drawer) drawer.classList.add('active');
        if (overlay) overlay.classList.add('active');
      });
    });

    document.querySelectorAll('.cart-drawer-close, .cart-drawer-overlay, #cart-close').forEach(btn => {
      btn.addEventListener('click', () => {
        const drawer = document.querySelector('.cart-drawer');
        const overlay = document.querySelector('.cart-drawer-overlay');
        if (drawer) drawer.classList.remove('active');
        if (overlay) overlay.classList.remove('active');
      });
    });

    document.querySelectorAll('.btn-add-cart, .add-cart, [data-action="add-to-cart"]').forEach(btn => {
      btn.addEventListener('click', function(e) {
        e.preventDefault();
        const card = this.closest('.product-card, .food-box, .menu-item');
        if (card) {
          const title = card.querySelector('.product-title, .food-title, h2, h3, h4')?.textContent || 'Special Coffee';
          const priceText = card.querySelector('.product-price, .food-price, .price')?.textContent || '150';
          const imgEl = card.querySelector('img');
          const imgSrc = imgEl ? imgEl.getAttribute('src') : 'image/coffe-cup.png';
          
          Cart.addItem(title, priceText, imgSrc);
        }
      });
    });
  }
};

// ==========================================
// 4. BREWAI - SMART BARISTA AI ASSISTANT
// ==========================================
const BrewAI = {
  chatWindow: null,
  bodyEl: null,
  inputEl: null,

  init() {
    this.createWidget();
    this.bindEvents();
  },

  createWidget() {
    // Trigger Button
    const trigger = document.createElement('div');
    trigger.className = 'ai-barista-trigger';
    trigger.id = 'ai-trigger-btn';
    trigger.innerHTML = `
      <span class="ai-pulse-dot"></span>
      <i class="fa-solid fa-wand-magic-sparkles"></i>
      <span class="fw-bold">Ask BrewAI</span>
    `;
    document.body.appendChild(trigger);

    // Chat Window
    const win = document.createElement('div');
    win.className = 'ai-chat-window';
    win.id = 'ai-chat-window';
    win.innerHTML = `
      <div class="ai-chat-header">
        <div class="d-flex align-items-center gap-2">
          <div class="header-icon-circle bg-warning text-dark" style="width:34px; height:34px; font-size:0.9rem;">
            <i class="fa-solid fa-robot"></i>
          </div>
          <div>
            <strong class="d-block text-white" style="font-size:0.95rem;">BrewAI Barista</strong>
            <small class="text-warning" style="font-size:0.75rem;"><i class="fa-solid fa-sparkles me-1"></i> AI Smart Coffee Concierge</small>
          </div>
        </div>
        <button class="btn btn-sm text-white-50 p-0" id="ai-chat-close"><i class="fa-solid fa-xmark fs-5"></i></button>
      </div>

      <div class="ai-chat-body" id="ai-chat-body">
        <div class="ai-msg bot">
          👋 Hello! I'm <strong>BrewAI</strong>, your personal AI Barista at Brew Haha. Tell me your mood, favorite flavors, or ask me for coffee pairings!
        </div>
      </div>

      <div class="ai-chip-suggestions">
        <span class="ai-chip" data-prompt="I need strong coffee for energy">⚡ High Energy</span>
        <span class="ai-chip" data-prompt="What sweet drink do you recommend?">🍫 Sweet & Creamy</span>
        <span class="ai-chip" data-prompt="What vegan oat milk options do you have?">🌱 Vegan & Oat Milk</span>
        <span class="ai-chip" data-prompt="What pastries pair best with cappuccino?">🥐 Pastry Pairing</span>
      </div>

      <div class="ai-chat-footer">
        <input type="text" class="ai-chat-input" id="ai-input-text" placeholder="Ask about drinks, beans, catering..." />
        <button class="btn btn-warning rounded-circle px-3 py-2" id="ai-send-btn"><i class="fa-solid fa-paper-plane"></i></button>
      </div>
    `;
    document.body.appendChild(win);

    this.chatWindow = win;
    this.bodyEl = win.querySelector('#ai-chat-body');
    this.inputEl = win.querySelector('#ai-input-text');
  },

  bindEvents() {
    const trigger = document.getElementById('ai-trigger-btn');
    const closeBtn = document.getElementById('ai-chat-close');
    const sendBtn = document.getElementById('ai-send-btn');

    trigger.addEventListener('click', () => {
      this.chatWindow.classList.toggle('active');
    });

    closeBtn.addEventListener('click', () => {
      this.chatWindow.classList.remove('active');
    });

    sendBtn.addEventListener('click', () => this.handleUserMessage());
    this.inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.handleUserMessage();
    });

    // Chip clicks
    this.chatWindow.querySelectorAll('.ai-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const text = chip.getAttribute('data-prompt');
        this.inputEl.value = text;
        this.handleUserMessage();
      });
    });
  },

  handleUserMessage() {
    const query = this.inputEl.value.trim();
    if (!query) return;

    // Append User Message safely
    this.appendMessage(query, 'user');
    this.inputEl.value = '';

    // Show Typing indicator
    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'ai-msg bot text-muted';
    typingIndicator.id = 'ai-typing-indicator';
    typingIndicator.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin me-2 text-warning"></i> Barista is crafting your answer...';
    this.bodyEl.appendChild(typingIndicator);
    this.bodyEl.scrollTop = this.bodyEl.scrollHeight;

    setTimeout(() => {
      if (typingIndicator.parentNode) typingIndicator.parentNode.removeChild(typingIndicator);
      const responseObj = this.generateResponse(query);
      this.appendBotResponse(responseObj);
    }, 700);
  },

  appendMessage(text, type) {
    const msg = document.createElement('div');
    msg.className = `ai-msg ${type}`;
    msg.textContent = text;
    this.bodyEl.appendChild(msg);
    this.bodyEl.scrollTop = this.bodyEl.scrollHeight;
  },

  appendBotResponse(responseObj) {
    const msg = document.createElement('div');
    msg.className = 'ai-msg bot';
    msg.innerHTML = responseObj.text;

    if (responseObj.recommendation) {
      const rec = responseObj.recommendation;
      const recBox = document.createElement('div');
      recBox.className = 'mt-2 p-2 bg-dark rounded border border-warning d-flex align-items-center justify-content-between gap-2';
      recBox.innerHTML = `
        <div class="d-flex align-items-center gap-2">
          <img src="${rec.img}" style="width:38px; height:38px; object-fit:cover; border-radius:6px;" onerror="this.src='image/coffe-cup.png'">
          <div>
            <div class="fw-bold text-white small">${rec.title}</div>
            <div class="text-warning small">₹${rec.price}</div>
          </div>
        </div>
      `;

      const addBtn = document.createElement('button');
      addBtn.className = 'btn btn-sm btn-warning fw-bold py-1 px-2';
      addBtn.innerHTML = '<i class="fa-solid fa-plus me-1"></i> Add';
      addBtn.onclick = () => {
        Cart.addItem(rec.title, rec.price, rec.img);
      };

      recBox.appendChild(addBtn);
      msg.appendChild(recBox);
    }

    this.bodyEl.appendChild(msg);
    this.bodyEl.scrollTop = this.bodyEl.scrollHeight;
  },

  generateResponse(query) {
    const q = query.toLowerCase();

    // 1. High energy / tired / morning
    if (q.includes('energy') || q.includes('tired') || q.includes('strong') || q.includes('wake') || q.includes('black eye')) {
      return {
        text: "⚡ Need a serious focus boost? I recommend our <strong>Nitro Cold Brew</strong> or the bold <strong>Black Eye Roast</strong> with double espresso shots!",
        recommendation: { title: "Signature Cold Brew", price: 115, img: "image/c14.jpeg" }
      };
    }

    // 2. Sweet / chocolate / dessert
    if (q.includes('sweet') || q.includes('chocolate') || q.includes('dessert') || q.includes('sugar') || q.includes('treat')) {
      return {
        text: "🍫 For sweet lovers, our <strong>Reese Peanut Butter Cupcake</strong> or <strong>Nutella & Strawberry Crepe</strong> is pure heaven with a hot Vanilla Latte!",
        recommendation: { title: "Reese Peanut Butter Cupcake", price: 180, img: "image/reese-cupcake.png" }
      };
    }

    // 3. Vegan / Oat milk / dietary
    if (q.includes('vegan') || q.includes('oat') || q.includes('almond') || q.includes('dairy free') || q.includes('gluten')) {
      return {
        text: "🌱 We offer premium <strong>Barista Oat Milk</strong> & <strong>Almond Milk</strong>! Try our Ceremonial Matcha Latte or Artisan Cortado with Oat Milk.",
        recommendation: { title: "Ceremonial Matcha", price: 140, img: "image/ep1.jpeg" }
      };
    }

    // 4. Pastry Pairing
    if (q.includes('pairing') || q.includes('pastry') || q.includes('croissant') || q.includes('muffin') || q.includes('bakery')) {
      return {
        text: "🥐 The buttery layers of our <strong>Flaky French Croissant</strong> pair exquisitely with the velvety micro-foam of a <strong>Classic Cappuccino</strong>!",
        recommendation: { title: "Flaky Butter Croissant", price: 145, img: "image/b2.jpeg" }
      };
    }

    // 5. Catering / Trailer / Hours / Location
    if (q.includes('catering') || q.includes('trailer') || q.includes('event') || q.includes('wedding')) {
      return {
        text: "🚚 We have a complete <strong>Mobile Coffee Trailer on Wheels</strong> and 1-Gallon office brew boxes! You can check our <a href='trailer.html' class='text-warning text-decoration-underline'>Trailer Booking</a> page or call <strong>+91 9006847338</strong>."
      };
    }

    // 6. Location / hours
    if (q.includes('location') || q.includes('where') || q.includes('address') || q.includes('time') || q.includes('hour')) {
      return {
        text: "📍 We are located at <strong>Sohna Road 13245, Overland Park, KS</strong>. Open Mon-Thu (7AM-7PM) and Fri-Sun (7AM-5PM). Free gigabit Wi-Fi & parking!"
      };
    }

    // Default Fallback
    return {
      text: "☕ Great taste! I highly recommend our award-winning <strong>Classic Cappuccino</strong> roasted fresh on-site every morning. Would you like me to add it to your order?",
      recommendation: { title: "Cappuccino Velvet", price: 205, img: "image/ep2.webp" }
    };
  }
};

// ==========================================
// 5. AI COFFEE MATCHMAKER QUIZ
// ==========================================
const CoffeeMatchmaker = {
  selectedMood: 'focused',
  selectedRoast: 'medium',
  selectedMilk: 'oat',

  init() {
    const container = document.getElementById('ai-matchmaker-container');
    if (!container) return;

    // Bind option selections
    container.querySelectorAll('[data-quiz-type]').forEach(btn => {
      btn.addEventListener('click', function() {
        const type = this.getAttribute('data-quiz-type');
        const val = this.getAttribute('data-quiz-val');
        
        container.querySelectorAll(`[data-quiz-type="${type}"]`).forEach(b => b.classList.remove('selected'));
        this.classList.add('selected');

        if (type === 'mood') CoffeeMatchmaker.selectedMood = val;
        if (type === 'roast') CoffeeMatchmaker.selectedRoast = val;
        if (type === 'milk') CoffeeMatchmaker.selectedMilk = val;
      });
    });

    const generateBtn = document.getElementById('ai-generate-match-btn');
    if (generateBtn) {
      generateBtn.addEventListener('click', () => this.runAIAnalysis());
    }
  },

  runAIAnalysis() {
    const resultBox = document.getElementById('ai-match-result');
    const loadingBox = document.getElementById('ai-match-loading');
    if (!resultBox || !loadingBox) return;

    loadingBox.style.display = 'block';
    resultBox.style.display = 'none';

    setTimeout(() => {
      loadingBox.style.display = 'none';
      resultBox.style.display = 'block';

      let title = "Nitro Cold Brew with Vanilla Cream";
      let price = 155;
      let img = "image/c14.jpeg";
      let desc = "Silky low-acidity 24h cold brew balanced with creamy oat milk notes.";
      let score = 98;

      if (this.selectedMood === 'sweet') {
        title = "Caramel Velvet Cappuccino";
        price = 220;
        img = "image/ep2.webp";
        desc = "Double espresso infused with house-made caramel and velvety foam.";
        score = 99;
      } else if (this.selectedRoast === 'dark') {
        title = "Artisan Black Eye Roast";
        price = 205;
        img = "image/c12.jpeg";
        desc = "Bold dark French roast charged with a double shot of single-origin espresso.";
        score = 97;
      } else if (this.selectedMood === 'relaxed') {
        title = "Ceremonial Matcha Latte";
        price = 140;
        img = "image/ep1.jpeg";
        desc = "Calming Japanese stone-ground green tea whisked with creamy steamed milk.";
        score = 96;
      }

      document.getElementById('ai-result-score').textContent = `${score}% AI Match`;
      document.getElementById('ai-result-title').textContent = title;
      document.getElementById('ai-result-desc').textContent = desc;
      document.getElementById('ai-result-price').textContent = `₹${price}`;
      document.getElementById('ai-result-img').src = img;

      const addBtn = document.getElementById('ai-result-add-btn');
      addBtn.onclick = () => {
        Cart.addItem(title, price, img);
      };
    }, 1200);
  }
};

// ==========================================
// 6. FORM HANDLING & VALIDATION
// ==========================================
const Forms = {
  init() {
    document.querySelectorAll('form').forEach(form => {
      if (form.id === 'checkout-main-form') return;

      form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        let isValid = true;
        const requiredInputs = form.querySelectorAll('[required]');
        
        requiredInputs.forEach(input => {
          input.classList.remove('is-invalid');
          const val = input.value.trim();
          
          if (!val) {
            isValid = false;
            input.classList.add('is-invalid');
          } else if (input.type === 'email' && !Security.isValidEmail(val)) {
            isValid = false;
            input.classList.add('is-invalid');
          } else if (input.type === 'tel' && !Security.isValidPhone(val)) {
            isValid = false;
            input.classList.add('is-invalid');
          }
        });

        if (!isValid) {
          BrewToast.show('Please fill in all required fields properly.', 'error');
          return;
        }

        const submitBtn = form.querySelector('[type="submit"], button.btn-brew');
        const originalText = submitBtn ? submitBtn.innerHTML : 'Submit';
        
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-2"></i> Submitting...';
        }

        setTimeout(() => {
          BrewToast.show('Thank you! Your request has been submitted safely.', 'success');
          form.reset();
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
          }
        }, 800);
      });
    });
  }
};

// ==========================================
// 7. SEARCH & FILTERING (FOR ORDER/MENU PAGES)
// ==========================================
const MenuSearch = {
  init() {
    const searchInput = document.querySelector('#menu-search-input');
    const categoryTabs = document.querySelectorAll('.menu-category-tab');

    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        const query = Security.sanitizeInput(e.target.value).toLowerCase();
        const cards = document.querySelectorAll('.product-card, .food-box');
        
        cards.forEach(card => {
          const title = (card.querySelector('.product-title, .food-title, h2, h3, h4')?.textContent || '').toLowerCase();
          const desc = (card.querySelector('.product-desc, p')?.textContent || '').toLowerCase();
          
          if (title.includes(query) || desc.includes(query)) {
            card.style.display = '';
          } else {
            card.style.display = 'none';
          }
        });
      });
    }

    if (categoryTabs.length > 0) {
      categoryTabs.forEach(tab => {
        tab.addEventListener('click', function(e) {
          e.preventDefault();
          categoryTabs.forEach(t => t.classList.remove('active'));
          this.classList.add('active');

          const category = this.getAttribute('data-category');
          const sections = document.querySelectorAll('[data-menu-section]');

          if (!category || category === 'all') {
            sections.forEach(sec => sec.style.display = '');
          } else {
            sections.forEach(sec => {
              if (sec.getAttribute('data-menu-section') === category) {
                sec.style.display = '';
              } else {
                sec.style.display = 'none';
              }
            });
          }
        });
      });
    }
  }
};

// ==========================================
// 8. MAGICAL COFFEE INTRO SYSTEM
// ==========================================
const MagicalIntro = {
  container: null,
  canvas: null,
  ctx: null,
  animationFrameId: null,
  particles: [],
  isMuted: false,
  audioCtx: null,
  progress: 0,
  progressInterval: null,
  hasEntered: false,

  statusMessages: [
    { threshold: 0, text: '✨ Handpicking rare golden Arabica beans...', icon: 'fa-wand-magic-sparkles' },
    { threshold: 28, text: '🔥 Roasting beans to golden perfection...', icon: 'fa-fire-flame-curved' },
    { threshold: 58, text: '☕ Extracting velvety artisanal crema...', icon: 'fa-mug-hot' },
    { threshold: 88, text: '🌟 Enchanting aroma ready. Welcome!', icon: 'fa-sparkles' }
  ],

  init() {
    // Check if user already skipped or if this is a fresh visit
    this.createDOM();
    this.initCanvas();
    this.initSound();
    this.bindEvents();
    this.startBrewingSequence();
  },

  createDOM() {
    let existing = document.getElementById('magical-coffee-intro');
    if (existing) {
      this.container = existing;
      return;
    }

    const introHTML = `
      <div id="magical-coffee-intro" role="dialog" aria-modal="true" aria-label="Welcome to Coffee Hub">
        <canvas id="intro-magic-canvas"></canvas>
        
        <!-- Ambient Glowing Background Orbs -->
        <div class="intro-glow-orb intro-glow-orb-1"></div>
        <div class="intro-glow-orb intro-glow-orb-2"></div>
        <div class="intro-glow-orb intro-glow-orb-3"></div>

        <!-- Top Utility Controls -->
        <div class="intro-top-controls">
          <button class="intro-ctrl-btn" id="intro-sound-toggle" title="Toggle Magical Sound">
            <i class="fa-solid fa-volume-high"></i> <span>Sound</span>
          </button>
          <button class="intro-ctrl-btn" id="intro-skip-btn" title="Skip to Website">
            <span>Skip</span> <i class="fa-solid fa-forward-step"></i>
          </button>
        </div>

        <!-- Main Centered Experience -->
        <div class="intro-content-wrap">
          <!-- Central Magical Coffee Portal -->
          <div class="intro-portal-stage">
            <div class="intro-celestial-ring intro-ring-outer"></div>
            <div class="intro-celestial-ring intro-ring-inner"></div>
            
            <div class="intro-cup-wrapper">
              <div class="intro-steam-container">
                <div class="intro-steam-wisp"></div>
                <div class="intro-steam-wisp"></div>
                <div class="intro-steam-wisp"></div>
              </div>
              <i class="fa-solid fa-mug-saucer intro-cup-icon"></i>
            </div>
          </div>

          <!-- Magical Badge Pill -->
          <div class="intro-magical-badge">
            <i class="fa-solid fa-wand-magic-sparkles"></i> Welcome to Coffee Hub
          </div>

          <!-- Glowing Headings -->
          <h1 class="intro-main-title">Crafting Pure Magic</h1>
          <p class="intro-subtitle">
            Where artisanal small-batch beans, enchanting aromas, and warm cozy vibes meet.
          </p>

          <!-- Dynamic Status Bar & Flavor Ticker -->
          <div class="intro-status-box">
            <div class="intro-status-ticker" id="intro-status-ticker">
              <i class="fa-solid fa-wand-magic-sparkles text-warning"></i>
              <span id="intro-status-text">Selecting exquisite beans...</span>
            </div>
            <div class="intro-progress-track">
              <div class="intro-progress-fill" id="intro-progress-fill"></div>
            </div>
            <div class="intro-progress-info">
              <span>Brewing Alchemy</span>
              <span id="intro-progress-percent">0%</span>
            </div>
          </div>

          <!-- Action CTA -->
          <button class="intro-action-btn" id="intro-enter-btn">
            <span>Enter The Realm</span>
            <i class="fa-solid fa-arrow-right btn-arrow-icon"></i>
          </button>
        </div>
      </div>
    `;

    const wrapper = document.createElement('div');
    wrapper.innerHTML = introHTML;
    this.container = wrapper.firstElementChild;
    document.body.prepend(this.container);
  },

  initCanvas() {
    this.canvas = document.getElementById('intro-magic-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');

    const resize = () => {
      if (!this.canvas) return;
      this.canvas.width = window.innerWidth;
      this.canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resize);
    resize();

    // Generate Magical Particles & Floating Coffee Beans
    this.particles = [];
    const count = window.innerWidth < 768 ? 40 : 80;
    
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        radius: Math.random() * 2.5 + 0.8,
        speedX: (Math.random() - 0.5) * 0.6,
        speedY: -Math.random() * 0.9 - 0.2, // Float upwards like steam/sparks
        opacity: Math.random() * 0.8 + 0.2,
        pulseSpeed: Math.random() * 0.03 + 0.01,
        color: ['#dfb15b', '#c78a48', '#ffffff', '#e67e22', '#f5e9dc'][Math.floor(Math.random() * 5)],
        isBean: Math.random() > 0.85, // Some particles are floating bean shapes
        angle: Math.random() * Math.PI * 2,
        angularSpeed: (Math.random() - 0.5) * 0.02
      });
    }

    this.animateParticles();
  },

  animateParticles() {
    if (!this.ctx || !this.canvas || this.hasEntered) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (let p of this.particles) {
      p.x += p.speedX;
      p.y += p.speedY;
      p.opacity += Math.sin(Date.now() * p.pulseSpeed) * 0.015;
      p.angle += p.angularSpeed;

      // Wrap around edges
      if (p.y < -20) {
        p.y = this.canvas.height + 10;
        p.x = Math.random() * this.canvas.width;
      }
      if (p.x < -20) p.x = this.canvas.width + 10;
      if (p.x > this.canvas.width + 20) p.x = -10;

      const currentOpacity = Math.max(0.1, Math.min(0.9, p.opacity));

      this.ctx.save();
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.angle);

      if (p.isBean) {
        // Draw miniature glowing coffee bean
        this.ctx.fillStyle = `rgba(223, 177, 91, ${currentOpacity * 0.85})`;
        this.ctx.shadowColor = '#dfb15b';
        this.ctx.shadowBlur = 8;
        this.ctx.beginPath();
        this.ctx.ellipse(0, 0, p.radius * 2.2, p.radius * 1.4, 0, 0, Math.PI * 2);
        this.ctx.fill();

        // Bean center crease
        this.ctx.strokeStyle = `rgba(35, 20, 10, ${currentOpacity})`;
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.moveTo(0, -p.radius * 1.1);
        this.ctx.quadraticCurveTo(p.radius * 0.4, 0, 0, p.radius * 1.1);
        this.ctx.stroke();
      } else {
        // Draw sparkling star / glow orb
        this.ctx.fillStyle = p.color;
        this.ctx.globalAlpha = currentOpacity;
        this.ctx.shadowColor = p.color;
        this.ctx.shadowBlur = p.radius * 4;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        this.ctx.fill();
      }

      this.ctx.restore();
    }

    this.animationFrameId = requestAnimationFrame(() => this.animateParticles());
  },

  initSound() {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    } catch (e) {
      console.warn('Web Audio API not supported', e);
    }
  },

  playMagicalChime() {
    if (this.isMuted || !this.audioCtx) return;
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }

    try {
      const now = this.audioCtx.currentTime;
      // Warm magical pentatonic chord notes (C5, E5, G5, B5, C6)
      const frequencies = [523.25, 659.25, 783.99, 987.77, 1046.50];

      frequencies.forEach((freq, idx) => {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.08);

        gain.gain.setValueAtTime(0, now + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.08, now + idx * 0.08 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.08 + 1.6);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start(now + idx * 0.08);
        osc.stop(now + idx * 0.08 + 1.7);
      });
    } catch (e) {
      // Audio error suppressed gracefully
    }
  },

  startBrewingSequence() {
    this.progress = 0;
    this.hasEntered = false;

    const fillElem = document.getElementById('intro-progress-fill');
    const percentElem = document.getElementById('intro-progress-percent');
    const statusTextElem = document.getElementById('intro-status-text');
    const tickerElem = document.getElementById('intro-status-ticker');

    const totalDuration = 3200; // 3.2 seconds duration for smooth magical brew
    const intervalTime = 40;
    const increment = 100 / (totalDuration / intervalTime);

    if (this.progressInterval) clearInterval(this.progressInterval);

    this.progressInterval = setInterval(() => {
      this.progress += increment;

      if (this.progress >= 100) {
        this.progress = 100;
        clearInterval(this.progressInterval);

        if (fillElem) fillElem.style.width = '100%';
        if (percentElem) percentElem.textContent = '100%';
        if (statusTextElem) statusTextElem.textContent = '✨ Welcome to Coffee Hub!';

        // Automatic smooth reveal after brief moment at 100%
        setTimeout(() => {
          if (!this.hasEntered) {
            this.enterWebsite();
          }
        }, 600);
      } else {
        if (fillElem) fillElem.style.width = `${Math.floor(this.progress)}%`;
        if (percentElem) percentElem.textContent = `${Math.floor(this.progress)}%`;

        // Update status stage messages
        const currentStage = [...this.statusMessages]
          .reverse()
          .find(msg => this.progress >= msg.threshold);

        if (currentStage && statusTextElem && statusTextElem.textContent !== currentStage.text) {
          statusTextElem.textContent = currentStage.text;
          if (tickerElem) {
            const icon = tickerElem.querySelector('i');
            if (icon) {
              icon.className = `fa-solid ${currentStage.icon} text-warning`;
            }
          }
        }
      }
    }, intervalTime);
  },

  enterWebsite() {
    if (this.hasEntered) return;
    this.hasEntered = true;

    if (this.progressInterval) clearInterval(this.progressInterval);
    if (this.animationFrameId) cancelAnimationFrame(this.animationFrameId);

    this.playMagicalChime();

    if (this.container) {
      this.container.classList.add('intro-dismissing');
      setTimeout(() => {
        if (this.container) {
          this.container.style.display = 'none';
          this.container.classList.remove('intro-dismissing');
        }
      }, 850);
    }
  },

  replay() {
    if (this.container) {
      this.container.style.display = 'flex';
      this.container.classList.remove('intro-dismissing');
      this.hasEntered = false;
      this.initCanvas();
      this.startBrewingSequence();
      this.playMagicalChime();
    } else {
      this.init();
    }
  },

  bindEvents() {
    const enterBtn = document.getElementById('intro-enter-btn');
    const skipBtn = document.getElementById('intro-skip-btn');
    const soundBtn = document.getElementById('intro-sound-toggle');

    if (enterBtn) {
      enterBtn.addEventListener('click', () => {
        this.playMagicalChime();
        this.enterWebsite();
      });
    }

    if (skipBtn) {
      skipBtn.addEventListener('click', () => {
        this.enterWebsite();
      });
    }

    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        this.isMuted = !this.isMuted;
        const icon = soundBtn.querySelector('i');
        const span = soundBtn.querySelector('span');

        if (this.isMuted) {
          if (icon) icon.className = 'fa-solid fa-volume-xmark';
          if (span) span.textContent = 'Muted';
        } else {
          if (icon) icon.className = 'fa-solid fa-volume-high';
          if (span) span.textContent = 'Sound';
          this.playMagicalChime();
        }
      });
    }

    // Keyboard accessibility: Escape skips intro
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !this.hasEntered) {
        this.enterWebsite();
      }
    });

    // Bind replay buttons in navigation or headers
    document.querySelectorAll('.btn-replay-magic, #btn-replay-intro').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.replay();
      });
    });
  }
};

// ==========================================
// 9. INITIALIZATION ON DOM READY
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  MagicalIntro.init();
  Cart.init();
  Forms.init();
  MenuSearch.init();
  BrewAI.init();
  CoffeeMatchmaker.init();

  // Highlight active nav link based on current path
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || (currentPath === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });
});