// Case deep links ship readable HTML. Give that content a frame before
// requesting the app and case modules, or start immediately on interaction.
const entry = document.querySelector('script[data-case-entry]');
const hints = document.getElementById('case-modules');
const events = new AbortController();

function start() {
  if (events.signal.aborted) return;
  events.abort();
  document.head.append(hints.content);
  hints.remove();
  const script = document.createElement('script');
  script.type = 'module';
  script.crossOrigin = 'anonymous';
  script.src = entry.dataset.caseEntry;
  document.head.append(script);
}

for (const type of ['pointerdown', 'keydown', 'scroll']) {
  window.addEventListener(type, start, { passive: true, signal: events.signal });
}
if (document.hidden) start();
else requestAnimationFrame(() => {
  // The first layout starts the display face. Begin enhancement on the next
  // frame with stable line breaks, even if the font falls back to the OS.
  document.fonts.ready.then(() => requestAnimationFrame(start));
});
