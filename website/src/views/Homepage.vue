<template>
  <div class="pm-landing">
    <section class="pm-hero" aria-labelledby="pm-title">
      <div class="pm-wrap pm-hero-layout">
        <div class="pm-hero-copy">
          <p class="pm-platform-note">
            <span class="pm-platform-dot" aria-hidden="true"></span>
            {{ copy.platformNote }}
          </p>
          <h1 id="pm-title">{{ copy.hero[0] }} <br><span class="pm-hero-accent">{{ copy.hero[1] }}</span></h1>
          <p class="pm-hero-intro">{{ copy.intro }}</p>
          <div class="pm-hero-actions">
            <a class="pm-store" :href="storeURL">
              <img :src="storeBadge" :alt="copy.store" :width="storeBadgeWidth" height="40">
            </a>
            <button class="pm-preview-button" type="button" aria-haspopup="dialog" @click="openPreview">
              <svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true">
                <circle cx="10" cy="10" r="8" stroke="currentColor" stroke-width="1.4"/>
                <path d="M8.5 6.5 14 10l-5.5 3.5z" fill="currentColor"/>
              </svg>
              {{ copy.watchPreview }}
            </button>
          </div>
          <p class="pm-free-note">{{ copy.freeNote }} · <a href="#download">{{ copy.proLink }}</a></p>
        </div>
        <div class="pm-probe">
          <div class="pm-probe-heading">
            <h2>{{ copy.tryProbe }}</h2>
            <span class="pm-probe-hint">{{ copy.probeHint }}</span>
            <span class="pm-probe-touch-hint">{{ copy.probeTouchHint }}</span>
          </div>
          <div class="pm-probe-stage" aria-hidden="true"></div>
          <measurement-artwork mode="spacing" :label="copy.spacingAlt" :paused="animationsPaused || previewOpen"/>
          <div class="pm-probe-footer">
            <button type="button" class="pm-motion-toggle" @click="animationsPaused = !animationsPaused">
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                <path :d="animationsPaused ? 'M5 3l8 5-8 5z' : 'M4 3h3v10H4zM9 3h3v10H9z'" fill="currentColor"/>
              </svg>
              {{ animationsPaused ? copy.resumeMotion : copy.pauseMotion }}
            </button>
          </div>
        </div>
      </div>
    </section>

    <section id="workflow" class="pm-wrap pm-section" aria-labelledby="pm-workflow-title">
      <h2 id="pm-workflow-title">{{ copy.workflow }}</h2>
      <ol class="pm-workflow-grid">
        <li v-for="(step, index) in copy.workflowSteps" :key="step.title">
          <div class="pm-workflow-art">
            <img :src="imageBase + step.image" :alt="step.alt" :width="step.width" :height="step.height"
              :style="{ aspectRatio: step.width + ' / ' + step.height }" loading="lazy">
          </div>
          <div class="pm-step">
            <span class="pm-step-number" aria-hidden="true">{{ index + 1 }}</span>
            <div>
              <h3>{{ step.title }}</h3>
              <p>{{ step.body }}</p>
            </div>
          </div>
        </li>
      </ol>
      <p class="pm-workflow-extra">{{ copy.workflowExtra[0] }}<code>.pixelsmeasure</code>{{ copy.workflowExtra[1] }}</p>
      <article class="pm-live-workflow">
        <div class="pm-live-copy">
          <h3>{{ copy.live.title }}</h3>
          <p>{{ copy.live.body }}</p>
          <p class="pm-note">{{ copy.live.permission }}</p>
        </div>
        <div class="pm-live-media">
          <img :src="imageBase + 'live-menu.jpg'" :alt="copy.live.alt" width="310" height="166" loading="lazy">
        </div>
      </article>
    </section>

    <section id="tools" class="pm-tools" aria-labelledby="pm-tools-title">
      <div class="pm-wrap pm-section">
        <header class="pm-tools-heading">
          <h2 id="pm-tools-title">{{ copy.tools }}</h2>
          <p>{{ copy.toolsIntro }}</p>
          <button type="button" class="pm-motion-toggle" @click="animationsPaused = !animationsPaused">
            {{ animationsPaused ? copy.resumeMotion : copy.pauseMotion }}
          </button>
          <nav class="pm-tools-toc" :aria-label="copy.tools">
            <a v-for="tool in tools" :key="tool.mode"
              :href="'#' + tool.id"
              :class="{ 'is-active': activeTool === tool.mode }">
              <span class="pm-toc-dot" aria-hidden="true"></span>
              <span>{{ tool.title }}</span>
            </a>
          </nav>
        </header>
        <div class="pm-tools-grid">
          <article v-for="tool in tools" :key="tool.mode" :id="tool.id"
            :data-tool="tool.mode"
            class="pm-measurement" :class="{ 'pm-measurement-spacing': tool.mode === 'spacing' }">
            <template v-if="tool.modes">
              <h3>{{ tool.title }}</h3>
              <div class="pm-object-modes">
                <section v-for="mode in tool.modes" :id="mode.id" :key="mode.id" class="pm-object-mode">
                  <h4>{{ mode.title }}</h4>
                  <p>{{ mode.body }}</p>
                  <div class="pm-measurement-art pm-object-stage">
                    <measurement-artwork :mode="mode.mode" :label="mode.alt || mode.title"
                      :paused="animationsPaused || previewOpen"/>
                  </div>
                </section>
              </div>
            </template>
            <template v-else>
              <div class="pm-measurement-copy">
                <h3>{{ tool.title }}</h3>
                <dl v-if="tool.mode === 'spacing'" class="pm-spacing-platforms">
                  <div>
                    <dt>Mac</dt>
                    <dd>{{ creative.mac }}</dd>
                  </div>
                  <div>
                    <dt>iPhone &amp; iPad</dt>
                    <dd>{{ creative.touch }}</dd>
                  </div>
                </dl>
                <p v-else>{{ tool.body }}</p>
              </div>
              <div class="pm-measurement-art pm-measurement-stage">
                <measurement-artwork :mode="tool.mode === 'spacing' ? 'spacing-preview' : tool.mode"
                  :label="tool.alt || tool.title"
                  :tolerance-label="copy.tolerance" :paused="animationsPaused || previewOpen"/>
              </div>
            </template>
          </article>
        </div>
      </div>
    </section>

    <section id="download" class="pm-download" aria-labelledby="pm-download-title">
      <div class="pm-wrap pm-download-inner">
        <div class="pm-download-copy">
          <h2 id="pm-download-title">{{ copy.download }}</h2>
          <p>{{ copy.requirements }}</p>
        </div>
        <a class="pm-store pm-download-store" :href="storeURL">
          <img :src="storeBadge" :alt="copy.store" :width="storeBadgeWidth" height="40">
        </a>
        <dl class="pm-plans">
          <div v-for="(plan, index) in copy.plans" :key="plan.name" :class="{ 'pm-plan-pro': index === 1 }">
            <dt>{{ plan.name }}</dt>
            <dd>
              <strong class="pm-plan-limit">{{ plan.limit }}</strong>
              <span class="pm-plan-scope">{{ copy.planScope }}</span>
              <ul>
                <li v-for="feature in plan.features" :key="feature">
                  <svg class="pm-plan-check" viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
                    <path d="M3.5 8.5 6.5 11.5 12.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <span>{{ feature }}</span>
                </li>
              </ul>
              <span v-if="plan.note" class="pm-plan-note">{{ plan.note }}</span>
            </dd>
          </div>
        </dl>
      </div>
    </section>

    <dialog ref="preview" class="pm-preview" aria-labelledby="pm-preview-title" @close="previewOpen = false">
      <div class="pm-preview-bar">
        <h2 id="pm-preview-title">{{ copy.previewTitle }}</h2>
        <button type="button" :aria-label="copy.closePreview" autofocus @click="$refs.preview.close()">
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path d="m5 5 10 10M15 5 5 15" fill="none" stroke="currentColor" stroke-width="1.5"/>
          </svg>
        </button>
      </div>
      <video v-if="previewOpen" :src="previewURL" :aria-label="copy.previewDescription"
        controls autoplay playsinline>
        <a :href="previewURL">{{ copy.watchPreview }}</a>
      </video>
    </dialog>
  </div>
</template>

<script>
import MeasurementArtwork from "../components/MeasurementArtwork.vue";
import { copyFor, imageBase, storeURL } from "../landing-copy";
import creativeCopy from "../locales/creative";
import { measurementTools } from "../locales/geometry";
import { defaultLocale } from "../site-locales";

export default {
  name: "Homepage",
  components: { MeasurementArtwork },
  data: () => ({
    animationsPaused: false,
    previewOpen: false,
    activeTool: null,
    imageBase,
    previewURL: imageBase + "site-demo.mp4?v=5.2",
    storeURL
  }),
  computed: {
    copy() {
      return copyFor(this.$i18n.locale);
    },
    creative() {
      return creativeCopy[this.$i18n.locale] || creativeCopy[defaultLocale];
    },
    tools() {
      return measurementTools(this.$i18n.locale, this.copy.measurements, this.creative);
    },
    storeBadge() {
      return process.env.BASE_URL + "img/app-store/" + this.$i18n.locale + ".svg";
    },
    storeBadgeWidth() {
      const widths = { "zh-Hans": 109, "zh-Hant": 109, ja: 109, "fr-FR": 127, ko: 130 };
      return widths[this.$i18n.locale] || 120;
    }
  },
  mounted() {
    window.addEventListener("scroll", this.scheduleToolSpy, { passive: true });
    window.addEventListener("resize", this.scheduleToolSpy, { passive: true });
    this.$nextTick(this.updateActiveTool);
  },
  beforeDestroy() {
    window.removeEventListener("scroll", this.scheduleToolSpy);
    window.removeEventListener("resize", this.scheduleToolSpy);
    if (this.toolSpyFrame) cancelAnimationFrame(this.toolSpyFrame);
  },
  methods: {
    scheduleToolSpy() {
      if (this.toolSpyFrame) return;
      this.toolSpyFrame = requestAnimationFrame(() => {
        this.toolSpyFrame = null;
        this.updateActiveTool();
      });
    },
    updateActiveTool() {
      if (!this.$el) return;
      const cards = this.$el.querySelectorAll(".pm-measurement[data-tool]");
      if (!cards.length) return;
      const probeY = window.innerHeight * 0.45;
      let active = cards[0].dataset.tool;
      cards.forEach(card => {
        if (card.getBoundingClientRect().top <= probeY) {
          active = card.dataset.tool;
        }
      });
      this.activeTool = active;
    },
    openPreview() {
      this.$refs.preview.showModal();
      this.previewOpen = true;
    }
  }
};
</script>
