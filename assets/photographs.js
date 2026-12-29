'use strict';
// The admin's script-free live frame uses the same interactions as the site.
function mountPhotographs(doc) {
  const win=doc.defaultView;
  // Live previews run from the parent editor. Keep scripts disabled in the frame.
  const later=(fn,ms)=>window.setTimeout(()=>{if(doc.defaultView===win && win.document===doc)fn()},ms);
  const one=(q,root=doc)=>root.querySelector(q);
  const all=(q,root=doc)=>Array.from(root.querySelectorAll(q));
  const reduced=win.matchMedia('(prefers-reduced-motion: reduce)');
  const narrow=win.matchMedia('(max-width:720px)');
  const touch=win.matchMedia('(pointer:coarse)');
  const slow=()=>navigator.connection?.saveData || /2g|3g/.test(navigator.connection?.effectiveType);
  const ready=img=>img.decode ? img.decode().catch(()=>{}) : img.complete ? Promise.resolve() :
    new Promise(done=>{img.onload=img.onerror=done});
  const wrap=(n,len)=>(n+len)%len;
  const deck=one('.photo-deck'), viewer=one('.lightbox');
  const slides=deck?all('.slide',deck):all('[data-zoom]');
  let current=0, target=0, pending=0, timer, paused=false, hovered=false, visible=false;
  const auto=deck && one('.auto-control',deck);
  function schedule() {
    window.clearTimeout(timer);
    if(auto && !paused && visible && !hovered && !doc.hidden && !viewer?.open &&
       !reduced.matches && !deck.contains(doc.activeElement))
      timer=later(()=>change(current+1),Number(deck.dataset.delay)*1000);
  }
  function pause(value=true) {
    paused=value;
    if(auto){
      auto.textContent=value?'▷':'Ⅱ';
      auto.setAttribute('aria-label',value?'Play slideshow':'Pause slideshow');
    }
    schedule();
  }
  function prepare(slide) {
    const template=one('template',slide);
    if(template) template.replaceWith(template.content.cloneNode(true));
    const image=one('img',slide);
    image.loading='eager';
    if(image.dataset.fullSizes && !slow() && !image.srcset) image.srcset=image.dataset.fullSizes;
    return image;
  }
  function neighbours(){
    if(slow()||slides.length<2)return;
    for(const i of new Set([wrap(current+1,slides.length),wrap(current-1,slides.length)])){
      if(deck)prepare(slides[i]);
      else if(viewer?.open){const thumb=one('img',slides[i]);if(thumb)thumb.loading='eager'}
    }
  }
  async function change(index,open=false) {
    const seq=++pending;
    target=wrap(index,slides.length);
    const item=slides[target], image=deck?prepare(item):one('img',item);
    if(deck && !image.complete)await ready(image);
    if(seq!==pending)return;
    if(deck && !image.naturalWidth){target=current;schedule();return}
    if(deck && target!==current){
      one('.leaving',deck)?.classList.remove('leaving');
      // Between two slides the outgoing layer is also the next incoming layer.
      item.getBoundingClientRect();
      const old=slides[current];
      old.classList.remove('current');old.classList.add('leaving');
      old.setAttribute('aria-hidden','true');
      item.classList.add('current');item.setAttribute('aria-hidden','false');
      const progress=one('.hairline i',deck);
      if(progress)progress.style.transform='translateX('+target*100+'%)';
    }
    current=target;
    if(viewer && (open||viewer.open))showPhoto(item,image,seq);
    neighbours();schedule();
  }
  if(deck)doc.addEventListener('display-slides',()=>{
    const previous=slides[current];
    slides.splice(0,slides.length,...all('.slide',deck));
    if(!slides.length){deck.hidden=true;pause();return}
    if(!slides.includes(previous)){current=target=0;prepare(slides[0]);slides[0].classList.add('current');slides[0].setAttribute('aria-hidden','false')}
    else current=target=slides.indexOf(previous);
    for(const control of all('.edge,.hairline',deck))control.hidden=slides.length<2;
    const bar=one('.hairline i',deck);if(bar)bar.style.width=100/slides.length+'%';
  });
  function step(direction){pause();change(target+direction)}
  if(deck){
    const enlarge=one('.enlarge',deck);
    if(enlarge)enlarge.onclick=()=>{pause();change(current,true)};
    all('.edge',deck).forEach((b,i)=>b.onclick=()=>step(i?1:-1));
    if(auto)auto.onclick=()=>{auto.blur();pause(!paused)};
    deck.onpointerenter=e=>{if(e.pointerType==='mouse'){hovered=true;schedule()}};
    deck.onpointerleave=()=>{hovered=false;schedule()};
    deck.onfocusin=schedule;deck.onfocusout=()=>later(schedule,0);
    doc.addEventListener('visibilitychange',schedule);
    function motion(){if(auto)auto.hidden=reduced.matches;schedule()}
    reduced.addEventListener?.('change',motion);motion();
    if(win.IntersectionObserver)new win.IntersectionObserver(([e])=>{
      visible=e.isIntersecting;schedule();
    }).observe(deck);
    else {visible=true;schedule()}
    doc.addEventListener('keydown',e=>{
      if(!visible||viewer?.open||e.altKey||e.ctrlKey||e.metaKey||
         e.target.closest('input,select,textarea,video,dialog,[contenteditable],header')||
         !['ArrowLeft','ArrowRight'].includes(e.key)||slides.length<2)return;
      e.preventDefault();step(e.key==='ArrowLeft'?-1:1);
    });
    let start,swiped=false;
    // A narrow desktop preview can also be dragged with the mouse.
    deck.ondragstart=()=>false;
    deck.onpointerdown=e=>{
      if(e.pointerType==='mouse' && narrow.matches && e.button===0){
        start=e;swiped=false;
      }
    };
    deck.onpointerup=e=>{
      if(e.pointerType!=='mouse'||!start)return;
      const dx=e.clientX-start.clientX;
      if(Math.abs(dx)>42 && slides.length>1){swiped=true;step(-Math.sign(dx))}
      start=null;
    };
    deck.addEventListener('touchstart',e=>{
      start=e.touches.length===1?e.touches[0]:null;swiped=false;
      if(!e.target.closest('.auto-control'))pause();
    },{passive:true});
    deck.addEventListener('touchcancel',()=>{start=null});
    deck.addEventListener('touchend',e=>{
      if(!start)return;
      const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
      start=null;
      if(Math.abs(dx)>45 && Math.abs(dx)>Math.abs(dy)*1.45){
        swiped=true;if(e.cancelable)e.preventDefault();if(slides.length>1)step(-Math.sign(dx));
      }
    },{passive:false});
    deck.addEventListener('click',e=>{if(swiped && e.detail){e.stopPropagation();swiped=false}},true);
    ready(one('img',slides[0])).then(()=>later(neighbours,350));
  }
  let showPhoto;
  if(viewer && (slides.length || one('[data-gallery-story]'))){
    let img=one('img',viewer), scroll, prior, focus, scale=1,x=0,y=0,gesture,guard=false;
    const [close,prev,next]=all('button',viewer);
    const reset=()=>{scale=1;x=y=0;img.style.transform=''};
    function transform(){
      const clamp=(v,max)=>Math.min(max,Math.max(-max,v));
      x=clamp(x,Math.max(0,(img.offsetWidth*scale-viewer.clientWidth)/2));
      y=clamp(y,Math.max(0,(img.offsetHeight*scale-viewer.clientHeight)/2));
      img.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
    }
    showPhoto=async(item,thumb,seq)=>{
      reset();
      if(!viewer.open){
        scroll=win.scrollY;focus=doc.activeElement;prior=doc.body.getAttribute('style');
        Object.assign(doc.body.style,{position:'fixed',top:-scroll+'px',width:'100%',overflow:'hidden'});
        if(viewer.showModal)viewer.showModal();else viewer.setAttribute('open','');
      }
      const full=(deck && narrow.matches && one('span[data-zoom]',item)?.dataset.zoom)||item.dataset.zoom;
      img.alt=thumb?.alt||'';
      const low=thumb?.currentSrc||thumb?.src;
      if(low && !low.startsWith('data:'))img.src=low;
      const hd=new win.Image();hd.src=full;await ready(hd);
      if(viewer.open && seq===pending && hd.naturalWidth){img.src=full;transform()}
    };
    if(!deck){
      const refresh=()=>{
        slides.splice(0,slides.length,...all('[data-zoom]'));
        slides.forEach((b,i)=>b.onclick=()=>change(i,true));
        prev.hidden=next.hidden=slides.length<2
      };
      refresh();doc.addEventListener('display-photos',refresh);
    }
    function restore(){
      if(scroll===undefined)return;
      if(prior===null)doc.body.removeAttribute('style');else doc.body.setAttribute('style',prior);
      focus?.focus({preventScroll:true});win.scrollTo({top:scroll,behavior:'instant'});
      scroll=undefined;reset();img.removeAttribute('src');gesture=null;guard=false;
    }
    function exit(){if(viewer.close)viewer.close();else viewer.removeAttribute('open');restore()}
    viewer.onclose=restore;close.onclick=exit;
    prev.hidden=next.hidden=slides.length<2;
    prev.onclick=()=>step(-1);next.onclick=()=>step(1);
    viewer.onclick=e=>{if(e.target===viewer&&!guard&&scale===1)exit()};
    viewer.onkeydown=e=>{
      if(e.key==='Escape'){e.preventDefault();exit()}
      else if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
    };
    const distance=([a,b])=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
    let mouseStart;
    viewer.onpointerdown=e=>{
      if(narrow.matches&&e.pointerType==='mouse'&&e.button===0&&e.target===img){
        mouseStart=e;img.setPointerCapture(e.pointerId);
      }
    };
    viewer.onpointerup=e=>{
      if(!mouseStart)return;
      const dx=e.clientX-mouseStart.clientX,dy=e.clientY-mouseStart.clientY;
      mouseStart=null;
      if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4)step(-Math.sign(dx));
      else if(dy>Math.max(85,viewer.clientHeight*.14)&&dy>Math.abs(dx)*2)exit();
    };
    viewer.onpointercancel=()=>{mouseStart=null};
    viewer.ontouchstart=e=>{
      if(e.target.closest('button'))return;
      const t=e.touches;
      guard=t.length>1||scale>1;
      gesture={a:t[0],x,y,scale,dist:t.length>1?distance(t):0};
    };
    viewer.addEventListener('touchmove',e=>{
      if(!gesture)return;
      e.preventDefault();
      const t=e.touches;
      if(t.length>1&&gesture.dist)scale=Math.max(1,Math.min(5,gesture.scale*distance(t)/gesture.dist));
      else if(scale>1){x=gesture.x+t[0].clientX-gesture.a.clientX;y=gesture.y+t[0].clientY-gesture.a.clientY}
      transform();
    },{passive:false});
    viewer.addEventListener('touchend',e=>{
      if(!gesture)return;
      if(e.touches.length){gesture={a:e.touches[0],x,y,scale,dist:0};return}
      const dx=e.changedTouches[0].clientX-gesture.a.clientX,dy=e.changedTouches[0].clientY-gesture.a.clientY;
      gesture=null;
      if(guard||scale>1){e.preventDefault();return}
      if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4){e.preventDefault();step(-Math.sign(dx))}
      else if(dy>Math.max(85,viewer.clientHeight*.14)&&dy>Math.abs(dx)*2){e.preventDefault();exit()}
    },{passive:false});
    viewer.ontouchcancel=()=>{gesture=null};
    win.addEventListener('resize',()=>{if(viewer.open)transform()});
  }

  const section=one('.selection[data-linked]');
  if(!section)return;
  const still=one('.service-still',section), links=all('[data-slot]',section);
  if(!still||!links.length)return;
  const compact=()=>touch.matches||narrow.matches;
  let active=null, requested=null, delay, frame, onscreen=false;
  function playing(){
    const video=active && one('video',active);
    if(!video)return;
    if(!onscreen||doc.hidden||reduced.matches||slow()||viewer?.open){video.pause();video.classList.remove('visible');return}
    video.muted=true;
    video.onplaying=()=>{if(active?.contains(video))video.classList.add('visible')};
    video.onwaiting=video.onerror=()=>video.classList.remove('visible');
    video.play()?.catch(()=>video.classList.remove('visible'));
  }
  function retire(layer){
    if(!layer)return;
    one('video',layer)?.pause();
    layer.classList.remove('visible');
    later(()=>layer.remove(),reduced.matches?0:490);
  }
  async function swap(template){
    if(!template){retire(active);active=null;return}
    const layer=doc.createElement('div');layer.className='scene';
    layer.setAttribute('aria-hidden','true');layer.append(template.content.cloneNode(true));
    const img=one('img',layer);img.loading='eager';
    if(img.dataset.fullSizes)img.srcset=img.dataset.fullSizes;
    still.append(layer);
    await ready(img);
    if(requested!==template || !img.naturalWidth){layer.remove();return}
    retire(active);active=layer;
    layer.getBoundingClientRect();layer.classList.add('visible');playing();
  }
  function request(link,wait=150){
    const selector=link?'template[data-service="'+link.dataset.slot+'"]':'';
    const template=link && ((narrow.matches && one(selector+'[data-device=mobile]',still))||one(selector+'[data-device=desktop]',still));
    if(template===requested)return;
    requested=template;window.clearTimeout(delay);
    delay=later(()=>swap(template),wait);
  }
  links.forEach(link=>{
    link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!narrow.matches)request(link)});
    link.onfocus=()=>{if(!compact()||link.matches(':focus-visible'))request(link,0)};
  });
  section.onpointerleave=e=>{if(e.pointerType==='mouse')request(null)};
  section.onfocusout=e=>{if(!section.contains(e.relatedTarget))request(null)};
  function readPosition(){
    frame=0;
    const photoBounds=still.getBoundingClientRect();
    onscreen=photoBounds.bottom>0&&photoBounds.top<win.innerHeight;
    if(!onscreen){request(null,0);playing();return}
    if(compact()){
      const line=narrow.matches ? Math.min(win.innerHeight*.56,photoBounds.bottom+115) : win.innerHeight*.48;
      const rows=links.map(link=>({link,rect:link.getBoundingClientRect()}));
      // Inline links share a row. Favour its first item that has an assigned visual.
      const closest=rows.reduce((a,b)=>Math.abs(a.rect.top-line)<=Math.abs(b.rect.top-line)?a:b);
      const row=rows.filter(r=>Math.abs(r.rect.top-closest.rect.top)<5);
      const chosen=row.find(r=>one('template[data-service="'+r.link.dataset.slot+'"]',still))||closest;
      request(chosen.rect.top>win.innerHeight*.89?null:chosen.link,80);
    }
    const video=active&&one('video',active);
    if(video?.paused)playing();
  }
  const tick=()=>{if(!frame)frame=window.requestAnimationFrame(()=>{if(doc.defaultView===win && win.document===doc)readPosition()})};
  win.addEventListener('scroll',tick,{passive:true});
  win.addEventListener('resize',tick);
  doc.addEventListener('visibilitychange',playing);
  reduced.addEventListener?.('change',playing);
  viewer?.addEventListener('close',playing);
  if(viewer && win.MutationObserver)new win.MutationObserver(playing).observe(viewer,{attributes:true,attributeFilter:['open']});
  readPosition();
}
