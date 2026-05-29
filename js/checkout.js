// Parivar Mart - Checkout Module
const CheckoutManager = {
  selectedPayment: 'cod', // Default payment type

  elements: {
    addressForm: null,
    summaryItems: null,
    summarySubtotal: null,
    summaryDelivery: null,
    summaryHandling: null,
    summaryTotal: null,
    btnPlaceOrder: null,
    paymentCards: null,
    successOverlay: null,
    successOrderId: null,
    successAmount: null,
    successDeliveryTime: null,
    guestLoginAlert: null,
    authRequiredNotice: null
  },

  init() {
    this.cacheElements();
    if (!this.elements.addressForm && !this.elements.summaryItems) return; // Not on checkout page

    this.checkCartState();
    this.renderOrderSummary();
    this.bindEvents();
    this.checkUserAuth();

    // Listen to user logins/logouts
    document.addEventListener('auth-changed', (e) => {
      this.checkUserAuth();
    });
  },

  cacheElements() {
    this.elements.addressForm = document.getElementById('checkout-address-form');
    this.elements.summaryItems = document.getElementById('checkout-summary-items');
    this.elements.summarySubtotal = document.getElementById('checkout-subtotal');
    this.elements.summaryDelivery = document.getElementById('checkout-delivery');
    this.elements.summaryHandling = document.getElementById('checkout-handling');
    this.elements.summaryTotal = document.getElementById('checkout-total');
    this.elements.btnPlaceOrder = document.getElementById('btn-place-order');
    this.elements.paymentCards = document.querySelectorAll('.payment-option-card');
    this.elements.successOverlay = document.getElementById('success-overlay');
    this.elements.successOrderId = document.getElementById('success-order-id');
    this.elements.successAmount = document.getElementById('success-amount');
    this.elements.successDeliveryTime = document.getElementById('success-delivery-time');
    this.elements.guestLoginAlert = document.getElementById('guest-login-alert');
    this.elements.authRequiredNotice = document.getElementById('auth-required-notice');
  },

  bindEvents() {
    // Payment selection clicks
    if (this.elements.paymentCards.length > 0) {
      this.elements.paymentCards.forEach(card => {
        card.addEventListener('click', () => {
          this.elements.paymentCards.forEach(c => c.classList.remove('active'));
          card.classList.add('active');
          this.selectedPayment = card.dataset.method;
        });
      });
    }

    // Place Order submission
    if (this.elements.addressForm) {
      this.elements.addressForm.addEventListener('submit', (e) => this.handlePlaceOrder(e));
    }
  },

  checkCartState() {
    const cartItems = JSON.parse(localStorage.getItem('pm_cart_items') || '[]');
    if (cartItems.length === 0) {
      alert('Your cart is empty. Redirecting to home...');
      window.location.href = 'index.html';
    }
  },

  checkUserAuth() {
    const isLoggedIn = AuthManager.isLoggedIn();
    
    if (isLoggedIn) {
      if (this.elements.authRequiredNotice) this.elements.authRequiredNotice.style.display = 'none';
      if (this.elements.guestLoginAlert) this.elements.guestLoginAlert.style.display = 'none';
      
      // Auto-fill form fields if user values exist
      const userName = localStorage.getItem('pm_user_name');
      const nameInput = document.getElementById('checkout-name');
      if (nameInput && !nameInput.value) {
        nameInput.value = userName;
      }
    } else {
      if (this.elements.authRequiredNotice) this.elements.authRequiredNotice.style.display = 'block';
      if (this.elements.guestLoginAlert) this.elements.guestLoginAlert.style.display = 'block';
    }
  },

  renderOrderSummary() {
    const cartItems = JSON.parse(localStorage.getItem('pm_cart_items') || '[]');
    if (!this.elements.summaryItems) return;

    let html = '';
    cartItems.forEach(item => {
      html += `
        <div style="display:flex; justify-content:space-between; margin-bottom:12px; font-size:0.9rem;">
          <span style="color:var(--dark); font-weight:500;">
            ${item.product.name} <span style="color:var(--dark-light); margin-left:6px;">x${item.quantity}</span>
          </span>
          <span style="font-weight:700;">₹${item.product.price * item.quantity}</span>
        </div>
      `;
    });
    this.elements.summaryItems.innerHTML = html;

    // Billing calculations
    const totals = CartManager.getTotals();
    if (this.elements.summarySubtotal) this.elements.summarySubtotal.textContent = `₹${totals.subtotal}`;
    if (this.elements.summaryDelivery) this.elements.summaryDelivery.textContent = totals.deliveryFee === 0 ? 'FREE' : `₹${totals.deliveryFee}`;
    if (this.elements.summaryHandling) this.elements.summaryHandling.textContent = `₹${totals.handling}`;
    if (this.elements.summaryTotal) this.elements.summaryTotal.textContent = `₹${totals.grandTotal}`;
  },

  handlePlaceOrder(e) {
    e.preventDefault();

    // Check if cart is empty
    const cartItems = JSON.parse(localStorage.getItem('pm_cart_items') || '[]');
    if (cartItems.length === 0) {
      alert('Your cart is empty. Cannot place order.');
      return;
    }

    // Validate checkout form
    const name = document.getElementById('checkout-name').value.trim();
    const phone = document.getElementById('checkout-phone').value.trim();
    const house = document.getElementById('checkout-house').value.trim();
    const area = document.getElementById('checkout-area').value.trim();
    const pin = document.getElementById('checkout-pincode').value.trim();

    if (!name || !phone || !house || !area || !pin) {
      alert('Please fill out all address details.');
      return;
    }

    // Check telephone pattern (basic match)
    if (!/^\d{10}$/.test(phone)) {
      alert('Please enter a valid 10-digit mobile number.');
      return;
    }

    // Check pincode basic validation
    if (!/^\d{6}$/.test(pin)) {
      alert('Please enter a valid 6-digit postal code.');
      return;
    }

    // Show processing loader
    if (this.elements.btnPlaceOrder) {
      this.elements.btnPlaceOrder.disabled = true;
      this.elements.btnPlaceOrder.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> Placing Order...`;
    }

    // Simulate order request
    setTimeout(() => {
      const totals = CartManager.getTotals();
      const orderId = 'PM-' + Math.floor(100000 + Math.random() * 900000);
      const deliveryEst = Math.floor(12 + Math.random() * 10); // 12-22 minutes

      // Show success modal overlay
      if (this.elements.successOverlay) {
        if (this.elements.successOrderId) this.elements.successOrderId.textContent = orderId;
        if (this.elements.successAmount) this.elements.successAmount.textContent = `₹${totals.grandTotal}`;
        if (this.elements.successDeliveryTime) this.elements.successDeliveryTime.textContent = `${deliveryEst} Mins`;

        this.elements.successOverlay.classList.add('active');
        document.body.style.overflow = 'hidden';
      }

      // Clear the user cart
      CartManager.clearCart();
      
      // Stop loader
      if (this.elements.btnPlaceOrder) {
        this.elements.btnPlaceOrder.disabled = false;
        this.elements.btnPlaceOrder.textContent = `Place Order`;
      }
    }, 1500); // 1.5 seconds loader duration
  }
};
