/**
 * Loads editable campaign settings and news posts managed by Pages CMS
 * from content/settings.json and content/news.json.
 */
(function () {
  let cmsPosts = [];
  let activeNewsCategory = 'All';

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function applySettings(settings) {
    if (!settings) return;

    // Update official donation URL if present
    if (typeof settings.donateUrl === 'string' && settings.donateUrl.trim() !== '') {
      window.DONATE_CONFIG = window.DONATE_CONFIG || {};
      window.DONATE_CONFIG.donateUrl = settings.donateUrl.trim();
    }

    // Update footer disclaimer
    if (settings.disclaimer) {
      document.querySelectorAll('[data-cms="disclaimer"]').forEach(el => {
        el.textContent = settings.disclaimer;
      });
    }

    // Update contact emails
    if (settings.generalEmail) {
      document.querySelectorAll('[data-cms="general-email"]').forEach(el => {
        el.textContent = settings.generalEmail;
      });
    }
    if (settings.pressEmail) {
      document.querySelectorAll('[data-cms="press-email"]').forEach(el => {
        el.textContent = settings.pressEmail;
      });
      document.querySelectorAll('[data-cms="press-email-btn"]').forEach(el => {
        el.textContent = settings.pressEmail;
        el.setAttribute('href', 'mailto:' + settings.pressEmail);
      });
    }

    // Update Donate By Mail address
    if (settings.mailingAddress) {
      document.querySelectorAll('[data-cms="mailing-address"]').forEach(el => {
        el.innerHTML = escapeHtml(settings.mailingAddress).replace(/\n/g, '<br />');
      });
    }

    // Update social media links across the page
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

    // Swap Hero photo if uploaded in Pages CMS
    if (settings.heroPhoto && settings.heroPhoto.trim() !== '') {
      const heroBox = document.querySelector('[data-cms-photo="hero"]');
      if (heroBox) {
        heroBox.innerHTML = `
          <img src="${escapeHtml(settings.heroPhoto)}" alt="Rylee Peak in Moreno Valley" class="w-full h-full object-cover" />
        `;
        heroBox.classList.remove('p-6', 'photo-placeholder-grid');
      }
    }

    // Swap Meet Rylee photo if uploaded in Pages CMS
    if (settings.meetRyleePhoto && settings.meetRyleePhoto.trim() !== '') {
      const meetBox = document.querySelector('[data-cms-photo="meet-rylee"]');
      if (meetBox) {
        meetBox.innerHTML = `
          <img src="${escapeHtml(settings.meetRyleePhoto)}" alt="Rylee Peak with Moreno Valley residents" class="w-full h-full object-cover" />
        `;
        meetBox.classList.remove('p-6', 'photo-placeholder-grid');
      }
    }
  }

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
    const mediaHtml = hasImg
      ? `<div class="h-48 relative border-b-2 border-navy overflow-hidden bg-navy">
           <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" class="w-full h-full object-cover" />
           <span class="absolute top-3 left-3 px-2.5 py-1 rounded bg-campaignYellow text-navy font-heading font-extrabold text-[11px] uppercase tracking-wider shadow-sm">${escapeHtml(item.category)}</span>
         </div>`
      : `<div class="h-44 bg-navy photo-placeholder-grid p-5 flex flex-col justify-between border-b-2 border-navy">
           <div class="flex items-center justify-between">
             <span class="px-2.5 py-1 rounded bg-campaignYellow text-navy font-heading font-extrabold text-[11px] uppercase tracking-wider">${escapeHtml(item.category)}</span>
           </div>
           <p class="text-xs text-ivory/70 font-medium">Add a photo anytime in Pages CMS</p>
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

  // Override news.html filterNews so it filters the live CMS posts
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

  async function initCms() {
    try {
      const settingsRes = await fetch('content/settings.json', { cache: 'no-store' });
      if (settingsRes.ok) {
        const settings = await settingsRes.json();
        applySettings(settings);
      }
    } catch (e) {
      // Fallback gracefully when previewing locally without a web server
    }

    if (document.getElementById('home-updates-grid') || document.getElementById('news-page-grid')) {
      try {
        const newsRes = await fetch('content/news.json', { cache: 'no-store' });
        if (newsRes.ok) {
          const data = await newsRes.json();
          if (Array.isArray(data.posts)) {
            cmsPosts = data.posts;
            renderNewsGrids();
          }
        }
      } catch (e) {
        // Fallback gracefully to inline template updates when opened directly as a local file
      }
    }
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') window.closeCmsArticle();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCms);
  } else {
    initCms();
  }
})();