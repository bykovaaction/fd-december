const moscowClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Moscow',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

let timer;
let displayedDate;

function refresh() {
  clearTimeout(timer);
  const now = new Date();
  const { year, month, day, hour, minute, second } = Object.fromEntries(
    moscowClock.formatToParts(now).map(({ type, value }) => [type, value]),
  );
  const date = `${year}-${month}-${day}`;

  if (date !== displayedDate) {
    displayedDate = date;
    showDate(date);
  }

  const secondsToday = Number(hour) * 3600 + Number(minute) * 60 + Number(second);
  const untilMidnight = (86400 - secondsToday) * 1000 - now.getMilliseconds();
  timer = setTimeout(refresh, Math.min(untilMidnight, 60_000));
}

document.addEventListener('visibilitychange', refresh);
window.addEventListener('pageshow', refresh);
window.addEventListener('focus', refresh);
refresh();
