/* Scroll within a document without creating a browser history entry. */
(function(){
 "use strict";
 document.addEventListener("click",function(event){
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const link=event.target.closest('a[href^="#"]');
  if(!link||link.hasAttribute("download")||(link.target&&link.target!=="_self"))return;
  const hash=link.getAttribute("href");
  if(!hash||hash==="#")return;
  let id;try{id=decodeURIComponent(hash.slice(1));}catch{return;}
  const target=document.getElementById(id);
  if(!target)return;
  event.preventDefault();
  // Preserve direct-link URLs and the existing history state.
  try{history.replaceState(history.state,"",hash);}catch{}
  if(target.tagName==="DETAILS")target.open=true;
  if(id==="top")window.scrollTo({top:0});
  else target.scrollIntoView({block:"start"});
 });
})();
