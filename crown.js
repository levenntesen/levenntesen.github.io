'use strict';
const $ = (id) => document.getElementById(id);
const tr = document.documentElement.lang === 'tr';
const label = (english, turkish) => tr ? turkish : english;
const tag = (id, en, tur) => $(id).setAttribute('aria-label', label(en, tur));
const homePage = document.body.classList.contains('studio');
const choice = $('pick');
const langs = new URLSearchParams(location.search).get('lang');
document.querySelectorAll('[data-page]').forEach(a => {
  if (langs === 'tr' || langs === 'en') {
    const url = new URL(a.href);
    url.searchParams.set('lang',langs);
    a.href = url.href;
  }
});
if (homePage) {
  if (['#play','#gallery','#support','#menus'].includes(location.hash)) {
    const game = new URL('crown-and-fate.html', location.href);
    game.hash = location.hash;
    if (['tr','en'].includes(langs)) game.searchParams.set('lang',langs);
    location.replace(game.href);
  }
  if (tr) {
    document.title = 'Esen Games — Mobil Oyunlar | Crown & Fate';
    document.querySelector('meta[name="description"]').content = 'Esen Games’in mobil oyunlarını keşfet. Crown & Fate’in oynanışını ve oyun ekranlarını incele, oyuncu desteğine ulaş.';
  }
}
function expandGames(expand) {
  if (!choice) return;
  choice.setAttribute('aria-expanded',String(expand));
  $('games-list').hidden = !expand;
}
if (choice) {
  choice.onclick = () => expandGames($('games-list').hidden);
  document.addEventListener('focusin',e => {
    if (!e.target.closest('.chooser')) expandGames(false);
  });
}
const panes = [...document.querySelectorAll('.tabs [role="tab"]')];
function choosePane(active, moveFocus=false) {
  panes.forEach(tab => {
    const chosen = tab === active;
    tab.setAttribute('aria-selected',String(chosen));
    tab.tabIndex = chosen ? 0 : -1;
    $(tab.getAttribute('aria-controls')).hidden = !chosen;
  });
  if (moveFocus) active.focus();
}
panes.forEach((pane,i) => {
  pane.addEventListener('click',() => choosePane(pane));
  pane.addEventListener('keydown',e => {
    const end = panes.length-1;
    const target = {ArrowLeft: i ? i-1 : end, ArrowRight: i === end ? 0 : i+1, Home: 0, End: end}[e.key];
    if (Number.isInteger(target)) {
      e.preventDefault();
      choosePane(panes[target],true);
    }
  });
});
if (tr && !homePage) {
  document.title = 'Crown & Fate — Orta Çağ Yaşam Simülasyonu | Esen Games';
  document.querySelector('meta[name="description"]').content = 'Bir meslek seç, aileni kur ve varisinle yola devam et. Altı diyarda geçen Orta Çağ yaşam simülasyonu Crown & Fate’i Google Play’den indir.';
}
document.querySelectorAll('.lang a').forEach(a => {
  if (a.hreflang === document.documentElement.lang) a.setAttribute('aria-current','true');
  const update = () => a.href = '?lang=' + a.hreflang + location.hash;
  update();
  window.addEventListener('hashchange', update);
});

const header = document.querySelector('header');
const links = [...$('nav').querySelectorAll(':scope > a')];
const sections = links.map(a => $(a.hash.slice(1)));
let current = -1;
function highlight() {
  header.classList.toggle('solid',window.scrollY > 20);
  const atBottom = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 2;
  let active = atBottom ? sections.length - 1 : sections.reduce((index, section, i) =>
    section.getBoundingClientRect().top <= header.offsetHeight + 55 ? i : index, 0);
  if (current === active) return;
  links.forEach((a,i) => i === active ? a.setAttribute('aria-current','location') : a.removeAttribute('aria-current'));
  current = active;
}
function menu(open) {
  if (!open) expandGames(false);
  header.classList.toggle('open',open);
  $('menu').setAttribute('aria-expanded',String(open));
  $('menu').setAttribute('aria-label',open ? label('Close menu','Menüyü kapat') : label('Open menu','Menüyü aç'));
}
$('menu').onclick = () => menu(!header.classList.contains('open'));
document.addEventListener('click',e => {
  if (!e.target.closest('.chooser')) expandGames(false);
  if (!e.target.closest('#menu,#pick') && header.classList.contains('open')) menu(false);
});
document.addEventListener('keydown',e => {
  if (e.key === 'Escape' && choice && !$('games-list').hidden) {
    expandGames(false);
    choice.focus();
    return;
  }
  if (e.key === 'Escape' && header.classList.contains('open')) {
    menu(false);
    $('menu').focus();
  }
});
window.addEventListener('resize',() => { menu(false); highlight(); });
window.addEventListener('scroll',highlight,{passive:true});
menu(false);
highlight();

const artworks = [
  ['harbour','The harbour','Liman'],
  ['intrigue','A secret meeting','Gizli buluşma'],
  ['war','On the march','Sefer yolu'],
  ['farming','The harvest','Hasat vakti']
];
const canvas = document.querySelector('.canvas');
const artSteps = $('art-steps');
let artIndex = 0;
let requested = 0;
const setArtLabel = () => {
  const [,en,tur] = artworks[artIndex];
  $('art-title').textContent = label(en,tur);
  [...artSteps.children].forEach((b,i) => b.setAttribute('aria-pressed', String(i === artIndex)));
};
function changeArt(index) {
  requested = (index + artworks.length) % artworks.length;
  const target = requested;
  if (target === artIndex) return;
  const img = new Image();
  img.alt = '';
  img.dataset.art = artworks[target][0];
  img.style.opacity = 0;
  img.onload = () => {
    if (requested !== target || target === artIndex) return;
    artIndex = target;
    setArtLabel();
    canvas.appendChild(img);
    requestAnimationFrame(() => requestAnimationFrame(() => { img.style.opacity = 1; }));
    setTimeout(() => {
      if (canvas.lastElementChild !== img) return;
      while (canvas.children.length > 1) canvas.firstElementChild.remove();
    }, 650);
  };
  img.onerror = () => { if (requested === target) requested = artIndex; };
  img.src = 'art-' + img.dataset.art + '.webp';
}
artworks.forEach(([,en,tur],i) => {
  const button = document.createElement('button');
  button.setAttribute('aria-label', label(en,tur));
  button.onclick = () => changeArt(i);
  artSteps.append(button);
});
setArtLabel();
tag('art-next','Next artwork','Sonraki çizim');
tag('art-prev','Previous artwork','Önceki çizim');
$('art-next').onclick = () => changeArt(requested + 1);
$('art-prev').onclick = () => changeArt(requested - 1);

if (!homePage) {
const shots = $('shots');
const zoom = $('zoom');
const screens = [
  [8, 'The chronicle','Vakaname'],
  [3, 'Six realms','Altı diyar'],
  [5, 'Family','Aile'],
  [4, 'Careers','Meslekler'],
  [6, 'Trade','Ticaret'],
  [7, 'Coat of arms','Hanedan arması']
].map(([id,en,tur]) => ({name:label(en,tur), src:'screen-' + (tr ? 'tr' : 'en') + '-' + id + '.png'}));
let picture = 0;
function show(index) {
  picture = (index + screens.length) % screens.length;
  const item = screens[picture];
  $('large').src = item.src;
  $('large').alt = item.name;
  $('caption').textContent = item.name + '  ·  ' + (picture+1) + ' / ' + screens.length;
  if (!zoom.open) zoom.showModal();
}
screens.forEach((item,i) => {
  const a = document.createElement('a');
  a.className = 'shot';
  a.href = item.src;
  a.setAttribute('aria-label',label('Enlarge ','Büyüt • ') + item.name);
  a.innerHTML = '<img loading="lazy" decoding="async" alt="" width="1080" height="1920"><span><svg aria-hidden="true"><use href="#expand"/></svg></span>';
  a.querySelector('img').src = item.src;
  a.querySelector('span').prepend(item.name);
  a.addEventListener('click',e => {
    if (!zoom.showModal || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    show(i);
  });
  shots.append(a);
});
const smooth = window.matchMedia('(prefers-reduced-motion: reduce)');
function shift(dir) {
  const step = shots.children[1].offsetLeft - shots.children[0].offsetLeft;
  const end = shots.scrollWidth - shots.clientWidth;
  const x = shots.scrollLeft;
  const dest = dir > 0 && x >= end-2 ? 0 : dir < 0 && x < 2 ? end : x + dir * step;
  shots.scrollTo({left:dest,behavior:smooth.matches ? 'instant' : 'smooth'});
}
for (const prefix of ['shots','zoom']) {
  tag(prefix + '-prev','Previous screenshot','Önceki görüntü');
  tag(prefix + '-next','Next screenshot','Sonraki görüntü');
}
tag('close-zoom','Close gallery','Galeriyi kapat');
$('shots-prev').onclick = () => shift(-1);
$('shots-next').onclick = () => shift(1);
$('zoom-next').onclick = () => show(picture + 1);
$('zoom-prev').onclick = () => show(picture - 1);
$('close-zoom').onclick = () => zoom.close();
zoom.addEventListener('click',e => { if (e.target === zoom) zoom.close(); });
zoom.addEventListener('keydown',e => {
  if (e.key === 'ArrowRight') show(picture + 1);
  if (e.key === 'ArrowLeft') show(picture - 1);
});
function swipe(element,action) {
  let start;
  element.addEventListener('touchstart',e => { start = e.touches.length === 1 ? e.touches[0] : null; },{passive:true});
  element.addEventListener('touchend',e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)*1.4) action(dx < 0 ? 1 : -1);
    start = null;
  },{passive:true});
}
swipe($('large'),dir => show(picture + dir));
}
swipe(document.querySelector('.hero'),dir => changeArt(requested + dir));
