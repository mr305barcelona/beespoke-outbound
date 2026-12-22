'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const asset=require('./asset-version');
const revision=require('../data/speaker-release-metadata-20261222');
const root=path.resolve(__dirname,'..'),site='https://outbound-lead-generation.com',date='2026-12-22';
const lang=['en','es','ca','fr'];
const en={labels:{speaker:'For speakers',service:'Outbound marketing for professional speakers',guide:'How to get more paid speaking engagements',comparison:'Speaker booking options',cta:'Discuss your speaking pipeline',book:'Book a conversation',related:'Plan your next speaking opportunity',relatedEyebrow:'Continue researching',final:'Explore whether focused outbound fits your speaking business',finalLead:'Bring one paid session, the kind of organization that buys it, and accounts you already cover.',price:'Outbound pricing and scope'},pages:require('../data/speaker-release-en-20261222.json')};
const data={en,...require('../data/speaker-release-locales-20261222')};
const escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const plain=x=>x.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
const pre=l=>l==='en'?'':'/'+l;
const file=r=>path.join(root,r.slice(1),'index.html');
const read=r=>fs.readFileSync(file(r),'utf8');
const write=(r,h)=>{fs.mkdirSync(path.dirname(file(r)),{recursive:true});fs.writeFileSync(file(r),h);};
const matched=(s,re)=>{let m=s.match(re);assert(m,'Missing template: '+re);return m[0]};
const group=(s,re)=>{let m=s.match(re);assert(m,'Missing template capture: '+re);return m[1]};
const booking='https://calendly.com/noahlevybuilds/30min';
const service=en.pages[0].route,guide=en.pages[1].route,compare=en.pages[2].route;
const schemaRe=/<script type="application\/ld\+json">([\s\S]*?)<\/script>/;
const schemaText=d=>'<script type="application/ld+json">'+JSON.stringify(d).replace(/</g,'\\u003c')+'</script>';
function changeMeta(h,a,n,v){const re=new RegExp('(<meta '+a+'="'+n+'" content=")[^"]*(")');assert(re.test(h),n);return h.replace(re,(_,a,b)=>a+escape(v)+b);}
let sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
const changed=new Set();
function updateDate(route,html){
 const canonical=site+route;
 html=html.replace(schemaRe,(_,raw)=>{const d=JSON.parse(raw);for(const n of d['@graph']||[d])if(n.dateModified&&['WebPage','Article','TechArticle'].includes(n['@type']))n.dateModified=date+'T00:00:00Z';return schemaText(d);});
 const times={en:'Updated December 22, 2026',es:'Actualizado el 22 de diciembre de 2026',ca:'Actualitzat el 22 de desembre de 2026',fr:'Mis à jour le 22 décembre 2026'};
 const l=route.match(/^\/(es|ca|fr)\//)?.[1]||'en';
 html=html.replace(/<time datetime="[^"]+">[^<]+<\/time>/,'<time datetime="'+date+'">'+times[l]+'</time>');
 html=html.replace(/(<p class="(?:j-)?meta">[\s\S]*? · )[^<]+(<\/p>)/,(_,a,b)=>a+times[l]+b);
 changed.add(canonical);return html;
}
const routeNames={en:['Home','Related resources','Article sections','Service','Guide','Comparison'],es:['Inicio','Recursos relacionados','Secciones','Servicio','Guía','Comparativa'],ca:['Inici','Recursos relacionats','Seccions','Servei','Guia','Comparativa'],fr:['Accueil','Ressources associées','Sections','Service','Guide','Comparatif']};
for(const l of lang){
 const d=data[l],labels=d.labels,prefix=pre(l),linkRoute=r=>prefix+r,rootNav=read(prefix+'/services/linkedin-lead-generation/');
 const sourcePath='/services/linkedin-lead-generation/',headSrc=group(rootNav,/(^[\s\S]*?)<\/head>/);
 const navSrc=matched(rootNav,/<header class="site-header journal-site-header">[\s\S]*?<\/header>/);
 const foot=matched(rootNav,/<footer>[\s\S]*?<\/footer>/);
 const skip=matched(rootNav,/<a class="skip-link"[^>]+>[\s\S]*?<\/a>/);
 const templateMeta=matched(rootNav,/<p class="meta">[\s\S]*?<\/p>/);
 const mobSummary=matched(rootNav,/<details class="mobile-toc"><summary>[\s\S]*?<\/summary>/);
 const asideStart=matched(rootNav,/<aside class="toc"><div class="toc-label">[\s\S]*?<\/div>/);
 const canonicalRoot=site+prefix;
 const rn=routeNames[l],names=[labels.service,labels.guide,labels.comparison];
 const timeLabels={en:'Updated December 22, 2026',es:'Actualizado el 22 de diciembre de 2026',ca:'Actualitzat el 22 de desembre de 2026',fr:'Mis à jour le 22 décembre 2026'};
 const meta=templateMeta.replace(/<time datetime="[^"]+">[^<]+<\/time>/,'<time datetime="'+date+'">'+timeLabels[l]+'</time>');
 for(let i=0;i<d.pages.length;i++){
  const p=d.pages[i],route=linkRoute(p.route),url=site+route,heading=p.heading;
  let head=headSrc.replaceAll(sourcePath,p.route);
  head=head.replace(/<title>[^<]+<\/title>/,'<title>'+escape(p.title)+'</title>');
  for(const [a,n,v] of [['name','description',p.description],['property','og:title',p.title],['property','og:description',p.description],['name','twitter:title',p.title],['name','twitter:description',p.description]])head=changeMeta(head,a,n,v);
  head=head.replace(schemaRe,(_,raw)=>{const old=JSON.parse(raw)['@graph'];const common=old.filter(n=>n['@id']===site+'/#organization'||n['@id']===site+'/about/noah-levy/#person');
    const page={'@type':'WebPage','@id':url+'#page',url,name:heading,description:p.description,inLanguage:l,dateModified:date+'T00:00:00Z',author:{'@id':site+'/about/noah-levy/#person'},mainEntity:{'@id':url+(i===0?'#service':'#article')}};
    const main=i===0?{'@type':'Service','@id':url+'#service',url,name:labels.service,description:p.description,provider:{'@id':site+'/#organization'},mainEntityOfPage:{'@id':url+'#page'}}:{'@type':'Article','@id':url+'#article',headline:heading,description:p.description,inLanguage:l,datePublished:date+'T00:00:00Z',dateModified:date+'T00:00:00Z',author:{'@id':site+'/about/noah-levy/#person'},publisher:{'@id':site+'/#organization'},mainEntityOfPage:{'@id':url+'#page'},image:[site+'/assets/social/beespoke-og.png']};
    const nodes=[page,main,...common];const qa=[...p.body.matchAll(/<details><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)];
    if(qa.length) nodes.push({'@type':'FAQPage','@id':url+'#faq',mainEntity:qa.map(m=>({'@type':'Question',name:plain(m[1]),acceptedAnswer:{'@type':'Answer',text:plain(m[2])}}))});
    nodes.push({'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:rn[0],item:canonicalRoot+'/'},{'@type':'ListItem',position:2,name:heading,item:url}]});
    return schemaText({'@context':'https://schema.org','@graph':nodes});
  });
  const nav=navSrc.replaceAll(sourcePath,p.route);
  const titleLinks=[...p.body.matchAll(/<section id="([^"]+)"><h2>([\s\S]*?)<\/h2>/g)].map(m=>'<a href="#'+m[1]+'">'+m[2]+'</a>').join('');assert(titleLinks);
  const actions=l==='en'?p.actions:'<a class="button" href="'+(i===0?booking:linkRoute(service))+'">'+escape(i===0?labels.cta:labels.service)+'</a><a class="secondary" href="#'+p.anchor+'">'+escape(p.secondary)+'</a>';
  const cards=[...d.pages.map((v,j)=>({route:linkRoute(v.route),name:names[j],kind:rn[j+3]})),{route:prefix+'/pricing/',name:labels.price,kind:rn[1]}].map(x=>'<a href="'+x.route+'"><small>'+escape(x.kind)+'</small><strong>'+escape(x.name)+'</strong><span aria-hidden="true">→</span></a>').join('');
  const breadcrumbs='<div class="breadcrumbs"><a href="'+prefix+'/">'+rn[0]+'</a><span>/</span><span>'+escape(labels.speaker)+'</span></div>';
  const hero='<header class="hero"><p class="eyebrow">'+escape(p.eyebrow)+'</p><h1>'+escape(heading)+'</h1><p class="answer">'+escape(p.lead)+'</p><div class="hero-actions">'+actions+'</div>'+meta+'</header>';
  const toc=mobSummary+'<nav aria-label="'+rn[2]+'">'+titleLinks+'</nav></details><div class="article-grid">'+asideStart+titleLinks+'<div class="toc-progress"><span></span></div></aside><article>'+p.body+'</article></div>';
  const related='<section class="related"><p class="eyebrow">'+escape(labels.relatedEyebrow)+'</p><h2>'+escape(labels.related)+'</h2><div class="speaker-resources">'+cards+'</div></section>';
  const cta='<section class="final-cta"><h2>'+escape(labels.final)+'</h2><p>'+escape(labels.finalLead)+'</p><a class="button" href="'+booking+'">'+escape(labels.book)+'</a></section>';
  const out=head+'<link rel="stylesheet" href="'+asset('/speaker-marketing.css')+'"></head><body class="journal-article">'+skip+nav+'<main id="main-content">'+breadcrumbs+hero+toc+related+cta+'</main>'+foot+'</body></html>\n';
  assert(!/private-preview-booking|noindex|speaker-preview\.css/.test(out),'preview-only content leaked: '+route);
  write(route,out);if(!sitemap.includes('<loc>'+url+'</loc>'))sitemap=sitemap.replace('</urlset>','  <url><loc>'+url+'</loc><lastmod>'+date+'</lastmod></url>\n</urlset>');changed.add(url);
 }
 // Add three rows to each existing Resources page without touching global navigation.
 const resRoute=prefix+'/resources/';let h=read(resRoute);
 // Keep the four featured resources intact; surface the three speaker rows next.
 h=h.replace(/<li class="journal-resource-row"[^>]*data-speaker-release="resource"[\s\S]*?<\/li>/g,'');
 const actionLabels={en:['View service','Read guide','Read guide'],es:['Ver el servicio','Leer la guía','Leer la guía'],ca:['Veure el servei','Llegeix la guia','Llegeix la guia'],fr:['Voir le service','Lire le guide','Lire le guide']};
 const rows=d.pages.map((p,i)=>'<li class="journal-resource-row" data-resource-group="execution" data-resource-topics="planning linkedin email speakers" data-speaker-release="resource"><p class="journal-resource-type">'+escape(labels.speaker)+'</p><a class="journal-resource-link" href="'+prefix+p.route+'" aria-labelledby="resource-title-speaker-'+i+'"><div><h2 id="resource-title-speaker-'+i+'">'+escape(names[i])+'</h2><p>'+escape(p.description)+'</p></div><span class="journal-resource-action" aria-hidden="true">'+actionLabels[l][i]+' →</span></a></li>').join('');
 const listRe=/(<ul class="journal-resource-list" id="resource-list">(?:[\s\S]*?<\/li>){4})/;
 assert(listRe.test(h));h=h.replace(listRe,(_,start)=>start+rows);
 if(!h.includes('data-resource-filter="speakers"')){
  const filterRe=/(<button type="button" data-resource-filter="planning"[^>]*>[^<]+<\/button>)/;
  assert(filterRe.test(h));h=h.replace(filterRe,(_,button)=>button+'<button type="button" data-resource-filter="speakers" aria-pressed="false">'+escape(labels.speaker)+'</button>');
 }
 h=h.replace(schemaRe,(_,raw)=>{const graph=JSON.parse(raw),items=graph['@graph'].find(n=>n['@type']==='ItemList');const urls=d.pages.map(p=>site+prefix+p.route);items.itemListElement=items.itemListElement.filter(x=>!urls.includes(x.url));items.itemListElement.splice(4,0,...d.pages.map((p,i)=>({'@type':'ListItem',url:urls[i],name:names[i]})));items.itemListElement.forEach((v,i)=>v.position=i+1);return schemaText(graph);});
 write(resRoute,updateDate(resRoute,h));
}
const edits={
 en:{
  speaker:['For established professional speakers looking for paid corporate or association work, see our managed speaker marketing service.',service,'Speaker marketing for established professionals'],
  cold:['If you want a provider to manage research, copy, outreach and handoff, the standard Beespoke cold email and/or LinkedIn plan is USD 1,500 per month, or EUR 1,500 in Europe, with a three-month minimum; tools and data are separate. Ask for dated cold-email evidence with the reporting period, denominator and handoff definition. LinkedIn outcomes are not evidence of cold-email performance.','/services/cold-email-lead-generation/','Compare the service scope','/guides/cold-email-agency-pricing/','Compare pricing and quote terms'],
  linkedin:['See a historical LinkedIn prospecting case from cybersecurity: it documents account selection, senior buyer roles and relevant conversations. It does not establish a typical meeting rate or forecast outcomes for another campaign.','/case-studies/cybersecurity-linkedin-lead-generation/','Review the evidence and its limits'],
  linkedinGuide:['If you want founder-led managed LinkedIn outreach rather than software alone, review Beespoke’s scope, target approval, qualification and handoff.','/services/linkedin-lead-generation/','Review the managed LinkedIn service'],
  sdr:['This is a managed prospecting campaign, not an offer of a dedicated full-time SDR. If you need a dedicated rep, phone-heavy coverage or an enterprise SDR pod, compare those operating models before buying.','/guides/best-outsourced-sdr-companies/','Compare SDR providers and operating models'],
  sdrGuide:['Need a focused managed cold email and/or LinkedIn campaign rather than dedicated staff? Review Beespoke’s scope, ownership and current fee before comparing proposals.','/services/outsourced-sdr/','Explore the managed campaign option'],
  appointment:['Requesting a B2B appointment-setting quote? Define the exact account and buyer, interest threshold, who screens the response and what counts as a held qualified meeting. Compare fees, tools, data and commitment together, not just cost per booking.','/guides/appointment-setting-pricing/','Compare appointment-setting quote models'],
  appointmentGuide:['Ready to hire rather than benchmark prices? Specify the same qualification criteria, handoff owner and total commitment in every proposal; compare a booked meeting with a held qualified meeting rather than treating them as equivalent.','/services/b2b-appointment-setting/','Review the managed appointment-setting service'],
  cyber:['Our anonymized cybersecurity example is specifically LinkedIn prospecting for senior security buyers. It describes relevant conversations and meetings, but lacks a reconciled reporting period or held-call cohort. It is not a forecast or cold-email case.','/case-studies/cybersecurity-linkedin-lead-generation/','Read the historical LinkedIn case'],
  manufacturing:['Before contacting an industrial account, agree capability, materials, capacity, specification fit, geography and the owner of technical qualification. A drawing request or an RFQ is not a purchase order; record the actual handoff.','/services/outbound-lead-generation/','Review managed outbound scope','/services/cold-email-lead-generation/','Compare email outreach'],
  outbound:['Before delegating outreach, decide which team owns research, individual messages, replies, qualification and discovery. If you are an established paid professional speaker, a dedicated buyer-research path is available.',service,'Explore speaker outreach'],
  compare:['Compare the campaign work and owner responsibilities before choosing software or managed execution. For qualified buyers who want the work managed, see the current scope and terms.','/services/outbound-lead-generation/','Review the outbound service']
 },
 es:{
  speaker:['Si ya vendes conferencias o talleres remunerados, consulta nuestro servicio de prospección gestionada para ponentes profesionales.',service,'Marketing para ponentes profesionales'],
  linkedin:['Nuestro caso histórico de ciberseguridad describe prospección por LinkedIn, roles sénior y conversaciones relevantes. No establece una tasa habitual de reuniones ni predice otros resultados.','/case-studies/cybersecurity-linkedin-lead-generation/','Consulta la evidencia y sus límites'],
  linkedinGuide:['Si necesitas prospección gestionada por LinkedIn en lugar de solo software, revisa el alcance, aprobación de públicos, cualificación y traspaso de Beespoke.','/services/linkedin-lead-generation/','Consulta nuestro servicio de LinkedIn'],
  sdr:['Se trata de una campaña gestionada, no de ofrecer un SDR dedicado a tiempo completo. Compara los modelos si necesitas personal exclusivo, muchas llamadas o un equipo SDR empresarial.','/guides/best-outsourced-sdr-companies/','Compara modelos de SDR'],
  sdrGuide:['¿Necesitas una campaña gestionada de correo frío o LinkedIn en vez de personal dedicado? Revisa el alcance, responsabilidades y tarifa vigente antes de comparar ofertas.','/services/outsourced-sdr/','Consulta la campaña gestionada'],
  appointment:['Para pedir presupuesto, define cuentas y compradores, interés mínimo, responsable de cualificación y requisitos de reunión celebrada y cualificada. Compara las tarifas, herramientas, datos y compromiso total.','/guides/appointment-setting-pricing/','Compara modelos de presupuesto'],
  appointmentGuide:['Si quieres contratar en vez de comparar precios, exige los mismos criterios de cualificación, responsable y compromiso. Separa reuniones reservadas y reuniones celebradas y cualificadas.','/services/b2b-appointment-setting/','Consulta el servicio de concertación de citas'],
  cyber:['Nuestro caso anonimizado aborda prospección por LinkedIn para responsables sénior de ciberseguridad. Describe conversaciones y reuniones, pero no dispone de un periodo reconciliado ni demuestra resultados futuros.','/case-studies/cybersecurity-linkedin-lead-generation/','Lee el caso histórico de LinkedIn'],
  manufacturing:['Antes de contactar a una cuenta industrial, acuerda capacidad, materiales, especificaciones, mercado y responsable de cualificación técnica. Una petición de planos o presupuesto no es una orden de compra.','/services/outbound-lead-generation/','Consulta el alcance de prospección','/services/cold-email-lead-generation/','Consulta el correo frío'],
  outbound:['Antes de delegar la prospección, define quién investiga, escribe, responde, cualifica y dirige las conversaciones. Si ya vendes conferencias remuneradas, tenemos una vía específica de investigación de compradores.',service,'Prospección para ponentes'],
  compare:['Compara el trabajo y las responsabilidades antes de elegir software o ejecución gestionada. Si necesitas delegar la campaña, consulta el alcance y las condiciones vigentes.','/services/outbound-lead-generation/','Consulta el servicio de prospección']
 },
 ca:{
  speaker:['Si ja vens conferències o tallers remunerats, consulta el nostre servei de prospecció gestionada per a ponents professionals.',service,'Màrqueting per a ponents professionals'],
  linkedin:['El cas històric de ciberseguretat descriu prospecció per LinkedIn, rols sèniors i converses rellevants. No estableix una taxa típica de reunions ni prediu altres resultats.','/case-studies/cybersecurity-linkedin-lead-generation/','Consulta l’evidència i els límits'],
  linkedinGuide:['Si vols prospecció gestionada per LinkedIn en comptes de només programari, revisa l’abast, aprovació de públics, qualificació i traspàs de Beespoke.','/services/linkedin-lead-generation/','Consulta el servei de LinkedIn'],
  sdr:['És una campanya gestionada, no una oferta d’un SDR dedicat a temps complet. Compara models si necessites personal exclusiu, moltes trucades o un equip SDR empresarial.','/guides/best-outsourced-sdr-companies/','Compara els models SDR'],
  sdrGuide:['Necessites una campanya gestionada de correu fred o LinkedIn en lloc de personal dedicat? Revisa l’abast, responsabilitats i quota vigent.','/services/outsourced-sdr/','Consulta la campanya gestionada'],
  appointment:['Per demanar pressupost, defineix comptes i compradors, interès mínim, responsable de qualificació i requisits d’una reunió celebrada i qualificada. Compara quotes, eines, dades i compromís total.','/guides/appointment-setting-pricing/','Compara models de pressupost'],
  appointmentGuide:['Si vols contractar en comptes de comparar preus, exigeix els mateixos criteris de qualificació, responsable i compromís. Separa reunions reservades i reunions celebrades i qualificades.','/services/b2b-appointment-setting/','Consulta el servei de concertació de reunions'],
  cyber:['El cas anonimitzat tracta de prospecció per LinkedIn per a responsables sèniors de ciberseguretat. Descriu converses i reunions, però no hi ha període reconciliat ni previsió de resultats futurs.','/case-studies/cybersecurity-linkedin-lead-generation/','Llegeix el cas històric de LinkedIn'],
  manufacturing:['Abans de contactar un compte industrial, acorda capacitat, materials, especificacions, mercat i responsable de qualificació tècnica. Una sol·licitud de plànols o pressupost no és una comanda.','/services/outbound-lead-generation/','Consulta l’abast de prospecció','/services/cold-email-lead-generation/','Consulta el correu fred'],
  outbound:['Abans de delegar la prospecció, defineix qui investiga, escriu, respon, qualifica i dirigeix les converses. Si ja vens conferències remunerades, hi ha una via específica de recerca de compradors.',service,'Prospecció per a ponents'],
  compare:['Compara el treball i les responsabilitats abans de triar programari o execució gestionada. Si necessites delegar la campanya, consulta l’abast i les condicions vigents.','/services/outbound-lead-generation/','Consulta el servei de prospecció']
 },
 fr:{
  speaker:['Si vous vendez déjà des conférences ou ateliers rémunérés, découvrez notre service de prospection gérée pour conférenciers professionnels.',service,'Marketing pour conférenciers professionnels'],
  linkedin:['Notre cas historique de cybersécurité décrit la prospection LinkedIn, les décideurs seniors et les conversations pertinentes. Il ne permet pas de définir un taux de rendez-vous habituel ni de prédire d’autres résultats.','/case-studies/cybersecurity-linkedin-lead-generation/','Consulter les preuves et leurs limites'],
  linkedinGuide:['Si vous recherchez une prospection LinkedIn gérée plutôt qu’un logiciel seul, consultez le périmètre, la validation des publics, la qualification et le passage de relais de Beespoke.','/services/linkedin-lead-generation/','Consulter notre service LinkedIn'],
  sdr:['Il s’agit d’une campagne gérée, pas de la mise à disposition d’un SDR dédié à temps plein. Comparez les modèles si vous avez besoin de personnel dédié, d’appels intensifs ou d’une équipe SDR.','/guides/best-outsourced-sdr-companies/','Comparer les modèles SDR'],
  sdrGuide:['Vous recherchez une campagne gérée d’e-mail ou LinkedIn plutôt que du personnel dédié ? Consultez le périmètre, les responsabilités et le forfait actuel.','/services/outsourced-sdr/','Découvrir la campagne gérée'],
  appointment:['Pour demander un devis, définissez comptes et acheteurs, seuil d’intérêt, responsable de qualification et définition du rendez-vous tenu et qualifié. Comparez forfaits, outils, données et engagement total.','/guides/appointment-setting-pricing/','Comparer les modèles de devis'],
  appointmentGuide:['Pour engager un prestataire plutôt que comparer des prix, exigez les mêmes critères, le responsable et l’engagement. Distinguez rendez-vous pris et rendez-vous tenus et qualifiés.','/services/b2b-appointment-setting/','Consulter le service de prise de rendez-vous'],
  cyber:['Notre cas anonymisé porte sur la prospection LinkedIn vers des responsables seniors de cybersécurité. Il décrit des conversations et rendez-vous, mais ne dispose pas d’une période réconciliée et ne constitue pas une prévision.','/case-studies/cybersecurity-linkedin-lead-generation/','Lire le cas historique LinkedIn'],
  manufacturing:['Avant de contacter un compte industriel, validez capacités, matériaux, spécifications, marché et responsable de qualification technique. Une demande de plans ou de devis n’est pas une commande.','/services/outbound-lead-generation/','Consulter le périmètre de prospection','/services/cold-email-lead-generation/','Consulter la prospection par e-mail'],
  outbound:['Avant de déléguer, définissez les responsables de recherche, messages, réponses, qualification et échanges commerciaux. Pour les conférenciers qui vendent déjà leurs interventions, un parcours spécifique est disponible.',service,'Prospection pour conférenciers'],
  compare:['Comparez le travail et les responsabilités avant de choisir logiciel ou exécution gérée. Si vous souhaitez déléguer, consultez le périmètre et les conditions du service.','/services/outbound-lead-generation/','Consulter le service de prospection']
 }
};
const routes={speaker:'/pricing/',cold:'/guides/cold-email-agency/',linkedin:'/services/linkedin-lead-generation/',linkedinGuide:'/guides/best-linkedin-lead-generation-agencies/',sdr:'/services/outsourced-sdr/',sdrGuide:'/guides/best-outsourced-sdr-companies/',appointment:'/services/b2b-appointment-setting/',appointmentGuide:'/guides/appointment-setting-pricing/',cyber:'/industries/cybersecurity-lead-generation/',manufacturing:'/industries/manufacturing-lead-generation/',outbound:'/services/outbound-lead-generation/',compare:'/compare/lead-generation-agency-vs-software/'};
for(const l of lang)for(const [key,values]of Object.entries(edits[l])){
 const route=pre(l)+routes[key];let h=read(route);
 if(!h.includes('data-speaker-release="'+key+'"')){
  let text=escape(values[0])+' '+values.slice(1).reduce((a,v,i,arr)=>i%2===0?a.concat('<a href="'+pre(l)+v+'">'+escape(arr[i+1])+'</a>'):a,[]).join(' · ')+'.';
  const para='<p data-speaker-release="'+key+'">'+text+'</p>';
  const pat=/(<h1(?:\s[^>]*)?>[\s\S]*?<\/h1>\s*<p(?:\s[^>]*)?>[\s\S]*?<\/p>)/;
  assert(pat.test(h),route);h=h.replace(pat,'$1'+para);
 }
 if(l==='en'&&key==='cold'){
  const title=revision.cold.title,desc=revision.cold.description;
  h=h.replace(/<title>[^<]+<\/title>/,'<title>'+escape(title)+'</title>');
  for(const [a,n,value]of [['name','description',desc],['property','og:title',title],['property','og:description',desc],['name','twitter:title',title],['name','twitter:description',desc]])h=changeMeta(h,a,n,value);
  h=h.replace(schemaRe,(_,raw)=>{const d=JSON.parse(raw);for(const n of d['@graph']||[d])if(['WebPage','Article','TechArticle'].includes(n['@type'])&&n.description)n.description=desc;return schemaText(d);});
 }
 write(route,updateDate(route,h));
}
for(const url of changed){let cnt=0;sitemap=sitemap.replace(/<url><loc>([^<]+)<\/loc><lastmod>[^<]+<\/lastmod><\/url>/g,(m,u)=>u===url?(cnt++,'<url><loc>'+u+'</loc><lastmod>'+date+'</lastmod></url>'):m);assert.equal(cnt,1,url);}
fs.writeFileSync(path.join(root,'sitemap.xml'),sitemap);
let llms=fs.readFileSync(path.join(root,'llms.txt'),'utf8');
if(!llms.includes(site+service))llms=llms.replace('## Pricing and buying guidance','## Professional speaker outreach\n\n- Managed speaker marketing for established professional speakers: '+site+service+'\n- Guide to getting more paid speaking engagements: '+site+guide+'\n- Comparison of agents, platforms and managed outreach: '+site+compare+'\n\n## Pricing and buying guidance');
fs.writeFileSync(path.join(root,'llms.txt'),llms);
console.log('Speaker release: 12 localized pages, 4 resource hubs and '+changed.size+' total dated public route updates; homepage not an input/output.');
