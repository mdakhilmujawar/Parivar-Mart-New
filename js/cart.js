// Parivar Mart - Cart State Manager
const CartManager = {
  items: [],
  deliveryFeeLimit: 199,
  defaultDeliveryFee: 30,
  handlingFee: 15,

  elements: {
    drawerOverlay: null,
    btnOpenDrawer: null,
    btnOpenDrawerMobile: null,
    btnCloseDrawer: null,
    cartItemsWrapper: null,
    cartItemCountHeader: null,
    cartItemCountMobile: null,
    cartDrawerFooter: null,
    cartTotalDisplay: null
  },

  init() {
    this.loadCart();
    this.cacheElements();
    this.bindEvents();
    this.renderDrawer();
    this.updateCounters();
  },

  cacheElements() {
    this.elements.drawerOverlay = document.getElementById('cart-drawer-overlay');
    this.elements.btnOpenDrawer = document.getElementById('btn-cart-desktop');
    this.elements.btnOpenDrawerMobile = document.getElementById('btn-cart-mobile');
    this.elements.btnCloseDrawer = document.getElementById('close-cart-btn');
    this.elements.cartItemsWrapper = document.getElementById('cart-items-wrapper');
    this.elements.cartItemCountHeader = document.getElementById('cart-count-header');
    this.elements.cartItemCountMobile = document.getElementById('cart-count-mobile');
    this.elements.cartDrawerFooter = document.getElementById('cart-drawer-footer');
    this.elements.cartTotalDisplay = document.getElementById('cart-total-display');
  },

  bindEvents() {
    // Drawer open/close triggers
    if (this.elements.btnOpenDrawer) {
      this.elements.btnOpenDrawer.addEventListener('click', () => this.openDrawer());
    }
    if (this.elements.btnOpenDrawerMobile) {
      this.elements.btnOpenDrawerMobile.addEventListener('click', () => this.openDrawer());
    }
    if (this.elements.btnCloseDrawer) {
      this.elements.btnCloseDrawer.addEventListener('click', () => this.closeDrawer());
    }
    if (this.elements.drawerOverlay) {
      this.elements.drawerOverlay.addEventListener('click', (e) => {
        if (e.target === this.elements.drawerOverlay) {
          this.closeDrawer();
        }
      });
    }

    // Capture dynamic quantity updates inside drawer
    if (this.elements.cartItemsWrapper) {
      this.elements.cartItemsWrapper.addEventListener('click', (e) => {
        const target = e.target;
        if (target.classList.contains('qty-btn') || target.closest('.qty-btn')) {
          const btn = target.classList.contains('qty-btn') ? target : target.closest('.qty-btn');
          const prodId = btn.dataset.id;
          const action = btn.dataset.action;
          this.updateItemQuantity(prodId, action);
        } else if (target.classList.contains('btn-remove-item') || target.closest('.btn-remove-item')) {
          const btn = target.classList.contains('btn-remove-item') ? target : target.closest('.btn-remove-item');
          const prodId = btn.dataset.id;
          this.removeItem(prodId);
        }
      });
    }
  },

  openDrawer() {
    if (this.elements.drawerOverlay) {
      this.elements.drawerOverlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  },

  closeDrawer() {
    if (this.elements.drawerOverlay) {
      this.elements.drawerOverlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  },

  loadCart() {
    try {
      this.items = JSON.parse(localStorage.getItem('pm_cart_items') || '[]');
    } catch (e) {
      this.items = [];
    }
  },

  saveCart() {
    localStorage.setItem('pm_cart_items', JSON.stringify(this.items));
    this.updateCounters();
    // Dispatch event to synchronize catalog UI counters
    document.dispatchEvent(new CustomEvent('cart-updated', { detail: { items: this.items } }));
  },

  addItem(product) {
    const existing = this.items.find(item => item.product.id === product.id);
    if (existing) {
      if (existing.quantity < product.stock) {
        existing.quantity += 1;
      } else {
        alert(`Only ${product.stock} items available in stock.`);
        return;
      }
    } else {
      this.items.push({ product, quantity: 1 });
    }
    this.saveCart();
    this.renderDrawer();
    this.openDrawer();
  },

  updateItemQuantity(productId, action) {
    const index = this.items.findIndex(item => item.product.id === productId);
    if (index === -1) return;

    if (action === 'increase') {
      const stock = this.items[index].product.stock;
      if (this.items[index].quantity < stock) {
        this.items[index].quantity += 1;
      } else {
        alert(`Sorry, only ${stock} items in stock.`);
      }
    } else if (action === 'decrease') {
      this.items[index].quantity -= 1;
      if (this.items[index].quantity <= 0) {
        this.items.splice(index, 1);
      }
    }
    this.saveCart();
    this.renderDrawer();
  },

  removeItem(productId) {
    this.items = this.items.filter(item => item.product.id !== productId);
    this.saveCart();
    this.renderDrawer();
  },

  clearCart() {
    this.items = [];
    this.saveCart();
    this.renderDrawer();
  },

  getTotals() {
    const subtotal = this.items.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
    const deliveryFee = (subtotal === 0 || subtotal >= this.deliveryFeeLimit) ? 0 : this.defaultDeliveryFee;
    const handling = subtotal === 0 ? 0 : this.handlingFee;
    const grandTotal = subtotal + deliveryFee + handling;

    return { subtotal, deliveryFee, handling, grandTotal };
  },

  updateCounters() {
    const totalQty = this.items.reduce((sum, item) => sum + item.quantity, 0);
    const totals = this.getTotals();

    // Update headers
    if (this.elements.cartItemCountHeader) {
      this.elements.cartItemCountHeader.textContent = totalQty;
    }
    if (this.elements.cartItemCountMobile) {
      this.elements.cartItemCountMobile.textContent = totalQty;
      this.elements.cartItemCountMobile.style.display = totalQty > 0 ? 'block' : 'none';
    }

    // Update cart total display in the desktop floating button
    if (this.elements.cartTotalDisplay) {
      this.elements.cartTotalDisplay.textContent = totalQty > 0 ? `₹${totals.subtotal}` : 'My Cart';
    }
  },

  renderDrawer() {
    if (!this.elements.cartItemsWrapper) return;

    if (this.items.length === 0) {
      this.elements.cartItemsWrapper.innerHTML = `
        <div class="empty-cart-state">
          <i class="fa-solid fa-cart-shopping"></i>
          <h3>Your cart is empty</h3>
          <p>Add items to start shopping!</p>
          <button class="btn-hero" onclick="CartManager.closeDrawer()">Shop Now</button>
        </div>
      `;
      if (this.elements.cartDrawerFooter) {
        this.elements.cartDrawerFooter.style.display = 'none';
      }
      return;
    }

    // Render list
    let html = '';
    this.items.forEach(item => {
      const itemTotal = item.product.price * item.quantity;
      html += `
        <div class="cart-item">
          <img class="cart-item-img" src="${item.product.image}" alt="${item.product.name}">
          <div class="cart-item-info">
            <h4 class="cart-item-name">${item.product.name}</h4>
            <div class="cart-item-price">₹${item.product.price} <span style="font-size:0.75rem; color:#888;">x ${item.quantity}</span></div>
            <div class="cart-item-actions">
              <div class="cart-item-qty">
                <button class="qty-btn" data-id="${item.product.id}" data-action="decrease"><i class="fa-solid fa-minus"></i></button>
                <span>${item.quantity}</span>
                <button class="qty-btn" data-id="${item.product.id}" data-action="increase"><i class="fa-solid fa-plus"></i></button>
              </div>
              <button class="btn-remove-item" data-id="${item.product.id}">
                <i class="fa-regular fa-trash-can"></i> Remove
              </button>
            </div>
          </div>
        </div>
      `;
    });
    this.elements.cartItemsWrapper.innerHTML = html;

    // Render pricing calculations
    if (this.elements.cartDrawerFooter) {
      const totals = this.getTotals();
      this.elements.cartDrawerFooter.style.display = 'block';
      this.elements.cartDrawerFooter.innerHTML = `
        <div class="bill-details">
          <div class="bill-row">
            <span>Subtotal</span>
            <span>₹${totals.subtotal}</span>
          </div>
          <div class="bill-row">
            <span>Delivery Fee ${totals.deliveryFee === 0 ? '<span style="color:var(--primary); font-weight:700;">(FREE)</span>' : ''}</span>
            <span>${totals.deliveryFee === 0 ? '₹0' : '₹' + totals.deliveryFee}</span>
          </div>
          <div class="bill-row">
            <span>Handling Charge</span>
            <span>₹${totals.handling}</span>
          </div>
          <div class="bill-row total">
            <span>Grand Total</span>
            <span>₹${totals.grandTotal}</span>
          </div>
        </div>
        <button class="btn-checkout" onclick="window.location.href='checkout.html'">
          <span>Proceed to Checkout</span>
          <span>₹${totals.grandTotal} <i class="fa-solid fa-chevron-right" style="margin-left:5px;"></i></span>
        </button>
      `;
    }
  }
};
