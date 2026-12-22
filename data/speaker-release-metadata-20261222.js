'use strict';
const date='2026-12-22';
const existing=['/pricing/','/resources/','/services/linkedin-lead-generation/','/guides/best-linkedin-lead-generation-agencies/','/services/outsourced-sdr/','/guides/best-outsourced-sdr-companies/','/services/b2b-appointment-setting/','/guides/appointment-setting-pricing/','/industries/cybersecurity-lead-generation/','/industries/manufacturing-lead-generation/','/services/outbound-lead-generation/','/compare/lead-generation-agency-vs-software/'];
const routes=new Set([...['','/es','/ca','/fr'].flatMap(p=>existing.map(r=>p+r)),'/guides/cold-email-agency/']);
const labels={en:'Updated December 22, 2026',es:'Actualizado el 22 de diciembre de 2026',ca:'Actualitzat el 22 de desembre de 2026',fr:'Mis à jour le 22 décembre 2026'};
const cold={title:'How to Choose a Cold Email Agency: Scope, Pricing & Proof | Beespoke',description:'Compare cold email agencies by research, message quality, qualification, handoff, evidence and price. Use the buyer checklist before signing a proposal.',updated:labels.en};
const has=r=>routes.has(r), dateFor=(r,v)=>has(r)?date:v, labelFor=(r,v)=>has(r)?labels[r.match(/^\/(es|ca|fr)\//)?.[1]||'en']:v;
module.exports={date,has,routes,dateFor,labelFor,cold};
