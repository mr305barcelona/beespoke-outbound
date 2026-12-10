const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const copy = require('../data/outbound-proof-paths-20261210');

const root = path.resolve(__dirname, '..');
const sourceHosts = new Set([
  'axzlead.com', 'www.my-outreach.com', 'vierradev.com', 'www.flowd.co.uk',
  'donemaker.com', 'www.leadriver.io', 'woodpecker.co'
]);
const escape = value => String(value).replace(/[&<>"']/g, ch =>
  ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[ch]);
const link = (href, label) => '<a href="' + href + '">' + escape(label) + '</a>';

function stripCompetitorLinks(html) {
  return html.replace(/<a\b[^>]*\bhref="(https:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (original, href, label) =>
    sourceHosts.has(new URL(href).hostname)
      ? label + ' <span style="overflow-wrap:anywhere">(' + escape(href) + ')</span>'
      : original);
}

function insert(html, key, pattern, content) {
  if (html.includes('data-proof-path="' + key + '"')) return html;
  assert(pattern.test(html), 'Missing insertion point: ' + key);
  return html.replace(pattern, (_, open, close) => open + content + (typeof close === 'string' ? close : ''));
}
const lead = /(<h1(?:\s[^>]*)?>[\s\S]*?<\/h1><p\b[^>]*>[\s\S]*?<\/p>)/;
const sectionEnd = id => new RegExp('(<section\\b[^>]*\\bid="' + id + '"[^>]*>[\\s\\S]*?)(</section>)');
const block = (key, introduction, links) => '<div data-proof-path="' + key + '"><p>' + escape(introduction) +
  '</p><ul>' + links.map(value => '<li>' + value + '</li>').join('') + '</ul></div>';

for (const [locale, p] of Object.entries(copy)) {
  const prefix = locale === 'en' ? '' : '/' + locale;
  const edit = (route, transform) => {
    const file = path.join(root, (prefix + route).slice(1), 'index.html');
    fs.writeFileSync(file, transform(fs.readFileSync(file, 'utf8')));
  };

  if (locale === 'en') edit('/guides/cold-email-agency/', html => {
    if (html.includes('data-proof-path="buyer"')) return html;
    const original = /<p class="j-small" data-buyer-routes>[\s\S]*?<\/p>/;
    assert(original.test(html), 'Missing existing buyer links');
    return html.replace(original, content => '<div data-proof-path="buyer">' + content + '</div>');
  });

  edit('/case-studies/cybersecurity-linkedin-lead-generation/', html => insert(html, 'case', lead,
    block('case', p.case[0], [
      link('#observed-results', p.case[1]),
      link(prefix + '/services/linkedin-lead-generation/', p.case[2])
    ])));

  edit('/compare/lead-generation-agency-vs-software/', html => insert(stripCompetitorLinks(html), 'compare',
    sectionEnd('software-agency-calculator'), block('compare', p.compare[0], [
      link('#software-wins-when-the-operating-system-already-exists', p.compare[1]),
      link(prefix + '/services/outbound-lead-generation/', p.compare[2]),
      link(prefix + '/compare/lead-generation-agency-vs-in-house-team/', p.compare[3])
    ])));

  edit('/guides/how-to-choose-an-outbound-lead-generation-agency/', html => insert(stripCompetitorLinks(html), 'pilot',
    sectionEnd('s-plan'), '<div data-proof-path="pilot"><h3>' + escape(p.pilotTitle) + '</h3><ol>' +
    p.pilot.map(item => '<li>' + escape(item) + '</li>').join('') + '</ol></div>'));
}
