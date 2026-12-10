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
const storeAppID = "1638740542";
const storeURL = `https://apps.apple.com/app/pixelsmeasure/id${storeAppID}`;
const repositoryURL = "https://github.com/zddhub/PixelsMeasure";
const authorURL = "https://zddhub.com";
const supportEmail = "pixelsmeasure@gmail.com";
const latestRelease = appReleases[0];
const title = "PixelsMeasure — Pixel ruler for Mac, iPhone, and iPad";
const summary = "PixelsMeasure is a pixel ruler for Mac, iPhone, and iPad. Measure widths, heights, gaps, and alignment in screenshots, photos, and mockups, or directly on the Mac screen.";
const systems = ["macOS 14 or later", "iOS 17 or later", "iPadOS 17 or later"];
const download = "Free to download with optional PixelsMeasure Pro purchases.";
const image = "img/v5/workflow-workshop-annotated.png";
const imageWidth = 720;
const imageHeight = 488;
const imageAlt = "A workshop mockup annotated with pixel measurements in PixelsMeasure";
const policies = [
  {
    path: "privacy/",
    source: "Privacy.md",
    label: "Privacy policy",
    description: "Learn how PixelsMeasure handles images, macOS Screen Recording permission, iCloud Drive documents, App Store purchases, and support requests."
  },
  {
    path: "terms-of-service/",
    source: "tos.md",
    label: "Terms of service",
    description: "Read the PixelsMeasure terms of service covering Free and Pro access, App Store subscriptions, Lifetime purchases, refunds, and system compatibility."
  }
];
const ogLocaleMap = {
  "en-US": "en_US",
  "zh-Hans": "zh_CN",
  "zh-Hant": "zh_TW",
  "fr-FR": "fr_FR",
  "de-DE": "de_DE",
  it: "it_IT",
  ja: "ja_JP",
  ko: "ko_KR",
  ru: "ru_RU",
  "es-MX": "es_MX"
};
const languages = siteLocales.map(({ tag, label }) => ({
  tag,
  ogLocale: ogLocaleMap[tag] || tag.replace("-", "_"),
  label,
  path: localePath(tag),
  url: homeURL + localePath(tag)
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
    answer: "In a document, choose Line and drag or place two endpoints to measure its length. Check the inclination in the inspector. With Angle, place a point on the first edge, then the vertex and a point on the second edge. Draw a selection around an object using Object. Choose Bounding Box to measure the width and height of its visible bounds, or Shape to measure corner radii, circle diameters, and polygon side lengths and interior angles. The included Object Measurement Examples show how to use Shape."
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
  { text: "Email support", url: `mailto:${supportEmail}` }
];

const software = {
  "@type": "SoftwareApplication",
  "@id": homeURL + "#pixelsmeasure",
  name: "PixelsMeasure",
  description: summary,
  url: homeURL,
  image: homeURL + image,
  screenshot: [
    homeURL + "img/v5/workflow-workshop-annotated.png",
    homeURL + "img/v5/workflow-workshop-measure.png"
  ],
  applicationCategory: "DeveloperApplication",
  operatingSystem: systems,
  softwareVersion: latestRelease.version,
  releaseNotes: changelogURL,
  downloadUrl: storeURL,
  sameAs: [storeURL, repositoryURL],
  author: {
    "@type": "Person",
    name: "zddhub",
    url: authorURL
  },
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
    availability: "https://schema.org/InStock",
    url: storeURL,
    description: download
  },
  featureList: [
    "Live screen measurement on Mac",
    "Measure pixel dimensions, gaps, alignment, and coordinates in images",
    "Object bounding box and Shape measurement for corner radii, circles, and polygons",
    "Line length and inclination, Angle measurement, and guide snapping",
    "Spacing previews and drag duplication with live gap readouts",
    "Editable measurement layers and .pixelsmeasure documents",
    "Export annotated PNG and copy measurements as CSS, JSON, or plain text"
  ]
};

const escapeHTML = value => value.replace(/[&<>"']/g, character => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[character]);

const serializeJSONLD = data => JSON.stringify(data).replace(/</g, "\\u003c");

function breadcrumbList(pageTitle, pageURL) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "PixelsMeasure",
        item: homeURL
      },
      {
        "@type": "ListItem",
        position: 2,
        name: pageTitle,
        item: pageURL
      }
    ]
  };
}

function referenceHTML({ path, title, description, markdownPath = "", jsonLD = null, head = "", content, footer = "" }, base) {
  const canonical = homeURL + path;
  const fullImageURL = homeURL + image;
  const metaDescription = description || summary;
  return `<!DOCTYPE html>
<html lang="en-US">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="apple-itunes-app" content="app-id=${storeAppID}">
  <title>${escapeHTML(title)}</title>
  <meta name="description" content="${escapeHTML(metaDescription)}">
  <link rel="canonical" href="${canonical}">
  <link rel="describedby" href="${base}llms.txt">${markdownPath ? `\n  <link rel="alternate" type="text/markdown" href="${base}${markdownPath}">` : ""}
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="PixelsMeasure">
  <meta property="og:locale" content="en_US">
  <meta property="og:title" content="${escapeHTML(title)}">
  <meta property="og:description" content="${escapeHTML(metaDescription)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${fullImageURL}">
  <meta property="og:image:width" content="${imageWidth}">
  <meta property="og:image:height" content="${imageHeight}">
  <meta property="og:image:alt" content="${escapeHTML(imageAlt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHTML(title)}">
  <meta name="twitter:description" content="${escapeHTML(metaDescription)}">
  <meta name="twitter:image" content="${fullImageURL}">
  <meta name="twitter:image:alt" content="${escapeHTML(imageAlt)}">${jsonLD ? `\n  <script type="application/ld+json">${serializeJSONLD(jsonLD)}</script>` : ""}${head ? `\n  ${head}` : ""}
  <link rel="icon" href="${base}favicon.ico">
  <link rel="apple-touch-icon" href="${base}img/icons/apple-touch-icon-152x152.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400..700&amp;display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${base}product-reference.css">
</head>
<body class="pm-reference">
  <header>
    <a class="pm-ref-brand" href="${base}">
      <img src="${base}img/v5/app-icon.png" alt="" width="28" height="28">
      <span>PixelsMeasure</span>
    </a>
    <a class="pm-ref-cta" href="${base}#download">${escapeHTML(landingCopy[defaultLocale].nav[2])}</a>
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
  const pageTitle = "PixelsMeasure Product Guide";
  const pageDescription = "Learn how to measure your Mac screen, check pixel dimensions in screenshots, and save, export, or share your measurements with PixelsMeasure.";
  return referenceHTML({
    path: guidePath,
    title: pageTitle,
    description: pageDescription,
    markdownPath: guidePath + "index.md",
    jsonLD: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "FAQPage",
          "@id": guideURL + "#faq",
          url: guideURL,
          name: pageTitle,
          description: pageDescription,
          inLanguage: "en-US",
          about: { "@id": homeURL + "#pixelsmeasure" },
          mainEntity: sections.map(({ heading, answer }) => ({
            "@type": "Question",
            name: heading,
            acceptedAnswer: {
              "@type": "Answer",
              text: answer
            }
          }))
        },
        breadcrumbList(pageTitle, guideURL)
      ]
    },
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
    `[Official product guide](${guideURL}) · [App Store](${storeURL}) · Current version: ${latestRelease.version}. ${download}`,
    ...answers,
    "## Download and support",
    resources.join("\n")
  ].join("\n\n") + "\n";
}

function policyMarkdown({ source }) {
  return readFileSync(join(__dirname, "..", source), "utf8").trim() + "\n";
}

function policyHTML(policy, base) {
  const { path, description } = policy;
  const content = policyMarkdown(policy);
  const pageTitle = content.match(/^# (.+)$/m)[1];
  const pageURL = homeURL + path;
  return referenceHTML({
    path,
    title: pageTitle,
    description,
    markdownPath: path + "index.md",
    jsonLD: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          "@id": pageURL + "#webpage",
          url: pageURL,
          name: pageTitle,
          description,
          inLanguage: "en-US",
          about: { "@id": homeURL + "#pixelsmeasure" }
        },
        breadcrumbList(pageTitle, pageURL)
      ]
    },
    content: markdown.render(content),
    footer: `<footer><nav aria-label="More about PixelsMeasure"><ul>
      <li><a href="${base}">Home</a></li>
      <li><a href="${base}${guidePath}">Product guide</a></li>
      <li><a href="${base}${changelogPath}">Changelog</a></li>
    </ul></nav></footer>`
  }, base);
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

  const pageTitle = "PixelsMeasure Changelog";
  const pageDescription = "See what’s new in PixelsMeasure for Mac, iPhone, and iPad.";
  return referenceHTML({
    path: changelogPath,
    title: pageTitle,
    description: pageDescription,
    markdownPath: changelogPath + "index.md",
    jsonLD: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          "@id": changelogURL + "#webpage",
          url: changelogURL,
          name: pageTitle,
          description: pageDescription,
          inLanguage: "en-US",
          about: { "@id": homeURL + "#pixelsmeasure" }
        },
        breadcrumbList(pageTitle, changelogURL)
      ]
    },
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
      <li><a href="${base}privacy/">Privacy policy</a></li>
      <li><a href="${base}terms-of-service/">Terms of service</a></li>
    </ul></nav></footer>`
  }, base);
}

function changelogMarkdown() {
  const recent = appReleases.map(({ version, title, notes }) =>
    `## ${version} · ${title}\n\n${notes.map(note => `- ${note}`).join("\n")}`
  );
  const earlier = appReleaseHistory.map(({ platform, source, releases }) => {
    const entries = releases.map(([version, date, details]) =>
      `- **${version}** (${date})${details ? ` — ${details}` : ""}`
    ).join("\n");
    return `### ${platform}\n\n${entries}\n\n[${platform} version history on the App Store](${source})`;
  });
  return [
    "# PixelsMeasure Changelog",
    `Release notes for PixelsMeasure on Mac, iPhone, and iPad. [Web version](${changelogURL}) · [App Store](${storeURL}).`,
    ...recent,
    "## Earlier releases",
    ...earlier
  ].join("\n\n") + "\n";
}

function llmsTxt() {
  const localizedLinks = languages
    .filter(({ tag }) => tag !== defaultLocale)
    .map(({ label, tag, url }) => `- [${label} (${tag})](${url})`)
    .join("\n");
  return `# PixelsMeasure

> ${summary}

- Current version: ${latestRelease.version}
- Supported platforms: ${systems.join(", ")}
- Pricing: ${download}
- App Store: ${storeURL}
- Support: mailto:${supportEmail}

## Documentation

- [Full Markdown Reference (llms-full.txt)](${homeURL}llms-full.txt): Single-file reference with product overview, tools, Free vs Pro, Product Guide Q&A, Changelog, Privacy Policy, and Terms of Service.
- [Product guide (Markdown)](${guideURL}index.md): Platforms, measurement workflows, exports, Free and Pro, and privacy.
- [Product guide (HTML)](${guideURL}): The same facts on a page with links to individual answers.
- [Changelog (Markdown)](${changelogURL}index.md): Release notes for recent and earlier versions of PixelsMeasure.
- [Changelog (HTML)](${changelogURL}): Formatted version history for Mac, iPhone, and iPad.

## Legal and Support

- [Privacy policy (Markdown)](${homeURL}privacy/index.md): On-device processing, screen capture, and document storage.
- [Privacy policy (HTML)](${homeURL}privacy/): Formatted privacy policy page.
- [Terms of service (Markdown)](${homeURL}terms-of-service/index.md): Free and Pro access, subscriptions, Lifetime purchase, and compatibility.
- [Terms of service (HTML)](${homeURL}terms-of-service/): Formatted terms of service page.
- [Issue tracker](${repositoryURL}/issues): Public bug reports and feature requests.

## Optional

Localized homepage versions:
${localizedLinks}
`;
}

function llmsFullTxt() {
  const copy = landingCopy[defaultLocale];
  const creative = creativeCopy[defaultLocale];
  const tools = measurementTools(defaultLocale, copy.measurements, creative);
  const toolsList = tools.map(tool => {
    if (tool.mode === "spacing") {
      return `### ${tool.title}\n\n- **Mac:** ${creative.mac}\n- **iPhone & iPad:** ${creative.touch}`;
    }
    if (tool.modes) {
      const sub = tool.modes.map(mode => `- **${mode.title}:** ${mode.body}`).join("\n");
      return `### ${tool.title}\n\n${sub}`;
    }
    return `### ${tool.title}\n\n${tool.body}`;
  }).join("\n\n");

  const workflowList = copy.workflowSteps
    .map((step, index) => `${index + 1}. **${step.title}:** ${step.body}`)
    .join("\n");

  const plansList = copy.plans.map(plan => {
    const items = plan.features.map(f => `  - ${f}`).join("\n");
    return `- **${plan.name}** — ${plan.limit} (${copy.planScope})\n${items}`;
  }).join("\n");

  const faqList = sections.map(({ heading, answer }) => `### ${heading}\n\n${answer}`).join("\n\n");
  const recentReleases = appReleases.map(({ version, title, notes }) =>
    `### ${version} · ${title}\n\n${notes.map(note => `- ${note}`).join("\n")}`
  ).join("\n\n");
  const demoteHeadings = text => text.replace(/^(#{1,5}) /gm, "#$1 ");

  return `# PixelsMeasure — Full Reference

> ${summary}

- Website: ${homeURL}
- App Store: ${storeURL}
- Current version: ${latestRelease.version}
- Supported platforms: ${systems.join(", ")}
- Pricing: ${download}
- Repository / Issue tracker: ${repositoryURL}
- Support email: ${supportEmail}

## Measurement Tools

${toolsList}

## Mac Live Screen Measurement

${copy.live.body} ${copy.live.permission}

## Workflow

${workflowList}

${copy.workflowExtra[0]}\`.pixelsmeasure\`${copy.workflowExtra[1]}

## Free vs Pro

Starting in version 5.2.1, all measurement tools — including Probe, Cross, Object (Bounding Box and Shape), Line, Angle, and snapping guides — are included in Free. Probe and Cross remain available without limit even after reaching the saved-measurement cap.

${plansList}

## Frequently Asked Questions (Product Guide)

${faqList}

## Recent Changelog

${recentReleases}

Full version history: ${changelogURL}index.md

---

${demoteHeadings(policyMarkdown(policies[0]).trim())}

---

${demoteHeadings(policyMarkdown(policies[1]).trim())}
`;
}

function sitemapXML() {
  const alternateTags = languages.map(({ tag, url }) =>
    `    <xhtml:link rel="alternate" hreflang="${tag}" href="${url}"/>`
  ).concat(`    <xhtml:link rel="alternate" hreflang="x-default" href="${homeURL}"/>`).join("\n");

  const localizedEntries = languages.map(({ url }) =>
    `  <url>\n    <loc>${url}</loc>\n${alternateTags}\n  </url>`
  );
  const staticURLs = [guideURL, changelogURL, ...policies.map(({ path }) => homeURL + path)];
  const staticEntries = staticURLs.map(url => `  <url>\n    <loc>${url}</loc>\n  </url>`);

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[...localizedEntries, ...staticEntries].join("\n")}
</urlset>
`;
}

function robotsTxt() {
  const allowedBots = [
    "*",
    "OAI-SearchBot",
    "ChatGPT-User",
    "Claude-SearchBot",
    "Claude-User",
    "PerplexityBot",
    "Applebot-Extended",
    "Google-Extended"
  ];
  return allowedBots.map(bot => `User-agent: ${bot}\nAllow: /`).join("\n\n") + `\n\nSitemap: ${origin}/sitemap.xml\n`;
}

function discoveryAssets(base) {
  const policyPages = policies.map(policy => [policy.path + "index.html", policyHTML(policy, base)]);
  const policyMarkdowns = policies.map(policy => [policy.path + "index.md", policyMarkdown(policy)]);
  return {
    "robots.txt": robotsTxt(),
    "sitemap.xml": sitemapXML(),
    "llms.txt": llmsTxt(),
    "llms-full.txt": llmsFullTxt(),
    [guidePath + "index.html"]: guideHTML(base),
    [guidePath + "index.md"]: guideMarkdown(),
    [changelogPath + "index.html"]: changelogHTML(base),
    [changelogPath + "index.md"]: changelogMarkdown(),
    ...Object.fromEntries(policyPages),
    ...Object.fromEntries(policyMarkdowns),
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
  const currentLang = languages.find(language => language.tag === locale) || languages[0];
  const pageTitle = english ? title : `PixelsMeasure — ${copy.pageTitle}`;
  const localizedImageAlt = (copy.workflowSteps && copy.workflowSteps[2] && copy.workflowSteps[2].alt) || imageAlt;
  return {
    locale,
    ogLocale: currentLang.ogLocale,
    copy,
    tools,
    creative,
    canonical,
    languages,
    guidePath,
    changelogPath,
    storeAppID,
    storeURL,
    repositoryURL,
    authorURL,
    supportEmail,
    image,
    imageWidth,
    imageHeight,
    imageAlt: localizedImageAlt,
    homeURL,
    title: pageTitle,
    summary: description,
    download: english ? download : copy.freeNote,
    features,
    jsonLD: serializeJSONLD({
      "@context": "https://schema.org",
      "@graph": [
        {
          ...software,
          inLanguage: locale,
          description,
          offers: {
            ...software.offers,
            description: english ? download : copy.freeNote
          },
          featureList: [
            ...(english ? features : [copy.live.title]),
            ...tools.map(tool => tool.title)
          ]
        },
        {
          "@type": "WebPage",
          "@id": canonical + "#webpage",
          url: canonical,
          name: pageTitle,
          description,
          inLanguage: locale,
          mainEntity: { "@id": homeURL + "#pixelsmeasure" }
        }
      ]
    })
  };
}

module.exports = { SiteDiscoveryPlugin, homepageDiscovery, languages, defaultLocale };
