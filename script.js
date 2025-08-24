/**
 * =====================================================================================
 * | Advanced JavaScript for Harmonia Discord Music Bot Landing Page
 * |------------------------------------------------------------------------------------
 * | Author: Harmonia Bot Team
 * | Version: 3.0.0
 * | Description: Handles 5-theme system, scroll animations, dynamic header,
 * |              command copying, mobile navigation, and interactive features.
 * =====================================================================================
 */

document.addEventListener('DOMContentLoaded', () => {

    // =================================================================
    // SECTION 1: GLOBAL ELEMENT SELECTORS
    // =================================================================
    const header = document.querySelector('.main-header');
    const themeToggle = document.getElementById('theme-toggle');
    const themeMenu = document.getElementById('theme-menu');
    const themeOptions = document.querySelectorAll('.theme-option');
    const mobileNavToggle = document.getElementById('mobile-nav-toggle');
    const navMenu = document.querySelector('.navbar-nav');
    const commandItems = document.querySelectorAll('.command');
    const animatedElements = document.querySelectorAll('.feature-card, .command-category, .about-content');

    // =================================================================
    // SECTION 2: ADVANCED 5-THEME SYSTEM
    // =================================================================
    const themes = ['auto', 'light', 'dark', 'pink', 'classic'];
    
    const applyTheme = (theme) => {
        // Remove all theme classes
        document.body.classList.remove('auto-theme', 'light-theme', 'dark-theme', 'pink-theme', 'classic-theme');
        
        // Add the selected theme class
        document.body.classList.add(`${theme}-theme`);
        
        // Update localStorage
        localStorage.setItem('Harmonia-theme', theme);
        
        // Update active state in theme menu
        updateThemeMenuState(theme);
        
        // Trigger theme change event
        document.dispatchEvent(new CustomEvent('themeChanged', { detail: { theme } }));
    };

    const updateThemeMenuState = (activeTheme) => {
        themeOptions.forEach(option => {
            const theme = option.dataset.theme;
            if (theme === activeTheme) {
                option.classList.add('active');
            } else {
                option.classList.remove('active');
            }
        });
    };

    const getSystemTheme = () => {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    };

    const initializeTheme = () => {
        const savedTheme = localStorage.getItem('Harmonia-theme') || 'auto';
        applyTheme(savedTheme);
    };

    // Theme toggle dropdown functionality
    if (themeToggle && themeMenu) {
        themeToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            themeMenu.classList.toggle('active');
        });

        // Close theme menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!themeToggle.contains(e.target) && !themeMenu.contains(e.target)) {
                themeMenu.classList.remove('active');
            }
        });
    }

    // Theme option selection
    themeOptions.forEach(option => {
        option.addEventListener('click', (e) => {
            e.preventDefault();
            const selectedTheme = option.dataset.theme;
            applyTheme(selectedTheme);
            themeMenu.classList.remove('active');
        });
    });

    // Listen for system theme changes when auto theme is selected
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        const currentTheme = localStorage.getItem('Harmonia-theme') || 'auto';
        if (currentTheme === 'auto') {
            // Re-apply auto theme to pick up system changes
            applyTheme('auto');
        }
    });

    // =================================================================
    // SECTION 3: DYNAMIC HEADER ON SCROLL
    // =================================================================
    const handleHeaderScroll = () => {
        if (!header) return;

        if (window.scrollY > 20) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };

    let ticking = false;
    const throttledScrollHandler = () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                handleHeaderScroll();
                ticking = false;
            });
            ticking = true;
        }
    };

    window.addEventListener('scroll', throttledScrollHandler, { passive: true });

    // =================================================================
    // SECTION 4: INTERSECTION OBSERVER FOR ANIMATIONS
    // =================================================================
    const observerOptions = {
        root: null,
        rootMargin: '0px 0px -50px 0px',
        threshold: 0.1
    };

    const animationObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                animationObserver.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observe elements for animation
    const elementsToAnimate = document.querySelectorAll('.feature-card, .stat, .command-category');
    elementsToAnimate.forEach(el => {
        animationObserver.observe(el);
    });

    // =================================================================
    // SECTION 5: COMMAND COPY-TO-CLIPBOARD WITH ENHANCED UX
    // =================================================================
    const createCopyTooltip = (targetElement, text = 'Copied!') => {
        const tooltip = document.createElement('div');
        tooltip.className = 'copy-tooltip show';
        tooltip.textContent = text;
        
        document.body.appendChild(tooltip);
        
        const targetRect = targetElement.getBoundingClientRect();
        const tooltipRect = tooltip.getBoundingClientRect();
        
        tooltip.style.position = 'absolute';
        tooltip.style.left = `${targetRect.left + window.scrollX + (targetRect.width / 2) - (tooltipRect.width / 2)}px`;
        tooltip.style.top = `${targetRect.top + window.scrollY - tooltipRect.height - 8}px`;
        tooltip.style.zIndex = '9999';
        
        // Animate out and remove
        setTimeout(() => {
            tooltip.classList.remove('show');
            setTimeout(() => tooltip.remove(), 200);
        }, 2000);
    };

    // Enhanced command copying with haptic feedback
    const copyCommand = async (commandText, element) => {
        try {
            await navigator.clipboard.writeText(commandText);
            
            // Visual feedback
            element.classList.add('copied');
            setTimeout(() => element.classList.remove('copied'), 200);
            
            // Tooltip feedback
            createCopyTooltip(element);
            
            // Haptic feedback on mobile
            if ('vibrate' in navigator) {
                navigator.vibrate(50);
            }
            
        } catch (err) {
            console.error('Copy failed:', err);
            createCopyTooltip(element, 'Copy failed');
            
            // Fallback selection method
            const textArea = document.createElement('textarea');
            textArea.value = commandText;
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                createCopyTooltip(element);
            } catch (fallbackErr) {
                console.error('Fallback copy also failed:', fallbackErr);
            }
            document.body.removeChild(textArea);
        }
    };

    // Add copy functionality to command elements
    commandItems.forEach(item => {
        item.style.cursor = 'pointer';
        item.setAttribute('title', 'Click to copy command');
        
        item.addEventListener('click', async (e) => {
            e.preventDefault();
            const strongElement = item.querySelector('strong');
            if (strongElement) {
                const commandText = strongElement.textContent.trim();
                await copyCommand(commandText, item);
            }
        });
        
        // Add hover effect
        item.addEventListener('mouseenter', () => {
            item.style.transform = 'translateX(4px)';
        });
        
        item.addEventListener('mouseleave', () => {
            item.style.transform = 'translateX(0)';
        });
    });

    // =================================================================
    // SECTION 6: MOBILE NAVIGATION
    // =================================================================
    const toggleMobileNav = () => {
        const isActive = navMenu.classList.contains('active');
        
        navMenu.classList.toggle('active');
        mobileNavToggle.classList.toggle('active');
        document.body.classList.toggle('nav-open');
        
        // Update ARIA attributes for accessibility
        const expanded = !isActive;
        mobileNavToggle.setAttribute('aria-expanded', expanded.toString());
        navMenu.setAttribute('aria-hidden', (!expanded).toString());
    };

    if (mobileNavToggle && navMenu) {
        mobileNavToggle.addEventListener('click', toggleMobileNav);
        
        // Close mobile nav when clicking on links
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                if (navMenu.classList.contains('active')) {
                    toggleMobileNav();
                }
            });
        });
        
        // Close mobile nav on escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navMenu.classList.contains('active')) {
                toggleMobileNav();
            }
        });
    }

    // =================================================================
    // SECTION 7: MUSIC PLAYER DEMO INTERACTIONS
    // =================================================================
    const musicPlayerDemo = document.querySelector('.music-player-demo');
    if (musicPlayerDemo) {
        const playButton = musicPlayerDemo.querySelector('.control-btn.primary');
        const progressFill = musicPlayerDemo.querySelector('.progress-fill');
        
        if (playButton && progressFill) {
            let isPlaying = false;
            let progressInterval;
            
            playButton.addEventListener('click', () => {
                isPlaying = !isPlaying;
                
                // Update button icon using Font Awesome classes
                const playIcon = 'fas fa-play';
                const pauseIcon = 'fas fa-pause';
                const skipIcon = 'fas fa-forward-step'; // Assuming this is the correct Font Awesome class for skip forward

                const buttonIconElement = playButton.querySelector('i'); // Target the <i> element for Font Awesome

                if (buttonIconElement) {
                    if (isPlaying) {
                        buttonIconElement.className = `control-btn primary ${pauseIcon}`;
                        startProgressAnimation();
                    } else {
                        buttonIconElement.className = `control-btn primary ${playIcon}`;
                        stopProgressAnimation();
                    }
                }
                
                // Update skip forward icons as well if they exist
                const skipButtons = musicPlayerDemo.querySelectorAll('.control-btn:not(.primary)');
                skipButtons.forEach(btn => {
                    const skipIconElement = btn.querySelector('i');
                    if (skipIconElement) {
                        skipIconElement.className = `control-btn ${skipIcon}`;
                    }
                });

                // Add visual feedback
                playButton.style.transform = 'scale(0.95)';
                setTimeout(() => {
                    playButton.style.transform = 'scale(1)';
                }, 150);
            });
            
            const startProgressAnimation = () => {
                let currentWidth = parseInt(progressFill.style.width) || 65;
                progressInterval = setInterval(() => {
                    currentWidth += 0.5;
                    if (currentWidth > 100) currentWidth = 0;
                    progressFill.style.width = `${currentWidth}%`;
                }, 100);
            };
            
            const stopProgressAnimation = () => {
                if (progressInterval) {
                    clearInterval(progressInterval);
                }
            };
        }
    }

    // =================================================================
    // SECTION 8: SMOOTH SCROLLING FOR ANCHOR LINKS
    // =================================================================
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            const targetId = link.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                e.preventDefault();
                const headerHeight = header ? header.offsetHeight : 0;
                const targetTop = targetElement.offsetTop - headerHeight - 20;
                
                window.scrollTo({
                    top: targetTop,
                    behavior: 'smooth'
                });
            }
        });
    });

    // =================================================================
    // SECTION 9: PERFORMANCE OPTIMIZATIONS
    // =================================================================
    
    // Lazy load images
    if ('IntersectionObserver' in window) {
        const lazyImages = document.querySelectorAll('img[data-src]');
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.add('loaded');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        lazyImages.forEach(img => imageObserver.observe(img));
    }

    // Preload critical resources
    const preloadLink = (href, as = 'fetch') => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.href = href;
        link.as = as;
        document.head.appendChild(link);
    };

    // =================================================================
    // SECTION 10: ACCESSIBILITY ENHANCEMENTS
    // =================================================================
    
    // Skip to main content link
    const skipLink = document.createElement('a');
    skipLink.href = '#main';
    skipLink.className = 'skip-link';
    skipLink.textContent = 'Skip to main content';
    document.body.insertBefore(skipLink, document.body.firstChild);

    // Keyboard navigation improvements
    document.addEventListener('keydown', (e) => {
        // Tab trapping for theme menu when open
        if (themeMenu && themeMenu.classList.contains('active')) {
            const focusableElements = themeMenu.querySelectorAll('.theme-option');
            const firstElement = focusableElements[0];
            const lastElement = focusableElements[focusableElements.length - 1];
            
            if (e.key === 'Tab') {
                if (e.shiftKey) {
                    if (document.activeElement === firstElement) {
                        e.preventDefault();
                        lastElement.focus();
                    }
                } else {
                    if (document.activeElement === lastElement) {
                        e.preventDefault();
                        firstElement.focus();
                    }
                }
            }
        }
    });

    // =================================================================
    // SECTION 11: INITIALIZATION & ERROR HANDLING
    // =================================================================
    const init = async () => {
        try {
            // Initialize theme system
            initializeTheme();
            
            // Initial header state
            handleHeaderScroll();
            
            // Add loaded class to body for CSS animations
            document.body.classList.add('loaded');
            
            // Initialize any other components
            console.log('🎵 Harmonia Bot Landing Page initialized successfully!');
            
        } catch (error) {
            console.error('Error initializing landing page:', error);
        }
    };

    // Run initialization
    init();

    // =================================================================
    // SECTION 12: EVENT LISTENERS & CLEANUP
    // =================================================================
    
    // Handle page visibility changes
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            // Page is hidden, pause any animations or timers
        } else {
            // Page is visible, resume animations
        }
    });

    // Handle window resize
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            // Recalculate any layout-dependent features
            handleHeaderScroll();
        }, 250);
    });

    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        // Clean up any intervals, observers, etc.
        if (animationObserver) {
            animationObserver.disconnect();
        }
    });

    // =================================================================
    // SECTION 13: CUSTOM EVENTS & API
    // =================================================================
    
    // Expose a simple API for external scripts
    window.HarmoniaBotUI = {
        setTheme: applyTheme,
        getCurrentTheme: () => localStorage.getItem('Harmonia-theme') || 'auto',
        getAvailableThemes: () => themes,
        toggleMobileNav,
        isThemeMenuOpen: () => themeMenu ? themeMenu.classList.contains('active') : false
    };

    // Custom events for theme changes
    document.addEventListener('themeChanged', (e) => {
        console.log(`Theme changed to: ${e.detail.theme}`);
    });

});

// =================================================================
// UTILITY FUNCTIONS
// =================================================================

// Debounce utility
const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
};

// Animation frame utility
const raf = (fn) => {
    return requestAnimationFrame(fn);
};

// Check if element is in viewport
const isInViewport = (element) => {
    const rect = element.getBoundingClientRect();
    return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
    );
};
