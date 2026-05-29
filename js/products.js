// Parivar Mart - Product Grid Rendering & Catalog Management
const CatalogManager = {
  currentCategory: 'All',
  currentSearch: '',
  currentSort: 'popular',

  elements: {
    grid: null,
    featuredGrid: null,
    categoriesWrapper: null,
    sortSelect: null,
    filterItems: null,
    catalogTitle: null
  },

  init() {
    this.cacheElements();
    this.parseURLParams();
    this.renderCategoriesGrid();
    this.renderProducts();
    this.bindEvents();

    // Listen to cart changes to sync counter states on the grid buttons
    document.addEventListener('cart-updated', () => {
      this.renderProducts();
    });
  },

  cacheElements() {
    // Both index.html and products.html checks
    this.elements.grid = document.getElementById('catalog-product-grid');
    this.elements.featuredGrid = document.getElementById('featured-product-grid');
    this.elements.categoriesWrapper = document.getElementById('categories-container');
    this.elements.sortSelect = document.getElementById('sort-select');
    this.elements.filterItems = document.querySelectorAll('.filter-item');
    this.elements.catalogTitle = document.getElementById('catalog-title');
  },

  parseURLParams() {
    const params = new URLSearchParams(window.location.search);
    if (params.has('category')) {
      this.currentCategory = params.get('category');
    }
    if (params.has('search')) {
      this.currentSearch = params.get('search');
      // Set the search bar input values if present
      const searchInputs = document.querySelectorAll('.search-bar');
      searchInputs.forEach(input => {
        input.value = this.currentSearch;
      });
    }
  },

  bindEvents() {
    // Category Sidebar filter clicking (on products.html)
    if (this.elements.filterItems.length > 0) {
      this.elements.filterItems.forEach(item => {
        // Set initial active state based on URL param
        const cat = item.dataset.category;
        if (cat === this.currentCategory) {
          this.elements.filterItems.forEach(i => i.classList.remove('active'));
          item.classList.add('active');
        }

        item.addEventListener('click', () => {
          this.elements.filterItems.forEach(i => i.classList.remove('active'));
          item.classList.add('active');
          this.currentCategory = cat;
          this.currentSearch = ''; // Clear search when selecting category
          
          // Clear query input
          const searchInputs = document.querySelectorAll('.search-bar');
          searchInputs.forEach(input => input.value = '');

          // Update URL without reloading
          const newUrl = `${window.location.pathname}?category=${encodeURIComponent(cat)}`;
          window.history.pushState({ path: newUrl }, '', newUrl);

          this.renderProducts();
        });
      });
    }

    // Sort Dropdown binding
    if (this.elements.sortSelect) {
      this.elements.sortSelect.value = this.currentSort;
      this.elements.sortSelect.addEventListener('change', (e) => {
        this.currentSort = e.target.value;
        this.renderProducts();
      });
    }

    // Capture grid-level Add / Increment / Decrement actions
    const handleGridClick = (e) => {
      const target = e.target;
      
      // ADD TO CART click
      if (target.classList.contains('btn-add-cart') || target.closest('.btn-add-cart')) {
        const btn = target.classList.contains('btn-add-cart') ? target : target.closest('.btn-add-cart');
        const prodId = btn.dataset.id;
        const product = PRODUCTS.find(p => p.id === prodId);
        if (product) {
          CartManager.addItem(product);
        }
      }
      
      // GRID INCREMENT / DECREMENT click
      if (target.classList.contains('grid-qty-btn') || target.closest('.grid-qty-btn')) {
        const btn = target.classList.contains('grid-qty-btn') ? target : target.closest('.grid-qty-btn');
        const prodId = btn.dataset.id;
        const action = btn.dataset.action;
        CartManager.updateItemQuantity(prodId, action);
      }
    };

    if (this.elements.grid) {
      this.elements.grid.addEventListener('click', handleGridClick);
    }
    if (this.elements.featuredGrid) {
      this.elements.featuredGrid.addEventListener('click', handleGridClick);
    }
  },

  // Renders the categories list on index.html
  renderCategoriesGrid() {
    if (!this.elements.categoriesWrapper) return;

    let html = '';
    CATEGORIES.forEach(cat => {
      html += `
        <div class="category-card" onclick="window.location.href='products.html?category=${encodeURIComponent(cat.name)}'">
          <div class="category-icon-wrapper flex-center">
            <i class="fa-solid ${cat.icon}"></i>
          </div>
          <h3>${cat.name}</h3>
        </div>
      `;
    });
    this.elements.categoriesWrapper.innerHTML = html;
  },

  // Performs search, category filter, sorting and renders cards
  renderProducts() {
    // If on homepage
    if (this.elements.featuredGrid) {
      this.renderFeaturedProducts();
      return;
    }

    // If on products.html catalog
    if (!this.elements.grid) return;

    let filtered = [...PRODUCTS];

    // Apply category filter
    if (this.currentCategory !== 'All') {
      filtered = filtered.filter(p => p.category.toLowerCase() === this.currentCategory.toLowerCase());
    }

    // Apply search filter
    if (this.currentSearch) {
      const searchLower = this.currentSearch.toLowerCase();
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchLower) || 
        p.category.toLowerCase().includes(searchLower) ||
        p.description.toLowerCase().includes(searchLower)
      );
    }

    // Set catalog title
    if (this.elements.catalogTitle) {
      if (this.currentSearch) {
        this.elements.catalogTitle.textContent = `Search Results for "${this.currentSearch}" (${filtered.length})`;
      } else {
        this.elements.catalogTitle.textContent = `${this.currentCategory} Collection (${filtered.length})`;
      }
    }

    // Apply sorting
    if (this.currentSort === 'price-low') {
      filtered.sort((a, b) => a.price - b.price);
    } else if (this.currentSort === 'price-high') {
      filtered.sort((a, b) => b.price - a.price);
    } else if (this.currentSort === 'popular') {
      filtered.sort((a, b) => b.rating - a.rating);
    }

    // Generate product HTML
    if (filtered.length === 0) {
      this.elements.grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 40px 20px;">
          <i class="fa-solid fa-triangle-exclamation" style="font-size: 3rem; color: #ccc; margin-bottom:15px;"></i>
          <h3>No products found</h3>
          <p style="color:#777;">Try refining your query or category selection.</p>
        </div>
      `;
      return;
    }

    let html = '';
    filtered.forEach(p => {
      html += this.generateProductCardMarkup(p);
    });
    this.elements.grid.innerHTML = html;
  },

  renderFeaturedProducts() {
    if (!this.elements.featuredGrid) return;

    // Filter highly rated items as featured
    let featured = PRODUCTS.filter(p => p.rating >= 4.7).slice(0, 8);

    let html = '';
    featured.forEach(p => {
      html += this.generateProductCardMarkup(p);
    });
    this.elements.featuredGrid.innerHTML = html;
  },

  generateProductCardMarkup(product) {
    const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
    
    // Check if item is already in cart
    const cartItem = CartManager.items.find(item => item.product.id === product.id);
    const quantity = cartItem ? cartItem.quantity : 0;

    // Button template showing ADD or - 1 + counter
    let actionBtnHtml = '';
    if (quantity > 0) {
      actionBtnHtml = `
        <div class="quantity-control">
          <button class="grid-qty-btn" data-id="${product.id}" data-action="decrease"><i class="fa-solid fa-minus"></i></button>
          <span>${quantity}</span>
          <button class="grid-qty-btn" data-id="${product.id}" data-action="increase"><i class="fa-solid fa-plus"></i></button>
        </div>
      `;
    } else {
      actionBtnHtml = `
        <button class="btn-add-cart" data-id="${product.id}">ADD</button>
      `;
    }

    return `
      <div class="product-card" data-id="${product.id}">
        ${discount > 0 ? `<span class="product-discount-tag">${discount}% OFF</span>` : ''}
        <div class="product-img-wrapper flex-center">
          <img src="${product.image}" alt="${product.name}" loading="lazy">
        </div>
        <div class="product-category-label">${product.category}</div>
        <h3 class="product-title" title="${product.name}">${product.name}</h3>
        <div class="product-rating-row">
          <span class="product-rating">
            <i class="fa-solid fa-star"></i> ${product.rating}
          </span>
          <span class="product-stock">${product.stock > 0 ? `${product.stock} left` : 'Out of Stock'}</span>
        </div>
        <div class="product-card-bottom">
          <div class="product-price-box">
            <span class="product-price">₹${product.price}</span>
            ${product.originalPrice > product.price ? `<span class="product-original-price">₹${product.originalPrice}</span>` : ''}
          </div>
          <div class="cart-action-container">
            ${actionBtnHtml}
          </div>
        </div>
      </div>
    `;
  },

  // Helper trigger to search from outside
  triggerSearch(query) {
    this.currentSearch = query.trim();
    this.currentCategory = 'All';
    
    // Redirect if not on product list page
    if (!this.elements.grid) {
      window.location.href = `products.html?search=${encodeURIComponent(query)}`;
    } else {
      // Update sidebar states
      if (this.elements.filterItems) {
        this.elements.filterItems.forEach(i => {
          if (i.dataset.category === 'All') i.classList.add('active');
          else i.classList.remove('active');
        });
      }
      this.renderProducts();
    }
  }
};
