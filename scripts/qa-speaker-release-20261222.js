'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),site='https://outbound-lead-generation.com';
const languages=['en','es','ca','fr'],pfx=l=>l==='en'?'':'/'+l,read=r=>fs.readFileSync(path.join(root,r.slice(1),'index.html'),'utf8');
const data={en:{pages:require('../data/speaker-release-en-20261222.json')},...require('../data/speaker-release-locales-20261222')};
const metadata=require('../data/speaker-release-metadata-20261222'),sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
const decode=s=>s.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
let count=0;
for(const locale of languages)for(const [i,p]of data[locale].pages.entries()){
 const r=pfx(locale)+p.route,url=site+r,h=read(r);
 assert(h.includes('<html lang="'+locale+'"'));assert.equal((h.match(/<h1>/g)||[]).length,1);assert(h.includes('rel="canonical" href="'+url+'"'));
 assert(h.includes('name="robots" content="index,follow,max-image-preview:large"'));
 assert(!/noindex|private-preview-booking|speaker-preview\.css|Disney|Jim Fielding|34 potential opportunities|proof of paid engagements/i.test(h));
 for(const l of [...languages,'x-default'])assert(h.includes('hreflang="'+l+'" href="'+site+(l==='x-default'?'':pfx(l))+p.route+'"'));
 assert(sitemap.includes('<loc>'+url+'</loc><lastmod>2026-12-22</lastmod>'));
 assert(h.includes('/assets/brand/beespoke-mark-c3.svg'));assert(h.includes('href="https://calendly.com/noahlevybuilds/30min"'));
 assert(h.includes('href="/speaker-marketing.css?v='));assert(h.includes('beespoke-internal-traffic-guard'));
 const ids=[...h.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size,r);
 for(const [,id]of h.matchAll(/href="#([^"]+)"/g))assert(ids.includes(id),r+' #'+id);
 for(const [,ref]of h.matchAll(/(?:href|src)="(\/[^"]+)"/g)){const clean=ref.split(/[?#]/)[0],f=path.join(root,clean.slice(1),clean.endsWith('/')?'index.html':'');assert(fs.existsSync(f),r+' '+ref);}
 const schema=JSON.parse(h.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
 const page=schema.find(x=>x['@id']===url+'#page');assert.equal(page.inLanguage,locale);assert.equal(page.url,url);
 assert(schema.some(x=>x['@type']===(i===0?'Service':'Article')));assert(!schema.some(x=>['Review','AggregateRating'].includes(x['@type'])));
 const faq=schema.find(x=>x['@type']==='FAQPage');if(i===0){assert(faq&&faq.mainEntity.length===6);const visible=[...h.matchAll(/<details><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map(m=>[decode(m[1]),decode(m[2])]);assert.deepEqual(visible,faq.mainEntity.map(x=>[x.name,x.acceptedAnswer.text]));}
 const hub=read(pfx(locale)+'/resources/');assert(hub.includes('href="'+r+'"'));assert(hub.includes('data-resource-filter="speakers"'));const rows=[...hub.matchAll(/<li class="journal-resource-row"[\s\S]*?<\/li>/g)].map(m=>m[0]);assert(rows[4+i].includes('href="'+r+'"'));assert(rows[4+i].includes('data-resource-topics="planning linkedin email speakers"'));assert.equal(rows.filter(row=>row.includes('href="'+r+'"')).length,1);const pricing=read(pfx(locale)+'/pricing/');assert(pricing.includes('href="'+pfx(locale)+'/services/speaker-marketing/"'));
 if(i===2){assert(h.includes('class="speaker-table"'));assert.equal((h.match(/data-label="/g)||[]).length,20);}
 count++;
}
for(const r of metadata.routes){const row=sitemap.split('\n').find(line=>line.includes('<loc>'+site+r+'</loc>'));assert(row,r);const stamp=row.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];assert(stamp>=metadata.date,r);assert(read(r).includes('data-speaker-release='),r);}
let css=fs.readFileSync(path.join(root,'speaker-marketing.css'),'utf8');assert(css.includes('@media(max-width:640px)'));assert(css.includes('grid-template-columns:1fr'));assert(css.includes('content:attr(data-label)'));assert(!/preview-speaker-home|\bzoom\s*:/.test(css));
assert.equal(count,12);console.log('Speaker release QA: 12 localized pages, 49 contextual existing-page updates, canonical/hreflang reciprocity, FAQ/schema parity, links and static narrow-screen styles; no preview-only content.');
