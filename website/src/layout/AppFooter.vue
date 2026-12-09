<template>
  <footer class="pm-footer">
    <div class="pm-wrap pm-footer-inner">
      <small>© 2022–{{ year }} ZDDHUB</small>
      <nav :aria-label="copy.footerNav">
        <a :href="baseURL + 'guide/'" hreflang="en-US">{{ copy.guide }}{{ legalLanguage }}</a>
        <a :href="baseURL + 'changelog/'" hreflang="en-US">{{ copy.changelog }}{{ legalLanguage }}</a>
        <a :href="baseURL + 'privacy/'" hreflang="en-US">{{ copy.footer[0] }}{{ legalLanguage }}</a>
        <a :href="baseURL + 'terms-of-service/'" hreflang="en-US">{{ copy.footer[1] }}{{ legalLanguage }}</a>
        <a href="mailto:pixelsmeasure@gmail.com">{{ copy.footer[2] }}</a>
        <a href="https://github.com/zddhub/PixelsMeasure">{{ copy.footer[3] }}</a>
        <a href="https://zddhub.com">{{ copy.footer[4] }}</a>
      </nav>
      <div class="pm-theme-switch" role="group" :aria-label="themeLabels.label">
        <button v-for="mode in modes" :key="mode" type="button"
          class="pm-theme-option"
          :class="{ 'is-active': preference === mode }"
          :aria-pressed="String(preference === mode)"
          @click="selectTheme(mode)">
          {{ themeLabels[mode] }}
        </button>
      </div>
    </div>
  </footer>
</template>

<script>
import { copyFor } from "../landing-copy";
import { setThemePreference, themeCopyFor, themeState } from "../theme";

export default {
  data: () => ({
    year: new Date().getFullYear(),
    baseURL: process.env.BASE_URL,
    modes: ["light", "dark", "auto"]
  }),
  computed: {
    legalLanguage() {
      const locale = this.$i18n.locale;
      if (locale === "en-US") return "";
      return locale.startsWith("zh-") ? `（${this.copy.englishOnly}）` : ` (${this.copy.englishOnly})`;
    },
    copy() {
      return copyFor(this.$i18n.locale);
    },
    themeLabels() {
      return themeCopyFor(this.$i18n.locale);
    },
    preference() {
      return themeState.preference;
    }
  },
  methods: {
    selectTheme(mode) {
      setThemePreference(mode);
    }
  }
};
</script>
