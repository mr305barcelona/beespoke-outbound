const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const editions = require('../data/linkedin-meeting-paths-20261210');

const root = path.resolve(__dirname, '..');
const origin = 'https://outbound-lead-generation.com';
const updated = '2026-12-10';
const appointment = '/services/b2b-appointment-setting/';
const strategy = '/guides/linkedin-outreach-strategy/';
const escape = text => text.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

function enableWorksheetCopy(container) {
  const button = container.querySelector('button');
  const download = container.querySelector('a[download]');
  const message = container.querySelector('[role="status"]');
  button.addEventListener('click', async () => {
    message.textContent = '';
    try {
      const payload = decodeURIComponent(download.getAttribute('href').split(',')[1]);
      await navigator.clipboard.writeText(payload.slice(1, -1));
      message.textContent = button.dataset.copied;
    } catch {
      message.textContent = button.dataset.copyFailed;
    }
  });
}

function revise(route, sectionId, block, copy) {
  const file = path.join(root, route.slice(1), 'index.html');
  const original = fs.readFileSync(file, 'utf8');
  if (original.includes('data-linkedin-meeting-path')) return;
  const section = new RegExp('(<section\\b[^>]*id="' + sectionId + '"[^>]*>[\\s\\S]*?)(</section>)');
  assert(section.test(original), 'Missing section on ' + route);
  let html = original.replace(section, (_, content, closing) => content + block + closing);
  const modification = /("dateModified":")\d{4}-\d{2}-\d{2}([^"]*")/;
  assert(modification.test(html), 'Missing dateModified on ' + route);
  html = html.replace(modification, (_, opening, ending) => opening + updated + ending);
  if (copy) {
    const published = /<time datetime="2026-12-09">[^<]+<\/time>/;
    assert(published.test(html), 'Missing strategy publication date on ' + route);
    html = html.replace(published, date => date + ' · ' + escape(copy.updated) + ' <time datetime="' + updated + '">' + escape(copy.date) + '</time>');
  }
  fs.writeFileSync(file, html);
}

const routes = new Set();
for (const [locale, copy] of Object.entries(editions)) {
  const prefix = locale === 'en' ? '' : '/' + locale;
  const answer = '<div data-linkedin-meeting-path="appointment"><h3>' + escape(copy.appointmentTitle) + '</h3><ol>' +
    copy.steps.map(step => '<li>' + escape(step) + '</li>').join('') + '</ol><p><a href="' + prefix +
    '/services/linkedin-lead-generation/">' + escape(copy.service) + '</a></p></div>';
  revise(prefix + appointment, 'the-qualification-checklist', answer);

  const rows = [copy.labels, [copy.example, '', 40, 6, 3, 2, 1, 1], [copy.blank, '', '', '', '', '', '', '']];
  const sheet = rows.map(row => row.join('\t')).join('\n');
  const tsv = 'data:text/tab-separated-values;charset=UTF-8,' + encodeURIComponent('\uFEFF' + sheet + '\n');
  const worksheet = '<div data-linkedin-meeting-path="worksheet"><h3>' + escape(copy.worksheet) + '</h3><details><summary>' +
    escape(copy.summary) + '</summary><p>' + escape(copy.instructions) + '</p>' +
    '<p style="display:flex;flex-wrap:wrap;gap:.75rem;align-items:center"><button type="button" class="button" data-copied="' +
    escape(copy.copied) + '" data-copy-failed="' + escape(copy.copyFailed) + '">' + escape(copy.copy) + '</button>' +
    '<a download="linkedin-outreach-' + locale + '.tsv" href="' + tsv + '">' + escape(copy.download) + '</a></p>' +
    '<span role="status"></span><p>' + escape(copy.note) + '</p></details><p><a href="' + prefix +
    '/guides/b2b-lead-generation-audit/">' + escape(copy.audit) + '</a></p>' +
    '<script>(' + enableWorksheetCopy.toString() + ')(document.currentScript.parentElement);</script></div>';
  revise(prefix + strategy, 'measure-results', worksheet, copy);
  routes.add(origin + prefix + appointment);
  routes.add(origin + prefix + strategy);
}

const sitemapFile = path.join(root, 'sitemap.xml');
const sitemap = fs.readFileSync(sitemapFile, 'utf8');
const seen = new Set();
const newSitemap = sitemap.replace(/(<url><loc>([^<]+)<\/loc><lastmod>)[^<]+(<\/lastmod><\/url>)/g, (original, opening, url, closing) => {
  if (!routes.has(url)) return original;
  assert(!seen.has(url), 'Duplicate sitemap entry for ' + url);
  seen.add(url);
  return opening + updated + closing;
});
assert.equal(seen.size, routes.size, 'Missing sitemap entries');
fs.writeFileSync(sitemapFile, newSitemap);
