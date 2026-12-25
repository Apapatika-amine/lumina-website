/* ===========================================
   LUMINA - Main Scripts
   Theme, Navigation, Animations, Counters, Auth Forms
   =========================================== */

(function () {
    'use strict';

    /* ==========================================
       THEME MANAGEMENT
       ========================================== */
    var THEME_KEY = 'theme';

    function getInitialTheme() {
        var theme = null;
        try {
            theme = localStorage.getItem(THEME_KEY);
        } catch (e) {
            theme = null;
        }
        if (theme !== 'light' && theme !== 'dark') {
            var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
            theme = prefersDark ? 'dark' : 'light';
        }
        return theme;
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        try {
            localStorage.setItem(THEME_KEY, theme);
        } catch (e) { /* storage unavailable - ignore */ }
    }

    function initTheme() {
        var currentTheme = document.documentElement.getAttribute('data-theme') || getInitialTheme();
        applyTheme(currentTheme);

        var toggleBtn = document.getElementById('theme-toggle');
        if (toggleBtn) {
            toggleBtn.setAttribute('aria-pressed', currentTheme === 'dark' ? 'true' : 'false');
            toggleBtn.addEventListener('click', function () {
                var nextTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
                applyTheme(nextTheme);
                toggleBtn.setAttribute('aria-pressed', nextTheme === 'dark' ? 'true' : 'false');
            });
        }
    }

    /* ==========================================
       MOBILE NAVIGATION
       ========================================== */
    function initMobileNav() {
        var toggleBtn = document.getElementById('mobile-menu-toggle');
        var navLinks = document.getElementById('nav-links');
        if (!toggleBtn || !navLinks) { return; }

        function setOpen(open) {
            toggleBtn.classList.toggle('active', open);
            toggleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
            navLinks.classList.toggle('active', open);
        }

        toggleBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            setOpen(!navLinks.classList.contains('active'));
        });

        navLinks.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                if (window.innerWidth <= 768) {
                    setOpen(false);
                }
            });
        });

        document.addEventListener('click', function (e) {
            if (window.innerWidth > 768) { return; }
            if (
                navLinks.classList.contains('active') &&
                !navLinks.contains(e.target) &&
                !toggleBtn.contains(e.target)
            ) {
                setOpen(false);
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') { setOpen(false); }
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth > 768) { setOpen(false); }
        });
    }

    /* ==========================================
       SMOOTH SCROLL FOR ANCHOR LINKS
       ========================================== */
    function initSmoothScroll() {
        var links = document.querySelectorAll('a[href^="#"]');
        links.forEach(function (link) {
            var id = link.getAttribute('href').slice(1);
            if (!id || link.classList.contains('skip-link')) { return; }
            var target = document.getElementById(id);
            if (!target) { return; }
            link.addEventListener('click', function (e) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });
    }

    /* ==========================================
       SCROLL REVEAL ANIMATIONS
       ========================================== */
    function initReveal() {
        var revealElements = document.querySelectorAll('.section-header, .feature-card, .testimonial-card');
        revealElements.forEach(function (el) { el.classList.add('reveal-on-scroll'); });

        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        revealElements.forEach(function (el) { revealObserver.observe(el); });
    }

    /* ==========================================
       STATISTICS COUNTERS
       ========================================== */
    function initCounters() {
        var counters = document.querySelectorAll('.stat-number[data-target]');
        if (!counters.length) { return; }

        var animationId = null;

        function formatValue(value, decimals) {
            var str = decimals ? value.toFixed(decimals) : Math.round(value).toString();
            return Number(str).toLocaleString('en-US');
        }

        function runCounter(el) {
            var target = parseFloat(el.getAttribute('data-target'));
            var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
            var suffix = el.getAttribute('data-suffix') || '';
            var duration = 2000;
            var startTime = null;

            function step(timestamp) {
                if (!startTime) { startTime = timestamp; }
                var progress = Math.min((timestamp - startTime) / duration, 1);
                var eased = 1 - Math.pow(1 - progress, 3);
                var value = target * eased;
                el.textContent = formatValue(value, decimals) + suffix;
                if (progress < 1) {
                    animationId = requestAnimationFrame(step);
                } else {
                    el.textContent = formatValue(target, decimals) + suffix;
                }
            }

            if (animationId) { cancelAnimationFrame(animationId); }
            animationId = requestAnimationFrame(step);
        }

        var counterObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    runCounter(entry.target);
                    counterObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(function (el) { counterObserver.observe(el); });
    }

    /* ==========================================
       BACK TO TOP
       ========================================== */
    function initBackToTop() {
        var backToTopBtn = document.getElementById('back-to-top');
        if (!backToTopBtn) { return; }

        function toggleVisibility() {
            backToTopBtn.classList.toggle('show', window.scrollY > 400);
        }

        window.addEventListener('scroll', toggleVisibility, { passive: true });
        toggleVisibility();

        backToTopBtn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ==========================================
       HERO PARTICLES
       ========================================== */
    function initParticles() {
        var container = document.querySelector('.hero-particles');
        if (!container) { return; }

        var count = 14;
        for (var i = 0; i < count; i++) {
            var particle = document.createElement('span');
            particle.className = 'particle';
            var size = 2 + Math.random() * 4;
            particle.style.width = size + 'px';
            particle.style.height = size + 'px';
            particle.style.left = (Math.random() * 100) + '%';
            particle.style.setProperty('--particle-duration', (6 + Math.random() * 6) + 's');
            particle.style.setProperty('--particle-delay', (-Math.random() * 8) + 's');
            container.appendChild(particle);
        }
    }

    /* ==========================================
       PASSWORD TOGGLE
       ========================================== */
    function initPasswordToggles() {
        document.querySelectorAll('.password-toggle').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var field = btn.parentElement;
                var input = field ? field.querySelector('input') : null;
                if (!input) { return; }
                var isText = input.type === 'text';
                input.type = isText ? 'password' : 'text';
                btn.setAttribute('aria-label', isText ? 'Show password' : 'Hide password');
                btn.setAttribute('aria-pressed', String(isText));
            });
        });
    }

    /* ==========================================
       FORM HELPERS (shared by auth forms)
       ========================================== */
    function clearAlerts(prefix) {
        ['error', 'success', 'info'].forEach(function (type) {
            var el = document.getElementById(prefix + '-' + type);
            if (el) { el.hidden = true; el.textContent = ''; }
        });
    }

    function showAlert(prefix, type, message) {
        var el = document.getElementById(prefix + '-' + type);
        if (!el) { return; }
        el.textContent = message;
        el.hidden = false;
    }

    function setFieldError(input, message) {
        var group = input.closest('.form-group') || input.closest('.terms-group') || input.parentElement;
        if (group) { group.classList.add('has-error'); }
        input.setAttribute('aria-invalid', 'true');
        var errorEl = group ? group.querySelector('.field-error') : input.parentElement.querySelector('.field-error');
        if (errorEl) { errorEl.textContent = message; }
    }

    function clearFieldError(input) {
        var group = input.closest('.form-group') || input.closest('.terms-group') || input.parentElement;
        if (group) { group.classList.remove('has-error'); }
        input.removeAttribute('aria-invalid');
        var errorEl = group ? group.querySelector('.field-error') : input.parentElement.querySelector('.field-error');
        if (errorEl) { errorEl.textContent = ''; }
    }

    function validateEmail(input) {
        var value = input.value.trim();
        if (!value) { return 'Email is required.'; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) { return 'Please enter a valid email address.'; }
        return '';
    }

    function validatePassword(input) {
        var value = input.value;
        if (!value) { return 'Password is required.'; }
        if (value.length < 8) { return 'Password must be at least 8 characters long.'; }
        return '';
    }

    function getSubmitBtn(form) {
        return form.querySelector('button[type="submit"]');
    }

    function setLoading(form, isLoading) {
        var btn = getSubmitBtn(form);
        if (!btn) { return; }
        if (isLoading) {
            btn.classList.add('is-loading');
            btn.disabled = true;
        } else {
            btn.classList.remove('is-loading');
            btn.disabled = false;
        }
    }

    /* ==========================================
       LOGIN FORM
       ========================================== */
    function initLoginForm() {
        var form = document.getElementById('login-form');
        if (!form) { return; }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            if (getSubmitBtn(form).classList.contains('is-loading')) { return; }

            clearAlerts('login');
            var email = form.querySelector('#login-email');
            var password = form.querySelector('#login-password');
            var rememberMe = form.querySelector('#remember-me');
            var valid = true;

            var emailError = validateEmail(email);
            if (emailError) { setFieldError(email, emailError); valid = false; } else { clearFieldError(email); }

            var passwordError = validatePassword(password);
            if (passwordError) { setFieldError(password, passwordError); valid = false; } else { clearFieldError(password); }

            if (!valid) {
                var firstInvalid = form.querySelector('[aria-invalid="true"]');
                if (firstInvalid) { firstInvalid.focus(); }
                return;
            }

            setLoading(form, true);
            // Frontend-only demo flow: simulate request while preparing for API integration.
            setTimeout(function () {
                setLoading(form, false);
                showAlert('login', 'success', 'Signed in successfully! Welcome back to Lumina.');
                var shouldRemember = rememberMe && rememberMe.checked;
                var emailValue = email.value.trim();
                form.reset();
                if (shouldRemember) {
                    try { localStorage.setItem('lumina_remembered_email', emailValue); } catch (err) { /* ignore */ }
                }
            }, 1400);
        });
    }

    /* ==========================================
       SIGNUP FORM
       ========================================== */
    function initSignupForm() {
        var form = document.getElementById('signup-form');
        if (!form) { return; }

        var passwordInput = form.querySelector('#signup-password');
        var strengthFill = form.querySelector('.strength-fill');
        var strengthLabel = form.querySelector('.strength-label');

        function updateStrength(value) {
            var score = 0;
            if (value.length >= 8) { score++; }
            if (value.length >= 12) { score++; }
            if (/[a-z]/.test(value) && /[A-Z]/.test(value)) { score++; }
            if (/\d/.test(value)) { score++; }
            if (/[^A-Za-z0-9]/.test(value)) { score++; }
            score = Math.min(score, 5);

            var percent = (score / 5) * 100;
            var level = score <= 2 ? 'weak' : score <= 3 ? 'fair' : score === 4 ? 'good' : 'strong';
            strengthFill.style.width = percent + '%';
            strengthFill.className = 'strength-fill strength-' + level;
            strengthLabel.textContent = value
                ? 'Password strength: ' + level.charAt(0).toUpperCase() + level.slice(1)
                : 'Password strength: Weak';
        }

        passwordInput.addEventListener('input', function () {
            updateStrength(passwordInput.value);
        });

        form.addEventListener('reset', function () {
            strengthFill.style.width = '0';
            strengthFill.className = 'strength-fill';
            strengthLabel.textContent = 'Password strength: Weak';
        });

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            if (getSubmitBtn(form).classList.contains('is-loading')) { return; }

            clearAlerts('signup');
            var name = form.querySelector('#signup-name');
            var email = form.querySelector('#signup-email');
            var password = form.querySelector('#signup-password');
            var confirmPassword = form.querySelector('#signup-confirm-password');
            var terms = form.querySelector('#terms');
            var valid = true;

            var nameError = '';
            if (!name.value.trim()) { nameError = 'Full name is required.'; }
            if (nameError) { setFieldError(name, nameError); valid = false; } else { clearFieldError(name); }

            var emailError = validateEmail(email);
            if (emailError) { setFieldError(email, emailError); valid = false; } else { clearFieldError(email); }

            var passwordError = validatePassword(password);
            if (passwordError) { setFieldError(password, passwordError); valid = false; } else { clearFieldError(password); }

            var confirmError = '';
            if (!confirmPassword.value) { confirmError = 'Please confirm your password.'; }
            else if (confirmPassword.value !== password.value) { confirmError = 'Passwords do not match.'; }
            if (confirmError) { setFieldError(confirmPassword, confirmError); valid = false; } else { clearFieldError(confirmPassword); }

            if (!terms.checked) {
                setFieldError(terms, 'You must accept the terms and conditions to continue.');
                valid = false;
            }

            if (!valid) {
                var firstInvalid = form.querySelector('[aria-invalid="true"]');
                if (firstInvalid) { firstInvalid.focus(); }
                return;
            }

            setLoading(form, true);
            setTimeout(function () {
                setLoading(form, false);
                showAlert('signup', 'success', 'Account created successfully! Check your inbox to verify your email.');
                form.reset();
            }, 1400);
        });
    }

    /* ==========================================
       FORGOT PASSWORD VIEW
       ========================================== */
    function initForgotPassword() {
        var forgotLink = document.getElementById('forgot-password-link');
        var backToLoginLink = document.getElementById('back-to-login-link');
        var forgotForm = document.getElementById('forgot-password-form');
        var loginView = document.getElementById('login-view');
        var forgotView = document.getElementById('forgot-view');

        if (forgotLink && loginView && forgotView) {
            forgotLink.addEventListener('click', function (e) {
                e.preventDefault();
                loginView.hidden = true;
                forgotView.hidden = false;
                if (forgotForm) { forgotForm.reset(); }
            });
        }

        if (backToLoginLink && forgotForm) {
            backToLoginLink.addEventListener('click', function (e) {
                e.preventDefault();
                forgotView.hidden = true;
                loginView.hidden = false;
            });
        }

        if (forgotForm) {
            forgotForm.addEventListener('submit', function (e) {
                e.preventDefault();
                if (getSubmitBtn(forgotForm).classList.contains('is-loading')) { return; }
                var email = forgotForm.querySelector('#forgot-email');
                var error = validateEmail(email);
                if (error) {
                    setFieldError(email, error);
                    return;
                }
                clearFieldError(email);
                setLoading(forgotForm, true);
                setTimeout(function () {
                    setLoading(forgotForm, false);
                    showAlert('forgot', 'info', 'If an account exists for that email, password reset instructions have been sent.');
                    forgotForm.reset();
                }, 1200);
            });
        }
    }

    /* ==========================================
       INITIALIZE
       ========================================== */
    function initAll() {
        initTheme();
        initMobileNav();
        initSmoothScroll();
        initReveal();
        initCounters();
        initBackToTop();
        initParticles();
        initPasswordToggles();
        initLoginForm();
        initSignupForm();
        initForgotPassword();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAll);
    } else {
        initAll();
    }
})();
