const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const copy = require('../data/buyer-path-refinement-20261210');

const root = path.resolve(__dirname, '..');
const escape = value => String(value).replace(/[&<>"']/g, ch =>
  ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[ch]);
const link = (href, label) => '<a href="' + href + '">' + escape(label) + '</a>';
const sourceHosts = new Set([
  'www.richardson.com', 'www.salesforce.com', 'www.rainsalestraining.com',
  'revboss.com', 'www.storylane.io', 'supademo.com'
]);

function plainSourceCitations(html) {
  return html.replace(/<a\b[^>]*\bhref="(https:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (original, href, label) =>
    sourceHosts.has(new URL(href).hostname)
      ? label + ' <span style="overflow-wrap:anywhere">(' + escape(href) + ')</span>'
      : original);
}

function sectionEnd(html, id, key, content) {
  if (html.includes('data-buyer-path="' + key + '"')) return html;
  const pattern = new RegExp('(<section\\b[^>]*\\bid="' + id + '"[^>]*>[\\s\\S]*?)(</section>)');
  assert(pattern.test(html), 'Missing section ' + id);
  return html.replace(pattern, (_, section, end) => section + content + end);
}

function firstHeading(html, id, key, content) {
  if (html.includes('data-buyer-path="' + key + '"')) return html;
  const pattern = new RegExp('<section\\b[^>]*\\bid="' + id + '"[^>]*>[\\s\\S]*?<h2(?:\\s[^>]*)?>[\\s\\S]*?</h2>');
  assert(pattern.test(html), 'Missing heading ' + id);
  return html.replace(pattern, section => section + content);
}

function paragraph(key, text, links) {
  return '<p data-buyer-path="' + key + '">' + escape(text) + ' ' + links.join(' · ') + '.</p>';
}

function meta(html, attribute, name, value) {
  const pattern = new RegExp('(<meta ' + attribute + '="' + name + '" content=")[^"]*(")');
  assert(pattern.test(html), 'Missing metadata ' + name);
  return html.replace(pattern, (_, start, end) => start + escape(value) + end);
}

for (const [locale, p] of Object.entries(copy)) {
  const prefix = locale === 'en' ? '' : '/' + locale;
  const edit = (route, transform) => {
    const file = path.join(root, (prefix + route).slice(1), 'index.html');
    fs.writeFileSync(file, transform(fs.readFileSync(file, 'utf8')));
  };

  edit('/guides/cold-email-agency-pricing/', html => {
    html = html.replace(/<title>[^<]*<\/title>/, () => '<title>' + escape(p.quoteTitle) + '</title>');
    html = meta(html, 'name', 'description', p.quoteDescription);
    html = meta(html, 'property', 'og:title', p.quoteTitle);
    html = meta(html, 'property', 'og:description', p.quoteDescription);
    html = meta(html, 'name', 'twitter:title', p.quoteTitle);
    html = meta(html, 'name', 'twitter:description', p.quoteDescription);
    html = firstHeading(html, 'why-cold-email-quotes-vary', 'cold-quote-open',
      paragraph('cold-quote-open', p.quoteIntro, [link('#cold-email-quote-normalizer', p.quoteTool)]));
    return sectionEnd(html, 'worked-quote-review', 'cold-quote-next',
      paragraph('cold-quote-next', p.quoteNext, [link(prefix + '/services/cold-email-lead-generation/', p.coldService)]));
  });

  edit('/guides/appointment-setting-pricing/', html => sectionEnd(html, 'worked-example', 'appointment-options',
    paragraph('appointment-options', p.appointmentIntro, [
      link('#quote-normalizer', p.appointmentTool),
      link(prefix + '/services/b2b-appointment-setting/', p.appointmentService)
    ])));

  edit('/guides/best-outsourced-sdr-companies/', html => firstHeading(html, 'shortlist-providers-by-the-job-to-be-done', 'sdr-choice',
    paragraph('sdr-choice', p.shortlistIntro, [
      link('#outsourced-sdr-shortlist', p.shortlistTable),
      link('#worked-example', p.shortlistExercise),
      link(prefix + '/services/outsourced-sdr/#outsourced-sdr-scope', p.shortlistService)
    ])));

  edit('/guides/b2b-sales-prospecting-plan/', html => sectionEnd(plainSourceCitations(html), 'p-channel', 'channel-choice',
    '<div data-buyer-path="channel-choice"><h3>' + escape(p.channelTitle) + '</h3><ul>' +
    p.channel.map(item => '<li>' + escape(item) + '</li>').join('') + '</ul><p>' +
    link(prefix + '/guides/linkedin-outreach-strategy/#worked-campaign', p.channelGuide) + '</p></div>'));
}
