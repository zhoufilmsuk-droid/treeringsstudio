(()=>{
  const section=document.querySelector('.work-row.films');
  if(!window.HTMLDialogElement)return;
  const dialog=document.createElement('dialog');
  dialog.className='film-screen';
  dialog.innerHTML='<div><button type="button">Back to films</button><a target="_blank" rel="noopener">Open in new tab</a></div>';
  document.body.append(dialog);
  const motion=section?.querySelector('.preview-motion');
  let frame,resume;
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.onclose=()=>{
    frame?.remove();
    frame=null;
    if(resume&&motion.textContent==='Play previews')motion.click();
  };
  window.addEventListener('message',e=>{
    if(e.origin==='https://gallery.treeringsstudio.com'&&frame&&e.source===frame.contentWindow&&e.data==='tree-rings:close-film')dialog.close();
  });
  const hdLink=a=>a&&a.origin==='https://gallery.treeringsstudio.com'&&/^\/website-film\/[a-f0-9]{32}\/$/.test(a.pathname);
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href]');
    if(!hdLink(a)||dialog.contains(a)||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
    // The Gallery player allows embedding on the two official site hosts only.
    if(['localhost','127.0.0.1',''].includes(location.hostname)){
      e.stopPropagation();a.target='_blank';a.rel='noopener noreferrer';return;
    }
    e.preventDefault();e.stopPropagation();
    resume=motion&&!motion.hidden&&motion.textContent==='Pause previews';
    if(resume)motion.click();
    document.querySelectorAll('video').forEach(v=>v.pause());
    frame=document.createElement('iframe');frame.title=a.querySelector('h3')?.textContent.trim()||'Wedding film';
    frame.allow='autoplay; fullscreen';frame.allowFullscreen=true;frame.src=a.href;
    dialog.querySelector('button').textContent=section?'Back to films':'Close';
    dialog.querySelector('a').href=a.href;dialog.append(frame);dialog.showModal()
  },true);
  if(!section)return;
  for(const card of section.querySelectorAll('a.work-card')){
    card.onclick=e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
      if(!card.hasAttribute('data-local-film') && location.hostname==='127.0.0.1'){
        card.target='_blank';card.rel='noopener';return;
      }
      e.preventDefault();
      resume=!motion.hidden&&motion.textContent==='Pause previews';
      if(resume)motion.click();
      const direct=card.hasAttribute('data-local-film');
      frame=document.createElement(direct?'video':'iframe');
      if(direct){frame.controls=true;frame.playsInline=true;frame.autoplay=true}
      frame.allow='autoplay; fullscreen';
      frame.title=card.querySelector('h3').textContent.trim()+' wedding film';
      frame.src=direct?card.href:card.href+'&embed=1';
      dialog.querySelector('a').href=card.href;
      dialog.append(frame);
      dialog.showModal();
    };
  }
})();
