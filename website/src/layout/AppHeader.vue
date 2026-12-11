<template>
  <header class="pm-header" :class="{ 'pm-header-scrolled': scrolled }">
    <div class="pm-wrap pm-header-inner">
      <a class="pm-brand" :href="homeURL">
        <img :src="imageBase + 'app-icon.png'" alt="" width="32" height="32">
        <span>PixelsMeasure</span>
      </a>
      <nav class="pm-nav" :aria-label="copy.siteNav">
        <a v-for="(section, index) in sections" :key="section" :href="'#' + section"
          :aria-current="currentSection === section ? 'location' : null">
          {{ copy.nav[index] }}
        </a>
      </nav>
      <div class="pm-header-end">
        <select id="pm-language" name="language" class="pm-language" v-model="locale" :aria-label="copy.language">
          <option v-for="{ tag, label } in siteLocales" :key="tag" :value="tag" :lang="tag">{{ label }}</option>
        </select>
        <a class="pm-header-cta" href="#download" :tabindex="scrolled ? 0 : -1" :aria-hidden="!scrolled">
          {{ copy.nav[2] }}
        </a>
      </div>
    </div>
  </header>
</template>

<script>
import { copyFor, imageBase } from "../landing-copy";
import { localePath, siteLocales } from "../site-locales";

export default {
  data: () => ({
    imageBase,
    siteLocales,
    sections: ["workflow", "tools", "download"],
    currentSection: window.location.hash.slice(1),
    scrolled: false
  }),
  computed: {
    homeURL() {
      return process.env.BASE_URL + localePath(this.locale);
    },
    copy() {
      return copyFor(this.locale);
    },
    locale: {
      get() {
        return this.$i18n.locale;
      },
      set(locale) {
        if (locale === this.$i18n.locale) return;
        window.location.assign(process.env.BASE_URL + localePath(locale) + window.location.search + window.location.hash);
      }
    }
  },
  mounted() {
    window.addEventListener("hashchange", this.updateCurrentSection);
    window.addEventListener("scroll", this.scheduleScrollUpdate, { passive: true });
    window.addEventListener("resize", this.scheduleScrollUpdate, { passive: true });
    this.$nextTick(this.onScroll);
  },
  beforeDestroy() {
    window.removeEventListener("hashchange", this.updateCurrentSection);
    window.removeEventListener("scroll", this.scheduleScrollUpdate);
    window.removeEventListener("resize", this.scheduleScrollUpdate);
    if (this.scrollFrame) cancelAnimationFrame(this.scrollFrame);
  },
  methods: {
    updateCurrentSection() {
      this.currentSection = window.location.hash.slice(1);
    },
    scheduleScrollUpdate() {
      if (this.scrollFrame) return;
      this.scrollFrame = requestAnimationFrame(() => {
        this.scrollFrame = null;
        this.onScroll();
      });
    },
    onScroll() {
      const hero = document.querySelector(".pm-hero");
      const threshold = hero ? Math.max(24, hero.offsetHeight - 68) : 24;
      this.scrolled = window.scrollY > threshold;

      if (window.scrollY < Math.min(180, threshold * 0.5)) {
        this.currentSection = "";
        return;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 48) {
        this.currentSection = "download";
        return;
      }

      const probeY = window.innerHeight * 0.28;
      let matched = "";
      for (const id of this.sections) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          matched = id;
        }
      }
      this.currentSection = matched;
    }
  }
};
</script>
