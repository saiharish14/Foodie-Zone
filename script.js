// Smooth scroll and fade-in effect
document.querySelectorAll('.navbar .nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
        // Only process anchor elements with href starting with "#"
        const href = this.getAttribute('href');
        if (!href || !href.startsWith('#')) {
            return;
        }

        e.preventDefault();
        const targetId = href.slice(1);
        const target = document.getElementById(targetId);

        if (target) {
            // Fade out body
            document.body.classList.add('page-transition-out');

            setTimeout(() => {
                // Scroll to target section
                target.scrollIntoView({
                    behavior: 'smooth'
                });

                // After scrolling, fade in body
                setTimeout(() => {
                    document.body.classList.remove('page-transition-out');
                    document.body.classList.add('page-transition-in');

                    // Remove fade-in after animation completes
                    setTimeout(() => {
                        document.body.classList.remove('page-transition-in');
                    }, 800);
                }, 500);
            }, 300);
        }
    });
});

// Fade-in nav items on load
window.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.navbar .nav-link').forEach((link, i) => {
        setTimeout(() => {
            link.classList.add('nav-appear');
        }, i * 100);
    });
});

// Navbar scroll shrink effect
window.addEventListener('scroll', () => {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Scroll-based active navigation
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section[id], div[id]');
    const navLinks = document.querySelectorAll('.navbar .nav-link');
    
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === '#' + current) {
            link.classList.add('active');
        }
    });
});

//Table Booking Form JS//
function showForm() {
    document.getElementById('bookingForm').style.display = 'block';
    const bookingForm = document.getElementById('bookingForm');
    bookingForm.scrollIntoView({
        behavior: 'smooth'
    });
}

function showHome() {
    document.getElementById('bookingForm').style.display = 'none';
    document.getElementById('homeSection').style.display = 'flex'; // flex since it's a banner section
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

function goToHome() {
    // Scroll smoothly to the top/home section
    const homeSection = document.getElementById('homeSection');
    homeSection.scrollIntoView({
        behavior: 'smooth'
    });

    // Hide the booking form after a short delay (for smooth UX)
    setTimeout(() => {
        document.getElementById('bookingForm').style.display = 'none';
    }, 600); // wait for scroll animation to finish
}

function handleBookingConfirmation() {
    closeModal();
    document.getElementById('tableForm').reset();
    document.getElementById('bookingForm').style.display = 'none';
    const homeSection = document.getElementById('homeSection');
    homeSection.scrollIntoView({
        behavior: 'smooth'
    });
}


function confirmBooking(event) {
    event.preventDefault(); // Stop actual form submission

    const form = document.getElementById('tableForm');
    if (form.checkValidity()) {
        const name = form.name.value;
        const email = form.email.value;
        const date = form.date.value;
        const time = form.time.value;
        const guests = form.guests.value;
        const area = form.area.value;

        showModal({
            type: 'restaurant',
            title: 'Table Reserved Successfully',
            message: `Thank you ${name}! Your table has been reserved at Food Munch.`,
            details: [
                { label: 'Number of Guests', value: guests },
                { label: 'Date', value: date },
                { label: 'Time', value: time },
                { label: 'Seating Area', value: area },
                { label: 'Confirmation Email', value: email }
            ],
            primaryButton: {
                text: 'Awesome!',
                onclick: 'handleBookingConfirmation()'
            }
        });

        return true;
    } else {
        return false;
    }
}

//Table Booking Form Ending//

const numbersDiv = document.getElementById('numbers');
const spinButton = document.getElementById('spinButton');
const nameInput = document.getElementById('nameInput');
const couponInput = document.getElementById('couponInput'); // ✅ New input
const result = document.getElementById('result');
const spinnerContainer = document.querySelector(".spinner-container");

const totalNumbers = 100;
const itemHeight = 60;
let animationFrameId;
let startTimestamp = null;
let currentPosition = 0;
let spinning = false;
let speed = 0;

const usedNames = new Set(); // ✅ Track used names
const validCoupons = new Set(['9XQ4M7LZ2A1B', '7F2X8L9QK1ZT', 'H3N5YB6D2WCU']); // ✅ Sample valid coupons

function formatNumber(n) {
    return n < 10 ? '0' + n : n;
}

function populateNumbers() {
    let html = '';
    for (let rep = 0; rep < 3; rep++) {
        for (let i = 1; i <= totalNumbers; i++) {
            html += `<div class="number">${formatNumber(i)}</div>`;
        }
    }
    numbersDiv.innerHTML = html;
}
populateNumbers();

function animateScroll(timestamp) {
    if (!startTimestamp) startTimestamp = timestamp;
    const elapsed = timestamp - startTimestamp;

    currentPosition += speed;

    if (currentPosition >= totalNumbers * itemHeight * 2) {
        currentPosition -= totalNumbers * itemHeight;
    }
    numbersDiv.style.transform = `translateY(${-currentPosition}px)`;

    if (spinning) {
        if (elapsed > 4000) {
            speed *= 0.95;
            if (speed < 0.2) {
                spinning = false;
                spinButton.disabled = false;
                cancelAnimationFrame(animationFrameId);
                finalizePosition();
                spinnerContainer.classList.remove("spinning");
                return;
            }
        }
        animationFrameId = requestAnimationFrame(animateScroll);
    }
}

let luckyDiscountPercent = 0;
let hasSpunWheel = false;

function formatCurrency(value) {
    const numericValue = Number(value) || 0;
    const rupeeSymbol = '\u20B9';
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: Number.isInteger(numericValue) ? 0 : 2,
        maximumFractionDigits: 2
    }).format(numericValue).replace(/\u20B9/g, rupeeSymbol);
}

function loadWheelState() {
    try {
        const saved = JSON.parse(localStorage.getItem('foodieWheelState') || '{}');
        const savedPercent = Number(saved.discountPercentage || 0);
        luckyDiscountPercent = Number.isFinite(savedPercent) && savedPercent > 0 ? savedPercent : 0;
        hasSpunWheel = Boolean(saved.hasSpunWheel) && luckyDiscountPercent > 0 && luckyDiscountPercent <= 100;
    } catch (error) {
        luckyDiscountPercent = 0;
        hasSpunWheel = false;
    }
}

function saveWheelState() {
    const state = {
        discountPercentage: Number(luckyDiscountPercent) || 0,
        hasSpunWheel: Boolean(hasSpunWheel) && (Number(luckyDiscountPercent) > 0 && Number(luckyDiscountPercent) <= 100)
    };
    localStorage.setItem('foodieWheelState', JSON.stringify(state));
}

function getCartTotals() {
    let subtotal = 0;
    let totalItems = 0;

    cart.forEach(item => {
        subtotal += item.price * item.quantity;
        totalItems += item.quantity;
    });

    const discountPercent = Number(luckyDiscountPercent) > 0 ? Number(luckyDiscountPercent) : 0;
    const discountAmount = subtotal * (discountPercent / 100);
    const payableTotal = Math.max(0, subtotal - discountAmount);

    return {
        subtotal,
        totalItems,
        discountPercent,
        discountAmount,
        payableTotal
    };
}

function finalizePosition() {
    const offset = currentPosition % (totalNumbers * itemHeight);
    let index = Math.round(offset / itemHeight);
    if (index >= totalNumbers) index = 0;
    const discountNumber = index + 1;
    luckyDiscountPercent = discountNumber;
    hasSpunWheel = true;
    saveWheelState();

    currentPosition = index * itemHeight;
    numbersDiv.style.transform = `translateY(${-currentPosition}px)`;

    const userName = nameInput.value.trim();

    result.style.opacity = 0;
    void result.offsetWidth;
    const celebration = '\u{1F389}';
    result.textContent = `${userName}, you got a ${formatNumber(discountNumber)}% discount! ${celebration}`;
    result.style.animation = "fadeIn 1s ease forwards";
    updateCartUI();
}

document.getElementById('spinForm').addEventListener('submit', e => {
    e.preventDefault();
    if (spinning) return;

    const userName = nameInput.value.trim().toLowerCase();
    const couponCode = couponInput.value.trim().toUpperCase(); // ✅ Normalize input

    if (!userName || !couponCode) {
        showModal({
            type: 'warning',
            title: 'Missing Information',
            message: 'Please enter both your name and coupon code to spin the wheel.',
            primaryButton: {
                text: 'OK',
                onclick: 'closeModal();'
            }
        });
        return;
    }

    if (!validCoupons.has(couponCode)) {
        showModal({
            type: 'error',
            title: 'Invalid Coupon Code',
            message: 'The coupon code you entered is not valid. Please try again.',
            primaryButton: {
                text: 'Try Again',
                onclick: 'closeModal();'
            }
        });
        return;
    }

    if (usedNames.has(userName)) {
        showModal({ type: "info", title: "Already Spun", message: "Hi " + userName + ", you've already spun the wheel! Each user can only spin once.", primaryButton: { text: "OK", onclick: "closeModal();" } });
        return;
    }

    usedNames.add(userName);

    spinning = true;
    spinButton.disabled = true;
    result.textContent = '';
    result.style.opacity = 0;
    spinnerContainer.classList.add("spinning");

    speed = 20 + Math.random() * 10;
    startTimestamp = null;
    animationFrameId = requestAnimationFrame(animateScroll);
});


function copyCoupon() {
    const couponText = document.querySelector(".coupon-code").innerText;
    navigator.clipboard.writeText(couponText);
    showModal({
        type: 'success',
        title: 'Coupon Copied!',
        message: 'Your coupon code has been copied to clipboard.',
        details: [
            { label: 'Coupon Code', value: couponText, highlight: true }
        ],
        primaryButton: {
            text: 'Got it!',
            onclick: 'closeModal();'
        }
    });
}

// ==================== CUSTOM MODAL FUNCTIONALITY ====================

// Modal icons for different types
const modalIcons = {
    success: '<i class="fas fa-check-circle"></i>',
    error: '<i class="fas fa-times-circle"></i>',
    warning: '<i class="fas fa-exclamation-triangle"></i>',
    info: '<i class="fas fa-info-circle"></i>',
    restaurant: '<i class="fas fa-utensils"></i>',
    gift: '<i class="fas fa-gift"></i>'
};

// Show custom modal
function showModal(options) {
    const overlay = document.getElementById('customModalOverlay');
    const icon = document.getElementById('modalIcon');
    const title = document.getElementById('modalTitle');
    const message = document.getElementById('modalMessage');
    const details = document.getElementById('modalDetails');
    const buttons = document.getElementById('modalButtons');

    // Set icon
    icon.className = 'custom-modal-icon ' + (options.type || 'info');
    icon.innerHTML = modalIcons[options.type] || modalIcons.info;

    // Set title and message
    title.textContent = options.title || '';
    message.textContent = options.message || '';

    // Set details if provided
    if (options.details && options.details.length > 0) {
        details.innerHTML = options.details.map(detail => `
            <div class="custom-modal-detail-item ${detail.highlight ? 'highlight' : ''}">
                <span>${detail.label}</span>
                <span>${detail.value}</span>
            </div>
        `).join('');
        details.style.display = 'block';
    } else {
        details.style.display = 'none';
    }

    // Set buttons
    let buttonsHTML = '';
    if (options.primaryButton) {
        buttonsHTML += `<button class="custom-modal-btn custom-modal-btn-primary" onclick="${options.primaryButton.onclick}">${options.primaryButton.text}</button>`;
    }
    if (options.secondaryButton) {
        buttonsHTML += `<button class="custom-modal-btn custom-modal-btn-secondary" onclick="${options.secondaryButton.onclick}">${options.secondaryButton.text}</button>`;
    }
    buttons.innerHTML = buttonsHTML;

    // Show modal
    overlay.classList.add('active');
}

// Close custom modal
function closeModal() {
    const overlay = document.getElementById('customModalOverlay');
    overlay.classList.remove('active');
}

// Close modal when clicking overlay
document.getElementById('customModalOverlay').addEventListener('click', function(e) {
    if (e.target === this) {
        closeModal();
    }
});

// ==================== HERO SECTION FUNCTIONALITY ====================

// Scroll to next section when scroll indicator is clicked
function scrollToNextSection() {
    const wcuSection = document.getElementById('wcuSection');
    if (wcuSection) {
        wcuSection.scrollIntoView({
            behavior: 'smooth'
        });
    }
}

function scrollToLuckyWheel() {
    const luckyWheelSection = document.getElementById('spinForm');
    if (luckyWheelSection) {
        luckyWheelSection.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

function browseMenuFromCart() {
    toggleCart();
    const exploreMenuSection = document.getElementById('exploreMenuSection');
    if (exploreMenuSection) {
        exploreMenuSection.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// ==================== SHOPPING CART FUNCTIONALITY ====================

// Initialize cart from localStorage
let cart = loadCart();

// Load cart from localStorage
function loadCart() {
    const savedCart = localStorage.getItem('foodieCart');
    return savedCart ? JSON.parse(savedCart) : [];
}

// Save cart to localStorage
function saveCart() {
    localStorage.setItem('foodieCart', JSON.stringify(cart));
}

// Add item to cart
function addToCart(name, price, image) {
    const existingItem = cart.find(item => item.name === name);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: name,
            price: price,
            image: image,
            quantity: 1
        });
    }
    
    saveCart();
    updateCartUI();
    showToast(`${name} added to cart.`);
}

// Remove item from cart
function removeFromCart(name) {
    cart = cart.filter(item => item.name !== name);
    saveCart();
    updateCartUI();
}

// Update quantity of item in cart
function updateQuantity(name, change) {
    const item = cart.find(item => item.name === name);
    
    if (item) {
        item.quantity += change;
        
        if (item.quantity <= 0) {
            removeFromCart(name);
        } else {
            saveCart();
            updateCartUI();
        }
    }
}

// Update cart UI (badge and drawer)
function updateCartUI() {
    const cartBadge = document.getElementById('cartBadge');
    const cartItems = document.getElementById('cartItems');
    const totalItems = document.getElementById('totalItems');
    const cartSubtotal = document.getElementById('cartSubtotal');
    const cartWheelDiscount = document.getElementById('cartWheelDiscount');
    const cartDiscount = document.getElementById('cartDiscount');
    const cartTotal = document.getElementById('cartTotal');
    const checkoutBtn = document.querySelector('.checkout-btn');
    const spinWheelCartBtn = document.getElementById('spinWheelCartBtn');
    const wheelRow = cartWheelDiscount ? cartWheelDiscount.closest('.cart-summary-item') : null;
    const discountRow = cartDiscount ? cartDiscount.closest('.cart-summary-item') : null;

    const cartSummary = getCartTotals();

    // Update badge with animation
    cartBadge.textContent = cartSummary.totalItems;
    cartBadge.classList.remove('animate');
    void cartBadge.offsetWidth; // Trigger reflow
    cartBadge.classList.add('animate');

    // Update summary
    totalItems.textContent = cartSummary.totalItems;
    cartSubtotal.textContent = formatCurrency(cartSummary.subtotal);

    if (hasSpunWheel && cartSummary.discountPercent > 0) {
        cartWheelDiscount.textContent = `${cartSummary.discountPercent}% OFF`;
        cartDiscount.textContent = `-${formatCurrency(cartSummary.discountAmount)}`;
    } else {
        cartWheelDiscount.textContent = cart.length === 0 ? 'Not available' : 'Not spun';
        cartDiscount.textContent = '-₹0';
    }

    cartTotal.textContent = formatCurrency(cartSummary.payableTotal);

    if (checkoutBtn) {
        const canCheckout = cartSummary.totalItems > 0 && hasSpunWheel && cartSummary.discountPercent > 0 && cartSummary.discountPercent <= 100;
        checkoutBtn.disabled = !canCheckout;
        checkoutBtn.textContent = canCheckout ? '\u{1F4B3} Checkout' : '\u{1F512} Checkout';
        checkoutBtn.title = canCheckout ? 'Proceed to checkout' : 'Spin the wheel to unlock payment';
        checkoutBtn.style.display = cart.length === 0 ? 'none' : 'block';
    }

    if (spinWheelCartBtn) {
        spinWheelCartBtn.style.display = cart.length > 0 && !hasSpunWheel ? 'block' : 'none';
        spinWheelCartBtn.textContent = '\u{1F3AF} Spin Lucky Wheel';
    }

    if (wheelRow) {
        wheelRow.style.display = cart.length === 0 ? 'none' : 'flex';
    }
    if (discountRow) {
        discountRow.style.display = cart.length === 0 ? 'none' : 'flex';
    }

    // Update cart items display
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart-message">
                <div class="empty-cart-icon">\u{1F6D2}</div>
                <h3>Your cart is empty</h3>
                <p>Add some delicious items to your cart and come back here!</p>
                <div class="empty-cart-actions">
                    <button class="browse-menu-btn" onclick="browseMenuFromCart()">Browse Menu</button>
                    <button class="continue-shopping-btn empty-cart-continue" onclick="browseMenuFromCart()">Continue Shopping</button>
                </div>
            </div>
        `;
        if (cartTotal) cartTotal.textContent = '₹0';
        if (cartDiscount) cartDiscount.textContent = '-₹0';
        if (cartWheelDiscount) cartWheelDiscount.textContent = 'Not available';
        if (checkoutBtn) {
            checkoutBtn.disabled = true;
            checkoutBtn.textContent = '\u{1F512} Checkout';
            checkoutBtn.style.display = 'none';
        }
        if (spinWheelCartBtn) {
            spinWheelCartBtn.style.display = 'none';
        }
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">\u20B9${item.price}</div>
                    <div class="cart-item-controls">
                        <button class="quantity-btn" onclick="updateQuantity('${item.name}', -1)">-</button>
                        <span class="cart-item-quantity">${item.quantity}</span>
                        <button class="quantity-btn" onclick="updateQuantity('${item.name}', 1)">+</button>
                        <span class="cart-item-line-total">\u20B9${item.price * item.quantity}</span>
                    </div>
                    <button class="remove-btn" onclick="removeFromCart('${item.name}')">Remove</button>
                </div>
            </div>
        `).join('');
    }
}

// Toggle cart drawer open/close
function toggleCart() {
    const cartDrawer = document.getElementById('cartDrawer');
    const cartOverlay = document.getElementById('cartOverlay');
    
    cartDrawer.classList.toggle('active');
    cartOverlay.classList.toggle('active');
}

// Show toast notification
function showToast(message) {
    const toast = document.getElementById('toastNotification');
    const toastMessage = document.getElementById('toastMessage');
    
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Checkout function
function checkout() {
    if (cart.length === 0) {
        showModal({
            type: 'warning',
            title: 'Cart is Empty',
            message: 'Please add some delicious items to your cart before checkout.',
            primaryButton: {
                text: 'Continue Shopping',
                onclick: 'closeModal();'
            }
        });
        return;
    }

    if (!hasSpunWheel || !Number.isFinite(luckyDiscountPercent) || luckyDiscountPercent <= 0 || luckyDiscountPercent > 100) {
        showModal({
            type: 'warning',
            title: '🎡 Spin the Lucky Wheel First!',
            message: 'Spin the Lucky Wheel to unlock your discount before completing your order.',
            primaryButton: {
                text: 'Spin Now',
                onclick: 'closeModal(); scrollToLuckyWheel();'
            }
        });
        return;
    }

    const cartSummary = getCartTotals();
    const deliveryTime = Math.floor(Math.random() * (35 - 25 + 1)) + 25;

    showModal({
        type: 'success',
        title: '\u{1F389} Order Confirmed!',
        message: 'Thank you for your order!',
        details: [
            { label: 'Total Items', value: cartSummary.totalItems },
            { label: 'Subtotal', value: formatCurrency(cartSummary.subtotal) },
            { label: 'Lucky Wheel Discount', value: `${cartSummary.discountPercent}%` },
            { label: 'Discount', value: `-${formatCurrency(cartSummary.discountAmount)}` },
            { label: 'Final Amount', value: formatCurrency(cartSummary.payableTotal) },
            { label: 'Estimated Delivery', value: `${deliveryTime} - ${deliveryTime + 5} mins` }
        ],
        primaryButton: {
            text: 'Continue Shopping',
            onclick: 'closeModal();'
        },
        secondaryButton: {
            text: 'View Cart',
            onclick: 'closeModal(); toggleCart();'
        }
    });

    // Clear cart after checkout
    cart = [];
    saveCart();
    localStorage.removeItem('foodieWheelState');
    luckyDiscountPercent = 0;
    hasSpunWheel = false;
    updateCartUI();
    toggleCart();
}

// Initialize cart UI on page load
document.addEventListener('DOMContentLoaded', () => {
    loadWheelState();
    updateCartUI();
});
