(()=>{
 const dlg=document.createElement('dialog');
 dlg.className='story-screen';
 dlg.setAttribute('aria-label','Wedding film');
 dlg.innerHTML='<header><span></span><button type="button">Close &nbsp; ×</button></header><video controls playsinline></video>';
 if(!dlg.showModal)return;
 document.body.append(dlg);
 const video=dlg.querySelector('video');
 dlg.querySelector('button').onclick=()=>dlg.close();
 dlg.onclose=()=>{video.pause();video.removeAttribute('src');video.load()};
 for(const a of document.querySelectorAll('a[data-story]')){
   a.onclick=e=>{
     if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return;
     if(a.hostname==='gallery.treeringsstudio.com'){
       a.target='_blank';a.rel='noopener';return;
     }
     e.preventDefault();
     dlg.querySelector('span').textContent=a.dataset.title;
     video.poster=document.querySelector('.story-end img').src;
     video.src=a.href;
     dlg.showModal();
     video.play().catch(()=>{});
   };
 }
})();
