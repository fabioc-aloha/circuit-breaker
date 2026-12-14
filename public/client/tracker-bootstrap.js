(function bootstrapTracker(window, document) {
  'use strict';

  // Hosted client v1 (tracker.correax.com/client/v1/tracker.js,
  // loaded before this bootstrap when the tracker is enabled).
  // It owns consent semantics (eu-opt-in), UTM capture, and
  // engagement — the engagement events are what feed this site's
  // Played 5+ minutes goal. This bootstrap only wires the consent
  // choice UI in the settings panel to the hosted instance.
  const tracker = window.CorreaXTrackerInstance;
  if (!tracker) return;

  let timeZone;
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    timeZone = undefined;
  }
  const consentRequired = window.CorreaXTracker.requiresExplicitConsent(timeZone);

  const choice = document.querySelector('#analytics-choice');
  const allow = document.querySelector('#analytics-allow');
  const decline = document.querySelector('#analytics-decline');
  const withdraw = document.querySelector('#analytics-withdraw');
  const status = document.querySelector('#analytics-status');

  function renderChoice() {
    if (!choice) return;
    // The settings panel carries data-always-show: its controls are
    // offered to every visitor, not only those in opt-in regions,
    // so anyone can turn analytics off for their browser.
    const alwaysShow = choice.hasAttribute('data-always-show');
    choice.hidden = !consentRequired && !alwaysShow;
    if (choice.hidden) return;
    const consent = tracker.getConsent();
    if (allow) allow.hidden = consent === 'granted' || (!consentRequired && consent === 'unknown');
    if (decline) decline.hidden = consent !== 'unknown';
    if (withdraw) withdraw.hidden = consent !== 'granted';
    if (status) {
      status.textContent = consent === 'granted'
        ? 'Analytics are enabled. You can stop them at any time.'
        : consent === 'denied'
          ? 'Analytics are disabled. You can change this choice at any time.'
          : !consentRequired
            ? 'Analytics are on for this browser (the default outside Europe). You can turn them off here.'
            : 'Optional analytics record public page paths and play-time totals only. They never include query strings, referrer, or identity.';
    }
  }

  allow?.addEventListener('click', () => {
    tracker.grantConsent();
    renderChoice();
    tracker.trackPageView();
  });
  decline?.addEventListener('click', () => {
    tracker.denyConsent();
    renderChoice();
  });
  withdraw?.addEventListener('click', () => {
    tracker.withdrawConsent();
    renderChoice();
  });
  renderChoice();
}(window, document));
