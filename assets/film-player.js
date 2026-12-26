(()=>{
  const section=document.querySelector('.work-row.films');
  if(!section||!window.HTMLDialogElement)return;
  const dialog=document.createElement('dialog');
  dialog.className='film-screen';
  dialog.innerHTML='<div><button type="button">Back to films</button><a target="_blank" rel="noopener">Open in new tab</a></div>';
  document.body.append(dialog);
  const motion=section.querySelector('.preview-motion');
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
  for(const card of section.querySelectorAll('a.work-card')){
    card.onclick=e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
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
