(function liveInit(){
 const upcoming=document.getElementById("live-upcoming"),history=document.getElementById("live-history"),dialog=document.getElementById("live-flyer-dialog"),full=document.getElementById("live-flyer-full");
 if(!upcoming||!history)return;
 const social=document.getElementById("live-social");
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
 const dateText=s=>s.replace(/-/g,".");
 const dateNode=(date,cls)=>{const n=el("time",cls,dateText(date));n.dateTime=date;return n;};
 const safeUrl=(value,flyer=false)=>{try{const u=new URL(value,document.baseURI);return (flyer?["https:","http:"]:["https:","http:","mailto:"]).includes(u.protocol)?u.href:null;}catch{return null;}};
 const todayJST=()=>{const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());const get=t=>parts.find(p=>p.type===t).value;return `${get("year")}-${get("month")}-${get("day")}`;};
 const optional=(parent,tag,cls,value)=>{if(value)parent.append(el(tag,cls,value));};
 function upcomingCard(show){
  const card=el("article","live-event"),body=el("div","live-event-body");
  const src=show.flyer?.src?safeUrl(show.flyer.src,true):null;
  if(src){card.classList.add("has-flyer");const a=el("a","live-flyer-link");a.href=src;a.dataset.flyer=src;const img=el("img");img.src=src;img.alt=show.flyer.alt||show.title+" フライヤー";img.loading="lazy";a.append(img,el("span",null,"フライヤーを拡大 ↗"));card.append(a);}
  body.append(dateNode(show.date,"live-event-date"),el("h3",null,show.title));optional(body,"p","live-event-sub",show.subtitle);body.append(el("p","live-event-venue","at "+show.venue));optional(body,"p","live-event-note",show.note);
  const dl=el("dl","live-event-details");
  for(const [label,value] of [["OPEN / START",[show.open,show.start].filter(Boolean).join(" / ")],["出演時間",show.performance],["TICKET",show.price],["ACT",Array.isArray(show.acts)?show.acts.join(" / "):show.acts]])if(value){dl.append(el("dt",null,label),el("dd",null,value));}
  if(dl.children.length)body.append(dl);
  for(const t of show.tickets||[]){const url=t.url?safeUrl(t.url):null;if(!url)continue;const a=el("a","live-ticket");a.href=url;a.append(el("span",null,t.label||"TICKET RESERVATION"),el("span",null,"↗"));body.append(a);}
  card.append(body);return card;
 }
 function render(shows){
  const today=todayJST(),past=shows.filter(s=>(s.endDate||s.date)<today).sort((a,b)=>b.date.localeCompare(a.date)),next=shows.filter(s=>(s.endDate||s.date)>=today).sort((a,b)=>a.date.localeCompare(b.date));
  upcoming.replaceChildren(el("p","micro live-kicker","Upcoming shows"));
  if(social)social.hidden=next.length>0;
  if(next.length)next.forEach(s=>upcoming.append(upcomingCard(s)));else upcoming.append(el("p","live-empty","Coming soon..."));
  history.replaceChildren();
  const years=[...new Set(past.map(s=>s.date.slice(0,4)))];
  if(!years.length)history.append(el("p","live-empty","出演履歴は準備中です。"));
  years.forEach((year,i)=>{const group=el("details","live-year");group.open=i===0;group.append(el("summary",null,year));const list=el("ul","live-history-list");past.filter(s=>s.date.startsWith(year+"-")).forEach(s=>{const row=el("li","live-history-row"),desc=el("div");desc.append(el("h4",null,s.title));optional(desc,"p",null,s.subtitle);optional(desc,"p",null,s.note);desc.append(el("p","live-history-venue",s.venue));row.append(dateNode(s.date),desc);list.append(row);});group.append(list);history.append(group);});
 }
 let opener=null;
 upcoming.addEventListener("click",event=>{const a=event.target.closest("a[data-flyer]");if(!a||!dialog||typeof dialog.showModal!=="function"||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();opener=a;full.src=a.dataset.flyer;full.alt=a.querySelector("img")?.alt||"公演フライヤー";dialog.showModal();});
 if(dialog){dialog.querySelector("button").addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});dialog.addEventListener("close",()=>{full.removeAttribute("src");opener?.focus();opener=null;});}
 fetch("live/data.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("live data");return r.json();}).then(data=>{if(!Array.isArray(data.shows)||data.shows.some(s=>!/^\d{4}-\d{2}-\d{2}$/.test(s.date)||!s.title||!s.venue))throw Error("invalid live data");render(data.shows);let previous=todayJST();document.addEventListener("visibilitychange",()=>{const current=todayJST();if(!document.hidden&&current!==previous){previous=current;render(data.shows);}});}).catch(()=>{if(social)social.hidden=false;upcoming.replaceChildren(el("p","micro live-kicker","Upcoming shows"),el("p","live-empty","ライブ情報を取得できませんでした。最新情報は公式SNSでご確認ください。"));history.replaceChildren(el("p","live-loading","出演履歴を取得できませんでした。"));});
})();
