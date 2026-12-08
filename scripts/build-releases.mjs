import {readFileSync,writeFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const data=JSON.parse(readFileSync(new URL('releases/data.json',root),'utf8'));
const template=readFileSync(new URL('releases/template.html',root),'utf8');
function render(d,t){const e=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");const v={TITLE:e(d.name),SLUG:e(d.slug),SIZE:e(d.size),DATE:e(d.date),DESCRIPTION:e(d.about.replace(/\s+/g," ")),ABOUT:e(d.about),LYRICS:e(d.lyrics),CREDITS:d.credits.map(c=>`<li>${e(c)}</li>`).join(""),LINKS:Object.entries(d.links).map(([k,u])=>`<a href="${e(u)}">${e(k)} <span aria-hidden="true">↗</span></a>`).join("")};return t.replace(/__([A-Z]+)__/g,(_,k)=>v[k])}
for(const d of data)writeFileSync(new URL('releases/'+d.slug+'.html',root),render(d,template));
