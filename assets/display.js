function mountPublicWork(document,route){
 const base='https://gallery.treeringsstudio.com',endpoint=base+'/website-display';
 const path=route.replace(/\/index\.html$/,'').replace(/\/$/,'');
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
 const legacy={'film-jing-full.mp4':'9e1b57fb9b21bd8efeb63f22b7825d19','film-super8-full.mp4':'032f8129d7dbad98bc57ba3b70044683'};
 const filmURL=m=>base+'/website-film/'+m.id+'/';
 function filmLinks(title,items){
  const list=el('div','film-choices');
  for(const m of items){
   const link=el('a','','Watch '+m.label);
   link.href=filmURL(m);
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
 const legacyKeys={"marina-joe": ["5595fd7f184fe67acb109baee06dc679", "1a8bcabe2853abedfffb12d324538d69", "c4f6e691b574f51b29cb774a00ed4c78", "5e02477b46f5b503e64d23f8cc8f878a", "1b01e065130db1dd7b2d72a9d37b984a", "74a4f5d4d7ee9dc740ef3c466251a189", "d1be1ec827567912c9ae96ad30006715", "e28119fb8ba7370ad51332588da7eef5", "9b8b14f23c26c2d032f724fe12275075", "4466f22cc859b43805ba247d2cdc312d", "7fed70e82b73b390dc98a5c79f8e1ac1", "d53a0c1681b880ef3a1a7031fcb634b3", "620fddae7097e9d5f7c107474d67959f", "a7c725358cd7cf9c623fe63698300293"], "iris-will": ["cedffab41f12bf2693ada6809c9ce261", "d5d708ed370ab9cca261314370e1600e", "ddef9ab7cbf625336bc5fa89e7a686b5", "cdc435f5acceb5c54228048e14c9e8dd", "bed2885302455766b6b1b44c5b3874b3", "3024220d651e362b39427e623e49d7c0", "2531ce3ef17ff0595a21f75b85b66ae5", "125287aa3575d4a00bcd8867e09549b9", "48e535bf9a4234d71bfbc6bb967484fa"], "zhenru-mingrui": ["ab43a0099b7158c318ca38d6b53c81c3", "fc3bb7078ef431792caac1bb18662542", "2ec20fa969a790d4cf34b8df0b12f9a3", "dd08bcfc4f99014a23849365b926e16b", "f5770bbea6cf8b4a5eb3fbfb5ec916fd", "0df191d6dada958febb55d0c6b46d200", "3e852af2a968a08cf88aa850d5b46380", "86a465960ca7271328e0a3acb9b2aa73", "957c3d5f43cdd7bae5fcfd20b9f5411d", "6f5a5adec5f86fd216be4f28c63ef92e", "9c6f1034e8903e9b58cab166503efd02"], "jingting-jun": ["56e5835fe5790bb44063cbf86d4ff114", "493850b680c214fd5fbb6edd8f82a576", "951cd66158522a6251c6b260388a6d62", "6da48d7b417919f9cf687e376129c1d0", "42301124084380f29021da8f9269a085", "63943b607a959a4c9af6272084840a35", "986b7f8ed7c8e12cd864ed633733d4d5", "9bea6da708107f639482ba202c465184", "b32079307b576a4179474dfdd5344b6b", "5f2e7c3fb581f40403c3689549b0c25a"], "yuyao-sirui": ["78934ca25e50013c761e9e21eb520b4e", "27602d4599ca2c449270d578629cb014", "009a8b1a254b627907eb043df9024bac", "a9372fdb4ae0864d07e8a032e63fe984", "7df6167ae55122a9458f56ab44786554", "b6ab5e7128781165baafda7c9abfc4a3", "251219599bc20af3165fc4bca74fd740", "81e872e0909e9f0742dc291ef37900c5", "aebc05688ee3034b88e2d13939a9723b", "97c8e2dfb42ff5081c60cd43ec8ce311", "8aa55db1e2031f049ca52e38f2ff0137", "9940c0740529c1875946d75fa69b1355", "c472b0b8a5b625198b1ebe263012bad0"], "under-the-trees": ["4afe8dd8fac189f6918441fd1f3ce363", "08b0cb0d167f0c1706da9da52ca640af", "f2d641a59d92bcd764c51ff66451ffd4", "f7c5573939d882ef3420248f9e7687ad", "59484c4ca03a77b0190a6542f2d12a23", "4fd94e0d38381fdf2a7ce636cf57429c", "8bba19133ee9d3096678df42437a8a09", "294eff44552bc30fdf84718e1e3a709c", "298cdce8c74131a48ff251ab0504c3f3", "07c539439b737cf6f4954279cd252526", "02a86ba9f50373d32f8ef69cc60762e1", "d601d7ec438d83b4af5d51007cc4b4c6"], "london-underground": ["b7d090a5bdd1ae2d33fcc6c6a0fae4f4", "37ad7551fea9f7719d45e89fe8e222d9", "5a6f271741045fc3eddb07aa57366ae9", "71d286134fdf91449ccc70389e714ccc", "f0da3b9f08a1f628c0ab4ca6b3fa3255", "59e2237c131973fc18ef03fe08ed5d06", "19eaff3a731102f87094e08196f72c88", "7646f962d5d141a034705ef8f1a3529b", "28e83cd99442ab83efbd7dadbf970966", "85c2348c1e53cb2b7c857f54ff0d7538", "44effab7f39c56ddcbdb663ffd69fee4", "0c88963b7f6b94cb5458f959624c7e07"], "billy-elina-bath-film": ["62367aaab796cc2b6fb32190a15db76f", "adbc335b2da6fb081db587f2b3b1526f", "6691374c18010769167b50d7e9507a36", "9e175268555c45d5867f3d47c28f001b", "1cc30e0842fc78bb39f4fdd1b3b7561d", "f700c59e14e00145cc6734951c3334fa", "6fc8586b45eeb762627d4a8e91bbde88", "679bb2bdaf402b7be8b0ded291b8a74c", "4f0ddd0a68a63bc61eda20555be99133", "1fe98e68b83bc06e053fc402ca6a3f27", "ea4b267374cc7c842b0f74060aa8c53c", "f813c53be7f3be90183f0c3134618c64", "00581803cc3aafe8c419034c0643d634"]},oldFilms=["032f8129d7dbad98bc57ba3b70044683", "4ccb668213cffb20b648828df85d0acf", "3e9e9e8bb9f1ee881342dbf63b11ab64", "9e1b57fb9b21bd8efeb63f22b7825d19", "d7667ccf2211e235fa2d2fef654793b6", "f7a2a5850ef0e61f491bf3050013718d", "95d02d23fb915b193b3410e0c5e600fd", "5924140a45e44cf2f7d7b8fe0ffe335d", "e6fb2869293b9ddf7fef8945e619fb71", "1d550b998499059c631d8a9839b8102f", "2971404c7090d74cc6ac8c27c2232f5f"],originalSlots={"sneak-peeks": "46abbac75130d42a57f678b1af65d4bb", "photo": "86b188fcb0d141f48fcdb5dfd209ce13", "wedding": "0b36a7a0d0d19de8db4ca9007899cf5e", "engagement": "5e25339cec4a2b116ece6a4b76446fe3", "analogue": "3e96bf22663a520b1232c842e4188dd0", "super8": "032f8129d7dbad98bc57ba3b70044683", "highlight": "5924140a45e44cf2f7d7b8fe0ffe335d", "teaser-film": "e6fb2869293b9ddf7fef8945e619fb71", "films": "1d550b998499059c631d8a9839b8102f", "highlights-film": "1d550b998499059c631d8a9839b8102f"};
 function linkedWork(groups){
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
    if(link.revision||!existing[img.getAttribute('src').split('/').pop().slice(0,32)]){
     img.removeAttribute('srcset');img.src=endpoint+'/'+cover+'.jpg';crop(img,w.rows[cover])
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
 // These two public selections span separate Gallery records. Keep client albums independent.
 const stories={"iceland":[["The Cabin",["5e220c49b","4b01bb2c5","71142dae3","de6968490","de39b1f5b","c94dcea2b","3353cc472","c6cad0279","7f52b4ccc"]],["Black Sand Beach",["d0b36feaa","80ff701f8","dfaa84d8d","4fb1aeee6","c09853637","68a42c996","ee41c0160","5daa24ded","d9cae378e","71c86e6b2","48afe7b65","9bb890378","2a2c1bee9","cb00b02ed","71c808791","0c8fd547c","373785174","2350c49a7","065774037","b0abe3dce","8d53dc317","ae5947450","e3c44b66e"]],["Ceremony",["04ee4f118","49da8f958","072e59061","40132d54c","6373792c6","9ca697db7","5856133dc","3fe6c5c8c","25cb2019a","4db476cde","995074310","00a3a9f6b","04ebd6ba7","3dad1ea51","b7c32e529","e89e808fb","1b437bba7","d3023c24e","751f165aa","f27cf9660","918c69965"]],["Waterfall",["0d4a32ebd","f1e9a606c","0befb38f8","f352c9835","3add62c48","80fe5d79b","b1ed40384","500964636","6e69be92d","dae024c5e","f1dbca4e9","e221ccfa7","0d1997323","029271029","8f10637c5","d46464fa8","3b329ae32","3c205a43b","d90360faf","7a359aad1","c96686bc6","1a051475b","ecf731b97","99b889914","7c762a455","01b9d428f","f96698aba","6c7543242","96ba07b5b","cdbd83277","fbe1c3b6f","793811980","12f5e6216","a91ea5f09","9460de33d","9394dd4ac","16813537e","75a47fcce","bccc2d463"]],["The Village",["b4607544d","2b7865397","86032abe2","5ea6558f2","743e8572a","091a2bc63","2df3b1fc7","4c684a24d","f12130af0","785940da1","941358bc0","9799f9c8d","208baa896","5e476aeeb","f81bf5b54","3fedbe0b4","1275df972","75cbb3ab3","e1141af75"]],["Mountains",["b9b7806c9","e624064b9","5dbcfbb67","edb433e9f","b0e00febb","01ae4a232","2b6defbee","1b2775a47","bcac24279","452000bc6"]],["Zine",["e14449740","425628e3d","0c6fe9984","3be47ede4","cd39bb123","29d843750","eca8e3a1a","45a2dcea8","2d89489c9","843fef8e1","a64ba1932","1ec5bf664","7291054a9","4fc8faca9","14259a978","7f6d5f6f5","72ba7d765","daa81b02f"]]],"hanlu-marion":[["Reception",["25755b683","838535f62","86fb83596","8d7292424","8fb0ffe7d","cb62eee57","f2b831000","761b07d1d","9c65e3f55","9c7253a1a","5519ac357","243640ec2","c10bd7d3e","412962d0b","9ec643c0a","eaae6341b","1af47e3b8","e51cee30a","112fc6d5a","06a98ca5e","97ccc4b4f","ef58db950","f30d23600","6210930f6","eb3c32b13","082850e9a","379a6fcf3","4a95b1e52","0926c3a66","55615f549","3a6fdb45e","14b32a4d2","6a573bd13","22a2e85b2","5e538d082","6623cdd64","d04feceb6","76e3f2deb","d187ff943","83becc7cf","990a0db81","15d11f78a","c1517af87","47f379d4c","a2eab160d","e15614bf6","1f3792c0d","827f127aa","41b75cf0c","3925973ee","808c2ed21","f32779693","4df9c43da","7069dfcfb"]],["Portraits",["ff6faefb2","76aba56dd","23590580f","1db91c2e4","a6f8be46c","d33abb168","99a5549cd","f50eb3764","7e33e953f","06d6878af","6689fd245","5968b83e0","4e47e5439","b9d656b75","7af77cb70","3e0758cb5","c2840061d","20ca1d44a","8e175079a","0daf73056","a30a328ea","63d240f4a","2cf5eac04","cca024084","11caca442","5c83b837a","13abe7f01","b69cf3f4e","90a73312b","888521be5","994de8132"]],["Zine",["1f27bc806","b5d28ed6d","a9c0ca85d","71d8a46da","4a8b9af03","06671afbb","c64f09d31","cf9a0cf1c","651788581","8ef96e42d"]]]};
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
    if(body)body.textContent='This story is currently unavailable.';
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
   body.replaceChildren();let index=0;
   for(const [label,keys] of chapters){
    const row=el('div','sequence-grid');
    for(const key of keys){
     const source=media.get(key);if(!source)continue;
     const id=queues.get(owner.get(source)).shift();if(!id)continue;
     const b=el('button'),img=el('img');b.type='button';
     img.loading='lazy';img.decoding='async';img.alt=title+' — '+label+' · '+(++index);
     b.dataset.zoom=img.src=url(id);b.dataset.galleryMedia=id;b.append(img);row.append(b)
    }
    if(row.children.length)body.append(el('h3','',label),row)
   }
   document.dispatchEvent(new Event('display-photos'))
  }
 }
 function update(groups){
  if(!Array.isArray(groups)||!groups.every(g=>Array.isArray(g.media)))return;
  // Keep the chosen cover independent of Gallery ordering, and honour withdrawal.
  const hero=document.querySelector('.photo-deck[data-single-hero]');
  if(hero?.dataset.singleHero && !groups.some(g=>g.media.some(m=>m.id===hero.dataset.singleHero))){
    hero.closest('.spread')?.classList.remove('photo-cover');
    hero.remove();
  }
  const feature=document.querySelector('.photo-feature');
  if(feature && legacyKeys[feature.dataset.storySlug]){
   const group=groups.find(g=>g.linked?.slug===feature.dataset.storySlug);
   const linked=group?.linked;
   const photo=group?.media.find(m=>linked.images[m.id]===feature.dataset.photoKey);
   if(!photo || !linked.web.wall || !linked.web.order.includes(photo.id))feature.remove();
   else feature.dataset.galleryMedia=photo.id;
  }
  activateSelections(groups);
  groups.sort((a,b)=>Number(!!b.website?.pin)-Number(!!a.website?.pin)||(b.website?.saved||0)-(a.website?.saved||0)||(a.filmOrder||0)-(b.filmOrder||0));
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
  // Remember the existing cover before linkedWork narrows a record to its new items.
  const films=['/films','/engagement/films','/super-8'].includes(path);
  const covers=new Map();
  if(films)for(const g of groups){
   const lead=g.media.find(m=>m.type==='film'&&shown.has(m.id));
   if(lead)covers.set(g,lead)
  }
  linkedWork(groups);
  photoStories(groups);
  if(films)for(const g of groups)if(g.website&&g.title)for(const m of g.media){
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
   }else{
    // The public record groups films from the same story. Never group by a person's name.
    const lead=covers.get(g);
    const existing=lead&&document.querySelector('a:is(.film-feature,.work-card)[href="'+filmURL(lead)+'"]');
    if(existing){
     const group=el('article',existing.className+' film-bundle');
     Object.assign(group.dataset,existing.dataset);
     existing.querySelector('.watch,.work-action')?.remove();
     group.append(...existing.childNodes,filmLinks(g.title,[lead,...items]));
     existing.replaceWith(group);
     continue
    }
    const m=items[0],url=filmURL(m);
    const card=el('article','display-film'),img=el('img');
    img.alt='';img.loading='lazy';img.src=url+'poster.jpg';
    const r=g.website?.rows[m.id];if(r?.poster)img.src=endpoint+'/'+r.poster+'.jpg';
    crop(img,r);
    if(r&&r.preview!=='still'){
     const v=el('video');v.preload='none';v.muted=v.loop=v.playsInline=true;crop(v,r);
     const frame=el('div','web-film');frame.append(img,v);card.append(frame);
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
    }else card.append(img);
    const place=JSON.parse(strip?.closest('[data-film-places]')?.dataset.filmPlaces||'{}')[g.selection];
    card.append(el('h3','',g.title));
    if(place)card.append(el('span','work-place',place));
    card.append(filmLinks(g.title,items));added.append(card)
   }
  }
  for(const added of [top,bottom]){
   if(!added.children.length)continue;
   if(photos&&wall){if(added===top)wall.prepend(added);else wall.append(added);document.dispatchEvent(new Event('display-photos'))}
   else if(strip){if(added===top)strip.before(added);else strip.after(added)}
   else (start.parentNode.querySelector('p.text')||start).after(added)
  }
 }
 fetch(endpoint,{cache:'no-store',credentials:'omit'}).then(r=>r.ok?r.json():null).then(groups=>{
   if(!groups)throw Error();
   update(groups);
   if(location.hash.startsWith('#story-')&&document===window.document)document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }).catch(()=>{
   const body=document.querySelector('[data-gallery-story]');
   if(body&&!body.children.length)body.textContent='Photographs could not load. Please refresh the page.'
  });
}
if(!location.pathname.startsWith('/admin')){
 mountPublicWork(document,location.pathname);
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
}
