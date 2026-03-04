/* ============================================================================
   GLOBAL STATE & CONFIG
   ============================================================================ */

const config = {
    headerHideThreshold: 100,
    mobileBreakpoint: 768,
};

const state = {
    lastScrollY: 0,
    scrollDirection: 'down',
    menuOpen: false,
    headerHidden: false,
};

/* ============================================================================
   DOM REFERENCES
   ============================================================================ */

const elements = {
    stickyHeader: document.getElementById('stickyHeader'),
    menuToggle: document.getElementById('menuToggle'),
    mobileNav: document.getElementById('mobileNav'),
    mobileCTA: document.getElementById('mobileCTA'),
    videoTrigger: document.getElementById('videoTrigger'),
    videoModal: document.getElementById('videoModal'),
    closeModal: document.getElementById('closeModal'),
    faqQuestions: document.querySelectorAll('.faq-question'),
};

/* ============================================================================
   INITIALIZATION
   ============================================================================ */

function init() {
    setupEventListeners();
    handleHeroScroll();
    showMobileCTA();
}

/* ============================================================================
   EVENT LISTENERS SETUP
   ============================================================================ */

function setupEventListeners() {
    // Menu toggle
    elements.menuToggle?.addEventListener('click', toggleMenu);

    // Navigation links
    document.querySelectorAll('.mobile-nav .nav-link, .nav-link').forEach(link => {
        link.addEventListener('click', handleNavClick);
    });

    // Video trigger
    elements.videoTrigger?.addEventListener('click', openVideoModal);
    elements.closeModal?.addEventListener('click', closeVideoModal);
    elements.videoModal?.addEventListener('click', closeVideoModalOnBackdrop);

    // FAQ accordion
    elements.faqQuestions.forEach(question => {
        question.addEventListener('click', handleFaqToggle);
    });

    // Scroll events
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleResize);

    // CTA buttons
    document.querySelectorAll('.btn-primary, .btn-secondary').forEach(btn => {
        btn.addEventListener('click', handleCTAClick);
    });
}

/* ============================================================================
   MENU TOGGLE
   ============================================================================ */

function toggleMenu() {
    state.menuOpen = !state.menuOpen;
    elements.menuToggle.setAttribute('aria-expanded', state.menuOpen);
    elements.mobileNav.classList.toggle('active', state.menuOpen);

    // Prevent body scroll when menu is open
    document.body.style.overflow = state.menuOpen ? 'hidden' : '';
}

function closeMenu() {
    state.menuOpen = false;
    elements.menuToggle?.setAttribute('aria-expanded', false);
    elements.mobileNav?.classList.remove('active');
    document.body.style.overflow = '';
}

/* ============================================================================
   NAVIGATION CLICK HANDLER
   ============================================================================ */

function handleNavClick(e) {
    const href = e.target.getAttribute('href');
    
    if (href && href.startsWith('#')) {
        e.preventDefault();
        closeMenu();
        
        const sectionId = href.substring(1);
        scrollToSection(`#${sectionId}`);
    }
}

/* ============================================================================
   SMOOTH SCROLL UTILITY
   ============================================================================ */

function scrollToSection(selector) {
    const element = document.querySelector(selector);
    
    if (element) {
        const headerHeight = elements.stickyHeader?.offsetHeight || 0;
        const targetPosition = element.offsetTop - headerHeight;
        
        window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
        });
    }
}

/* ============================================================================
   SCROLL HANDLING
   ============================================================================ */

function handleScroll() {
    const currentScrollY = window.scrollY;

    // Detect scroll direction
    if (currentScrollY > state.lastScrollY) {
        state.scrollDirection = 'down';
    } else {
        state.scrollDirection = 'up';
    }

    // Hide/show sticky header
    handleStickyHeader(currentScrollY);

    // Handle mobile CTA visibility
    showMobileCTA();

    state.lastScrollY = currentScrollY;
}

function handleStickyHeader(scrollY) {
    if (!elements.stickyHeader) return;

    const shouldHide = scrollY > config.headerHideThreshold && state.scrollDirection === 'down';
    const isCurrentlyHidden = state.headerHidden;

    if (shouldHide !== isCurrentlyHidden) {
        elements.stickyHeader.classList.toggle('scroll-down', shouldHide);
        elements.stickyHeader.classList.toggle('scroll-up', !shouldHide);
        state.headerHidden = shouldHide;
    }
}

function handleHeroScroll() {
    const heroSection = document.getElementById('hero');
    if (!heroSection) return;

    const heroHeight = heroSection.offsetHeight;
    const scrollPercentage = (window.scrollY / heroHeight) * 100;

    // Adjust parallax or opacity based on scroll
    const heroBg = heroSection.querySelector('.hero-bg');
    if (heroBg && scrollPercentage < 100) {
        heroBg.style.transform = `translateY(${scrollPercentage * 0.3}px)`;
    }
}

/* ============================================================================
   MOBILE CTA VISIBILITY
   ============================================================================ */

function showMobileCTA() {
    if (window.innerWidth > config.mobileBreakpoint) {
        elements.mobileCTA?.classList.remove('active');
        return;
    }

    const heroSection = document.getElementById('hero');
    if (!heroSection) return;

    const heroBottom = heroSection.offsetTop + heroSection.offsetHeight;
    const shouldShow = window.scrollY > heroBottom - 200; // Show when hero is mostly out of view

    elements.mobileCTA?.classList.toggle('active', shouldShow);
}

/* ============================================================================
   VIDEO MODAL
   ============================================================================ */

function openVideoModal(e) {
    e.preventDefault();
    elements.videoModal?.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // Focus on close button for accessibility
    elements.closeModal?.focus();
}

function closeVideoModal() {
    elements.videoModal?.classList.remove('active');
    document.body.style.overflow = '';
    
    // Return focus to trigger button
    elements.videoTrigger?.focus();
}

function closeVideoModalOnBackdrop(e) {
    if (e.target === elements.videoModal) {
        closeVideoModal();
    }
}

// Close modal on Escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && elements.videoModal?.classList.contains('active')) {
        closeVideoModal();
    }
});

/* ============================================================================
   FAQ ACCORDION
   ============================================================================ */

function handleFaqToggle(e) {
    const button = e.currentTarget;
    const isExpanded = button.getAttribute('aria-expanded') === 'true';
    const answerId = button.getAttribute('aria-controls');
    const answerElement = document.getElementById(answerId);

    if (!answerElement) return;

    // Close all other FAQ items
    elements.faqQuestions.forEach(q => {
        if (q !== button) {
            q.setAttribute('aria-expanded', 'false');
            const id = q.getAttribute('aria-controls');
            const answer = document.getElementById(id);
            if (answer) {
                answer.setAttribute('hidden', '');
            }
        }
    });

    // Toggle current item
    const newState = !isExpanded;
    button.setAttribute('aria-expanded', newState);

    if (newState) {
        answerElement.removeAttribute('hidden');
        button.classList.add('expanded');
    } else {
        answerElement.setAttribute('hidden', '');
        button.classList.remove('expanded');
    }
}

/* ============================================================================
   CTA CLICK HANDLER
   ============================================================================ */

function handleCTAClick(e) {
    const button = e.target.closest('.btn');
    const text = button?.textContent.trim() || '';

    // Track CTA clicks (analytics placeholder)
    if (text.includes('Download')) {
        trackEvent('cta_click', 'download_free');
    } else if (text.includes('Wishlist')) {
        trackEvent('cta_click', 'wishlist_steam');
    } else {
        trackEvent('cta_click', text);
    }
}

/* ============================================================================
   ANALYTICS PLACEHOLDER
   ============================================================================ */

function trackEvent(category, action, label = '') {
    console.log(`Track: ${category} > ${action}${label ? ` > ${label}` : ''}`);
    
    // Replace with your actual analytics implementation
    // Example: gtag('event', action, { 'event_category': category, 'event_label': label });
}

/* ============================================================================
   RESIZE HANDLER
   ============================================================================ */

function handleResize() {
    // Close menu on resize to desktop
    if (window.innerWidth > config.mobileBreakpoint) {
        closeMenu();
    }

    // Update mobile CTA visibility
    showMobileCTA();

    // Recalculate sticky header height if needed
    handleScroll();
}

/* ============================================================================
   LAZY LOADING SETUP (for future image support)
   ============================================================================ */

function setupLazyLoading() {
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                        observer.unobserve(img);
                    }
                    
                    if (img.dataset.srcset) {
                        img.srcset = img.dataset.srcset;
                        img.removeAttribute('data-srcset');
                    }
                }
            });
        }, {
            rootMargin: '50px'
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
}

/* ============================================================================
   HERO PARALLAX IMPROVEMENT
   ============================================================================ */

function enableHeroParallax() {
    const heroSection = document.getElementById('hero');
    if (!heroSection) return;

    window.addEventListener('scroll', () => {
        handleHeroScroll();
    });
}

/* ============================================================================
   PERFORMANCE: SCROLL THROTTLING
   ============================================================================ */

function throttle(func, wait) {
    let timeout;
    let previous = 0;

    return function executedFunction(...args) {
        const now = Date.now();
        const remaining = wait - (now - previous);

        if (remaining <= 0 || remaining > wait) {
            if (timeout) {
                clearTimeout(timeout);
                timeout = null;
            }
            previous = now;
            func.apply(this, args);
        } else if (!timeout) {
            timeout = setTimeout(() => {
                previous = Date.now();
                timeout = null;
                func.apply(this, args);
            }, remaining);
        }
    };
}

// Apply throttling to scroll event
const throttledScroll = throttle(handleScroll, 16); // ~60fps
window.addEventListener('scroll', throttledScroll, { passive: true });

/* ============================================================================
   PERFORMANCE: PREFETCH & PRELOAD
   ============================================================================ */

function setupResourceHints() {
    // Preload critical resources if needed
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.as = 'image';
    link.href = 'placeholder-video.mp4';
    document.head.appendChild(link);
}

/* ============================================================================
   STARTUP
   ============================================================================ */

// Wait for DOM to be ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Setup additional features once assets are loaded
window.addEventListener('load', () => {
    setupLazyLoading();
    enableHeroParallax();
    setupResourceHints();
});
