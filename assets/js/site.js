/* Edit data/*.json for content. Photo lists are discovered by scripts/build.py. */
'use strict';
const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const C = window.CONTENT;
const P = C.profile;
const GROUPS = ['projects','work','internship','organization','awards'];
const allEntries = GROUPS.flatMap(group => C[group].map(entry => ({...entry, group})));

// Photos: light copies live in assets/web, originals in assets/photos.
const safePhoto = src => typeof src === 'string' && /^assets\/(photos|web)\//.test(src) && !src.includes('..');
const photosOf = entry => (entry.photos || []).filter(photo => safePhoto(photo.src));
const thumbOf = photo => safePhoto(photo.thumb) ? photo.thumb : photo.src;
const small = photo => `<img src="${esc(thumbOf(photo))}" alt="${esc(photo.alt)}" loading="lazy" decoding="async">`;
const large = photo => `<img src="${esc(photo.src)}" alt="${esc(photo.alt)}" loading="lazy" decoding="async">`;

const ICONS = {
  team: '<circle cx="7.500" cy="7" r="2.700"></circle><circle cx="13.500" cy="7.600" r="2.200"></circle><path d="M2.500 16c.4-3 2.300-4.600 5-4.600s4.600 1.600 5 4.600M13.800 12c2 .1 3.300 1.400 3.700 3.600"></path>',
  individual: '<circle cx="10" cy="6.500" r="3"></circle><path d="M4.500 16.500c.5-3.400 2.500-5.200 5.500-5.200s5 1.800 5.500 5.200"></path>',
  course: '<path d="M5 2.500h7l3.500 3.500v11.500H5z"></path><path d="M12 2.500V6h3.500M8 10h5M8 13h5"></path>',
  go: '<path d="M4 10h12M11 5l5 5-5 5"></path>',
  out: '<path d="M6 14 14 6M7 6h7v7"></path>'
};
const icon = name => `<svg class="rv-ic" viewBox="0 0 20 20" aria-hidden="true">${ICONS[name]}</svg>`;
const art = name => `<div class="rv-art rv-art--${name} p-c-${name}" aria-hidden="true"></div>`;
const CATEGORY = {'Underwater robotics':'is-kaela','Machine learning':'is-rin','Embedded systems':'is-rin-tua'};
const badge = category => `<span class="rv-kotak ${CATEGORY[category] || ''}">${esc(category)}</span>`;
const spec = (term, value, note) => `<div class="rv-spec"><dt>${esc(term)}</dt><dd>${esc(value)}${note ? `<span>${esc(note)}</span>` : ''}</dd></div>`;
const who = entry => entry.byLabel ? `<span class="p-who">${ICONS[entry.by] ? icon(entry.by) : ''}${esc(entry.byLabel)}</span>` : '';
const date = entry => entry.date ? `<span class="p-date">${esc(entry.date)}</span>` : '';
const caption = photo => (photo.caption || photo.type !== 'Photo') ? `<figcaption><span class="rv-kotak ${photo.type === 'Photo' ? '' : 'is-rin'}">${esc(photo.type)}</span>${esc(photo.caption)}</figcaption>` : '';
const firstSentence = text => (/^.*?[.!?](?=\s+[A-Z]|$)/.exec(text) || [text])[0];

// "NAME - long description" or "NAME: long description" becomes a short heading with a second line.
function heading(entry) {
  if (entry.name) return [entry.name, entry.subtitle || ''];
  const parts = /^(.+?)(?: - |: )(.+)$/.exec(entry.title);
  return parts ? [parts[1], parts[2]] : [entry.title, ''];
}
// A photo that cannot load is removed instead of leaving a broken frame.
function dropBrokenImages(scope) {
  scope.querySelectorAll('img').forEach(img => img.addEventListener('error', () => {
    const gallery = img.closest('.p-pics');
    (img.closest('figure') || img).remove();
    if (gallery && !gallery.children.length) gallery.closest('.p-dialog-pics').remove();
  }, {once: true}));
}
function fill(selector, html) { const element = $(selector); element.innerHTML = html; dropBrokenImages(element); return element; }

// Opening, about, contact.
document.title = P.brand;
document.querySelectorAll('.p-brand').forEach(el => { el.textContent = P.brand; });
$('#hero-title').innerHTML = P.heroTitle.map(esc).join('<br>');
$('#introduction').textContent = P.introduction;
if (P.currentWork) fill('#current-work', `<p><b>${esc(P.currentWork.label)}</b> ${esc(P.currentWork.text)}</p><dl>${P.currentWork.specs.map(([term,value]) => spec(term,value)).join('')}</dl>`);
else $('#current-work').hidden = true;
$('#professional-summary').innerHTML = [].concat(P.summary).map(text => `<p>${esc(text)}</p>`).join('');
// What the experience covers, each with links to the entries that show it.
if (P.range?.length) fill('#range', P.range.map(area => `<section><h3>${esc(area.title)}</h3><p>${esc(area.text)}</p><ul>${area.entries.filter(([id]) => allEntries.some(entry => entry.id === id)).map(([id,label]) => `<li><button type="button" data-detail="${esc(id)}">${esc(label)}</button></li>`).join('')}</ul></section>`).join(''));
else $('#range').hidden = true;
const edu = P.education;
fill('#education', spec('Education', edu.org, edu.title) + spec(edu.date, edu.credential, edu.status));
// The portrait is the cut-out in profile.json; without it, the first photo in the profile folder is used.
const portrait = P.portrait ? {src: P.portrait, alt: P.portraitAlt || P.name} : C.profilePhotos.find(photo => safePhoto(photo.src));
if (portrait) { if ($('#portrait').getAttribute('src') !== portrait.src) $('#portrait').src = portrait.src; $('#portrait').alt = portrait.alt; }
const isTechnical = skill => /^(Robot Operating System|ArduPilot|ArduSub|Python|C\+\+|C$)/.test(skill);
const shortSkill = skill => (/\((ROS \d)\)$/.exec(skill) || [,skill])[1];
fill('#toolkit', [
  ['Focus', P.focus || []],
  ['Code and robotics', P.skills.filter(isTechnical).map(shortSkill)],
  ['People and process', P.skills.filter(skill => !isTechnical(skill))],
  ['Tools I work with', P.tools]
].filter(([,list]) => list.length).map(([name,list]) => `<tr><th scope="row">${name}</th><td>${esc(list.join(', '))}</td></tr>`).join(''));
$('#email').href = `mailto:${P.email}`; $('#email').textContent = `Email ${P.email}`;
$('#location').textContent = P.location;
$('#linkedin').href = P.linkedin; $('#github').href = P.github;
fill('#social-links', (P.socials || []).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)}<span>${esc(s.handle)}</span>${icon('out')}</a></li>`).join(''));
if (P.anonymousMessage) $('#anonymous-link').href = P.anonymousMessage.url; else $('#anonymous').hidden = true;

// Experience tabs. A photo shows beside the list when an entry in that group has one.
function showExperience(group) {
  const entries = C[group];
  const photo = entries.flatMap(photosOf)[0];
  $('#experience-list').setAttribute('aria-labelledby', `tab-${group}`);
  fill('#experience-list', entries.map(entry => `<article class="p-job p-hit"><h3><button type="button" data-detail="${esc(entry.id)}">${esc(entry.title)}</button></h3>${date(entry)}<p class="p-org">${esc(entry.org)}</p><p>${esc(firstSentence(entry.summary))}</p></article>`).join(''));
  const figure = $('#experience-photo');
  figure.hidden = !photo;
  $('#experience-layout').classList.toggle('is-full', !photo);
  figure.innerHTML = photo ? large(photo) + `<figcaption><span class="rv-kotak">${esc(photo.type)}</span>${esc(photo.caption || photo.alt)}</figcaption>` : '';
  figure.querySelector('img')?.addEventListener('error', () => { figure.hidden = true; $('#experience-layout').classList.add('is-full'); }, {once: true});
}
const tabs = [...document.querySelectorAll('[data-tab]')];
tabs.forEach((button, i) => {
  button.querySelector('b').textContent = C[button.dataset.tab].length;
  button.onclick = () => {
    tabs.forEach(tab => { tab.setAttribute('aria-selected', tab === button); tab.tabIndex = tab === button ? 0 : -1; });
    showExperience(button.dataset.tab);
  };
  button.onkeydown = event => {
    const target = {ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1}[event.key];
    if (target !== undefined) { event.preventDefault(); tabs[target].focus(); tabs[target].click(); }
  };
});
showExperience('work');

// Illustration for a project without photos: a long recording with the chosen parts marked. The shape is drawn, not measured.
function waveform() {
  const cuts = [[26,37],[54,70],[86,95]]; const total = 120, step = 12;
  const cutAt = n => cuts.some(([from,to]) => n >= from && n < to);
  const bars = Array.from({length: total}, (_, n) => {
    const quiet = 26 + 22 * Math.abs(Math.sin(n * .37)) + 18 * Math.abs(Math.sin(n * 1.31 + 1));
    const height = Math.round(cutAt(n) ? 96 + 70 * Math.abs(Math.sin(n * .9)) + 26 * Math.abs(Math.sin(n * 2.3)) : quiet);
    return `<rect class="${cutAt(n) ? 'is-cut' : 'is-rest'}" x="${n * step + 3}" y="${120 - height / 2}" width="6" height="${height}"></rect>`;
  }).join('');
  const marks = cuts.map(([from,to]) => { const x = from * step - 6, w = (to - from) * step + 12; return `<rect class="is-box" x="${x}" y="8" width="${w}" height="224"></rect><rect class="is-edge" x="${x}" y="8" width="3" height="224"></rect><rect class="is-edge" x="${x + w - 3}" y="8" width="3" height="224"></rect>`; }).join('');
  return `<svg class="p-wave" viewBox="0 0 ${total * step} 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${marks}${bars}</svg>`;
}

// Three featured projects, controlled through data/projects.json.
const featured = C.projects.filter(p => p.featured).sort((a,b) => a.featuredOrder - b.featuredOrder);
fill('#featured', featured.map((p, i) => {
  const all = photosOf(p);
  const chosen = p.featurePhotos ? p.featurePhotos.map(name => all.find(photo => photo.name === name)).filter(Boolean) : all.slice(0,2);
  const [name, sub] = heading(p);
  const figures = chosen.map((photo, k) => `<figure class="p-fig">${k ? small(photo) : large(photo)}<figcaption><span class="rv-kotak ${photo.type === 'Photo' ? '' : 'is-rin'}">${esc(photo.type)}</span>${esc(photo.caption)}</figcaption></figure>`).join('');
  const steps = p.pipeline ? `<div class="p-flow">${waveform()}<ol class="p-pipe" aria-label="Processing workflow">${p.pipeline.map(([step,note]) => `<li><b>${esc(step)}</b><span>${esc(note)}</span></li>`).join('')}</ol></div>` : '';
  const visual = chosen.length ? `<div class="p-duo ${chosen.length > 1 ? (i % 2 ? 'is-b' : 'is-a') : ''}">${figures}</div>`
    : steps ? `<figure class="p-fig">${steps}<figcaption><span class="rv-kotak is-rin">Diagram</span>${esc(p.pipelineCaption)}</figcaption></figure>` : '';
  return `<article class="p-feature" data-theme="dark">${visual}<div class="p-proj"><div><div class="p-meta">${badge(p.category)}${who(p)}${date(p)}</div><h3>${esc(name)}${sub ? `<span>${esc(sub)}</span>` : ''}</h3></div><div><p>${esc(p.summary)}</p><button type="button" class="p-open" data-detail="${esc(p.id)}" aria-label="Explore project: ${esc(name)}">Explore project${icon('go')}</button></div></div></article>`;
}).join(''));

// Archive: the other projects by default, every project while searching or filtering.
const others = C.projects.filter(p => !p.featured);
const COUNT = ['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen','Twenty'];
const since = Math.min(...others.map(p => Number((/\d{4}/.exec(p.date) || [9999])[0])));
const fromCourses = others.filter(p => p.by === 'course').length;
$('#archive-note').textContent = `${COUNT[others.length] || others.length} more ${others.length === 1 ? 'project' : 'projects'}${since < 9999 ? ` since ${since}` : ''}${fromCourses ? `, ${(COUNT[fromCourses] || String(fromCourses)).toLowerCase()} of them from university courses` : ''}. My role in the group work is written next to each.`;
let category = '';
const PATTERNS = ['anyam','busur','gelombang','kontur'];
const searchText = p => [p.title, p.name, p.subtitle, p.category, p.summary, p.byLabel, p.course, p.role, ...(p.tags || []), ...p.paragraphs, ...p.bullets].join(' ').toLowerCase();
function row(p) {
  const [name, sub] = heading(p); const photo = photosOf(p)[0];
  const bare = C.projects.filter(x => !photosOf(x).length).indexOf(p);
  const picture = photo ? small(photo) : `<span class="p-thumb rv-kotak ${CATEGORY[p.category] || ''}">${art(PATTERNS[bare % PATTERNS.length])}</span>`;
  return `<article class="p-row p-hit">${picture}<h3><button type="button" data-detail="${esc(p.id)}">${esc(name)}${sub ? `<small>${esc(sub)}</small>` : ''}</button></h3><div class="p-by">${who(p)}${p.course ? `<small>${esc(p.course)}</small>` : ''}${p.role ? `<small>${esc(p.role)}</small>` : ''}</div><div class="p-class">${badge(p.category)}${date(p)}</div><span class="p-go">${icon('go')}</span></article>`;
}
function renderArchive() {
  const term = $('#search').value.trim().toLowerCase(); const active = Boolean(term || category);
  const list = (active ? C.projects : others).filter(p => (!category || p.category === category) && searchText(p).includes(term));
  fill('#project-list', list.map(row).join(''));
  $('#result-count').textContent = !active ? '' : list.length ? `${list.length} ${list.length === 1 ? 'project' : 'projects'}` : 'No projects found. Try another keyword or discipline.';
}
const categories = [...new Set([...Object.keys(CATEGORY), ...C.projects.map(p => p.category)])].filter(c => C.projects.some(p => p.category === c));
fill('#category', ['', ...categories].map(c => `<button type="button" data-category="${esc(c)}" aria-pressed="${c === ''}">${esc(c || 'All')}</button>`).join(''));
$('#category').onclick = event => {
  const button = event.target.closest('[data-category]'); if (!button) return;
  category = button.dataset.category;
  $('#category').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
  renderArchive();
};
$('#search').oninput = renderArchive;
renderArchive();

// Quotes change by themselves every 15 seconds, one word after another, and cycle forever.
const quotes = P.quotes?.length ? P.quotes : [P.quote];
fill('#quotes', quotes.map((q,i) => {
  const text = q.text.replace(/'/g, '’');
  return `<figure class="p-q${i ? '' : ' is-in'}"><blockquote><span class="p-sr">${esc(text)}</span><span aria-hidden="true">${text.split(/\s+/).map((word,n) => `<span class="p-w"><span style="--n:${n}">${esc(word)}</span></span>`).join('')}</span></blockquote><figcaption>${esc(q.author)}</figcaption></figure>`;
}).join(''));
const QUOTE_TIME = 15000;
const quoteItems = [...document.querySelectorAll('.p-q')];
let quoteIndex = 0, quoteHeld = false;
function nextQuote() {
  const from = quoteItems[quoteIndex]; quoteIndex = (quoteIndex + 1) % quoteItems.length; const to = quoteItems[quoteIndex];
  from.classList.replace('is-in','is-out');
  setTimeout(() => to.classList.add('is-in'), 420);
  setTimeout(() => from.classList.remove('is-out'), 900);
}
if (quoteItems.length > 1) {
  $('#quote').addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') quoteHeld = true; });
  $('#quote').addEventListener('pointerleave', () => { quoteHeld = false; });
  setInterval(() => { if (!quoteHeld && !document.hidden) nextQuote(); }, QUOTE_TIME);
}

// Awards: the first two are large, the order follows data/awards.json.
fill('#award-list', C.awards.map((a,i) => {
  const photos = photosOf(a);
  const count = photos.length ? `See ${photos.length} ${photos.length === 1 ? 'photo' : 'photos'}` : 'See details';
  return `<article class="p-aw p-hit ${['is-big rv-lead','is-big is-flip rv-misaki'][i] || ''}">${photos.length ? (i < 2 ? large(photos[0]) : small(photos[0])) : ''}<div class="p-aw-copy">${a.result ? `<strong>${esc(a.result)}</strong>` : ''}<div><h3><button type="button" data-detail="${esc(a.id)}">${esc(a.event || a.title)}</button></h3><small>${esc(a.org)}</small>${who(a)}${a.role ? `<small class="p-role">My role: ${esc(a.role)}</small>` : ''}</div><div class="p-aw-end">${date(a)}<span class="p-open">${count}${icon('go')}</span></div></div></article>`;
}).join(''));

fill('#article-list', C.articles.map(a => `<article class="p-art p-hit"><div class="p-art-src">${photosOf(a).slice(0,1).map(small).join('')}${esc(a.publisher)}<small>${esc(a.date || a.kind || 'Feature')}</small></div><h3 lang="id"><a href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">${esc(a.title)}</a></h3><span class="p-open">Read${icon('out')}</span></article>`).join(''));

// Details: the full text and every photo of an entry.
const dialog = $('#detail');
function photoNote(photos, group) {
  const kinds = photos.reduce((sum, {type}) => ({...sum, [type]: (sum[type] || 0) + 1}), {});
  if (Object.keys(kinds).length === 1 && kinds.Photo) return group === 'awards' && photos.length > 1 ? `All ${photos.length} photos` : `${photos.length} ${photos.length === 1 ? 'photo' : 'photos'}`;
  const parts = Object.entries(kinds).map(([type,n]) => `${n} ${type.toLowerCase()}${n === 1 ? '' : 's'}`);
  return `${photos.length === 1 ? '' : `${photos.length} pictures, `}${parts.length > 1 ? `${parts.slice(0,-1).join(', ')} and ${parts.at(-1)}` : parts[0]}`;
}
function openDetail(id) {
  const entry = allEntries.find(item => item.id === id); if (!entry) return;
  const photos = photosOf(entry); const award = entry.group === 'awards';
  const [name, sub] = award && entry.heading ? [entry.heading, (entry.event || '').replace(/^Finalist, /, '')] : entry.group === 'projects' ? heading(entry) : [entry.title, entry.org];
  const facts = [];
  if (award && entry.byLabel) facts.push(spec('Team', entry.byLabel.replace(/ team$/, '')));
  if (entry.course) facts.push(spec('Course', entry.course));
  if (entry.role) facts.push(spec('My role', entry.role));
  if (entry.tags?.length) facts.push(spec('Built with', entry.tags.join(', ')));
  const list = (title, items) => items?.length ? `${title ? `<h3>${title}</h3>` : ''}<ul class="p-did">${items.map(item => `<li>${esc(item)}</li>`).join('')}</ul>` : '';
  const place = [award ? entry.org : '', entry.location].filter(Boolean).join(', ');
  const body = fill('#detail-body', `<div class="p-dialog-copy"><div class="p-meta">${entry.category ? badge(entry.category) : ''}${award ? `<span class="p-who">${icon('team')}Team achievement</span>` : who(entry)}${date(entry)}</div><h2 id="detail-title">${esc(name)}${sub ? `<span>${esc(sub)}</span>` : ''}</h2>${entry.paragraphs.map(p => `<p>${esc(p)}</p>`).join('')}${facts.length ? `<dl>${facts.join('')}</dl>` : ''}${list(entry.group === 'projects' || award ? '' : /Present/.test(entry.date) ? 'What I do there' : 'What I did there', entry.bullets)}${list('What I worked on', entry.work)}${place ? `<p class="p-place">${esc(place)}</p>` : ''}</div>${photos.length ? `<div class="p-dialog-pics rv-lead">${art('skala')}${art('rintik')}<p class="p-pics-note">${photoNote(photos, entry.group)}</p><div class="p-pics">${photos.map(photo => `<figure${photo.ratio ? ` style="--r:${photo.ratio}"` : ''}><a href="${esc(photo.src)}" target="_blank" rel="noopener" aria-label="Open full photo: ${esc(photo.alt)}">${large(photo)}</a>${photo.caption ? `<figcaption>${photo.type === 'Photo' ? '' : `${esc(photo.type)}: `}${esc(photo.caption)}</figcaption>` : ''}</figure>`).join('')}</div></div>` : ''}`);
  body.querySelectorAll('.p-pics figure:not([style]) img').forEach(img => img.addEventListener('load', () => { img.closest('figure').style.setProperty('--r', img.naturalWidth / img.naturalHeight); }, {once: true}));
  dialog.classList.toggle('is-text', !photos.length);
  dialog.showModal(); dialog.scrollTop = 0;
  document.documentElement.classList.add('p-modal-open');
}
document.addEventListener('click', event => { const button = event.target.closest('[data-detail]'); if (button) openDetail(button.dataset.detail); });
$('#detail-close').onclick = () => dialog.close();
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
dialog.addEventListener('close', () => document.documentElement.classList.remove('p-modal-open'));

// Menu on small screens.
const menu = $('#menu'), mainNav = $('#main-nav');
function setMenu(open) { mainNav.classList.toggle('is-open', open); menu.setAttribute('aria-expanded', open); menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
menu.onclick = () => setMenu(!mainNav.classList.contains('is-open'));
mainNav.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && mainNav.classList.contains('is-open')) { setMenu(false); menu.focus(); } });
document.addEventListener('click', event => { if (!event.target.closest('.p-top')) setMenu(false); });

// The header sticks after the opening has passed, and marks the section in the middle of the screen.
new IntersectionObserver(([hero]) => $('.p-top').classList.toggle('is-stuck', !hero.isIntersecting), {rootMargin: '-84px 0px 0px'}).observe($('#home'));
const navLinks = [...mainNav.querySelectorAll('a')];
// One line slides to the current section, or to the link under the pointer.
const navLine = $('.p-nav-line');
function moveLine(link = navLinks.find(item => item.hasAttribute('aria-current'))) {
  navLine.classList.toggle('is-shown', Boolean(link));
  if (!link) return;
  navLine.style.setProperty('--x', link.offsetLeft); navLine.style.setProperty('--w', link.offsetWidth);
}
navLinks.forEach(link => { link.addEventListener('pointerenter', () => moveLine(link)); link.addEventListener('focus', () => moveLine(link)); link.addEventListener('blur', () => moveLine()); });
mainNav.addEventListener('pointerleave', () => moveLine());
addEventListener('resize', () => moveLine());
document.fonts?.ready.then(() => moveLine());
const SECTION = {archive: 'projects', quote: 'projects', socials: 'articles'};
const observer = new IntersectionObserver(items => items.forEach(item => {
  if (!item.isIntersecting) return;
  const id = SECTION[item.target.id] || item.target.id;
  navLinks.forEach(link => { if (link.hash === `#${id}`) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current'); });
  moveLine();
}), {rootMargin: '-50% 0px -50% 0px'});
document.querySelectorAll('main > section, #contact').forEach(section => observer.observe(section));
// Reading progress under the header on small screens.
const readLine = $('.p-read'); let readTick = false;
addEventListener('scroll', () => {
  if (readTick) return; readTick = true;
  requestAnimationFrame(() => { const room = document.documentElement.scrollHeight - innerHeight; readLine.style.setProperty('--read', room > 0 ? Math.min(1, scrollY / room) : 0); readTick = false; });
}, {passive: true});

// Headings slide up line by line on arrival, panels rise once. Skipped with reduced motion.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const headings = [...document.querySelectorAll('main h2.web-h1, .p-foot h2')];
  headings.forEach(h => { h.innerHTML = h.innerHTML.split(/<br\s*\/?>/).map(line => `<span class="p-l"><span>${line}</span></span>`).join(' '); });
  const panels = [...document.querySelectorAll('.p-feature, .p-aw, .p-range section')];
  panels.forEach(panel => panel.classList.add('p-rise'));
  const arrive = new IntersectionObserver(items => items.forEach(item => { if (item.isIntersecting) { item.target.classList.remove('is-wait'); arrive.unobserve(item.target); } }), {rootMargin: '0px 0px -8% 0px'});
  [...headings, ...panels].forEach(element => { if (element.getBoundingClientRect().top > innerHeight) { element.classList.add('is-wait'); arrive.observe(element); } });
  // Choosing a section in the menu plays its heading again once the page has arrived there.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]'); const heading = link && link.hash.length > 1 && document.querySelector(`${link.hash} h2.web-h1`);
    if (!heading) return;
    heading.classList.add('is-wait'); arrive.unobserve(heading);
    let done = false; const play = () => { if (!done) { done = true; heading.classList.remove('is-wait'); } };
    addEventListener('scrollend', play, {once: true}); setTimeout(play, 1100);
  });
}
dropBrokenImages(document);
