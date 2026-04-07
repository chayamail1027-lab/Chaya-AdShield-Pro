// i18n - EN / JA
const MESSAGES = {
  en: {
    appName: "Chaya AdShield Pro",
    appSub: "AI-Powered Ad Blocker",
    masterLabel: "Protection",
    statsToday: "Blocked Today",
    statsTotal: "Total Blocked",
    sectionTitle: "Block Categories",
    aiSection: "Block AI — Chaya AI",
    aiDesc: "AI-powered site safety check before you visit",
    langSection: "Language",
    statusOn: "Protected",
    statusOff: "Disabled",
    catBanner: "Banner Ads",
    catBannerDesc: "Image and text-based display ads",
    catPopup: "Popup Ads",
    catPopupDesc: "Overlays, interstitials, modal ads",
    catVideo: "Video Ads",
    catVideoDesc: "Pre-roll, auto-play video ads",
    catSocial: "Social Ads",
    catSocialDesc: "Facebook, X, Instagram, LinkedIn",
    catGoogle: "Google Ads",
    catGoogleDesc: "AdSense, AdWords, DoubleClick",
    catTracking: "Trackers",
    catTrackingDesc: "Analytics, heatmaps, fingerprinting",
    catCookies: "Cookie Banners",
    catCookiesDesc: "GDPR banners, consent popups",
    catYoutube: "YouTube Sponsors",
    catYoutubeDesc: "Hide sponsored cards, homepage ads",
    aiEnabled: "Chaya AI Guard",
    aiEnabledDesc: "Warn before opening suspicious sites",
    aiStatus: "Chaya AI is active",
    aiStatusOff: "Chaya AI is disabled",
    langAuto: "Auto",
    langEn: "English",
    langJa: "日本語",
  },
  ja: {
    appName: "Chaya AdShield Pro",
    appSub: "AI搭載広告ブロッカー",
    masterLabel: "保護",
    statsToday: "今日ブロック",
    statsTotal: "合計ブロック",
    sectionTitle: "ブロックカテゴリ",
    aiSection: "Block AI — Chaya AI",
    aiDesc: "AIがサイトの安全性をチェックして事前に警告",
    langSection: "言語設定",
    statusOn: "保護中",
    statusOff: "無効",
    catBanner: "バナー広告",
    catBannerDesc: "画像・テキスト型の表示広告",
    catPopup: "ポップアップ広告",
    catPopupDesc: "オーバーレイ・モーダル広告",
    catVideo: "動画広告",
    catVideoDesc: "プレロール・自動再生動画広告",
    catSocial: "SNS広告",
    catSocialDesc: "Facebook / X / Instagram / LinkedIn",
    catGoogle: "Google広告",
    catGoogleDesc: "AdSense / AdWords / DoubleClick",
    catTracking: "トラッキング",
    catTrackingDesc: "分析・ヒートマップ・フィンガープリント",
    catCookies: "クッキーバナー",
    catCookiesDesc: "GDPR同意ポップアップを非表示",
    catYoutube: "YouTubeスポンサー",
    catYoutubeDesc: "スポンサーカード・ホーム広告を非表示",
    aiEnabled: "Chaya AI ガード",
    aiEnabledDesc: "怪しいサイトを開く前にAIが警告",
    aiStatus: "Chaya AI 有効",
    aiStatusOff: "Chaya AI 無効",
    langAuto: "自動",
    langEn: "English",
    langJa: "日本語",
  }
};

function getLang() {
  // Check stored language preference first
  const stored = typeof _storedLang !== 'undefined' ? _storedLang : null;
  if (stored && stored !== 'auto') return stored;
  const lang = navigator.language || navigator.userLanguage || 'en';
  return lang.startsWith('ja') ? 'ja' : 'en';
}

function t(key) {
  const lang = getLang();
  return (MESSAGES[lang] && MESSAGES[lang][key]) || MESSAGES['en'][key] || key;
}

// Will be set by popup.js after loading settings
var _storedLang = 'auto';
