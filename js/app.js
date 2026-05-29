// Parivar Mart - Main Coordinator Module
const App = {
  selectedLocation: 'Connaught Place, New Delhi',

  elements: {
    locationPicker: null,
    locationModal: null,
    closeLocationBtn: null,
    locationList: null,
    locationDisplayDesktop: null,
    searchInputs: null,
    searchBtns: null,
    mobileMenuBtn: null,
    mobileNavItems: null
  },

  init() {
    this.cacheElements();
    this.loadLocation();
    this.bindEvents();
    this.initSubModules();
    this.syncActiveMobileNav();
  },

  cacheElements() {
    this.elements.locationPicker = document.getElementById('navbar-location-picker');
    this.elements.locationModal = document.getElementById('location-modal');
    this.elements.closeLocationBtn = document.getElementById('close-location-btn');
    this.elements.locationList = document.getElementById('location-list');
    this.elements.locationDisplayDesktop = document.getElementById('location-display-desktop');
    this.elements.searchInputs = document.querySelectorAll('.search-bar');
    this.elements.searchBtns = document.querySelectorAll('.search-btn');
    this.elements.mobileMenuBtn = document.getElementById('mobile-menu-toggle');
    this.elements.mobileNavItems = document.querySelectorAll('.mobile-nav-item');
  },

  bindEvents() {
    // 1. Location Picker Actions
    if (this.elements.locationPicker) {
      this.elements.locationPicker.addEventListener('click', () => this.openLocationModal());
    }
    if (this.elements.closeLocationBtn) {
      this.elements.closeLocationBtn.addEventListener('click', () => this.closeLocationModal());
    }
    if (this.elements.locationModal) {
      this.elements.locationModal.addEventListener('click', (e) => {
        if (e.target === this.elements.locationModal) this.closeLocationModal();
      });
    }
    if (this.elements.locationList) {
      this.elements.locationList.addEventListener('click', (e) => {
        const item = e.target.closest('.location-item');
        if (item) {
          const loc = item.dataset.location;
          this.setLocation(loc);
          this.closeLocationModal();
        }
      });
    }

    // 2. Global Search Bars Event Bindings
    if (this.elements.searchInputs.length > 0) {
      this.elements.searchInputs.forEach(input => {
        input.addEventListener('keyup', (e) => {
          if (e.key === 'Enter') {
            this.executeSearch(input.value);
          }
        });
      });
    }

    if (this.elements.searchBtns.length > 0) {
      this.elements.searchBtns.forEach((btn, index) => {
        btn.addEventListener('click', () => {
          const matchingInput = this.elements.searchInputs[index];
          if (matchingInput) {
            this.executeSearch(matchingInput.value);
          }
        });
      });
    }

    // 3. Mobile Hamburger Menu Toggle
    if (this.elements.mobileMenuBtn) {
      this.elements.mobileMenuBtn.addEventListener('click', () => {
        // Toggle mobile category selection list or login status panel
        const sidebar = document.getElementById('catalog-sidebar');
        if (sidebar) {
          sidebar.classList.toggle('active');
        } else {
          // If on home page, prompt category list redirect
          window.location.href = 'products.html?category=All';
        }
      });
    }

    // 4. Mobile Bottom Nav Click Handler
    if (this.elements.mobileNavItems.length > 0) {
      this.elements.mobileNavItems.forEach(item => {
        item.addEventListener('click', () => {
          const view = item.dataset.view;
          if (view === 'home') {
            window.location.href = 'index.html';
          } else if (view === 'categories') {
            window.location.href = 'products.html?category=All';
          } else if (view === 'search') {
            // Trigger focus search input or activate search screen
            window.location.href = 'products.html?category=All';
          } else if (view === 'profile') {
            AuthManager.handleAuthBtnClick();
          } else if (view === 'cart') {
            CartManager.openDrawer();
          }
        });
      });
    }
  },

  initSubModules() {
    // Bootstrap other system sub-modules
    if (typeof AuthManager !== 'undefined') AuthManager.init();
    if (typeof CartManager !== 'undefined') CartManager.init();
    if (typeof CatalogManager !== 'undefined') CatalogManager.init();
    if (typeof CheckoutManager !== 'undefined') CheckoutManager.init();
  },

  loadLocation() {
    const saved = localStorage.getItem('pm_user_location');
    if (saved) {
      this.selectedLocation = saved;
    }
    this.updateLocationUI();
  },

  openLocationModal() {
    if (this.elements.locationModal) {
      this.elements.locationModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  },

  closeLocationModal() {
    if (this.elements.locationModal) {
      this.elements.locationModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  },

  setLocation(location) {
    this.selectedLocation = location;
    localStorage.setItem('pm_user_location', location);
    this.updateLocationUI();

    // Toggle active location list highlight
    const items = document.querySelectorAll('.location-item');
    items.forEach(item => {
      if (item.dataset.location === location) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  },

  updateLocationUI() {
    if (this.elements.locationDisplayDesktop) {
      this.elements.locationDisplayDesktop.textContent = this.selectedLocation;
    }
  },

  executeSearch(query) {
    if (typeof CatalogManager !== 'undefined') {
      CatalogManager.triggerSearch(query);
    } else {
      // Direct redirect with queries
      window.location.href = `products.html?search=${encodeURIComponent(query)}`;
    }
  },

  syncActiveMobileNav() {
    const path = window.location.pathname;
    this.elements.mobileNavItems.forEach(item => {
      const view = item.dataset.view;
      item.classList.remove('active');
      if (path.includes('index.html') && view === 'home') {
        item.classList.add('active');
      } else if (path.includes('products.html') && view === 'categories') {
        item.classList.add('active');
      } else if (path.includes('checkout.html') && view === 'cart') {
        item.classList.add('active');
      }
    });
  }
};

// Initialize application on window DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
