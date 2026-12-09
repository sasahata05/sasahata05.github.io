(function newsInit(){
 const latest=document.getElementById("news-latest"),history=document.getElementById("news-history"),more=document.getElementById("more-news");if(!latest||!history||!more)return;
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
 function row(item){let url=null;try{const u=new URL(item.url,document.baseURI);if(item.url&&["http:","https:"].includes(u.protocol))url=u;}catch{}
 const node=el(url?"a":"div","news-row"+(url?"":" news-no-link"));if(url)node.href=url.href;
 const meta=el("span","news-meta"),date=el("time",null,item.date.replace(/-/g,"."));date.dateTime=item.date;meta.append(date,el("span","news-category",item.category));const arrow=el("span","arrow",url&&url.origin===location.origin?"→":"↗");arrow.setAttribute("aria-hidden","true");node.append(meta,el("span","news-text",item.title),arrow);return node;}
 fetch("news/data.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("news data");return r.json();}).then(data=>{if(!Array.isArray(data.items))throw Error("invalid news data");const items=data.items.filter(i=>/^\d{4}-\d{2}-\d{2}$/.test(i.date)&&i.date>="2026-01-01"&&i.title&&i.category).sort((a,b)=>b.date.localeCompare(a.date));latest.replaceChildren(...items.slice(0,3).map(row));history.replaceChildren(...items.slice(3).map(row));more.hidden=items.length<=3;if(!items.length)latest.append(el("p","news-message","新しいお知らせは決まり次第掲載します。"));}).catch(()=>{latest.replaceChildren(el("p","news-message","最新のお知らせは公式SNSをご確認ください。"));more.hidden=true;});
})();
