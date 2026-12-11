// Store links carry where the visitor came from (cid=reddit-site-hero), and phones,
// which cannot install a Windows app, get a way to send the link to their PC.

const STORE = 'https://apps.microsoft.com/detail/9NGHFH4J7JMD';

const SOURCES = [
  [/^ig$|instagram/, 'ig'],
  [/reddit/, 'reddit'],
  [/^fb$|facebook|fb\.me/, 'fb'],
  [/tiktok/, 'tiktok'],
  [/youtube|youtu\.be/, 'yt'],
  [/^x$|twitter|^t\.co$|x\.com/, 'x'],
  [/producthunt/, 'ph'],
  [/alternativeto/, 'altto'],
  [/github/, 'gh'],
  [/google|bing|duckduckgo/, 'search'],
  [/microsoft/, 'store'],
];

function detectSource() {
  const params = new URLSearchParams(location.search);
  let raw = params.get('utm_source') || params.get('ref') || '';
  if (!raw && document.referrer) {
    try {
      const host = new URL(document.referrer).hostname;
      if (host !== location.hostname) raw = host;
    } catch { /* unparseable referrer: treat as direct */ }
  }
  raw = raw.toLowerCase().replace(/^www\./, '');
  if (!raw) return '';
  const hit = SOURCES.find(([re]) => re.test(raw));
  return hit ? hit[1] : raw.replace(/[^a-z0-9]+/g, '').slice(0, 16);
}

function source() {
  // A fresh arrival with a source wins; a click within the site keeps the one it came in with.
  const found = detectSource();
  try {
    if (found) sessionStorage.setItem('gola-src', found);
    return found || sessionStorage.getItem('gola-src') || '';
  } catch {
    return found;
  }
}

const src = source();
const withSource = cid => (src ? `${src}-${cid}` : cid);

document.querySelectorAll(`a[href^="${STORE}"]`).forEach(a => {
  const url = new URL(a.href);
  const cid = url.searchParams.get('cid');
  if (!cid) return;
  url.searchParams.set('cid', withSource(cid));
  a.href = url.href;
});

const ua = navigator.userAgent;
const isPhone = /Android|iPhone|iPod|iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);

if (isPhone) {
  document.documentElement.classList.add('phone');
  // "Try it free" promises an install a phone cannot do; the button only shows the listing.
  document.querySelectorAll('[data-goatcounter-click="store-hero"] .cap, [data-goatcounter-click="store-get"] .cap')
    .forEach(cap => { cap.firstChild.textContent = 'See Gola on the Microsoft Store '; });

  const emailLink = `${STORE}?cid=${withSource('phone-email')}`;
  const shareLink = `${STORE}?cid=${withSource('phone-share')}`;
  const subject = 'Gola for Windows: try it on my PC';
  const body = `Open this on your Windows PC to try Gola free:\n\n${emailLink}\n`;

  document.querySelectorAll('[data-sendpc]').forEach(box => {
    const say = box.querySelector('[data-send-say]');
    box.querySelector('[data-send="email"]').href =
      `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    box.querySelector('[data-send="share"]').addEventListener('click', async () => {
      try {
        if (navigator.share) {
          await navigator.share({ title: 'Gola for Windows', text: 'Open this on your Windows PC:', url: shareLink });
        } else {
          await navigator.clipboard.writeText(shareLink);
          say.textContent = 'Link copied. Paste it somewhere you will see on your PC.';
        }
      } catch (e) {
        if (e.name !== 'AbortError') say.textContent = `Copy this link: ${shareLink}`;
      }
    });
    box.hidden = false;
  });
}
