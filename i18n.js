(() => {
  const SELECTORS = {
    banner: [
      'ins.adsbygoogle','[id*="banner-ad"]','[class*="banner-ad"]',
      '[class*="ad-banner"]','[class*="advertisement"]','[class*="advert"]:not(article)',
      '[id*="advertisement"]','[data-ad-slot]','.ad-container','.ads-container',
      '.ad-wrapper','div[id^="ad-"]','aside.ad','.sidebar-ad','.leaderboard-ad',
      'iframe[src*="doubleclick"]','iframe[src*="googlesyndication"]',
    ],
    popup: [
      '[class*="popup-ad"]','[class*="modal-ad"]','[class*="interstitial"]',
      '[id*="popup-ad"]','[class*="overlay-ad"]','[class*="lightbox-ad"]',
      '.ad-popup','.ad-modal',
    ],
    video: [
      'video[id*="ad"]','video[class*="ad"]','[class*="video-ad"]',
      '[id*="video-ad"]','.preroll-ad','.midroll-ad','[class*="instream-ad"]',
      'div[id*="companion-ad"]','.jwplayer-ad','[class*="vast-ad"]',
    ],
    social: [
      '[class*="fb-ad"]','div[aria-label="Sponsored"]','div[data-pagelet*="ad"]',
      '[class*="promoted-tweet"]','[class*="instagram-ad"]',
      'div[data-testid*="placementTracking"]',
    ],
    google: [
      'ins.adsbygoogle','#google_ads_frame','.google-auto-placed',
      '[data-google-query-id]','iframe[src*="googlesyndication.com"]',
      'iframe[src*="doubleclick.net"]','div[id^="google_ads"]',
    ],
    tracking: [
      'script[src*="google-analytics.com"]','script[src*="googletagmanager.com"]',
      'script[src*="hotjar.com"]','script[src*="fullstory.com"]',
      'script[src*="mouseflow.com"]','script[src*="mixpanel.com"]',
      'script[src*="segment.com"]','noscript[id*="gtm"]',
    ],
    cookies: [
      '#onetrust-consent-sdk','#onetrust-banner-sdk','.onetrust-pc-dark-filter',
      '#cookiebanner','#cookie-banner','#cookie-notice','.cookie-notice',
      '.cookie-banner','#cookie-bar','.cookie-bar','#cookie-consent',
      '.cookie-consent','[class*="cookie-popup"]','[id*="cookie-popup"]',
      '#gdpr-banner','.gdpr-banner','#gdpr-consent','[class*="gdpr-"]',
      '#CybotCookiebotDialog','#CybotCookiebotDialogBodyUnderlay',
      '.cookiebot','#cookiebot','[class*="consent-banner"]',
      '[id*="consent-banner"]','[class*="consent-popup"]',
      '[id*="consent-popup"]','.cc-window','.cc-banner','.cc-floating',
      '#cc-main','[class*="cookie-law"]','[id*="cookie-law"]',
      '[aria-label*="cookie"]','[aria-label*="Cookie"]',
      '[class*="privacy-banner"]','[id*="privacy-banner"]',
      '.truste_overlay','.truste_box_overlay','#truste-consent-track',
      '#qc-cmp2-container','[class*="cmp-container"]',
    ]
  };

  // YouTube-specific selectors
  const YT_SPONSOR_SELECTORS = [
    // Sponsored cards on homepage/sidebar
    'ytd-display-ad-renderer',
    'ytd-promoted-sparkles-web-renderer',
    'ytd-promoted-video-renderer',
    'ytd-search-pyv-renderer',
    'ytd-banner-promo-renderer',
    '#masthead-ad',
    '#player-ads',
    'ytd-ad-slot-renderer',
    'ytd-in-feed-ad-layout-renderer',
    '#offer-module',
    'ytd-merch-shelf-renderer', // Merch shelf (sponsor)
    '.ytd-promoted-sparkles-text-search-renderer',
    'ytd-action-companion-ad-renderer',
    'ytd-video-masthead-ad-v3-renderer',
    'ytd-companion-slot-renderer',
    // Sponsor segments indicator overlays
    '.ytp-ad-overlay-container',
    '.ytp-ad-text-overlay',
    '.ytp-ad-image-overlay',
  ];

  let currentSettings = null;
  let observer = null;
  let pendingCount = 0;
  let reportTimer = null;
  const isYouTube = location.hostname.includes('youtube.com');

  // Init
  chrome.runtime.sendMessage({ type: 'GET_SETTINGS' }, resp => {
    if (resp?.settings) {
      currentSettings = resp.settings;
      if (currentSettings.masterEnabled) {
        startBlocking();
      }
    }
  });

  chrome.runtime.onMessage.addListener(msg => {
    if (msg.type === 'SETTINGS_UPDATED') {
      currentSettings = msg.settings;
      if (currentSettings.masterEnabled) {
        startBlocking();
      } else {
        stopBlocking();
      }
    }
  });

  // ── Ad blocking ────────────────────────────────────────────
  function getActiveSelectors() {
    if (!currentSettings) return [];
    const active = [];
    for (const [cat, sels] of Object.entries(SELECTORS)) {
      if (currentSettings.categories[cat]) active.push(...sels);
    }
    return active;
  }

  function blockEl(el) {
    if (el.__chaya) return;
    el.__chaya = true;
    el.style.setProperty('display', 'none', 'important');
    el.style.setProperty('visibility', 'hidden', 'important');
    el.style.setProperty('pointer-events', 'none', 'important');
    el.style.setProperty('height', '0', 'important');
    el.style.setProperty('overflow', 'hidden', 'important');
    pendingCount++;
    scheduleReport();
  }

  function scanAndBlock() {
    const sels = getActiveSelectors();
    if (sels.length) {
      try {
        document.querySelectorAll(sels.join(',')).forEach(blockEl);
      } catch {
        sels.forEach(s => { try { document.querySelectorAll(s).forEach(blockEl); } catch {} });
      }
    }

    if (currentSettings?.categories?.popup) blockPopups();
    if (isYouTube && currentSettings?.categories?.youtube) blockYouTube();
  }

  // ── YouTube sponsor blocking ────────────────────────────────
  function blockYouTube() {
    // Block sponsored elements
    YT_SPONSOR_SELECTORS.forEach(sel => {
      try {
        document.querySelectorAll(sel).forEach(blockEl);
      } catch {}
    });

    // Block external links from homepage/recommended that are NOT from description or comments
    // Only intercept links that are in the feed/home area
    interceptYouTubeExternalLinks();
  }

  function isYouTubeDescriptionOrComment(el) {
    // Check if the link is inside video description or comments
    let node = el;
    while (node && node !== document.body) {
      const id = node.id || '';
      const tag = node.tagName?.toLowerCase() || '';
      if (
        id === 'description' ||
        id.includes('comment') ||
        tag === 'ytd-expander' ||
        tag === 'ytd-comment-renderer' ||
        tag === 'ytd-comment-thread-renderer' ||
        id === 'attributed-description-box' ||
        node.classList.contains('yt-formatted-string')
      ) {
        return true;
      }
      node = node.parentElement;
    }
    return false;
  }

  function isYouTubeFeedOrHome(el) {
    let node = el;
    while (node && node !== document.body) {
      const tag = node.tagName?.toLowerCase() || '';
      if (
        tag === 'ytd-rich-grid-renderer' || // Homepage grid
        tag === 'ytd-rich-section-renderer' || // Homepage sections
        tag === 'ytd-shelf-renderer' || // Shelf (often sponsored)
        tag === 'ytd-item-section-renderer' ||
        (node.id === 'secondary' && location.pathname === '/') // Sidebar on home
      ) {
        return true;
      }
      node = node.parentElement;
    }
    return false;
  }

  function interceptYouTubeExternalLinks() {
    if (!isYouTube) return;
    const links = document.querySelectorAll('a[href*="redirect.youtube.com"], a[href*="youtube.com/redirect"]');
    links.forEach(link => {
      if (link.__chayaYT) return;
      link.__chayaYT = true;
      if (isYouTubeDescriptionOrComment(link)) return; // Allow description/comment links
      // Block redirect links from feed/sponsored areas
      link.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
      }, true);
      blockEl(link.closest('[class*="renderer"]') || link.parentElement || link);
    });
  }

  function blockPopups() {
    if (!window.__chaya_open) {
      window.__chaya_open = window.open;
      window.open = (url, target, features) => {
        if (target === '_blank' && features?.includes('width')) return null;
        return window.__chaya_open.call(window, url, target, features);
      };
    }
  }

  function scheduleReport() {
    clearTimeout(reportTimer);
    reportTimer = setTimeout(() => {
      if (pendingCount > 0) {
        chrome.runtime.sendMessage({ type: 'REPORT_BLOCK', count: pendingCount });
        pendingCount = 0;
      }
    }, 600);
  }

  function startBlocking() {
    scanAndBlock();
    if (observer) observer.disconnect();
    observer = new MutationObserver(muts => {
      if (muts.some(m => m.addedNodes.length)) scanAndBlock();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  function stopBlocking() {
    if (observer) { observer.disconnect(); observer = null; }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      if (currentSettings?.masterEnabled) scanAndBlock();
    });
  }
})();
