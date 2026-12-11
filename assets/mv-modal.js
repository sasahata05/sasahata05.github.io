(function(){
 const supported=typeof HTMLDialogElement!=='undefined'&&typeof HTMLDialogElement.prototype.showModal==='function';
 if(!supported)return;
 const dialog=document.createElement('dialog');
 dialog.id='mv-dialog';dialog.className='mv-dialog';dialog.setAttribute('aria-labelledby','mv-dialog-title');
 dialog.innerHTML='<div class="mv-dialog-bar"><h3 id="mv-dialog-title" class="mv-dialog-title"></h3><div class="mv-dialog-actions"><a class="mv-dialog-youtube" target="_blank" rel="noopener noreferrer">YouTube ↗</a><button class="mv-dialog-close" type="button" aria-label="閉じる">×</button></div></div><div class="mv-dialog-player"></div>';
 document.body.append(dialog);
 const player=dialog.querySelector('.mv-dialog-player'),closeButton=dialog.querySelector('.mv-dialog-close'),title=dialog.querySelector('.mv-dialog-title'),youtube=dialog.querySelector('.mv-dialog-youtube');
 let opener=null;
 function videoId(link){
  if(link.dataset.video&&/^[-\w]{11}$/.test(link.dataset.video))return link.dataset.video;
  try{const u=new URL(link.href,location.href);let id='';
   if(u.hostname==='youtu.be')id=u.pathname.split('/')[1];
   else if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname))id=u.searchParams.get('v');
   return /^[-\w]{11}$/.test(id||'')?id:null;
  }catch{return null;}
 }
 function clearModal(){
  player.replaceChildren();document.documentElement.classList.remove('mv-modal-open');
  const previous=opener;opener=null;if(previous?.isConnected)previous.focus({preventScroll:true});
 }
 closeButton.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',clearModal);
 dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
 });
 document.addEventListener('click',event=>{
  const link=event.target.closest('a.mv-trigger,.home-release-links a,.detail-links a,a.track-mv');
  if(!link||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const id=videoId(link);if(!id)return;
  const name=link.dataset.title||link.closest('.tracklist li')?.querySelector('.track-name')?.textContent||document.querySelector('.detail-title')?.textContent||document.getElementById('latest')?.textContent||'Music Video';
  event.preventDefault();opener=link;title.textContent=name.trim();
  title.classList.toggle('mv-title-ja',/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(name));
  youtube.href='https://www.youtube.com/watch?v='+id;
  try{dialog.showModal();}catch{opener=null;location.href=link.href;return;}
  document.documentElement.classList.add('mv-modal-open');
  const iframe=document.createElement('iframe');iframe.title=name.trim()+' Music Video';
  iframe.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0';
  iframe.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';
  iframe.allowFullscreen=true;iframe.referrerPolicy='strict-origin-when-cross-origin';player.replaceChildren(iframe);closeButton.focus({preventScroll:true});
 });
})();
