// Parivar Mart - Mock Authentication Module
const AuthManager = {
  // DOM Elements
  elements: {
    loginModal: null,
    signupModal: null,
    authBtnDesktop: null,
    authBtnMobile: null,
    loginForm: null,
    signupForm: null,
    switchToSignup: null,
    switchToLogin: null,
    closeLoginBtn: null,
    closeSignupBtn: null
  },

  init() {
    this.cacheElements();
    this.bindEvents();
    this.updateUI();
  },

  cacheElements() {
    this.elements.loginModal = document.getElementById('login-modal');
    this.elements.signupModal = document.getElementById('signup-modal');
    this.elements.authBtnDesktop = document.getElementById('btn-auth-desktop');
    this.elements.authBtnMobile = document.getElementById('btn-auth-mobile');
    this.elements.loginForm = document.getElementById('login-form');
    this.elements.signupForm = document.getElementById('signup-form');
    this.elements.switchToSignup = document.getElementById('switch-to-signup');
    this.elements.switchToLogin = document.getElementById('switch-to-login');
    this.elements.closeLoginBtn = document.getElementById('close-login-btn');
    this.elements.closeSignupBtn = document.getElementById('close-signup-btn');
  },

  bindEvents() {
    // Open login modal
    if (this.elements.authBtnDesktop) {
      this.elements.authBtnDesktop.addEventListener('click', () => this.handleAuthBtnClick());
    }
    if (this.elements.authBtnMobile) {
      this.elements.authBtnMobile.addEventListener('click', () => this.handleAuthBtnClick());
    }

    // Close modals
    if (this.elements.closeLoginBtn) {
      this.elements.closeLoginBtn.addEventListener('click', () => this.closeModal('login'));
    }
    if (this.elements.closeSignupBtn) {
      this.elements.closeSignupBtn.addEventListener('click', () => this.closeModal('signup'));
    }

    // Switch between login & signup
    if (this.elements.switchToSignup) {
      this.elements.switchToSignup.addEventListener('click', () => {
        this.closeModal('login');
        this.openModal('signup');
      });
    }
    if (this.elements.switchToLogin) {
      this.elements.switchToLogin.addEventListener('click', () => {
        this.closeModal('signup');
        this.openModal('login');
      });
    }

    // Form Submissions
    if (this.elements.loginForm) {
      this.elements.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    }
    if (this.elements.signupForm) {
      this.elements.signupForm.addEventListener('submit', (e) => this.handleSignup(e));
    }

    // Close on overlay click
    [this.elements.loginModal, this.elements.signupModal].forEach(modal => {
      if (modal) {
        modal.addEventListener('click', (e) => {
          if (e.target === modal) {
            this.closeModal(modal.id.includes('login') ? 'login' : 'signup');
          }
        });
      }
    });
  },

  openModal(type) {
    if (type === 'login' && this.elements.loginModal) {
      this.elements.loginModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    } else if (type === 'signup' && this.elements.signupModal) {
      this.elements.signupModal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  },

  closeModal(type) {
    if (type === 'login' && this.elements.loginModal) {
      this.elements.loginModal.classList.remove('active');
      document.body.style.overflow = '';
    } else if (type === 'signup' && this.elements.signupModal) {
      this.elements.signupModal.classList.remove('active');
      document.body.style.overflow = '';
    }
  },

  handleAuthBtnClick() {
    if (this.isLoggedIn()) {
      // Prompt user to logout
      if (confirm('Are you sure you want to log out?')) {
        this.logout();
      }
    } else {
      this.openModal('login');
    }
  },

  isLoggedIn() {
    return localStorage.getItem('pm_user_token') !== null;
  },

  getCurrentUser() {
    if (!this.isLoggedIn()) return null;
    return {
      name: localStorage.getItem('pm_user_name'),
      email: localStorage.getItem('pm_user_email')
    };
  },

  handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    if (!email || !password) {
      alert('Please fill in all fields.');
      return;
    }

    // Fetch local user accounts database
    const users = JSON.parse(localStorage.getItem('pm_registered_users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);

    // If matching found or let's create a default admin mock log in
    if (user) {
      this.loginUser(user.name, user.email);
    } else if (email === 'admin@parivar.com' && password === 'admin123') {
      this.loginUser('Guest Admin', email);
    } else if (users.find(u => u.email === email)) {
      alert('Invalid Password. Please try again.');
      return;
    } else {
      // Auto register for convenience in testing if credentials are valid format
      const mockName = email.split('@')[0];
      const capitalizedName = mockName.charAt(0).toUpperCase() + mockName.slice(1);
      
      // Auto signup the new user for smooth demo purposes
      users.push({ name: capitalizedName, email, password });
      localStorage.setItem('pm_registered_users', JSON.stringify(users));
      
      this.loginUser(capitalizedName, email);
      alert(`Welcome to Parivar Mart! Account created automatically for ${email}`);
    }

    this.closeModal('login');
    this.elements.loginForm.reset();
  },

  handleSignup(e) {
    e.preventDefault();
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value;
    const confirmPassword = document.getElementById('signup-confirm-password').value;

    if (!name || !email || !password) {
      alert('Please fill in all fields.');
      return;
    }

    if (password !== confirmPassword) {
      alert('Passwords do not match.');
      return;
    }

    const users = JSON.parse(localStorage.getItem('pm_registered_users') || '[]');
    if (users.some(u => u.email === email)) {
      alert('Account already exists with this email. Please Login.');
      return;
    }

    // Save user
    users.push({ name, email, password });
    localStorage.setItem('pm_registered_users', JSON.stringify(users));

    alert('Registration successful! Logging you in...');
    this.loginUser(name, email);
    this.closeModal('signup');
    this.elements.signupForm.reset();
  },

  loginUser(name, email) {
    localStorage.setItem('pm_user_token', 'mock_token_' + Date.now());
    localStorage.setItem('pm_user_name', name);
    localStorage.setItem('pm_user_email', email);
    this.updateUI();
    
    // Custom event to notify other modules (e.g. checkout, header)
    document.dispatchEvent(new CustomEvent('auth-changed', { detail: { isLoggedIn: true, name } }));
  },

  logout() {
    localStorage.removeItem('pm_user_token');
    localStorage.removeItem('pm_user_name');
    localStorage.removeItem('pm_user_email');
    this.updateUI();
    
    document.dispatchEvent(new CustomEvent('auth-changed', { detail: { isLoggedIn: false } }));
    window.location.reload(); // Reload to refresh catalog states and clear checkouts
  },

  updateUI() {
    const isLoggedIn = this.isLoggedIn();
    const userName = localStorage.getItem('pm_user_name');

    // Desktop auth button update
    if (this.elements.authBtnDesktop) {
      if (isLoggedIn) {
        this.elements.authBtnDesktop.innerHTML = `<i class="fa-solid fa-user"></i> ${userName.split(' ')[0]} <span style="font-size:0.75rem;opacity:0.7;display:block;">Logout</span>`;
        this.elements.authBtnDesktop.style.color = 'var(--primary)';
      } else {
        this.elements.authBtnDesktop.innerHTML = `<i class="fa-solid fa-user-lock"></i> Login`;
        this.elements.authBtnDesktop.style.color = 'var(--dark)';
      }
    }

    // Mobile auth button update
    if (this.elements.authBtnMobile) {
      if (isLoggedIn) {
        this.elements.authBtnMobile.innerHTML = `<i class="fa-solid fa-user"></i> <span>Profile</span>`;
        this.elements.authBtnMobile.classList.add('active');
      } else {
        this.elements.authBtnMobile.innerHTML = `<i class="fa-solid fa-user-lock"></i> <span>Login</span>`;
        this.elements.authBtnMobile.classList.remove('active');
      }
    }
  }
};
