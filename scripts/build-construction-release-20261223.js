'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const langsData=['en','es','ca','fr'];
const data=Object.fromEntries(langsData.map(l=>[l,require('../data/construction-release-'+l+'-20261223.json')]));
const root=path.resolve(__dirname,'..'),site='https://outbound-lead-generation.com',date='2026-12-23';
const langs=['en','es','ca','fr'],pfx=l=>l==='en'?'':'/'+l;
const f=r=>path.join(root,r.slice(1),'index.html'),read=r=>fs.readFileSync(f(r),'utf8'),write=(r,h)=>{fs.mkdirSync(path.dirname(f(r)),{recursive:true});fs.writeFileSync(f(r),h)};
const escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const schemaRe=/<script type="application\/ld\+json">([\s\S]*?)<\/script>/;
const schemaText=d=>'<script type="application/ld+json">'+JSON.stringify(d).replace(/</g,'\\u003c')+'</script>';
const match=(s,r)=>{const m=s.match(r);assert(m,r);return m[0]};
const group=(s,r)=>{const m=s.match(r);assert(m,r);return m[1]};
const booking='https://calendly.com/noahlevybuilds/30min';
const service=data.en.pages[0].route,guide=data.en.pages[1].route;
const source='/services/linkedin-lead-generation/';
const trades=['/industries/commercial-roofing-lead-generation/','/industries/commercial-painting-lead-generation/','/industries/commercial-solar-lead-generation/','/industries/commercial-cleaning-lead-generation/'];
let sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
const changed=new Set();
function updateMeta(h,attr,key,val){const r=new RegExp('(<meta '+attr+'="'+key+'" content=")[^"]*(")');assert(r.test(h),key);return h.replace(r,(_,a,b)=>a+escape(val)+b)}
const dates={en:'Updated December 23, 2026',es:'Actualizado el 23 de diciembre de 2026',ca:'Actualitzat el 23 de desembre de 2026',fr:'Mis à jour le 23 décembre 2026'};
const pub={en:'Beespoke editorial team',es:'Equipo editorial de Beespoke',ca:'Equip editorial de Beespoke',fr:'Équipe éditoriale Beespoke'};
const faqHeads={en:'Frequently asked questions',es:'Preguntas frecuentes',ca:'Preguntes freqüents',fr:'Questions fréquentes'};
function dateChange(h,r){
 h=h.replace(schemaRe,(_,raw)=>{let g=JSON.parse(raw);for(const n of g['@graph']||[g])if(n.dateModified&&['WebPage','Article','TechArticle'].includes(n['@type']))n.dateModified=date+'T00:00:00Z';return schemaText(g)});
 const l=r.match(/^\/(es|ca|fr)\//)?.[1]||'en';
 h=h.replace(/<time datetime="[^"]+">[^<]+<\/time>/,'<time datetime="'+date+'">'+dates[l]+'</time>');
 h=h.replace(/(<p class="(?:j-)?meta">[\s\S]*? · )[^<]+(<\/p>)/,(_,a,b)=>a+dates[l]+b);
 changed.add(site+r);return h
}
for(const l of langs){
 const prefix=pfx(l),d=data[l],lab=d.labels,template=read(prefix+source);
 const headTemplate=group(template,/(^[\s\S]*?)<\/head>/);
 const nav=match(template,/<header class="site-header journal-site-header">[\s\S]*?<\/header>/);
 const foot=match(template,/<footer>[\s\S]*?<\/footer>/),skip=match(template,/<a class="skip-link"[^>]+>[\s\S]*?<\/a>/);
 const mob=match(template,/<details class="mobile-toc"><summary>[\s\S]*?<\/summary>/);
 const aside=match(template,/<aside class="toc"><div class="toc-label">[\s\S]*?<\/div>/);
 for(const [i,p] of d.pages.entries()){
  const route=prefix+p.route,url=site+route;
  let head=headTemplate.replaceAll(source,p.route);
  head=head.replace(/<title>[^<]+<\/title>/,'<title>'+escape(p.title)+'</title>');
  for(const [a,n,v] of [['name','description',p.description],['property','og:title',p.title],['property','og:description',p.description],['name','twitter:title',p.title],['name','twitter:description',p.description]])head=updateMeta(head,a,n,v);
  head=head.replace(schemaRe,(_,raw)=>{
    const common=JSON.parse(raw)['@graph'].filter(n=>n['@id']===site+'/#organization');
    const page={'@type':'WebPage','@id':url+'#page',url,name:p.heading,description:p.description,inLanguage:l,dateModified:date+'T00:00:00Z',mainEntity:{'@id':url+(i===0?'#service':'#article')}};
    const org={'@id':site+'/#organization'};
    const item=i===0?{'@type':'Service','@id':url+'#service',url,name:lab.service,description:p.description,provider:org,mainEntityOfPage:{'@id':url+'#page'}}:{'@type':'Article','@id':url+'#article',headline:p.heading,description:p.description,inLanguage:l,datePublished:date+'T00:00:00Z',dateModified:date+'T00:00:00Z',author:org,publisher:org,mainEntityOfPage:{'@id':url+'#page'},image:[site+'/assets/social/beespoke-og.png']};
    const faq={'@type':'FAQPage','@id':url+'#faq',mainEntity:p.faq.map(q=>({'@type':'Question',name:q.question,acceptedAnswer:{'@type':'Answer',text:q.answer}}))};
    const crumbs={'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:lab.home,item:site+prefix+'/'},{'@type':'ListItem',position:2,name:lab.category,item:site+prefix+'/resources/'},{'@type':'ListItem',position:3,name:p.heading,item:url}]};
    return schemaText({'@context':'https://schema.org','@graph':[page,item,faq,crumbs,...common]});
  });
  const body=p.sections.map(x=>'<section id="'+x.id+'"><h2>'+escape(x.h)+'</h2>'+x.body+'</section>').join('')+'<section id="faq"><h2>'+faqHeads[l]+'</h2>'+p.faq.map(x=>'<details><summary>'+escape(x.question)+'</summary><p>'+escape(x.answer)+'</p></details>').join('')+'</section>';
  const links=[...p.sections,{id:'faq',h:faqHeads[l]}].map(x=>'<a href="#'+x.id+'">'+escape(x.h)+'</a>').join('');
  const meta='<p class="meta">'+escape(pub[l])+' · <time datetime="'+date+'">'+dates[l]+'</time></p>';
  const cta='<a class="button" href="'+(i===0?booking:prefix+service)+'">'+escape(i===0?lab.cta:lab.service)+'</a><a class="secondary" href="#'+p.anchor+'">'+escape(p.secondary)+'</a>';
  const hero='<header class="hero"><p class="eyebrow">'+escape(p.eyebrow)+'</p><h1>'+escape(p.heading)+'</h1><p class="answer">'+escape(p.lead)+'</p><div class="hero-actions">'+cta+'</div>'+meta+'</header>';
  const toc=mob+'<nav aria-label="'+escape(lab.sections)+'">'+links+'</nav></details><div class="article-grid">'+aside+links+'<div class="toc-progress"><span></span></div></aside><article>'+body+'</article></div>';
  const cards=[{route:prefix+(i===0?guide:service),label:i===0?lab.guide:lab.service},{route:prefix+'/pricing/',label:lab.price}].map(x=>'<a class="related-card" href="'+x.route+'"><span>'+escape(lab.related)+'</span><strong>'+escape(x.label)+'</strong></a>').join('');
  const tradeLinks=i===0?'<p>'+escape(lab.tradeIntro)+'</p><ul>'+trades.map((t,j)=>'<li><a href="'+prefix+t+'">'+escape(lab.trades[j])+'</a></li>').join('')+'</ul>':'';
  const related='<section class="related"><p class="eyebrow">'+escape(lab.relatedEyebrow)+'</p><h2>'+escape(lab.related)+'</h2><div class="related-grid">'+cards+'</div>'+tradeLinks+'</section>';
  const final='<section class="final-cta"><h2>'+escape(lab.final)+'</h2><p>'+escape(lab.finalLead)+'</p><a class="button" href="'+booking+'">'+escape(lab.book)+'</a></section>';
  const crumbs='<div class="breadcrumbs"><a href="'+prefix+'/">'+lab.home+'</a><span>/</span><a href="'+prefix+'/resources/">'+escape(lab.category)+'</a><span>/</span><span>'+escape(i===0?lab.serviceKind:lab.guideKind)+'</span></div>';
  const out=head+'</head><body class="journal-article">'+skip+nav.replaceAll(source,p.route)+'<main id="main-content">'+crumbs+hero+toc+related+final+'</main>'+foot+'</body></html>\n';
  assert(!/noindex|speaker-preview\.css|private-preview-booking/.test(out));
  write(route,out);if(!sitemap.includes('<loc>'+url+'</loc>'))sitemap=sitemap.replace('</urlset>','  <url><loc>'+url+'</loc><lastmod>'+date+'</lastmod></url>\n</urlset>');changed.add(url);
 }
 const route=prefix+'/resources/';let h=read(route);
 h=h.replace(/<li class="journal-resource-row"[^>]*data-construction-release="resource"[\s\S]*?<\/li>/g,'');
 const rows=d.pages.map((p,i)=>'<li class="journal-resource-row" data-resource-group="'+(i===0?'industries':'planning')+'" data-resource-topics="'+(i===0?'industries email linkedin planning':'planning industries')+'" data-construction-release="resource"><p class="journal-resource-type">'+escape(i===0?lab.serviceKind:lab.guideKind)+'</p><a class="journal-resource-link" href="'+prefix+p.route+'" aria-labelledby="resource-title-construction-'+i+'"><div><h2 id="resource-title-construction-'+i+'">'+escape(i===0?lab.service:lab.guide)+'</h2><p>'+escape(p.description)+'</p></div><span class="journal-resource-action" aria-hidden="true">'+escape(i===0?lab.view:lab.read)+' →</span></a></li>').join('');
 // Keep established feature, speaker and cleaning rows in their existing order.
 const re=/(<ul class="journal-resource-list" id="resource-list">(?:[\s\S]*?<\/li>){13})/;
 assert(re.test(h));h=h.replace(re,(_,start)=>start+rows);
 h=h.replace(schemaRe,(_,raw)=>{const g=JSON.parse(raw),items=g['@graph'].find(n=>n['@type']==='ItemList');const urls=d.pages.map(p=>site+prefix+p.route);items.itemListElement=items.itemListElement.filter(x=>!urls.includes(x.url));items.itemListElement.splice(13,0,...d.pages.map((p,i)=>({'@type':'ListItem',url:urls[i],name:i===0?lab.service:lab.guide})));items.itemListElement.forEach((v,i)=>v.position=i+1);return schemaText(g)});
 write(route,dateChange(h,route));
 const o=prefix+'/services/outbound-lead-generation/';let oh=read(o);
 if(!oh.includes('data-construction-release="outbound"')){
  const target=/<section class="related">/;assert(target.test(oh));
  oh=oh.replace(target,'<section class="related"><p data-construction-release="outbound">'+escape(lab.outbound)+' <a href="'+prefix+service+'">'+escape(lab.service)+' →</a></p>');
 }
 write(o,dateChange(oh,o));
 for(const t of trades){const adjacent=prefix+t;let ah=read(adjacent);ah=ah.replace(/<p data-construction-release="adjacent"[\s\S]*?<\/p>/g,'');const target=/<section class="related">/;assert(target.test(ah),adjacent);ah=ah.replace(target,'<section class="related"><p data-construction-release="adjacent">'+escape(lab.adjacent)+' <a href="'+prefix+service+'">'+escape(lab.service)+' →</a></p>');write(adjacent,dateChange(ah,adjacent));}
}
for(const url of changed){let cnt=0;sitemap=sitemap.replace(/<url><loc>([^<]+)<\/loc><lastmod>[^<]+<\/lastmod><\/url>/g,(m,u)=>u===url?(cnt++,'<url><loc>'+u+'</loc><lastmod>'+date+'</lastmod></url>'):m);assert.equal(cnt,1,url)}
fs.writeFileSync(path.join(root,'sitemap.xml'),sitemap);
let llms=fs.readFileSync(path.join(root,'llms.txt'),'utf8');
if(!llms.includes(site+service))llms+='\n## Commercial construction prospecting\n\n- '+site+service+' — Managed B2B prospecting for established commercial general contractors and design-build firms.\n- '+site+guide+' — How to research commercial project signals, respect procurement routes and qualify preconstruction conversations.\n';
fs.writeFileSync(path.join(root,'llms.txt'),llms);
console.log('Construction release: eight localized pages, four resources hubs, four outbound service links and sixteen adjacent trade links; homepage excluded.');

