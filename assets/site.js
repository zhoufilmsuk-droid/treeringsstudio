'use strict';
const one = (selector, parent = document) => parent.querySelector(selector);
const all = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const preview = document.body.dataset.preview === 'yes';
const zh = document.documentElement.lang === 'zh-Hans';
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function withPublicWork(start) {
  if(document.documentElement.hasAttribute('data-gallery-pending'))
    document.addEventListener('gallery-ready',start,{once:true});
  else start();
}
function playExample(container) {
  if(document.documentElement.hasAttribute('data-gallery-pending'))return;
  const video = one('video.term-sample',container);
  if (!video) return;
  const link = one('.term-link',container);
  if (link) link.onclick = ()=>video.pause();
  video.muted = true;
  video.preload = 'metadata';
  if (!reduced.matches) video.play().catch(()=>{});
}
if (one('.rate-guide')) {
  document.addEventListener('gallery-ready',()=>all('.rate-guide details[open]').forEach(playExample),{once:true});
  // Keep the glossary and direct links usable without duplicating media on page load.
  function openTerm() {
    const entry = document.getElementById(location.hash.slice(1));
    if (entry?.matches('.rate-guide details')) entry.open = true;
  }
  for (const entry of all('.rate-guide details')) {
    entry.addEventListener('toggle', () => {
      if (entry.open) playExample(entry);
      else one('video',entry)?.pause();
    });
  }
  window.addEventListener('hashchange',openTerm);
  openTerm();
  for (const [i,link] of all('.rate-details a[href^="#term-"]').entries()) {
    const entry = document.getElementById(link.hash.slice(1));
    if (!entry) continue;
    const group = link.closest('details');
    const panel = document.createElement('div');
    panel.className = 'inline-term';
    panel.id = 'explanation-'+i;
    panel.hidden = true;
    link.parentElement.after(panel);
    link.setAttribute('aria-controls',panel.id);
    link.setAttribute('aria-expanded','false');
    function closePanel(focus) {
      panel.hidden = true;
      panel.replaceChildren();
      link.setAttribute('aria-expanded','false');
      if (focus) link.focus({preventScroll:true});
    }
    link.addEventListener('click',e=>{
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      if (!panel.hidden) return closePanel(false);
      const title = one('summary span',entry).textContent;
      const close = document.createElement('button');
      close.type = 'button';
      close.textContent = '×';
      close.setAttribute('aria-label','Close '+title);
      close.onclick = ()=>closePanel(true);
      // Only copy the definition and link. The media stays in Terms explained.
      panel.append(close,one('.term-content',entry).cloneNode(true));
      panel.hidden = false;
      link.setAttribute('aria-expanded','true');
    });
    group.addEventListener('toggle',()=>{
      if (!group.open && !panel.hidden) closePanel(false);
    });
    panel.onkeydown = link.onkeydown = e=>{
      if (e.key==='Escape' && !panel.hidden) closePanel(true);
    };
  }
}
const menu = one('#menu'), toggle = one('.menu-button');
const quickNav = one('.quick-nav');
if (quickNav) {
  let lastY = scrollY;
  const phone = matchMedia('(max-width:720px)');
  window.addEventListener('scroll',()=>{
    const y = Math.max(0,scrollY);
    if (!phone.matches || y<140 || y+innerHeight>=document.documentElement.scrollHeight-20) {
      quickNav.hidden = true;
    } else if (Math.abs(y-lastY)<8) return;
    else quickNav.hidden = y>lastY;
    lastY = y;
  },{passive:true});
  quickNav.addEventListener('click',()=>{quickNav.hidden=true;});
}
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
  const desktop = group.closest('.desktop');
  button.onclick = e => {
    // A mouse click after hover keeps the dropdown open. Touch and keyboard toggle it.
    const mouse = desktop && e.detail > 0 && (!e.pointerType || e.pointerType === 'mouse');
    showGroup(group === activeGroup && !mouse ? null : group);
  };
  group.addEventListener('focusout', e => {
    // Keep the next mobile button in place until its tap has completed.
    if (!desktop && (!e.relatedTarget || e.relatedTarget.matches('.nav-group > button:not(:focus-visible)'))) return;
    if (activeGroup === group && !group.contains(e.relatedTarget)) showGroup(null);
  });
  if (desktop) {
    group.onpointerenter = e => { if(e.pointerType === 'mouse') showGroup(group); };
    group.onpointerleave = e => {
      if(e.pointerType === 'mouse' && activeGroup === group && !group.querySelector(':focus-visible')) showGroup(null);
    };
  }
}
function openMenu(value) {
  showGroup(null);
  if (quickNav) quickNav.hidden = true;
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
withPublicWork(()=>{
const filmStrip = one('.films .work-strip');
// The wedding list, including Gallery additions, is managed by mountPublicWork.
if (filmStrip && document.body.dataset.page !== 'films') {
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
for (const track of all('.carousel:not(.photo-deck) .track')) {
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
mountPhotographs(document);
});
// Both pickers use the current CMS prices. Only the coverage names travel in the URL.
const picker = one('.coverage-picker');
const coverage = all('[data-coverage]');
const quoteLink = one('#together .pill');
function setCoverageParams(url) {
  for (const select of coverage) {
    const key = select.dataset.coverage+'Package';
    if (!picker.hidden && select.value) url.searchParams.set(key,select.value);
    else url.searchParams.delete(key);
  }
}
function selectedCoverage() {
  return coverage.map(select=>select.selectedOptions[0]).filter(option=>option?.value);
}
function formatPounds(pence) {
  return (pence/100).toLocaleString('en-GB',{style:'currency',currency:'GBP',minimumFractionDigits:pence%100?2:0});
}
// Share only named public packages. A new URL keeps form values and tracking out.
function shareActions(host) {
  const box = document.createElement('div');
  box.className = 'package-share';
  box.setAttribute('role','group');
  const copyLabel = zh?'复制链接':'Copy link';
  const sendLabel = zh?'通过 WhatsApp 分享':'Share via WhatsApp';
  box.innerHTML = `
    <button class="copy-package" type="button">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 14.5l5-5m-3.2-3.3 2-2a4.6 4.6 0 0 1 6.5 6.5l-3 3a4.6 4.6 0 0 1-5.5.8M12.7 9.5a4.6 4.6 0 0 0-5.5.8l-3 3a4.6 4.6 0 0 0 6.5 6.5l2-2"/></svg>
      <span aria-live="polite">${copyLabel}</span>
    </button>
    <a class="send-package" target="_blank" rel="noopener noreferrer" aria-label="${sendLabel}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.8 20.1 2.4 21.4l1.3-4.5a9.5 9.5 0 1 1 3.1 3.2Z"/><path fill="currentColor" stroke="none" d="M9.4 7.1c-.2-.5-.5-.5-1-.5-.4 0-.7.1-1 .5-.6.6-1.1 1.5-.9 2.6.4 2.8 4.2 7.1 7.8 7.5 1.4.2 2.5-.5 2.9-1.4.2-.5.3-1.2.1-1.3l-2.6-1.3c-.4-.2-.6-.1-.8.2l-.9 1c-.2.2-.4.2-.7.1-1.3-.6-2.6-1.8-3.3-3.1-.2-.3-.1-.5.1-.7l.8-1c.2-.3.2-.5.1-.8Z"/></svg>
      WhatsApp
    </a>`;
  const button=one('button',box),label=one('span',button),send=one('a',box);
  let link,timeout;
  function reset() {
    clearTimeout(timeout);
    label.textContent=copyLabel;
    button.classList.remove('copied');
    one('.manual-copy',box)?.remove();
  }
  button.addEventListener('click',async ()=>{
    const current=link;
    try {
      await navigator.clipboard.writeText(current);
      if(current!==link)return;
      reset();
      label.textContent=zh?'已复制':'Copied';
      button.classList.add('copied');
      timeout=setTimeout(reset,2400);
    } catch {
      if(current!==link)return;
      reset();
      const manual=document.createElement('label');
      manual.className='manual-copy';
      manual.textContent=zh?'请选择下方链接并复制':'Select and copy the link below';
      const input=document.createElement('input');
      input.readOnly=true;
      input.value=current;
      input.onclick=()=>input.select();
      manual.append(input);box.append(manual);
      input.focus();input.select();
    }
  });
  host.append(box);
  return options=>{
    reset();
    box.hidden=!options.length;
    link='';
    if(box.hidden){send.removeAttribute('href');return}
    const url=new URL('https://treeringsstudio.com/pricing/');
    const lines=['Tree Rings Studio'];
    const tags=[];
    for(const option of options) {
      const kind=option.closest('select').dataset.coverage;
      const service=kind==='films'?(zh?'摄像':'Videography'):(zh?'摄影':'Photography');
      url.searchParams.set(kind+'Package',option.value);
      lines.push(service+' · '+option.textContent.trim());
      tags.push(service+' '+option.value);
    }
    const both=options.length===2;
    url.hash=both?'together':'package-'+options[0].index;
    link=url.href;
    if(both) {
      const total=one('output',picker).value;
      const saved=one('[data-saving]',picker).textContent;
      lines.push((zh?'预估合计 ':'Estimated total ')+total+
        (one('.coverage-breakdown',picker).hidden?'':' · '+(zh?'节省 ':'Save ')+saved+' ('+picker.dataset.discount+'%)'));
    }
    const travel=zh
      ? one('.coverage-note',picker).textContent.trim()
      : 'All packages include travel in central London and Brighton. Elsewhere in the UK, travel is capped at £200. Accommodation is extra if needed. For the rest of Europe, we quote separately for travel, accommodation and related costs.';
    lines.push(travel,link);
    box.setAttribute('aria-label',(zh?'分享':'Share ')+tags.join(' + '));
    send.href='https://wa.me/?text='+encodeURIComponent(lines.join('\n'));
  };
}
const updateShare=picker&&shareActions(picker);
function updateQuote() {
  const options = selectedCoverage();
  const breakdown = one('.coverage-breakdown',picker);
  breakdown.hidden = true;
  let estimate = '—';
  if (options.length===2) {
    const prices = options.map(o=>o.dataset.price.trim());
    if (prices.every(p=>/^£\s*(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(p))) {
      const pence = prices.reduce((sum,p)=>sum+Math.round(Number(p.replace(/[£,\s]/g,''))*100),0);
      const saving = Math.round(pence*Number(picker.dataset.discount)/100);
      one('[data-subtotal]',breakdown).textContent = formatPounds(pence);
      one('[data-saving]',breakdown).textContent = formatPounds(saving);
      breakdown.hidden = false;
      estimate = formatPounds(pence-saving);
    } else estimate = zh?'单独报价':'On request';
  }
  one('output',picker).value = estimate;
  updateShare(picker.hidden?[]:options);
  if (quoteLink) {
    const url = new URL(quoteLink.href);
    setCoverageParams(url);
    quoteLink.href = url.href;
  }
  const duration = one('#enquiry [name=duration]');
  if (duration) {
    const separate = (!picker.hidden && options.length>0) || !!one('#enquiry [data-single-package]:not([hidden])');
    duration.closest('label').hidden = separate;
    duration.disabled = separate || duration.closest('[data-for]').hidden;
  }
}
function coverageNote() {
  if (!picker || picker.hidden || !selectedCoverage().length) return '';
  const parts = coverage.map(select=>{
    const option = select.selectedOptions[0];
    const name = select.dataset.coverage==='films'?'Film':'Photo';
    if (!option?.value) return name+' TBC';
    return name+' '+option.value+(option.dataset.hours?' ('+option.dataset.hours+')':'');
  });
  const price = one('output',picker).value;
  if (price.startsWith('£')) {
    parts.push('Save '+one('[data-saving]',picker).textContent+' ('+picker.dataset.discount+'%)','Est. '+price);
  }
  return parts.join(' · ');
}
if (picker) {
  for (const select of coverage) {
    const name = params.get(select.dataset.coverage+'Package');
    if (name && [...select.options].some(o=>o.value===name)) select.value = name;
    select.addEventListener('change',updateQuote);
  }
  if (quoteLink) {
    picker.hidden = false;

    // Single services share their own expanded package, independently of the calculator.
    for (const enquire of all('.rates .rate-pick')) {
      const article=enquire.closest('article');
      const field=coverage.find(s=>s.dataset.coverage===article.dataset.service);
      const name=new URL(enquire.href).searchParams.get('package');
      const option=field && [...field.options].find(o=>o.value===name);
      if (!option) continue;
      const actions=document.createElement('div');
      actions.className='rate-actions';
      enquire.before(actions);actions.append(enquire);
      shareActions(actions)([option]);
      if (location.hash==='#'+article.closest('.rates').id && selectedCoverage().length===1 && option.selected) {
        article.closest('details').open=true;
        article.classList.add('shared-service');
        const selected=document.createElement('small');
        selected.className='selected-package';
        selected.textContent='Selected · '+option.dataset.price;
        one('h3',article).append(selected);
      }
    }
    updateQuote();
    window.addEventListener('pageshow',updateQuote);
  }
}
async function post(url,data) {
  const failure=zh?'暂时无法确认工作室是否收到咨询。':'We couldn’t confirm receipt of your enquiry.';
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),8000);
  let response, result;
  try {
    if(data.website) throw new Error();
    response=await fetch(url,{method:'POST',mode:'cors',credentials:'omit',redirect:'error',
      headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify(data)});
    result=await response.json();
  } catch {
    throw new Error(failure);
  } finally {
    clearTimeout(timer);
  }
  if(!response.ok || result?.ok!==true) {
    throw new Error([400,413,429].includes(response.status)&&result?.error || failure);
  }
  return result;
}
function saved(scope,key,value) {
  try {
    const db = window[scope];
    if(value===null) db.removeItem(key);
    else if(value!==undefined) db.setItem(key,value);
    return db.getItem(key);
  } catch {return null;}
}
// The studio has already stored the enquiry. Only send the fields described in
// the privacy notice, never the private message, venue, schedule or attribution.
async function notifyStudio(notification, enquiry) {
  const {id, form, receipt} = notification;
  if (!/^[a-zA-Z0-9]{8,32}$/.test(form) || !Number.isSafeInteger(id) || !receipt) return false;
  const body = new FormData();
  body.set('name', enquiry.names);
  body.set('email', enquiry.email);
  body.set('subject', 'Tree Rings Studio | New enquiry #' + id);
  for (const key of ['occasion','date','service','language']) {
    if (enquiry[key]) body.set(key, enquiry[key]);
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10000);
  let status = 0, accepted = false;
  try {
    const response = await fetch('https://formspree.io/f/' + form, {
      method:'POST', body, headers:{Accept:'application/json'}, credentials:'omit',
      redirect:'error', signal:controller.signal, keepalive:true
    });
    status = response.status;
    if (response.ok) {
      const data = await response.json();
      accepted = data.ok === true || (data.ok !== false && !data.errors && typeof data.next === 'string');
    }
  } catch { /* Keep the enquiry. An uncertain send must not be repeated. */ }
  finally { clearTimeout(timer); }
  await post('https://tree-rings-studio-v2.fangzhouzouuk.chatgpt.site/api/enquiry/receipt', {id, receipt, status, accepted}).catch(()=>{});
  return accepted;
}
const notice = one('#privacy-choice');
let permitted = !preview && saved('localStorage','tr-choice') === 'yes';
let tracking = {};
const ga = document.body.dataset.analytics;
function beginAnalytics() {
  if (preview) return;
  const id = saved('localStorage','tr-visitor') || crypto.randomUUID();
  saved('localStorage','tr-visitor',id);
  const campaign = {};
  for (const key of ['source','medium','campaign','content','term'])
    campaign[key] = (params.get('utm_'+key)||'').slice(0,256);
  const referrer = document.referrer ? new URL(document.referrer).hostname : '';
  let previous;
  try {previous = JSON.parse(saved('sessionStorage','tr-attribution'));} catch {}
  tracking = !campaign.source && previous && (!referrer || referrer===location.hostname) ?
    previous : {...campaign,referrer:referrer===location.hostname?'':referrer,landing:location.pathname};
  saved('sessionStorage','tr-attribution',JSON.stringify(tracking));
  post('https://tree-rings-studio-v2.fangzhouzouuk.chatgpt.site/api/visit',{analytics:true,visitor:id,path:location.pathname,tracking}).catch(()=>{});
  if(ga) {
    window['ga-disable-'+ga] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){window.dataLayer.push(arguments);};
    window.gtag('js',new Date());
    window.gtag('config',ga,{allow_google_signals:false});
    const script = document.createElement('script');
    script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(ga);
    script.async=true;
    document.head.append(script);
  }
}
function displayNotice() {notice.hidden=false;notice.classList.add('open');}
for (const b of all('.privacy-open')) b.onclick = displayNotice;
notice.hidden = preview || !!saved('localStorage','tr-choice');
if (preview) all('.privacy-open').forEach(b=>b.hidden=true);
if(!notice.hidden) {
  const ask = () => {
    if(scrollY > Math.min(560,innerHeight*.7)) {
      if(!notice.hidden) displayNotice();
      window.removeEventListener('scroll',ask);
    }
  };
  window.addEventListener('scroll',ask,{passive:true});
}
if (permitted) beginAnalytics();
for(const b of all('[data-permit]')) b.onclick = () => {
  const wasPermitted = permitted;
  permitted = b.dataset.permit === 'yes';
  saved('localStorage','tr-choice',b.dataset.permit);
  notice.hidden=true;
  if(permitted && !wasPermitted) beginAnalytics();
  if(!permitted) {
    tracking={};
    saved('localStorage','tr-visitor',null);
    saved('sessionStorage','tr-attribution',null);
    if(ga) {
      window['ga-disable-'+ga] = true;
      for(const raw of document.cookie.split(';')) {
        const key=raw.split('=')[0].trim();
        if(/^_ga($|_)/.test(key)) {
          document.cookie=key+'=; Max-Age=0; Path=/';
          document.cookie=key+'=; Max-Age=0; Path=/; Domain='+location.hostname;
        }
      }
    }
  }
};
const form = one('#enquiry');
if (form) {
  const date = form.elements.date;
  const result = one('.result');
  const packageRow = one('[data-single-package]',form);
  const packageName = (!params.has('occasion') || params.get('occasion')==='wedding') && params.get('package');
  let singlePackage;
  function plan() {
    const occasion = form.elements.occasion.value;
    const service = form.elements.service.value;
    for (const label of all('[data-for]',form)) {
      label.hidden=!label.dataset.for.split(' ').includes(occasion);
      for (const field of all('input,textarea,select',label)) field.disabled=label.hidden;
    }
    if (picker) {
      picker.hidden = occasion!=='wedding' || service!=='both';
      // Resolve against the CMS options, never the visitor's editable message.
      const scoped = packageName && occasion==='wedding' &&
        (!params.has('service') || params.get('service')===service);
      const field = coverage.find(s=>!service || s.dataset.coverage===service);
      singlePackage = scoped && field && [...field.options].find(o=>o.value===packageName);
      packageRow.hidden = !singlePackage;
      one('strong',packageRow).textContent = singlePackage ?
        (service ? singlePackage.textContent.trim() : singlePackage.value) : '';
      // A generic Register Office link can also lead to a joint quote.
      if (scoped && !params.has('service') && !picker.hidden && !selectedCoverage().length) {
        for (const select of coverage) {
          if ([...select.options].some(o=>o.value===packageName)) select.value=packageName;
        }
      }
      updateQuote();
    }
  }
  for(const field of all('input[type=radio]',form)) {
    if(params.get(field.name)===field.value) field.checked=true;
    field.addEventListener('change',plan);
  }
  const preference=all('[name=format]',form).find(input=>input.value===params.get('format'));
  if (preference) {
    preference.checked=true;
    one('.enquiry-extras',form).open=true;
  }
  plan();
  date.addEventListener('input',()=>{
    const n=date.value.replace(/\D/g,'').slice(0,8);
    date.value=[n.slice(0,2),n.slice(2,4),n.slice(4)].filter(Boolean).join('/');
    const [day,month,year]=date.value.split('/').map(Number);
    const dt=new Date(year,month-1,day);
    const valid=!n || n.length===8 && dt.getFullYear()===year && dt.getMonth()===month-1 && dt.getDate()===day;
    date.setCustomValidity(valid?'':zh?'请输入有效日期（日/月/年）':'Enter a valid date in DD/MM/YYYY format.');
  });
  // Carry the draft across an explicit same-tab switch only. Personal fields stay out of URLs.
  const transferKey = 'tr-enquiry-switch';
  const transferFields = ['names','email','date','preferredDate','venue','guests','duration','timeline','proposalPlan','message'];
  const pending = saved('sessionStorage',transferKey);
  if (pending) {
    saved('sessionStorage',transferKey,null);
    let draft;
    try { draft = JSON.parse(pending); } catch {}
    if (draft?.target===location.pathname+location.search && Date.now()-draft.time<60000) {
      for (const name of transferFields) {
        if (typeof draft.values?.[name]==='string') form.elements[name].value=draft.values[name];
      }
      for (const input of all('[name=format]',form)) input.checked=draft.formats.includes(input.value);
      form.elements.consent.checked = draft.consent===true;
      one('.enquiry-extras',form).open = draft.open===true;
      date.dispatchEvent(new Event('input'));
    }
  }
  for (const a of all('.language a,.head-actions a,#menu a,footer nav a')) {
    const target = new URL(a.href);
    if (target.origin!==location.origin || !/\/enquire(?:-zh)?\/?$/.test(target.pathname)) continue;
    a.addEventListener('click',e=>{
      if (form.hidden || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const url = new URL(target.href);
      for (const key of ['occasion','service']) if (form.elements[key].value) url.searchParams.set(key,form.elements[key].value);
      if (singlePackage) url.searchParams.set('package',singlePackage.value);
      else url.searchParams.delete('package');
      setCoverageParams(url);
      const values = {};
      for (const name of transferFields) values[name]=form.elements[name].value;
      saved('sessionStorage',transferKey,JSON.stringify({
        target:url.pathname+url.search, time:Date.now(), values,
        formats:all('[name=format]:checked',form).map(input=>input.value),
        consent:form.elements.consent.checked, open:one('.enquiry-extras',form).open
      }));
      a.href=url.href;
    });
  }
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const submit = one('[type=submit]',form);
    if(preview || submit.disabled) return;
    const data = new FormData(form);
    const payload = {...Object.fromEntries(data),format:data.getAll('format'),
      consent:data.get('consent')==='on',language:zh?'zh':'en',
      date:data.get('date')||data.get('preferredDate')||'',
      timeline:data.get('timeline')||data.get('proposalPlan')||'',
      analytics:permitted,tracking:permitted?tracking:{}};
    const selection = singlePackage ?
      singlePackage.value+(singlePackage.dataset.hours?' ('+singlePackage.dataset.hours+')':'') : coverageNote();
    if (selection) {
      const compact = singlePackage ? singlePackage.value :
        coverage.map(s=>(s.dataset.coverage==='films'?'Film ':'Photo ')+(s.value||'TBC')).join(' · ');
      payload.duration = selection.length<=120 ? selection : compact.slice(0,120);
    }
    submit.disabled=true;
    result.hidden=true;
    try {
      const reply=await post('https://tree-rings-studio-v2.fangzhouzouuk.chatgpt.site/api/enquiry',{...payload,notification:'browser'});
      const notified=!reply.notification || await notifyStudio(reply.notification,payload);
      saved('sessionStorage',transferKey,null);
      form.hidden=true;
      result.classList.remove('error');
      result.textContent=zh?'谢谢，已收到你们的咨询。':'Thank you. We’ve received your enquiry.';
      if(!notified){
        const email=one('.direct-email a');
        if(email) result.append(zh?' 咨询已保存，但邮件通知未能确认。也可直接联系 ':' Your details are saved. We couldn’t confirm the email notification. You can also reach us at ',email.cloneNode(true));
      }
      if(permitted && ga && !reply.duplicate) window.gtag?.('event','generate_lead');
    } catch(err) {
      submit.disabled=false;
      result.classList.add('error');
      result.textContent=err.message || (zh?'请稍后再试。':'Please try again.');
      const email=one('.direct-email a');
      if(email) result.append(zh?' 也可以直接发邮件给我们 ':' You can also email us at ',email.cloneNode(true));
    }
    result.hidden=false;
    result.focus();
  });
}

if(form) one("[type=submit]",form).disabled=false;

(function emailActions() {
  const copy=one('.copy-email');
  if (!copy) return;
  const link=one('.direct-email a');
  const topics=[{wedding:'Wedding',engagement:'Engagement',proposal:'Proposal'}[params.get('occasion')],
    {photography:'photography',films:'films',both:'photography and films'}[params.get('service')]];
  const plan=params.get('package');
  if (['Register Office','Half Day','Full Day','Extended Full Day'].includes(plan)) topics.push(plan);
  const compose=one('.email-enquiry .pill');
  if (compose && topics.some(Boolean)) compose.href=link.href+'?subject='+encodeURIComponent(topics.filter(Boolean).join(' ')+' enquiry');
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
          if(photo.dataset.fullSizes && large.currentSrc && large.currentSrc!==photo.currentSrc) photo.src=large.currentSrc;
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
