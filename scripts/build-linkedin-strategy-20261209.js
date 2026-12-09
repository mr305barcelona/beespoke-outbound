const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const edition = require('../data/linkedin-strategy-20261209');

const root = path.resolve(__dirname, '..');
const origin = 'https://outbound-lead-generation.com';
const date = '2026-12-09';
const locales = ['en', 'es', 'ca', 'fr'];
const routes = {
  strategy: '/guides/linkedin-outreach-strategy/',
  messages: '/guides/linkedin-prospecting-messages/',
  shortlist: '/guides/best-linkedin-lead-generation-agencies/',
  cost: '/guides/linkedin-lead-generation-agency-cost/',
  service: '/services/linkedin-lead-generation/',
  plan: '/guides/b2b-sales-prospecting-plan/',
  hub: '/resources/'
};
const sections = ['first-channel', 'target-approval', 'reason-to-write', 'replies', 'worked-campaign', 'measure-results', 'launch-brief', 'run-or-delegate'];
const local = (locale, route) => (locale === 'en' ? '' : '/' + locale) + route;
const file = route => path.join(root, route.slice(1), 'index.html');
const read = route => fs.readFileSync(file(route), 'utf8');
const write = (route, html) => {
  fs.mkdirSync(path.dirname(file(route)), {recursive: true});
  fs.writeFileSync(file(route), html);
};
const escape = text => String(text).replace(/[&<>"']/g, ch =>
  ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[ch]);
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');
const link = (href, label) => '<a href="' + href + '">' + escape(label) + '</a>';

function inject(html, marker, boundary, addition) {
  if (html.includes('data-linkedin-update="' + marker + '"')) return html;
  const insertion = html.match(boundary);
  assert(insertion, 'Missing insertion point: ' + marker);
  return html.replace(boundary, match => match + addition);
}

function enhanceGuides(locale, copy) {
  const page = key => local(locale, routes[key]);
  const message = inject(read(page('messages')), 'examples',
    /(<section\b[^>]*id="l-examples"[^>]*>[\s\S]*?<h2>[\s\S]*?<\/h2>)/,
    '<p data-linkedin-update="examples">' + escape(copy.messageLead) + ' ' +
    link(page('strategy'), copy.campaignLink) + '.</p>');
  write(page('messages'), message);

  const shortlist = inject(read(page('shortlist')), 'shortlist-scope',
    /(<section\b[^>]*id="selection-model"[^>]*>[\s\S]*?<h2>[\s\S]*?<\/h2>)/,
    '<p data-linkedin-update="shortlist-scope">' + link(page('shortlist') + '#linkedin-lead-generation-agency-shortlist', copy.shortlistJump) +
    ' · ' + link(page('cost'), copy.linkLabels[3]) + ' · ' + link(page('service'), copy.shortlistLink) + '.</p>');
  write(page('shortlist'), shortlist);

  const cost = inject(read(page('cost')), 'cost-path',
    /(<section\b[^>]*id="linkedin-quote-normalizer"[^>]*>[\s\S]*?<h2>[\s\S]*?<\/h2>)/,
    '<p data-linkedin-update="cost-path">' + link('#worked-quote-review', copy.quoteJump) + ' · ' +
    link(page('strategy'), copy.costLink) + '.</p>');
  write(page('cost'), cost);
}

function resourceCards(locale, copy) {
  const page = key => local(locale, routes[key]);
  let html = read(page('hub'));
  if (html.includes('data-linkedin-update="resource-strategy"')) return;
  const items = [
    {key: 'strategy', name: copy.label, desc: copy.description},
    {key: 'shortlist', name: copy.hub[0][0], desc: copy.hub[0][1]},
    {key: 'cost', name: copy.hub[1][0], desc: copy.hub[1][1]}
  ];
  const rows = items.map(({key, name, desc}) => {
    const id = 'resource-title-linkedin-' + key;
    return '<li class="journal-resource-row" data-resource-group="execution" data-resource-topics="linkedin planning" data-linkedin-update="resource-' + key + '">' +
      '<p class="journal-resource-type">' + escape(copy.articleType) + '</p><a class="journal-resource-link" href="' + page(key) + '" aria-labelledby="' + id + '"><div><h2 id="' + id + '">' +
      escape(name) + '</h2><p>' + escape(desc) + '</p></div><span class="journal-resource-action" aria-hidden="true">' +
      escape(copy.guideAction) + '</span></a></li>';
  }).join('');
  const precedingGuide = local(locale, '/industries/logistics-lead-generation/');
  const anchor = '<a class="journal-resource-link" href="' + precedingGuide + '"';
  const position = html.indexOf(anchor);
  assert(position >= 0);
  const end = html.indexOf('</li>', position) + 5;
  assert(end > position);
  html = html.slice(0, end) + rows + html.slice(end);
  html = html.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, (_, raw) => {
    const schema = JSON.parse(raw);
    for (const list of (schema['@graph'] || [schema]).filter(item => item['@type'] === 'ItemList')) {
      const current = list.itemListElement;
      const after = current.findIndex(item => item.url === origin + precedingGuide) + 1;
      assert(after > 0);
      current.splice(after, 0, ...items.map(item => ({'@type': 'ListItem', name: item.name, url: origin + page(item.key)})));
      current.forEach((item, index) => { item.position = index + 1; });
    }
    return '<script type="application/ld+json">' + json(schema) + '</script>';
  });
  write(page('hub'), html);
}

function strategyArticle(locale, copy) {
  const page = key => local(locale, routes[key]);
  const url = origin + page('strategy');
  // The shared journal header and footer preserve locale navigation, branding and booking.
  const template = read(page('cost'));
  const header = template.match(/<header class="site-header journal-site-header">[\s\S]*?<\/header>/)[0]
    .replaceAll(routes.cost, routes.strategy);
  const footer = template.match(/<footer>[\s\S]*?<\/footer>/)[0];
  const beforeHeader = template.slice(template.indexOf('<body'), template.indexOf('<header class="site-header journal-site-header">'));
  const skipLink = beforeHeader.match(/<a class="skip-link"[\s\S]*?<\/a>/)?.[0] || '';
  const head = template.slice(0, template.indexOf('</head>'));
  const analytics = head.match(/<script id="beespoke-internal-traffic-guard">[\s\S]*?<\/script>\s*<script async src="https:\/\/www\.googletagmanager\.com\/gtag\/js[^"]*"><\/script>\s*<script>[\s\S]*?<\/script>/)?.[0];
  assert(analytics, 'Missing the shared measurement and audit exclusion scripts');
  const sharedAssets = (head.match(/<(?:link|script)\b[^>]+(?:seo\.(?:css|js)|technical\.css|journal-experience\.(?:css|js)|brand\.css)\?[^>]+>(?:<\/script>)?/g) || []).join('');
  const icons = (head.match(/<link rel="(?:icon|apple-touch-icon)"[^>]+>/g) || []).join('');
  const social = name => head.match(new RegExp('<meta (?:name|property)="' + name + '"[^>]+>'))?.[0] || '';
  const image = /<meta property="og:image" content="([^"]+)"/.exec(head)?.[1];
  assert(image && sharedAssets.includes('journal-experience.css'));
  const sectionLinks = sections.map((id, i) => link('#' + id, copy.headings[i])).join('');
  const coachingLinks = ['messages', 'service', 'shortlist', 'cost', 'plan'];
  const article = sections.map((id, i) => {
    const furtherReading = i === 2 ? '<p>' + link(page('messages') + '#l-examples', copy.linkLabels[0]) + '</p>' :
      i === 7 ? '<ul>' + coachingLinks.slice(1).map((key, j) => '<li>' + link(page(key), copy.linkLabels[j + 1]) + '</li>').join('') + '</ul>' : '';
    return '<section id="' + id + '"><h2>' + escape(copy.headings[i]) + '</h2>' +
      copy.paragraphs[i].map(p => '<p>' + escape(p) + '</p>').join('') + furtherReading + '</section>';
  }).join('\n');

  const alternates = locales.map(lang => '<link rel="alternate" hreflang="' + lang + '" href="' + origin + local(lang, routes.strategy) + '">').join('') +
    '<link rel="alternate" hreflang="x-default" href="' + origin + routes.strategy + '">';
  const schema = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'Article', '@id': url + '#article', mainEntityOfPage: url, headline: copy.h1, description: copy.description, inLanguage: locale, image,
      datePublished: date, dateModified: date, author: {'@type': 'Person', name: 'Noah Levy', url: origin + '/about/noah-levy/'},
      publisher: {'@type': 'Organization', name: 'Beespoke Outbound Lead Generation', url: origin + '/'}},
    {'@type': 'BreadcrumbList', itemListElement: [
      {'@type': 'ListItem', position: 1, name: copy.home, item: origin + local(locale, '/')},
      {'@type': 'ListItem', position: 2, name: copy.resources, item: origin + page('hub')},
      {'@type': 'ListItem', position: 3, name: copy.label, item: url}
    ]}
  ]};
  const author = link(local(locale, '/about/noah-levy/'), 'Noah Levy');
  const body = '<main id="main-content"><div class="breadcrumbs">' + link(local(locale, '/'), copy.home) +
    '<span>/</span>' + link(page('hub'), copy.resources) + '</div><header class="hero"><h1>' + escape(copy.h1) +
    '</h1><p class="answer">' + escape(copy.lead) + '</p><p class="meta">' + author + ' · ' + escape(copy.published) +
    ' <time datetime="' + date + '">' + escape(copy.date) + '</time></p></header>' +
    '<details class="mobile-toc"><summary>' + escape(copy.contents) +
    '<span class="toc-action" aria-hidden="true">⌄</span></summary><nav aria-label="' + escape(copy.contents) + '">' + sectionLinks + '</nav></details>' +
    '<div class="article-grid"><aside class="toc"><div class="toc-label"><strong>' + escape(copy.contents) + '</strong></div>' +
    sectionLinks + '<div class="toc-progress"><span></span></div></aside><article>' + article + '</article></div></main>';
  const html = '<!doctype html>\n<html lang="' + locale + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + escape(copy.title) + '</title><meta name="description" content="' + escape(copy.description) + '">' +
    '<meta name="robots" content="index,follow"><link rel="canonical" href="' + url + '">' + alternates +
    '<meta property="og:type" content="article"><meta property="og:url" content="' + url + '"><meta property="og:title" content="' + escape(copy.title) +
    '"><meta property="og:description" content="' + escape(copy.description) + '">' + social('og:image') + social('og:image:alt') +
    '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + escape(copy.title) +
    '"><meta name="twitter:description" content="' + escape(copy.description) + '">' + social('twitter:image') + social('twitter:image:alt') +
    icons + analytics + sharedAssets + '<script type="application/ld+json">' + json(schema) + '</script></head>\n' +
    '<body class="journal-article">' + skipLink + header + body + footer + '</body></html>\n';
  write(page('strategy'), html);
}

for (const locale of locales) {
  const copy = edition[locale];
  strategyArticle(locale, copy);
  enhanceGuides(locale, copy);
  resourceCards(locale, copy);
}

const sitemapPath = path.join(root, 'sitemap.xml');
let sitemap = fs.readFileSync(sitemapPath, 'utf8');
const newEntries = locales.map(locale => origin + local(locale, routes.strategy)).filter(url => !sitemap.includes('<loc>' + url + '</loc>'));
assert(sitemap.includes('</urlset>'));
sitemap = sitemap.replace('</urlset>', newEntries.map(url => '  <url><loc>' + url + '</loc><lastmod>' + date + '</lastmod></url>\n').join('') + '</urlset>');
fs.writeFileSync(sitemapPath, sitemap);
