'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),site='https://outbound-lead-generation.com',date='2026-12-23';
const datasets=[require('../data/painting-service-20261223.json'),require('../data/solar-service-20261223.json')],langs=['en','es','ca','fr'],pfx=l=>l==='en'?'':'/'+l;
const pages=l=>datasets.map(d=>d[l].page||d[l].pages[0]);
const read=r=>fs.readFileSync(path.join(root,r.slice(1),'index.html'),'utf8');
const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
const decode=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>');
for(const l of langs)for(const [i,p]of pages(l).entries()){
  const route=pfx(l)+p.route,h=read(route),url=site+route;
  assert(h.includes('<html lang="'+l+'"'));assert.equal((h.match(/<h1>/g)||[]).length,1);assert(h.includes('rel="canonical" href="'+url+'"'));
  assert(h.includes('name="robots" content="index,follow,max-image-preview:large"'));
  for(const a of [...langs,'x-default'])assert(h.includes('hreflang="'+a+'" href="'+site+(a==='x-default'?'':pfx(a))+p.route+'"'),route+a);
  assert(sitemap.includes('<loc>'+url+'</loc><lastmod>'+date+'</lastmod>'));
  assert(h.includes('/assets/brand/beespoke-mark-c3.svg'));assert(h.includes('href="https://calendly.com/noahlevybuilds/30min"'));
  assert(h.includes('beespoke-internal-traffic-guard'));assert(!/noindex|speaker-preview\.css|private-preview-booking|Jim Fielding|Disney/i.test(h));
  const ids=[...h.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size,route);
  for(const [,id]of h.matchAll(/href="#([^"]+)"/g))assert(ids.includes(id),route+' #'+id);
  for(const [,ref]of h.matchAll(/(?:href|src)="(\/[^"]+)"/g)){const clean=ref.split(/[?#]/)[0],f=path.join(root,clean.slice(1),clean.endsWith('/')?'index.html':'');assert(fs.existsSync(f),route+' '+ref)}
  const schema=JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  assert.equal(schema.find(x=>x['@id']===url+'#page').inLanguage,l);assert(schema.some(x=>x['@type']==='Service'));
  assert(!schema.some(x=>['Review','AggregateRating'].includes(x['@type'])));
  const faq=schema.find(x=>x['@type']==='FAQPage');assert.equal(faq.mainEntity.length,p.faq.length);
  const visible=[...h.matchAll(/<details><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map(m=>[decode(m[1]),decode(m[2])]);assert.deepEqual(visible,faq.mainEntity.map(x=>[x.name,x.acceptedAnswer.text]));
  assert(h.includes('href="'+pfx(l)+'/services/outbound-lead-generation/"'),route+' service link');
  const hub=read(pfx(l)+'/resources/'),rows=[...hub.matchAll(/<li class="journal-resource-row"[\s\S]*?<\/li>/g)].map(x=>x[0]);assert.equal(rows.filter(row=>row.includes('href="'+route+'"')).length,1);assert(rows[11+i].includes('href="'+route+'"'));assert(hub.includes('data-paint-solar-release="resource"'));
  assert(read(pfx(l)+'/services/outbound-lead-generation/').includes('href="'+pfx(l)+p.route+'"'));
  const adjacent=['/industries/commercial-cleaning-lead-generation/','/industries/commercial-roofing-lead-generation/'][i];
  assert(read(pfx(l)+adjacent).includes('href="'+pfx(l)+p.route+'"'));
  assert(h.includes('href="'+pfx(l)+adjacent+'"'));
}
console.log('Painting/solar QA passed: 8 localized pages, links, FAQ parity, resource rows, sitemap, navigation, current booking link.');

