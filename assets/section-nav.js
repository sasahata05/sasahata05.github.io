(function(){
"use strict";
const header=document.querySelector(".header");
const links=Array.from(document.querySelectorAll(".nav a[href^='#']"));
const sections=links.map(link=>document.getElementById(link.hash.slice(1)));
if(!header||sections.some(section=>!section))return;
let queued=false,active=-2;
function render(){
 queued=false;
 const headerHeight=Math.ceil(header.getBoundingClientRect().height);
 document.documentElement.style.setProperty("--header-offset",headerHeight+"px");
 const marker=headerHeight+Math.min(100,window.innerHeight*.14);
 let next=-1;
 sections.forEach((section,i)=>{if(section.getBoundingClientRect().top<=marker)next=i;});
 const root=document.documentElement;
 if(window.scrollY>0&&window.scrollY+window.innerHeight>=root.scrollHeight-4)next=sections.length-1;
 if(next!==active){links.forEach((link,i)=>{if(i===next)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");});active=next;}
}
function schedule(){if(!queued){queued=true;requestAnimationFrame(render);}}
window.addEventListener("scroll",schedule,{passive:true});
window.addEventListener("resize",schedule,{passive:true});
window.addEventListener("hashchange",schedule);
window.addEventListener("load",schedule);
if("ResizeObserver" in window){const observer=new ResizeObserver(schedule);observer.observe(header);const main=document.querySelector("main");if(main)observer.observe(main);}
render();
})();
