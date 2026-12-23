'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const datasets=[require('../data/painting-service-20261223.json'),require('../data/solar-service-20261223.json')];
const pageFor=(d,l)=>d[l].page||d[l].pages[0];
const entries=l=>datasets.map(d=>({p:pageFor(d,l),lab:d[l].labels}));
const root=path.resolve(__dirname,'..'),site='https://outbound-lead-generation.com',date='2026-12-23';
const langs=['en','es','ca','fr'],pfx=l=>l==='en'?'':'/'+l;
const f=r=>path.join(root,r.slice(1),'index.html'),read=r=>fs.readFileSync(f(r),'utf8'),write=(r,h)=>{fs.mkdirSync(path.dirname(f(r)),{recursive:true});fs.writeFileSync(f(r),h)};
const escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const schemaRe=/<script type="application\/ld\+json">([\s\S]*?)<\/script>/;
const schemaText=d=>'<script type="application/ld+json">'+JSON.stringify(d).replace(/</g,'\\u003c')+'</script>';
const match=(s,r)=>{const m=s.match(r);assert(m,r);return m[0]};
const group=(s,r)=>{const m=s.match(r);assert(m,r);return m[1]};
const booking='https://calendly.com/noahlevybuilds/30min';
const routes=entries('en').map(x=>x.p.route);
const relatedRoutes=['/industries/commercial-cleaning-lead-generation/','/industries/commercial-roofing-lead-generation/'];
const adjacentLabels={en:['Commercial cleaning lead generation','Commercial roofing lead generation'],es:['Captación de clientes de limpieza comercial','Captación de clientes de cubiertas comerciales'],ca:['Captació de clients de neteja comercial','Captació de clients de cobertes comercials'],fr:['Prospection pour le nettoyage commercial','Prospection pour les couvreurs professionnels']};
const relatedRelevance={en:['For painting contractors serving the same commercial properties, see our targeted prospecting approach.','For commercial solar installers working with building owners and roof project teams, see our dedicated prospecting service.'],es:['Para empresas de pintura que trabajan en los mismos inmuebles comerciales, consulta nuestro enfoque de prospección.','Para instaladores solares comerciales que trabajan con propietarios y equipos de cubiertas, consulta nuestro servicio específico.'],ca:['Per a empreses de pintura que treballen als mateixos immobles comercials, consulta el nostre enfocament de prospecció.','Per a instal·ladors solars comercials que treballen amb propietaris i equips de cobertes, consulta el nostre servei específic.'],fr:['Pour les entreprises de peinture intervenant dans les mêmes bâtiments commerciaux, découvrez notre approche de prospection.','Pour les installateurs solaires commerciaux qui collaborent avec les propriétaires et les équipes de toiture, découvrez notre service dédié.']};
const source='/services/linkedin-lead-generation/';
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
 const prefix=pfx(l),items=entries(l),template=read(prefix+source);
 const headTemplate=group(template,/(^[\s\S]*?)<\/head>/);
 const nav=match(template,/<header class="site-header journal-site-header">[\s\S]*?<\/header>/);
 const foot=match(template,/<footer>[\s\S]*?<\/footer>/),skip=match(template,/<a class="skip-link"[^>]+>[\s\S]*?<\/a>/);
 const mob=match(template,/<details class="mobile-toc"><summary>[\s\S]*?<\/summary>/);
 const aside=match(template,/<aside class="toc"><div class="toc-label">[\s\S]*?<\/div>/);
 for(const [i,{p,lab}] of items.entries()){
  const route=prefix+p.route,url=site+route;
  let head=headTemplate.replaceAll(source,p.route);
  head=head.replace(/<title>[^<]+<\/title>/,'<title>'+escape(p.title)+'</title>');
  for(const [a,n,v] of [['name','description',p.description],['property','og:title',p.title],['property','og:description',p.description],['name','twitter:title',p.title],['name','twitter:description',p.description]])head=updateMeta(head,a,n,v);
  head=head.replace(schemaRe,(_,raw)=>{
    const common=JSON.parse(raw)['@graph'].filter(n=>n['@id']===site+'/#organization');
    const page={'@type':'WebPage','@id':url+'#page',url,name:p.heading,description:p.description,inLanguage:l,dateModified:date+'T00:00:00Z',mainEntity:{'@id':url+'#service'}};
    const org={'@id':site+'/#organization'};
    const item={'@type':'Service','@id':url+'#service',url,name:lab.service,description:p.description,provider:org,mainEntityOfPage:{'@id':url+'#page'}};
    const faq={'@type':'FAQPage','@id':url+'#faq',mainEntity:p.faq.map(q=>({'@type':'Question',name:q.question,acceptedAnswer:{'@type':'Answer',text:q.answer}}))};
    const crumbs={'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:lab.home,item:site+prefix+'/'},{'@type':'ListItem',position:2,name:lab.category,item:site+prefix+'/resources/'},{'@type':'ListItem',position:3,name:p.heading,item:url}]};
    return schemaText({'@context':'https://schema.org','@graph':[page,item,faq,crumbs,...common]});
  });
  const body=p.sections.map(x=>'<section id="'+x.id+'"><h2>'+escape(x.h)+'</h2>'+x.body+'</section>').join('')+'<section id="faq"><h2>'+faqHeads[l]+'</h2>'+p.faq.map(x=>'<details><summary>'+escape(x.question)+'</summary><p>'+escape(x.answer)+'</p></details>').join('')+'</section>';
  const links=[...p.sections,{id:'faq',h:faqHeads[l]}].map(x=>'<a href="#'+x.id+'">'+escape(x.h)+'</a>').join('');
  const meta='<p class="meta">'+escape(pub[l])+' · <time datetime="'+date+'">'+dates[l]+'</time></p>';
  const cta='<a class="button" href="'+booking+'">'+escape(lab.cta)+'</a><a class="secondary" href="#'+p.anchor+'">'+escape(p.secondary)+'</a>';
  const hero='<header class="hero"><p class="eyebrow">'+escape(p.eyebrow)+'</p><h1>'+escape(p.heading)+'</h1><p class="answer">'+escape(p.lead)+'</p><div class="hero-actions">'+cta+'</div>'+meta+'</header>';
  const toc=mob+'<nav aria-label="'+escape(lab.sections)+'">'+links+'</nav></details><div class="article-grid">'+aside+links+'<div class="toc-progress"><span></span></div></aside><article>'+body+'</article></div>';
  const cards=[{route:prefix+'/services/outbound-lead-generation/',label:lab.outboundLink||({en:'Outbound lead generation',es:'Captación outbound B2B',ca:'Captació outbound B2B',fr:'Prospection outbound B2B'}[l])},{route:prefix+'/pricing/',label:lab.price},{route:prefix+relatedRoutes[i],label:adjacentLabels[l][i]}].map(x=>'<a class="related-card" href="'+x.route+'"><span>'+escape(lab.related)+'</span><strong>'+escape(x.label)+'</strong></a>').join('');
  const related='<section class="related"><p class="eyebrow">'+escape(lab.relatedEyebrow)+'</p><h2>'+escape(lab.related)+'</h2><div class="related-grid">'+cards+'</div></section>';
  const final='<section class="final-cta"><h2>'+escape(lab.final)+'</h2><p>'+escape(lab.finalLead)+'</p><a class="button" href="'+booking+'">'+escape(lab.book)+'</a></section>';
  const crumbs='<div class="breadcrumbs"><a href="'+prefix+'/">'+lab.home+'</a><span>/</span><a href="'+prefix+'/resources/">'+escape(lab.category)+'</a><span>/</span><span>'+escape(lab.serviceKind)+'</span></div>';
  const out=head+'</head><body class="journal-article">'+skip+nav.replaceAll(source,p.route)+'<main id="main-content">'+crumbs+hero+toc+related+final+'</main>'+foot+'</body></html>\n';
  assert(!/noindex|speaker-preview\.css|private-preview-booking/.test(out));
  write(route,out);if(!sitemap.includes('<loc>'+url+'</loc>'))sitemap=sitemap.replace('</urlset>','  <url><loc>'+url+'</loc><lastmod>'+date+'</lastmod></url>\n</urlset>');changed.add(url);
 }
 const route=prefix+'/resources/';let h=read(route);
 h=h.replace(/<li class="journal-resource-row"[^>]*data-paint-solar-release="resource"[\s\S]*?<\/li>/g,'');
 const rows=items.map(({p,lab},i)=>'<li class="journal-resource-row" data-resource-group="industries" data-resource-topics="industries email linkedin planning" data-paint-solar-release="resource"><p class="journal-resource-type">'+escape(lab.serviceKind)+'</p><a class="journal-resource-link" href="'+prefix+p.route+'" aria-labelledby="resource-title-paint-solar-'+i+'"><div><h2 id="resource-title-paint-solar-'+i+'">'+escape(lab.service)+'</h2><p>'+escape(p.description)+'</p></div><span class="journal-resource-action" aria-hidden="true">'+escape(lab.view)+' →</span></a></li>').join('');
 const re=/(<ul class="journal-resource-list" id="resource-list">(?:[\s\S]*?<\/li>){11})/;
 assert(re.test(h));h=h.replace(re,(_,start)=>start+rows);
 h=h.replace(schemaRe,(_,raw)=>{const g=JSON.parse(raw),list=g['@graph'].find(n=>n['@type']==='ItemList');const urls=items.map(({p})=>site+prefix+p.route);list.itemListElement=list.itemListElement.filter(x=>!urls.includes(x.url));list.itemListElement.splice(11,0,...items.map(({lab},i)=>({'@type':'ListItem',url:urls[i],name:lab.service})));list.itemListElement.forEach((v,i)=>v.position=i+1);return schemaText(g)});
 write(route,dateChange(h,route));
 const o=prefix+'/services/outbound-lead-generation/';let oh=read(o);
 oh=oh.replace(/<p data-paint-solar-release="outbound"[\s\S]*?<\/p>/g,'');
 {
  const target=/<section class="related">/;assert(target.test(oh));
  oh=oh.replace(target,'<section class="related">'+items.map(({p,lab})=>'<p data-paint-solar-release="outbound">'+escape(lab.outbound)+' <a href="'+prefix+p.route+'">'+escape(lab.service)+' →</a></p>').join(''));
 }
 write(o,dateChange(oh,o));
 for(const [i,{p,lab}] of items.entries()){
  const adjacent=prefix+relatedRoutes[i];let ah=read(adjacent);
  ah=ah.replace(/<p data-paint-solar-release="adjacent"[\s\S]*?<\/p>/g,'');
  const target=/<section class="related">/;assert(target.test(ah),adjacent);
  ah=ah.replace(target,'<section class="related"><p data-paint-solar-release="adjacent">'+escape(relatedRelevance[l][i])+' <a href="'+prefix+p.route+'">'+escape(lab.service)+' →</a></p>');
  write(adjacent,dateChange(ah,adjacent));
 }

}
for(const url of changed){let cnt=0;sitemap=sitemap.replace(/<url><loc>([^<]+)<\/loc><lastmod>[^<]+<\/lastmod><\/url>/g,(m,u)=>u===url?(cnt++,'<url><loc>'+u+'</loc><lastmod>'+date+'</lastmod></url>'):m);assert.equal(cnt,1,url)}
fs.writeFileSync(path.join(root,'sitemap.xml'),sitemap);
let llms=fs.readFileSync(path.join(root,'llms.txt'),'utf8');
if(!llms.includes(site+routes[0]))llms+='\n## Commercial painting and solar prospecting\n\n- '+site+routes[0]+' — Managed B2B prospecting for established commercial painting contractors.\n- '+site+routes[1]+' — Managed B2B prospecting for commercial and industrial solar providers.\n';
fs.writeFileSync(path.join(root,'llms.txt'),llms);
console.log('Painting and solar release: eight localized service pages, four resources hubs and four outbound service links; homepage excluded.');
