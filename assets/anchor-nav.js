/* In-page navigation and return-to-release-list behavior. */
(function(){
 "use strict";
 const home=!!document.querySelector("#music");
 const state=()=>history.state&&typeof history.state==="object"?history.state:{};
 const releasePath=/^\/releases\/(?!template\.html$)[a-z0-9-]+\.html$/;
 const plainClick=e=>!e.defaultPrevented&&e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey;
 const pendingKey="sasahata.release.return";
 const ids=["archive","more-news","more-videos","past-shows"];
 function remember(link,url){
  const item=link.closest(".record,.news-row,.home-release")||link;
  const links=Array.from(document.querySelectorAll("a[href]"));
  const index=links.indexOf(link);
  const saved={url:location.href,href:link.getAttribute("href"),index,offset:item.getBoundingClientRect().top,y:scrollY,open:ids.filter(id=>document.getElementById(id)?.open)};
  try{
   history.replaceState({...state(),releaseReturn:saved},"");
   sessionStorage.setItem(pendingKey,JSON.stringify({from:location.href,to:url.pathname,at:Date.now()}));
  }catch{}
 }
 if(!home){
  try{
   const raw=sessionStorage.getItem(pendingKey);
   sessionStorage.removeItem(pendingKey);
   if(raw){
    const p=JSON.parse(raw),ref=new URL(document.referrer);
    if(p.to===location.pathname&&Date.now()-p.at<60000&&ref.origin===location.origin&&["/","/index.html"].includes(ref.pathname)&&new URL(p.from).pathname===ref.pathname){
     history.replaceState({...state(),releaseFromHome:true},"");
    }
   }
  }catch{}
 }
 document.addEventListener("click",function(event){
  if(!plainClick(event))return;
  const link=event.target.closest("a[href]");
  if(!link||link.hasAttribute("download")||(link.target&&link.target!=="_self"))return;
  if(!home&&link.matches(".detail-page .back")&&state().releaseFromHome&&history.length>1){
   event.preventDefault();history.back();return;
  }
  const hash=link.getAttribute("href");
  if(home&&!hash.startsWith("#")){
   try{const url=new URL(link.href);if(url.origin===location.origin&&releasePath.test(url.pathname))remember(link,url);}catch{}
  }
  if(!hash.startsWith("#")||hash==="#")return;
  let id;try{id=decodeURIComponent(hash.slice(1));}catch{return;}
  const target=document.getElementById(id);
  if(!target)return;
  event.preventDefault();
  try{const s={...state()};delete s.releaseReturn;history.replaceState(s,"",hash);}catch{}
  if(target.tagName==="DETAILS")target.open=true;
  if(event.detail===0){
   const focusTarget=id==="top"?document.querySelector(".brand"):target.querySelector("h2,h1,summary")||target;
   if(focusTarget){if(!focusTarget.matches("a,button,summary,[tabindex]"))focusTarget.setAttribute("tabindex","-1");focusTarget.focus({preventScroll:true});}
  }
  if(id==="top")window.scrollTo({top:0});
  else target.scrollIntoView({block:"start"});
 });
 if(home){
  window.addEventListener("pageshow",function(event){
   const saved=state().releaseReturn;
   const backForward=performance.getEntriesByType("navigation")[0]?.type==="back_forward";
   if(!saved||(!event.persisted&&!backForward))return;
   for(const id of ids){const node=document.getElementById(id);if(node)node.open=saved.open.includes(id);}
   // Restore the card's visual position even if asynchronous NEWS/LIVE content changes height.
   let stopped=false,observer,timer;
   const stop=()=>{if(stopped)return;stopped=true;observer?.disconnect();clearTimeout(timer);for(const type of ["touchstart","wheel","pointerdown","keydown"])window.removeEventListener(type,stop);try{const s={...state()};delete s.releaseReturn;history.replaceState(s,"");}catch{}};
   const restore=()=>{
    if(stopped)return;
    const links=Array.from(document.querySelectorAll("a[href]"));
    const exact=links[saved.index];
    const link=exact?.getAttribute("href")===saved.href?exact:links.find(a=>a.getAttribute("href")===saved.href&&a.closest(".record,.news-row,.home-release"));
    const item=link?.closest(".record,.news-row,.home-release")||link;
    const y=item&&item.getClientRects().length?scrollY+item.getBoundingClientRect().top-saved.offset:saved.y;
    window.scrollTo({top:Math.max(0,y),behavior:"instant"});
   };
   if(event.persisted){stop();return;}
   for(const type of ["touchstart","wheel","pointerdown","keydown"])window.addEventListener(type,stop,{passive:true,once:true});
   requestAnimationFrame(restore);
   if("ResizeObserver" in window){observer=new ResizeObserver(restore);const main=document.querySelector("main");if(main)observer.observe(main);}
   timer=setTimeout(()=>{restore();stop();},1200);
  });
 }
})();
