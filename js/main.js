/**
 * VoltMind AI Website - Main JavaScript
 * Professional B2B website interactions and form handling
 */

// =============================================================================
// MOBILE MENU TOGGLE
// =============================================================================
document.addEventListener('DOMContentLoaded', function() {
  const mobileToggle = document.querySelector('.header__mobile-toggle');
  const nav = document.querySelector('.header__nav');

  if (mobileToggle && nav) {
    mobileToggle.addEventListener('click', function() {
      nav.classList.toggle('active');

      // Animate hamburger icon
      const spans = this.querySelectorAll('span');
      if (nav.classList.contains('active')) {
        spans[0].style.transform = 'rotate(45deg) translateY(7px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translateY(-7px)';
      } else {
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      }
    });

    // Close menu when clicking outside
    document.addEventListener('click', function(e) {
      if (!e.target.closest('.header__nav') && !e.target.closest('.header__mobile-toggle')) {
        nav.classList.remove('active');
        const spans = mobileToggle.querySelectorAll('span');
        spans[0].style.transform = 'none';
        spans[1].style.opacity = '1';
        spans[2].style.transform = 'none';
      }
    });
  }
});

// =============================================================================
// FORM VALIDATION AND SUBMISSION
// =============================================================================

// Email validation
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Phone validation (basic)
function isValidPhone(phone) {
  const phoneRegex = /^[\d\s\-\(\)]+$/;
  return phone === '' || phoneRegex.test(phone);
}

// Show form message. Falls back to a message element created just below the
// form so every form can report status inline rather than through alert().
function showFormMessage(formId, message, type) {
  const form = document.getElementById(formId);
  let messageDiv = document.getElementById('formMessage');

  if (!messageDiv && form) {
    messageDiv = document.createElement('div');
    messageDiv.id = 'formMessage';
    form.insertAdjacentElement('afterend', messageDiv);
  }
  if (!messageDiv) return;

  messageDiv.textContent = message;
  messageDiv.style.display = 'block';
  messageDiv.setAttribute('role', 'status');
  messageDiv.setAttribute('aria-live', 'polite');
  messageDiv.className = type === 'success' ? 'form__success' : 'form__error';

  // Scroll to message
  messageDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Single submission path for every form on the site.
// Resolves only when the server confirms the lead was actually delivered.
async function submitLead(formType, payload) {
  const response = await fetch('/api/lead', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ formType: formType, ...payload }),
  });

  let data = {};
  try {
    data = await response.json();
  } catch (e) {
    // Non-JSON response — treat as failure rather than assuming success.
  }

  if (!response.ok || !data.success) {
    throw new Error(data.error || 'We could not submit your message. Please email info@voltmindai.co or call (615) 549-7229.');
  }
  return data;
}

// Wires a form to the lead endpoint with loading state and honest error reporting.
function wireForm(form, formType, collect, successMessage) {
  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    const payload = collect();
    if (payload === null) return; // validation already reported

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.textContent;
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;

    try {
      await submitLead(formType, payload);
      trackFormSubmission(formType);
      showFormMessage(form.id, successMessage, 'success');
      form.reset();
    } catch (err) {
      showFormMessage(form.id, err.message, 'error');
    } finally {
      submitBtn.textContent = originalBtnText;
      submitBtn.disabled = false;
    }
  });
}

// Contact Form Handler
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  wireForm(contactForm, 'contact', function () {
    const formData = {
      firstname: document.getElementById('contact-firstname').value.trim(),
      lastname: document.getElementById('contact-lastname').value.trim(),
      email: document.getElementById('contact-email').value.trim(),
      phone: document.getElementById('contact-phone').value.trim(),
      company: document.getElementById('contact-company').value.trim(),
      industry: document.getElementById('contact-industry').value,
      interest: document.getElementById('contact-interest').value,
      budget: document.getElementById('contact-budget').value,
      message: document.getElementById('contact-message').value.trim(),
      privacy: document.getElementById('contact-privacy').checked,
      website: contactForm.querySelector('[name="website"]')?.value || ''
    };

    if (!isValidEmail(formData.email)) {
      showFormMessage('contactForm', 'Please enter a valid email address.', 'error');
      return null;
    }
    if (!isValidPhone(formData.phone)) {
      showFormMessage('contactForm', 'Please enter a valid phone number.', 'error');
      return null;
    }
    if (!formData.privacy) {
      showFormMessage('contactForm', 'Please agree to the privacy policy.', 'error');
      return null;
    }
    return formData;
  }, 'Thank you for your message! We\'ll get back to you within one business day.');
}

// Lead Magnet Form Handler (Homepage)
const leadMagnetForm = document.getElementById('leadMagnetForm');
if (leadMagnetForm) {
  wireForm(leadMagnetForm, 'lead-magnet', function () {
    const formData = {
      name: document.getElementById('lead-name').value.trim(),
      email: document.getElementById('lead-email').value.trim(),
      company: document.getElementById('lead-company').value.trim(),
      employees: document.getElementById('lead-employees').value,
      privacy: document.getElementById('lead-privacy').checked,
      website: leadMagnetForm.querySelector('[name="website"]')?.value || ''
    };

    if (!isValidEmail(formData.email)) {
      showFormMessage('leadMagnetForm', 'Please enter a valid email address.', 'error');
      return null;
    }
    if (!formData.privacy) {
      showFormMessage('leadMagnetForm', 'Please agree to receive the AI Readiness Assessment.', 'error');
      return null;
    }
    return formData;
  }, 'Thanks! We\'ve received your request and will send your AI Readiness Assessment shortly.');
}

// Newsletter Subscription Handler (Footer, on every page)
// Each footer has an email input and a Subscribe button inside .footer__newsletter.
async function subscribeFromFooter(container) {
  const emailInput = container.querySelector('input[type="email"]');
  const button = container.querySelector('button');
  if (!emailInput) return;

  const email = emailInput.value.trim();
  if (!isValidEmail(email)) {
    showFooterSubscribeMessage(container, 'Please enter a valid email address.', 'error');
    return;
  }

  const originalText = button ? button.textContent : '';
  if (button) {
    button.textContent = 'Subscribing...';
    button.disabled = true;
  }

  try {
    // Clicking Subscribe is an explicit opt-in by the visitor.
    await submitLead('newsletter', { email: email, privacy: true });
    trackFormSubmission('newsletter-footer');
    showFooterSubscribeMessage(container, "Thanks! You're subscribed.", 'success');
    emailInput.value = '';
  } catch (err) {
    showFooterSubscribeMessage(container, err.message, 'error');
  } finally {
    if (button) {
      button.textContent = originalText;
      button.disabled = false;
    }
  }
}

function showFooterSubscribeMessage(container, message, type) {
  let el = container.querySelector('.footer__newsletter-message');
  if (!el) {
    el = document.createElement('p');
    el.className = 'footer__newsletter-message';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.style.cssText = 'margin-top:8px;font-size:13px;flex-basis:100%;';
    container.appendChild(el);
  }
  el.textContent = message;
  el.style.color = type === 'success' ? '#059669' : '#F87171';
}

document.querySelectorAll('.footer__newsletter').forEach(function (container) {
  const button = container.querySelector('button');
  const emailInput = container.querySelector('input[type="email"]');
  if (button) {
    button.type = 'button';
    button.addEventListener('click', function () { subscribeFromFooter(container); });
  }
  if (emailInput) {
    emailInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        subscribeFromFooter(container);
      }
    });
  }
});

// Newsletter form on Resources page
const newsletterForm = document.querySelector('#newsletter-email')?.closest('form');
if (newsletterForm) {
  if (!newsletterForm.id) newsletterForm.id = 'newsletterForm';

  wireForm(newsletterForm, 'newsletter', function () {
    const formData = {
      name: document.getElementById('newsletter-name').value.trim(),
      email: document.getElementById('newsletter-email').value.trim(),
      privacy: document.getElementById('newsletter-privacy').checked,
      website: newsletterForm.querySelector('[name="website"]')?.value || ''
    };

    if (!isValidEmail(formData.email)) {
      showFormMessage(newsletterForm.id, 'Please enter a valid email address.', 'error');
      return null;
    }
    if (!formData.privacy) {
      showFormMessage(newsletterForm.id, 'Please agree to receive the newsletter.', 'error');
      return null;
    }
    return formData;
  }, 'Welcome! You\'ve been subscribed to our newsletter.');
}

// =============================================================================
// SMOOTH SCROLL FOR ANCHOR LINKS
// =============================================================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const href = this.getAttribute('href');

    // Skip if it's just "#"
    if (href === '#') return;

    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();

      // Close mobile menu if open
      const nav = document.querySelector('.header__nav');
      if (nav && nav.classList.contains('active')) {
        nav.classList.remove('active');
      }

      // Scroll to target
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// =============================================================================
// ACTIVE NAV LINK HIGHLIGHTING
// =============================================================================
function setActiveNavLink() {
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  const navLinks = document.querySelectorAll('.header__nav-link');

  navLinks.forEach(link => {
    const linkPage = link.getAttribute('href');
    if (linkPage === currentPage ||
        (currentPage === '' && linkPage === 'index.html') ||
        (currentPage === '/' && linkPage === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

// Set active link on page load
document.addEventListener('DOMContentLoaded', setActiveNavLink);

// =============================================================================
// SCROLL TO TOP BUTTON (Optional Enhancement)
// =============================================================================
let scrollTopBtn;

function createScrollTopButton() {
  scrollTopBtn = document.createElement('button');
  scrollTopBtn.innerHTML = '↑';
  scrollTopBtn.className = 'scroll-top-btn';
  scrollTopBtn.setAttribute('aria-label', 'Scroll to top');
  scrollTopBtn.style.cssText = `
    position: fixed;
    bottom: 32px;
    right: 32px;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background-color: #2563EB;
    color: white;
    font-size: 24px;
    border: none;
    cursor: pointer;
    opacity: 0;
    visibility: hidden;
    transition: all 0.3s ease;
    z-index: 999;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  `;

  scrollTopBtn.addEventListener('click', function() {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

  document.body.appendChild(scrollTopBtn);
}

function toggleScrollTopButton() {
  if (!scrollTopBtn) return;

  if (window.pageYOffset > 500) {
    scrollTopBtn.style.opacity = '1';
    scrollTopBtn.style.visibility = 'visible';
  } else {
    scrollTopBtn.style.opacity = '0';
    scrollTopBtn.style.visibility = 'hidden';
  }
}

// Initialize scroll to top button
document.addEventListener('DOMContentLoaded', function() {
  createScrollTopButton();
  window.addEventListener('scroll', toggleScrollTopButton);
});

// =============================================================================
// ANALYTICS & TRACKING (Placeholder)
// =============================================================================

// Google Analytics placeholder
// Replace with your actual Google Analytics tracking code
function initAnalytics() {
  // Example Google Analytics initialization
  /*
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'GA_MEASUREMENT_ID');
  */

  console.log('Analytics initialized (placeholder)');
}

// Track form submissions
function trackFormSubmission(formName) {
  console.log('Form submission tracked:', formName);

  // Example Google Analytics event tracking
  /*
  if (typeof gtag === 'function') {
    gtag('event', 'form_submission', {
      'event_category': 'engagement',
      'event_label': formName
    });
  }
  */
}

// Track button clicks
function trackButtonClick(buttonName) {
  console.log('Button click tracked:', buttonName);

  // Example tracking
  /*
  if (typeof gtag === 'function') {
    gtag('event', 'button_click', {
      'event_category': 'engagement',
      'event_label': buttonName
    });
  }
  */
}

// Initialize analytics on page load
document.addEventListener('DOMContentLoaded', initAnalytics);

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

// Debounce function for performance
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Format phone number (US format)
function formatPhoneNumber(value) {
  const phoneNumber = value.replace(/\D/g, '');
  const match = phoneNumber.match(/^(\d{3})(\d{3})(\d{4})$/);
  if (match) {
    return '(' + match[1] + ') ' + match[2] + '-' + match[3];
  }
  return value;
}

// Auto-format phone inputs
document.addEventListener('DOMContentLoaded', function() {
  const phoneInputs = document.querySelectorAll('input[type="tel"]');
  phoneInputs.forEach(input => {
    input.addEventListener('blur', function() {
      if (this.value) {
        this.value = formatPhoneNumber(this.value);
      }
    });
  });
});

// =============================================================================
// ACCESSIBILITY ENHANCEMENTS
// =============================================================================

// Trap focus in modal (if modals are added later)
function trapFocus(element) {
  const focusableElements = element.querySelectorAll(
    'a[href], button, textarea, input, select, [tabindex]:not([tabindex="-1"])'
  );
  const firstFocusable = focusableElements[0];
  const lastFocusable = focusableElements[focusableElements.length - 1];

  element.addEventListener('keydown', function(e) {
    if (e.key === 'Tab') {
      if (e.shiftKey) {
        if (document.activeElement === firstFocusable) {
          lastFocusable.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastFocusable) {
          firstFocusable.focus();
          e.preventDefault();
        }
      }
    }

    if (e.key === 'Escape') {
      // Close modal or menu
      element.classList.remove('active');
    }
  });
}

// Skip to main content (accessibility)
document.addEventListener('DOMContentLoaded', function() {
  const skipLink = document.createElement('a');
  skipLink.href = '#main-content';
  skipLink.textContent = 'Skip to main content';
  skipLink.className = 'skip-link';
  skipLink.style.cssText = `
    position: absolute;
    top: -40px;
    left: 0;
    background: #2563EB;
    color: white;
    padding: 8px;
    text-decoration: none;
    z-index: 100;
  `;

  skipLink.addEventListener('focus', function() {
    this.style.top = '0';
  });

  skipLink.addEventListener('blur', function() {
    this.style.top = '-40px';
  });

  document.body.insertBefore(skipLink, document.body.firstChild);
});

console.log('VoltMind AI - Website loaded successfully');