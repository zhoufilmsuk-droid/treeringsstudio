function mountPublicWork(document,route){
 const base='https://gallery.treeringsstudio.com',endpoint=base+'/website-display';
 const path=route.replace(/\/index\.html$/,'').replace(/\/$/,'');
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
 const filmURL=m=>base+'/website-film/'+m.id+'/';
 function filmLinks(title,items){
  const list=el('div','film-choices');
  for(const m of items){
   const link=el('a','','Watch '+m.label);
   link.dataset.galleryMedia=m.id;link.href=filmURL(m);
   link.setAttribute('aria-label','Watch '+m.label+' — '+title);
   list.append(link)
  }
  return list
 }
 function placements(groups){
  const claimed=new Set(),deck=document.querySelector('.photo-deck:not([data-single-hero]) .track');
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
     term.querySelectorAll('.term-link,.term-photo,.term-sample').forEach(n=>n.dataset.galleryMedia=id);
     const old=term.querySelector('.term-link')?.getAttribute('href');
     if(old)for(const a of document.querySelectorAll('a.term-link'))if(a.getAttribute('href')===old)a.href=film?url:src(id);
     term.querySelectorAll('.term-link,.term-photo').forEach(a=>a.href=film?url:src(id));
     term.querySelectorAll('.term-sample').forEach(x=>{if(film){x.poster=poster(m);x.src=url+'preview.mp4'}else x.src=src(id)});
     const note=term.querySelector('.sample-note');if(note)note.textContent=g.title;
    }else if(still&&!k.includes('-')){
     let t=still.querySelector('template[data-service="'+k+'"][data-device=desktop]');
     if(!t){t=el('template');t.dataset.service=k;t.dataset.device='desktop';still.append(t)}
     t.dataset.galleryMedia=id;const img=el('img');img.dataset.galleryMedia=id;t.content.replaceChildren(img);img.alt=g.title;img.src=poster(m);crop(img,r);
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
 const legacyKeys={"marina-joe": ["5595fd7f184fe67acb109baee06dc679", "1a8bcabe2853abedfffb12d324538d69", "c4f6e691b574f51b29cb774a00ed4c78", "5e02477b46f5b503e64d23f8cc8f878a", "1b01e065130db1dd7b2d72a9d37b984a", "74a4f5d4d7ee9dc740ef3c466251a189", "d1be1ec827567912c9ae96ad30006715", "e28119fb8ba7370ad51332588da7eef5", "9b8b14f23c26c2d032f724fe12275075", "7064b9ce7f93735ffb6b259feb27bc25", "4466f22cc859b43805ba247d2cdc312d", "7fed70e82b73b390dc98a5c79f8e1ac1", "d53a0c1681b880ef3a1a7031fcb634b3", "620fddae7097e9d5f7c107474d67959f", "a7c725358cd7cf9c623fe63698300293"], "iris-will": ["cedffab41f12bf2693ada6809c9ce261", "d5d708ed370ab9cca261314370e1600e", "ddef9ab7cbf625336bc5fa89e7a686b5", "cdc435f5acceb5c54228048e14c9e8dd", "bed2885302455766b6b1b44c5b3874b3", "97590635b2bdf5cfaaaf5ad149311a7c", "3024220d651e362b39427e623e49d7c0", "2531ce3ef17ff0595a21f75b85b66ae5", "125287aa3575d4a00bcd8867e09549b9", "48e535bf9a4234d71bfbc6bb967484fa"], "zhenru-mingrui": ["ab43a0099b7158c318ca38d6b53c81c3", "fc3bb7078ef431792caac1bb18662542", "2ec20fa969a790d4cf34b8df0b12f9a3", "dd08bcfc4f99014a23849365b926e16b", "f5770bbea6cf8b4a5eb3fbfb5ec916fd", "0df191d6dada958febb55d0c6b46d200", "3e852af2a968a08cf88aa850d5b46380", "86a465960ca7271328e0a3acb9b2aa73", "957c3d5f43cdd7bae5fcfd20b9f5411d", "8002e041e51b858ffe5b0b7326f9265a", "6f5a5adec5f86fd216be4f28c63ef92e", "9c6f1034e8903e9b58cab166503efd02"], "jingting-jun": ["56e5835fe5790bb44063cbf86d4ff114", "493850b680c214fd5fbb6edd8f82a576", "951cd66158522a6251c6b260388a6d62", "6da48d7b417919f9cf687e376129c1d0", "42301124084380f29021da8f9269a085", "63943b607a959a4c9af6272084840a35", "986b7f8ed7c8e12cd864ed633733d4d5", "9bea6da708107f639482ba202c465184", "b32079307b576a4179474dfdd5344b6b", "5f2e7c3fb581f40403c3689549b0c25a", "8e821a03111ab65ca84078d79e0faec3"], "yuyao-sirui": ["78934ca25e50013c761e9e21eb520b4e", "27602d4599ca2c449270d578629cb014", "009a8b1a254b627907eb043df9024bac", "a9372fdb4ae0864d07e8a032e63fe984", "7df6167ae55122a9458f56ab44786554", "b6ab5e7128781165baafda7c9abfc4a3", "251219599bc20af3165fc4bca74fd740", "81e872e0909e9f0742dc291ef37900c5", "aebc05688ee3034b88e2d13939a9723b", "97c8e2dfb42ff5081c60cd43ec8ce311", "8aa55db1e2031f049ca52e38f2ff0137", "082c992dac459a58d0acc1c2efe9bcca", "9940c0740529c1875946d75fa69b1355", "c472b0b8a5b625198b1ebe263012bad0"], "under-the-trees": ["4afe8dd8fac189f6918441fd1f3ce363", "08b0cb0d167f0c1706da9da52ca640af", "f2d641a59d92bcd764c51ff66451ffd4", "f7c5573939d882ef3420248f9e7687ad", "59484c4ca03a77b0190a6542f2d12a23", "4fd94e0d38381fdf2a7ce636cf57429c", "8bba19133ee9d3096678df42437a8a09", "294eff44552bc30fdf84718e1e3a709c", "298cdce8c74131a48ff251ab0504c3f3", "07c539439b737cf6f4954279cd252526", "02a86ba9f50373d32f8ef69cc60762e1", "d601d7ec438d83b4af5d51007cc4b4c6"], "london-underground": ["b7d090a5bdd1ae2d33fcc6c6a0fae4f4", "37ad7551fea9f7719d45e89fe8e222d9", "5a6f271741045fc3eddb07aa57366ae9", "71d286134fdf91449ccc70389e714ccc", "f0da3b9f08a1f628c0ab4ca6b3fa3255", "59e2237c131973fc18ef03fe08ed5d06", "19eaff3a731102f87094e08196f72c88", "7646f962d5d141a034705ef8f1a3529b", "28e83cd99442ab83efbd7dadbf970966", "85c2348c1e53cb2b7c857f54ff0d7538", "44effab7f39c56ddcbdb663ffd69fee4", "0c88963b7f6b94cb5458f959624c7e07"], "billy-elina-bath-film": ["62367aaab796cc2b6fb32190a15db76f", "adbc335b2da6fb081db587f2b3b1526f", "6691374c18010769167b50d7e9507a36", "9e175268555c45d5867f3d47c28f001b", "1cc30e0842fc78bb39f4fdd1b3b7561d", "f700c59e14e00145cc6734951c3334fa", "6fc8586b45eeb762627d4a8e91bbde88", "679bb2bdaf402b7be8b0ded291b8a74c", "4f0ddd0a68a63bc61eda20555be99133", "1fe98e68b83bc06e053fc402ca6a3f27", "ea4b267374cc7c842b0f74060aa8c53c", "f813c53be7f3be90183f0c3134618c64", "00581803cc3aafe8c419034c0643d634"]},oldFilms=["032f8129d7dbad98bc57ba3b70044683", "4ccb668213cffb20b648828df85d0acf", "3e9e9e8bb9f1ee881342dbf63b11ab64", "9e1b57fb9b21bd8efeb63f22b7825d19", "d7667ccf2211e235fa2d2fef654793b6", "f7a2a5850ef0e61f491bf3050013718d", "95d02d23fb915b193b3410e0c5e600fd", "5924140a45e44cf2f7d7b8fe0ffe335d", "e6fb2869293b9ddf7fef8945e619fb71", "1d550b998499059c631d8a9839b8102f", "2971404c7090d74cc6ac8c27c2232f5f"],originalSlots={"sneak-peeks": "46abbac75130d42a57f678b1af65d4bb", "photo": "86b188fcb0d141f48fcdb5dfd209ce13", "wedding": "0b36a7a0d0d19de8db4ca9007899cf5e", "engagement": "5e25339cec4a2b116ece6a4b76446fe3", "analogue": "3e96bf22663a520b1232c842e4188dd0", "super8": "032f8129d7dbad98bc57ba3b70044683", "highlight": "5924140a45e44cf2f7d7b8fe0ffe335d", "teaser-film": "e6fb2869293b9ddf7fef8945e619fb71", "films": "1d550b998499059c631d8a9839b8102f", "highlights-film": "1d550b998499059c631d8a9839b8102f"};
 legacyKeys.bath=["d517c686d919cc3cd32b4a99ee72ab02", "21b7832552134f3f1f8d5ca43f284635", "c7f39cf2daebb59f4c1c7b42b8cfe2c5", "5cc845fafd41090ad28e04ece1c93d3e", "d2c805294c5a0bf275fd04e0ad6a7448", "c4fc38b7ded068eec3fecddfbe3f31e4", "e95968414c462503ddfca52f246c57a1", "65f37d66719e0601ccbaa24f7bdb1ebd", "5dbf9c744a7bedf86eb365fc3ad1782f", "6b2592d1a239ea113b5208c8e8934780"];
 function bindFilmMedia(groups){
  const films=new Map(),slots=new Map();
  for(const group of groups){
   const web=group.linked?.web||group.website;
   for(const m of group.media){
    if(m.type!=='film'||!/^[a-f0-9]{32}$/.test(m.id))continue;
    const entry={m,web,name:group.linked?.name||group.title};
    films.set(m.id,entry);
    for(const [key,id] of Object.entries(web?.slots||{})){
     if(id===m.id&&(!slots.has(key)||web.saved>slots.get(key).web.saved))slots.set(key,entry)
    }
   }
  }
  function discard(node){
   for(const v of node.matches('video')?[node]:node.querySelectorAll('video')){
    v.pause();v.removeAttribute('src');v.removeAttribute('poster');v.load()
   }
   node.remove()
  }
  const banner=document.querySelector('.film-banner[data-gallery-media]');
  if(banner){
   const source=films.get(banner.dataset.galleryMedia);
   if(!source||source.web?.wall===false)banner.remove()
  }
  // Four original clips match the Gallery preview files byte for byte.
  // Other edits use a separate framing or duration and share the film's grant.
  function preview(v,id){
   if(!v)return;
   v.dataset.galleryMedia=id;
   // Only the granted town-hall card uses the alternate Gallery preview.
   if(v.hasAttribute('data-aisle')&&id==='3e9e9e8bb9f1ee881342dbf63b11ab64'){
    v.src=filmURL({id})+'preview.mp4';
    v.style.setProperty('--cinema-x','50%')
   }
   if(/\/film-2025-0[1345]\.mp4$/.test(v.getAttribute('src')||''))v.src=filmURL({id})+'preview.mp4'
  }
  const identify=url=>url?.match(/\/website-film\/([a-f0-9]{32})\//)?.[1];
  // Preserve the term definition when withdrawing an example, including any open inline copy.
  for(const key of ['teaser-film','highlights-film']){
   const term=document.getElementById('term-'+key);
   if(!term)continue;
   const slot=slots.get(key),link=term.querySelector('.term-link');
   const selector='.inline-term .term-link';
   const copies=[...document.querySelectorAll(selector)].filter(a=>link&&a.href===link.href);
   if(!slot){
    for(const node of [...term.querySelectorAll('.term-link,.term-sample,.sample-note'),...copies])discard(node);
    continue
   }
   const {m,name}=slot,url=filmURL(m),v=term.querySelector('video.term-sample');
   for(const a of [link,...copies])if(a){a.href=url;a.dataset.galleryMedia=m.id}
   if(v&&m.id!==originalSlots[key]){
    v.poster=url+'poster.jpg';v.src=url+'preview.mp4';v.setAttribute('aria-label',name+' · '+m.label+' preview');
    const note=term.querySelector('.sample-note');if(note)note.textContent=name
   }
   preview(v,m.id)
  }
  for(const t of document.querySelectorAll('template[data-service]')){
   const key=t.dataset.service;
   if(!['films','highlight','couple','super8'].includes(key))continue;
   const slot=slots.get(key);
   // placements() supplies a new template if the slot is assigned elsewhere.
   if(!slot||slot.m.id!==originalSlots[key]){t.remove();continue}
   t.dataset.galleryMedia=slot.m.id;
   preview(t.content.querySelector('video'),slot.m.id)
  }
  for(const a of document.querySelectorAll('a[href*="/website-film/"]')){
   const id=identify(a.href);
   if(!id)continue;
   const film=films.get(id);
   if(!film||film.web?.wall===false&&a.matches('.work-card,.film-feature,.new-film a,.watch-story,.story-end a')){
    discard(a.closest('.story-end,.new-film,.work-card')||a);continue
   }
   a.dataset.galleryMedia=id;
   preview(a.querySelector('video'),id)
  }
  for(const frame of document.querySelectorAll('.film-screen iframe')){
   if(!films.has(identify(frame.src))){frame.closest('dialog')?.close();frame.remove()}
  }
 }

 // Local renditions preserve the approved crops. The live grant owns every use,
 // including secondary links, embedded pictures and the invisible hover templates.
 function bindStillMedia(groups) {
  const photos=new Map(), ids=new Set(), slots=new Map(), stories=new Map();
  for(const g of groups) {
   const link=g.linked,w=link?.web||g.website;
   const allowed=new Set(g.media.filter(m=>m.type==='photo').map(m=>m.id));
   for(const id of allowed)ids.add(id);
   if(!w)continue;
   for(const [key,id] of Object.entries(w.slots||{}))if(allowed.has(id)&&(!slots.has(key)||slots.get(key).saved<w.saved))slots.set(key,{id,saved:w.saved});
   if(!link)continue;
   const list=w.order.filter(id=>allowed.has(id)&&link.images[id]);
   if(w.wall&&list.length)stories.set(link.slug,link);
   for(const id of list)photos.set(link.images[id],{id,wall:w.wall,link});
  }
  function photo(img) {
   if(!img)return;
   const url=img.dataset.fullSizes||img.getAttribute('srcset')||img.getAttribute('src')||'';
   const key=url.match(/([a-f0-9]{32})(?:-\d+)?\.webp/)?.[1];
   return photos.get(key)
  }
  const identify=(holder,hit)=>{
   holder.dataset.galleryMedia=hit.id;
   const img=holder.querySelector('img');if(img)img.dataset.galleryMedia=hit.id
  };
  const removeSample=term=>{
   const link=term.querySelector('.term-link');
   for(const copy of document.querySelectorAll('.inline-term .term-link'))if(link&&copy.href===link.href)copy.remove();
   term.querySelectorAll('.term-kind,.term-link,.term-photo,.term-selection,.sample-note').forEach(e=>e.remove())
  };
  const deck=document.querySelector('.photo-deck[data-single-hero]');
  if(deck?.dataset.singleHero){
   const id=deck.dataset.singleHero;
   if(!ids.has(id)){
    deck.closest('.spread')?.classList.remove('photo-cover');
    deck.remove()
   }else identify(deck,{id})
  }
  for(const tile of document.querySelectorAll('.story-cover[data-story-slug]')){
   const slug=tile.dataset.storySlug;
   if(legacyKeys[slug]&&!stories.has(slug))tile.remove()
  }
  for(const row of document.querySelectorAll('.portfolio')){
   const title=row.previousElementSibling?.matches('.story-title')?row.previousElementSibling:null;
   for(const b of row.querySelectorAll('button[data-zoom]')){
    const key=b.dataset.zoom.match(/([a-f0-9]{32})\.webp/)?.[1];
    if(!key||!knownPhotos.has(key))continue;
    const hit=photos.get(key);
    if(!hit?.wall)b.remove();else identify(b,hit)
   }
   if(!row.children.length){title?.remove();row.remove()}
  }
  // The homepage cards and the engagement overview use independently composed
  // covers, so a new story cover must not overwrite their original framing.
  for(const card of document.querySelectorAll('article.story,.work-card:not([data-seat]),.office-hero>figure')){
   const img=card.querySelector('img');if(!img)continue;
   if(card.querySelector('a[href$="/weddings/bath/"],a[href$="/weddings/bath"]'))continue;
   const hit=photo(img),office=card.matches('.office-hero>figure');
   if(hit&&(office||hit.wall)){identify(card,hit);continue}
   if(office)card.parentElement.classList.remove('has-photo');
   card.remove()
  }
  for(const row of document.querySelectorAll('.work-row:not(.films) .work-strip')){
   row.dataset.count=row.children.length;
   if(!row.children.length)row.closest('.work-row').remove()
  }
  const still=document.querySelector('.service-still');
  if(still){
   for(const t of still.querySelectorAll('template[data-service]')){
    if(t.content.querySelector('video'))continue;
    const key=t.dataset.service,img=t.content.querySelector('img'),hit=photo(img);
    if(!hit||slots.get(key)?.id!==originalSlots[key]){t.remove();continue}
    t.dataset.galleryMedia=hit.id;img.dataset.galleryMedia=hit.id
   }
   const img=still.querySelector('img'),hit=photo(img);
   if(hit)identify(still,hit);
   else{
    // Use an approved still as the resting state, never a revoked thumbnail.
    const fallback=[...still.querySelectorAll('template[data-device="desktop"]')].find(t=>!t.content.querySelector('video'));
    const old=still.querySelector('picture')||img;
    if(fallback&&old){
     old.replaceWith(fallback.content.cloneNode(true));still.dataset.galleryMedia=fallback.dataset.galleryMedia
    }else still.remove()
   }
  }
  const sneak=document.getElementById('term-sneak-peeks');
  if(sneak){
   const hit=photo(sneak.querySelector('.term-photo img')),id=slots.get('sneak-peeks')?.id;
   if(!id||(!hit&&id===originalSlots['sneak-peeks']))removeSample(sneak);
   else for(const node of sneak.querySelectorAll('.term-link,.term-photo'))identify(node,{id})
  }
  const example=document.querySelector('.term-selection');
  if(example){
   const term=example.closest('details');
   for(const img of example.querySelectorAll('img')){
    const hit=photo(img);
    if(hit?.wall)img.dataset.galleryMedia=hit.id;else img.remove()
   }
   if(!example.querySelector('img'))removeSample(term)
  }
  for(const d of document.querySelectorAll('.rate-guide details'))if(!d.querySelector('.term-link'))removeSample(d);
 }
 const knownPhotos=new Set(Object.values(legacyKeys).flat());
 // Bath has a digital cover on both engagement pages and a separate film story.
 function bathCover(groups){
  const feature=document.getElementById('story-bath');
  const article=document.querySelector('article.story a[href$="/weddings/bath/"],article.story a[href$="/weddings/bath"]')?.closest('article');
  const card=feature?.matches('.photo-feature')?feature:article;
  if(!card)return;
  const link=groups.find(g=>g.linked?.slug==='bath')?.linked;
  const ids=link?.web.order.filter(id=>legacyKeys.bath.includes(link.images[id]))||[];
  if(!link?.web.wall||!ids.length){card.remove();return}
  const id=ids.includes(link.web.cover)?link.web.cover:ids[0];
  const key=link.images[id],row=link.web.rows[id];
  card.dataset.galleryMedia=id;
  const img=card.querySelector('img');
  if(!img.src.includes(key)){
   // Detach the old thumbnail so its deferred high-resolution load cannot restore it.
   const next=el('img');
   next.alt=link.name+' in Bath';
   next.src=endpoint+'/'+id+'.jpg';
   if(card===feature)next.style.transform='none';
   img.replaceWith(next);
  }
  if(card===feature){
   card.dataset.photoKey=key;
   for(const [name,v] of Object.entries({x:row.desktop[0],y:row.desktop[1],mx:row.mobile[0],my:row.mobile[1]}))
    card.style.setProperty('--'+name,v+'%');
  }else if(link.revision)crop(card.querySelector('img'),row);
 }
 const teaserPlaces=JSON.parse(document.querySelector('.films[data-story-teasers]')?.dataset.storyTeasers||'{}');
 function linkedWork(groups,covers){
  const key=node=>node.dataset.zoom?.match(/([a-f0-9]{32})\.webp/)?.[1];
  const deck=document.querySelector('.photo-deck .track');
  let refresh=false,slides=false;
  for(const g of groups){
   const link=g.linked;if(!link)continue;
   const w=link.web,images=link.images,existing=Object.fromEntries(Object.entries(images).map(([id,k])=>[k,id]));
   const keys=legacyKeys[link.slug]||[];
   const members=new Set(keys);
   const tile=document.getElementById('story-'+link.slug);
   if(tile&&tile.matches('.story-cover')&&keys.length){
    const picked=w.order.filter(id=>images[id]&&members.has(images[id]));
    const cover=picked.includes(w.cover)?w.cover:picked[0];
    if(!cover||!w.wall){tile.remove();continue}
    tile.dataset.galleryMedia=cover;
    const img=tile.querySelector('img');
    const sameCover=existing[img.getAttribute('src').split('/').pop().slice(0,32)]===cover;
    if(link.revision&&sameCover){
     crop(img,w.rows[cover])
    }else if(link.revision||!existing[img.getAttribute('src').split('/').pop().slice(0,32)]){
     img.removeAttribute('srcset');delete img.dataset.fullSizes;img.src=endpoint+'/'+cover+'.jpg';crop(img,w.rows[cover])
    }
    if(w.pin)tile.parentNode.prepend(tile);
   }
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
   // Keep the original lead card. Only expose the selected, still-authorised extra links.
   const extra=g.media.filter(m=>m.type==='photo'?!images[m.id]:
    m.type==='film'&&(!oldFilms.includes(m.id)||Object.hasOwn(teaserPlaces,m.id)));
   if(!link.revision&&keys.length===Object.keys(images).length&&!extra.some(m=>Object.hasOwn(teaserPlaces,m.id))){
    // An existing Highlights can gain a Teaser without changing the original card or its position.
    const lead=covers.get(g);
    if(path==='/films'&&w.wall&&lead?.label==='Highlights'&&w.order.includes(lead.id)){
     const shorts=extra.filter(m=>m.type==='film'&&m.label==='Teaser'&&w.order.includes(m.id));
     if(shorts.length){g.title=link.name;g.website=w;g.media=shorts}
    }
    continue
   }
   const ordered=w.order.filter(id=>images[id]&&members.has(images[id]));
   for(const row of document.querySelectorAll('.portfolio')){
    const buttons=[...row.querySelectorAll('button[data-zoom]')];if(!buttons.some(b=>members.has(key(b))))continue;
    const title=row.previousElementSibling?.matches('.story-title')?row.previousElementSibling:null;
    const byKey=new Map(buttons.map(b=>[key(b),b]));
    const list=ordered.filter(id=>byKey.has(images[id]));
    if(title&&list.includes(w.cover))list.unshift(...list.splice(list.indexOf(w.cover),1));
    const layout=buttons.map(b=>[b.dataset.mobile,b.className]);
    for(const b of buttons)if(members.has(key(b))&&!existing[key(b)])b.remove();
    // Only reorder Gallery slots. Preserve website-only photographs in their editorial positions.
    let cursor=0;
    const merged=buttons.flatMap(b=>{
     if(!members.has(key(b)))return [b];
     if(!existing[key(b)]||cursor===list.length)return [];
     return [byKey.get(images[list[cursor++]])]
    });
    merged.forEach((b,i)=>{
     row.append(b);
     if(layout[i][0])b.dataset.mobile=layout[i][0];b.className=layout[i][1];
     if(i===0&&title&&existing[key(b)])crop(b.querySelector('img'),w.rows[existing[key(b)]])
    })
    if(merged.length&&row.lastElementChild?.dataset.mobile==='pair'&&merged.filter((_,i)=>layout[i][0]==='pair').length%2)row.lastElementChild.dataset.mobile='wide';
    if(link.slug==='bath'&&merged.length){
     // After an edit, pair only neighbouring portraits of the same proportions.
     let half=null;
     for(const b of merged){
      b.dataset.mobile='wide';
      half=b.classList.contains('single-print')||half?null:b;
     }
     if(half)half.classList.add('single-print');
     const ratio=b=>{const img=b.querySelector('img');return Number(img.getAttribute('width'))/Number(img.getAttribute('height'))};
     for(let i=1;i<merged.length-1;i++){
      const a=ratio(merged[i]),b=ratio(merged[i+1]);
      if(Math.max(a,b)<.9&&Math.abs(a-b)<.015){
       merged[i].dataset.mobile=merged[i+1].dataset.mobile='pair';i++;
      }
     }
     merged[0].id='photographs';
     for(const b of merged.slice(1))b.removeAttribute('id');
    }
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
   const rows=Object.fromEntries(Object.entries(w.rows).map(([id,r])=>[id,{...r,hero:r.hero&&!deck?.querySelector('[data-gallery-media="'+id+'"]')}]))
   const slots=Object.fromEntries(Object.entries(w.slots).filter(([k,id])=>originalSlots[k]!==id))
   if(deck||document.querySelector('.service-still, .term-link'))placements([{...g,website:{...w,rows,slots},title:link.name}])
   if(extra.length){g.title=link.name;g.website=w;g.media=extra}
  }
  if(refresh)document.dispatchEvent(new Event('display-photos'));
  if(slides&&deck)document.dispatchEvent(new Event('display-slides'))
 }
 // These two public selections span separate Gallery records. Keep client albums independent.
 // Public ID prefix, width and height reserve space before each lazy image loads.
 const stories={"iceland":[["The Cabin",[["5e220c49b",2048,1536],["4b01bb2c5",1536,2048],["71142dae3",2048,1536],["de6968490",1536,2048],["de39b1f5b",2048,1536],["c94dcea2b",2048,1536],["3353cc472",1536,2048],["c6cad0279",2048,1536],["7f52b4ccc",2048,1536]]],["Black Sand Beach",[["d0b36feaa",2048,1536],["80ff701f8",2048,1536],["dfaa84d8d",1536,2048],["4fb1aeee6",2048,1536],["c09853637",1536,2048],["68a42c996",2048,1536],["ee41c0160",1535,2048],["5daa24ded",1536,2048],["d9cae378e",2048,1257],["71c86e6b2",2048,1536],["48afe7b65",1536,2048],["9bb890378",1536,2048],["2a2c1bee9",1536,2048],["cb00b02ed",1536,2048],["71c808791",2048,1536],["0c8fd547c",1536,2048],["373785174",2048,1536],["2350c49a7",2048,1536],["065774037",1536,2048],["b0abe3dce",2048,1536],["8d53dc317",1536,2048],["ae5947450",1536,2048],["e3c44b66e",2048,1536]]],["Ceremony",[["04ee4f118",2048,1536],["49da8f958",1536,2048],["072e59061",2048,1536],["40132d54c",2048,1536],["6373792c6",1536,2048],["9ca697db7",1536,2048],["5856133dc",2048,1536],["3fe6c5c8c",2048,1536],["25cb2019a",2048,1536],["4db476cde",2048,1536],["995074310",2048,1536],["00a3a9f6b",1536,2048],["04ebd6ba7",1536,2048],["3dad1ea51",1536,2048],["b7c32e529",2048,1536],["e89e808fb",2048,1536],["1b437bba7",2048,1536],["d3023c24e",2048,1536],["751f165aa",1536,2048],["f27cf9660",1536,2048],["918c69965",1536,2048]]],["Waterfall",[["0d4a32ebd",1536,2048],["f1e9a606c",1536,2048],["0befb38f8",2048,1536],["f352c9835",2048,1536],["3add62c48",1536,2048],["80fe5d79b",1536,2048],["b1ed40384",1536,2048],["500964636",1536,2048],["6e69be92d",1536,2048],["dae024c5e",1536,2048],["f1dbca4e9",2048,1536],["e221ccfa7",2048,1536],["0d1997323",1536,2048],["029271029",1536,2048],["8f10637c5",1536,2048],["d46464fa8",1536,2048],["3b329ae32",1536,2048],["3c205a43b",1536,2048],["d90360faf",2048,1536],["7a359aad1",1536,2048],["c96686bc6",1536,2048],["1a051475b",1536,2048],["ecf731b97",2048,1536],["99b889914",1536,2048],["7c762a455",1536,2048],["01b9d428f",2048,1536],["f96698aba",1536,2048],["6c7543242",1536,2048],["96ba07b5b",2048,1536],["cdbd83277",1536,2048],["fbe1c3b6f",1536,2048],["793811980",1536,2048],["12f5e6216",2048,1536],["a91ea5f09",2048,1536],["9460de33d",1536,2048],["9394dd4ac",1536,2048],["16813537e",1536,2048],["75a47fcce",1536,2048],["bccc2d463",1536,2048]]],["The Village",[["b4607544d",2048,1536],["2b7865397",2048,1536],["86032abe2",2048,1536],["5ea6558f2",2048,1536],["743e8572a",2048,1536],["091a2bc63",2048,1536],["2df3b1fc7",2048,1536],["4c684a24d",2048,1536],["f12130af0",2048,1536],["785940da1",2048,1536],["941358bc0",2048,1536],["9799f9c8d",2048,1536],["208baa896",2048,1536],["5e476aeeb",2048,1536],["f81bf5b54",2048,1536],["3fedbe0b4",2048,1536],["1275df972",2048,1536],["75cbb3ab3",2048,1536],["e1141af75",2048,1536]]],["Mountains",[["b9b7806c9",2048,1536],["e624064b9",1536,2048],["5dbcfbb67",2048,1536],["edb433e9f",2048,1536],["b0e00febb",1536,2048],["01ae4a232",1536,2048],["2b6defbee",2048,1536],["1b2775a47",2048,1536],["bcac24279",1536,2048],["452000bc6",1536,2048]]],["Zine",[["e14449740",1080,1920],["425628e3d",1080,1920],["0c6fe9984",1080,1920],["3be47ede4",1080,1920],["cd39bb123",1080,1920],["29d843750",1080,1920],["eca8e3a1a",1080,1920],["45a2dcea8",1080,1920],["2d89489c9",1080,1920],["843fef8e1",1080,1920],["a64ba1932",1080,1920],["1ec5bf664",1080,1920],["7291054a9",1080,1920],["4fc8faca9",1080,1920],["14259a978",1080,1920],["7f6d5f6f5",1080,1920],["72ba7d765",1080,1920],["daa81b02f",1080,1920]]]],"hanlu-marion":[["Reception",[["25755b683",2048,1365],["838535f62",2048,1365],["86fb83596",2048,1365],["8d7292424",2048,1365],["8fb0ffe7d",2048,1365],["cb62eee57",1365,2048],["f2b831000",2048,1365],["761b07d1d",2048,1365],["9c65e3f55",1365,2048],["9c7253a1a",1365,2048],["5519ac357",1365,2048],["243640ec2",2048,1365],["c10bd7d3e",2048,1365],["412962d0b",2048,1365],["9ec643c0a",2048,1365],["eaae6341b",2048,1365],["1af47e3b8",2048,1365],["e51cee30a",2048,1365],["112fc6d5a",2048,1365],["06a98ca5e",2048,1365],["97ccc4b4f",2048,1365],["ef58db950",2048,1365],["f30d23600",2048,1365],["6210930f6",2048,1365],["eb3c32b13",2048,1365],["082850e9a",2048,1365],["379a6fcf3",2048,1365],["4a95b1e52",2048,1365],["0926c3a66",2048,1365],["55615f549",2048,1365],["3a6fdb45e",2048,1365],["14b32a4d2",1365,2048],["6a573bd13",2048,1365],["22a2e85b2",2048,1365],["5e538d082",2048,1365],["6623cdd64",2048,1365],["d04feceb6",2048,1365],["76e3f2deb",1365,2048],["d187ff943",2048,1365],["83becc7cf",1365,2048],["990a0db81",2048,1365],["15d11f78a",2048,1365],["c1517af87",2048,1365],["47f379d4c",2048,1365],["a2eab160d",2048,1365],["e15614bf6",2048,1365],["1f3792c0d",2048,1365],["827f127aa",2048,1365],["41b75cf0c",2048,1365],["3925973ee",2048,1365],["808c2ed21",2048,1365],["f32779693",2048,1365],["4df9c43da",2048,1365],["7069dfcfb",2048,1365]]],["Portraits",[["ff6faefb2",2048,1365],["76aba56dd",2048,1365],["23590580f",2048,1365],["1db91c2e4",2048,1365],["a6f8be46c",2048,1365],["d33abb168",2048,1365],["99a5549cd",2048,1365],["f50eb3764",1365,2048],["7e33e953f",1365,2048],["06d6878af",2048,1365],["6689fd245",2048,1365],["5968b83e0",1365,2048],["4e47e5439",2048,1365],["b9d656b75",2048,1365],["7af77cb70",2048,1365],["3e0758cb5",1365,2048],["c2840061d",2048,1365],["20ca1d44a",2048,1365],["8e175079a",2048,1365],["0daf73056",2048,1365],["a30a328ea",2048,1365],["63d240f4a",1365,2048],["2cf5eac04",1365,2048],["cca024084",1365,2048],["11caca442",1365,2048],["5c83b837a",1365,2048],["13abe7f01",1365,2048],["b69cf3f4e",2048,1365],["90a73312b",2048,1365],["888521be5",1365,2048],["994de8132",2048,1365]]],["Zine",[["1f27bc806",1080,1920],["b5d28ed6d",1080,1920],["a9c0ca85d",1080,1920],["71d8a46da",1080,1920],["4a8b9af03",1080,1920],["06671afbb",1080,1920],["c64f09d31",1080,1920],["cf9a0cf1c",1080,1920],["651788581",1080,1920],["8ef96e42d",1080,1920]]]]};
 function activateSelections(groups){
  const films=['jiayin-jun','rebecca-hal','lucas-angelia'];
  for(const g of groups){
   const link=g.linked;if(!link?.slug)continue;
   const slug=link.slug,story=slug.replace(/-more$/,'');
   if(!Object.hasOwn(stories,story)&&!films.includes(slug))continue;
   g.title=link.name;g.website=link.web;g.selection=slug;delete g.linked;
   if(films.includes(slug))g.filmOrder=films.indexOf(slug)+1
  }
 }
 // Keep each chapter in reading order. Choose row breaks together so the last
 // photo doesn't end up on a row of its own. Flex shares the usable width by ratio.
 function fitChapter(grid){
  const buttons=[...grid.children];
  const ratios=buttons.map(b=>{
   const img=b.firstElementChild;
   const ratio=img.naturalWidth ? img.naturalWidth/img.naturalHeight : Number(img.getAttribute('width'))/Number(img.getAttribute('height'));
   b.style.flexGrow=ratio*2;
   return ratio
  });
  const count=buttons.length;
  function sizeRows(property,target,limit){
   const cost=Array(count+1).fill(Infinity),end=[];
   cost[count]=0;
   for(let i=count-1;i>=0;i--){
    let sum=0;
    for(let j=i;j<Math.min(count,i+limit);j++){
     sum+=ratios[j];
     const lone=i===j&&(limit>2||sum<1);
     const score=(sum-target)**2+cost[j+1]+(lone?10:0);
     if(score<cost[i]){cost[i]=score;end[i]=j+1}
    }
   }
   for(let i=0;i<count;){
    const next=end[i]||i+1;
    const total=ratios.slice(i,next).reduce((a,b)=>a+b);
    for(let j=i;j<next;j++){
     const share=ratios[j]/total;
     buttons[j].style.setProperty(property,'calc((100% - '+(next-i)+' * var(--gutter)) * '+share+')')
    }
    i=next
   }
  }
  sizeRows('--small',2.2,2);
  sizeRows('--medium',3.15,4);
  sizeRows('--wide',4.15,5)
 }
 // Refresh the exported share data after a Gallery cover change or withdrawal.
 function storyShare(body,cover,urls){
  const og=document.querySelector('meta[property="og:image"][data-fallback]');
  if(!og)return;
  og.content=cover||og.dataset.fallback;
  document.querySelector('meta[name="twitter:image"]').content=og.content;
  const script=document.querySelector('script[type="application/ld+json"]');
  if(!script)return; // The editor strips scripts from preview frames.
  const schema=JSON.parse(script.textContent);
  if(cover)schema.image=cover;else delete schema.image;
  const names=new Map(schema.associatedMedia?.map(m=>[m.contentUrl,m.name]));
  schema.associatedMedia=urls?urls.map(contentUrl=>({
   '@type':'ImageObject',contentUrl,name:names.get(contentUrl)||schema.name
  })):[...body.querySelectorAll('[data-gallery-media] img')].map(img=>({
   '@type':'ImageObject',contentUrl:img.src,name:img.alt
  }));
  script.textContent=JSON.stringify(schema)
 }
 function syncShare(groups){
  const slug=document.querySelector('meta[data-share-story]')?.dataset.shareStory;
  if(!slug)return;
  const group=groups.find(g=>g.linked?.slug===slug),web=group?.linked.web;
  const allowed=new Set(group?.media.filter(m=>m.type==='photo'&&/^[a-f0-9]{32}$/.test(m.id)).map(m=>m.id));
  const ids=web?.wall?web.order.filter(id=>allowed.has(id)):[];
  const cover=ids.includes(web?.cover)?web.cover:ids[0],url=id=>endpoint+'/'+id+'.jpg';
  storyShare(null,cover&&url(cover),ids.map(url))
 }
 function photoStories(groups){
  const wall=document.querySelector('.story-covers');
  const body=document.querySelector('[data-gallery-story]');
  if(!wall&&!body)return;
  for(const [slug,chapters] of Object.entries(stories)){
   const card=document.getElementById('story-'+slug);
   if(!card&&body?.dataset.galleryStory!==slug)continue;
   const parts=groups.filter(g=>(g.selection===slug||g.selection===slug+'-more')&&g.website.wall&&g.media.length);
   const media=new Map(),rows={},queues=new Map(),owner=new Map();
   for(const g of parts){
    const queue=[];queues.set(g,queue);
    for(const m of g.media)if(m.type==='photo'&&/^[a-f0-9]{32}$/.test(m.id)){
     media.set(m.id.slice(0,9),m.id);rows[m.id]=g.website.rows[m.id];owner.set(m.id,g);queue.push(m.id)
    }
   }
   if(!media.size){
     card?.remove();
    if(body){body.textContent='This story is currently unavailable.';storyShare(body,null)}
    continue
   }
   const title=parts[0].title,cover=parts.find(g=>owner.has(g.website.cover))?.website.cover||media.values().next().value;
   const url=id=>endpoint+'/'+id+'.jpg';
   if(card){
    const img=card.querySelector('img');
    img.src=url(cover);crop(img,rows[cover]);card.dataset.galleryMedia=cover;
    card.querySelector('.story-name').textContent=title;card.hidden=false;
    if(parts.some(g=>g.website.pin))wall.prepend(card);
    continue
   }
   const dimensions=new Map(chapters.flatMap(([,list])=>list.map(([key,w,h])=>[key,[w,h]])));
   body.replaceChildren();let index=0;
   for(const [label,keys] of chapters){
    const row=el('div','sequence-grid');
    for(const [key] of keys){
     const source=media.get(key);if(!source)continue;
     const id=queues.get(owner.get(source)).shift();if(!id)continue;
     const b=el('button'),img=el('img');b.type='button';
     const [width,height]=dimensions.get(id.slice(0,9))||dimensions.get(key);
     img.width=width;img.height=height;
     img.onload=()=>{if(img.naturalWidth*height!==img.naturalHeight*width)fitChapter(row)};
     img.loading='lazy';img.decoding='async';img.alt=title+' — '+label+' · '+(++index);
     b.dataset.zoom=img.src=url(id);b.dataset.galleryMedia=id;b.append(img);row.append(b)
    }
    if(row.children.length){fitChapter(row);body.append(el('h3','',label),row)}
   }
   storyShare(body,url(cover));
   document.dispatchEvent(new Event('display-photos'))
  }
 }
 function update(groups){
  if(!Array.isArray(groups)||!groups.every(g=>Array.isArray(g.media)))return;
  // Detach all exported captions before checking grants, including on an empty feed.
  const captions=new Map();
  for(const card of document.querySelectorAll('[data-film-caption]')){
   captions.set(card.dataset.filmCaption,card);card.remove()
  }
  syncShare(groups);
  bindFilmMedia(groups);
  bindStillMedia(groups);
  const feature=document.querySelector('.photo-feature');
  bathCover(groups);
  if(feature && feature.dataset.storySlug!=='bath' && legacyKeys[feature.dataset.storySlug]){
   const group=groups.find(g=>g.linked?.slug===feature.dataset.storySlug);
   const linked=group?.linked;
   const photo=group?.media.find(m=>linked.images[m.id]===feature.dataset.photoKey);
   if(!photo || !linked.web.wall || !linked.web.order.includes(photo.id))feature.remove();
   else feature.dataset.galleryMedia=photo.id;
  }
  activateSelections(groups);
  groups.sort((a,b)=>Number(!!b.website?.pin)-Number(!!a.website?.pin)||(b.website?.saved||0)-(a.website?.saved||0)||(a.filmOrder||0)-(b.filmOrder||0));
  placements(groups);
  const shown=new Set([...document.querySelectorAll('a[href*="/website-film/"]')]
   .map(a=>a.href.match(/\/website-film\/([a-f0-9]{32})\//)?.[1]).filter(Boolean));
  // Remember the existing cover before linkedWork narrows a record to its new items.
  const films=['/films','/engagement/films','/super-8'].includes(path);
  const covers=new Map();
  if(films)for(const g of groups){
   const lead=g.media.find(m=>m.type==='film'&&shown.has(m.id));
   if(lead)covers.set(g,lead)
  }
  linkedWork(groups,covers);
  photoStories(groups);
  if(films)for(const g of groups)if(g.website&&g.title)for(const m of g.media){
    const card=document.querySelector('a[href*="/website-film/'+m.id+'/"]')?.closest('.work-card');
    if(card){card.remove();shown.delete(m.id)}
  }
  const strip=document.querySelector('.films .work-strip');
  const edits=JSON.parse(strip?.closest('[data-film-edits]')?.dataset.filmEdits||'{}');
  if(strip){
   strip.dataset.count=strip.children.length;
   [...strip.children].forEach((n,i)=>n.dataset.seat=i);
   if(!strip.children.length)strip.closest('.work-row').hidden=true
  }
  const wall=document.querySelector('.photo-wall');
  const photos=['/photography','/film-photography','/engagement/photography'].includes(path);
  const category=path.includes('engagement')?'engagements':path==='/film-photography'?'film':'weddings';
  const start=document.querySelector('main h1');
  if(!start||(!films&&!photos))return;
  const top=el('div','display-additions'),bottom=el('div','display-additions');

  for(const g of groups){
   if(g.selection&&!g.filmOrder)continue;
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
     button.dataset.galleryMedia=m.id;button.dataset.zoom=image.src;button.append(image);row.append(button)
    }
    const match=g.website&&wall&&[...wall.querySelectorAll('a.story-title')].filter(a=>a.textContent.trim().toLowerCase()===g.title.trim().toLowerCase());
    if(match?.length===1&&match[0].nextElementSibling?.matches('.portfolio')){
     const old=match[0].nextElementSibling;
     const keep=new Set(items.map(m=>m.id));
     for(const b of old.querySelectorAll('[data-zoom]'))if(!keep.has(b.dataset.zoom.split('/').pop().split('.')[0]))row.append(b);
     old.remove();section.firstChild.replaceWith(match[0])
    }
    added.append(section)
   }else{
    // The public record groups films from the same story. Never group by a person's name.
    const lead=covers.get(g);
    const existing=lead&&document.querySelector('a:is(.film-feature,.work-card)[href="'+filmURL(lead)+'"]');
    if(existing){
     const group=el('article',existing.className+' film-bundle');
     Object.assign(group.dataset,existing.dataset);
     existing.querySelectorAll('.watch,.work-action,h3 .ar,:scope > p').forEach(n=>n.remove());
     group.append(...existing.childNodes,filmLinks(g.title,[lead,...items]));
     existing.replaceWith(group);
     continue
    }
    const edit=edits[items[0].id];
    const m=items.find(item=>item.id===edit?.preview)||items[0],url=filmURL(m);
    const caption=captions.get(items[0].id);
    const card=caption||el('article','display-film'),img=el('img');card.dataset.galleryMedia=m.id;
    img.alt='';img.loading='lazy';img.src=url+'poster.jpg';
    const r=g.website?.rows[m.id];if(r?.poster)img.src=endpoint+'/'+r.poster+'.jpg';
    crop(img,r);
    if(r&&r.preview!=='still'){
     const v=el('video');v.preload='none';v.muted=v.loop=v.playsInline=true;crop(v,r);
     const frame=el('div','web-film');frame.append(img,v);card.prepend(frame);
     if(path==='/films'){
      v.dataset.previewSrc=url+(r.preview==='portrait'?'portrait.mp4':'preview.mp4');
      v.hidden=true;v.setAttribute('aria-hidden','true')
     }else{
      const stop=()=>{v.pause();v.hidden=true};stop();
      const motion=strip?.closest('.work-row')?.querySelector('.preview-motion');
      const player=document.querySelector('.film-screen');
      const reduced=document.defaultView.matchMedia('(prefers-reduced-motion:reduce)');
      const scrollPreview=window.IntersectionObserver&&document.defaultView.matchMedia('(hover:none)').matches;
      let visible=!window.IntersectionObserver,active=false;
      // The strip button also controls cards added after the initial page load.
      const sync=()=>{
       if(!visible||(!scrollPreview&&!active)||document.hidden||player?.open||
          motion?.textContent==='Play previews'||reduced.matches||navigator.connection?.saveData)return stop();
       if(!v.paused)return;
       if(!v.src)v.src=url+(r.preview==='portrait'?'portrait.mp4':'preview.mp4');
       v.play().then(()=>{if(!v.paused)v.hidden=false}).catch(()=>{if(v.paused)stop()})
      };
      const enter=()=>{active=true;sync()},leave=()=>{active=false;sync()};
      card.onmouseenter=enter;card.onmouseleave=leave;
      card.addEventListener('focusin',enter);
      card.addEventListener('focusout',e=>{if(!card.contains(e.relatedTarget))leave()});
      if(window.IntersectionObserver){
       const threshold=scrollPreview ? .55 : 0;
       new IntersectionObserver(([e])=>{
        visible=e.isIntersecting&&e.intersectionRatio>=threshold;
        sync()
       },{threshold}).observe(frame)
      }
      motion?.addEventListener('click',sync);
      player?.addEventListener('close',sync);
      document.addEventListener('visibilitychange',sync);
      reduced.addEventListener('change',sync);
     }
    }else card.prepend(img);
    if(caption)caption.querySelector('h3').textContent=g.title;
    else{
     const place=edit?.place||teaserPlaces[m.id]||JSON.parse(strip?.closest('[data-film-places]')?.dataset.filmPlaces||'{}')[g.selection||g.linked?.slug];
     card.append(el('h3','',g.title));
     if(place)card.append(el('span','work-place',place))
    }
    if(edit)card.dataset.filmRank=edit.rank;
    card.append(filmLinks(g.title,items));added.append(card)
   }
  }
  // Order only cards already authorised and grouped on the wedding films page.
  if(path==='/films' && strip && document.body.dataset.filmPriority==='yes'){
   const priority=[
    '5924140a45e44cf2f7d7b8fe0ffe335d', // Adam & Zhan, with both links on the same card
    'faaed2cfcf314510c40dc621a4ae5ee0', // Rebecca & Hal
    '3e9e9e8bb9f1ee881342dbf63b11ab64'  // Kethan & Roshni
   ];
   const cards=[...strip.children,...bottom.children];
   const first=priority.map(id=>cards.find(n=>n.dataset.galleryMedia===id)).filter(Boolean);
   for(const card of first)if(card.matches('.display-film')){
    card.classList.add('work-card');
    card.querySelector('.web-film')?.classList.add('work-frame');
   }
   strip.prepend(...first);
   strip.dataset.count=strip.children.length;
   [...strip.children].forEach((card,i)=>card.dataset.seat=i);
   if(first.length)strip.closest('.work-row').hidden=false;
  }
  if(path==='/films' && strip && bottom.querySelector('[data-film-rank]')){
   // Place approved stories after the existing lead selections. Keep the album order independent.
   const ranked=[...bottom.querySelectorAll('[data-film-rank]')].sort((a,b)=>a.dataset.filmRank-b.dataset.filmRank);
   for(const card of [...bottom.children]){
    card.classList.add('work-card');
    card.querySelector('.web-film')?.classList.add('work-frame');
    if(!card.dataset.filmRank)strip.append(card);
   }
   const anchor=strip.children[3]||null;
   for(const card of ranked)strip.insertBefore(card,anchor);
   strip.classList.add('edited-films');
   strip.classList.toggle('leading-film',strip.children.length%2===1);
   strip.dataset.count=strip.children.length;
   [...strip.children].forEach((card,i)=>card.dataset.seat=i);
   strip.closest('.work-row').hidden=false;
  }
  for(const added of [top,bottom]){
   if(!added.children.length)continue;
   if(photos&&wall){if(added===top)wall.prepend(added);else wall.append(added);document.dispatchEvent(new Event('display-photos'))}
   else if(strip){if(added===top)strip.before(added);else strip.after(added)}
   else (start.parentNode.querySelector('p.text')||start).after(added)
  }
 }
 // Gallery is the live allow-list. A slow or failed request must never fall
 // back to revealing an old static selection. Keep all navigation and enquiry UI.
 const docRoot=document.documentElement;
 const preview=document!==window.document;
 let last,requesting=false;
 function previewButton(title){
  const button=el('button','preview-retry','Play preview');
  button.type='button';
  button.setAttribute('aria-label','Play preview — '+title);
  return button
 }
 // Wait for Gallery permissions before binding any sample, including an open deep link.
 function mountTermPreviews(){
  const view=document.defaultView;
  const reduced=view.matchMedia('(prefers-reduced-motion: reduce)');
  const samples=document.querySelectorAll('.rate-guide details video.term-sample');
  const offscreen=view.IntersectionObserver && new view.IntersectionObserver(entries=>{
   for(const entry of entries)if(!entry.isIntersecting)entry.target.pause()
  });
  for(const video of samples){
   offscreen?.observe(video);
   // This includes native controls and the inline WeChat retry button.
   video.addEventListener('play',()=>{
    if(video.paused)return;
    for(const other of samples)if(other!==video)other.pause()
   });
   const term=video.closest('details');
   const frame=el('div','term-preview');
   const retry=previewButton(term.querySelector('summary span').textContent.trim());
   retry.hidden=true;
   video.before(frame);
   frame.append(video,retry);
   video.muted=video.defaultMuted=video.playsInline=true;
   function start(){
    if(!term.open||document.hidden)return;
    if(video.error)video.load();
    // Invoke play directly in the tap handler. Keep native controls and the full-film link.
    video.play().catch(error=>{
     if(error.name!=='AbortError'&&term.open&&video.paused)retry.hidden=false
    })
   }
   function update(){
    if(!term.open||document.hidden){video.pause();retry.hidden=true;return}
    if(reduced.matches||view.navigator.connection?.saveData){video.pause();retry.hidden=true;return}
    const rect=video.getBoundingClientRect();
    if(rect.bottom>0&&rect.top<view.innerHeight)start()
   }
   retry.onclick=start;
   video.addEventListener('playing',()=>{retry.hidden=true});
   term.querySelector('.term-link')?.addEventListener('click',()=>video.pause());
   term.addEventListener('toggle',update);
   reduced.addEventListener('change',update);
   document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()});
   if(term.open)update()
  }
 }
 // The homepage, wedding list and script-free CMS preview use the same playback state.
 function mountFilmPreviews(){
  const view=document.defaultView;
  const motion=document.querySelector('.films .preview-motion');
  const player=document.querySelector('.film-screen');
  // Match approved film IDs only. The full-film player and page banner stay untouched.
  const jing='9e1b57fb9b21bd8efeb63f22b7825d19';
  // An opening belongs to one approved excerpt, never to a position in the list.
  const starts=new Set((document.body.dataset.motionStarts||'').split(' '));
  const openings=new Map([
   ['5924140a45e44cf2f7d7b8fe0ffe335d',['adam',9,5.62]],
   ['faaed2cfcf314510c40dc621a4ae5ee0',['rebecca',9,3.42]],
   [jing,['jing',8.24,5.78]]
  ]);
  const framing=new Map([
   ['00f0ca684729f69bf1aec41a97572c23',[1.30,'59%']],
   [jing,[1.29,'50%']],
   ['faaed2cfcf314510c40dc621a4ae5ee0',[1.30,'50%']],
   ['3e9e9e8bb9f1ee881342dbf63b11ab64',[1.30,'82%']],
   ['4ccb668213cffb20b648828df85d0acf',[1.30,'50%']],
   ['4b99d51853ac46cfb648319b21246a00',[1.32,'34%']]
  ]);
  const mediaId=frame=>frame.querySelector('video')?.dataset.galleryMedia||frame.closest('[data-gallery-media]')?.dataset.galleryMedia;
  if(document.body.dataset.cinemaFit==='yes'){
   for(const frame of document.querySelectorAll('.films .work-frame,.display-film .web-film,.story-end a[data-gallery-media],.new-film a[data-gallery-media]')){
    const fit=framing.get(mediaId(frame));
    if(!fit)continue;
    frame.classList.add('cinema-frame');
    frame.style.setProperty('--cinema-scale',fit[0]);
    frame.style.setProperty('--cinema-x',fit[1])
   }
  }
  // Only create the inline preview after the Gallery grant check.
  if(!view.IntersectionObserver)return;
  for(const a of document.querySelectorAll('a[data-inline-preview][data-gallery-media]')){
   const clip=el('video','inline-preview');
   clip.dataset.previewSrc=filmURL({id:a.dataset.galleryMedia})+'preview.mp4';
   clip.hidden=true;
   clip.loop=true;
   clip.preload='none';
   for(const attr of ['muted','playsinline','webkit-playsinline','x5-playsinline'])clip.setAttribute(attr,'');
   clip.setAttribute('aria-hidden','true');
   a.querySelector('img').after(clip)
  }
  const clips=[...document.querySelectorAll('.films .work-strip video[data-film-preview][src],.display-film video[data-preview-src],video.inline-preview')];
  if(!clips.length)return;
  const reduced=view.matchMedia('(prefers-reduced-motion: reduce)');
  const visible=new Set(),playing=new Set(),loading=new Set(),retries=new Map();
  let reduceMotion=reduced.matches,manualPause=false;
  let enabled=!reduceMotion&&!view.navigator.connection?.saveData;
  // Embedded browsers may deliver a preference change after the dialog closes.
  function preferenceChanged(){
   if(reduceMotion===reduced.matches)return false;
   reduceMotion=reduced.matches;
   enabled=!manualPause&&!reduceMotion&&!view.navigator.connection?.saveData;
   return true
  }
  const strip=document.querySelector('.films .work-strip');
  const wide=view.matchMedia('(min-width:721px)');
  const promote=path==='' && strip?.children.length===3 && document.querySelector('.films .film-nav');
  const outside=new Set();
  const eligible=v=>!outside.has(v)&&enabled&&!document.hidden&&!player?.open&&visible.has(v)&&
   (!promote||!wide.matches||v.closest('[data-seat]')?.dataset.seat==='0');
  const canPause=()=>enabled&&(!visible.size||playing.size>0||loading.size>0);
  function pending(v,value){
   if(value)loading.add(v);else loading.delete(v);
   v.parentElement.setAttribute('aria-busy',String(value))
  }
  function updateButton(){
   if(!motion)return;
   const waiting=loading.size>0&&!playing.size;
   motion.textContent=waiting?'Loading…':canPause()?'Pause previews':'Play previews';
   if(waiting)motion.setAttribute('aria-label','Loading previews. Pause previews');
   else motion.removeAttribute('aria-label')
  }
  function clearRetry(v){
   retries.get(v)?.remove();
   retries.delete(v)
  }
  function blocked(v){
   if(!eligible(v)||!v.paused)return;
   pending(v,false);
   playing.delete(v);
   updateButton();
   const frame=v.parentElement;
   if(!frame.querySelector('img')&&v.poster){
    const cover=el('img');cover.alt='';cover.src=v.poster;
    cover.className=v.className;
    cover.style.cssText=v.style.cssText;
    frame.prepend(cover)
   }
   if(frame.querySelector('img'))v.hidden=true;
   if(retries.has(v))return;
   if(frame.hasAttribute('data-inline-preview')){
    const retry=previewButton(frame.dataset.title||frame.getAttribute('aria-label'));
    retry.onclick=()=>start(v);
    retries.set(v,retry);
    frame.after(retry);
    return
   }
   let card=v.closest('.work-card,.display-film');
   // Keep the retry button outside the full-film link, including single-film cards.
   if(card.matches('a')){
    const link=card;
    card=el('article',link.className);
    Object.assign(card.dataset,link.dataset);
    link.className='single-film-link';
    link.removeAttribute('data-seat');
    link.replaceWith(card);
    card.append(link)
   }
   const retry=previewButton(card.querySelector('h3').textContent.trim());
   retry.onclick=()=>start(v);
   retries.set(v,retry);
   card.append(retry)
  }
  function start(v){
   if(!eligible(v)||!v.paused)return;
   pending(v,true);
   clearRetry(v);
   updateButton();
   if(!v.hasAttribute('src')){
    v.poster=v.parentElement.querySelector('img').src;
    v.src=v.dataset.previewSrc
   }
   if(v.error)v.load();
   // Stay in the tap handler. Some in-app browsers require a gesture for each clip.
   v.hidden=false;
   v.play().catch(()=>blocked(v))
  }
  function sync(retry=false){
   // Recheck after a dialog, visibility or motion preference change as well.
   const changed=preferenceChanged();
   if(!checkEdges()&&!changed&&retry?.type==='scroll')return;
   for(const v of clips){
    if(!eligible(v)){
     pending(v,false);
     playing.delete(v);
     clearRetry(v);
     v.pause();
     if(v.dataset.previewSrc)v.hidden=true;
     continue
    }
    if(retry===true||!retries.has(v))start(v)
   }
   updateButton()
  }
  const threshold=clips.some(v=>v.classList.contains('inline-preview')) ? 0.15 : 0;
  // Pause before a delayed observer delivery. Only measure currently visible
  // frames. Scrolling straight back may not generate a new intersection event.
  function beyond(frame){
   const rect=frame.getBoundingClientRect();
   return rect.bottom<=0||rect.top>=view.innerHeight||rect.right<=0||rect.left>=view.innerWidth
  }
  function checkEdges(){
   let changed=false;
   for(const v of visible){
    const out=beyond(v.parentElement);
    if(out===outside.has(v))continue;
    if(out)outside.add(v);else outside.delete(v);
    changed=true
   }
   return changed
  }
  view.addEventListener('scroll',sync,{passive:true});
  // Some embedded browsers dispatch scroll/observer events after scrolling ends.
  // Only sample active frames, and never unlock, restart or seek media here.
  let edgeTimer;
  function watchEdges(){
   if(edgeTimer!==undefined)return;
   edgeTimer=view.setInterval(()=>{
    if(reduceMotion!==reduced.matches)sync();
    if(!document.hidden&&!player?.open&&enabled){
     for(const v of clips){
      if(!v.paused&&beyond(v.parentElement)){sync();break}
     }
    }
    if(document.hidden||!clips.some(v=>!v.paused&&v.isConnected)){
     view.clearInterval(edgeTimer);
     edgeTimer=undefined
    }
   },90)
  }
  const observer=new view.IntersectionObserver(entries=>{
   for(const entry of entries){
    const v=entry.target.querySelector('video');
    if(entry.isIntersecting&&entry.intersectionRatio>=threshold){
     visible.add(v)
    }else{visible.delete(v);outside.delete(v)}
   }
   sync()
  },{threshold});
  for(const v of clips){
   v.muted=v.defaultMuted=v.playsInline=true;
   v.addEventListener('play',watchEdges);
   const opening=openings.get(mediaId(v.parentElement));
   if(opening&&starts.has(opening[0])){
    const cue=()=>{
     if(Math.abs(v.duration-opening[1])<.06&&v.currentTime<.15&&
        v.currentSrc.split('?')[0]===filmURL({id:mediaId(v.parentElement)})+'preview.mp4'){
      v.currentTime=opening[2]
     }
    };
    if(v.readyState>=1)cue();else v.addEventListener('loadedmetadata',cue,{once:true})
   }
   // This 8.24 s preview repeats the piano photos between the two outdoor shots.
   if(mediaId(v.parentElement)===jing){
    const outdoor=document.body.dataset.jingPreview==='outdoor';
    const focus=document.body.dataset.jingFocus==='couple';
    const frameShot=()=>{
     if(!(Math.abs(v.duration-8.24)<.06))return;
     if(outdoor&&v.currentTime>=1.68&&v.currentTime<4.4)v.currentTime=4.44;
     if(focus)v.style.setProperty('--cinema-x',v.currentTime>=4.4?'98%':'50%')
    };
    v.addEventListener('timeupdate',frameShot);
    v.addEventListener('seeking',frameShot)
   }
   v.addEventListener('waiting',()=>{
    if(!eligible(v)||v.paused)return;
    playing.delete(v);pending(v,true);updateButton()
   });
   v.addEventListener('playing',()=>{
    if(v.paused)return;
    if(reduceMotion!==reduced.matches||!eligible(v)||beyond(v.parentElement)){sync();return}
    pending(v,false);
    playing.add(v);
    clearRetry(v);
    updateButton()
   });
   v.addEventListener('pause',()=>{if(v.paused&&(playing.has(v)||loading.has(v)))blocked(v)});
   // Observe the stable frame: a hidden preview video has no layout box.
   observer.observe(v.parentElement)
  }
  if(motion){
   motion.hidden=false;
   motion.onclick=event=>{
    // The full-film dialog also clicks this button. Only a visitor can
    // override their system preference or set a lasting manual pause.
    const pause=canPause();
    if(event.isTrusted)manualPause=pause;
    enabled=!pause&&(event.isTrusted||(!manualPause&&!reduced.matches&&!view.navigator.connection?.saveData));
    sync(true)
   }
  }
  reduced.addEventListener('change',sync);
  if(promote)strip.addEventListener('film-seat-change',sync);
  if(threshold>0){
   document.addEventListener('WeixinJSBridgeReady',()=>sync(true),{once:true});
   view.addEventListener('pageshow',()=>sync(true))
  }
  player?.addEventListener('close',sync);
  document.addEventListener('visibilitychange',sync);
  sync()
 }
 function finish(){
  for(const group of document.querySelectorAll('.stories,.office-stories,.photo-wall')){
   if(!group.querySelector('a:not([hidden]),button:not([hidden]),.new-film'))group.remove()
  }
  if(document.body.dataset.page==='project'&&!document.querySelector('main [data-zoom],main .watch-story')){
   const note=el('section','wrap intro');
   note.append(el('h1','','This story is currently unavailable.'));
   const back=el('a','line','Explore our work');back.href='../../photography/';note.append(back);
   document.querySelector('main').replaceChildren(note)
  }
  docRoot.removeAttribute('data-gallery-pending');
  if(path===''||path==='/films'||document.querySelector('a[data-inline-preview],.story-end a[data-gallery-media],.new-film a[data-gallery-media]'))mountFilmPreviews();
  if(path==='/pricing')mountTermPreviews();
  document.dispatchEvent(new Event('gallery-ready'));
  if(!preview&&location.hash.startsWith('#story-'))document.getElementById(location.hash.slice(1))?.scrollIntoView()
 }
 async function check(){
  if(requesting)return;
  requesting=true;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
  let groups;
  try{
   const response=await fetch(endpoint,{cache:'no-store',credentials:'omit',signal:controller.signal});
   if(!response.ok)throw Error('No Gallery feed');
   const data=await response.json();
   if(!Array.isArray(data)||!data.every(g=>g&&Array.isArray(g.media)))throw Error('Invalid Gallery feed');
   groups=data
  }catch{groups=[]}
  finally{clearTimeout(timer);requesting=false}
  if(!document.defaultView||document.defaultView.document!==document)return;
  const signature=JSON.stringify(groups);
  if(last!==undefined){
   if(last!==signature){
    docRoot.setAttribute('data-gallery-pending','');
    for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
    for(const v of document.querySelectorAll('video'))v.pause();
    window.location.reload()
   }
   return
  }
  last=signature;
  update(groups);
  finish()
 }
 check();
 if(!preview){
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
  window.addEventListener('pageshow',e=>{if(e.persisted)check()})
 }
}
if(!location.pathname.startsWith('/admin')&&document.documentElement.hasAttribute('data-gallery-pending')){
 const url=new URL(location.href),service=url.searchParams.get('service');
 const route=service&&url.pathname.replace(/\/$/,'')==='/engagement'?'/engagement/'+service:url.pathname;
 mountPublicWork(document,route);
}
