/**
 * Rylee for Mayor - Universal Campaign Script & Firebase Loader
 * Handles navigation, toast messages, forms, ActBlue Express donation controls,
 * newsroom filtering, and live Firebase Firestore integration across all pages.
 */
(function () {
  // ---------------------------------------------------------------------------
  // 1. Shared State, Configuration & Default Fallback Updates
  // ---------------------------------------------------------------------------
  window.DONATE_CONFIG = window.DONATE_CONFIG || { donateUrl: '' };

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

  let cmsPosts = DEFAULT_UPDATES.slice();
  let activeNewsCategory = 'All';
  let donateState = { amount: 28, frequency: 'once' };
  let toastTimer = null;
  let firebaseModulePromise = null;
  let currentSettings = {};
  let isAdminSignedIn = false;
  let activePhotoEditorSave = null;

  function getFirebase() {
    if (!firebaseModulePromise) {
      firebaseModulePromise = import('./firebase-config.js');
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

  function buildActBlueUrl(amount, frequency, refcode, useExpressLane) {
    const base = (window.DONATE_CONFIG && window.DONATE_CONFIG.donateUrl || '').trim();
    if (!base) return '';
    try {
      const url = new URL(base);
      if (useExpressLane && amount > 0) {
        url.searchParams.set('express_lane', 'true');
      }
      if (amount > 0) {
        url.searchParams.set('amount', String(amount));
      }
      if (frequency === 'monthly') {
        url.searchParams.set('recurring', 'true');
      }
      if (refcode) {
        url.searchParams.set('refcode', refcode);
      }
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
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
      }
    });
  }

  // ---------------------------------------------------------------------------
  // 2. Navigation, Banner & Toast Helpers
  // ---------------------------------------------------------------------------
  window.showToast = function (message) {
    const toast = document.getElementById('campaign-toast');
    const textEl = document.getElementById('campaign-toast-text');
    if (!toast || !textEl) return;
    textEl.textContent = message;
    toast.classList.remove('hidden');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.add('hidden');
    }, 5500);
  };

  window.hideToast = function () {
    const toast = document.getElementById('campaign-toast');
    if (toast) toast.classList.add('hidden');
  };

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

  // ---------------------------------------------------------------------------
  // 3. Grassroots Form & Share Handlers (Connected to Firebase Firestore)
  // ---------------------------------------------------------------------------
  async function saveSubmissionToFirestore(payload) {
    try {
      const fb = await getFirebase();
      await fb.ensureVisitorAuth();
      await fb.addDoc(fb.collection(fb.db, 'submissions'), {
        ...payload,
        createdAt: fb.serverTimestamp()
      });
      return { ok: true };
    } catch (err) {
      console.error('Firestore form submission error:', err);
      return { ok: false, error: err };
    }
  }

  window.handleQuickSignup = async function (event, source) {
    event.preventDefault();
    const form = event.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const firstName = (form.firstName && form.firstName.value.trim()) || 'friend';
    const payload = {
      formType: 'Quick Signup',
      source: source || 'Website',
      firstName: firstName,
      email: (form.email && form.email.value.trim()) || '',
      zip: (form.zip && form.zip.value.trim()) || '',
      phone: (form.phone && form.phone.value.trim()) || ''
    };
    if (submitBtn) submitBtn.disabled = true;
    const result = await saveSubmissionToFirestore(payload);
    if (submitBtn) submitBtn.disabled = false;

    if (result.ok) {
      window.showToast('Thanks for joining Rylee for Mayor, ' + firstName + '! You are officially on the list.');
      form.reset();
    } else {
      window.showToast('Could not submit right now. Make sure Anonymous Auth is enabled in Firebase Authentication.');
    }
  };

  window.handleVolunteerForm = async function (event) {
    event.preventDefault();
    const form = event.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const firstName = (form.firstName && form.firstName.value.trim()) || 'neighbor';
    const roles = Array.from(form.querySelectorAll('input[name="roles"]:checked')).map(cb => cb.value);
    const payload = {
      formType: 'Volunteer',
      firstName: firstName,
      lastName: (form.lastName && form.lastName.value.trim()) || '',
      email: (form.email && form.email.value.trim()) || '',
      phone: (form.phone && form.phone.value.trim()) || '',
      zip: (form.zip && form.zip.value.trim()) || '',
      roles: roles
    };
    if (submitBtn) submitBtn.disabled = true;
    const result = await saveSubmissionToFirestore(payload);
    if (submitBtn) submitBtn.disabled = false;

    if (result.ok) {
      window.showToast('Welcome to Team Rylee, ' + firstName + '! Our organizing team received your signup.');
      form.reset();
    } else {
      window.showToast('Could not submit right now. Make sure Anonymous Auth is enabled in Firebase Authentication.');
    }
  };

  window.handleIdeaForm = async function (event) {
    event.preventDefault();
    const form = event.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const name = (form.name && form.name.value.trim()) || 'neighbor';
    const payload = {
      formType: 'Priority Idea',
      name: name,
      email: (form.email && form.email.value.trim()) || '',
      topic: (form.topic && form.topic.value) || 'Other',
      message: (form.message && form.message.value.trim()) || ''
    };
    if (submitBtn) submitBtn.disabled = true;
    const result = await saveSubmissionToFirestore(payload);
    if (submitBtn) submitBtn.disabled = false;

    if (result.ok) {
      window.showToast('Thank you, ' + name + '! Your priority idea for Moreno Valley has been sent to Rylee\'s team.');
      form.reset();
    } else {
      window.showToast('Could not submit right now. Make sure Anonymous Auth is enabled in Firebase Authentication.');
    }
  };

  window.copyCampaignLink = function () {
    const url = window.location.origin && window.location.origin !== 'null'
      ? window.location.origin
      : 'https://voterylee.com';
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url)
        .then(() => window.showToast('Campaign link copied! Share it with your neighbors.'))
        .catch(() => window.showToast('Share our campaign at voterylee.com!'));
    } else {
      window.showToast('Share our campaign at voterylee.com!');
    }
  };

  // ---------------------------------------------------------------------------
  // 4. Donate Page & ActBlue Express Lane Controls
  // ---------------------------------------------------------------------------
  function updateDonateButton() {
    const btn = document.getElementById('donate-submit-btn');
    if (!btn) return;
    const freqLabel = donateState.frequency === 'monthly' ? '/mo' : '';
    const amountDisplay = donateState.amount && donateState.amount > 0 ? '$' + donateState.amount + freqLabel : '';
    btn.innerHTML = amountDisplay
      ? 'Contribute ' + amountDisplay + ' via ActBlue &rarr;'
      : 'Contribute Custom Amount via ActBlue &rarr;';
  }

  window.donateWithActBlue = function (event, amount, refcode, useExpressLane) {
    const numAmount = amount ? Number(amount) : 0;
    const freq = document.getElementById('donate-submit-btn') ? donateState.frequency : 'once';
    const express = useExpressLane !== false && numAmount > 0;
    const url = buildActBlueUrl(numAmount, freq, refcode || 'website', express);

    if (url) {
      if (event) event.preventDefault();
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }

    // If ActBlue URL is not configured yet in the Admin Portal:
    if (document.getElementById('donate-submit-btn')) {
      if (event) event.preventDefault();
      const label = numAmount > 0 ? '$' + numAmount + (freq === 'monthly' ? '/mo' : '') : 'your contribution';
      window.showToast('ActBlue Express ready for ' + label + '! Add your official ActBlue URL in the Admin Portal under Site Settings.');
    }
  };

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
    updateDonateButton();
  };

  window.selectDonateAmount = function (amount) {
    const num = Number(amount);
    donateState.amount = num;
    const customInput = document.getElementById('custom-donate-input');
    if (customInput) customInput.value = '';

    document.querySelectorAll('.donate-amt-btn').forEach(btn => {
      const isSelected = Number(btn.dataset.amount) === donateState.amount;
      btn.classList.toggle('bg-campaignYellow', isSelected);
      btn.classList.toggle('bg-white', !isSelected);
    });
    updateDonateButton();

    // Immediately launch ActBlue Express Lane for the clicked preset amount
    const ref = 'donate_page_' + (donateState.frequency === 'monthly' ? 'monthly_' : '') + num;
    window.donateWithActBlue(null, num, ref, true);
  };

  window.handleCustomAmountInput = function (val) {
    const num = parseInt(val, 10);
    donateState.amount = isNaN(num) ? 0 : num;
    document.querySelectorAll('.donate-amt-btn').forEach(btn => {
      btn.classList.remove('bg-campaignYellow');
      btn.classList.add('bg-white');
    });
    updateDonateButton();
  };

  window.proceedToDonation = function () {
    const customInput = document.getElementById('custom-donate-input');
    const customVal = customInput ? parseInt(customInput.value, 10) : 0;
    const amountToUse = (!isNaN(customVal) && customVal > 0) ? customVal : donateState.amount;

    const ref = 'donate_page_' + (donateState.frequency === 'monthly' ? 'monthly_' : '') + (amountToUse > 0 ? amountToUse : 'other');
    const useExpress = amountToUse > 0 && (!customVal || customVal <= 0);
    window.donateWithActBlue(null, amountToUse, ref, useExpress);
  };

  function initDonateFromUrl() {
    if (!document.getElementById('donate-submit-btn')) return;
    const params = new URLSearchParams(window.location.search);
    const amountParam = parseInt(params.get('amount'), 10);
    if (!isNaN(amountParam) && amountParam > 0) {
      donateState.amount = amountParam;
      const presetMatch = document.querySelector('.donate-amt-btn[data-amount="' + amountParam + '"]');
      if (presetMatch) {
        document.querySelectorAll('.donate-amt-btn').forEach(btn => {
          const isSelected = Number(btn.dataset.amount) === amountParam;
          btn.classList.toggle('bg-campaignYellow', isSelected);
          btn.classList.toggle('bg-white', !isSelected);
        });
      } else {
        const customInput = document.getElementById('custom-donate-input');
        if (customInput) customInput.value = amountParam;
      }
    }
    updateDonateButton();
  }

  // ---------------------------------------------------------------------------
  // 5. Newsroom Cards & Article Modal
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
            <a id="cms-modal-link" href="#" target="_blank" rel="noopener noreferrer" class="btn-editorial inline-flex items-center px-5 py-3 rounded-lg bg-navy text-campaignYellow font-heading font-extrabold text-xs uppercase tracking-wider">
              Open Link &nearr;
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
    const paragraphs = bodyText.split(/\n+/).filter(Boolean).map(p => `<p>${escapeHtml(p)}</p>`).join('');
    document.getElementById('cms-modal-body').innerHTML = paragraphs;

    const imgWrap = document.getElementById('cms-modal-image-wrap');
    const imgEl = document.getElementById('cms-modal-image');
    if (post.image && post.image.trim() !== '') {
      imgEl.src = post.image;
      imgEl.alt = post.title || 'Campaign update photo';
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
    const canEditNewsPhoto = isAdminSignedIn && Boolean(item.id);
    const editAttrs = canEditNewsPhoto
      ? ` data-cms-news-photo="${index}" onclick="window.openNewsPhotoEditor(${index})" role="button" tabindex="0" title="Click to edit photo"`
      : '';
    const editOverlay = canEditNewsPhoto
      ? `<div class="admin-photo-overlay absolute inset-0 bg-navy/60 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
           <span class="px-3.5 py-2 rounded-lg bg-campaignYellow text-navy font-heading font-extrabold text-xs uppercase tracking-wider shadow-md">Click to Edit Photo</span>
         </div>`
      : '';

    const mediaHtml = hasImg
      ? `<div${editAttrs} class="h-48 relative border-b-2 border-navy overflow-hidden bg-navy ${canEditNewsPhoto ? 'cursor-pointer' : ''}">
           <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" class="w-full h-full object-cover" />
           <span class="absolute top-3 left-3 px-2.5 py-1 rounded bg-campaignYellow text-navy font-heading font-extrabold text-[11px] uppercase tracking-wider shadow-sm">${escapeHtml(item.category)}</span>
           ${editOverlay}
         </div>`
      : `<div${editAttrs} class="h-44 relative bg-navy photo-placeholder-grid p-5 flex flex-col justify-between border-b-2 border-navy ${canEditNewsPhoto ? 'cursor-pointer' : ''}">
           <div class="flex items-center justify-between">
             <span class="px-2.5 py-1 rounded bg-campaignYellow text-navy font-heading font-extrabold text-[11px] uppercase tracking-wider">${escapeHtml(item.category)}</span>
           </div>
           <p class="text-xs text-ivory/70 font-medium">${canEditNewsPhoto ? 'Click here to add a photo URL' : 'Add a photo URL anytime in the Admin Portal'}</p>
           ${editOverlay}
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

      if (filtered.length === 0) {
        newsGrid.innerHTML = `<p class="col-span-full text-navy/75 font-medium py-8">No updates in this category yet.</p>`;
      } else {
        newsGrid.innerHTML = filtered.map(entry => buildPostCard(entry.item, entry.idx)).join('');
      }
    }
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
  // 6. Firebase Firestore Live Settings & News Loader
  // ---------------------------------------------------------------------------
  function renderCmsPhotoSlot(slotKey, url) {
    const box = document.querySelector('[data-cms-photo="' + slotKey + '"]');
    if (!box) return;

    if (!box.dataset.defaultHtml) {
      box.dataset.defaultHtml = box.innerHTML;
    }

    const cleanUrl = (url || '').trim();
    if (cleanUrl) {
      const altText = slotKey === 'hero'
        ? 'Rylee Peak in Moreno Valley'
        : 'Rylee Peak with Moreno Valley residents';
      box.innerHTML = `<img src="${escapeHtml(cleanUrl)}" alt="${altText}" class="w-full h-full object-cover" />`;
      box.classList.remove('p-6', 'photo-placeholder-grid');
    } else {
      box.innerHTML = box.dataset.defaultHtml;
      box.classList.add('p-6', 'photo-placeholder-grid');
    }

    if (isAdminSignedIn) {
      attachSlotPhotoEditor(box, slotKey);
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
        el.textContent = settings.pressEmail;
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

    if ('heroPhoto' in settings) {
      renderCmsPhotoSlot('hero', settings.heroPhoto);
    }

    if ('meetRyleePhoto' in settings) {
      renderCmsPhotoSlot('meet-rylee', settings.meetRyleePhoto);
    }
  }

  // ---------------------------------------------------------------------------
  // 7. On-Site Admin Click-to-Edit Photo Mode
  // ---------------------------------------------------------------------------
  function ensurePhotoEditorModal() {
    if (document.getElementById('admin-photo-modal')) return;
    const modal = document.createElement('div');
    modal.id = 'admin-photo-modal';
    modal.className = 'fixed inset-0 z-50 hidden bg-navy-deep/80 backdrop-blur-sm flex items-center justify-center p-4';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML = `
      <div class="bg-ivory text-navy rounded-2xl border-2 border-campaignYellow shadow-editorial-yellow max-w-lg w-full p-6 sm:p-7 space-y-4">
        <div class="flex items-start justify-between gap-4">
          <div>
            <span class="px-2.5 py-0.5 rounded bg-campaignYellow text-navy font-heading text-[11px] uppercase tracking-wider">Quick Photo Edit</span>
            <h2 id="photo-modal-label" class="font-display-campaign text-3xl text-navy mt-1">Edit Photo</h2>
          </div>
          <button type="button" onclick="window.closePhotoEditor()" aria-label="Close photo editor" class="p-2 rounded-lg border-2 border-navy text-navy hover:bg-navy hover:text-ivory transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <div id="photo-modal-preview-wrap" class="rounded-xl border-2 border-navy bg-navy/10 h-52 overflow-hidden flex items-center justify-center">
          <img id="photo-modal-preview" src="" alt="Preview" class="hidden w-full h-full object-cover" />
          <p id="photo-modal-preview-empty" class="text-xs text-navy/65 px-4 text-center">Paste an image URL below to preview it here.</p>
        </div>

        <form id="admin-photo-form" class="space-y-4">
          <div>
            <label for="photo-modal-url" class="block font-heading text-xs uppercase tracking-wider text-navy mb-1">Image URL</label>
            <input id="photo-modal-url" type="text" placeholder="https://... or assets/photo.jpg" class="w-full px-3.5 py-2.5 rounded-lg border-2 border-navy bg-white text-navy text-sm" />
            <p class="text-[11px] text-navy/65 mt-1">Only the image URL text is saved in Firestore.</p>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button type="button" id="photo-modal-remove-btn" class="px-3.5 py-2.5 rounded-lg border-2 border-navy/35 text-navy/80 hover:border-navy hover:text-navy font-heading text-xs uppercase tracking-wider transition-colors">
              Remove Photo
            </button>
            <div class="flex items-center gap-2.5">
              <button type="button" onclick="window.closePhotoEditor()" class="px-4 py-2.5 rounded-lg border-2 border-navy text-navy font-heading text-xs uppercase tracking-wider">
                Cancel
              </button>
              <button type="submit" id="photo-modal-save-btn" class="btn-editorial px-5 py-2.5 rounded-lg bg-campaignYellow text-navy border-2 border-navy shadow-editorial-sm font-heading text-xs uppercase tracking-wider">
                Save Photo
              </button>
            </div>
          </div>
        </form>
      </div>
    `;

    modal.addEventListener('click', function (e) {
      if (e.target === modal) window.closePhotoEditor();
    });

    document.body.appendChild(modal);

    const urlInput = document.getElementById('photo-modal-url');
    urlInput.addEventListener('input', function () {
      updatePhotoModalPreview(urlInput.value.trim());
    });

    document.getElementById('admin-photo-form').addEventListener('submit', async function (e) {
      e.preventDefault();
      if (!activePhotoEditorSave) return;
      const btn = document.getElementById('photo-modal-save-btn');
      btn.disabled = true;
      btn.textContent = 'Saving...';
      try {
        await activePhotoEditorSave(urlInput.value.trim());
        window.closePhotoEditor();
      } finally {
        btn.disabled = false;
        btn.textContent = 'Save Photo';
      }
    });

    document.getElementById('photo-modal-remove-btn').addEventListener('click', async function () {
      if (!activePhotoEditorSave) return;
      const btn = document.getElementById('photo-modal-remove-btn');
      btn.disabled = true;
      try {
        await activePhotoEditorSave('');
        window.closePhotoEditor();
      } finally {
        btn.disabled = false;
      }
    });
  }

  function updatePhotoModalPreview(url) {
    const img = document.getElementById('photo-modal-preview');
    const empty = document.getElementById('photo-modal-preview-empty');
    if (!img || !empty) return;
    if (!url) {
      img.classList.add('hidden');
      img.removeAttribute('src');
      empty.textContent = 'Paste an image URL below to preview it here.';
      empty.classList.remove('hidden');
      return;
    }
    img.onload = function () {
      img.classList.remove('hidden');
      empty.classList.add('hidden');
    };
    img.onerror = function () {
      img.classList.add('hidden');
      empty.textContent = 'Could not load preview for that URL yet. Double-check the link.';
      empty.classList.remove('hidden');
    };
    img.src = url;
  }

  function openPhotoEditor(label, currentUrl, onSave) {
    ensurePhotoEditorModal();
    activePhotoEditorSave = onSave;
    document.getElementById('photo-modal-label').textContent = label;
    const input = document.getElementById('photo-modal-url');
    input.value = currentUrl || '';
    updatePhotoModalPreview(currentUrl || '');
    document.getElementById('admin-photo-modal').classList.remove('hidden');
    setTimeout(() => input.focus(), 50);
  }

  window.closePhotoEditor = function () {
    const modal = document.getElementById('admin-photo-modal');
    if (modal) modal.classList.add('hidden');
    activePhotoEditorSave = null;
  };

  function attachSlotPhotoEditor(box, slotKey) {
    if (!box) return;
    box.classList.add('relative', 'cursor-pointer', 'group');

    let overlay = box.querySelector('.admin-photo-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'admin-photo-overlay absolute inset-0 bg-navy/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-4 z-10';
      overlay.innerHTML = `
        <span class="px-4 py-2 rounded-lg bg-campaignYellow text-navy font-heading font-extrabold text-xs uppercase tracking-wider shadow-md">
          Click to Edit Photo
        </span>
      `;
      box.appendChild(overlay);
    }

    if (!box.dataset.photoEditorBound) {
      box.dataset.photoEditorBound = '1';
      box.setAttribute('title', 'Admin Mode: Click to edit this photo');
      box.addEventListener('click', function (e) {
        if (!isAdminSignedIn) return;
        e.preventDefault();
        const fieldName = slotKey === 'hero' ? 'heroPhoto' : 'meetRyleePhoto';
        const label = slotKey === 'hero' ? 'Homepage Hero Portrait' : 'Meet Rylee Portrait';
        openPhotoEditor(label, currentSettings[fieldName] || '', async function (newUrl) {
          try {
            const fb = await getFirebase();
            await fb.setDoc(fb.doc(fb.db, 'site', 'settings'), {
              [fieldName]: newUrl,
              updatedAt: fb.serverTimestamp()
            }, { merge: true });
            currentSettings[fieldName] = newUrl;
            renderCmsPhotoSlot(slotKey, newUrl);
            window.showToast(newUrl ? label + ' updated live!' : label + ' reset to placeholder.');
          } catch (err) {
            console.error('Error saving photo:', err);
            window.showToast('Could not save photo. Make sure your email is listed in Firestore rules.');
          }
        });
      });
    }
  }

  window.openNewsPhotoEditor = function (index) {
    if (!isAdminSignedIn) return;
    const post = cmsPosts[index];
    if (!post || !post.id) return;
    openPhotoEditor('News Photo: ' + (post.title || 'Update'), post.image || '', async function (newUrl) {
      try {
        const fb = await getFirebase();
        await fb.setDoc(fb.doc(fb.db, 'news', post.id), {
          image: newUrl,
          updatedAt: fb.serverTimestamp()
        }, { merge: true });
        post.image = newUrl;
        renderNewsGrids();
        window.showToast(newUrl ? 'Update photo saved live!' : 'Update photo removed.');
      } catch (err) {
        console.error('Error saving news photo:', err);
        window.showToast('Could not save photo. Make sure your email is listed in Firestore rules.');
      }
    });
  };

  function ensureAdminModePill() {
    let pill = document.getElementById('admin-mode-pill');
    if (!isAdminSignedIn) {
      if (pill) pill.remove();
      return;
    }
    if (pill) return;
    pill = document.createElement('div');
    pill.id = 'admin-mode-pill';
    pill.className = 'fixed bottom-5 left-5 z-40 bg-navy text-ivory border-2 border-campaignYellow shadow-editorial-yellow rounded-xl px-4 py-2.5 flex items-center gap-3 text-xs';
    pill.innerHTML = `
      <span class="w-2 h-2 rounded-full bg-campaignYellow shrink-0"></span>
      <span class="font-heading uppercase tracking-wider">Admin Mode &middot; Click any photo to edit</span>
      <a href="admin.html" class="px-2.5 py-1 rounded bg-campaignYellow text-navy font-heading uppercase tracking-wider hover:bg-campaignYellow-hover transition-colors">Admin</a>
    `;
    document.body.appendChild(pill);
  }

  function enableAdminPhotoEditing() {
    ensureAdminModePill();
    document.querySelectorAll('[data-cms-photo]').forEach(box => {
      attachSlotPhotoEditor(box, box.getAttribute('data-cms-photo'));
    });
    renderNewsGrids();
  }

  async function initSite() {
    initDonateFromUrl();
    renderNewsGrids();

    try {
      const fb = await getFirebase();

      // Detect if signed in as an Admin (Google or Email/Password)
      fb.onAuthStateChanged(fb.auth, function (user) {
        const signedIn = Boolean(user && !user.isAnonymous);
        if (signedIn !== isAdminSignedIn) {
          isAdminSignedIn = signedIn;
          enableAdminPhotoEditing();
        } else if (signedIn) {
          enableAdminPhotoEditing();
        }
      });

      // Load Site Settings from Firestore (site/settings)
      try {
        const settingsSnap = await fb.getDoc(fb.doc(fb.db, 'site', 'settings'));
        if (settingsSnap.exists()) {
          applySettings(settingsSnap.data());
        }
      } catch (e) {
        console.error('Error loading site settings from Firestore:', e);
      }

      // Load News Posts from Firestore (news collection)
      if (document.getElementById('home-updates-grid') || document.getElementById('news-page-grid')) {
        try {
          let newsSnap;
          try {
            const newsQuery = fb.query(fb.collection(fb.db, 'news'), fb.orderBy('createdAt', 'desc'));
            newsSnap = await fb.getDocs(newsQuery);
          } catch (orderErr) {
            newsSnap = await fb.getDocs(fb.collection(fb.db, 'news'));
          }
          if (newsSnap && !newsSnap.empty) {
            cmsPosts = newsSnap.docs.map(d => ({ id: d.id, ...d.data() }));
            renderNewsGrids();
          }
        } catch (e) {
          console.error('Error loading news posts from Firestore:', e);
        }
      }
    } catch (e) {
      console.error('Firebase module load error:', e);
    }
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      window.closeCmsArticle();
      window.closePhotoEditor();
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSite);
  } else {
    initSite();
  }
})();