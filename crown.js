'use strict';
const $ = (id) => document.getElementById(id);
const tag = (id, name) => $(id).setAttribute('aria-label', name);
const homePage = document.body.classList.contains('studio');
const choice = $('pick');
const currentURL = new URL(location.href);
if (currentURL.searchParams.has('lang')) {
  currentURL.searchParams.delete('lang');
  history.replaceState(null,'',currentURL);
}
if (homePage && ['#play','#gallery','#support','#menus'].includes(location.hash)) {
  const game = new URL('crown-and-fate.html',location.href);
  game.hash = location.hash;
  location.replace(game.href);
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
  $('menu').setAttribute('aria-label',open ? 'Close menu' : 'Open menu');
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
window.addEventListener('load', () => {
  const target = sections.find(s => '#' + s.id === location.hash);
  document.fonts.ready.then(() => {
    if (target && !document.activeElement.closest('a,button,summary') && location.hash === '#' + target.id) {
      target.scrollIntoView({behavior:'instant', block:'start'});
    }
    document.documentElement.classList.add('ready');
    highlight();
  });
});
window.addEventListener('resize',() => { menu(false); highlight(); });
window.addEventListener('scroll',highlight,{passive:true});
menu(false);
highlight();

const artworks = [
  ['harbour','The harbour'],
  ['intrigue','A secret meeting'],
  ['war','On the march'],
  ['farming','The harvest']
];
const canvas = document.querySelector('.canvas');
const artSteps = $('art-steps');
let artIndex = 0;
let requested = 0;
const setArtLabel = () => {
  const [,en] = artworks[artIndex];
  $('art-title').textContent = en;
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
artworks.forEach(([,en],i) => {
  const button = document.createElement('button');
  button.setAttribute('aria-label', en);
  button.onclick = () => changeArt(i);
  artSteps.append(button);
});
setArtLabel();
tag('art-next','Next artwork');
tag('art-prev','Previous artwork');
$('art-next').onclick = () => changeArt(requested + 1);
$('art-prev').onclick = () => changeArt(requested - 1);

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

if (!homePage) {
  const shots = $('shots');
  const zoom = $('zoom');
  const screens = [
    [8, 'The chronicle'],
    [3, 'Six realms'],
    [5, 'Family'],
    [4, 'Careers'],
    [6, 'Trade'],
    [7, 'Coat of arms']
  ].map(([id,en]) => ({name:en, src:'screen-en-' + id + '.png'}));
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
    a.setAttribute('aria-label','Enlarge ' + item.name);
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
    tag(prefix + '-prev','Previous screenshot');
    tag(prefix + '-next','Next screenshot');
  }
  tag('close-zoom','Close gallery');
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
  swipe($('large'),dir => show(picture + dir));
}
swipe(document.querySelector('.hero'),dir => changeArt(requested + dir));
