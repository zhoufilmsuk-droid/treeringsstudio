'use strict';
const one = (selector, parent = document) => parent.querySelector(selector);
const all = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const preview = document.body.dataset.preview === 'yes';
const zh = document.documentElement.lang === 'zh-Hans';
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const menu = one('#menu'), toggle = one('.menu-button');
let activeGroup;
function showGroup(group) {
  if (activeGroup) {
    one('button',activeGroup).setAttribute('aria-expanded','false');
    one('.service-menu',activeGroup).hidden = true;
  }
  activeGroup = group;
  if (group) {
    one('button',group).setAttribute('aria-expanded','true');
    one('.service-menu',group).hidden = false;
  }
}
for (const group of all('.nav-group')) {
  const button = one('button',group);
  button.onclick = () => showGroup(group === activeGroup ? null : group);
  group.addEventListener('focusout', e => {
    if (activeGroup === group && !group.contains(e.relatedTarget)) showGroup(null);
  });
  if (group.closest('.desktop')) {
    group.onpointerenter = e => { if(e.pointerType === 'mouse') showGroup(group); };
    group.onpointerleave = e => {
      if(e.pointerType === 'mouse' && activeGroup === group && !group.matches(':focus-within')) showGroup(null);
    };
  }
}
function openMenu(value) {
  showGroup(null);
  menu.hidden = !value;
  toggle.setAttribute('aria-expanded', String(value));
  toggle.setAttribute('aria-label', value ? 'Close menu' : 'Open menu');
}
toggle.addEventListener('click', () => openMenu(menu.hidden));
document.addEventListener('click', e => {
  if (activeGroup && !activeGroup.contains(e.target)) showGroup(null);
  if (!menu.hidden && !e.target.closest('header')) openMenu(false);
});
matchMedia('(min-width:1040px)').addEventListener('change', () => openMenu(false));
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (activeGroup) { one('button',activeGroup).focus(); showGroup(null); }
  else if (!menu.hidden) { openMenu(false); toggle.focus(); }
});
for (const tile of all('.thumb')) {
  const video = one('video',tile);
  if (!video || reduced.matches) continue;
  tile.addEventListener('pointerenter', e => {
    if(e.pointerType==='mouse') video.play().catch(()=>{});
  });
  tile.addEventListener('pointerleave', () => {video.pause(); video.currentTime = 0;});
}
const filmStrip = one('.films .work-strip');
if (filmStrip) {
  const cards = all('[data-seat]',filmStrip);
  const videos = all('[data-film-preview]',filmStrip);
  const options = videos.length ? cards.filter(card=>card.matches('.work-card')) : cards;
  const wide = matchMedia('(min-width:721px)');
  const nav = one('.film-nav'), motion = one('.preview-motion');
  const visible = new Set();
  let enabled = !reduced.matches;
  const lead = () => one('[data-seat="0"]',filmStrip);
  function syncPreviews() {
    if (motion) motion.textContent = enabled ? 'Pause previews' : 'Play previews';
    const main = wide.matches && cards.length === 3 ? lead() : null;
    for (const video of videos) {
      if (enabled && !document.hidden && visible.has(video) && (!main || main.contains(video))) {
        video.muted = true;
        if (video.paused) video.play().catch(()=>{});
      } else video.pause();
    }
  }
  if (videos.length) {
    const observer = new IntersectionObserver(entries=>{
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRatio >= .25) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      syncPreviews();
    },{threshold:[0,.25]});
    videos.forEach(video=>observer.observe(video));
    motion.hidden = false;
    motion.onclick = () => {enabled = !enabled;syncPreviews();};
    document.addEventListener('visibilitychange',syncPreviews);
    reduced.addEventListener('change',()=>{enabled = !reduced.matches;syncPreviews();});
    syncPreviews();
  }
  if (nav) {
    // Keep the same video nodes and links, swapping only their places on the page.
    function promote(card) {
      const previous = lead();
      if (!wide.matches || !card || card===previous || !options.includes(card)) return;
      const frames = [card,previous].map(c=>one('.work-frame',c)||c);
      const before = frames.map(el=>el.getBoundingClientRect());
      previous.dataset.seat = card.dataset.seat;
      card.dataset.seat = '0';
      if (!reduced.matches) frames.forEach((frame,i)=>{
        const old = before[i], now = frame.getBoundingClientRect();
        if (!now.width || !now.height) return;
        const from = 'translate('+(old.x-now.x)+'px,'+(old.y-now.y)+'px) scale('+
          old.width/now.width+','+old.height/now.height+')';
        frame.animate({transformOrigin:['0 0','0 0'],transform:[from,'none'],zIndex:[2-i,2-i]},
          {duration:440,easing:'cubic-bezier(.22,.7,.22,1)'});
      });
      syncPreviews();
    }
    nav.hidden = options.length < 2;
    if (videos.length && !options.includes(lead())) promote(options[0]);
    all('button',nav).forEach((button,i)=>button.onclick=()=>{
      const n = options.indexOf(lead());
      promote(options[(n+(i?1:-1)+options.length)%options.length]);
    });
    // Hover belongs to the physical slot. The returning film must not immediately swap back.
    let slot, timer;
    function resetHover() {clearTimeout(timer);slot=null;}
    filmStrip.addEventListener('pointermove',e=>{
      if (!wide.matches || e.pointerType!=='mouse') return;
      const card = e.target.closest('[data-seat]');
      if (card?.dataset.seat===slot) return;
      resetHover();
      slot=card?.dataset.seat;
      if (card && card!==lead()) timer=setTimeout(()=>promote(card),240);
    });
    filmStrip.addEventListener('pointerleave',resetHover);
    wide.addEventListener('change',()=>{resetHover();syncPreviews();});
  }
}
for (const track of all('.track')) {
  const slides = [...track.children];
  const controls = one('.controls',track.parentElement);
  let position = 0;
  function showSlide(step) {
    const n = (position + step + slides.length) % slides.length;
    track.scrollTo({left:n*track.clientWidth,behavior:reduced.matches?'instant':'smooth'});
  }
  if (controls) {
    all('button',controls).forEach((el,i) => el.onclick = () => showSlide(i?1:-1));
    track.onscroll = () => {
      position = Math.min(slides.length-1, Math.max(0, Math.round(track.scrollLeft / track.clientWidth)));
      one('span',controls).textContent = [position+1,slides.length].map(n=>String(n).padStart(2,'0')).join(' / ');
    };
  }
  if (!one('video',track)) continue;
  const inView = new IntersectionObserver(entries => entries.forEach(({target,isIntersecting,intersectionRatio})=>{
    if (!isIntersecting || intersectionRatio < .55) target.pause();
    else if (!reduced.matches && target.muted) target.play().catch(()=>{});
  }),{threshold:[0,.55]});
  for (const v of all('video',track)) {
    if (innerWidth <= 720 && v.dataset.mobile) v.poster = v.dataset.mobile + '?w=800';
    inView.observe(v);
  }
}
const viewer = one('.lightbox');
if (viewer) {
  const shots = all('[data-zoom]'), img = one('img',viewer);
  let current = 0, start;
  function show(index) {
    current = (index + shots.length) % shots.length;
    img.src = shots[current].dataset.zoom;
    img.alt = one('img', shots[current]).alt;
    if(!viewer.open) viewer.showModal();
  }
  shots.forEach((b,i) => b.onclick = () => show(i));
  const [close,prev,next] = all('button',viewer);
  close.onclick = ()=>viewer.close();
  if(shots.length<2) prev.hidden = next.hidden = true;
  prev.onclick = () => show(current-1);
  next.onclick = () => show(current+1);
  viewer.onkeydown = e => {
    if(e.key === 'ArrowLeft') show(current-1);
    if(e.key === 'ArrowRight') show(current+1);
  };
  viewer.ontouchstart = e => start = e.touches[0].clientX;
  viewer.ontouchend = e => {
    const delta = start - e.changedTouches[0].clientX;
    if (Math.abs(delta)>60) show(current + Math.sign(delta));
  };
}

(function emailActions() {
  const copy=one('.copy-email');
  if (!copy) return;
  const link=one('.email-enquiry .direct-email a');
  const topics=[{wedding:'Wedding',engagement:'Engagement',proposal:'Proposal'}[params.get('occasion')],
    {photography:'photography',films:'films',both:'photography and films'}[params.get('service')]];
  const plan=params.get('package');
  if (['Register Office','Half Day','Full Day','Extended Full Day'].includes(plan)) topics.push(plan);
  if (topics.some(Boolean)) one('.email-enquiry .pill').href=link.href+'?subject='+encodeURIComponent(topics.filter(Boolean).join(' ')+' enquiry');
  copy.hidden=false;
  copy.onclick=async()=>{
    try {
      await navigator.clipboard.writeText(link.textContent);
      copy.textContent=zh?'邮箱已复制':'Address copied';
    } catch {
      const range=document.createRange();
      range.selectNodeContents(link);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      copy.textContent=zh?'已选中，请手动复制':'Address selected – copy to clipboard';
    }
  };
})();
(function enhancePhotos(){
  if(navigator.connection?.saveData) return;
  const photos=all('img[data-full-sizes]');
  if(!photos.length) return;
  const nav=performance.getEntriesByType('navigation')[0];
  function start(){
    for(const type of ['pointerdown','keydown','scroll'])removeEventListener(type,start);
    for(const photo of photos){
      const improve=async()=>{
        try{
          await photo.decode();
          const large=new Image();
          large.fetchPriority='low';
          large.sizes=photo.sizes;
          large.srcset=photo.dataset.fullSizes;
          await large.decode();
          if(large.currentSrc && large.currentSrc!==photo.currentSrc) photo.src=large.currentSrc;
        }catch{ /* The smaller rendition is already in the document. */ }
      };
      if(photo.complete) improve();
      else photo.addEventListener('load',improve,{once:true});
    }
  }
  if(nav?.responseStart>900 || navigator.connection?.effectiveType==='2g'){
    for(const type of ['pointerdown','keydown','scroll'])addEventListener(type,start,{passive:true});
  }else start();
})();
