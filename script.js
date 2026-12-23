/**
 * GOBRO MEDIA - PREMIUM INTERACTION SCRIPT
 *
 * CONFIGURATION:
 * Set WHATSAPP_NUMBER via localStorage or environment variable.
 * Default: "919990737306" (India - no "+" or spaces)
 */

const WHATSAPP_NUMBER = localStorage.getItem('gobro_whatsapp') || "919990737306";

document.addEventListener('DOMContentLoaded', function() {
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ==========================================================================
  // 0. OVERLAY / BODY SCROLL LOCK HELPERS
  // Shared by modals, blog hub/reader and the mobile menu so closing one
  // overlay never unlocks scrolling while another is still open.
  // ==========================================================================
  function anyOverlayOpen() {
    if (document.querySelector('.modal-overlay.open, .pm-overlay.open')) return true;
    var menu = document.getElementById('mobileMenu');
    return !!(menu && menu.classList.contains('open'));
  }

  function syncBodyScrollLock() {
    document.body.style.overflow = anyOverlayOpen() ? 'hidden' : '';
  }

  // ==========================================================================
  // 2. MORPHING HEADER ON SCROLL + SCROLL PROGRESS + HERO PARALLAX + ACTIVE NAV
  // ==========================================================================
  const header = document.getElementById('header');
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  const progressBar = document.querySelector('.scroll-progress');
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  let scrollTicking = false;
  let lastScrollY = 0;

  function onScroll() {
    const scrollPos = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

    // Header morphing
    if (header) {
      header.classList.toggle('scrolled', scrollPos > 60);
    }

    // Scroll to top button
    if (scrollTopBtn) {
      const shouldShow = scrollPos > 400;
      scrollTopBtn.style.display = shouldShow ? 'flex' : 'none';
      scrollTopBtn.hidden = !shouldShow;
    }

    // Scroll progress bar
    if (progressBar && maxScroll > 0) {
      progressBar.style.width = ((scrollPos / maxScroll) * 100) + '%';
    }

    // Active navigation link (throttled via scrollTicking)
    let current = '';
    sections.forEach(function(section) {
      const sectionTop = section.offsetTop - 120;
      if (scrollPos >= sectionTop) {
        current = section.getAttribute('id');
      }
    });
    navLinks.forEach(function(link) {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });

    lastScrollY = scrollPos;
    scrollTicking = false;
  }

  window.addEventListener('scroll', function() {
    if (!scrollTicking) {
      requestAnimationFrame(onScroll);
      scrollTicking = true;
    }
  }, { passive: true });

  // Scroll to Top action
  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', function() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ==========================================================================
  // 3. MOBILE MENU NAVIGATION (shared module)
  // ==========================================================================
  function initMobileMenu() {
    // Works for both page structures:
    // index.html: hamburger#hamburger + mobileMenu.mobile-menu-overlay
    // about.html: hamburger.hamburger (no ID) + mobileMenu.mobile-menu-overlay
    const hamburger = document.getElementById('hamburger') || document.querySelector('.hamburger');
    const mobileMenu = document.getElementById('mobileMenu');

    if (!hamburger || !mobileMenu) return;

    var BARS = '<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>';
    var CROSS =
      '<span style="transform: rotate(45deg) translate(6px, 6px)" aria-hidden="true"></span>' +
      '<span style="opacity:0" aria-hidden="true"></span>' +
      '<span style="transform: rotate(-45deg) translate(5px, -5px)" aria-hidden="true"></span>';

    function setMenuOpen(open) {
      mobileMenu.classList.toggle('open', open);
      mobileMenu.hidden = !open;
      hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
      hamburger.innerHTML = open ? CROSS : BARS;
      syncBodyScrollLock();
    }

    function toggleMenu() {
      setMenuOpen(!mobileMenu.classList.contains('open'));
    }

    // Click handler for hamburger button
    hamburger.addEventListener('click', toggleMenu);

    // Close mobile menu on link click (do not touch scroll lock if a modal
    // opened by the link's inline handler is still open)
    mobileMenu.querySelectorAll('a').forEach(function(link) {
      link.addEventListener('click', function() {
        if (mobileMenu.classList.contains('open')) setMenuOpen(false);
      });
    });

    window.closeMobileMenu = function() {
      if (mobileMenu.classList.contains('open')) setMenuOpen(false);
    };
  }

  initMobileMenu();

  // ==========================================================================
  // 4. INTERSECTION OBSERVER - REVEAL ON SCROLL ANIMATIONS
  // ==========================================================================
  const revealElements = document.querySelectorAll('.reveal');
  let revealObserver = null;

  if (reduceMotion) {
    revealElements.forEach(function(el) { el.classList.add('visible'); });
  } else if ('IntersectionObserver' in window) {
    revealObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    });
    revealElements.forEach(function(el) { revealObserver.observe(el); });
  } else {
    revealElements.forEach(function(el) { el.classList.add('visible'); });
  }

  // ==========================================================================
  // 4b. MICRO-ANIMATIONS — count-up, scroll progress, hero parallax
  // ==========================================================================
  const counters = document.querySelectorAll('.count');
if (!reduceMotion && counters.length) {
    counters.forEach(function(el) {
      el.textContent = (el.dataset.prefix || '') + '0' + (el.dataset.suffix || '');
    });
    const animateCount = function(el) {
      const target = parseFloat(el.dataset.count);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const dur = 1200;
      let startTs = null;
      const step = function(ts) {
        if (startTs === null) startTs = ts;
        const p = Math.min((ts - startTs) / dur, 1);
        const val = Math.floor(p * target);
        el.textContent = prefix + val.toLocaleString('en-IN') + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = prefix + target.toLocaleString('en-IN') + suffix;
      };
      requestAnimationFrame(step);
    };
    if ('IntersectionObserver' in window) {
      const countObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.6 });
      counters.forEach(function(el) { countObserver.observe(el); });
    } else {
      counters.forEach(animateCount);
    }
  }

  // Homepage FAQ toggle
  window.toggleFaq = function(btn) {
    var item = btn.parentElement;
    var isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(function(f) {
      f.classList.remove('open');
      var q = f.querySelector('.faq-q');
      if (q) q.setAttribute('aria-expanded', 'false');
    });
    if (!isOpen) {
      item.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  };

  // ==========================================================================
  // 5. EVENT DELEGATION - SERVICE MODAL TRIGGERS
  // ==========================================================================
  document.addEventListener('click', function(e) {
    const trigger = e.target.closest('[data-open-service]');
    if (trigger) {
      e.preventDefault();
      const serviceKey = trigger.getAttribute('data-open-service');
      if (serviceKey) openServiceModal(serviceKey);
    }
  });

  // ==========================================================================
  // 6. PORTFOLIO KEYBOARD ACCESSIBILITY
  // ==========================================================================
  document.querySelectorAll('.portfolio-item').forEach(function(item) {
    item.addEventListener('keydown', function(e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const projectKey = item.getAttribute('data-project');
        if (projectKey) openPortfolioModal(projectKey);
      }
    });
    item.addEventListener('click', function() {
      const projectKey = item.getAttribute('data-project');
      if (projectKey) openPortfolioModal(projectKey);
    });
  });

  // ==========================================================================
  // 5. INTERACTIVE SPECIFICATIONS MODALS FOR SERVICES
  // ==========================================================================
  window.openServiceModal = function(serviceKey) {
    const modal = document.getElementById('modal-service');
    const modalTitle = document.getElementById('service-modal-title');
    const modalBody = document.getElementById('service-modal-body');

    if (!modal || !modalTitle || !modalBody) return;

    const serviceDetails = {
      'marketing': {
        title: 'Digital <em>Marketing</em>',
        desc: 'Drive organic business growth, qualified inbound leads, and highly profitable conversion funnels with our custom marketing solutions.',
        bullets: [
          '**Technical & On-Page SEO:** Technical website restructuring and keyword positioning for rapid 90-day organic ranking gains.',
          '**Targeted Google Ads & Meta (FB/IG) Advertising:** Maximize Return on Ad Spend (ROAS) and drastically lower Customer Acquisition Costs (CAC).',
          '**Advanced Conversion Analytics:** Integration of GA4, GTM, and custom dashboards for 100% transparent attribution reporting.',
          '**Local Search Dominance:** Custom Google Business Profile optimization to capture local search market share.'
        ]
      },
      'creation': {
        title: 'Content <em>Creation</em>',
        desc: 'Connect dynamically with your target audience using highly refined brand storytelling, custom graphics, and copy that converts visitors.',
        bullets: [
          '**Brand Copywriting:** Conversion-focused website copy, sales letters, newsletters, and engaging landing pages.',
          '**Graphic & Brand Design:** Aesthetic social media creatives, high-conversion ad banners, and corporate presentation decks.',
          '**Strategic Content Calendars:** Multi-platform posting schedules tailored specifically to target industry niches.',
          '**Influence Campaign Management:** Strategic outreach and structured collaboration roadmaps with key industry creators.'
        ]
      },
      'editing': {
        title: 'Video <em>Editing</em>',
        desc: 'Professional post-production that captures viewer attention, drives high-retention rates, and establishes a premium aesthetic across formats.',
        bullets: [
          '**YouTube Longform Editing:** High-engagement structural cuts, custom sound design, motion typography, and pacing control.',
          '**High-Retention Reels & Shorts:** Dynamic caption animations, trendy visual highlights, and audio enhancement designed for virality.',
          '**Corporate Commercials:** Slick promotional videos, client video testimonials, and high-impact software demo walk-throughs.',
          '**Color Grading & VFX:** Cinematic lighting corrections, sound effects mixing, and seamless visual transitions.'
        ]
      },
      'creator': {
        title: 'Content <em>Creator</em>',
        desc: 'Empowering independent creators and channels with all the resources, tools, and technical post-production backing to scale rapidly.',
        bullets: [
          '**Thumbnail Graphic Design:** Click-Through-Rate (CTR) optimized thumbnail creation using professional graphics & color maps.',
          '**Channel Growth Strategy:** In-depth topic brainstorming, competitor analysis, and audience retention metrics reviews.',
          '**SEO Optimization for YouTube:** High-traffic search tags setup, description copy, and custom card integrations.',
          '**Monetization & Sponsorship Sourcing:** Positioning kits and deal-closing structures to secure paid sponsor campaigns.'
        ]
      },
      'networking': {
        title: 'Networking <em>Solutions</em>',
        desc: 'Build high-value business networks, strategic partnership ecosystems, and sustainable B2B collaborations for exponential scaling.',
        bullets: [
          '**Strategic B2B Partnership Structuring:** Facilitating growth alliances between complementary business houses.',
          '**Lead Generation Networking:** Accessing direct connection loops with top-tier agency founders and digital entrepreneurs.',
          '**Affiliate Integration Maps:** Building automated referral loops that generate high-margin residual revenues.',
          '**Exclusive Professional Connections:** Facilitating structured warm introductions to key target executives.'
        ]
      },
      'strategy': {
        title: 'Brand <em>Strategy</em>',
        desc: 'Position your business as the premium market authority, establish a solid identity, and launch structured growth roadmaps.',
        bullets: [
          '**Competitive Market Positioning:** In-depth market maps to locate untapped high-margin client pockets.',
          '**Visual Identity Frameworks:** Premium color systems design, elegant logo suites, typography styles, and comprehensive brand books.',
          '**Pricing Architecture Consulting:** Optimizing agency fees structures, subscription packaging, and corporate high-ticket offers.',
          '**Go-To-Market (GTM) Playbooks:** End-to-end tactical plans to roll out new products or services with maximum initial impact.'
        ]
      }
    };

    var details = serviceDetails[serviceKey];
    if (!details) return;

    modalTitle.innerHTML = details.title;

    var htmlContent = '<div class="modal-section"><p>' + details.desc + '</p></div>';
    htmlContent += '<div class="modal-section"><h3>Core Deliverables</h3><ul>';

    details.bullets.forEach(function(bullet) {
      var processedBullet = bullet.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      htmlContent += '<li>' + processedBullet + '</li>';
    });

    htmlContent += '</ul></div>';
    modalBody.innerHTML = htmlContent;

    modal.classList.add('open');
    modal.hidden = false;
    syncBodyScrollLock();
  };

  // Open generic modals
  window.openModal = function(modalId) {
    var modal = document.getElementById('modal-' + modalId);
    if (modal) {
      modal.classList.add('open');
      modal.hidden = false;
      syncBodyScrollLock();
    }
  };

  // Close modals
  window.closeModal = function(modalId) {
    var modal = document.getElementById('modal-' + modalId);
    if (!modal) return;
    modal.classList.remove('open');
    modal.hidden = true;
    // Drop focus from the trigger so no focus-visible outline lingers
    // on the "Learn More" button after closing (e.g. via Escape).
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    syncBodyScrollLock();
  };

  // Close modals on backdrop click
  window.closeModalOutside = function(event, modalId) {
    var modal = document.getElementById('modal-' + modalId);
    if (modal && event.target === modal) {
      window.closeModal(modalId);
    }
  };

  // ==========================================================================
  // 6a. SERVICE INDEX: the hovered or focused row shows its preview panel
  (function() {
    var rows = document.querySelectorAll('.service-row');
    if (!rows.length) return;
    function activate(row) {
      rows.forEach(function(r) { r.classList.toggle('is-active', r === row); });
    }
    // after a jump from a footer link, rows that scroll under the resting
    // cursor must not steal the selection: hover is ignored until the jump's
    // scrolling has settled (browsers send synthetic mouse events while scrolling)
    var holdUntil = 0;
    window.addEventListener('scroll', function() {
      if (Date.now() < holdUntil) holdUntil = Date.now() + 300;
    }, { passive: true });
    rows.forEach(function(row) {
      // mousemove, not mouseenter: a cursor already resting on a row when a
      // hold ends still selects that row as soon as it moves
      row.addEventListener('mousemove', function() {
        if (Date.now() >= holdUntil && !row.classList.contains('is-active')) activate(row);
      });
      row.addEventListener('focusin', function() { activate(row); });
    });
    // footer links point at #svc-<key>: open that row's preview on arrival
    function fromHash() {
      var row = location.hash.indexOf('#svc-') === 0 && document.getElementById(location.hash.slice(1));
      if (row && row.classList.contains('service-row')) {
        holdUntil = Date.now() + 600;
        activate(row);
      }
    }
    window.addEventListener('hashchange', fromHash);
    fromHash();
  })();

  // ==========================================================================
  // 6b. INTERACTIVE CASE STUDY MODALS FOR PORTFOLIO
  // ==========================================================================
  window.openPortfolioModal = function(projectKey) {
    var modal = document.getElementById('modal-portfolio');
    var modalTitle = document.getElementById('portfolio-modal-title');
    var modalMeta = document.getElementById('portfolio-modal-meta');
    var modalBody = document.getElementById('portfolio-modal-body');

    if (!modal || !modalTitle || !modalMeta || !modalBody) return;

    var projectsData = {
      'growth-campaign': {
        title: 'Brand <em>Growth Campaign</em>',
        meta: 'Category: Sample Demo &bull; Digital Marketing &bull; Illustrative',
        desc: 'In this sample campaign we transition your Google Ads and Meta accounts to a clean, optimized structure from scratch. We build content creative maps and completely overhaul the conversion copy.',
        bullets: [
          '**Sample Outcome:** An illustrative target of **3.2x ROAS** and 300%+ monthly sales growth within 90 days.',
          '**Ad Spend Optimization:** An illustrative target of lifting ad CTR from 1.2% to **4.5%**.',
          '**SEO Integration:** Ranking standard landing pages on high-intent local keywords for permanent organic leads.'
        ]
      },
      'ads-reel': {
        title: 'Corporate <em>Ads Reel</em>',
        meta: 'Category: Sample Demo &bull; Video Production &bull; Illustrative',
        desc: 'Our high-retention video production team executes cinematic product commercials and advertising reels — from screenplay to dynamic sound-effect mapping.',
        bullets: [
          '**Retention Goal:** An illustrative target of an **84%** first-3-second hook rate and **92%** average watch-time.',
          '**Cinematic Post Production:** High-end motion typography, color correction, sound grading, and targeted hooks.',
          '**Organic Reach:** An illustrative target of up to **2.4M views** on the brand\'s social handle.'
        ]
      },
      'social-strategy': {
        title: 'Content <em>Strategy</em>',
        meta: 'Category: Sample Demo &bull; Social Media &bull; Illustrative',
        desc: 'In this sample we design a brand\'s full social grid and aesthetics in custom gold-black palettes, schedule targeted content grids, and execute a YouTube growth strategy.',
        bullets: [
          '**Followers Goal:** An illustrative target of growing from **50,000 to 5,00,000+** in 6 months.',
          '**Content Pillar Setup:** A sample high-retention micro-content Reels setup positioned to perform well in organic algorithms.',
          '**Monetization Hub:** An illustrative target of 3 major high-ticket paid sponsor deals.'
        ]
      },
      'copywriting': {
        title: 'Blog &amp; <em>Copywriting</em>',
        meta: 'Category: Sample Demo &bull; Content Creation &bull; Illustrative',
        desc: 'We write organic copy for your full website, landing pages, and blog ecosystem — focused on high-intent, rich copywriting frameworks and local search keyword integration.',
        bullets: [
          '**Organic Traffic:** An illustrative target of **400%** growth in monthly unique search visits after launch.',
          '**High Conversion:** An illustrative target of direct sign-up actions rising from **2.8% to 6.2%**.',
          '**Topic Dominance:** An illustrative target of 15+ rich blog guides ranking on Google\'s first page.'
        ]
      },
      'brand-identity': {
        title: 'Brand <em>Identity System</em>',
        meta: 'Category: Sample Demo &bull; Brand Identity &bull; Illustrative',
        desc: 'A sample identity system: a simple geometric mark, a four-colour palette and a type pairing, built so the brand looks the same on a favicon, a reel and a billboard.',
        bullets: [
          '**Mark:** One geometric symbol that stays legible from 16 pixels to a building wrap.',
          '**Palette:** Four named colours with clear roles for backgrounds, text and accents.',
          '**Type:** A display serif paired with a condensed sans, plus usage rules for each.'
        ]
      },
      'partnership-program': {
        title: 'Partnership <em>Program</em>',
        meta: 'Category: Sample Demo &bull; Networking &bull; Illustrative',
        desc: 'Through our strategic networking modules we build exclusive warm business networking and affiliate referral pipelines for your brand.',
        bullets: [
          '**B2B Partnerships:** An illustrative target of **50+ active alliances** with agency founders and premium creators.',
          '**Revenue Share:** Joint-venture partnerships creating monthly residual leads and passive revenue.',
          '**Brand Authority:** Premium B2B networking to build professional dominance in your niche.'
        ]
      }
    };

    var details = projectsData[projectKey];
    if (!details) return;

    modalTitle.innerHTML = details.title;
    modalMeta.innerHTML = details.meta;

    var htmlContent = '<div class="modal-section"><p>' + details.desc + '</p></div>';
    htmlContent += '<div class="modal-section"><h3>Project Highlights</h3><ul>';

    details.bullets.forEach(function(bullet) {
      var processedBullet = bullet.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      htmlContent += '<li>' + processedBullet + '</li>';
    });

    htmlContent += '</ul></div>';
    modalBody.innerHTML = htmlContent;

    modal.classList.add('open');
    modal.hidden = false;
    syncBodyScrollLock();
  };

  // ==========================================================================
  // 7. PARTNERSHIP FAQ TOGGLE
  // ==========================================================================
  window.openPMFaq = function(btn) {
    var faq = btn.parentElement;
    var isOpen = faq.classList.contains('open');

    document.querySelectorAll('.pm-faq').forEach(function(f) {
      f.classList.remove('open');
      var qBtn = f.querySelector('.pm-faq-q');
      if (qBtn) qBtn.setAttribute('aria-expanded', 'false');
    });

    if (!isOpen) {
      faq.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
    }
  };

  // Escape key: close the topmost overlay; else close any open modal; else the mobile menu
  document.addEventListener('keydown', function(e) {
    if (e.key !== 'Escape') return;

    // Blog reader can sit on top of the blog hub: close it first.
    var reader = document.getElementById('modal-localreader');
    if (reader && reader.classList.contains('open')) {
      window.closeModal('localreader');
      return;
    }

    var openOverlays = Array.prototype.slice.call(
      document.querySelectorAll('.modal-overlay.open, .pm-overlay.open')
    );
    if (openOverlays.length) {
      openOverlays.forEach(function(overlay) {
        if (overlay.id === 'modal-bloghub') {
          if (typeof window.closeBlogHub === 'function') window.closeBlogHub();
        } else {
          window.closeModal(overlay.id.replace(/^modal-/, ''));
        }
      });
    }

    if (typeof window.closeMobileMenu === 'function') window.closeMobileMenu();
  });

  // ==========================================================================
  // 8. FORM SUBMISSION - SANITIZE & WHATSAPP
  // ==========================================================================
  function sanitize(str) {
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function setupForm(formId, statusId, waMessageFn) {
    var form = document.getElementById(formId);
    var status = document.getElementById(statusId);
    if (!form || !status) return;

    // Set access key from localStorage or placeholder
    var accessKey = form.querySelector('input[name="access_key"]');
    if (accessKey) {
      var storedKey = localStorage.getItem('gobro_web3forms_key');
      if (storedKey) accessKey.value = storedKey;
    }

    // Email delivery failed: keep the lead by offering the same details on WhatsApp
    function showFailure(reason) {
      status.className = 'form-status error';
      status.innerHTML = '<strong>Error:</strong> ' + reason +
        ' Please try again, or <a href="' + escapeAttr(waMessageFn(form)) + '" target="_blank" rel="noopener">send your details on WhatsApp</a>.';
      status.style.display = 'block';
    }

    form.addEventListener('submit', function(e) {
      e.preventDefault();

      // Validate required fields
      var requiredFields = form.querySelectorAll('[required]');
      var isValid = true;
      var firstInvalid = null;

      requiredFields.forEach(function(field) {
        if (!field.value.trim()) {
          isValid = false;
          field.classList.add('is-invalid');
          field.setAttribute('aria-invalid', 'true');
          if (!firstInvalid) firstInvalid = field;
        } else {
          field.classList.remove('is-invalid');
          field.removeAttribute('aria-invalid');
        }
      });

      if (!isValid) {
        if (firstInvalid) firstInvalid.focus();
        status.className = 'form-status error';
        status.innerHTML = '<strong>Error:</strong> Please fill in all required fields.';
        status.style.display = 'block';
        return;
      }

      // Email validation
      var emailField = form.querySelector('input[type="email"]');
      if (emailField && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value.trim())) {
        emailField.classList.add('is-invalid');
        emailField.setAttribute('aria-invalid', 'true');
        emailField.focus();
        status.className = 'form-status error';
        status.innerHTML = '<strong>Error:</strong> Please enter a valid email address.';
        status.style.display = 'block';
        return;
      }

      var websiteField = form.querySelector('input[type="url"]');
      if (websiteField && websiteField.value.trim() && !/^(https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(:\d{1,5})?(\/\S*)?$/i.test(websiteField.value.trim())) {
        websiteField.classList.add('is-invalid');
        websiteField.setAttribute('aria-invalid', 'true');
        websiteField.focus();
        status.className = 'form-status error';
        status.innerHTML = '<strong>Error:</strong> Please enter a valid website URL (e.g. https://yourbrand.com).';
        status.style.display = 'block';
        return;
      }

      var submitBtn = form.querySelector('button[type="submit"]');
      var originalText = submitBtn.innerHTML;

      submitBtn.innerHTML = 'Sending...';
      submitBtn.disabled = true;
      status.className = 'form-status';
      status.style.display = 'none';

      var formData = new FormData(form);
      var jsonObject = {};
      formData.forEach(function(value, key) { jsonObject[key] = value; });
      
      // Submit to Web3Forms (email)
      var hasAccessKey = jsonObject.access_key && jsonObject.access_key.trim().length > 0;
      if (hasAccessKey) {
        fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(jsonObject)
        })
        .then(function(response) { return response.json(); })
        .then(function(data) {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
          if (data.success) {
            status.className = 'form-status success';
            status.innerHTML = '<strong>Success!</strong> Your message has been sent. We\'ll get back to you soon.';
            status.style.display = 'block';
            form.reset();
          } else {
            showFailure(sanitize(data.message || 'Failed to send.'));
          }
        })
        .catch(function(err) {
          console.error('Web3Forms fetch error:', err);
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
          showFailure('Network error.');
        });
      } else {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        showFailure('Form configuration missing.');
      }
    });

    // Clear error styles on input
    form.querySelectorAll('input, select, textarea').forEach(function(field) {
      field.addEventListener('input', function() {
        this.style.borderColor = '';
        this.style.boxShadow = '';
      });
    });
  }

  setupForm('agencyForm', 'formStatus', function(form) {
    var name = document.getElementById('name').value;
    var email = document.getElementById('email').value;
    var phone = document.getElementById('phone').value;
    var website = document.getElementById('website').value || 'Not Provided';
    var service = form.querySelector('#service option:checked').text;
    var budget = form.querySelector('#budget option:checked').text;
    var message = document.getElementById('message').value || 'Not Provided';

    var msg = '*NEW LEAD - GOBRO MEDIA*\n';
    msg += '-----------------------------\n';
    msg += '*Name:* ' + name + '\n';
    msg += '*Email:* ' + email + '\n';
    msg += '*WhatsApp:* ' + phone + '\n';
    msg += '*Website:* ' + website + '\n';
    msg += '*Service:* ' + service + '\n';
    msg += '*Budget:* ' + budget + '\n';
    msg += '*Project Goals:* ' + message + '\n';
    msg += '-----------------------------';

    return 'https://api.whatsapp.com/send?phone=' + WHATSAPP_NUMBER + '&text=' + encodeURIComponent(msg);
  });

  setupForm('pmForm', 'pmFormStatus', function(form) {
    var pName = form.querySelector('input[name="partner_name"]').value;
    var pPhone = form.querySelector('input[name="partner_phone"]').value;
    var pEmail = form.querySelector('input[name="partner_email"]').value;
    var pModel = form.querySelector('select[name="partner_model"] option:checked').text;
    var pDetails = form.querySelector('textarea[name="partner_details"]').value || 'Not Provided';

    var msg = '*NEW PARTNERSHIP APPLICATION*\n';
    msg += '-----------------------------\n';
    msg += '*Name:* ' + pName + '\n';
    msg += '*WhatsApp:* ' + pPhone + '\n';
    msg += '*Email:* ' + pEmail + '\n';
    msg += '*Model:* ' + pModel + '\n';
    msg += '*Background:* ' + pDetails + '\n';
    msg += '-----------------------------';

    return 'https://api.whatsapp.com/send?phone=' + WHATSAPP_NUMBER + '&text=' + encodeURIComponent(msg);
  });

  // ==========================================================================
  // 8b. INTERNATIONAL PHONE INPUT (intl-tel-input) — contact + partnership forms
  // ==========================================================================
  (function initIntlPhones() {
    // If the CDN is blocked/offline, window.intlTelInput is undefined and the
    // fields keep working as plain <input type="tel"> — no init, no errors.
    if (typeof window.intlTelInput !== 'function') return;

    var UTILS = 'https://cdn.jsdelivr.net/npm/intl-tel-input@25.3.1/build/js/utils.js';

    function attachPhone(inputId) {
      var input = document.getElementById(inputId);
      if (!input) return;

      var iti = window.intlTelInput(input, {
        initialCountry: 'in',       // default India; user can pick any country
        separateDialCode: true,     // show the dial code next to the flag automatically
        countrySearch: true,        // searchable country list (built in)
        loadUtils: function () { return import(UTILS); } // formatting + validation
      });
      input._iti = iti;

      // The old numeric-only pattern/maxlength would block international formats.
      input.removeAttribute('pattern');
      input.removeAttribute('maxlength');

      // Accessible inline error, placed just below the (now-wrapped) field.
      var err = document.createElement('div');
      err.className = 'iti-error';
      err.id = inputId + '-error';
      err.setAttribute('role', 'alert');
      err.hidden = true;
      input.setAttribute('aria-describedby', err.id);
      var wrap = input.closest('.iti') || input;
      wrap.parentNode.insertBefore(err, wrap.nextSibling);

      function clearErr() {
        err.hidden = true;
        input.classList.remove('is-invalid');
        input.removeAttribute('aria-invalid');
      }
      input.addEventListener('input', clearErr);
      input.addEventListener('countrychange', clearErr);

      var form = input.closest('form');
      if (!form) return;

      // Capture phase => runs BEFORE the site's own submit handler, so we can
      // either block an invalid number or rewrite the field to full E.164
      // (e.g. +919876543210) that Web3Forms then emails as name="phone".
      form.addEventListener('submit', function (e) {
        if (!input.value.trim()) return; // empty is caught by the required-field check

        var full = '';
        try { full = iti.getNumber(); } catch (ignore) {}
        var utilsReady = full && full.charAt(0) === '+';

        if (utilsReady && !iti.isValidNumber()) {
          e.preventDefault();
          e.stopImmediatePropagation(); // block the site's submit handler
          input.classList.add('is-invalid');
          input.setAttribute('aria-invalid', 'true');
          err.textContent = 'Please enter a valid phone number for the selected country.';
          err.hidden = false;
          input.focus();
          return;
        }

        // Rewrite the field to full E.164 for the email submission. The site's
        // own handler (next, in the bubble phase) builds the FormData snapshot
        // synchronously, so restore the friendly national display right after.
        var display = input.value;
        if (utilsReady) {
          input.value = full;
        } else {
          // utils still loading: fall back to dial code + digits so the email
          // still receives the country code.
          var cc = iti.getSelectedCountryData();
          input.value = '+' + (cc && cc.dialCode ? cc.dialCode : '') + input.value.replace(/\D/g, '');
        }
        var e164 = input.value;
        setTimeout(function () { if (input.value === e164) input.value = display; }, 0);
      }, true);
    }

    attachPhone('phone');     // contact form (#agencyForm)
    attachPhone('pm-phone');  // partnership form (#pmForm)
  })();

  // ==========================================================================
  // 10. DYNAMIC LOCAL BLOG SYSTEM (localStorage Persisted)
  // ==========================================================================
  function escapeAttr(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function sanitizeHTML(html) {
    var template = document.createElement('template');
    template.innerHTML = String(html || '');
    // Drop elements that can execute code or load external content
    template.content.querySelectorAll('script, style, iframe, object, embed, link, meta, base, form').forEach(function(el) {
      el.remove();
    });
    // Remove every inline event handler and dangerous URL scheme
    template.content.querySelectorAll('*').forEach(function(el) {
      Array.prototype.slice.call(el.attributes).forEach(function(attr) {
        var name = attr.name.toLowerCase();
        var compact = String(attr.value || '').replace(/[\u0000-\u0020]+/g, '').toLowerCase();
        var isUrlAttr = name === 'href' || name === 'src' || name === 'xlink:href' || name === 'action' || name === 'formaction';
        if (name.indexOf('on') === 0 || name === 'srcdoc' ||
            (isUrlAttr && (compact.indexOf('javascript:') === 0 || compact.indexOf('vbscript:') === 0 || compact.indexOf('data:text/html') === 0))) {
          el.removeAttribute(attr.name);
        }
      });
    });
    return template.innerHTML;
  }

  var defaultBlogs = [
    {
      id: "seo-vs-ads",
      title: "SEO vs Google Ads: Which One Should You Choose?",
      category: "Digital Growth",
      author: "GOBRO MEDIA Team",
      date: "March 15, 2026",
      desc: "Complete guide on when to invest in organic SEO vs paid Google Ads based on your business timeline, budget, and commercial goals.",
      image: "assets/images/blog/blog-1.svg",
      content: '<div class="modal-section"><p>When starting digital marketing, every business owner faces the ultimate question: <strong>"Should I run Google Ads or focus on organic SEO?"</strong>. Both options target Google search queries, but their workflows, costs, and timelines are entirely different.</p><p>In this guide, we break down both channels to help you choose the best fit for your business goals.</p></div><div class="modal-section"><h3>1. SEO (Search Engine Optimization)</h3><p>SEO is an organic strategy where we optimize your website according to Google\'s guidelines to rank on the first page when prospects search for your keywords.</p><ul><li><strong>Pros:</strong> Once ranked, the traffic is entirely free. It offers the highest long-term ROI.</li><li><strong>Cons:</strong> It takes time. Consistent ranking efforts require 3 to 6 months of technical work.</li><li><strong>Best for:</strong> Long-term dominance and sustainable inbound lead flow without paying per click.</li></ul></div><div class="modal-section"><h3>2. Google Ads (Pay-Per-Click)</h3><p>Google Ads is a paid advertising channel. You pay Google to place your website at the very top of search results in the "Sponsored" section instantly.</p><ul><li><strong>Pros:</strong> Instant results. Launch ads today, and capture targeted buyer traffic and leads by tomorrow!</li><li><strong>Cons:</strong> High recurring cost. The moment you stop funding the ad account, your traffic stops instantly.</li><li><strong>Best for:</strong> Launching new products, gathering quick feedback, or running seasonal promotions.</li></ul></div><div class="modal-section"><h3>The GOBRO MEDIA Hybrid Recommendation</h3><p>If budget permits, we recommend a <strong>Hybrid Approach</strong>: deploy <strong>Google Ads</strong> in the first 90 days to generate immediate revenue and feedback, while simultaneously building your long-term organic <strong>SEO pipeline</strong>. As SEO rankings climb, you can optimize paid budgets and maximize profits.</p></div>'
    },
    {
      id: "roas-guide",
      title: "How to Achieve 3x ROAS for E-commerce Brands",
      category: "Performance Ads",
      author: "GOBRO MEDIA Team",
      date: "March 12, 2026",
      desc: "Proven strategies to scale to a 3.0x Return on Ad Spend (ROAS) using conversion landing pages and advanced retargeting funnels.",
      image: "assets/images/blog/blog-2.svg",
      content: '<div class="modal-section"><p>For e-commerce brands, the single most critical metric is <strong>ROAS (Return on Ad Spend)</strong>. If you invest $1,000 in ads and generate $3,000 in revenue, your ROAS is 3.0x. In today\'s competitive landscape, hitting 3.0x ROAS requires strategic optimization.</p><p>Here is our agency blueprint for scaling e-commerce ad returns:</p></div><div class="modal-section"><h3>Step 1: High-Conversion Product Landing Pages</h3><p>Never send paid traffic to a generic homepage or slow website. Optimize for conversions:</p><ul><li>Ensure page loading speeds are under 2 seconds.</li><li>Use premium, high-resolution lifestyle graphics of your product.</li><li>Incorporate strong, sticky <strong>"Add to Cart / Buy Now"</strong> buttons.</li><li>Integrate automated cart-abandonment loops via WhatsApp, SMS, and Email.</li></ul></div><div class="modal-section"><h3>Step 2: Micro-Creative Testing Cycles</h3><p>Running the same creatives for months leads to \'Ad Fatigue\' and higher customer acquisition costs.</p></div>'
    },
    {
      id: "local-seo",
      title: "Local SEO Checklist for Small Businesses",
      category: "Local SEO",
      author: "GOBRO MEDIA Team",
      date: "March 10, 2026",
      desc: "Step-by-step organic search mapping checklist every local business, showroom, or store should execute to rank on Google Maps.",
      image: "assets/images/blog/blog-3.svg",
      content: '<div class="modal-section"><p>Do you own a physical store, cafe, gym, or medical clinic? Ranking high on Google Maps can become your primary source of free inbound leads.</p></div><div class="modal-section"><h3>1. Claim & Verify Google Business Profile (GBP)</h3><p>Visit Google Business Profile to claim your official business listing.</p></div>'
    }
  ];

  // Safe localStorage read + validation + migration of legacy cover paths
  function getStoredBlogs() {
    var raw = null;
    try { raw = localStorage.getItem('gobro_blogs'); } catch (err) { raw = null; }

    var parsed = null;
    if (raw) {
      try { parsed = JSON.parse(raw); } catch (err) { parsed = null; }
    }
    if (!Array.isArray(parsed)) parsed = [];

    parsed = parsed.filter(function(b) {
      return b && typeof b === 'object' && typeof b.id === 'string' && typeof b.title === 'string';
    }).map(function(b) {
      var normalized = {
        id: b.id,
        title: String(b.title || ''),
        category: String(b.category || ''),
        author: String(b.author || 'GOBRO MEDIA Team'),
        date: String(b.date || ''),
        desc: String(b.desc || ''),
        image: String(b.image || ''),
        content: String(b.content || '')
      };
      // Migrate legacy default cover paths stored in visitors' localStorage
      var legacy = /^assets\/images\/blog(\d)\.webp$/.exec(normalized.image);
      if (legacy) {
        var match = defaultBlogs[parseInt(legacy[1], 10) - 1];
        if (match) normalized.image = match.image;
      }
      var def = defaultBlogs.filter(function(d) { return d.id === normalized.id; })[0];
      if (def && (!normalized.image || /\.webp$/i.test(normalized.image))) normalized.image = def.image;
      return normalized;
    });

    if (parsed.length === 0) {
      parsed = defaultBlogs;
      try { localStorage.setItem('gobro_blogs', JSON.stringify(parsed)); } catch (err) {}
    }
    return parsed;
  }

  window.openBlogHub = function() {
    var hub = document.getElementById('modal-bloghub');
    if (!hub) return;
    hub.classList.add('open');
    hub.hidden = false;
    syncBodyScrollLock();
    renderLocalBlogs();
  };

  window.closeBlogHub = function() {
    var hub = document.getElementById('modal-bloghub');
    if (!hub || !hub.classList.contains('open')) return;
    hub.classList.remove('open');
    hub.hidden = true;
    syncBodyScrollLock();
  };

  // Shared card markup for the homepage grid and the Blog Hub modal
  function blogCardHTML(blog, className, extraAttrs) {
    var coverImageHtml = blog.image
      ? '<div class="blog-image"><img src="' + escapeAttr(blog.image) + '" alt="' + escapeAttr(blog.title) + '" loading="lazy" width="800" height="450" /></div>'
      : '';
    return '<article class="' + className + '"' + extraAttrs + '>' +
      coverImageHtml +
      '<div class="blog-content">' +
      '<div class="blog-date">' + sanitize(blog.date) + ' &bull; ' + sanitize(blog.category) + '</div>' +
      '<h3>' + sanitize(blog.title) + '</h3>' +
      '<p class="blog-desc">' + sanitize(blog.desc) + '</p>' +
      '<button type="button" data-read-blog="' + escapeAttr(blog.id) + '" class="blog-btn">Read Full Article &rarr;</button>' +
      '</div></article>';
  }

  window.renderLocalBlogs = function() {
    var blogs = getStoredBlogs();

    // Render in Blog Hub
    var grid = document.getElementById('localBlogGrid');
    if (grid) {
      grid.innerHTML = blogs.map(function(blog) {
        return blogCardHTML(blog, 'blog-card', ' role="listitem"');
      }).join('');
    }

    // Render on Homepage
    var homepageGrid = document.getElementById('homepageBlogGrid');
    if (homepageGrid) {
      homepageGrid.innerHTML = blogs.slice(0, 3).map(function(blog) {
        return blogCardHTML(blog, 'blog-card reveal', '');
      }).join('');
      var newReveals = homepageGrid.querySelectorAll('.reveal');
      if (reduceMotion) {
        newReveals.forEach(function(el) { el.classList.add('visible'); });
      } else if (revealObserver) {
        newReveals.forEach(function(el) { revealObserver.observe(el); });
      } else {
        newReveals.forEach(function(el) { el.classList.add('visible'); });
      }
    }
  };

  window.readLocalBlog = function(blogId) {
    var blogs = getStoredBlogs();
    var blog = blogs.find(function(b) { return b.id === blogId; });
    if (!blog) return;

    document.getElementById('readerCategory').textContent = blog.category;
    document.getElementById('readerTitle').textContent = blog.title;
    document.getElementById('readerMeta').innerHTML = 'Published: ' + sanitize(blog.date) + ' &bull; By ' + sanitize(blog.author);

    var coverImageHtml = blog.image
      ? '<div class="blog-reader-cover">' +
        '<img src="' + escapeAttr(blog.image) + '" alt="' + escapeAttr(blog.title) + '" />' +
        '</div>'
      : '';

    document.getElementById('readerContent').innerHTML = coverImageHtml + sanitizeHTML(blog.content);

    var reader = document.getElementById('modal-localreader');
    if (reader) {
      reader.classList.add('open');
      reader.hidden = false;
      syncBodyScrollLock();
    }
  };

  // Delegated "Read article" handler (IDs never pass through inline onclick)
  document.addEventListener('click', function(e) {
    var trigger = e.target && e.target.closest ? e.target.closest('[data-read-blog]') : null;
    if (!trigger) return;
    e.preventDefault();
    window.readLocalBlog(trigger.getAttribute('data-read-blog'));
  });

  // Initialize
  renderLocalBlogs();

  // ==========================================================================
  // MICRO-INTERACTIONS
  // ==========================================================================

  // 1. Ripple Effect on Buttons
  document.querySelectorAll('.btn, .service-link, .blog-btn, .nav-cta').forEach(function(btn) {
    btn.addEventListener('click', function(e) {
      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const ripple = document.createElement('span');
      ripple.style.cssText = [
        'position: absolute',
        'width: 8px',
        'height: 8px',
        'border-radius: 50%',
        'background: rgba(201, 168, 76, 0.3)',
        'transform: scale(0)',
        'animation: rippleAnim 0.7s ease-out forwards',
        'pointer-events: none',
        'left: ' + (x - 4) + 'px',
        'top: ' + (y - 4) + 'px'
      ].join(';');

      if (getComputedStyle(this).position === 'static') {
        this.style.position = 'relative';
      }
      this.style.overflow = 'hidden';
      this.appendChild(ripple);
      setTimeout(function() { ripple.remove(); }, 700);
    });
  });

  // 2. Magnetic Hover on CTA Buttons
  document.querySelectorAll('.btn-primary, .btn-outline').forEach(function(btn) {
    btn.addEventListener('mousemove', function(e) {
      if (window.innerWidth < 768) return;
      const rect = this.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      this.style.transform = 'translate(' + (x * 6) + 'px, ' + (y * 4) + 'px)';
    });

    btn.addEventListener('mouseleave', function() {
      this.style.transform = 'translate(0, 0)';
    });
  });

  // 3. Smooth Page Transitions for Anchor Links
  // The header shrinks once the page scrolls (.scrolled), so a jump that starts
  // near the top must use the scrolled height or the section lands too low.
  // A hidden clone measures it, so breakpoint-specific padding stays correct.
  function scrolledHeaderHeight() {
    const header = document.getElementById('header');
    if (!header) return 0;
    if (header.classList.contains('scrolled')) return header.offsetHeight;
    const probe = header.cloneNode(true);
    probe.classList.add('scrolled');
    probe.removeAttribute('id');
    probe.querySelectorAll('[id]').forEach(function(el) { el.removeAttribute('id'); });
    probe.setAttribute('aria-hidden', 'true');
    probe.style.transition = 'none';
    probe.style.visibility = 'hidden';
    header.parentNode.appendChild(probe);
    const height = probe.offsetHeight;
    probe.remove();
    return height;
  }

  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function(e) {
      // Links that trigger their own action (e.g. openBlogHub) must not scroll or change the hash
      if (this.hasAttribute('onclick') || this.getAttribute('role') === 'button') return;
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const headerHeight = scrolledHeaderHeight();
      // Align the section's top edge just under the header so the section
      // fills the screen from the first pixel (no neighbouring section peeks in).
      const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight;
      window.scrollTo({ top: targetPosition, behavior: 'smooth' });
      history.pushState(null, null, targetId);
      // pushState fires no hashchange; listeners that react to the hash need one
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });
  });

  // 4. Add ripple animation keyframes
  const rippleStyle = document.createElement('style');
  rippleStyle.textContent = '@keyframes rippleAnim { to { transform: scale(25); opacity: 0; } }';
  document.head.appendChild(rippleStyle);

  // ==========================================================================
  // CAROUSEL INIT
  // ==========================================================================
  function initCarousel(trackSelector, dotsSelector, interval) {
    var track = document.querySelector(trackSelector);
    var dotsContainer = document.querySelector(dotsSelector);
    if (!track || !dotsContainer) return;

    var gap = 30;
    var total = track.children.length; // number of real cards (before cloning)
    if (total < 2) return;

    var visible = 0;
    var current = 0;
    var timer;

    function getVisible() {
      return window.innerWidth < 680 ? 1 : (window.innerWidth < 1024 ? 2 : 3);
    }

    // Strip any previously appended clones, then append `visible` clones of the
    // first cards so the track can scroll seamlessly past the real end.
    function buildClones() {
      while (track.children.length > total) {
        track.removeChild(track.lastChild);
      }
      visible = getVisible();
      var reals = Array.prototype.slice.call(track.children, 0, total);
      for (var i = 0; i < visible; i++) {
        var clone = reals[i].cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        clone.removeAttribute('tabindex');
        clone.querySelectorAll('a, button, input, select, textarea, [tabindex]').forEach(function(el) {
          el.setAttribute('tabindex', '-1');
        });
        track.appendChild(clone);
      }
    }

    function buildDots() {
      dotsContainer.innerHTML = '';
      for (var i = 0; i < total; i++) {
        (function(idx) {
          var btn = document.createElement('button');
          btn.setAttribute('role', 'tab');
          btn.setAttribute('aria-label', 'Slide ' + (i + 1));
          if (idx === 0) btn.classList.add('active');
          btn.addEventListener('click', function() {
            current = idx;
            update(true);
            resetTimer();
          });
          dotsContainer.appendChild(btn);
        })(i);
      }
    }

    function cardWidth() {
      return track.children[0].getBoundingClientRect().width;
    }

    function update(animate) {
      track.style.transition = animate === false ? 'none' : 'transform 0.6s cubic-bezier(0.65, 0, 0.35, 1)';
      var offset = current * (cardWidth() + gap);
      track.style.transform = 'translateX(-' + offset + 'px)';
      var active = ((current % total) + total) % total;
      Array.prototype.forEach.call(dotsContainer.children, function(d, i) {
        d.classList.toggle('active', i === active);
      });
    }

    function next() {
      current++;
      update(true);
      // When we reach the cloned tail, snap back to the real start seamlessly.
      if (current >= total) {
        setTimeout(function() {
          current = current % total;
          update(false);
        }, 620);
      }
    }

    function resetTimer() {
      clearInterval(timer);
      timer = setInterval(next, interval);
    }

    buildClones();
    buildDots();
    current = 0;
    update(false);
    timer = setInterval(next, interval);

    window.addEventListener('resize', function() {
      clearInterval(timer);
      buildClones();
      current = 0;
      update(false);
      timer = setInterval(next, interval);
    });

    track.parentElement.addEventListener('mouseenter', function() { clearInterval(timer); });
    track.parentElement.addEventListener('mouseleave', function() { resetTimer(); });
  }

  if (!reduceMotion) initCarousel('.identity-track', '.identity-dots', 5000);

  // Clear a field's error state as soon as the visitor edits it
  document.addEventListener('input', function(e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains('is-invalid')) {
      t.classList.remove('is-invalid');
      t.removeAttribute('aria-invalid');
    }
  });

  // ==========================================================================
  // BLUR-UP IMAGE LOADING
  // ==========================================================================
  document.querySelectorAll('img[loading="lazy"]').forEach(function(img) {
    img.addEventListener('load', function() {
      this.classList.add('loaded');
    });
    if (img.complete) {
      img.classList.add('loaded');
    }
  });
});

/* Process journey: a wavy route drawn through the four stops.
   Each stop lights up the moment the line reaches it, and the run replays
   every time the section scrolls back into view. */
(function () {
  function init() {
    var journey = document.querySelector('.journey');
    if (!journey || !('IntersectionObserver' in window)) return;
    var stages = Array.prototype.slice.call(journey.querySelectorAll('.stage'));
    var dots = stages.map(function (s) { return s.querySelector('.stage-dot'); });
    if (dots.some(function (d) { return !d; })) return;

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var NS = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'journey-route');
    svg.setAttribute('aria-hidden', 'true');
    var base = document.createElementNS(NS, 'path'); base.setAttribute('class', 'route-base');
    var line = document.createElementNS(NS, 'path'); line.setAttribute('class', 'route-line');
    var glow = document.createElementNS(NS, 'circle'); glow.setAttribute('class', 'route-glow'); glow.setAttribute('r', '11');
    var head = document.createElementNS(NS, 'circle'); head.setAttribute('class', 'route-head'); head.setAttribute('r', '5');
    svg.appendChild(base); svg.appendChild(line); svg.appendChild(glow); svg.appendChild(head);
    journey.insertBefore(svg, journey.firstChild);
    journey.classList.add('has-route');

    var total = 0, stops = [], raf = 0, start = 0, state = 'idle';
    var DURATION = 5200;

    function segLength(d) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
      var l = p.getTotalLength();
      svg.removeChild(p);
      return l;
    }

    function build() {
      var jr = journey.getBoundingClientRect();
      var pts = dots.map(function (d) {
        var r = d.getBoundingClientRect();
        return { x: r.left - jr.left + r.width / 2, y: r.top - jr.top + r.height / 2 };
      });
      var vertical = Math.abs(pts[1].x - pts[0].x) < Math.abs(pts[1].y - pts[0].y);
      var last = pts[pts.length - 1];
      pts.push(vertical ? { x: last.x, y: jr.height } : { x: jr.width, y: last.y });
      var amp = vertical ? 16 : 26;
      var d = 'M' + pts[0].x + ' ' + pts[0].y;
      var lens = [0];
      for (var i = 0; i < pts.length - 1; i++) {
        var a = pts[i], b = pts[i + 1], s = i % 2 ? 1 : -1, seg;
        if (vertical) {
          var dy = b.y - a.y;
          seg = 'C' + (a.x + s * amp * 1.5) + ' ' + (a.y + dy / 3) + ' ' + (b.x + s * amp * 1.5) + ' ' + (a.y + 2 * dy / 3) + ' ' + b.x + ' ' + b.y;
        } else {
          var dx = b.x - a.x;
          seg = 'C' + (a.x + dx / 3) + ' ' + (a.y + s * amp * 1.5) + ' ' + (a.x + 2 * dx / 3) + ' ' + (b.y + s * amp * 1.5) + ' ' + b.x + ' ' + b.y;
        }
        lens.push(lens[i] + segLength('M' + a.x + ' ' + a.y + seg));
        d += seg;
      }
      svg.setAttribute('width', jr.width);
      svg.setAttribute('height', jr.height);
      base.setAttribute('d', d);
      line.setAttribute('d', d);
      total = line.getTotalLength();
      stops = lens.slice(0, dots.length);
      line.style.strokeDasharray = total;
      render(state === 'done' ? total : state === 'idle' ? 0 : currentLen());
    }

    var drawn = 0;
    function currentLen() { return drawn; }

    function render(len) {
      drawn = len;
      line.style.strokeDashoffset = Math.max(0, total - len);
      var show = len > 0.5 && len < total - 0.5;
      var pt = line.getPointAtLength(Math.min(len, total));
      head.setAttribute('cx', pt.x); head.setAttribute('cy', pt.y);
      glow.setAttribute('cx', pt.x); glow.setAttribute('cy', pt.y);
      head.style.opacity = glow.style.opacity = show ? '' : '0';
      stages.forEach(function (s, i) { s.classList.toggle('lit', state !== 'idle' && len >= stops[i] - 1); });
    }

    function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

    function tick(now) {
      var t = Math.min(1, (now - start) / DURATION);
      render(total * ease(t));
      if (t < 1) { raf = requestAnimationFrame(tick); }
      else { state = 'done'; journey.classList.add('done'); }
    }

    function play() {
      if (reduce.matches) { state = 'done'; journey.classList.add('done'); render(total); return; }
      cancelAnimationFrame(raf);
      state = 'playing';
      start = performance.now();
      raf = requestAnimationFrame(tick);
    }

    function reset() {
      cancelAnimationFrame(raf);
      state = 'idle';
      journey.classList.remove('done');
      render(0);
    }

    build();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio >= 0.35) { if (state === 'idle') play(); }
        else if (!e.isIntersecting) { reset(); }
      });
    }, { threshold: [0, 0.35] });
    io.observe(journey);

    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(build, 150); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* Commitments: numbers count to their value and each card's illustration plays
   whenever the card comes into view; leaving the view resets it for a replay. */
(function () {
  function init() {
    var cards = document.querySelectorAll('.promise');
    if (!cards.length || !('IntersectionObserver' in window)) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    Array.prototype.forEach.call(cards, function (card) {
      var token = card.querySelector('.promise-token');
      if (!token) return;
      var first = token.firstChild;
      var text = first && first.nodeType === 3 ? first.nodeValue : '';
      var m = text.match(/^(\d+)(.*)$/);
      var anim = null;
      if (m && text.trim() !== '1:1') {
        var target = parseInt(m[1], 10), suffix = m[2];
        var from = target === 0 ? 12 : 0;
        var num = document.createElement('span');
        num.className = 'tk-num';
        num.style.cssText = 'font:inherit;color:inherit;letter-spacing:inherit';
        token.replaceChild(num, first);
        var set = function (v) { num.textContent = v + suffix.replace(/\s+$/, ''); };
        set(reduce ? target : from);
        if (/\s$/.test(suffix)) token.insertBefore(document.createTextNode(' '), num.nextSibling);
        var raf = 0;
        anim = {
          play: function () {
            if (reduce) return set(target);
            var t0 = performance.now(), dur = 1600;
            cancelAnimationFrame(raf);
            (function step(now) {
              var t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
              set(Math.round(from + (target - from) * e));
              if (t < 1) raf = requestAnimationFrame(step);
            })(t0);
          },
          reset: function () { cancelAnimationFrame(raf); if (!reduce) set(from); }
        };
      } else if (text.trim()) {
        var frag = document.createDocumentFragment();
        text.replace(/\s+$/, '').split('').forEach(function (ch, i) {
          var s = document.createElement('span');
          s.className = 'tk-ch';
          s.style.cssText = 'font:inherit;color:inherit;letter-spacing:inherit;transition-delay:' + (0.12 * i) + 's';
          s.textContent = ch;
          frag.appendChild(s);
        });
        if (/\s$/.test(text)) frag.appendChild(document.createTextNode(' '));
        token.replaceChild(frag, first);
      }
      card._promiseAnim = anim;
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var card = e.target, a = card._promiseAnim;
        if (e.isIntersecting && e.intersectionRatio >= 0.4) {
          if (!card.classList.contains('in')) { card.classList.add('in'); if (a) a.play(); }
        } else if (!e.isIntersecting) {
          card.classList.remove('in');
          if (a) a.reset();
        }
      });
    }, { threshold: [0, 0.4] });
    Array.prototype.forEach.call(cards, function (c) { io.observe(c); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* Intro: the statement inks in word by word as it scrolls up the screen,
   and each pillar's rule and icon play while the pillar is in view. */
(function () {
  function init() {
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var statement = document.querySelector('.intro-statement');
    if (statement && !reduce) {
      var words = [];
      (function split(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (child) {
          if (child.nodeType === 3) {
            var frag = document.createDocumentFragment();
            child.nodeValue.split(/(\s+)/).forEach(function (part) {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
              var w = document.createElement('span');
              w.className = 'iw';
              w.textContent = part;
              words.push(w);
              frag.appendChild(w);
            });
            node.replaceChild(frag, child);
          } else if (child.nodeType === 1) {
            split(child);
          }
        });
      })(statement);
      statement.classList.add('is-split');
      var ticking = false;
      var update = function () {
        ticking = false;
        var r = statement.getBoundingClientRect(), vh = window.innerHeight;
        // 0 when the statement's top reaches 85% of the screen, 1 when its bottom reaches 55%
        var p = (vh * 0.85 - r.top) / (vh * 0.85 - vh * 0.55 + r.height);
        p = Math.max(0, Math.min(1, p));
        var lit = p * words.length;
        words.forEach(function (w, i) {
          var o = Math.max(0, Math.min(1, lit - i));
          w.style.opacity = (0.14 + 0.86 * o).toFixed(2);
        });
      };
      var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      update();
    }

    var pillars = document.querySelectorAll('.intro-pillars .pillar');
    if (!pillars.length || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && e.intersectionRatio >= 0.4) e.target.classList.add('in');
        else if (!e.isIntersecting) e.target.classList.remove('in');
      });
    }, { threshold: [0, 0.4] });
    Array.prototype.forEach.call(pillars, function (p) { io.observe(p); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
