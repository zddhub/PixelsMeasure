const { readFileSync } = require("fs");
const { join } = require("path");
const markdown = require("markdown-it")();
const appReleases = require("./app-releases");
const appReleaseHistory = require("./app-release-history");
const { landingCopy } = require("./src/landing-copy.js");
const { measurementTools } = require("./src/locales/geometry.js");
const creativeCopy = require("./src/locales/creative.js").default;
const { defaultLocale, localePath, siteLocales } = require("./src/site-locales.js");

const origin = "https://pixelsmeasure.com";
const homeURL = origin + "/";
const guidePath = "guide/";
const guideURL = new URL(guidePath, homeURL).href;
const changelogPath = "changelog/";
const changelogURL = homeURL + changelogPath;
const storeURL = "https://apps.apple.com/app/pixelsmeasure/id1638740542";
const repositoryURL = "https://github.com/zddhub/PixelsMeasure";
const title = "PixelsMeasure — Pixel ruler for Mac, iPhone, and iPad";
const summary = "PixelsMeasure is a pixel ruler for Mac, iPhone, and iPad. Measure widths, heights, gaps, and alignment in screenshots, photos, and mockups, or directly on the Mac screen.";
const systems = ["macOS 14 or later", "iOS 17 or later", "iPadOS 17 or later"];
const download = "Free to download with optional PixelsMeasure Pro purchases.";
const image = "img/v5/workflow-workshop-annotated.png";
const policies = [
  { path: "privacy/", source: "Privacy.md", label: "Privacy policy" },
  { path: "terms-of-service/", source: "tos.md", label: "Terms of service" }
];
const languages = siteLocales.map(({ tag, label }) => ({
  tag, label, path: localePath(tag), url: homeURL + localePath(tag)
}));

const sections = [
  {
    id: "platforms",
    heading: "Which devices does PixelsMeasure support?",
    answer: "Use PixelsMeasure on Mac with macOS 14 or later, iPhone with iOS 17 or later, or iPad with iPadOS 17 or later. Open screenshots, photos, and mockups on all three. Live screen measurement is a Mac feature."
  },
  {
    id: "live-measure",
    heading: "How do I measure my Mac screen?",
    answer: "Open Live Measure from the menu bar and move the Probe between edges to read gaps in pixels. Use Cross to check alignment and coordinates, and pin any measurement you want to keep. Choose Open as Document to continue editing the capture. Live Measure requires macOS Screen Recording permission, which you can manage in PixelsMeasure Settings under Live Mode. Measuring an image file works without that permission."
  },
  {
    id: "image-measurement",
    heading: "How do I measure a screenshot or mockup?",
    answer: "Open the image, move Probe between two edges, and pin the result. Zoom to inspect individual pixels or adjust edge detection tolerance if shadows or low contrast affect the reading. Use Object to measure visible bounds, or snap guides to edges to check alignment. Designers and developers can use these measurements to compare a shipped interface with a design."
  },
  {
    id: "lines-angles-and-shapes",
    heading: "How do I measure a diagonal, an angle, or an object’s shape?",
    answer: "In a document, choose Line and place two endpoints to measure length and inclination, or choose Angle and place three points to measure between two edges. Draw a selection around an object using Object. Choose Bounding Box to measure the width and height of its visible bounds, or Shape to measure corner radii, circle diameters, and polygon side lengths and interior angles. The included Object Measurement Examples show how to use Shape."
  },
  {
    id: "export",
    heading: "What can I save or export?",
    answer: "Save an editable .pixelsmeasure document with the original image and measurement layers. Store it in iCloud Drive to reopen it on Mac, iPhone, or iPad. Export an annotated PNG for a design review or bug report, or copy measurement values as CSS, JSON, or plain text."
  },
  {
    id: "spacing",
    heading: "How do I preview spacing or duplicate a measurement?",
    answer: "In a document, select a measurement. On Mac, hold Option while hovering over another measurement or an image edge to preview the spacing. On iPhone and iPad, touch and hold the target. To duplicate a measurement with live gap readouts, Option-drag it on Mac, or touch and hold it and then drag on iPhone or iPad."
  },
  {
    id: "free-and-pro",
    heading: "What is included in Free and Pro?",
    answer: "Starting in 5.2.1, Free includes Probe, Cross, Object (including Shape), Line, Angle, and snapping guides. Keep up to three measurements and three guides per document or Mac Live Mode session. Probe and Cross remain available after reaching the measurement limit. You can also save and share documents, crop and rotate images, and copy multiple document measurements at once. Pro unlocks unlimited measurements and guides, plus appearance customization. The App Store shows available purchases and prices for your region."
  },
  {
    id: "privacy",
    heading: "Where are images and measurements processed?",
    answer: "PixelsMeasure processes images and measurements on your device. Documents are saved to the location you choose. If that location is iCloud Drive, Apple handles the file sync. PixelsMeasure does not upload images or measurement documents to its own servers."
  }
];

const links = [
  { text: "Download PixelsMeasure on the App Store", url: storeURL },
  { text: "Changelog", url: changelogURL },
  ...policies.map(({ path, label }) => ({ text: label, url: homeURL + path })),
  { text: "Report an issue", url: repositoryURL + "/issues" },
  { text: "Email support", url: "mailto:pixelsmeasure@gmail.com" }
];

const software = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": homeURL + "#pixelsmeasure",
  name: "PixelsMeasure",
  description: summary,
  url: homeURL,
  image: homeURL + image,
  applicationCategory: "DeveloperApplication",
  operatingSystem: systems,
  downloadUrl: storeURL,
  sameAs: [storeURL],
  offers: {
    "@type": "Offer",
    price: 0,
    priceCurrency: "USD",
    url: storeURL,
    description: download
  },
  featureList: [
    "Live screen measurement on Mac",
    "Measure pixel dimensions, gaps, alignment, and coordinates in images",
    "Editable measurement layers and .pixelsmeasure documents",
    "Export annotated PNG and copy measurements as CSS, JSON, or plain text",
    "Object and area measurement and guide snapping"
  ]
};

const escapeHTML = value => value.replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);

function referenceHTML({ path, title, description, head = "", content, footer = "" }, base) {
  return `<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHTML(title)}</title>${description ? `\n  <meta name="description" content="${escapeHTML(description)}">` : ""}
  <link rel="canonical" href="${homeURL + path}">
  ${head}
  <link rel="icon" href="${base}favicon.ico">
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400..700&amp;display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${base}product-reference.css">
</head>
<body class="pm-reference">
  <header>
    <a class="pm-ref-brand" href="${base}">
      <img src="${base}img/v5/app-icon.png" alt="" width="28" height="28">
      <span>PixelsMeasure</span>
    </a>
    <a class="pm-ref-cta" href="${storeURL}">App Store</a>
  </header>
  <main>${content}</main>
  ${footer}
</body>
</html>
`;
}

function guideHTML(base) {
  const questionLinks = sections.map(({ id, heading }) =>
    `<li><a href="#${id}">${escapeHTML(heading)}</a></li>`
  ).join("\n");
  const answers = sections.map(({ id, heading, answer }) =>
    `<section aria-labelledby="${id}"><h2 id="${id}">${escapeHTML(heading)}</h2><p>${escapeHTML(answer)}</p></section>`
  ).join("\n");
  const resources = links.map(({ text, url }) =>
    `<li><a href="${escapeHTML(url.startsWith(homeURL) ? base + url.slice(homeURL.length) : url)}">${escapeHTML(text)}</a></li>`
  ).join("\n");
  return referenceHTML({
    path: guidePath,
    title: "PixelsMeasure Product Guide",
    description: "Learn how to measure your Mac screen, check pixel dimensions in screenshots, and save, export, or share your measurements with PixelsMeasure.",
    head: `<link rel="alternate" type="text/markdown" href="${base}${guidePath}index.md">
  <link rel="describedby" href="${base}llms.txt">`,
    content: `
    <h1>PixelsMeasure Product Guide</h1>
    <p class="pm-ref-lead">${escapeHTML(summary)}</p>
    <p><a href="${storeURL}">Download on the App Store</a>. ${escapeHTML(download)}</p>
    <nav class="pm-ref-toc" aria-label="On this page"><ul>${questionLinks}</ul></nav>
    ${answers}
  `,
    footer: `<footer>
    <nav aria-label="Downloads, policies, and support"><ul>${resources}</ul></nav>
  </footer>`
  }, base);
}

function guideMarkdown() {
  const answers = sections.map(({ heading, answer }) => `## ${heading}\n\n${answer}`);
  const resources = links.map(({ text, url }) => `- [${text}](${url})`);
  return [
    "# PixelsMeasure Product Guide",
    summary,
    `[Official product guide](${guideURL}) · [App Store](${storeURL}). ${download}`,
    ...answers,
    "## Download and support",
    resources.join("\n")
  ].join("\n\n") + "\n";
}

function policyHTML({ path, source }, base) {
  const content = readFileSync(join(__dirname, "..", source), "utf8");
  const title = content.match(/^# (.+)$/m)[1];
  return referenceHTML({ path, title, content: markdown.render(content) }, base);
}

function changelogHTML(base) {
  const versionLinks = appReleases.map(({ version }) =>
    `<li><a href="#v${escapeHTML(version)}">${escapeHTML(version)}</a></li>`
  ).join("\n");
  const releases = appReleases.map(({ version, title, notes }) => `<section aria-labelledby="v${escapeHTML(version)}">
      <h2 id="v${escapeHTML(version)}">${escapeHTML(version)} · ${escapeHTML(title)}</h2>
      <ul>${notes.map(note => `<li>${escapeHTML(note)}</li>`).join("\n")}</ul>
    </section>`).join("\n");
  const earlierReleases = appReleaseHistory.map(({ platform, source, releases }) => {
    const entries = releases.map(([version, date, summary]) => {
      const releaseDate = escapeHTML(date);
      const details = summary ? ` — ${escapeHTML(summary)}` : "";
      return `<li><strong>${escapeHTML(version)}</strong> · <time datetime="${releaseDate}">${releaseDate}</time>${details}</li>`;
    }).join("\n");
    return `<h3>${escapeHTML(platform)}</h3>
      <ul>${entries}</ul>
      <p><a href="${escapeHTML(source)}">${escapeHTML(platform)} version history on the App Store</a></p>`;
  }).join("\n");

  return referenceHTML({
    path: changelogPath,
    title: "PixelsMeasure Changelog",
    description: "See what’s new in PixelsMeasure for Mac, iPhone, and iPad.",
    content: `
    <h1>Changelog</h1>
    <nav class="pm-ref-toc" aria-label="Versions"><ul>
      ${versionLinks}
      <li><a href="#earlier-releases">Earlier releases</a></li>
    </ul></nav>
    ${releases}
    <section aria-labelledby="earlier-releases">
      <h2 id="earlier-releases">Earlier releases</h2>
      ${earlierReleases}
    </section>
  `,
    footer: `<footer><nav aria-label="More about PixelsMeasure"><ul>
      <li><a href="${base}${guidePath}">Product guide</a></li>
    </ul></nav></footer>`
  }, base);
}

function discoveryAssets(base) {
  const policyPages = policies.map(policy => [policy.path + "index.html", policyHTML(policy, base)]);
  const urls = [...languages.map(({ url }) => url), guideURL, changelogURL, ...policies.map(({ path }) => homeURL + path)];
  return {
    "robots.txt": `User-agent: *\nAllow: /\n\nUser-agent: OAI-SearchBot\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`,
    "sitemap.xml": `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  ${urls.map(url => `<url><loc>${url}</loc></url>`).join("\n  ")}\n</urlset>\n`,
    "llms.txt": `# PixelsMeasure

> ${summary}

${download}

## Product

- [Product guide (Markdown)](${guideURL}index.md): Platforms, measurement workflows, exports, Free and Pro, and privacy.
- [Product guide (HTML)](${guideURL}): The same facts on a page with links to individual answers.
- [Changelog](${changelogURL}): Release notes for recent versions of PixelsMeasure.
- [App Store](${storeURL}): Download, current release, and regional purchase options.

## Support

- [Privacy policy](${homeURL}privacy/): On-device processing, screen capture, and document storage.
- [Issue tracker](${repositoryURL}/issues): Public bug reports and feature requests.
`,
    [guidePath + "index.html"]: guideHTML(base),
    [guidePath + "index.md"]: guideMarkdown(),
    [changelogPath + "index.html"]: changelogHTML(base),
    ...Object.fromEntries(policyPages),
    "Privacy.html": policyPages[0][1]
  };
}

class SiteDiscoveryPlugin {
  apply(compiler) {
    compiler.hooks.emit.tap("SiteDiscoveryPlugin", compilation => {
      const base = compilation.outputOptions.publicPath || "/";
      for (const [name, source] of Object.entries(discoveryAssets(base))) {
        compilation.assets[name] = {
          source: () => source,
          size: () => Buffer.byteLength(source)
        };
      }
    });
  }
}

function homepageDiscovery(locale) {
  const copy = landingCopy[locale];
  const creative = creativeCopy[locale];
  const tools = measurementTools(locale, copy.measurements, creative);
  const english = locale === defaultLocale;
  const canonical = homeURL + localePath(locale);
  const features = english ? software.featureList : [];
  const description = english ? summary : `${copy.intro} ${copy.platformNote}`;
  return {
    locale, copy, tools, creative, canonical, languages, guidePath, changelogPath, storeURL, image, homeURL,
    title: english ? title : `PixelsMeasure — ${copy.pageTitle}`,
    summary: description,
    download: english ? download : copy.freeNote,
    features,
    jsonLD: JSON.stringify({
      ...software,
      inLanguage: locale,
      description,
      featureList: [
        ...(english ? features : [copy.live.title]),
        ...tools.map(tool => tool.title)
      ]
    }).replace(/</g, "\\u003c")
  };
}

module.exports = { SiteDiscoveryPlugin, homepageDiscovery, languages, defaultLocale };
