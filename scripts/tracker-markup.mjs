export function renderTrackerMarkup(enabled) {
  if (!enabled) return '';
  return [
    '<script src="https://tracker.correax.com/client/v1/tracker.js" data-site-key="circuit-breaker" data-consent-mode="eu-opt-in" defer></script>',
    '<script src="/client/tracker-bootstrap.js" defer></script>',
  ].join('\n    ');
}
