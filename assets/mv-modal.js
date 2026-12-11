(function(){
 const supported=typeof HTMLDialogElement!=='undefined'&&typeof HTMLDialogElement.prototype.showModal==='function';
 if(!supported)return;
 const dialog=document.createElement('dialog');
 dialog.id='mv-dialog';dialog.className='mv-dialog';dialog.setAttribute('aria-labelledby','mv-dialog-title');
 dialog.innerHTML='<div class="mv-dialog-bar"><h3 id="mv-dialog-title" class="mv-dialog-title"></h3><div class="mv-dialog-actions"><a class="mv-dialog-youtube" target="_blank" rel="noopener noreferrer">YouTube ↗</a><button class="mv-dialog-close" type="button" aria-label="閉じる">×</button></div></div><div class="mv-dialog-player"></div>';
 document.body.append(dialog);
 const player=dialog.querySelector('.mv-dialog-player'),closeButton=dialog.querySelector('.mv-dialog-close'),title=dialog.querySelector('.mv-dialog-title'),youtube=dialog.querySelector('.mv-dialog-youtube');
 const state=()=>history.state&&typeof history.state==='object'?history.state:{};
 let opener=null,closing=false,active=null;
 function videoId(link){
  if(link.dataset.video&&/^[-\w]{11}$/.test(link.dataset.video))return link.dataset.video;
  try{const u=new URL(link.href,location.href);let id='';
   if(u.hostname==='youtu.be')id=u.pathname.split('/')[1];
   else if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname))id=u.searchParams.get('v');
   return /^[-\w]{11}$/.test(id||'')?id:null;
  }catch{return null;}
 }
 function clearModal(){
  player.replaceChildren();document.documentElement.classList.remove('mv-modal-open');active=null;
  const previous=opener;opener=null;if(previous?.isConnected)previous.focus({preventScroll:true});
 }
 function show(info,link){
  if(!info||!/^[-\w]{11}$/.test(info.id)||typeof info.name!=='string')return false;
  if(dialog.open)return true;
  opener=link||null;title.textContent=info.name;
  title.classList.toggle('mv-title-ja',/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(info.name));
  youtube.href='https://www.youtube.com/watch?v='+info.id;
  try{dialog.showModal();}catch{opener=null;return false;}
  active=info;document.documentElement.classList.add('mv-modal-open');
  const iframe=document.createElement('iframe');iframe.title=info.name+' Music Video';
  iframe.src='https://www.youtube-nocookie.com/embed/'+info.id+'?autoplay=1&playsinline=1&rel=0';
  iframe.allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen';
  iframe.allowFullscreen=true;iframe.referrerPolicy='strict-origin-when-cross-origin';player.replaceChildren(iframe);closeButton.focus({preventScroll:true});return true;
 }
 function requestClose(){
  if(closing||!dialog.open)return;
  const tracked=!!active&&state().mvDialog?.token===active.token;
  closing=tracked;dialog.close();clearModal();
  if(tracked)history.back();
 }
 closeButton.addEventListener('click',requestClose);
 dialog.addEventListener('cancel',e=>{e.preventDefault();requestClose();});
 dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)requestClose();
 });
 window.addEventListener('popstate',()=>{
  closing=false;
  const info=state().mvDialog;
  if(dialog.open&&(!info||info.token!==active?.token)){dialog.close();clearModal();}
  if(info&&!dialog.open){const link=Array.from(document.querySelectorAll('a.mv-trigger,.home-release-links a,.detail-links a,a.track-mv')).find(a=>videoId(a)===info.id);show(info,link);}
 });
 // Reloading a modal entry should still permit Back to close it.
 const initial=state().mvDialog;if(initial)show(initial,null);
 document.addEventListener('click',event=>{
  const link=event.target.closest('a.mv-trigger,.home-release-links a,.detail-links a,a.track-mv');
  if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||closing)return;
  const id=videoId(link);if(!id)return;
  const name=link.dataset.title||link.closest('.tracklist li')?.querySelector('.track-name')?.textContent||document.querySelector('.detail-title')?.textContent||document.getElementById('latest')?.textContent||'Music Video';
  event.preventDefault();
  const info={id,name:name.trim(),token:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)};
  // One transient history entry per modal; the URL itself remains unchanged.
  if(!show(info,link)){location.href=link.href;return;}
  try{history.pushState({...state(),mvDialog:info},"");}catch{}
 });
})();
