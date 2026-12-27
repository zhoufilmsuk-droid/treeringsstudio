(()=>{
 const base='https://gallery.treeringsstudio.com',endpoint=base+'/website-display';
 const path=location.pathname.replace(/\/index\.html$/,'').replace(/\/$/,'');
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
 const legacy={'film-jing-full.mp4':'9e1b57fb9b21bd8efeb63f22b7825d19','film-super8-full.mp4':'032f8129d7dbad98bc57ba3b70044683'};
 function update(groups){
  if(!Array.isArray(groups)||!groups.every(g=>Array.isArray(g.media)))return;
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
  const added=el('div','display-additions');
  for(const g of groups){
   if(!g.title)continue;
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
    if(g.cover)items.sort((a,b)=>Number(b.id===g.cover)-Number(a.id===g.cover));
    for(const [i,m] of items.entries()){
     const button=el('button'),image=el('img');
     image.loading='lazy';image.alt=g.title+' — '+(i+1);image.src=endpoint+'/'+m.id+'.jpg';
     button.dataset.zoom=image.src;button.append(image);row.append(button)
    }
    added.append(section)
   }else for(const m of items){
    const a=el('a','display-film'),img=el('img');
    a.href=base+'/website-film/'+m.id+'/';img.alt='';img.loading='lazy';img.src=a.href+'poster.jpg';
    a.append(img,el('h3','',g.title),el('span','','▷  Watch '+m.label));added.append(a)
   }
  }
  if(!added.children.length)return;
  if(photos&&wall){wall.prepend(added);document.dispatchEvent(new Event('display-photos'))}
  else if(strip)strip.before(added);
  else (start.parentNode.querySelector('p.text')||start).after(added)
 }
 fetch(endpoint,{cache:'no-store',credentials:'omit'}).then(r=>r.ok?r.json():null).then(update).catch(()=>{});
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
})();
