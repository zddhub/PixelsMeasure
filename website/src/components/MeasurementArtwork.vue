<template>
  <svg class="pm-demo-canvas"
    :class="{ 'pm-demo-running': running && !paused && !pointer, 'pm-demo-live': pointer }"
    :viewBox="artworkViewBox"
    role="img" :aria-label="artworkLabel">
    <g v-if="mode === 'spacing'">
      <g v-for="swatch in swatches" :key="swatch.name"
        :transform="'translate(' + swatch.x + ' ' + swatch.y + ')'">
        <rect x="-6" y="-6" width="174" height="150" rx="16" fill="#fff" stroke="#e5e9f2"/>
        <rect :width="swatch.width" :height="swatch.height" :rx="swatch.radius" :fill="swatch.color"/>
      </g>
      <g v-if="!probePoint">
        <path class="pm-red-line" :d="gapPath" fill="none"/>
        <g class="pm-red-tag" :transform="gapLabelTransform">
          <rect width="44" height="20" rx="10"/>
          <text x="22" y="10">{{ gapLabel }}</text>
        </g>
      </g>
      <g v-if="liveReading" class="pm-active-probe" aria-hidden="true">
        <path class="pm-red-line" :d="liveReading.lines" fill="none"/>
        <g class="pm-red-tag" :transform="liveReading.labelTransform">
          <rect :width="liveReading.labelWidth" height="20" rx="10"/>
          <text :x="liveReading.labelWidth / 2" y="10">{{ liveReading.label }}</text>
        </g>
        <image :href="cursorImage" :x="probePoint.x - 11" :y="probePoint.y - 11" width="24" height="24"/>
      </g>
      <!-- Keep the displayed lettering above any probe strokes. -->
      <g v-for="swatch in swatches" :key="swatch.name + '-label'" ref="swatchLabels"
        :transform="'translate(' + swatch.x + ' ' + swatch.y + ')'">
        <text x="3" :y="swatchNameBaseline" :style="{ fontSize: swatchNameSize + 'px' }" class="pm-canvas-name">{{ swatch.name }}</text>
        <text x="3" :y="swatchHexBaseline" :style="{ fontSize: swatchHexSize + 'px' }" class="pm-canvas-meta">{{ swatch.color }}</text>
      </g>
    </g>

    <g v-else-if="isObjectExample">
      <rect v-bind="objectBounds" :rx="objectRadius" fill="#b9ebd6"/>
      <rect class="pm-object-selection pm-red-line" v-bind="objectSelection.bounds" :rx="objectSelection.radius"
        fill="var(--pm-probe-color)" :fill-opacity="objectSelection.fillOpacity"
        :stroke-dasharray="objectSelection.dashes" :stroke-dashoffset="objectSelection.dashOffset"/>
      <image v-if="objectSelection.dragging" :href="cursorImage" :x="objectSelection.cursor.x - 11"
        :y="objectSelection.cursor.y - 11" width="24" height="24"/>
      <g v-if="objectSelection.resolved" class="pm-red-tag" transform="translate(320 120)">
        <rect :x="-objectLabelWidth / 2" y="-10" :width="objectLabelWidth" height="20" rx="10"/>
        <text>{{ readout }}</text>
      </g>
    </g>

    <g v-else-if="mode === 'spacing-preview'">
      <rect x="24" y="26" width="312" height="148" class="pm-demo-interface"/>
      <rect x="80" y="72" width="88" height="68" fill="#b9ebd6"/>
      <rect x="232" y="72" width="88" height="68" fill="#c6d2ff"/>
      <g class="pm-spacing-annotation">
        <rect x="80" y="72" width="88" height="68"/>
        <rect x="232" y="72" width="88" height="68"/>
      </g>
      <rect x="80" y="72" width="88" height="68" class="pm-spacing-target" stroke-dasharray="4.5 4.5"/>
      <path class="pm-spacing-handles" d="M76.5 68.5h7v7h-7z M164.5 68.5h7v7h-7z M76.5 136.5h7v7h-7z M164.5 136.5h7v7h-7z"/>
      <g class="pm-spacing-layer-gap">
        <path class="pm-red-line" :d="layerGap" fill="none"/>
        <g class="pm-red-tag" transform="translate(200 79)">
          <rect x="-22" y="-10" width="44" height="20" rx="10"/>
          <text>64 px</text>
        </g>
      </g>
      <g class="pm-spacing-edge-gap">
        <path class="pm-red-line" :d="edgeGap" fill="none"/>
        <g class="pm-red-tag" transform="translate(52 79)">
          <rect x="-22" y="-10" width="44" height="20" rx="10"/>
          <text>56 px</text>
        </g>
      </g>
      <g class="pm-spacing-pointer">
        <g class="pm-spacing-mouse">
          <path d="M0 0l1 15 4-4 3 6 3-1.5-3-6 6-.5z" fill="#172b4d" stroke="#fff" stroke-linejoin="round"/>
          <text class="pm-spacing-option" x="17" y="18">⌥</text>
        </g>
        <circle class="pm-spacing-touch" r="12" fill="#fff" fill-opacity=".6" stroke="#172b4d" stroke-opacity=".65"/>
      </g>
    </g>

    <g v-else-if="mode === 'line'">
      <rect x="174" y="22" width="292" height="192" rx="16" class="pm-demo-interface"/>
      <path d="M218 52v138M418 52v138M194 172h252M194 92h252" class="pm-demo-gridline"/>
      <path d="M218 172L418 92V172Z" fill="#b9ebd6" stroke="#538a73" stroke-width="1.25"/>
      <line v-if="lineDrawing.progress" class="pm-red-line" x1="218" y1="172" :x2="lineDrawing.x" :y2="lineDrawing.y"/>
      <template v-if="lineDrawing.aiming">
        <circle v-if="demoTime >= 300" class="pm-measure-point" cx="218" cy="172" r="3.5"/>
        <circle v-if="demoTime < 300 || lineDrawing.progress" class="pm-aim-point"
          :cx="lineDrawing.x" :cy="lineDrawing.y" r="6.25"/>
      </template>
      <g v-if="lineDrawing.progress >= .6" class="pm-red-tag" :transform="lineDrawing.labelTransform">
        <rect x="-25" y="-10" width="50" height="20" rx="10"/>
        <text>{{ lineDrawing.label }}</text>
      </g>
    </g>

    <g v-else-if="mode === 'angle'">
      <rect x="174" y="22" width="292" height="192" rx="16" class="pm-demo-interface"/>
      <path d="M252 44v146M200 158h244" class="pm-demo-gridline"/>
      <path d="M420 158H252L304 68Z" fill="#c6d2ff" stroke="#6f83b5" stroke-width="1.25"/>
      <circle class="pm-aim-point pm-angle-aim-first" cx="420" cy="158" r="6.25"/>
      <circle class="pm-measure-point pm-angle-first" cx="420" cy="158" r="3.5"/>
      <circle class="pm-aim-point pm-angle-aim-vertex" cx="252" cy="158" r="6.25"/>
      <circle class="pm-measure-point pm-angle-vertex" cx="252" cy="158" r="3.5"/>
      <circle class="pm-aim-point pm-angle-aim-last" cx="304" cy="68" r="6.25"/>
      <path class="pm-red-line pm-angle-first-leg" d="M420 158H252"/>
      <g class="pm-angle-result">
        <path class="pm-red-line" d="M252 158L304 68M270 158A18 18 0 0 0 261 142.4" fill="none"/>
        <g class="pm-red-tag" transform="translate(261.75 167.75)">
          <rect width="36" height="20" rx="10"/>
          <text x="18" y="10">{{ readout }}</text>
        </g>
      </g>
    </g>

    <g v-else-if="mode === 'guides'">
      <rect x="169" y="15" width="302" height="200" rx="17" class="pm-demo-interface"/>
      <defs>
        <linearGradient id="pm-cover-shade" x1="0%" x2="0%" y1="0%" y2="100%">
          <stop offset="42%" stop-color="#071a28" stop-opacity="0"/>
          <stop offset="100%" stop-color="#071a28" stop-opacity=".9"/>
        </linearGradient>
      </defs>
      <g transform="translate(212 30)">
        <image :href="namtsoCoverImage" width="216" height="124" preserveAspectRatio="xMidYMid slice"/>
        <rect width="216" height="124" fill="url(#pm-cover-shade)"/>
        <text x="14" y="107" class="pm-cover-title">Along the coast</text>
        <rect y="135" width="213" height="35" rx="6" class="pm-demo-subcard"/>
        <text x="10" y="157" class="pm-canvas-meta">The weekend itinerary</text>
      </g>
      <path :d="'M' + guideLeft + ' 15v200'" class="pm-blue-line" fill="none"/>
      <path v-if="guideRight" :d="'M' + guideRight + ' 15v200'" class="pm-blue-line" fill="none"/>
      <path v-if="guideCursor" :transform="'translate(' + guideCursor + ' 86)'"
        d="M0 0l1 15 4-4 3 6 3-1.5-3-6 6-.5z" fill="#172b4d" stroke="#fff" stroke-linejoin="round"/>
      <g v-if="guideRight" class="pm-blue-tag" :transform="'translate(' + (guideLeft + guideRight) / 2 + ' 187)'">
        <rect x="-26" y="-10" width="52" height="20" rx="4"/>
        <text>{{ Math.round(guideRight - guideLeft) }} px</text>
      </g>
    </g>

    <g v-else-if="mode === 'cross'">
      <rect x="171" y="15" width="298" height="210" rx="16" class="pm-demo-interface"/>
      <path d="M171 48h298" class="pm-demo-divider"/>
      <circle cx="189" cy="31" r="3" class="pm-demo-dot"/>
      <circle cx="200" cy="31" r="3" class="pm-demo-dot"/>
      <circle cx="211" cy="31" r="3" class="pm-demo-dot"/>
      <g v-for="(option, index) in paymentOptions" :key="option.name" :transform="option.position">
        <rect width="119" height="61" rx="8" class="pm-demo-subcard"/>
        <circle :cx="index === 2 ? 20 : 15" :cy="index === 1 ? 26 : 21" r="5" class="pm-demo-radio"/>
        <text x="32" :y="index === 1 ? 30 : 25" class="pm-canvas-meta">{{ option.name }}</text>
        <path d="M15 43h61" class="pm-demo-bar" stroke-width="4" stroke-linecap="round"/>
      </g>
      <path class="pm-red-line" :d="'M' + crossPoint.x + ' 15v210M171 ' + crossPoint.y + 'h298'"/>
      <g class="pm-red-tag" :transform="'translate(' + (crossPoint.x + 9.75) + ' ' + (crossPoint.y + 9.75) + ')'">
        <rect width="76" height="20" rx="10"/>
        <text x="38" y="10">{{ crossReadout }}</text>
      </g>
      <image :href="cursorImage" :x="crossPoint.x - 11" :y="crossPoint.y - 11" width="24" height="24"/>
    </g>

    <g v-else>
      <!-- A half-scale layout represents the storyboard's 480-pixel dialog. -->
      <rect x="200" y="28" width="240" height="172" rx="14" class="pm-demo-interface"/>
      <path d="M200 61h240" class="pm-demo-divider"/>
      <path d="M272 61v139h-58a14 14 0 0 1-14-14V61z" class="pm-demo-sidebar"/>
      <path d="M272 61v139" class="pm-demo-divider"/>
      <text x="214" y="49" class="pm-canvas-name">Export</text>
      <text x="288" y="86" class="pm-canvas-meta">Format</text>
      <rect x="288" y="94" width="135" height="25" rx="6" class="pm-demo-subcard"/>
      <text x="296" y="111" class="pm-canvas-meta">PNG</text>
      <g class="pm-tolerance-low">
        <path class="pm-red-line pm-probe-line" :d="toleranceLow"/>
        <g class="pm-red-tag" transform="translate(356 144)">
          <rect x="-26" y="-10" width="52" height="20" rx="10"/>
          <text>336 px</text>
        </g>
        <g transform="translate(200 207)">
          <rect width="128" height="22" rx="11" class="pm-demo-pill-low"/>
          <circle cx="14" cy="11" r="3.5" fill="var(--pm-probe-color)"/>
          <text x="24" y="15" class="pm-canvas-meta pm-tolerance-badge-text">{{ toleranceLabel }}: 8</text>
        </g>
      </g>
      <g class="pm-tolerance-high">
        <path class="pm-red-line pm-probe-line" :d="toleranceHigh"/>
        <g class="pm-red-tag" transform="translate(320 144)">
          <rect x="-26" y="-10" width="52" height="20" rx="10"/>
          <text>480 px</text>
        </g>
        <g transform="translate(200 207)">
          <rect width="134" height="22" rx="11" class="pm-demo-pill-high"/>
          <circle cx="14" cy="11" r="3.5" fill="var(--pm-blue)"/>
          <text x="24" y="15" class="pm-canvas-meta pm-tolerance-badge-text">{{ toleranceLabel }}: 32</text>
        </g>
      </g>
      <image :href="cursorImage" x="281" y="133" width="24" height="24"/>
    </g>
  </svg>
</template>

<script>
import { formatLabel, measureTextEdges, probeAt, probePath, roundedBoundsAt } from "../measurement-probe";
import { buildTextMask } from "../probe-text-mask";
import namtsoCoverImage from "../assets/namtso-cover.jpg";

const canvas = { x: 0, y: 0, width: 640, height: 250 };
const swatches = [
  { name: "Mint", color: "#BFF0DE" },
  { name: "Bubblegum", color: "#FFC7E1" },
  { name: "Peach", color: "#FFDCA3" }
].map((swatch, index) => ({
  ...swatch,
  x: 47 + index * 192,
  y: 26,
  width: 162,
  height: 94,
  radius: 10
}));
const cards = swatches.map(({ x, y }) => ({ x: x - 6, y: y - 6, width: 174, height: 150, radius: 16 }));
const gapLeft = cards[0].x + cards[0].width;
const gapRight = cards[1].x;
const gapCenter = (gapLeft + gapRight) / 2;
const gapPoint = { x: gapCenter, y: 100 };
const gapEdges = { left: gapLeft, right: gapRight };
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const demoStops = [
  { time: 300, x: gapCenter, y: 100 },
  { time: 1050, x: 110, y: 72 },
  { time: 2750, x: 110, y: 72 },
  { time: 3650, x: 335, y: 80 },
  { time: 4500, x: 335, y: 80 },
  { time: 4850, x: 335, y: 131 },
  { time: 5850, x: 335, y: 131 },
  { time: 6800, x: 515, y: 68 },
  { time: 7900, x: 515, y: 68 },
  { time: 8700, x: 515, y: 210 },
  { time: 9850, x: 515, y: 210 },
  { time: 11000, x: gapCenter, y: 100 }
];
const demoDuration = 11800;
const crossRest = { x: 208, y: 85 };
const crossStops = [
  { time: 0, x: 179, y: 30 },
  { time: 400, x: 179, y: 30 },
  { time: 1050, x: 208, y: 30 },
  { time: 1720, ...crossRest },
  { time: 4000, ...crossRest }
];
const motionDurations = { spacing: demoDuration, line: 3800, cross: 4000, guides: 4600, object: 4000, shape: 4000 };
function pointOnPath(stops, time) {
  const nextIndex = stops.findIndex(stop => stop.time > time);
  if (nextIndex <= 0) return null;

  const from = stops[nextIndex - 1], to = stops[nextIndex];
  const progress = (time - from.time) / (to.time - from.time);
  const eased = (1 - Math.cos(progress * Math.PI)) / 2;
  return { x: from.x + (to.x - from.x) * eased, y: from.y + (to.y - from.y) * eased };
}
function horizontalProbe(left, right, y) {
  return probePath({ y }, { left, right }, "horizontal");
}

const objectBounds = { x: 240, y: 72, width: 160, height: 96 };
const objectRadius = 26;
const objectSelectionMargin = 16;
const objectSize = `${objectBounds.width} × ${objectBounds.height} px`;
const geometryReadouts = {
  line: "215 px",
  angle: "60°",
  object: objectSize,
  shape: `${objectSize} · R ${objectRadius} px`
};

export default {
  props: {
    mode: { type: String, required: true },
    label: { type: String, required: true },
    paused: Boolean,
    toleranceLabel: { type: String, default: "" }
  },
  data: () => ({
    running: false,
    pointer: null,
    demoTime: 0,
    reduceMotion: false,
    labelScale: 1,
    spacingBounds: canvas,
    panelBounds: canvas,
    labelObstacles: [],
    textMask: null,
    footerDivider: null,
    cursorImage: process.env.BASE_URL + "img/v5/probe-crosshair.png",
    swatches,
    gapLabel: formatLabel(gapEdges, "horizontal"),
    layerGap: horizontalProbe(168, 232, 106),
    edgeGap: horizontalProbe(24, 80, 106),
    toleranceLow: horizontalProbe(272, 440, 144),
    toleranceHigh: horizontalProbe(200, 440, 144),
    objectBounds,
    objectRadius,
    namtsoCoverImage,
    paymentOptions: [
      { name: "Card", position: "translate(193 64)" },
      { name: "PayPal", position: "translate(328 64)" },
      { name: "Apple Pay", position: "translate(193 141)" },
      { name: "Debit", position: "translate(328 141)" }
    ]
  }),
  computed: {
    isObjectExample() {
      return this.mode === "object" || this.mode === "shape";
    },
    objectLabelWidth() {
      return this.mode === "shape" ? 138 : 84;
    },
    objectSelection() {
      const time = this.autoplayMeasurement ? this.demoTime : motionDurations[this.mode];
      const release = 1160;
      const drag = clamp((time - 140) / 780, 0, 1);
      const fit = 1 - (1 - clamp((time - release) / 420, 0, 1)) ** 3;
      // The app keeps the outline dashed while fitting, then closes the gaps in place.
      const solid = clamp((fit - .7) / .3, 0, 1);
      const margin = objectSelectionMargin * (1 - fit);
      const bounds = {
        x: objectBounds.x - margin,
        y: objectBounds.y - margin,
        width: (objectBounds.width + 2 * margin) * drag,
        height: (objectBounds.height + 2 * margin) * drag
      };
      return {
        bounds,
        radius: this.mode === "shape" ? objectRadius * fit : 0,
        fillOpacity: this.mode === "object" ? .2 * solid : 0,
        dashes: fit === 1 ? null : `${4.5 * (1 + solid)} ${4.5 * (1 - solid)}`,
        dashOffset: fit === 1 ? null : -(time % 200) / 200 * 9,
        resolved: fit === 1,
        dragging: time >= 100 && time < release,
        cursor: { x: bounds.x + bounds.width, y: bounds.y + bounds.height }
      };
    },
    readout() {
      return geometryReadouts[this.mode];
    },
    artworkLabel() {
      return this.readout ? `${this.label} · ${this.readout}` : this.label;
    },
    artworkViewBox() {
      if (this.isObjectExample) return "208 40 224 160";
      if (this.mode === "spacing-preview") return "0 0 360 200";
      if (this.mode !== "spacing") return "156 0 328 240";

      const { x, y, width, height } = this.spacingBounds;
      return `${x} ${y} ${width} ${height}`;
    },
    swatchNameSize() {
      return Math.min(26, Math.max(15, 11 * this.labelScale));
    },
    swatchHexSize() {
      return Math.min(24, Math.max(12, 10 * this.labelScale));
    },
    swatchNameBaseline() {
      return Math.min(121, 136 - this.swatchHexSize);
    },
    swatchHexBaseline() {
      return this.swatchHexSize > 12 ? 141 : 136;
    },
    gapPath() {
      return probePath(gapPoint, gapEdges, "horizontal", 8 * this.labelScale);
    },
    gapLabelTransform() {
      return `translate(${gapCenter - 22 * this.labelScale} ${gapPoint.y - 37 * this.labelScale}) scale(${this.labelScale})`;
    },
    autoplayMeasurement() {
      return Boolean(motionDurations[this.mode]) && this.running && !this.paused && !this.pointer && !this.reduceMotion;
    },
    probePoint() {
      return this.pointer || (this.autoplayMeasurement ? pointOnPath(demoStops, this.demoTime) : null);
    },
    crossPoint() {
      return (this.autoplayMeasurement && pointOnPath(crossStops, this.demoTime)) || crossRest;
    },
    crossReadout() {
      const { x, y } = this.crossPoint;
      return `(${Math.round(x - 171)}, ${Math.round(y - 15)}) px`;
    },
    lineDrawing() {
      const progress = this.autoplayMeasurement ? clamp((this.demoTime - 530) / 1020, 0, 1) : 1;
      const dx = 200 * progress, dy = -80 * progress;
      return {
        progress, x: 218 + dx, y: 172 + dy,
        aiming: progress < 1,
        label: `${Math.round(Math.hypot(dx, dy))} px`,
        labelTransform: `translate(${218 + dx / 2} ${172 + dy / 2})`
      };
    },
    guideLeft() {
      if (!this.autoplayMeasurement) return 212;
      const x = 172 + clamp((this.demoTime - 150) / 930, 0, 1) * 40;
      return x >= 208 ? 212 : x;
    },
    guideRight() {
      if (!this.autoplayMeasurement) return 428;
      if (this.demoTime < 1250) return null;
      const x = 360 + clamp((this.demoTime - 1250) / 930, 0, 1) * 68;
      return x >= 424 ? 428 : x;
    },
    guideCursor() {
      if (!this.autoplayMeasurement || this.demoTime > 2230) return null;
      return this.guideRight || this.guideLeft;
    },
    liveReading() {
      const point = this.probePoint;
      if (!point) return null;

      const { x, y } = point;
      const cardIndex = cards.findIndex(card => roundedBoundsAt(point, card));
      let edges;
      if (cardIndex < 0) {
        edges = probeAt(point, this.footerDivider ? [...cards, this.footerDivider] : cards, this.panelBounds);
      } else {
        const swatch = swatches[cardIndex];
        edges = roundedBoundsAt(point, swatch) || probeAt(point, [swatch], cards[cardIndex]);
      }
      if (!edges) return null;

      edges = measureTextEdges(point, edges, this.textMask);
      const label = formatLabel(edges, "both");
      const textWidth = this.labelContext ? this.labelContext.measureText(label).width : label.length * 7;
      const labelWidth = Math.ceil(textWidth) + 14;
      const scale = this.labelScale;
      const width = labelWidth * scale;
      const height = 20 * scale;
      const clearance = 9.75 * scale;
      const { x: minX, y: minY, width: panelWidth, height: panelHeight } = this.panelBounds;
      const maxX = minX + panelWidth - width;
      const maxY = minY + panelHeight - height;
      const right = x + clearance, left = x - clearance - width;
      const below = y + clearance, above = y - clearance - height;
      const candidates = [[right, below], [left, below], [right, above], [left, above]];
      const position = candidates.find(([cx, cy]) => cx >= minX && cx <= maxX && cy >= minY && cy <= maxY
        && this.labelObstacles.every(bounds => cx + width <= bounds.x || cx >= bounds.x + bounds.width
          || cy + height <= bounds.y || cy >= bounds.y + bounds.height));
      const [labelX, labelY] = position || [clamp(right, minX, maxX), clamp(below, minY, maxY)];

      return {
        lines: probePath(point, edges, "both", 8 * scale),
        labelTransform: `translate(${labelX} ${labelY}) scale(${scale})`,
        labelWidth,
        label
      };
    }
  },
  watch: {
    label() {
      if (this.spacingPanel) this.$nextTick(this.updateSpacingLayout);
    },
    paused() {
      if (this.spacingPanel) this.$nextTick(this.updateLabelObstacles);
    },
    autoplayMeasurement(playing) {
      cancelAnimationFrame(this.spacingFrame);
      this.demoTime = 0;
      if (!playing) return;

      let start;
      const animate = timestamp => {
        if (start === undefined) start = timestamp;
        this.demoTime = (timestamp - start) % motionDurations[this.mode];
        this.spacingFrame = requestAnimationFrame(animate);
      };
      this.spacingFrame = requestAnimationFrame(animate);
    }
  },
  methods: {
    updateSpacingLayout() {
      const { left, top, width, height } = this.$el.getBoundingClientRect();
      if (width <= 0) return;

      this.labelScale = canvas.width / width;
      this.spacingBounds = {
        ...canvas,
        y: -this.spacingStage.offsetTop * this.labelScale,
        height: height * this.labelScale
      };
      const panel = this.spacingPanel.getBoundingClientRect();
      const style = getComputedStyle(this.spacingPanel);
      this.panelBounds = {
        x: (panel.left - left) * this.labelScale,
        y: this.spacingBounds.y + (panel.top - top) * this.labelScale,
        width: panel.width * this.labelScale,
        height: panel.height * this.labelScale,
        radius: parseFloat(style.borderTopLeftRadius) * this.labelScale
      };
      this.$nextTick(() => {
        if (!this.$el.isConnected) return;
        this.updateLabelObstacles();
      });
    },
    updateLabelObstacles() {
      if (!this.$el.isConnected) return;
      const matrix = this.$el.getScreenCTM();
      if (!matrix) return;

      const inverse = matrix.inverse();
      const range = document.createRange();
      const nodes = this.spacingPanel.querySelectorAll(".pm-probe-heading h2, .pm-probe-heading span, .pm-motion-toggle");
      const textAndControls = Array.from(nodes).flatMap(node => {
        range.selectNodeContents(node);
        const rects = node.tagName === "BUTTON" ? node.getClientRects() : range.getClientRects();
        return Array.from(rects, rect => {
          const { x, y } = new DOMPoint(rect.left, rect.top).matrixTransform(inverse);
          return { x, y, width: rect.width * this.labelScale, height: rect.height * this.labelScale, radius: 0 };
        }).filter(rect => rect.width > 0 && rect.height > 0);
      });
      const dividerHeight = parseFloat(getComputedStyle(this.spacingPanel.querySelector(".pm-probe-footer")).borderTopWidth);
      this.footerDivider = dividerHeight > 0
        ? { x: 0, y: canvas.height, width: canvas.width, height: dividerHeight * this.labelScale }
        : null;
      const svgLabels = this.$refs.swatchLabels.map((group, index) => ({ ...this.swatches[index], group }));
      const swatchText = svgLabels.flatMap(({ x, y, group }) => Array.from(group.querySelectorAll("text"), text => {
        const box = text.getBBox();
        return { x: x + box.x, y: y + box.y, width: box.width, height: box.height };
      }));
      this.labelObstacles = [...textAndControls, ...swatchText];
      if (this.footerDivider) this.labelObstacles.push(this.footerDivider);
      this.textMask = buildTextMask(svgLabels, nodes, this.spacingBounds, inverse, this.labelScale);
    },
    updateMotionPreference(event) {
      this.reduceMotion = event.matches;
    },
    moveProbe(event) {
      if (event.pointerType === "mouse" || event.pointerId === this.probeContact) this.updateProbe(event);
    },
    beginProbeContact(event) {
      if (event.pointerType === "mouse" || !event.isPrimary || event.target !== this.spacingStage) return;
      this.probeContact = event.pointerId;
      this.spacingStage.setPointerCapture(event.pointerId);
      this.updateProbe(event);
    },
    endProbeContact(event) {
      if (event.pointerId !== this.probeContact) return;
      if (event.type === "pointerup") this.updateProbe(event);
      else this.pointer = null;
      this.probeContact = null;
    },
    leaveProbe(event) {
      if (event.pointerType === "mouse") this.pointer = null;
    },
    updateProbe(event) {
      if (this.mode !== "spacing") return;

      const matrix = this.$el.getScreenCTM();
      if (!matrix) return;

      const point = this.$el.createSVGPoint();
      point.x = event.clientX;
      point.y = event.clientY;
      const { x, y } = point.matrixTransform(matrix.inverse());
      this.pointer = roundedBoundsAt({ x, y }, this.panelBounds) ? { x, y } : null;
    }
  },
  mounted() {
    if (this.mode === "spacing") {
      this.spacingPanel = this.$el.parentElement;
      this.spacingStage = this.spacingPanel.querySelector(".pm-probe-stage");
      this.labelContext = document.createElement("canvas").getContext("2d");
      if (this.labelContext) this.labelContext.font = '12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      this.pointerHandlers = {
        pointerenter: this.moveProbe,
        pointermove: this.moveProbe,
        pointerdown: this.beginProbeContact,
        pointerup: this.endProbeContact,
        pointerleave: this.leaveProbe,
        pointercancel: this.endProbeContact,
        lostpointercapture: this.endProbeContact
      };
      Object.entries(this.pointerHandlers).forEach(([event, handler]) => this.spacingPanel.addEventListener(event, handler));
      this.updateSpacingLayout();
      if (document.fonts) {
        document.fonts.ready.then(() => {
          if (this.$el.isConnected) this.updateSpacingLayout();
        });
      }
      if (window.ResizeObserver) {
        this.labelObserver = new ResizeObserver(this.updateSpacingLayout);
        this.labelObserver.observe(this.spacingPanel);
        this.labelObserver.observe(this.spacingStage);
      }
    }
    if (motionDurations[this.mode]) {
      this.motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
      this.updateMotionPreference(this.motionPreference);
      this.motionPreference.addEventListener("change", this.updateMotionPreference);
    }

    if (!window.IntersectionObserver) {
      this.running = true;
      return;
    }

    this.observer = new IntersectionObserver(([entry]) => {
      this.running = entry.isIntersecting && entry.intersectionRatio >= 0.35;
    }, { threshold: 0.35 });
    this.observer.observe(this.$el);
  },
  beforeDestroy() {
    if (this.observer) this.observer.disconnect();
    if (this.labelObserver) this.labelObserver.disconnect();
    if (this.spacingPanel) {
      Object.entries(this.pointerHandlers).forEach(([event, handler]) => this.spacingPanel.removeEventListener(event, handler));
    }
    if (this.motionPreference) {
      this.motionPreference.removeEventListener("change", this.updateMotionPreference);
      cancelAnimationFrame(this.spacingFrame);
    }
  }
};
</script>

<style src="../assets/measurement-motion.css"></style>
