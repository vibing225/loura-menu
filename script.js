// DigiMenu - Premium Restaurant Menu JavaScript
class DigiMenu {
    constructor() {
        this.favorites = new Set(JSON.parse(localStorage.getItem('favorites') || '[]'));
        this.cart = JSON.parse(localStorage.getItem('cart') || '{}');
        this.currentCategory = 'all';
        this.searchQuery = '';
        this.menuItems = [];
        this.whatsappNumber = '+224612522199'; // Replace with actual WhatsApp number
        this.init();
    }

    init() {
        this.cacheElements();
        this.bindEvents();
        this.loadMenuItems();
        this.updateFavoritesCount();
        this.updateCartCount();
        this.animateOnScroll();
    }

    cacheElements() {
        // Header elements
        this.searchBtn = document.getElementById('searchBtn');
        this.favoritesBtn = document.getElementById('favoritesBtn');
        this.cartBtn = document.getElementById('cartBtn');
        this.favoritesCount = document.querySelector('.favorites-count');
        this.cartCount = document.querySelector('.cart-count');
        
        // Search elements
        this.searchOverlay = document.getElementById('searchOverlay');
        this.searchInput = document.getElementById('searchInput');
        this.searchExecuteBtn = document.getElementById('searchExecuteBtn');
        this.closeSearch = document.getElementById('closeSearch');
        
        // Category navigation
        this.categoryTabs = document.querySelectorAll('.category-tab');
        
        // Menu elements
        this.menuGrid = document.getElementById('menuGrid');
        this.noResults = document.getElementById('noResults');
        
        // Favorites sidebar
        this.favoritesSidebar = document.getElementById('favoritesSidebar');
        this.closeFavorites = document.getElementById('closeFavorites');
        this.favoritesContent = document.getElementById('favoritesContent');
        
        // Cart sidebar
        this.cartSidebar = document.getElementById('cartSidebar');
        this.closeCart = document.getElementById('closeCart');
        this.cartContent = document.getElementById('cartContent');
        this.cartFooter = document.getElementById('cartFooter');
        this.totalAmount = document.getElementById('totalAmount');
        this.checkoutBtn = document.getElementById('checkoutBtn');
        
        // Mobile menu
        this.burgerMenuBtn = document.getElementById('burgerMenuBtn');
        this.mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
        this.closeMobileMenu = document.getElementById('closeMobileMenu');
        this.mobileCategoryTabs = document.querySelectorAll('.mobile-category-tab');
        
        // Back to top
        this.backToTopBtn = document.getElementById('backToTop');
    }

    bindEvents() {
        // Search functionality
        this.searchBtn.addEventListener('click', () => this.openSearch());
        this.searchExecuteBtn.addEventListener('click', () => this.handleSearch(this.searchInput.value));
        this.closeSearch.addEventListener('click', () => this.closeSearchOverlay());
        this.searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));
        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleSearch(e.target.value);
        });
        this.searchOverlay.addEventListener('click', (e) => {
            if (e.target === this.searchOverlay) this.closeSearchOverlay();
        });

        // Favorites functionality
        this.favoritesBtn.addEventListener('click', () => this.toggleFavoritesSidebar());
        this.closeFavorites.addEventListener('click', () => this.closeFavoritesSidebar());

        // Cart functionality
        this.cartBtn.addEventListener('click', () => this.toggleCartSidebar());
        this.closeCart.addEventListener('click', () => this.closeCartSidebar());
        this.checkoutBtn.addEventListener('click', () => this.checkout());

        // Mobile menu functionality
        this.burgerMenuBtn.addEventListener('click', () => this.toggleMobileMenu());
        this.closeMobileMenu.addEventListener('click', () => this.closeMobileMenuOverlay());
        this.mobileMenuOverlay.addEventListener('click', (e) => {
            if (e.target === this.mobileMenuOverlay) this.closeMobileMenuOverlay();
        });

        // Mobile category tabs
        this.mobileCategoryTabs.forEach(tab => {
            tab.addEventListener('click', () => this.handleMobileCategoryChange(tab.dataset.category));
        });

        // Back to top functionality
        this.backToTopBtn.addEventListener('click', () => this.scrollToTop());
        window.addEventListener('scroll', () => this.handleScroll());

        // Category filtering
        this.categoryTabs.forEach(tab => {
            tab.addEventListener('click', () => this.handleCategoryChange(tab.dataset.category));
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Close overlays on escape
        document.addEventListener('keyup', (e) => {
            if (e.key === 'Escape') {
                this.closeSearchOverlay();
                this.closeFavoritesSidebar();
                this.closeCartSidebar();
                this.closeMobileMenuOverlay();
            }
        });
    }

    loadMenuItems() {
        this.menuItems = Array.from(document.querySelectorAll('.menu-item'));
        
        // Add event listeners to menu items
        this.menuItems.forEach(item => {
            const favoriteBtn = item.querySelector('.favorite-btn');
            const addToOrderBtn = item.querySelector('.add-to-order-btn');
            const itemId = favoriteBtn.dataset.id;

            // Set initial favorite state
            if (this.favorites.has(itemId)) {
                favoriteBtn.classList.add('active');
                favoriteBtn.querySelector('i').classList.replace('far', 'fas');
            }

            // Favorite button functionality
            favoriteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleFavorite(itemId, favoriteBtn);
            });

            // Add to order functionality
            addToOrderBtn.addEventListener('click', () => {
                this.addToOrder(item);
            });

            // Item hover effects
            item.addEventListener('mouseenter', () => this.handleItemHover(item, true));
            item.addEventListener('mouseleave', () => this.handleItemHover(item, false));
        });
    }

    openSearch() {
        this.searchOverlay.classList.add('active');
        this.searchInput.focus();
        document.body.style.overflow = 'hidden';
    }

    closeSearchOverlay() {
        this.searchOverlay.classList.remove('active');
        document.body.style.overflow = '';
        this.searchInput.value = '';
        this.searchQuery = '';
        this.filterItems();
    }

    handleSearch(query) {
        this.searchQuery = query.toLowerCase().trim();
        this.filterItems();
        
        // Close search overlay when search is executed
        if (this.searchQuery) {
            setTimeout(() => this.closeSearchOverlay(), 100);
        }
    }

    handleCategoryChange(category) {
        // Update active tab
        this.categoryTabs.forEach(tab => tab.classList.remove('active'));
        event.target.classList.add('active');
        
        this.currentCategory = category;
        this.filterItems();
        
        // Smooth scroll to menu grid
        this.menuGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    filterItems() {
        let visibleCount = 0;
        
        this.menuItems.forEach((item, index) => {
            const category = item.dataset.category;
            const tags = item.dataset.tags ? item.dataset.tags.toLowerCase() : '';
            const itemName = item.querySelector('.item-name').textContent.toLowerCase();
            const itemDescription = item.querySelector('.item-description').textContent.toLowerCase();
            
            const matchesCategory = this.currentCategory === 'all' || category === this.currentCategory;
            const matchesSearch = !this.searchQuery || 
                                tags.includes(this.searchQuery) ||
                                itemName.includes(this.searchQuery) ||
                                itemDescription.includes(this.searchQuery);
            
            if (matchesCategory && matchesSearch) {
                item.style.display = 'block';
                item.style.opacity = '1';
                item.style.transform = 'translateY(0)';
                visibleCount++;
            } else {
                item.style.display = 'none';
                item.style.opacity = '0';
                item.style.transform = 'translateY(20px)';
            }
        });
        
        // Show/hide no results message
        this.noResults.style.display = visibleCount === 0 ? 'block' : 'none';
        
        // If searching, scroll to menu grid
        if (this.searchQuery) {
            setTimeout(() => {
                this.menuGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 200);
        }
    }

    toggleFavorite(itemId, favoriteBtn) {
        const icon = favoriteBtn.querySelector('i');
        
        if (this.favorites.has(itemId)) {
            this.favorites.delete(itemId);
            favoriteBtn.classList.remove('active');
            icon.classList.replace('fas', 'far');
            this.showNotification('Removed from favorites', 'info');
        } else {
            this.favorites.add(itemId);
            favoriteBtn.classList.add('active');
            icon.classList.replace('far', 'fas');
            this.showNotification('Added to favorites!', 'success');
        }
        
        this.updateFavoritesCount();
        this.saveFavorites();
        this.updateFavoritesSidebar();
    }

    updateFavoritesCount() {
        this.favoritesCount.textContent = this.favorites.size;
        this.favoritesCount.style.display = this.favorites.size > 0 ? 'block' : 'none';
    }

    saveFavorites() {
        localStorage.setItem('favorites', JSON.stringify([...this.favorites]));
    }

    toggleFavoritesSidebar() {
        this.favoritesSidebar.classList.toggle('active');
        this.updateFavoritesSidebar();
    }

    closeFavoritesSidebar() {
        this.favoritesSidebar.classList.remove('active');
    }

    updateFavoritesSidebar() {
        if (this.favorites.size === 0) {
            this.favoritesContent.innerHTML = `
                <div class="empty-favorites">
                    <i class="fas fa-heart"></i>
                    <p>No favorites yet</p>
                    <span>Tap the heart icon on items you love</span>
                </div>
            `;
            return;
        }

        const favoriteItems = this.menuItems.filter(item => 
            this.favorites.has(item.querySelector('.favorite-btn').dataset.id)
        );

        this.favoritesContent.innerHTML = favoriteItems.map(item => {
            const name = item.querySelector('.item-name').textContent;
            const price = item.querySelector('.item-price').textContent;
            const image = item.querySelector('img').src;
            const id = item.querySelector('.favorite-btn').dataset.id;
            
            return `
                <div class="favorite-item" data-id="${id}">
                    <img src="${image}" alt="${name}" class="favorite-item-image">
                    <div class="favorite-item-content">
                        <h4 class="favorite-item-name">${name}</h4>
                        <span class="favorite-item-price">${price}</span>
                        <button class="remove-favorite-btn" onclick="digiMenu.removeFavoriteFromSidebar('${id}')">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }

    removeFavoriteFromSidebar(itemId) {
        const favoriteBtn = document.querySelector(`[data-id="${itemId}"]`);
        this.toggleFavorite(itemId, favoriteBtn);
    }

    addToOrder(item) {
        const name = item.querySelector('.item-name').textContent;
        const price = item.querySelector('.item-price').textContent;
        const image = item.querySelector('img').src;
        const itemId = item.querySelector('.favorite-btn').dataset.id;
        const priceValue = parseInt(item.dataset.price);
        
        // Add loading state
        const btn = item.querySelector('.add-to-order-btn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Adding...';
        btn.disabled = true;
        
        // Add to cart
        setTimeout(() => {
            if (this.cart[itemId]) {
                this.cart[itemId].quantity += 1;
            } else {
                this.cart[itemId] = {
                    name: name,
                    price: price,
                    priceValue: priceValue,
                    image: image,
                    quantity: 1
                };
            }
            
            this.saveCart();
            this.updateCartCount();
            this.updateCartSidebar();
            
            btn.innerHTML = '<i class="fas fa-check"></i> Added!';
            btn.style.background = 'var(--success-color)';
            
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.disabled = false;
                btn.style.background = '';
            }, 1500);
            
            this.showNotification(`${name} added to cart!`, 'success');
        }, 800);
    }

    handleItemHover(item, isHovering) {
        const image = item.querySelector('.menu-item-image img');
        const badge = item.querySelector('.item-badge');
        
        if (isHovering) {
            if (badge) badge.style.transform = 'scale(1.1)';
        } else {
            if (badge) badge.style.transform = 'scale(1)';
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        // Add styles
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            background: type === 'success' ? 'var(--success-color)' : 'var(--primary-color)',
            color: 'white',
            padding: '12px 20px',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-medium)',
            zIndex: '1000',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease',
            maxWidth: '300px',
            fontSize: '0.9rem'
        });
        
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after delay
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    handleKeyboard(e) {
        // Ctrl/Cmd + K to open search
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            this.openSearch();
        }
        
        // Ctrl/Cmd + F to open favorites
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            this.toggleFavoritesSidebar();
        }
        
        // Ctrl/Cmd + C to open cart
        if ((e.ctrlKey || e.metaKey) && e.key === 'c') {
            e.preventDefault();
            this.toggleCartSidebar();
        }
    }

    // Cart functionality
    updateCartCount() {
        const totalItems = Object.values(this.cart).reduce((sum, item) => sum + item.quantity, 0);
        this.cartCount.textContent = totalItems;
        this.cartCount.style.display = totalItems > 0 ? 'block' : 'none';
    }

    saveCart() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
    }

    toggleCartSidebar() {
        this.cartSidebar.classList.toggle('active');
        this.updateCartSidebar();
    }

    closeCartSidebar() {
        this.cartSidebar.classList.remove('active');
    }

    updateCartSidebar() {
        const cartItems = Object.keys(this.cart);
        
        if (cartItems.length === 0) {
            this.cartContent.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart"></i>
                    <p>Votre panier est vide</p>
                    <span>Ajoutez des plats pour commencer votre commande</span>
                </div>
            `;
            this.cartFooter.style.display = 'none';
            return;
        }

        this.cartContent.innerHTML = cartItems.map(itemId => {
            const item = this.cart[itemId];
            return `
                <div class="cart-item" data-id="${itemId}">
                    <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                    <div class="cart-item-content">
                        <h4 class="cart-item-name">${item.name}</h4>
                        <span class="cart-item-price">${item.price}</span>
                        <div class="cart-item-controls">
                            <button class="quantity-btn" onclick="digiMenu.updateQuantity('${itemId}', -1)">-</button>
                            <span class="quantity-display">${item.quantity}</span>
                            <button class="quantity-btn" onclick="digiMenu.updateQuantity('${itemId}', 1)">+</button>
                        </div>
                    </div>
                    <button class="remove-cart-item-btn" onclick="digiMenu.removeFromCart('${itemId}')">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
        }).join('');

        // Update total
        const total = Object.values(this.cart).reduce((sum, item) => sum + (item.priceValue * item.quantity), 0);
        this.totalAmount.textContent = `${total.toLocaleString()} GNF`;
        this.cartFooter.style.display = 'block';
    }

    updateQuantity(itemId, change) {
        if (this.cart[itemId]) {
            this.cart[itemId].quantity += change;
            if (this.cart[itemId].quantity <= 0) {
                delete this.cart[itemId];
            }
            this.saveCart();
            this.updateCartCount();
            this.updateCartSidebar();
        }
    }

    removeFromCart(itemId) {
        if (this.cart[itemId]) {
            delete this.cart[itemId];
            this.saveCart();
            this.updateCartCount();
            this.updateCartSidebar();
            this.showNotification('Item removed from cart', 'info');
        }
    }

    checkout() {
        const cartItems = Object.keys(this.cart);
        if (cartItems.length === 0) {
            this.showNotification('Your cart is empty!', 'info');
            return;
        }

        // Format WhatsApp message
        let message = `🍽️ *Commande Restaurant Loura*\n\n`;
        message += `📅 Date: ${new Date().toLocaleDateString('fr-FR')}\n`;
        message += `🕐 Heure: ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}\n\n`;
        message += `📋 *Détails de la commande:*\n\n`;

        let total = 0;
        cartItems.forEach(itemId => {
            const item = this.cart[itemId];
            const itemTotal = item.priceValue * item.quantity;
            total += itemTotal;
            message += `• ${item.name} x${item.quantity} = ${itemTotal.toLocaleString()} GNF\n`;
        });

        message += `\n💰 *Total: ${total.toLocaleString()} GNF*\n\n`;
        message += `Merci pour votre commande! 🙏`;

        // Open WhatsApp
        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/${this.whatsappNumber.replace('+', '')}?text=${encodedMessage}`;
        
        window.open(whatsappUrl, '_blank');
        
        // Clear cart after successful order
        this.cart = {};
        this.saveCart();
        this.updateCartCount();
        this.updateCartSidebar();
        this.closeCartSidebar();
        
        this.showNotification('Order sent to WhatsApp!', 'success');
    }

    // Mobile menu functionality
    toggleMobileMenu() {
        this.mobileMenuOverlay.classList.toggle('active');
        document.body.style.overflow = this.mobileMenuOverlay.classList.contains('active') ? 'hidden' : '';
    }

    closeMobileMenuOverlay() {
        this.mobileMenuOverlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    handleMobileCategoryChange(category) {
        // Update active tab in mobile menu
        this.mobileCategoryTabs.forEach(tab => tab.classList.remove('active'));
        event.target.classList.add('active');
        
        // Update active tab in desktop menu
        this.categoryTabs.forEach(tab => {
            tab.classList.remove('active');
            if (tab.dataset.category === category) {
                tab.classList.add('active');
            }
        });
        
        this.currentCategory = category;
        this.filterItems();
        this.closeMobileMenuOverlay();
        
        // Smooth scroll to menu grid
        this.menuGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // Back to top functionality
    handleScroll() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        
        if (scrollTop > 300) {
            this.backToTopBtn.classList.add('visible');
        } else {
            this.backToTopBtn.classList.remove('visible');
        }
    }

    scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }

    animateOnScroll() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);

        // Observe menu items for scroll animations
        this.menuItems.forEach(item => {
            item.style.opacity = '0';
            item.style.transform = 'translateY(30px)';
            item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(item);
        });
    }

    // Price sorting functionality
    sortByPrice(ascending = true) {
        const sortedItems = [...this.menuItems].sort((a, b) => {
            const priceA = parseInt(a.dataset.price);
            const priceB = parseInt(b.dataset.price);
            return ascending ? priceA - priceB : priceB - priceA;
        });

        // Reorder DOM elements
        sortedItems.forEach(item => {
            this.menuGrid.appendChild(item);
        });

        this.showNotification(`Sorted by price ${ascending ? 'low to high' : 'high to low'}`, 'info');
    }

    // Advanced search with filters
    advancedSearch(options = {}) {
        const { minPrice, maxPrice, dietary, spiceLevel } = options;
        
        this.menuItems.forEach(item => {
            const price = parseInt(item.dataset.price);
            const itemDietary = item.querySelector('.dietary')?.textContent || '';
            const itemSpice = item.querySelector('.spice-level')?.textContent || '';
            
            let matches = true;
            
            if (minPrice && price < minPrice) matches = false;
            if (maxPrice && price > maxPrice) matches = false;
            if (dietary && !itemDietary.toLowerCase().includes(dietary.toLowerCase())) matches = false;
            if (spiceLevel && !itemSpice.toLowerCase().includes(spiceLevel.toLowerCase())) matches = false;
            
            item.style.display = matches ? 'block' : 'none';
        });
    }

    // Export favorites for sharing
    exportFavorites() {
        const favoriteItems = this.menuItems
            .filter(item => this.favorites.has(item.querySelector('.favorite-btn').dataset.id))
            .map(item => ({
                name: item.querySelector('.item-name').textContent,
                price: item.querySelector('.item-price').textContent,
                description: item.querySelector('.item-description').textContent
            }));
        
        const dataStr = JSON.stringify(favoriteItems, null, 2);
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = 'my-favorite-dishes.json';
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
        
        this.showNotification('Favorites exported successfully!', 'success');
    }
}

// Utility functions for restaurant owners
const RestaurantUtils = {
    // Generate QR code for the menu (placeholder - would integrate with QR library)
    generateQRCode() {
        const url = window.location.href;
        console.log('QR Code would be generated for:', url);
        // Integration point for QR code library
        digiMenu.showNotification('QR Code feature coming soon!', 'info');
    },

    // Analytics tracking (placeholder)
    trackMenuInteraction(action, itemId) {
        console.log('Analytics:', { action, itemId, timestamp: new Date() });
        // Integration point for analytics service
    },

    // Menu customization for restaurant owners
    customizeMenu(options) {
        const { primaryColor, secondaryColor, restaurantName, logo } = options;
        
        if (primaryColor) {
            document.documentElement.style.setProperty('--primary-color', primaryColor);
        }
        if (secondaryColor) {
            document.documentElement.style.setProperty('--secondary-color', secondaryColor);
        }
        if (restaurantName) {
            document.querySelector('.logo h1').textContent = restaurantName;
        }
        
        digiMenu.showNotification('Menu customized successfully!', 'success');
    }
};

// Initialize the menu when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.digiMenu = new DigiMenu();
    
    // Add some additional interactive features
    addSmoothScrolling();
    addParallaxEffect();
    addMenuItemAnimations();
});

// Smooth scrolling for category navigation
function addSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Subtle parallax effect for hero section
function addParallaxEffect() {
    const hero = document.querySelector('.hero');
    if (!hero) return;
    
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const rate = scrolled * -0.5;
        hero.style.transform = `translateY(${rate}px)`;
    });
}

// Enhanced menu item animations
function addMenuItemAnimations() {
    const menuItems = document.querySelectorAll('.menu-item');
    
    menuItems.forEach((item, index) => {
        // Stagger the initial animation
        item.style.animationDelay = `${index * 0.1}s`;
        
        // Add hover sound effect (visual feedback)
        item.addEventListener('mouseenter', () => {
            item.style.transform = 'translateY(-8px) scale(1.02)';
        });
        
        item.addEventListener('mouseleave', () => {
            item.style.transform = 'translateY(0) scale(1)';
        });
    });
}

// Performance optimization
function optimizeImages() {
    const images = document.querySelectorAll('img[loading="lazy"]');
    
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src || img.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        images.forEach(img => imageObserver.observe(img));
    }
}

// Call optimization functions
document.addEventListener('DOMContentLoaded', optimizeImages);

// Service Worker registration for PWA capabilities (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}