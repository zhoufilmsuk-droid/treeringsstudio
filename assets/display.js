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
 const legacyKeys={"marina-joe": ["1a8bcabe2853abedfffb12d324538d69", "5e02477b46f5b503e64d23f8cc8f878a", "1b01e065130db1dd7b2d72a9d37b984a", "74a4f5d4d7ee9dc740ef3c466251a189", "5595fd7f184fe67acb109baee06dc679", "c4f6e691b574f51b29cb774a00ed4c78", "e28119fb8ba7370ad51332588da7eef5", "9b8b14f23c26c2d032f724fe12275075", "4466f22cc859b43805ba247d2cdc312d", "d53a0c1681b880ef3a1a7031fcb634b3", "620fddae7097e9d5f7c107474d67959f", "a7c725358cd7cf9c623fe63698300293"], "iris-will": ["cdc435f5acceb5c54228048e14c9e8dd", "bed2885302455766b6b1b44c5b3874b3", "cedffab41f12bf2693ada6809c9ce261", "ddef9ab7cbf625336bc5fa89e7a686b5", "2531ce3ef17ff0595a21f75b85b66ae5", "48e535bf9a4234d71bfbc6bb967484fa"], "zhenru-mingrui": ["fc3bb7078ef431792caac1bb18662542", "2ec20fa969a790d4cf34b8df0b12f9a3", "f5770bbea6cf8b4a5eb3fbfb5ec916fd", "0df191d6dada958febb55d0c6b46d200", "86a465960ca7271328e0a3acb9b2aa73", "3e852af2a968a08cf88aa850d5b46380", "ab43a0099b7158c318ca38d6b53c81c3", "957c3d5f43cdd7bae5fcfd20b9f5411d", "9c6f1034e8903e9b58cab166503efd02"], "jingting-jun": ["986b7f8ed7c8e12cd864ed633733d4d5", "63943b607a959a4c9af6272084840a35", "493850b680c214fd5fbb6edd8f82a576", "951cd66158522a6251c6b260388a6d62", "6da48d7b417919f9cf687e376129c1d0", "9bea6da708107f639482ba202c465184", "56e5835fe5790bb44063cbf86d4ff114"], "yuyao-sirui": ["27602d4599ca2c449270d578629cb014", "a9372fdb4ae0864d07e8a032e63fe984", "7df6167ae55122a9458f56ab44786554", "b6ab5e7128781165baafda7c9abfc4a3", "aebc05688ee3034b88e2d13939a9723b", "97c8e2dfb42ff5081c60cd43ec8ce311", "251219599bc20af3165fc4bca74fd740", "78934ca25e50013c761e9e21eb520b4e", "81e872e0909e9f0742dc291ef37900c5", "c472b0b8a5b625198b1ebe263012bad0"], "under-the-trees": ["4afe8dd8fac189f6918441fd1f3ce363", "08b0cb0d167f0c1706da9da52ca640af", "f2d641a59d92bcd764c51ff66451ffd4", "f7c5573939d882ef3420248f9e7687ad", "59484c4ca03a77b0190a6542f2d12a23", "4fd94e0d38381fdf2a7ce636cf57429c", "8bba19133ee9d3096678df42437a8a09", "294eff44552bc30fdf84718e1e3a709c", "298cdce8c74131a48ff251ab0504c3f3", "07c539439b737cf6f4954279cd252526", "02a86ba9f50373d32f8ef69cc60762e1", "d601d7ec438d83b4af5d51007cc4b4c6"], "london-underground": ["b7d090a5bdd1ae2d33fcc6c6a0fae4f4", "37ad7551fea9f7719d45e89fe8e222d9", "5a6f271741045fc3eddb07aa57366ae9", "71d286134fdf91449ccc70389e714ccc", "f0da3b9f08a1f628c0ab4ca6b3fa3255", "59e2237c131973fc18ef03fe08ed5d06", "19eaff3a731102f87094e08196f72c88", "7646f962d5d141a034705ef8f1a3529b", "28e83cd99442ab83efbd7dadbf970966", "85c2348c1e53cb2b7c857f54ff0d7538", "44effab7f39c56ddcbdb663ffd69fee4", "0c88963b7f6b94cb5458f959624c7e07"], "billy-elina-bath-film": ["62367aaab796cc2b6fb32190a15db76f", "adbc335b2da6fb081db587f2b3b1526f", "6691374c18010769167b50d7e9507a36", "9e175268555c45d5867f3d47c28f001b", "1cc30e0842fc78bb39f4fdd1b3b7561d", "f700c59e14e00145cc6734951c3334fa", "6fc8586b45eeb762627d4a8e91bbde88", "679bb2bdaf402b7be8b0ded291b8a74c", "4f0ddd0a68a63bc61eda20555be99133", "1fe98e68b83bc06e053fc402ca6a3f27", "ea4b267374cc7c842b0f74060aa8c53c", "f813c53be7f3be90183f0c3134618c64", "00581803cc3aafe8c419034c0643d634"]},oldFilms=["032f8129d7dbad98bc57ba3b70044683", "4ccb668213cffb20b648828df85d0acf", "3e9e9e8bb9f1ee881342dbf63b11ab64", "9e1b57fb9b21bd8efeb63f22b7825d19", "d7667ccf2211e235fa2d2fef654793b6", "f7a2a5850ef0e61f491bf3050013718d", "95d02d23fb915b193b3410e0c5e600fd", "5924140a45e44cf2f7d7b8fe0ffe335d", "e6fb2869293b9ddf7fef8945e619fb71", "1d550b998499059c631d8a9839b8102f", "2971404c7090d74cc6ac8c27c2232f5f"],originalSlots={"sneak-peeks": "46abbac75130d42a57f678b1af65d4bb", "photo": "86b188fcb0d141f48fcdb5dfd209ce13", "wedding": "0b36a7a0d0d19de8db4ca9007899cf5e", "engagement": "5e25339cec4a2b116ece6a4b76446fe3", "analogue": "3e96bf22663a520b1232c842e4188dd0", "super8": "032f8129d7dbad98bc57ba3b70044683", "highlight": "5924140a45e44cf2f7d7b8fe0ffe335d", "teaser-film": "e6fb2869293b9ddf7fef8945e619fb71", "films": "1d550b998499059c631d8a9839b8102f", "highlights-film": "1d550b998499059c631d8a9839b8102f"};
 function linkedWork(groups){
  const key=node=>node.dataset.zoom?.match(/([a-f0-9]{32})\.webp/)?.[1];
  const deck=document.querySelector('.photo-deck .track');
  let refresh=false,slides=false;
  for(const g of groups){
   const link=g.linked;if(!link)continue;
   const w=link.web,images=link.images,existing=Object.fromEntries(Object.entries(images).map(([id,k])=>[k,id]));
   const keys=legacyKeys[link.slug]||[];
   const members=new Set(keys);
   for(const node of document.querySelectorAll('[data-zoom]')){
    const hash=key(node),id=existing[hash];if(id)node.dataset.galleryMedia=id;
   }
   for(const m of g.media.filter(m=>m.type==='film')){
    const card=document.querySelector('a.work-card[href*="/website-film/'+m.id+'/"]');
    if(!card)continue;
    card.dataset.galleryMedia=m.id;
    if(!link.revision)continue;
    if(!w.wall&&path==='/films'){card.remove();continue}
    if(w.pin&&path==='/films')card.parentNode.prepend(card);
    const r=w.rows[m.id],v=card.querySelector('video');
    if(v&&r){
     if(r.poster)v.poster=endpoint+'/'+r.poster+'.jpg';
     if(r.preview==='still'){v.pause();v.removeAttribute('src');v.load()}
     if(r.preview==='portrait')v.src=base+'/website-film/'+m.id+'/portrait.mp4';
     crop(v,r)
    }
   }
   if(!link.revision&&keys.length===Object.keys(images).length)continue;
   const ordered=w.order.filter(id=>images[id]&&members.has(images[id]));
   for(const row of document.querySelectorAll('.portfolio')){
    const buttons=[...row.querySelectorAll('button[data-zoom]')];if(!buttons.some(b=>members.has(key(b))))continue;
    const title=row.previousElementSibling?.matches('.story-title')?row.previousElementSibling:null;
    const byKey=new Map(buttons.map(b=>[key(b),b]));
    const list=ordered.filter(id=>byKey.has(images[id]));
    if(title&&list.includes(w.cover))list.unshift(...list.splice(list.indexOf(w.cover),1));
    const layout=buttons.map(b=>[b.dataset.mobile,b.className]);
    for(const b of buttons)if(members.has(key(b))&&!existing[key(b)])b.remove();
    list.forEach((id,i)=>{
     const b=byKey.get(images[id]);row.append(b);
     if(layout[i][0])b.dataset.mobile=layout[i][0];b.className=layout[i][1];
     if(i===0&&title)crop(b.querySelector('img'),w.rows[id])
    })
    if(list.length&&row.lastElementChild?.dataset.mobile==='pair'&&list.filter((_,i)=>layout[i][0]==='pair').length%2)row.lastElementChild.dataset.mobile='wide';
    if(!list.length||!w.wall){row.hidden=true;if(title)title.hidden=true}
    if(title&&w.pin)row.parentNode.prepend(title,row);
    refresh=true
   }
   if(deck)for(const slide of [...deck.querySelectorAll('.slide')]){
    const hash=key(slide);if(!members.has(hash))continue;
    const id=existing[hash],r=w.rows[id];slides=true;
    if(!r?.hero){slide.remove();continue}
    slide.style.setProperty('--dx',r.desktop[0]+'%');slide.style.setProperty('--dy',r.desktop[1]+'%');
    const pic=slide.querySelector('picture')||slide.querySelector('template')?.content.querySelector('picture')
    if(pic){pic.style.setProperty('--mx',r.mobile[0]+'%');pic.style.setProperty('--my',r.mobile[1]+'%')}
   }
   const extra=g.media.filter(m=>!images[m.id]&&m.type==='photo'||m.type==='film'&&!oldFilms.includes(m.id))
   const rows=Object.fromEntries(Object.entries(w.rows).map(([id,r])=>[id,{...r,hero:r.hero&&!deck?.querySelector('[data-gallery-media="'+id+'"]')}]))
   const slots=Object.fromEntries(Object.entries(w.slots).filter(([k,id])=>originalSlots[k]!==id))
   if(deck||document.querySelector('.service-still, .term-link'))placements([{...g,website:{...w,rows,slots},title:link.name}])
   if(extra.length){g.title=link.name;g.website=w;g.media=extra}
  }
  if(refresh)document.dispatchEvent(new Event('display-photos'));
  if(slides&&deck)document.dispatchEvent(new Event('display-slides'))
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
  linkedWork(groups);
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
