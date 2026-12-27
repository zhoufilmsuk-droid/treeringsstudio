(()=>{
 const base='https://gallery.treeringsstudio.com',endpoint=base+'/website-display';
 const path=location.pathname.replace(/\/index\.html$/,'').replace(/\/$/,'');
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
 const legacy={'film-jing-full.mp4':'9e1b57fb9b21bd8efeb63f22b7825d19','film-super8-full.mp4':'032f8129d7dbad98bc57ba3b70044683'};
 function placements(groups){
  const claimed=new Set(),deck=document.querySelector('.photo-deck .track');
  for(const g of groups){
   const w=g.website;if(!w)continue;
   const media=new Map(g.media.map(m=>[m.id,m]));
   g.media=w.order.map(id=>media.get(id)).filter(Boolean);
   const src=id=>endpoint+'/'+id+'.jpg';
   const poster=m=>m.type==='photo'?src(m.id):w.rows[m.id].poster?src(w.rows[m.id].poster):base+'/website-film/'+m.id+'/poster.jpg';
   for(const m of g.media){
    const r=w.rows[m.id];
    if(!deck||!r.hero||m.type!=='photo')continue;
    const slide=el('div','slide'),t=el('template'),picture=el('picture'),image=el('img');
    slide.dataset.zoom=src(m.id);slide.setAttribute('aria-hidden','true');
    slide.style.cssText='--dx:'+r.desktop[0]+'%;--dy:'+r.desktop[1]+'%';
    picture.style.cssText='--mx:'+r.mobile[0]+'%;--my:'+r.mobile[1]+'%';
    picture.append(image);t.content.append(picture);image.alt=g.title;image.src=src(m.id);slide.append(t);deck.append(slide)
   }
   for(const [k,id] of Object.entries(w.slots)){
    const m=media.get(id);if(!m||claimed.has(k))continue;claimed.add(k);
    const r=w.rows[id],film=m.type==='film',url=base+'/website-film/'+id+'/';
    const still=document.querySelector('.service-still'),term=document.getElementById('term-'+k);
    if(term){
     const old=term.querySelector('.term-link')?.getAttribute('href');
     if(old)for(const a of document.querySelectorAll('a.term-link'))if(a.getAttribute('href')===old)a.href=film?url:src(id);
     term.querySelectorAll('.term-link,.term-photo').forEach(a=>a.href=film?url:src(id));
     term.querySelectorAll('.term-sample').forEach(x=>{if(film){x.poster=poster(m);x.src=url+'preview.mp4'}else x.src=src(id)});
     const note=term.querySelector('.sample-note');if(note)note.textContent=g.title;
    }else if(still&&!k.includes('-')){
     let t=still.querySelector('template[data-service="'+k+'"][data-device=desktop]');
     if(!t){t=el('template');t.dataset.service=k;t.dataset.device='desktop';still.append(t)}
     const img=el('img');t.content.replaceChildren(img);img.alt=g.title;img.src=poster(m);crop(img,r);
     if(film&&r.preview!=='still'){const v=el('video');t.content.append(v);v.muted=v.defaultMuted=v.loop=v.playsInline=true;v.preload='none';v.src=url+(r.preview==='portrait'?'portrait.mp4':'preview.mp4');crop(v,r)}
    }
   }
  }
  if(deck&&groups.some(g=>g.website))document.dispatchEvent(new Event('display-slides'))
 }
 function crop(img,r){
  if(!r)return;
  img.classList.add('web-crop');for(const key of ['desktop','mobile'])img.style.setProperty('--web-'+key,r[key].join('% ')+'%')
 }
 function update(groups){
  if(!Array.isArray(groups)||!groups.every(g=>Array.isArray(g.media)))return;
  groups.sort((a,b)=>Number(!!b.website?.pin)-Number(!!a.website?.pin)||(b.website?.saved||0)-(a.website?.saved||0));
  placements(groups);
  const active=new Set(groups.flatMap(g=>g.media.map(m=>m.id))),shown=new Set();
  for(const node of document.querySelectorAll('a[href*="/website-film/"],a[href*="film-jing-full.mp4"],video[src*="film-super8-full.mp4"]')){
   const url=node.href||node.src;
   const id=url.match(/\/website-film\/([a-f0-9]{32})\//)?.[1]||legacy[url.split('/').pop()];
   if(!id)continue;
   shown.add(id);
   if(active.has(id))continue;
   const item=node.closest('.story-end,.new-film,.work-card')||node;
   if(node.classList.contains('term-link')){node.remove();continue}
   item.remove()
  }
  if(['/films','/engagement/films','/super-8'].includes(path))for(const g of groups)if(g.website&&g.title)for(const m of g.media){
    const card=document.querySelector('a[href*="/website-film/'+m.id+'/"]')?.closest('.work-card');
    if(card){card.remove();shown.delete(m.id)}
  }
  const strip=document.querySelector('.films .work-strip');
  if(strip){
   strip.dataset.count=strip.children.length;
   [...strip.children].forEach((n,i)=>n.dataset.seat=i);
   if(!strip.children.length)strip.closest('.work-row').hidden=true
  }
  const wall=document.querySelector('.photo-wall');
  const photos=['/photography','/film-photography','/engagement/photography'].includes(path);
  const category=path.includes('engagement')?'engagements':path==='/film-photography'?'film':'weddings';
  const films=['/films','/engagement/films','/super-8'].includes(path);
  const start=document.querySelector('main h1');
  if(!start||(!films&&!photos))return;
  const top=el('div','display-additions'),bottom=el('div','display-additions');
  for(const g of groups){
   if(!g.title||g.website?.wall===false)continue;
   const added=g.website&&!g.website.pin?bottom:top;
   const items=g.media.filter(m=>{
    if(shown.has(m.id)||!/^[a-f0-9]{32}$/.test(m.id))return false;
    if(photos)return m.type==='photo'&&(category===g.category||(g.category==='portraits'&&category==='engagements'));
    if(m.type!=='film')return false;
    if(/^super ?8$/i.test(m.label))return path==='/super-8';
    return path!=='/super-8'&&(g.category==='engagements'||g.category==='portraits'?'engagements':'weddings')===category
   });
   if(!items.length)continue;
   if(photos){
    const section=el('section','display-set'),row=el('div','display-images');
    section.append(el('h2','story-title',g.title),row);
    if(g.website)g.cover=g.website.cover||items[0].id;
    if(!g.website&&g.cover)items.sort((a,b)=>Number(b.id===g.cover)-Number(a.id===g.cover));
    if(g.website&&g.cover) {
     const cover=items.find(m=>m.id===g.cover);
     if(cover)items.splice(0,items.length,cover,...items.filter(m=>m!==cover))
    }
    for(const [i,m] of items.entries()){
     const button=el('button'),image=el('img');
     image.loading='lazy';image.alt=g.title+' — '+(i+1);image.src=endpoint+'/'+m.id+'.jpg';
     crop(image,g.website?.rows[m.id]);if(m.id===g.cover)button.className='web-cover';
     button.dataset.zoom=image.src;button.append(image);row.append(button)
    }
    const match=g.website&&wall&&[...wall.querySelectorAll('a.story-title')].filter(a=>a.textContent.trim().toLowerCase()===g.title.trim().toLowerCase());
    if(match?.length===1&&match[0].nextElementSibling?.matches('.portfolio')){
     const old=match[0].nextElementSibling;
     const keep=new Set(items.map(m=>m.id));
     for(const b of old.querySelectorAll('[data-zoom]'))if(!keep.has(b.dataset.zoom.split('/').pop().split('.')[0]))row.append(b);
     old.remove();section.firstChild.replaceWith(match[0])
    }
    added.append(section)
   }else for(const m of items){
    const a=el('a','display-film'),img=el('img');
    a.href=base+'/website-film/'+m.id+'/';img.alt='';img.loading='lazy';img.src=a.href+'poster.jpg';
    const r=g.website?.rows[m.id];if(r?.poster)img.src=endpoint+'/'+r.poster+'.jpg';
    crop(img,r);
    if(r&&r.preview!=='still'){
     const v=el('video');v.preload='none';v.muted=v.loop=v.playsInline=true;crop(v,r);
     const frame=el('div','web-film');frame.append(img,v);a.append(frame);
     const stop=()=>{v.pause();v.hidden=true};stop();
     const play=()=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches||navigator.connection?.saveData)return;
      if(!v.src)v.src=a.href+(r.preview==='portrait'||matchMedia('(max-width:720px)').matches?'portrait.mp4':'preview.mp4');
      v.play().then(()=>{if(!v.paused)v.hidden=false}).catch(stop)};
     a.onfocus=a.onmouseenter=play;a.onblur=a.onmouseleave=stop;
     if(matchMedia('(hover:none)').matches&&window.IntersectionObserver)new IntersectionObserver(([e])=>e.intersectionRatio>.55?play():stop(),{threshold:.55}).observe(a)
    }else a.append(img);
    a.append(el('h3','',g.title),el('span','','▷  Watch '+m.label));added.append(a)
   }
  }
  for(const added of [top,bottom]){
   if(!added.children.length)continue;
   if(photos&&wall){if(added===top)wall.prepend(added);else wall.append(added);document.dispatchEvent(new Event('display-photos'))}
   else if(strip){if(added===top)strip.before(added);else strip.after(added)}
   else (start.parentNode.querySelector('p.text')||start).after(added)
  }
 }
 fetch(endpoint,{cache:'no-store',credentials:'omit'}).then(r=>r.ok?r.json():null).then(update).catch(()=>{});
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
})();
