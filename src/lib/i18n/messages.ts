export const LOCALES = [
  "en",
  "hi",
  "es",
  "pt",
  "fr",
  "de",
  "ru",
  "ar",
  "zh",
  "ja",
  "ko",
] as const;

export type Locale = (typeof LOCALES)[number];

export const LOCALE_LABEL: Record<Locale, string> = {
  en: "English",
  hi: "हिन्दी",
  es: "Español",
  pt: "Português",
  fr: "Français",
  de: "Deutsch",
  ru: "Русский",
  ar: "العربية",
  zh: "中文",
  ja: "日本語",
  ko: "한국어",
};

/** UI strings — add keys here; never hardcode nav in new surfaces. */
export const MESSAGES: Record<Locale, Record<string, string>> = {
  en: {
    "nav.play": "Play",
    "nav.train": "Train",
    "nav.analyze": "Analyze",
    "nav.intelligence": "Intelligence",
    "nav.live": "Live",
    "nav.journey": "Journey",
    "nav.tools": "Tools",
    "cta.review": "Game Review",
    "cta.scout": "Scout",
    "cta.play": "Play free",
    "feed.title": "Community feed",
    "notif.title": "Notifications",
  },
  hi: {
    "nav.play": "खेलें",
    "nav.train": "प्रशिक्षण",
    "nav.analyze": "विश्लेषण",
    "nav.intelligence": "इंटेलिजेंस",
    "nav.live": "लाइव",
    "nav.journey": "यात्रा",
    "nav.tools": "टूल्स",
    "cta.review": "गेम रिव्यू",
    "cta.scout": "स्काउट",
    "cta.play": "मुफ़्त खेलें",
    "feed.title": "फ़ीड",
    "notif.title": "सूचनाएँ",
  },
  es: {
    "nav.play": "Jugar",
    "nav.train": "Entrenar",
    "nav.analyze": "Analizar",
    "nav.intelligence": "Inteligencia",
    "nav.live": "En vivo",
    "nav.journey": "Viaje",
    "nav.tools": "Herramientas",
    "cta.review": "Revisión",
    "cta.scout": "Scout",
    "cta.play": "Jugar gratis",
    "feed.title": "Feed",
    "notif.title": "Avisos",
  },
  pt: { "nav.play": "Jogar", "nav.train": "Treinar", "nav.analyze": "Analisar", "nav.intelligence": "Inteligência", "nav.live": "Ao vivo", "nav.journey": "Jornada", "nav.tools": "Ferramentas", "cta.review": "Revisão", "cta.scout": "Scout", "cta.play": "Jogar grátis", "feed.title": "Feed", "notif.title": "Notificações" },
  fr: { "nav.play": "Jouer", "nav.train": "Entraîner", "nav.analyze": "Analyser", "nav.intelligence": "Intelligence", "nav.live": "Live", "nav.journey": "Parcours", "nav.tools": "Outils", "cta.review": "Revue", "cta.scout": "Scout", "cta.play": "Jouer", "feed.title": "Fil", "notif.title": "Notifications" },
  de: { "nav.play": "Spielen", "nav.train": "Training", "nav.analyze": "Analyse", "nav.intelligence": "Intelligenz", "nav.live": "Live", "nav.journey": "Reise", "nav.tools": "Werkzeuge", "cta.review": "Partieanalyse", "cta.scout": "Scout", "cta.play": "Spielen", "feed.title": "Feed", "notif.title": "Hinweise" },
  ru: { "nav.play": "Играть", "nav.train": "Тренировка", "nav.analyze": "Анализ", "nav.intelligence": "Интеллект", "nav.live": "Эфир", "nav.journey": "Путь", "nav.tools": "Инструменты", "cta.review": "Разбор", "cta.scout": "Скаут", "cta.play": "Играть", "feed.title": "Лента", "notif.title": "Уведомления" },
  ar: { "nav.play": "العب", "nav.train": "تدريب", "nav.analyze": "تحليل", "nav.intelligence": "الذكاء", "nav.live": "مباشر", "nav.journey": "الرحلة", "nav.tools": "أدوات", "cta.review": "مراجعة", "cta.scout": "استطلاع", "cta.play": "العب مجاناً", "feed.title": "الخلاصة", "notif.title": "إشعارات" },
  zh: { "nav.play": "对弈", "nav.train": "训练", "nav.analyze": "分析", "nav.intelligence": "智能", "nav.live": "直播", "nav.journey": "旅程", "nav.tools": "工具", "cta.review": "复盘", "cta.scout": "侦察", "cta.play": "免费下棋", "feed.title": "动态", "notif.title": "通知" },
  ja: { "nav.play": "対局", "nav.train": "トレーニング", "nav.analyze": "解析", "nav.intelligence": "知能", "nav.live": "ライブ", "nav.journey": "旅程", "nav.tools": "ツール", "cta.review": "棋譜解析", "cta.scout": "スカウト", "cta.play": "無料で指す", "feed.title": "フィード", "notif.title": "通知" },
  ko: { "nav.play": "대국", "nav.train": "훈련", "nav.analyze": "분석", "nav.intelligence": "지능", "nav.live": "라이브", "nav.journey": "여정", "nav.tools": "도구", "cta.review": "복기", "cta.scout": "스카우트", "cta.play": "무료 플레이", "feed.title": "피드", "notif.title": "알림" },
};

export function t(locale: string, key: string): string {
  const loc = (LOCALES as readonly string[]).includes(locale) ? (locale as Locale) : "en";
  return MESSAGES[loc][key] || MESSAGES.en[key] || key;
}
