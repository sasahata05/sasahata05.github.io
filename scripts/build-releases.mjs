import {readFileSync,writeFileSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const data=JSON.parse(readFileSync(new URL('releases/data.json',root),'utf8'));
const template=readFileSync(new URL('releases/template.html',root),'utf8');
function render(d,t){
const e=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const icons={
"Spotify":'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1DB954"/><path d="M5.5 9.1Q12 5.8 19 10M6.6 12.5Q12.3 9.9 17.8 13.6M7.8 15.8Q12 14 16.7 17" stroke="#121212" stroke-width="1.65" stroke-linecap="round" fill="none"/></svg>',
"Apple Music":'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="5" fill="#FA3354"/><path d="M10 16V7.5l8-1.7v9.1M10 8.7l8-1.7" stroke="#fff" fill="none" stroke-width="1.5" stroke-linejoin="round"/><ellipse cx="7.7" cy="16.4" rx="2.7" ry="2" fill="#fff" transform="rotate(-20 7.7 16.4)"/><ellipse cx="15.7" cy="14.8" rx="2.7" ry="2" fill="#fff" transform="rotate(-20 15.7 14.8)"/></svg>',
"Other Streaming Services":'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14v-2a9 9 0 0 1 18 0v2M3 13h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm18 0h-3a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2z"/></svg>',
"Music Video":'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="4" width="22" height="16" rx="4" fill="#FF0000"/><path d="m10 8 6 4-6 4z" fill="#fff"/></svg>'
};
const v={TITLE:e(d.name),SLUG:e(d.slug),SIZE:e(d.size),DATE:e(d.date),DESCRIPTION:e(d.about.replace(/\s+/g," ")),ABOUT:e(d.about),LYRICS:e(d.lyrics),CREDITS:d.credits.map(c=>`<li>${e(c)}</li>`).join(""),LINKS:Object.entries(d.links).map(([k,u])=>`<a href="${e(u)}"><span class="service-label">${icons[k]||""}${e(k)}</span><span aria-hidden="true">↗</span></a>`).join("")};return t.replace(/__([A-Z]+)__/g,(_,k)=>v[k])}
for(const d of data)writeFileSync(new URL('releases/'+d.slug+'.html',root),render(d,template));
