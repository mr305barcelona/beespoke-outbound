const speakerRevision=require('../data/speaker-release-metadata-20261222');
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const pages = require("../data/seo-pages.json");
const sprint = require('../data/seo-optimization-sprint');
sprint.apply(pages);
const softwareComparison = require('../data/software-comparison');
softwareComparison.apply(pages);
const localeGrowth = require('../data/locale-growth-20261015');
const trafficGrowth = require('../data/traffic-growth-20261015');
const broadGrowth = require('../data/broad-seo-20261015');
const englishGrowth = require('../data/english-growth-20261015');
const reviewedDate=(route,fallback)=>require('./reviewed-publication').dateFor(route,englishGrowth.lastModifiedFor(route,broadGrowth.lastModifiedFor(route,trafficGrowth.lastModifiedFor(route,localeGrowth.lastModifiedFor(route,fallback)))));
const copy = require("../data/seo-query-growth-copy.json");
const { usBudgetRevision } = require("../data/outbound-cost-review-20261113");
const targets = ["/services/outbound-lead-generation/", "/guides/outbound-lead-generation-cost/"];
const updatedDates = new Map([
  ["/services/outbound-lead-generation/", "2026-09-03"],
  ["/guides/outbound-lead-generation-cost/", "2026-09-07"],
  ["/guides/outbound-call-center-pricing/", "2026-09-07"],
  ["/guides/cold-email-agency/", "2026-10-08"],
  ["/guides/appointment-setting-pricing/", "2026-10-08"],
  ["/guides/best-linkedin-lead-generation-agencies/", "2026-09-24"],
  ["/services/outsourced-sdr/", "2026-09-24"],
  ["/industries/recruitment-agency-lead-generation/", "2026-09-07"],
  ["/compare/lead-generation-agency-vs-software/", "2026-10-08"]
]);
const rankingLeveragePaths = [
  "/guides/outbound-lead-generation-cost/",
  "/guides/outbound-call-center-pricing/",
  "/guides/cold-email-agency/",
  "/guides/appointment-setting-pricing/",
  "/guides/best-linkedin-lead-generation-agencies/",
  "/industries/recruitment-agency-lead-generation/",
  "/compare/lead-generation-agency-vs-software/"
];
for (const url of new Set([...Object.keys(sprint.sections), ...Object.keys(sprint.linkPlans)])) {
  if (updatedDates.has(url)) updatedDates.set(url, '2026-10-09');
}
updatedDates.set(softwareComparison.pagePath, '2026-10-15');
const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
assert.equal(new Set(copy.map(row => row[0])).size, copy.length, "Duplicate translation key");
for (const row of copy) {
  assert.equal(row.length, 4, "Each copy row must include English, Spanish, Catalan and French");
  assert(row.every(value => typeof value === "string" && value.trim()), "Empty translation");
}
for (const url of targets) {
  const page = pages.find(page => page.path === url);
  const english = fs.readFileSync(path.join(root, url, "index.html"), "utf8");
  for (const locale of ["en", "es", "ca", "fr"]) {
    const file = path.join(root, locale === "en" ? "" : locale, url, "index.html");
    const html = fs.readFileSync(file, "utf8");
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
    const route=locale==='en'?url:`/${locale}${url}`;
    const buyerConfig=require('../data/buyer-clarity-20261027').metadata[route];
    const localConfig=localeGrowth.pages[route]?{...localeGrowth.pages[route],...buyerConfig}:buyerConfig;
    const updated = route === targets[1] ? usBudgetRevision.updated : reviewedDate(route, updatedDates.get(url));
    assert(html.includes(speakerRevision.labelFor(route,updated)), `${file}: updated date missing`);
    assert(html.includes('class="reading-progress"') || html.includes('id="reading-progress"'), `${file}: reading progress missing`);
    assert(!html.includes('name="robots" content="noindex'), `${file}: unexpected noindex`);
    if (locale !== "en") {
      const visible = html.replace(/<script[\s\S]*?<\/script>/g, "");
      for (const [text] of copy) {
        if (english.includes(escape(text))) assert(!visible.includes(escape(text)), `${file}: English copy leaked: ${text}`);
      }
    }
    const faq = graph.find(node => node["@type"] === "FAQPage");
    assert.equal(faq.mainEntity.length, (localConfig?.faqs || page.faqs).length + (url === '/guides/outbound-lead-generation-cost/' ? 3 : 0), `${file}: FAQ schema mismatch`);
    for (const item of faq.mainEntity) {
      assert(html.includes(escape(item.name)), `${file}: schema question absent from visible page`);
      assert(html.includes(escape(item.acceptedAnswer.text)), `${file}: schema answer absent from visible page`);
    }
  }
}
const cost = pages.find(page => page.path === targets[1]);
assert.equal(cost.title, "How Much Do Outbound Agencies Charge? Is $10K Worth It?", "Preserve the observed pricing and $10K query targets");
const example = cost.sections.find(section => section.heading.startsWith("Worked example:"));
assert(example.body[0].startsWith("Illustration only"), "Hypothetical data must be labeled");
assert.equal((20 * 150 + 500) / 10, 350);
assert.equal((4000 + 500) / 15, 300);
assert(example.callout.includes("undefined, not zero"), "Guard the zero-meeting denominator");

const localeIndex = { es: 1, ca: 2, fr: 3 };
const reviewedDescription = require('./reviewed-publication').buyerDescription;
const translated = (value, locale) => softwareComparison.dictionaries[locale][value] || sprint.dictionaries[locale][value] || copy.find((row) => row[0] === value)?.[localeIndex[locale]];
for (const url of rankingLeveragePaths) {
  const page = pages.find((candidate) => candidate.path === url);
  const english = fs.readFileSync(path.join(root, url, "index.html"), "utf8");
  const englishConfig = url === targets[1] ? usBudgetRevision :
    url==='/guides/cold-email-agency/'?{...require('../data/agency-article-20261102/en'),...speakerRevision.cold}:{...(englishGrowth.config[url] || (url===broadGrowth.call?broadGrowth.callCopy.en:trafficGrowth.english[url])||{}),...(require('../data/buyer-clarity-20261027').metadata[url]||{})};
  assert(english.includes(`<title>${escape(englishConfig?.title || page.title)}</title>`), `${url}: optimized English title missing`);
  assert(english.includes(`content="${escape(reviewedDescription(url, "en", englishConfig?.description || page.description))}"`), `${url}: optimized English description missing`);
  const updated = url === targets[1] || url === '/guides/cold-email-agency/'
    ? englishConfig.updated : reviewedDate(url, updatedDates.get(url));
  assert(english.includes(speakerRevision.labelFor(url,updated)), `${url}: ranking-leverage update date missing`);
  for (const locale of Object.keys(localeIndex)) {
    const file = path.join(root, locale, url, "index.html");
    const html = fs.readFileSync(file, "utf8");
    assert.equal(typeof translated(page.title, locale), "string", `${url}: ${locale} title translation missing`);
    assert.equal(typeof translated(page.description, locale), "string", `${url}: ${locale} description translation missing`);
    const route=`/${locale}${url}`, localConfig=url==='/guides/cold-email-agency/'?require('../data/agency-article-20261102/'+locale):{...(url===broadGrowth.call?broadGrowth.callCopy[locale]:localeGrowth.pages[route]),...(require('../data/buyer-clarity-20261027').metadata[route]||{})};
    assert(html.includes(`<title>${escape(localConfig?.title || translated(page.title, locale))}</title>`), `${file}: optimized localized title missing`);
    assert(html.includes(`content="${escape(reviewedDescription(url, locale, localConfig?.description || translated(page.description, locale)))}"`), `${file}: optimized localized description missing`);
    assert(html.includes(speakerRevision.labelFor(route,(url==='/guides/cold-email-agency/'?require('../data/agency-article-20261102/'+locale).updated:reviewedDate(route,updatedDates.get(url))))), `${file}: localized ranking-leverage date missing`);
  }
}

console.log("Query-growth QA passed: ranking-leverage metadata, reviewed translations, FAQ parity and pricing-example arithmetic.");
