'use strict';

const revision = '2026-12-03';
const decisions = [
  {
    route: '/services/cold-email-lead-generation/',
    after: '<section id="what-beespoke-manages-in-a-cold-email-campaign"><h2>What Beespoke manages in a cold email campaign</h2>',
    answer: `<h3>What to expect in the first month</h3><ol>
<li><strong>Agree who should hear from you.</strong> Review a sample account, the buyer role, the reason for contact and the exclusions. Approve the evidence we can use before anyone receives a message.</li>
<li><strong>Approve a finished example.</strong> Review the sender setup, a verified contact record, the full opening email and the follow-up as the buyer would see them.</li>
<li><strong>Review the replies that change a decision.</strong> If people keep referring us to a different role, revisit the buyer definition. If the right people reply with the same objection, review the offer or message before expanding the list.</li>
</ol><p>Setup and launch timing depend on sender readiness and approvals. If you’re still deciding what to delegate, use the <a href="/guides/cold-email-agency/">cold email agency buyer guide</a> to review the work and handoff side by side.</p>`
  },
  {
    route: '/services/outbound-lead-generation/',
    evidence: `<p>In a cybersecurity campaign, Beespoke researched where security decisions were made and used that research to contact the right people. The campaign booked meetings with senior security leaders.</p><p>In a media partnership campaign, Beespoke looked for the people responsible for brand and partnership decisions. The outreach opened conversations with contacts in those roles.</p>`,
    after: '<section id="what-beespoke-manages"><h2>What Beespoke manages</h2>',
    answer: `<h3>Which cold outreach channel should you start with?</h3><ul>
<li><strong>Cold email.</strong> Start here when a buyer’s role and work address can be verified and you can explain the reason for reaching out in a short email.</li>
<li><strong>Cold LinkedIn.</strong> Start here when the buyer is active there and the sender’s profile helps explain why the conversation makes sense.</li>
<li><strong>Both.</strong> Use one contact list and reply history, choose the first channel for each buyer, and pause the other sequence once a conversation starts.</li>
</ul><p>See what’s involved in <a href="/services/cold-email-lead-generation/">managed cold email</a> and <a href="/services/linkedin-lead-generation/">managed LinkedIn outreach</a> before you choose a channel.</p><p>If you’ve chosen LinkedIn and need help running it, <a href="/guides/best-linkedin-lead-generation-agencies/">compare LinkedIn lead generation agencies</a> by who handles targeting, replies and qualification.</p>`,
    opening: [
      'Beespoke provides that focused outbound system through a senior four-person team; the broader B2B lead generation hub explains how it fits the complete acquisition decision.',
      'Beespoke manages cold email and LinkedIn outreach, with founder-led delivery. The broader B2B lead generation hub explains how outbound fits your acquisition plan.'
    ]
  },
  {
    route: '/es/services/outbound-lead-generation/',
    revisionLabel: 'Actualizado el 3 de diciembre de 2026',
    evidence: `<p>En una campaña de ciberseguridad, Beespoke investigó dónde se tomaban las decisiones de seguridad y utilizó esa información para contactar con las personas adecuadas. La campaña consiguió reuniones con responsables sénior de seguridad.</p><p>En una campaña de alianzas en el sector de los medios, Beespoke buscó a quienes tomaban las decisiones sobre marca y colaboraciones. La campaña abrió conversaciones con personas que desempeñaban esas funciones.</p>`
  },
  {
    route: '/ca/services/outbound-lead-generation/',
    revisionLabel: 'Actualitzat el 3 de desembre de 2026',
    evidence: `<p>En una campanya de ciberseguretat, Beespoke va investigar on es prenien les decisions de seguretat i va fer servir aquesta informació per contactar amb les persones adequades. La campanya va concertar reunions amb responsables sèniors de seguretat.</p><p>En una campanya d’aliances en el sector dels mitjans, Beespoke va buscar les persones que prenien les decisions sobre marca i col·laboracions. La campanya va obrir converses amb persones que exercien aquestes funcions.</p>`
  },
  {
    route: '/services/linkedin-lead-generation/',
    evidenceAnchor: 'evidence-from-cybersecurity-outreach',
    evidence: `<p>In one cybersecurity LinkedIn campaign, Beespoke used account and role research to find relevant security buyers. The outreach booked meetings with people in those roles.</p><p>When you review a sample, check that the reason for contact makes sense from the buyer’s point of view. Results depend on the audience, sender profile and offer.</p>`,
    after: '<section id="what-is-included"><h2>What is included</h2>',
    answer: `<h3>What you approve before LinkedIn outreach starts</h3><p>Review the sender profile, a sample of the target list, and the full invitation and follow-up sequence. For each sample contact, check why the account fits, why this person is the right buyer, and what the sender can honestly say. Agree how we handle a reply, an existing relationship and a request to stop.</p><p>If several suitable buyers rarely use LinkedIn, compare <a href="/services/cold-email-lead-generation/">managed cold email</a> before committing the whole list to one channel.</p>`
  },
  {
    route: '/services/outsourced-sdr/',
    after: '<section id="managed-linkedin-scope"><h2>What Beespoke manages for 1,500 USD per month</h2>',
    answer: `<h3>What do you hand over when you outsource SDR or BDR work?</h3><p>For Beespoke’s managed outbound service, you delegate account research, prospecting, follow-ups, reply handling and meeting handoff. You keep approval of the offer, targeting and qualification rules, as well as discovery and closing.</p><p>If you need someone to work directly in your CRM under a sales manager, compare dedicated SDR or BDR staffing. If you need someone to own a defined outreach campaign, compare the work and handoff in the <a href="/compare/sdr-vs-bdr-outsourcing/">SDR vs. BDR outsourcing guide</a> and the <a href="/guides/best-outsourced-sdr-companies/">outsourced SDR company shortlist</a>.</p>`
  },
  {
    route: '/guides/best-outsourced-sdr-companies/',
    after: '<section id="shortlist-providers-by-the-job-to-be-done"><h2>Shortlist providers by the job to be done</h2>',
    answer: `<p><strong>A quick way to shortlist.</strong> Use managed outreach if you need a provider to own a defined campaign. Compare dedicated SDR staffing if you already have a process and someone to coach the rep. Consider a team when multiple segments need different research, messages or handoffs at the same time.</p><p>Give each finalist the same target account and ask them to show their reason for contact, how they would handle an uncertain reply, and what sales would receive before a meeting. Compare their answers using the same account and qualification criteria.</p>`
  },
  {
    route: '/guides/best-b2b-lead-generation-agencies/',
    after: '<section id="b2b-lead-generation-agency-shortlist"><h2>B2B lead generation agency shortlist</h2>',
    answer: `<p><strong>Match the agency to the work you need this quarter.</strong> If you know your buyer and need outreach managed, shortlist a cold email or LinkedIn specialist. If both channels matter, ask for one contact history, a clear limit on repeated outreach, and an owner for replies. If you need a rep to join your existing sales process, <a href="/guides/best-outsourced-sdr-companies/">compare outsourced SDR models</a>.</p><p>Before you compare prices, ask every finalist to show the same three things: a sample account with the buyer’s reason to care, the criteria for passing a meeting to sales, and the data and accounts your team keeps when the engagement ends.</p>`
  }
];

const relatedGuide = '/guides/best-b2b-lead-generation-agencies/';
const relatedGuideLinks = [
  {
    route: '/services/b2b-lead-generation/',
    before: '<h3>What Beespoke does differently</h3>',
    paragraph: `<p>If you are comparing providers, use the <a href="${relatedGuide}">B2B lead generation agency shortlist</a> to match the work you need to the delivery model and give finalists the same brief.</p>`
  },
  {
    route: '/services/outbound-lead-generation/',
    before: '<h3>When Beespoke is not the right choice</h3>',
    paragraph: `<p>If you already have proposals, use the <a href="${relatedGuide}">B2B lead generation agency comparison</a> to check who owns replies, what counts as a qualified handoff and what you keep at the end.</p>`
  }
];

module.exports = { revision, decisions, relatedGuideLinks };
