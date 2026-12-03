(() => {
  'use strict';

  // This guide links to the first-party booking page, so the shared handler for
  // direct Calendly links does not see this click. Reuse its stored attribution.
  const bookingCta = 'cold-email-agency-guide';
  const bookingLink = document.querySelector('#beespoke-agency-full a[href^="/book/?"][href$="cta=cold-email-agency-guide"]');
  bookingLink?.addEventListener('click', () => {
    if (window.beespokeInternalTraffic) return;
    const url = new URL('https://calendly.com/noahlevybuilds/30min');
    let attribution;
    let firstTouch;
    try {
      if (localStorage.getItem('beespoke-internal-traffic-v1') === 'exclude') return;
      attribution = JSON.parse(sessionStorage.getItem('beespoke-session-attribution-v1') || 'null');
      if (!attribution) return;
      const firstTouchRecord = JSON.parse(localStorage.getItem('beespoke-first-touch-attribution-v1') || 'null');
      firstTouch = firstTouchRecord?.attribution || attribution;
      const utm = {
        utm_source: attribution.source === '(direct)' ? 'beespoke-site' : attribution.source,
        utm_medium: attribution.medium === '(none)' ? 'website' : attribution.medium,
        utm_campaign: attribution.campaign || 'website-calendly',
        utm_content: `${bookingCta}:${location.pathname}`,
        utm_term: attribution.term
      };
      Object.entries(utm).forEach(([key, value]) => {
        if (value) url.searchParams.set(key, String(value).slice(0, 100));
      });
      localStorage.setItem('beespoke-booking-journey-v1', JSON.stringify({
        createdAt: Date.now(), attribution, firstTouchAttribution: firstTouch,
        calendlyUrl: url.href, ctaLocation: bookingCta
      }));
    } catch { return; }
    const event = {
      page_path: location.pathname,
      page_language: document.documentElement.lang || 'en',
      first_touch_source: firstTouch.source,
      first_touch_medium: firstTouch.medium,
      first_touch_campaign: firstTouch.campaign || '(not set)',
      first_touch_content: firstTouch.content || '(not set)',
      first_touch_term: firstTouch.term || '(not set)',
      first_touch_landing_page: firstTouch.landingPage,
      first_touch_referrer_host: firstTouch.referrerHost || '(direct)',
      session_touch_source: attribution.source,
      session_touch_medium: attribution.medium,
      session_touch_campaign: attribution.campaign || '(not set)',
      session_touch_landing_page: attribution.landingPage,
      cta_text: bookingLink.textContent.trim(),
      cta_location: bookingCta,
      link_url: url.href
    };
    const track = (name, payload) => {
      if (typeof window.gtag === 'function') window.gtag('event', name, payload);
      else (window.dataLayer ||= []).push({ event: name, ...payload });
    };
    track('calendly_click', event);
    track('contact_intent', { ...event, contact_method: 'calendly', intent_stage: 'calendar_opened' });
  });
})();
