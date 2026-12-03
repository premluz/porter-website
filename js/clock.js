const TICK = 15000;
const FORMAT = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

/** The menu bar's clock: the visitor's own date and time, as a Mac shows it. */
export function startClock(element) {
  const tick = () => {
    const now = new Date();
    element.dateTime = now.toISOString();
    element.textContent = FORMAT.format(now).replace(',', '');
  };
  tick();
  setInterval(tick, TICK);
}
