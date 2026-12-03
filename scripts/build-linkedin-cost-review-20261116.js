'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),asset=require('./asset-version');
const root=path.resolve(__dirname,'..'),route='/guides/linkedin-lead-generation-agency-cost/',date='2026-11-16';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paragraph=s=>'<p>'+esc(s)+'</p>';
const table=t=>'<div class="table-wrap" role="region" tabindex="0" aria-label="'+esc(t.caption)+'"><table><caption>'+esc(t.caption)+'</caption><thead><tr>'+t.heads.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+t.rows.map(([h,...cells])=>'<tr><th scope="row">'+esc(h)+'</th>'+cells.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const body=c=>(c.paragraphs||[]).map(paragraph).join('')+(c.list?'<ul>'+c.list.map(v=>'<li>'+esc(v)+'</li>').join('')+'</ul>':'')+(c.table?table(c.table):'')+(c.after?paragraph(c.after):'');
const section=(id,c)=>'<section id="'+id+'" tabindex="-1"><h2>'+esc(c.title)+'</h2>'+body(c)+'</section>';
let sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
for(const lang of ['en','es','ca','fr']){
 const c=require('../data/linkedin-cost-review-20261116/'+lang+'.json'),prefix=lang==='en'?'':'/'+lang,file=path.join(root,(prefix+route).slice(1),'index.html');let h=fs.readFileSync(file,'utf8');
 assert(!h.includes('linkedin-cost-review.css'));const original=h.match(/<article>([^]*?)<\/article>/)[1],sections=new Map([...original.matchAll(/<section\b[^>]*id="([^"]+)"[^>]*>[^]*?<\/section>/g)].map(m=>[m[1],m[0]])),oldIds=[...h.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),oldHrefs=new Set([...h.matchAll(/href="([^"]+)"/g)].map(m=>m[1]));
 const worked=sections.get('worked-quote-review');assert(worked);let content=original;
 for(const [id,copy]of Object.entries(c.sections)){
  const old=sections.get(id);assert(old,id);const links=[...old.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>[^]*?<\/a>/g)].map(m=>m[0]);content=content.replace(old,old.match(/^<section\b[^>]*>/)[0]+'<h2>'+esc(copy.title)+'</h2>'+body(copy)+(links.length?'<p>'+links.join(' ')+'</p>':'')+'</section>');
 }
 if (lang === 'en') {
  const sectionId = 'compare-proposals-with-an-evidence-pack';
  const evidenceSection = content.match(new RegExp('<section\\b[^>]*id="' + sectionId + '"[^>]*>[\\s\\S]*?</section>'));
  assert(evidenceSection, 'Missing the LinkedIn cost guide evidence section');
  const shortlistLink = '<p>Still choosing who to ask for a quote? <a href="/guides/best-linkedin-lead-generation-agencies/">Compare LinkedIn lead generation agencies by the work they handle</a>, then send each finalist the same brief.</p>';
  content = content.replace(evidenceSection[0], evidenceSection[0].replace('</section>', shortlistLink + '</section>'));
 }
 const brief=c.brief,oldBrief=sections.get('linkedin-quote-normalizer');assert.equal(brief.fields.length,7);content=content.replace(oldBrief,'<section class="original-tool" id="linkedin-quote-normalizer" tabindex="-1"><h2>'+esc(brief.title)+'</h2>'+paragraph(brief.intro)+'<details class="quote-brief"><summary>'+esc(brief.summary)+'</summary><dl class="brief-fields">'+brief.fields.map(([name,value])=>'<div><dt>'+esc(name)+'</dt><dd>'+esc(value)+'</dd></div>').join('')+'</dl></details></section>');
 const billing=content.match(/<section\b[^>]*id="define-the-billing-event-before-signing"[^>]*>[^]*?<\/section>/)[0];content=content.replace(billing,billing+section('compare-the-same-mature-cohort',c.cohort));
 const own=content.match(/<section\b[^>]*id="beespoke-pricing-in-context"[^>]*>[^]*?<\/section>/)[0];content=content.replace(own,section('test-contribution-before-committing',c.economics)+own);
 assert.equal((content.match(/<aside class="inline-cta">/g)||[]).length,2);content=content.replace(/<aside class="inline-cta">[^]*?<\/aside>/g,'');
 const oldFAQ=sections.get('frequently-asked-questions');assert.equal(c.faqs.length,7);content=content.replace(oldFAQ,oldFAQ.match(/^<section\b[^>]*>/)[0]+oldFAQ.match(/<h2>[^]*?<\/h2>/)[0]+c.faqs.map(([q,a])=>'<details><summary>'+esc(q)+'</summary>'+paragraph(a)+'</details>').join('')+'</section>');
 const source=sections.get('sources');let pcount=0;const revisedSource=source.replace(/<p\b[^>]*>[^]*?<\/p>/g,m=>pcount++===0?paragraph(c.sourceIntro)+paragraph(c.sourceDate):pcount===2?paragraph(c.sourceDate):m);assert.equal(pcount,1);const referenceLabels={en:['Stackmatix guide to LinkedIn lead-generation agencies','Flocurve guide to LinkedIn lead-generation costs'],es:['Guía de Stackmatix sobre agencias de generación de leads en LinkedIn','Guía de Flocurve sobre el coste de generar leads en LinkedIn'],ca:['Guia de Stackmatix sobre agències de generació de leads a LinkedIn','Guia de Flocurve sobre el cost de generar leads a LinkedIn'],fr:['Guide de Stackmatix sur les agences de génération de leads sur LinkedIn','Guide de Flocurve sur le coût de la génération de leads sur LinkedIn']};let refIndex=0;const finalSource=revisedSource.replace(/(<span class="source-reference">)[^]*?( \([^]*?<\/span>)/g,(_,a,b)=>a+esc(referenceLabels[lang][refIndex++])+b);assert.equal(refIndex,2);content=content.replace(source,finalSource);
 assert(content.includes(worked),'Original worked calendar must remain exact');h=h.replace('<article>'+original+'</article>','<article>'+content+'</article>');
 const label=h.match(/<p class="eyebrow">([^]*?)<\/p>/)[1];assert(label.includes('2026'));assert(h.split(label).length>=3);h=h.replaceAll(label,esc(c.label));
 h=h.replace(/(<p class="answer">)[^]*?(<\/p>)/,(_,a,b)=>a+esc(c.answer)+b).replace('class="journal-article','class="journal-article linkedin-cost-review');assert.equal((h.match(/<time /g)||[]).length,1);h=h.replace(/<time datetime="[^"]+">[^<]+<\/time>/,'<time datetime="'+date+'">'+esc(c.updated)+'</time>');
 h=h.replace(/<script type="application\/ld\+json">([^]*?)<\/script>/,(_,raw)=>{const d=JSON.parse(raw);for(const n of d['@graph']||[d]){if(['WebPage','Article','TechArticle'].includes(n['@type'])&&n.dateModified)n.dateModified=date+'T00:00:00Z';if(n['@type']==='FAQPage')n.mainEntity=c.faqs.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}));}return'<script type="application/ld+json">'+JSON.stringify(d).replace(/</g,'\\u003c')+'</script>';});
 const toc=[...content.matchAll(/<section\b[^>]*id="([^"]+)"[^>]*>[^]*?<h2>([^]*?)<\/h2>/g)].map(m=>'<a href="#'+m[1]+'">'+m[2]+'</a>').join('');h=h.replace(/(<details class="mobile-toc">[^]*?<nav\b[^>]*>)[^]*?(<\/nav>)/,(_,a,b)=>a+toc+b).replace(/(<aside class="toc">[^]*?<\/div>)[^]*?(<div class="toc-progress">)/,(_,a,b)=>a+toc+b);
 h=h.replace('</head>','<link rel="stylesheet" href="'+asset('/linkedin-cost-review.css')+'"></head>');for(const id of oldIds)assert(h.includes('id="'+id+'"'),'Lost anchor '+lang+' '+id);const newHrefs=new Set([...h.matchAll(/href="([^"]+)"/g)].map(m=>m[1]));for(const href of oldHrefs)assert(newHrefs.has(href),'Lost href '+lang+' '+href);fs.writeFileSync(file,h);
 const url='https://outbound-lead-generation.com'+prefix+route;let n=0;sitemap=sitemap.replace(/<url><loc>([^<]+)<\/loc><lastmod>[^<]+<\/lastmod><\/url>/g,(m,u)=>u===url?(n++,'<url><loc>'+u+'</loc><lastmod>'+date+'</lastmod></url>'):m);assert.equal(n,1);
}
fs.writeFileSync(path.join(root,'sitemap.xml'),sitemap);console.log('LinkedIn agency cost: four complete native reviews, exact original workload example, seven-field brief and fictional comparable economics; no new provider claims.');
