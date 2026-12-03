'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const { revision, decisions, relatedGuideLinks } = require('../data/outbound-buyer-answers-20261203');
function replaceOnce(source, oldText, newText, label) {
  const offset = source.indexOf(oldText);
  assert(offset >= 0 && source.indexOf(oldText, offset + oldText.length) === -1, label);
  return source.slice(0, offset) + newText + source.slice(offset + oldText.length);
}

const sitemapFile = path.join(root, 'sitemap.xml');
let sitemap = fs.readFileSync(sitemapFile, 'utf8');

for (const { route, after, answer, opening, evidence, evidenceAnchor = "evidence-from-real-campaigns", revisionLabel } of decisions) {
  const file = path.join(root, route.slice(1), 'index.html');
  let html = fs.readFileSync(file, 'utf8');
  if (after && !html.includes(after + answer)) {
    html = replaceOnce(html, after, after + answer, `Section changed for ${route}`);
    if (opening) html = replaceOnce(html, ...opening, `Opening changed for ${route}`);
  }
  if (evidence) {
    const sectionPattern = new RegExp(`(<section id="${evidenceAnchor}"><h2>[^<]+</h2>)[\\s\\S]*?</section>`);
    const section = html.match(sectionPattern);
    assert(section, `Missing campaign evidence for ${route}`);
    html = replaceOnce(html, section[0], section[1] + evidence + '</section>', `Duplicate evidence for ${route}`);
  }
  const visible = html.match(/<p class="meta">[^<]*<a[^>]+>[^<]+<\/a> ·\s*((?:<time[^>]*>)?[^<]+(?:<\/time>)?)\s*<\/p>/);
  assert(visible, `Missing visible revision for ${route}`);
  const updated = `<time datetime="${revision}">${revisionLabel || 'Updated December 3, 2026'}</time>`;
  html = replaceOnce(html, visible[0], visible[0].replace(visible[1], updated), `Visible revision duplicated for ${route}`);
  const schemaDates = [...html.matchAll(/"dateModified":"([^"]+)"/g)];
  assert.equal(schemaDates.length, 1, `Expected one editable schema revision for ${route}`);
  html = replaceOnce(html, schemaDates[0][0], `"dateModified":"${revision}T11:00:00+01:00"`, `Schema revision duplicated for ${route}`);

  const loc = `<loc>https://outbound-lead-generation.com${route}</loc>`;
  const start = sitemap.indexOf(loc);
  assert(start >= 0 && sitemap.indexOf(loc, start + loc.length) === -1, `Sitemap entry for ${route}`);
  const entry = sitemap.slice(start, sitemap.indexOf('</url>', start));
  const lastmod = entry.match(/<lastmod>[^<]+<\/lastmod>/);
  assert(lastmod, `Missing sitemap revision for ${route}`);
  sitemap = sitemap.slice(0, start) + entry.replace(lastmod[0], `<lastmod>${revision}</lastmod>`) + sitemap.slice(start + entry.length);
  fs.writeFileSync(file, html);
}

for (const { route, before, paragraph } of relatedGuideLinks) {
  const file = path.join(root, route.slice(1), 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  if (!html.includes(paragraph + before)) {
    fs.writeFileSync(file, replaceOnce(html, before, paragraph + before, `Related guide placement changed for ${route}`));
  }
}

fs.writeFileSync(sitemapFile, sitemap);
console.log('Added six English buyer answers and anonymized outbound evidence in three locales.');
