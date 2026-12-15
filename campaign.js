/**
 * Rylee for Mayor - Universal Campaign Script & Firebase Loader
 * Handles navigation, toast messages, forms, ActBlue Express donation controls,
 * newsroom filtering, on-site admin photo editing, site-wide instant search,
 * and live Firebase Firestore integration across all pages.
 */
(function () {
  // ---------------------------------------------------------------------------
  // 1. Shared State, Configuration & Default Fallback Updates
  // ---------------------------------------------------------------------------
  window.DONATE_CONFIG = window.DONATE_CONFIG || { donateUrl: '' };

  // Media upload server endpoint (update path if you add a dedicated /api/rylee/upload route)
  const MEDIA_UPLOAD_ENDPOINT = 'https://api.voterylee.com/api/baca/upload';

  const DEFAULT_UPDATES = [
    {
      category: 'Announcement',
      date: 'Campaign Launch Template',
      title: 'A New Chapter for Moreno Valley: Building A City That Works',
      image: '',
      excerpt: 'Placeholder for your official 2028 campaign launch announcement explaining why you are running for Mayor and how residents can join from day one.',
      body: 'Publish or replace this post anytime inside the Admin Portal under News & Updates.',
      linkUrl: ''
    },
    {
      category: 'Event',
      date: 'Upcoming Listening Session',
      title: 'Neighborhood Listening Sessions Across Moreno Valley',
      image: '',
      excerpt: 'Placeholder for upcoming community conversations, coffee chats, and town halls where residents can share priorities directly with Rylee.',
      body: 'Use the Admin Portal to share dates, times, and RSVP links for upcoming neighborhood listening sessions across Moreno Valley.',
      linkUrl: ''
    },
    {
      category: 'Community',
      date: 'Community Visit Template',
      title: 'Out in the Community: Supporting Local Small Businesses & Parks',
      image: '',
      excerpt: 'Placeholder for recaps and photos from visits with local business owners, neighborhood associations, and families across Moreno Valley.',
      body: 'Share recaps and photos from your community visits across Moreno Valley. Every update you add in the Admin Portal appears on both the Home page and News & Updates.',
      linkUrl: ''
    }
  ];

  const STATIC_SEARCH_INDEX = [
    {
      type: 'Page',
      title: 'Home — A City That Works',
      url: 'index.html',
      excerpt: 'Rylee for Mayor of Moreno Valley, California. Join our grassroots movement for a city government that listens and delivers.',
      keywords: 'home main landing moreno valley mayor 2028 movement signup'
    },
    {
      type: 'Page',
      title: 'Meet Rylee Peak',
      url: 'meet-rylee.html',
      excerpt: 'Community advocate, local commissioner, and Moreno Valley resident running for Mayor to show up, listen first, and deliver results.',
      keywords: 'meet rylee peak bio story about candidate background commissioner advocate values'
    },
    {
      type: 'Page',
      title: 'Our Vision — 2028 Starting Platform',
      url: 'our-vision.html',
      excerpt: 'Explore our five core priorities for Moreno Valley and share your ideas for your neighborhood.',
      keywords: 'vision platform plan issues policy priorities neighborhood ideas'
    },
    {
      type: 'Priority',
      title: '01. A City That Works',
      url: 'our-vision.html#priority-1',
      excerpt: 'Responsive, accessible, accountable, and effective city government that gets the basics right, from potholes and permits to transparent budgeting.',
      keywords: 'city hall government services potholes permits budget responsive accountable red tape'
    },
    {
      type: 'Priority',
      title: '02. Opportunity for Everyone',
      url: 'our-vision.html#priority-2',
      excerpt: 'Backing local small businesses, attracting quality jobs, partnering with schools and trades, and helping working families get ahead.',
      keywords: 'economy jobs small business entrepreneurs working families wages development careers'
    },
    {
      type: 'Priority',
      title: '03. Invest in Our Community',
      url: 'our-vision.html#priority-3',
      excerpt: 'Parks, shade, lighting, youth and senior recreation, safer streets, sidewalks, crosswalks, libraries, and public spaces across every district.',
      keywords: 'parks recreation infrastructure roads streets sidewalks crosswalks traffic arts libraries'
    },
    {
      type: 'Priority',
      title: '04. Safe Communities',
      url: 'our-vision.html#priority-4',
      excerpt: 'Effective emergency response, accountability, street lighting, traffic safety, and preventative youth and mental health resources.',
      keywords: 'public safety police fire emergency lighting mental health youth wellbeing safe'
    },
    {
      type: 'Priority',
      title: '05. A Voice for Residents',
      url: 'our-vision.html#priority-5',
      excerpt: 'Regular neighborhood town halls, plain-language council summaries, multilingual outreach, and real public participation before decisions are made.',
      keywords: 'transparency town halls listening sessions multilingual council voice participation'
    },
    {
      type: 'Action',
      title: 'Share Your Priority Idea',
      url: 'our-vision.html#resident-idea-form',
      excerpt: 'Tell Rylee what is working, what is broken, and what you want to see prioritized on your block.',
      keywords: 'idea form feedback suggestion concern neighborhood submit'
    },
    {
      type: 'Page',
      title: 'News & Updates',
      url: 'news.html',
      excerpt: 'Official campaign announcements, neighborhood listening sessions, community visits, statements, videos, and press inquiries.',
      keywords: 'news updates blog press media events announcements statements videos'
    },
    {
      type: 'Page',
      title: 'Get Involved & Volunteer',
      url: 'get-involved.html',
      excerpt: 'Sign up to knock doors, phone bank, host a community conversation, request a lawn sign, or help at local events with Team Rylee.',
      keywords: 'volunteer get involved canvass knock doors host conversation yard lawn sign phone bank events'
    },
    {
      type: 'Page',
      title: 'Donate to Rylee for Mayor',
      url: 'donate.html',
      excerpt: 'Fuel a people-powered campaign via ActBlue Express ($10, $28, $50, $100, monthly) or find our Donate By Mail address.',
      keywords: 'donate contribute actblue express 28 money mail check fundraising support'
    },
    {
      type: 'Page',
      title: 'Campaign Transparency Portal',
      url: 'transparency.html',
      excerpt: 'Browse our live public campaign finance ledger, spending breakdowns, CSV downloads, and official filed California FPPC forms.',
      keywords: 'transparency finance ledger fppc 460 410 501 spending contributions raised cash csv'
    },
    {
      type: 'Tool',
      title: 'Supporter Sign Studio',
      url: 'https://brand.voterylee.com/sign-studio.html',
      external: true,
      excerpt: 'Make your own Rylee for Mayor lawn sign for your yard or custom graphic to share on social media.',
      keywords: 'sign studio maker lawn yard graphic social media brand'
    },
    {
      type: 'Policy',
      title: 'Privacy Policy',
      url: 'legal.html#privacy',
      excerpt: 'How Rylee Peak for Mayor 2028 collects, protects, and uses supporter contact info, SMS opt-ins, and California FPPC disclosures.',
      keywords: 'privacy policy data personal information sms stop opt out ccpa fppc'
    },
    {
      type: 'Policy',
      title: 'Accessibility Statement',
      url: 'legal.html#accessibility',
      excerpt: 'Our WCAG 2.1 AA accessibility commitment for voterylee.com and how to request accommodations for campaign events.',
      keywords: 'accessibility ada wcag screen reader accommodations disability barrier'
    },
    {
      type: 'Policy',
      title: 'Terms of Use',
      url: 'legal.html#terms',
      excerpt: 'Terms governing use of voterylee.com, campaign logos, Supporter Sign Studio materials, and external links.',
      keywords: 'terms of use legal conditions copyright trademark disclaimer'
    }
  ];

  let cmsPosts = DEFAULT_UPDATES.slice();
  let activeNewsCategory = 'All';
  let donateState = { amount: 28, frequency: 'once' };
  let toastTimer = null;
  let firebaseModulePromise = null;
  let settingsLoadPromise = null;
  let currentSettings = {};
  let isAdminSignedIn = false;
  let activePhotoEditorSave = null;
  let searchNewsLoaded = false;
  let searchFilings = [];
  let searchFilingsLoaded = false;
  let searchCurrentResults = [];
  let searchActiveIndex = -1;

  function resolveSiteUrl(path) {
    if (!path) return '#';
    if (/^https?:\/\//i.test(path)) return path;
    if (window.location.protocol === 'file:') return path;
    return path.startsWith('/') ? path : '/' + path;
  }

  function getFirebase() {
    if (!firebaseModulePromise) {
      const modUrl = window.location.protocol === 'file:' ? './firebase-config.js' : '/firebase-config.js';
      firebaseModulePromise = import(modUrl);
    }
    return firebaseModulePromise;
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ---------------------------------------------------------------------------
  // 2. Navigation, Banner & Toast Notifications
  // ---------------------------------------------------------------------------
  window.toggleMobileMenu = function () {
    const menu = document.getElementById('mobile-menu');
    const btn = document.getElementById('mobile-menu-btn');
    const openIcon = document.getElementById('menu-icon-open');
    const closeIcon = document.getElementById('menu-icon-close');
    if (!menu) return;
    const isHidden = menu.classList.toggle('hidden');
    if (btn) btn.setAttribute('aria-expanded', String(!isHidden));
    if (openIcon) openIcon.classList.toggle('hidden', !isHidden);
    if (closeIcon) closeIcon.classList.toggle('hidden', isHidden);
  };

  window.dismissDonateBanner = function () {
    const banner = document.getElementById('top-donate-banner');
    if (banner) banner.classList.add('hidden');
  };

  window.showToast = function (msg) {
    const toast = document.getElementById('campaign-toast');
    const text = document.getElementById('campaign-toast-text');
    if (!toast || !text) return;
    text.textContent = msg;
    toast.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(window.hideToast, 5500);
  };

  window.hideToast = function () {
    const toast = document.getElementById('campaign-toast');
    if (toast) toast.classList.add('hidden');
  };

  window.copyCampaignLink = function () {
    const url = window.location.origin && window.location.origin !== 'null'
      ? window.location.origin
      : 'https://voterylee.com';
    const fallbackCopy = () => {
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        window.showToast('Campaign link copied! Share it with neighbors in Moreno Valley.');
      } catch (e) {
        window.showToast('Share our campaign link: ' + url);
      }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url)
        .then(() => window.showToast('Campaign link copied! Share it with neighbors in Moreno Valley.'))
        .catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  };

  // ---------------------------------------------------------------------------
  // 3. ActBlue Express Lane & Donate Page Controls
  // ---------------------------------------------------------------------------
  function buildActBlueUrl(amount, frequency, refcode, useExpressLane) {
    let base = (window.DONATE_CONFIG && window.DONATE_CONFIG.donateUrl || '').trim();
    if (!base) return '';
    if (!/^https?:\/\//i.test(base)) {
      base = 'https://' + base;
    }
    try {
      const url = new URL(base);
      if (useExpressLane && amount > 0) url.searchParams.set('express_lane', 'true');
      if (amount > 0) url.searchParams.set('amount', String(amount));
      if (frequency === 'monthly') url.searchParams.set('recurring', 'true');
      if (refcode) url.searchParams.set('refcode', refcode);
      return url.toString();
    } catch (e) {
      return base;
    }
  }

  function syncActBlueLinks() {
    const base = (window.DONATE_CONFIG && window.DONATE_CONFIG.donateUrl || '').trim();
    if (!base) return;
    document.querySelectorAll('[data-actblue-amount]').forEach(link => {
      const rawAmt = link.getAttribute('data-actblue-amount');
      const ref = link.getAttribute('data-actblue-ref') || 'website';
      const numAmt = rawAmt === 'other' ? 0 : Number(rawAmt);
      const url = buildActBlueUrl(numAmt, 'once', ref, numAmt > 0);
      if (url) {
        link.setAttribute('href', url);
      }
    });
  }

  window.donateWithActBlue = async function (event, amount, refcode, useExpressLane) {
    if (event) event.preventDefault();
    if (!(window.DONATE_CONFIG && window.DONATE_CONFIG.donateUrl) && settingsLoadPromise) {
      try {
        await settingsLoadPromise;
      } catch (e) {}
    }
    const url = buildActBlueUrl(amount, 'once', refcode, useExpressLane);
    if (url) {
      window.location.href = url;
    } else {
      window.location.href = amount > 0
        ? resolveSiteUrl('donate.html?amount=' + encodeURIComponent(amount))
        : resolveSiteUrl('donate.html');
    }
  };

  function updateDonateButtonLabel() {
    const btn = document.getElementById('donate-submit-btn');
    if (!btn) return;
    const labelEl = btn.querySelector('span') || btn;
    const freqText = donateState.frequency === 'monthly' ? ' Monthly' : '';
    labelEl.textContent = donateState.amount > 0
      ? 'Contribute $' + donateState.amount + freqText + ' via ActBlue \u2192'
      : 'Contribute Custom Amount' + freqText + ' via ActBlue \u2192';
  }

  function highlightPresetAmount(amount) {
    document.querySelectorAll('.donate-amt-btn').forEach(btn => {
      const active = Number(btn.dataset.amount) === Number(amount);
      btn.classList.toggle('bg-campaignYellow', active);
      btn.classList.toggle('bg-white', !active);
    });
  }

  window.setDonateFrequency = function (freq) {
    donateState.frequency = freq === 'monthly' ? 'monthly' : 'once';
    const onceBtn = document.getElementById('freq-once');
    const monthlyBtn = document.getElementById('freq-monthly');
    if (onceBtn && monthlyBtn) {
      const isOnce = donateState.frequency === 'once';
      onceBtn.classList.toggle('bg-navy', isOnce);
      onceBtn.classList.toggle('text-campaignYellow', isOnce);
      onceBtn.classList.toggle('text-navy', !isOnce);
      monthlyBtn.classList.toggle('bg-navy', !isOnce);
      monthlyBtn.classList.toggle('text-campaignYellow', !isOnce);
      monthlyBtn.classList.toggle('text-navy', isOnce);
    }
    updateDonateButtonLabel();
  };

  window.selectDonateAmount = function (amount) {
    donateState.amount = Number(amount) || 0;
    const customInput = document.getElementById('custom-donate-input');
    if (customInput) customInput.value = '';
    highlightPresetAmount(donateState.amount);
    updateDonateButtonLabel();

    const url = buildActBlueUrl(donateState.amount, donateState.frequency, 'donate_page_' + donateState.amount, true);
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      window.showToast('Selected $' + donateState.amount + '. Add your ActBlue URL in the Admin Portal under Site Settings.');
    }
  };

  window.handleCustomAmountInput = function (val) {
    const num = parseFloat(val);
    donateState.amount = !isNaN(num) && num > 0 ? num : 0;
    highlightPresetAmount(0);
    updateDonateButtonLabel();
  };

  window.proceedToDonation = function () {
    const customInput = document.getElementById('custom-donate-input');
    const customVal = customInput ? parseFloat(customInput.value) : NaN;
    const amount = !isNaN(customVal) && customVal > 0 ? customVal : donateState.amount;
    const url = buildActBlueUrl(amount, donateState.frequency, 'donate_page_submit', false);
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      window.showToast('Online fundraising link is being finalized. Add your ActBlue URL in the Admin Portal.');
    }
  };

  function initDonateFromUrl() {
    if (!document.getElementById('donate-submit-btn')) return;
    const params = new URLSearchParams(window.location.search);
    const amtParam = Number(params.get('amount'));
    if (amtParam > 0) {
      donateState.amount = amtParam;
      const presetMatch = document.querySelector('.donate-amt-btn[data-amount="' + amtParam + '"]');
      if (presetMatch) {
        highlightPresetAmount(amtParam);
      } else {
        const customInput = document.getElementById('custom-donate-input');
        if (customInput) customInput.value = String(amtParam);
      }
    } else {
      highlightPresetAmount(28);
    }
    updateDonateButtonLabel();
  }

  // ---------------------------------------------------------------------------
  // 4. Visitor Form Submissions -> Firebase Firestore (submissions collection)
  // ---------------------------------------------------------------------------
  async function saveSubmission(payload, form, successMsg) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const submitLabel = submitBtn ? (submitBtn.querySelector('span') || submitBtn) : null;
    const originalText = submitLabel ? submitLabel.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = 'Sending...';
    }
    try {
      const fb = await getFirebase();
      const user = await fb.ensureVisitorAuth();
      if (!user) {
        throw new Error('Enable Anonymous sign-in in Firebase Console -> Authentication -> Sign-in method.');
      }
      await fb.addDoc(fb.collection(fb.db, 'submissions'), {
        ...payload,
        createdAt: fb.serverTimestamp()
      });
      form.reset();
      window.showToast(successMsg);
    } catch (err) {
      console.error('Form submission error:', err);
      window.showToast('Could not submit form: ' + (err.message || 'Please try again.'));
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = originalText;
      }
    }
  }

  window.handleQuickSignup = function (event, source) {
    event.preventDefault();
    const form = event.target;
    const fd = new FormData(form);
    saveSubmission({
      formType: 'Quick Signup (' + (source || 'Website') + ')',
      firstName: (fd.get('firstName') || '').trim(),
      email: (fd.get('email') || '').trim(),
      zip: (fd.get('zip') || '').trim(),
      phone: (fd.get('phone') || '').trim()
    }, form, 'Welcome to Team Rylee! You are signed up for campaign updates.');
  };

  window.handleVolunteerForm = function (event) {
    event.preventDefault();
    const form = event.target;
    const fd = new FormData(form);
    saveSubmission({
      formType: 'Volunteer',
      firstName: (fd.get('firstName') || '').trim(),
      lastName: (fd.get('lastName') || '').trim(),
      email: (fd.get('email') || '').trim(),
      phone: (fd.get('phone') || '').trim(),
      zip: (fd.get('zip') || '').trim(),
      roles: fd.getAll('roles')
    }, form, 'Thank you for stepping up! Team Rylee will reach out soon.');
  };

  window.handleIdeaForm = function (event) {
    event.preventDefault();
    const form = event.target;
    const fd = new FormData(form);
    saveSubmission({
      formType: 'Priority Idea',
      name: (fd.get('name') || '').trim(),
      email: (fd.get('email') || '').trim(),
      topic: (fd.get('topic') || '').trim(),
      message: (fd.get('message') || '').trim()
    }, form, 'Thank you for sharing your priority for Moreno Valley!');
  };

  // ---------------------------------------------------------------------------
  // 5. Apply Live Firestore Site Settings & Media Server Upload
  // ---------------------------------------------------------------------------
  window.handleMediaUnavailable = function (imgEl, label) {
    if (!imgEl || imgEl.dataset.fallbackApplied === '1') return;
    imgEl.dataset.fallbackApplied = '1';

    const fallback = document.createElement('div');
    fallback.className = 'w-full h-full min-h-[11rem] bg-navy text-ivory photo-placeholder-grid flex flex-col items-center justify-center p-5 text-center gap-2';
    fallback.innerHTML = `
      <div class="w-11 h-11 rounded-xl bg-navy-deep border-2 border-campaignYellow/60 text-campaignYellow flex items-center justify-center">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3 3l18 18M3.75 19.5h16.5a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H3.75A1.5 1.5 0 0 0 2.25 6v12a1.5 1.5 0 0 0 1.5 1.5Z" />
        </svg>
      </div>
      <p class="font-heading font-extrabold text-xs uppercase tracking-widest text-campaignYellow">${escapeHtml(label || 'Photo Temporarily Unavailable')}</p>
      <p class="text-xs text-ivory/80 max-w-[230px] leading-snug">This media content is currently unavailable. Please check back shortly.</p>
    `;
    imgEl.replaceWith(fallback);
  };

  async function uploadImageToMediaServer(file) {
    const formData = new FormData();
    formData.append('image', file);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    try {
      const response = await fetch(MEDIA_UPLOAD_ENDPOINT, {
        method: 'POST',
        body: formData,
        signal: controller.signal
      });
      if (!response.ok) {
        throw new Error('Server responded with status ' + response.status);
      }
      const data = await response.json();
      if (!data || !data.url) {
        throw new Error('Server did not return an image URL.');
      }
      return data.url;
    } catch (err) {
      if (err && err.name === 'AbortError') {
        throw new Error('The image server took too long to respond and may be offline.');
      }
      throw new Error('Image server (api.voterylee.com) is currently offline or unavailable.');
    } finally {
      clearTimeout(timeoutId);
    }
  }

  function renderPhotoSlot(selector, url, altText, placeholderHtml) {
    const box = document.querySelector(selector);
    if (!box) return;
    if (url && url.trim() !== '') {
      const priorityAttr = selector.indexOf('hero') !== -1 ? 'fetchpriority="high"' : 'loading="lazy"';
      box.innerHTML = `<img src="${escapeHtml(url.trim())}" alt="${escapeHtml(altText)}" ${priorityAttr} decoding="async" onerror="window.handleMediaUnavailable(this, 'Photo Temporarily Unavailable')" class="w-full h-full object-cover" />`;
      box.classList.remove('p-6', 'photo-placeholder-grid');
    } else if (placeholderHtml) {
      box.innerHTML = placeholderHtml;
      box.classList.add('p-6', 'photo-placeholder-grid');
    }
  }

  function applySettings(settings) {
    if (!settings) return;
    currentSettings = Object.assign({}, currentSettings, settings);

    if (typeof settings.donateUrl === 'string' && settings.donateUrl.trim() !== '') {
      window.DONATE_CONFIG.donateUrl = settings.donateUrl.trim();
      syncActBlueLinks();
    }

    if (settings.disclaimer) {
      document.querySelectorAll('[data-cms="disclaimer"]').forEach(el => {
        el.textContent = settings.disclaimer;
      });
    }

    if (settings.generalEmail) {
      document.querySelectorAll('[data-cms="general-email"]').forEach(el => {
        el.textContent = settings.generalEmail;
        if (el.tagName === 'A') el.setAttribute('href', 'mailto:' + settings.generalEmail);
      });
    }

    if (settings.pressEmail) {
      document.querySelectorAll('[data-cms="press-email"]').forEach(el => {
        el.textContent = settings.pressEmail;
        if (el.tagName === 'A') el.setAttribute('href', 'mailto:' + settings.pressEmail);
      });
      document.querySelectorAll('[data-cms="press-email-btn"]').forEach(el => {
        const span = el.querySelector('span');
        if (span) span.textContent = settings.pressEmail;
        else el.textContent = settings.pressEmail;
        el.setAttribute('href', 'mailto:' + settings.pressEmail);
      });
    }

    if (settings.mailingAddress) {
      document.querySelectorAll('[data-cms="mailing-address"]').forEach(el => {
        el.innerHTML = escapeHtml(settings.mailingAddress).replace(/\n/g, '<br />');
      });
    }

    if (settings.socials) {
      Object.keys(settings.socials).forEach(network => {
        const url = (settings.socials[network] || '').trim();
        if (!url) return;
        document.querySelectorAll('[data-social="' + network + '"]').forEach(link => {
          link.setAttribute('href', url);
          link.setAttribute('target', '_blank');
          link.setAttribute('rel', 'noopener noreferrer');
          link.removeAttribute('onclick');
        });
      });
    }

    if (settings.heroPhoto && settings.heroPhoto.trim() !== '') {
      renderPhotoSlot('[data-cms-photo="hero"]', settings.heroPhoto, 'Rylee Peak in Moreno Valley');
    }

    if (settings.meetRyleePhoto && settings.meetRyleePhoto.trim() !== '') {
      renderPhotoSlot('[data-cms-photo="meet-rylee"]', settings.meetRyleePhoto, 'Rylee Peak with Moreno Valley residents');
    }

    if (isAdminSignedIn) enableAdminPhotoEditing();
  }

  // ---------------------------------------------------------------------------
  // 6. Newsroom Rendering, Skeletons & Article Modal
  // ---------------------------------------------------------------------------
  function ensureArticleModal() {
    if (document.getElementById('cms-article-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'cms-article-modal';
    modal.className = 'fixed inset-0 z-50 hidden bg-navy-deep/80 backdrop-blur-sm flex items-center justify-center p-4';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="bg-ivory text-navy rounded-2xl border-2 border-campaignYellow shadow-editorial-yellow max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div id="cms-modal-image-wrap" class="hidden border-b-2 border-navy">
          <img id="cms-modal-image" src="" alt="" class="w-full max-h-72 object-cover" />
        </div>
        <div class="p-6 sm:p-8 space-y-4">
          <div class="flex items-center justify-between gap-4">
            <span id="cms-modal-category" class="px-2.5 py-1 rounded bg-campaignYellow text-navy font-heading font-extrabold text-xs uppercase tracking-wider"></span>
            <button type="button" onclick="window.closeCmsArticle()" aria-label="Close update" class="p-2 rounded-lg border-2 border-navy text-navy hover:bg-navy hover:text-ivory transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
          </div>
          <p id="cms-modal-date" class="font-heading font-bold text-xs uppercase tracking-wider text-navy/60"></p>
          <h2 id="cms-modal-title" class="font-display-campaign text-3xl sm:text-4xl text-navy leading-tight"></h2>
          <div id="cms-modal-body" class="text-base text-navy/90 leading-relaxed space-y-3"></div>
          <div id="cms-modal-link-wrap" class="pt-2 hidden">
            <a id="cms-modal-link" href="#" target="_blank" rel="noopener noreferrer" class="btn-split btn-split-blue inline-flex items-center px-5 py-3 rounded-lg font-heading font-extrabold text-xs uppercase tracking-wider">
              <span>Open Link &nearr;</span>
            </a>
          </div>
        </div>
      </div>
    `;
    modal.addEventListener('click', function (e) {
      if (e.target === modal) window.closeCmsArticle();
    });
    document.body.appendChild(modal);
  }

  window.openCmsArticle = function (index) {
    const post = cmsPosts[index];
    if (!post) return;
    ensureArticleModal();
    document.getElementById('cms-modal-category').textContent = post.category || 'Update';
    document.getElementById('cms-modal-date').textContent = post.date || '';
    document.getElementById('cms-modal-title').textContent = post.title || '';

    const bodyText = (post.body && post.body.trim()) ? post.body : (post.excerpt || '');
    document.getElementById('cms-modal-body').innerHTML = bodyText
      .split(/\n+/).filter(Boolean).map(p => `<p>${escapeHtml(p)}</p>`).join('');

    const imgWrap = document.getElementById('cms-modal-image-wrap');
    if (post.image && post.image.trim() !== '') {
      imgWrap.innerHTML = `<img id="cms-modal-image" src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title || 'Campaign update photo')}" onerror="window.handleMediaUnavailable(this, 'Photo Temporarily Unavailable')" class="w-full max-h-72 object-cover" />`;
      imgWrap.classList.remove('hidden');
    } else {
      imgWrap.classList.add('hidden');
    }

    const linkWrap = document.getElementById('cms-modal-link-wrap');
    const linkEl = document.getElementById('cms-modal-link');
    if (post.linkUrl && post.linkUrl.trim() !== '') {
      linkEl.href = post.linkUrl.trim();
      linkWrap.classList.remove('hidden');
    } else {
      linkWrap.classList.add('hidden');
    }

    document.getElementById('cms-article-modal').classList.remove('hidden');
  };

  window.closeCmsArticle = function () {
    const modal = document.getElementById('cms-article-modal');
    if (modal) modal.classList.add('hidden');
  };

  function buildPostCard(item, index) {
    const hasImg = item.image && item.image.trim() !== '';
    const postAttr = item.id ? `data-cms-news-photo="${escapeHtml(item.id)}" data-cms-news-idx="${index}"` : '';
    const mediaHtml = hasImg
      ? `<div ${postAttr} class="h-48 relative border-b-2 border-navy overflow-hidden bg-navy">
           <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy" decoding="async" onerror="window.handleMediaUnavailable(this, 'Photo Temporarily Unavailable')" class="w-full h-full object-cover" />
           <span class="absolute top-3 left-3 z-[2] px-2.5 py-1 rounded bg-campaignYellow text-navy font-heading font-extrabold text-[11px] uppercase tracking-wider shadow-sm">${escapeHtml(item.category)}</span>
         </div>`
      : `<div ${postAttr} class="h-44 relative bg-navy photo-placeholder-grid p-5 flex flex-col justify-between border-b-2 border-navy">
           <div class="flex items-center justify-between">
             <span class="px-2.5 py-1 rounded bg-campaignYellow text-navy font-heading font-extrabold text-[11px] uppercase tracking-wider">${escapeHtml(item.category)}</span>
           </div>
           <p class="text-xs text-ivory/70 font-medium">Add a photo anytime in the Admin Portal</p>
         </div>`;

    return `
      <article class="bg-white rounded-2xl border-2 border-navy shadow-editorial-sm overflow-hidden flex flex-col justify-between">
        <div>
          ${mediaHtml}
          <div class="p-6">
            <p class="font-heading font-bold text-xs uppercase tracking-wider text-navy/60 mb-2">${escapeHtml(item.date)}</p>
            <h3 class="font-display-campaign text-2xl sm:text-3xl text-navy mb-3 leading-tight">${escapeHtml(item.title)}</h3>
            <p class="text-sm text-navy/85 leading-relaxed">${escapeHtml(item.excerpt)}</p>
          </div>
        </div>
        <div class="px-6 pb-6 pt-2">
          <button type="button" onclick="window.openCmsArticle(${index})" class="font-heading font-extrabold text-xs uppercase tracking-wider text-navy hover:text-navy-light inline-flex items-center gap-1">Read Update &rarr;</button>
        </div>
      </article>
    `;
  }

  function renderNewsSkeletons() {
    const skeletonCard = `
      <div class="bg-white rounded-2xl border-2 border-navy/25 overflow-hidden animate-pulse">
        <div class="h-44 bg-navy/15"></div>
        <div class="p-6 space-y-3">
          <div class="h-3 w-24 rounded bg-navy/15"></div>
          <div class="h-6 w-3/4 rounded bg-navy/20"></div>
          <div class="h-3 w-full rounded bg-navy/10"></div>
          <div class="h-3 w-5/6 rounded bg-navy/10"></div>
        </div>
      </div>
    `;
    const homeGrid = document.getElementById('home-updates-grid');
    if (homeGrid) homeGrid.innerHTML = skeletonCard.repeat(3);
    const newsGrid = document.getElementById('news-page-grid');
    if (newsGrid) newsGrid.innerHTML = skeletonCard.repeat(3);
  }

  function sortPostsNewestFirst(posts) {
    return posts.sort((a, b) => {
      const aSec = (a.createdAt && typeof a.createdAt.seconds === 'number') ? a.createdAt.seconds : 0;
      const bSec = (b.createdAt && typeof b.createdAt.seconds === 'number') ? b.createdAt.seconds : 0;
      return bSec - aSec;
    });
  }

  function renderNewsGrids() {
    const homeGrid = document.getElementById('home-updates-grid');
    if (homeGrid && cmsPosts.length > 0) {
      homeGrid.innerHTML = cmsPosts.slice(0, 3).map((item, idx) => buildPostCard(item, idx)).join('');
    }

    const newsGrid = document.getElementById('news-page-grid');
    if (newsGrid && cmsPosts.length > 0) {
      const filtered = cmsPosts
        .map((item, idx) => ({ item, idx }))
        .filter(entry => activeNewsCategory === 'All' || entry.item.category === activeNewsCategory);

      newsGrid.innerHTML = filtered.length === 0
        ? '<p class="col-span-full text-navy/75 font-medium py-8">No updates in this category yet.</p>'
        : filtered.map(entry => buildPostCard(entry.item, entry.idx)).join('');
    }

    if (isAdminSignedIn) enableAdminPhotoEditing();
  }

  window.filterNews = function (category) {
    activeNewsCategory = category;
    document.querySelectorAll('.news-filter-btn').forEach(btn => {
      const isActive = btn.dataset.newsFilter === category;
      btn.classList.toggle('bg-navy', isActive);
      btn.classList.toggle('text-campaignYellow', isActive);
      btn.classList.toggle('bg-white', !isActive);
      btn.classList.toggle('text-navy', !isActive);
    });
    renderNewsGrids();
  };

  // ---------------------------------------------------------------------------
  // 7. On-Site Click-to-Edit Photos (Active Only When Signed In as Admin)
  // ---------------------------------------------------------------------------
  function ensurePhotoEditorModal() {
    if (document.getElementById('admin-photo-editor-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'admin-photo-editor-modal';
    modal.className = 'fixed inset-0 z-50 hidden bg-navy-deep/80 backdrop-blur-sm flex items-center justify-center p-4';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="bg-ivory text-navy rounded-2xl border-2 border-campaignYellow shadow-editorial-yellow max-w-lg w-full p-6 space-y-4">
        <div class="flex items-center justify-between gap-3">
          <div>
            <span class="px-2 py-0.5 rounded bg-campaignYellow text-navy font-heading text-[10px] uppercase tracking-wider">Admin Edit</span>
            <h3 id="photo-editor-title" class="font-display-campaign text-3xl text-navy mt-1">Edit Photo</h3>
          </div>
          <button type="button" onclick="window.closePhotoEditor()" aria-label="Close photo editor" class="p-2 rounded-lg border-2 border-navy text-navy hover:bg-navy hover:text-ivory transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <div id="photo-editor-preview-wrap" class="hidden rounded-xl overflow-hidden border-2 border-navy bg-navy max-h-56">
          <img id="photo-editor-preview" src="" alt="Preview" class="w-full max-h-56 object-cover" />
          <div id="photo-editor-preview-error" class="hidden p-5 text-center text-ivory space-y-1">
            <p class="font-heading text-xs uppercase tracking-wider text-campaignYellow">Preview Temporarily Unavailable</p>
            <p class="text-xs text-ivory/80">Could not load this image right now. The media server may be offline.</p>
          </div>
        </div>

        <!-- Direct Upload to api.voterylee.com -->
        <div class="space-y-2">
          <input id="photo-editor-file" type="file" accept="image/png,image/jpeg,image/jpg,image/webp,image/gif" class="hidden" />
          <button type="button" id="photo-editor-upload-btn" class="btn-split btn-split-blue w-full py-3 px-4 rounded-xl font-heading text-xs uppercase tracking-wider flex items-center justify-center gap-2">
            <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" /></svg>
            <span id="photo-editor-upload-label">Upload Photo from Device</span>
          </button>
          <p id="photo-editor-upload-status" class="hidden text-xs font-semibold rounded-lg px-3 py-2 border"></p>
        </div>

        <form id="photo-editor-form" class="space-y-4">
          <div>
            <label for="photo-editor-url" class="block font-heading text-xs uppercase tracking-wider text-navy mb-1">Or Paste Image URL</label>
            <input id="photo-editor-url" type="text" placeholder="https://api.voterylee.com/..." class="w-full px-4 py-2.5 rounded-xl border-2 border-navy bg-white text-navy text-sm" />
            <p class="text-[11px] text-navy/65 mt-1">Uploads go straight to api.voterylee.com and fill this URL automatically.</p>
          </div>
          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button type="button" id="photo-editor-remove" class="px-4 py-2.5 rounded-xl border-2 border-navy/35 text-navy/75 hover:border-navy hover:text-navy font-heading text-xs uppercase tracking-wider">
              Remove Photo
            </button>
            <div class="flex items-center gap-2">
              <button type="button" onclick="window.closePhotoEditor()" class="btn-split btn-split-outline px-4 py-2.5 rounded-xl font-heading text-xs uppercase tracking-wider"><span>Cancel</span></button>
              <button type="submit" id="photo-editor-save-btn" class="btn-split btn-split-yellow px-5 py-2.5 rounded-xl font-heading text-xs uppercase tracking-wider"><span>Save Photo</span></button>
            </div>
          </div>
        </form>
      </div>
    `;

    modal.addEventListener('click', e => {
      if (e.target === modal) window.closePhotoEditor();
    });
    document.body.appendChild(modal);

    const urlInput = document.getElementById('photo-editor-url');
    const previewWrap = document.getElementById('photo-editor-preview-wrap');
    const previewImg = document.getElementById('photo-editor-preview');
    const previewErr = document.getElementById('photo-editor-preview-error');
    const fileInput = document.getElementById('photo-editor-file');
    const uploadBtn = document.getElementById('photo-editor-upload-btn');
    const uploadLabel = document.getElementById('photo-editor-upload-label');
    const uploadStatus = document.getElementById('photo-editor-upload-status');

    function updatePreview(url) {
      if (url) {
        previewErr.classList.add('hidden');
        previewImg.classList.remove('hidden');
        previewImg.src = url;
        previewWrap.classList.remove('hidden');
      } else {
        previewWrap.classList.add('hidden');
      }
    }

    previewImg.addEventListener('error', () => {
      previewImg.classList.add('hidden');
      previewErr.classList.remove('hidden');
    });

    urlInput.addEventListener('input', () => updatePreview(urlInput.value.trim()));

    uploadBtn.addEventListener('click', () => {
      fileInput.value = '';
      fileInput.click();
    });

    fileInput.addEventListener('change', async () => {
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;

      uploadBtn.disabled = true;
      uploadLabel.textContent = 'Uploading to api.voterylee.com...';
      uploadStatus.textContent = 'Uploading ' + file.name + '...';
      uploadStatus.className = 'text-xs font-semibold rounded-lg px-3 py-2 border border-navy/25 bg-ivory-warm text-navy';

      try {
        const uploadedUrl = await uploadImageToMediaServer(file);
        urlInput.value = uploadedUrl;
        updatePreview(uploadedUrl);
        uploadStatus.textContent = 'Uploaded! Click "Save Photo" below to publish it live.';
        uploadStatus.className = 'text-xs font-semibold rounded-lg px-3 py-2 border border-navy bg-campaignYellow/40 text-navy';
      } catch (err) {
        uploadStatus.textContent = (err && err.message) ? err.message + ' You can try again later or paste an external URL below.' : 'Upload server unavailable.';
        uploadStatus.className = 'text-xs font-semibold rounded-lg px-3 py-2 border border-red-300 bg-red-50 text-red-800';
      } finally {
        uploadBtn.disabled = false;
        uploadLabel.textContent = 'Upload Photo from Device';
        fileInput.value = '';
      }
    });

    document.getElementById('photo-editor-remove').addEventListener('click', async () => {
      if (typeof activePhotoEditorSave === 'function') {
        await activePhotoEditorSave('');
      }
    });

    document.getElementById('photo-editor-form').addEventListener('submit', async e => {
      e.preventDefault();
      if (typeof activePhotoEditorSave === 'function') {
        await activePhotoEditorSave(urlInput.value.trim());
      }
    });
  }

  window.openPhotoEditor = function (title, currentUrl, onSave) {
    ensurePhotoEditorModal();
    document.getElementById('photo-editor-title').textContent = title;
    const urlInput = document.getElementById('photo-editor-url');
    const previewWrap = document.getElementById('photo-editor-preview-wrap');
    const previewImg = document.getElementById('photo-editor-preview');
    const previewErr = document.getElementById('photo-editor-preview-error');
    const uploadStatus = document.getElementById('photo-editor-upload-status');
    urlInput.value = currentUrl || '';
    if (uploadStatus) uploadStatus.classList.add('hidden');
    if (currentUrl) {
      previewErr.classList.add('hidden');
      previewImg.classList.remove('hidden');
      previewImg.src = currentUrl;
      previewWrap.classList.remove('hidden');
    } else {
      previewWrap.classList.add('hidden');
    }
    activePhotoEditorSave = onSave;
    document.getElementById('admin-photo-editor-modal').classList.remove('hidden');
    setTimeout(() => urlInput.focus(), 40);
  };

  window.closePhotoEditor = function () {
    const modal = document.getElementById('admin-photo-editor-modal');
    if (modal) modal.classList.add('hidden');
    activePhotoEditorSave = null;
  };

  function attachPhotoEditOverlay(container, label, getCurrentUrl, onSaveUrl) {
    if (!container) return;
    container.classList.add('relative', 'group', 'cursor-pointer');
    const existing = container.querySelector('.admin-photo-edit-overlay');
    if (existing) existing.remove();

    const overlay = document.createElement('button');
    overlay.type = 'button';
    overlay.className = 'admin-photo-edit-overlay absolute inset-0 z-10 bg-navy/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-4';
    overlay.innerHTML = `<span class="px-4 py-2 rounded-xl bg-campaignYellow text-navy border-2 border-navy shadow-editorial-sm font-heading text-xs uppercase tracking-wider">Click to Edit Photo</span>`;
    overlay.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      window.openPhotoEditor(label, getCurrentUrl(), onSaveUrl);
    });
    container.appendChild(overlay);
  }

  function ensureAdminModeBadge() {
    let badge = document.getElementById('admin-mode-badge');
    if (!isAdminSignedIn) {
      if (badge) badge.remove();
      return;
    }
    if (!badge) {
      badge = document.createElement('a');
      badge.id = 'admin-mode-badge';
      badge.href = resolveSiteUrl('admin.html');
      badge.className = 'fixed bottom-5 left-5 z-40 px-3.5 py-2 rounded-xl bg-navy text-campaignYellow border-2 border-campaignYellow shadow-editorial-sm font-heading text-[11px] uppercase tracking-wider flex items-center gap-2 hover:bg-navy-light transition-colors';
      badge.innerHTML = '<span class="w-2 h-2 rounded-full bg-campaignYellow"></span> Admin Mode &middot; Click Any Photo to Edit';
      document.body.appendChild(badge);
    }
  }

  function enableAdminPhotoEditing() {
    ensureAdminModeBadge();
    if (!isAdminSignedIn) {
      document.querySelectorAll('.admin-photo-edit-overlay').forEach(el => el.remove());
      return;
    }

    const heroBox = document.querySelector('[data-cms-photo="hero"]');
    if (heroBox) {
      attachPhotoEditOverlay(heroBox, 'Homepage Hero Photo', () => currentSettings.heroPhoto || '', async newUrl => {
        try {
          const fb = await getFirebase();
          await fb.setDoc(fb.doc(fb.db, 'site', 'settings'), { heroPhoto: newUrl, updatedAt: fb.serverTimestamp() }, { merge: true });
          currentSettings.heroPhoto = newUrl;
          window.closePhotoEditor();
          if (newUrl) {
            renderPhotoSlot('[data-cms-photo="hero"]', newUrl, 'Rylee Peak in Moreno Valley');
            enableAdminPhotoEditing();
          } else {
            window.location.reload();
          }
          window.showToast(newUrl ? 'Homepage Hero photo updated live!' : 'Homepage Hero photo removed.');
        } catch (err) {
          window.showToast('Could not save photo: ' + (err.message || 'Check permissions.'));
        }
      });
    }

    const meetBox = document.querySelector('[data-cms-photo="meet-rylee"]');
    if (meetBox) {
      attachPhotoEditOverlay(meetBox, 'Meet Rylee Portrait', () => currentSettings.meetRyleePhoto || '', async newUrl => {
        try {
          const fb = await getFirebase();
          await fb.setDoc(fb.doc(fb.db, 'site', 'settings'), { meetRyleePhoto: newUrl, updatedAt: fb.serverTimestamp() }, { merge: true });
          currentSettings.meetRyleePhoto = newUrl;
          window.closePhotoEditor();
          if (newUrl) {
            renderPhotoSlot('[data-cms-photo="meet-rylee"]', newUrl, 'Rylee Peak with Moreno Valley residents');
            enableAdminPhotoEditing();
          } else {
            window.location.reload();
          }
          window.showToast(newUrl ? 'Meet Rylee photo updated live!' : 'Meet Rylee photo removed.');
        } catch (err) {
          window.showToast('Could not save photo: ' + (err.message || 'Check permissions.'));
        }
      });
    }

    document.querySelectorAll('[data-cms-news-photo]').forEach(box => {
      const postId = box.getAttribute('data-cms-news-photo');
      const idx = Number(box.getAttribute('data-cms-news-idx'));
      const post = cmsPosts[idx];
      if (!postId || !post) return;
      attachPhotoEditOverlay(box, 'News Post Photo', () => post.image || '', async newUrl => {
        try {
          const fb = await getFirebase();
          await fb.setDoc(fb.doc(fb.db, 'news', postId), { image: newUrl, updatedAt: fb.serverTimestamp() }, { merge: true });
          post.image = newUrl;
          window.closePhotoEditor();
          renderNewsGrids();
          window.showToast(newUrl ? 'News post photo updated live!' : 'News post photo removed.');
        } catch (err) {
          window.showToast('Could not save news photo: ' + (err.message || 'Check permissions.'));
        }
      });
    });
  }

  // ---------------------------------------------------------------------------
  // 8. Site-Wide Instant Search (Header Trigger + Command Palette Modal)
  // ---------------------------------------------------------------------------
  function injectSearchButtons() {
    const header = document.querySelector('header');
    if (!header || document.getElementById('desktop-search-btn')) return;

    const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || '');
    const shortcutLabel = isMac ? '\u2318K' : 'Ctrl K';

    const desktopActions = header.querySelector('.hidden.lg\\:flex.items-center.gap-3');
    if (desktopActions) {
      const btn = document.createElement('button');
      btn.id = 'desktop-search-btn';
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Search website');
      btn.setAttribute('title', 'Search site (' + shortcutLabel + ')');
      btn.className = 'p-2.5 rounded-lg border-2 border-navy/25 text-navy hover:border-navy hover:bg-campaignYellow transition-colors flex items-center justify-center';
      btn.innerHTML = `<svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m21 21-4.35-4.35M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z" /></svg>`;
      btn.addEventListener('click', () => window.openSiteSearch());
      desktopActions.insertBefore(btn, desktopActions.firstChild);
    }

    const mobileActions = header.querySelector('.flex.lg\\:hidden.items-center.gap-2');
    if (mobileActions) {
      const mBtn = document.createElement('button');
      mBtn.id = 'mobile-search-btn';
      mBtn.type = 'button';
      mBtn.setAttribute('aria-label', 'Search website');
      mBtn.className = 'p-2.5 rounded-lg border-2 border-navy/25 text-navy hover:border-navy hover:bg-campaignYellow transition-colors flex items-center justify-center';
      mBtn.innerHTML = `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="m21 21-4.35-4.35M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z" /></svg>`;
      mBtn.addEventListener('click', () => window.openSiteSearch());
      mobileActions.insertBefore(mBtn, mobileActions.firstChild);
    }
  }

  async function loadSearchDynamicData() {
    try {
      const fb = await getFirebase();
      const tasks = [];

      if (!searchNewsLoaded) {
        tasks.push((async () => {
          try {
            const snap = await fb.getDocs(fb.collection(fb.db, 'news'));
            if (snap && !snap.empty) {
              cmsPosts = sortPostsNewestFirst(snap.docs.map(d => ({ id: d.id, ...d.data() })));
            }
          } catch (e) {}
          searchNewsLoaded = true;
        })());
      }

      if (!searchFilingsLoaded) {
        tasks.push((async () => {
          try {
            const snap = await fb.getDocs(fb.collection(fb.db, 'fppc_filings'));
            searchFilings = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          } catch (e) {}
          searchFilingsLoaded = true;
        })());
      }

      if (tasks.length > 0) {
        await Promise.all(tasks);
        const input = document.getElementById('site-search-input');
        const modal = document.getElementById('campaign-search-modal');
        if (input && modal && !modal.classList.contains('hidden')) {
          runSiteSearch(input.value);
        }
      }
    } catch (e) {
      // Static search index still works offline
    }
  }

  function ensureSearchModal() {
    if (document.getElementById('campaign-search-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'campaign-search-modal';
    modal.className = 'fixed inset-0 z-50 hidden bg-navy-deep/80 backdrop-blur-sm flex items-start justify-center p-4 pt-12 sm:pt-20';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Search Rylee for Mayor');
    modal.innerHTML = `
      <div class="bg-ivory text-navy rounded-2xl border-2 border-campaignYellow shadow-editorial-yellow max-w-2xl w-full overflow-hidden flex flex-col max-h-[82vh]">
        <div class="p-4 sm:p-5 bg-navy text-ivory border-b-2 border-campaignYellow flex items-center gap-3">
          <svg class="w-5 h-5 text-campaignYellow shrink-0" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-4.35-4.35M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z" />
          </svg>
          <input id="site-search-input" type="text" autocomplete="off" placeholder="Search priorities, news, volunteer, FPPC filings..." class="flex-1 bg-transparent text-ivory placeholder-ivory/55 text-base sm:text-lg focus:outline-none" />
          <button type="button" id="site-search-clear" class="hidden text-xs font-heading uppercase tracking-wider text-ivory/70 hover:text-campaignYellow px-2 py-1">Clear</button>
          <button type="button" onclick="window.closeSiteSearch()" aria-label="Close search" class="p-1.5 rounded-lg border border-ivory/35 text-ivory hover:bg-campaignYellow hover:text-navy hover:border-campaignYellow transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        <div id="site-search-results" class="overflow-y-auto p-4 sm:p-5 space-y-2.5"></div>
        <div class="px-5 py-3 bg-ivory-warm border-t border-navy/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-navy/65">
          <span>Search pages, 2028 priorities, news updates, and FPPC filings</span>
          <span class="hidden sm:inline font-heading uppercase tracking-wider">&uarr;&darr; Navigate &middot; Enter Open &middot; Esc Close</span>
        </div>
      </div>
    `;

    modal.addEventListener('click', e => {
      if (e.target === modal) window.closeSiteSearch();
    });
    document.body.appendChild(modal);

    const input = document.getElementById('site-search-input');
    const clearBtn = document.getElementById('site-search-clear');

    input.addEventListener('input', () => {
      clearBtn.classList.toggle('hidden', input.value.trim() === '');
      runSiteSearch(input.value);
    });

    input.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown' && searchCurrentResults.length > 0) {
        e.preventDefault();
        searchActiveIndex = (searchActiveIndex + 1) % searchCurrentResults.length;
        highlightSearchResult();
      } else if (e.key === 'ArrowUp' && searchCurrentResults.length > 0) {
        e.preventDefault();
        searchActiveIndex = (searchActiveIndex - 1 + searchCurrentResults.length) % searchCurrentResults.length;
        highlightSearchResult();
      } else if (e.key === 'Enter' && searchActiveIndex >= 0 && searchCurrentResults[searchActiveIndex]) {
        e.preventDefault();
        activateSearchResult(searchActiveIndex);
      }
    });

    clearBtn.addEventListener('click', () => {
      input.value = '';
      clearBtn.classList.add('hidden');
      runSiteSearch('');
      input.focus();
    });
  }

  function highlightSearchResult() {
    document.querySelectorAll('[data-search-result-idx]').forEach((el, i) => {
      const active = i === searchActiveIndex;
      el.classList.toggle('bg-campaignYellow/30', active);
      el.classList.toggle('border-navy', active);
      el.classList.toggle('bg-white', !active);
      el.classList.toggle('border-navy/20', !active);
      if (active) el.scrollIntoView({ block: 'nearest' });
    });
  }

  function activateSearchResult(index) {
    const item = searchCurrentResults[index];
    if (!item) return;
    window.closeSiteSearch();
    if (typeof item.newsIndex === 'number') {
      window.openCmsArticle(item.newsIndex);
      return;
    }
    if (item.external) {
      window.open(item.url, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = resolveSiteUrl(item.url);
    }
  }

  function renderSearchResultCards(items) {
    return items.map((item, idx) => `
      <button type="button" data-search-result-idx="${idx}" class="w-full text-left p-3.5 rounded-xl border-2 border-navy/20 bg-white hover:bg-campaignYellow/30 hover:border-navy transition-colors flex items-start justify-between gap-3">
        <div class="space-y-0.5 min-w-0">
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded bg-campaignYellow text-navy font-heading text-[10px] uppercase tracking-wider shrink-0">${escapeHtml(item.type)}</span>
            <span class="font-heading text-sm sm:text-base text-navy truncate">${escapeHtml(item.title)}</span>
          </div>
          <p class="text-xs text-navy/75 line-clamp-2">${escapeHtml(item.excerpt)}</p>
        </div>
        <span class="text-navy/60 font-heading text-sm shrink-0 mt-1">${item.external ? '&nearr;' : '&rarr;'}</span>
      </button>
    `).join('');
  }

  function bindSearchResultClicks(container) {
    container.querySelectorAll('[data-search-result-idx]').forEach(btn => {
      btn.addEventListener('click', () => activateSearchResult(Number(btn.dataset.searchResultIdx)));
    });
  }

  function runSiteSearch(rawQuery) {
    const container = document.getElementById('site-search-results');
    if (!container) return;

    const queryText = (rawQuery || '').trim().toLowerCase();
    searchActiveIndex = -1;

    if (!queryText) {
      searchCurrentResults = STATIC_SEARCH_INDEX.slice(0, 7);
      container.innerHTML = `<p class="font-heading text-[11px] uppercase tracking-widest text-navy/60 px-1 pb-1">Quick Links</p>${renderSearchResultCards(searchCurrentResults)}`;
      bindSearchResultClicks(container);
      return;
    }

    const terms = queryText.split(/\s+/).filter(Boolean);
    const corpus = STATIC_SEARCH_INDEX.slice();

    cmsPosts.forEach((post, idx) => {
      corpus.push({
        type: 'News',
        title: post.title || 'Campaign Update',
        url: 'news.html',
        newsIndex: idx,
        excerpt: (post.date ? post.date + ' — ' : '') + (post.excerpt || post.body || ''),
        keywords: [post.category, post.date, post.title, post.excerpt, post.body].filter(Boolean).join(' ')
      });
    });

    searchFilings.forEach(f => {
      corpus.push({
        type: 'FPPC Filing',
        title: (f.type ? f.type + ': ' : '') + (f.title || 'Official Filing'),
        url: f.url || 'transparency.html',
        external: Boolean(f.url && /^https?:\/\//i.test(f.url)),
        excerpt: (f.date ? 'Filed ' + f.date + '. ' : '') + (f.notes || 'Official California FPPC campaign finance filing.'),
        keywords: [f.type, f.title, f.date, f.notes, 'fppc form filing pdf'].filter(Boolean).join(' ')
      });
    });

    const scored = [];
    corpus.forEach(entry => {
      const titleLower = (entry.title || '').toLowerCase();
      const excerptLower = (entry.excerpt || '').toLowerCase();
      const keywordsLower = (entry.keywords || '').toLowerCase();
      const haystack = titleLower + ' ' + excerptLower + ' ' + keywordsLower + ' ' + (entry.type || '').toLowerCase();

      if (!terms.every(t => haystack.includes(t))) return;

      let score = titleLower.includes(queryText) ? 10 : 0;
      terms.forEach(t => {
        if (titleLower.includes(t)) score += 5;
        if (keywordsLower.includes(t)) score += 2;
        if (excerptLower.includes(t)) score += 1;
      });
      scored.push({ entry, score });
    });

    scored.sort((a, b) => b.score - a.score);
    searchCurrentResults = scored.slice(0, 12).map(s => s.entry);

    if (searchCurrentResults.length === 0) {
      container.innerHTML = `
        <div class="py-10 text-center space-y-2">
          <p class="font-display-campaign text-3xl text-navy">No Matches Found</p>
          <p class="text-sm text-navy/75 max-w-md mx-auto">
            We couldn't find anything matching "<strong>${escapeHtml(rawQuery)}</strong>". Try searching for <em>vision</em>, <em>parks</em>, <em>volunteer</em>, <em>donate</em>, <em>news</em>, or <em>FPPC</em>.
          </p>
        </div>
      `;
      return;
    }

    container.innerHTML = `<p class="font-heading text-[11px] uppercase tracking-widest text-navy/60 px-1 pb-1">${searchCurrentResults.length} ${searchCurrentResults.length === 1 ? 'Result' : 'Results'}</p>${renderSearchResultCards(searchCurrentResults)}`;
    bindSearchResultClicks(container);
  }

  window.openSiteSearch = function (initialQuery) {
    ensureSearchModal();
    const modal = document.getElementById('campaign-search-modal');
    const input = document.getElementById('site-search-input');
    const clearBtn = document.getElementById('site-search-clear');
    if (typeof initialQuery === 'string') {
      input.value = initialQuery;
      if (clearBtn) clearBtn.classList.toggle('hidden', input.value.trim() === '');
    }
    modal.classList.remove('hidden');
    runSiteSearch(input.value);
    setTimeout(() => {
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }, 40);
    loadSearchDynamicData();
  };

  window.closeSiteSearch = function () {
    const modal = document.getElementById('campaign-search-modal');
    if (modal) modal.classList.add('hidden');
  };

  // ---------------------------------------------------------------------------
  // 9. Initialization & Global Keyboard Shortcuts
  // ---------------------------------------------------------------------------
  async function initSite() {
    injectSearchButtons();
    initDonateFromUrl();

    const needsNews = Boolean(document.getElementById('home-updates-grid') || document.getElementById('news-page-grid'));
    if (needsNews) renderNewsSkeletons();

    try {
      const fb = await getFirebase();

      fb.onAuthStateChanged(fb.auth, function (user) {
        isAdminSignedIn = Boolean(user && !user.isAnonymous);
        enableAdminPhotoEditing();
      });

      settingsLoadPromise = (async () => {
        try {
          const settingsSnap = await fb.getDoc(fb.doc(fb.db, 'site', 'settings'));
          if (settingsSnap.exists()) applySettings(settingsSnap.data());
        } catch (e) {
          console.error('Error loading site settings from Firestore:', e);
        }
      })();

      const tasks = [settingsLoadPromise];

      if (needsNews) {
        tasks.push((async () => {
          try {
            const newsSnap = await fb.getDocs(fb.collection(fb.db, 'news'));
            if (newsSnap && !newsSnap.empty) {
              cmsPosts = sortPostsNewestFirst(newsSnap.docs.map(d => ({ id: d.id, ...d.data() })));
              searchNewsLoaded = true;
            }
          } catch (e) {
            console.error('Error loading news posts from Firestore:', e);
          } finally {
            renderNewsGrids();
          }
        })());
      }

      await Promise.all(tasks);
    } catch (e) {
      console.error('Firebase module load error:', e);
      if (needsNews) renderNewsGrids();
    }
  }

  document.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      window.openSiteSearch();
      return;
    }
    if (e.key === 'Escape') {
      window.closeCmsArticle();
      window.closePhotoEditor();
      window.closeSiteSearch();
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSite);
  } else {
    initSite();
  }
})();