const main = document.querySelector('main');
// Every text goes in as plain text, never as HTML.
const el = (tag, text = '', props = {}) => Object.assign(document.createElement(tag), { textContent: text }, props);
const seen = new Set(JSON.parse(localStorage.getItem('seen') || '[]'));
const WEEK = 7 * 24 * 60 * 60 * 1000;
let shown = '';

// A story counts as seen once it fills most of the screen.
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) if (entry.isIntersecting) seen.add(entry.target.dataset.id);
  localStorage.setItem('seen', JSON.stringify([...seen]));
}, { threshold: .6 });

// Works out once how far the heading travels and where the bullets go, so opening a story only slides and fades.
function place(card) {
  const [header, heading, who] = ['header', 'h2', '.who'].map(part => card.querySelector(part));
  const top = header.offsetTop + header.offsetHeight;
  card.style.setProperty('--lift', `${top - heading.offsetTop}px`);
  card.style.setProperty('--top', `${top + heading.offsetHeight + (who?.offsetHeight ?? 0)}px`);
}

function story(item, i, freshCount) {
  const card = el('section', '', { className: 'story' });
  card.dataset.id = item.id;
  // Stories without a picture get their own background color, always the same one for the same story.
  card.style.setProperty('--hue', [...item.id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt()) % 360, 0));

  const top = el('header');
  top.append(el('time', new Date(item.date + 'T12:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })));
  if (freshCount) top.append(el('span', `${i + 1} of ${freshCount}`));

  const heading = el('h2');
  const toggle = el('button', item.title, { ariaExpanded: 'false' });
  heading.append(toggle);

  // Says in a few words why the person in the heading is worth listening to.
  const who = item.who ? [el('p', item.who, { className: 'who' })] : [];

  const more = el('div', '', { className: 'more' });
  const list = el('ul');
  list.append(...item.bullets.map(text => el('li', text)));
  const sources = el('nav', '', { ariaLabel: 'Sources' });
  sources.append(...item.sources.map(url => el('a', new URL(url).hostname.replace('www.', ''), { href: url, target: '_blank', rel: 'noopener', onclick: event => event.stopPropagation() })));
  more.append(list, sources);
  [...list.children, sources].forEach((part, n) => part.style.setProperty('--i', n));

  card.append(top, heading, ...who, more);
  if (item.image) {
    const art = el('div', '', { className: 'art' });
    const glow = el('img', '', { src: item.image.replace('.jpg', '.glow.png'), alt: '', className: 'glow' });
    art.append(el('img', '', { src: item.image, alt: '', loading: 'lazy', decoding: 'async', onerror() { art.remove(); glow.remove(); } }));
    card.prepend(glow);
    heading.before(art);
  }
  card.onclick = () => { place(card); toggle.ariaExpanded = String(card.classList.toggle('open')); };
  observer.observe(card);
  return card;
}

function endCard(hasOlder) {
  const card = el('section', '', { className: 'end' });
  card.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 13l4 4L19 7"/></svg><h2>You’re up to date</h2>';
  card.append(el('p', 'Only what really matters shows up here, checked every morning.'));
  if (hasOlder) card.append(el('p', 'Older news ↓', { className: 'older' }));
  return card;
}

async function load() {
  try {
    const text = await (await fetch('/news.json', { cache: 'no-cache' })).text();
    // Rebuild only for new stories or a new day, so coming back to the app keeps your place.
    if (shown === text + new Date().toDateString()) return;
    const items = JSON.parse(text).flatMap(day => day.items.map(item => ({ ...item, date: day.date, id: day.date + item.title })));
    const isNew = item => !seen.has(item.id) && Date.now() - new Date(item.date) < WEEK;
    const fresh = items.filter(isNew);
    const older = items.filter(item => !isNew(item));
    observer.disconnect();
    main.replaceChildren(...fresh.map((item, i) => story(item, i, fresh.length)), endCard(older.length), ...older.map(item => story(item)));
    main.scrollTop = 0;
    // Lets the arrow keys and the space bar move between stories on a computer.
    main.focus();
    shown = text + new Date().toDateString();
  } catch {
    if (!shown) main.replaceChildren(el('section', 'Could not load the news. Check your connection and reopen.', { className: 'end' }));
  }
}

load();
addEventListener('resize', () => document.querySelectorAll('.open').forEach(place));
document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
navigator.serviceWorker?.register('/sw.js');
