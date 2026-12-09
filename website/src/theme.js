import Vue from "vue";
import { defaultLocale } from "./site-locales";

const STORAGE_KEY = "pm-theme-preference";

export const themeCopy = {
  "en-US": { label: "Color scheme", light: "Light", dark: "Dark", auto: "Auto" },
  "zh-Hans": { label: "外观模式", light: "浅色", dark: "深色", auto: "自动" },
  "zh-Hant": { label: "外觀模式", light: "淺色", dark: "深色", auto: "自動" },
  "fr-FR": { label: "Apparence", light: "Clair", dark: "Sombre", auto: "Auto" },
  "de-DE": { label: "Erscheinungsbild", light: "Hell", dark: "Dunkel", auto: "Auto" },
  it: { label: "Aspetto", light: "Chiaro", dark: "Scuro", auto: "Auto" },
  ja: { label: "外観モード", light: "ライト", dark: "ダーク", auto: "自動" },
  ko: { label: "화면 모드", light: "라이트", dark: "다크", auto: "자동" },
  ru: { label: "Тема", light: "Светлая", dark: "Тёмная", auto: "Авто" },
  "es-MX": { label: "Apariencia", light: "Claro", dark: "Oscuro", auto: "Auto" }
};

export function themeCopyFor(locale) {
  return themeCopy[locale] || themeCopy[defaultLocale];
}

function readStoredPreference() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark" || stored === "auto") return stored;
  } catch (e) {
    // Ignore storage access errors in restricted browsing modes.
  }
  return "auto";
}

const mediaQuery = typeof window !== "undefined" && window.matchMedia
  ? window.matchMedia("(prefers-color-scheme: dark)")
  : null;

export const themeState = Vue.observable({
  preference: readStoredPreference(),
  systemDark: mediaQuery ? mediaQuery.matches : false
});

export function resolvedTheme() {
  if (themeState.preference === "auto") {
    return themeState.systemDark ? "dark" : "light";
  }
  return themeState.preference;
}

function syncDocumentTheme() {
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.dataset.theme = resolvedTheme();
  }
}

export function setThemePreference(mode) {
  if (mode !== "light" && mode !== "dark" && mode !== "auto") return;
  themeState.preference = mode;
  try {
    window.localStorage.setItem(STORAGE_KEY, mode);
  } catch (e) {
    // Ignore storage write errors.
  }
  syncDocumentTheme();
}

if (mediaQuery) {
  const onSystemChange = event => {
    themeState.systemDark = event.matches;
    syncDocumentTheme();
  };
  if (mediaQuery.addEventListener) {
    mediaQuery.addEventListener("change", onSystemChange);
  } else if (mediaQuery.addListener) {
    mediaQuery.addListener(onSystemChange);
  }
}

syncDocumentTheme();
