{
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const kr=n=>Math.round(n).toLocaleString('nb-NO')+' kr';
const G=[['jente','Jente'],['gutt','Gutt'],['any','Spiller ingen rolle']];
const B=[['0-200','Under 200 kr',0,200],['200-500','200–500 kr',200,500],['500-1000','500–1 000 kr',500,1000],['1000+','Over 1 000 kr',1000,1e9],['all','Spiller ingen rolle',0,1e9]];
const AGES=[...Array(18).keys()];
const O=[['jul','Jul'],['bursdag','Bursdag'],['annet','Bare fordi']];
const RL=[['forelder','Forelder'],['besteforelder','Besteforelder'],['tante','Tante eller onkel'],['venn','Klassekamerat eller venn']];
const S={w:'',g:'any',a:5,b:'all',c:'',t:[],n:36,o:'',r:'',max:2100};
// relation: a classmate's party gift stays cheap and simple; grandparents often give experiences, books or a bigger gift
function relW(i,prods){const r=S.r,mp=Math.min(...prods.flatMap(p=>p.offers.map(o=>o.price)),1e9);
  if(r=='venn'){if(['opplevelse','gavekort','klær'].includes(i.kind))return .4;return mp<=300?1.25:mp<=400?1:.3}
  if(r=='besteforelder')return i.kind=='opplevelse'?1.3:i.kind=='bok'?1.15:mp<1e9&&mp>=500?1.1:1;
  if(r=='tante')return tr(i)>=4?1.1:1;
  return 1}
let D=null;
// Background scene: changes with the season / next gift occasion (?scene=jul|standard|hjerte|konfirmasjon to preview)
(()=>{const el=$('scene');if(!el)return;
 const now=new Date(),m=now.getMonth()+1,d=now.getDate(),q=new URLSearchParams(location.search).get('scene');
 const scene=q||((m==11&&d>=15)||m==12&&d<=26?'jul':(m==2&&d<=12)||(m==11&&d<=10)?'hjerte':(m==4&&d>=15)||m==5||(m==6&&d<=10)?'konfirmasjon':'standard');
 const gift=(x,y,w,h,del)=>{const lh=Math.max(8,h*.22),cx=x+w/2,b=w*.22;
  return `<path class="ln" pathLength="1" d="M${x+3} ${y}V${y+h}H${x+w-3}V${y}"/><path class="ln rb" pathLength="1" d="M${cx} ${y}V${y+h}"/>
  <g class="lid" style="--d:${del}s;transform-origin:${cx}px ${y}px"><path class="ln" pathLength="1" d="M${x-3} ${y-lh}H${x+w+3}V${y}H${x-3}Z"/><path class="ln rb" pathLength="1" d="M${cx} ${y-lh}V${y}"/>
  <path class="ln rb" pathLength="1" d="M${cx} ${y-lh}C${cx-b} ${y-lh-b*1.3} ${cx-b*1.5} ${y-lh-b*.2} ${cx} ${y-lh}C${cx+b} ${y-lh-b*1.3} ${cx+b*1.5} ${y-lh-b*.2} ${cx} ${y-lh}Z"/></g>`};
 const star=(x,y,r,del)=>`<path class="sp" style="--d:${del}s" d="M${x} ${y-r}l${r*.35} ${r*.65} ${r*.65} ${r*.35}-${r*.65} ${r*.35}-${r*.35} ${r*.65}-${r*.35}-${r*.65}-${r*.65}-${r*.35} ${r*.65}-${r*.35}z"/>`;
 let h='';
 if(scene=='jul'){
  h+=`<path class="ln" pathLength="1" d="M260 40L205 110H232L180 180H214L150 260H370L306 180H340L288 110H315Z"/><path class="ln" pathLength="1" d="M248 260V290H272V260"/>`;
  h+=star(260,30,16,1.6)+star(222,150,6,2.6)+star(300,205,6,3.4)+star(250,120,5,4.2);
  h+=gift(120,262,60,74,1.8)+gift(186,292,44,44,2.9)+gift(290,286,52,50,3.8)+gift(350,270,64,66,2.3)+gift(60,296,46,40,4.5)+gift(422,300,40,36,3.2);
 }else if(scene=='hjerte'){
  h+=`<path class="ln rb" pathLength="1" d="M260 150C220 110 170 140 200 190L260 240L320 190C350 140 300 110 260 150Z"/>`;
  h+=gift(110,260,64,76,1.8)+gift(190,286,48,50,2.9)+gift(300,280,56,56,3.8)+gift(370,262,62,74,2.3)+star(160,120,10,2)+star(380,110,8,3);
 }else{
  if(scene=='konfirmasjon')h+=`<path class="ln" pathLength="1" d="M40 60Q260 140 480 60"/>`+[0,1,2,3,4,5,6].map(i=>{const x=80+i*60,t=(x-40)/440,y=60+160*t*(1-t);return `<path class="ln rb" pathLength="1" d="M${x-10} ${y}L${x} ${y+24}L${x+10} ${y+1}Z"/>`}).join('');
  h+=gift(90,250,74,86,1.8)+gift(176,286,52,50,2.9)+gift(240,230,90,106,3.8)+gift(342,276,60,60,2.3)+gift(414,298,44,38,4.5);
  h+=star(150,170,12,2)+star(300,160,9,3)+star(420,220,7,4);
 }
 el.innerHTML=h;el.dataset.scene=scene;
})();

const WHY={'Stor trend':'Ligger høyt på flere norske bestselgerlister og internasjonale trendlister for denne alderen akkurat nå.','Populært nå':'Dukker opp på flere trendlister og bestselgerlister for denne alderen nå.','Mest populær':'Den varianten som selger best hos norske butikker for denne idéen.','Rimeligst':'Billigste variant vi fant som fortsatt er et godt kjøp.','Mer påkostet':'Dyrere variant med mer innhold eller bedre kvalitet.'};
const chip=(t,w,c='')=>`<button type="button" class="ci ${c}" data-w="${esc(w||'')}">${esc(t)}</button>`;
const shortAge=a=>a.replace(/^Anbefalt alder:\s*/i,'').replace(/^fra /i,'Fra ');
const ROLE={hoved:'Mest populær',alternativ:'Alternativ',budsjett:'Rimeligst',premium:'Mer påkostet'};
function load(){
  try{const h=location.hash.slice(1).match(/^(jente|gutt|barn)-(\d+)$/);if(h){S.g=h[1]=='barn'?'any':h[1];S.a=Math.min(17,+h[2])}}catch(e){}
}
function chips(el,list,key,fmt){
  $(el).innerHTML=list.map(x=>{const v=Array.isArray(x)?x[0]:x;return `<button type="button" data-v="${v}" aria-pressed="${String(S[key])===String(v)}">${esc(fmt?fmt(x):x[1])}</button>`}).join('');
}
const tr=i=>S.g=='any'?Math.max(i.trend.jente||0,i.trend.gutt||0):(i.trend[S.g]||2);
function fitOf(i,g,a){
  const f=r=>!r?0:(a+0.5>=r[0]&&a<=r[1])?1:(a+1.5>=r[0]&&a<=r[1]+1)?0.5:0;
  return g=='any'?Math.max(f(i.fit.jente),f(i.fit.gutt)):f(i.fit[g]);
}
// within the core range, ideas centred on this age rank higher than wide ones that only touch it
function ageW(i,g,a){const rs=g=='any'?[i.fit.jente,i.fit.gutt].filter(Boolean):[i.fit[g]].filter(Boolean);
  return Math.max(...rs.map(r=>{if(r[1]>=99)return 0.8;const hi=Math.min(r[1],17),mid=(r[0]+hi)/2,half=(hi-r[0])/2;return 1-0.4*Math.min(1,Math.abs(a-mid)/(half+0.5))}))}
function ageTxt(r){const y=x=>x<1?(x==0?'0':Math.round(x*12)+' mnd'):String(Math.floor(x));return r[1]>=99?`${y(r[0])}+ år`:`${y(r[0])}–${Math.ceil(r[1])} år`}
function ytOf(i){const gm=g=>g=='any'||S.g=='any'||g==S.g;
  const v=(i.yt||[]).filter(x=>gm(x[0])&&(x[1]<0||x[1]==S.a)).sort((x,y)=>y[2]-x[2]);
  const c=(i.ytc||[]).filter(x=>gm(x[0])&&x[1]<=S.a&&S.a<=x[2]).sort((x,y)=>y[4]-x[4]);
  return {n:v.reduce((s,x)=>s+x[2],0),v:v[0],c};}
const UI='a';document.documentElement.classList.add('ui-a');
const RES='1';document.documentElement.classList.add('cn');document.documentElement.classList.add('res-'+RES);
function selHtml(){const o=(l,v)=>l.map(x=>`<option value="${x[0]}"${String(v)===String(x[0])?' selected':''}>${esc(x[1])}</option>`).join('');
  const gs=`<select data-k="g" aria-label="Gaven er til">${o([['jente','en jente'],['gutt','en gutt'],['any','et barn']],S.g)}</select>`,
    as=`<select data-k="a" aria-label="Alder">${o(AGES.map(a=>[a,a==0?'under 1':String(a)]),S.a)}</select>`,
    bs=`<select data-k="b" aria-label="Budsjett">${o(B.map(x=>[x[0],x[0]=='all'?'fritt budsjett':'budsjett '+x[1].toLowerCase()]),S.b)}</select>`;
  if(UI=='b')return `Jeg leter etter en gave til ${gs} på ${as} år, med ${bs}.`;
  return `<label>Til${gs}</label><label>Alder${as}</label><label>Budsjett${bs}</label>`}
function render(){
  if(UI=='b'||UI=='c')$('sel').innerHTML=selHtml();
  chips('g',G,'g');chips('a',AGES,'a',a=>a==0?'0 år':a+' år');chips('b',B,'b');chips('o',O,'o');chips('r',RL,'r');
  if(!D)return;
  const {lo,hi,ints,rows,cats,T}=compute();
  $('bud').value=S.max;$('budv').textContent=hi>=1e9?'· ingen grense':'· opptil '+kr(hi);
  $('t').innerHTML=[['','Vet ikke']].concat(ints.map(t=>[t,D.ints[t]])).map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${v?S.t.includes(v):!S.t.length}">${esc(l)}</button>`).join('');
  $('cats').innerHTML=[['','Alle kategorier']].concat(cats.map(c=>[c.slug,c.label])).map(([v,l])=>`<button type="button" data-v="${v}" aria-pressed="${S.c===v}">${esc(l)}</button>`).join('');
  const who=S.g=='jente'?'jente':S.g=='gutt'?'gutt':S.a>=13?'ungdom':'barn';
  $('rtitle').textContent=`${S.o=='jul'?'Julegaver':S.o=='bursdag'?'Bursdagsgaver':'Gaveidéer'} til ${who} ${S.a} år`+(S.r=='venn'?' fra en venn':S.r=='besteforelder'?' fra besteforeldre':'')+(S.w?` · «${S.w}»`:'')+(S.t.length?` som liker ${S.t.map(t=>D.ints[t]).join(', ').replace(/, ([^,]*)$/,' og $1')}`:'');
  $('count').innerHTML=`<b>${rows.filter(r=>r.f==1).length}</b> idéer treffer midt i blinken${rows.some(r=>r.f<1)?`, ${rows.filter(r=>r.f<1).length} til er verdt å se på`:''}`;
  const wt=S.w?`<article class="card tile wsrch"><div class="body"><p class="lab">Ønskeord</p><h3>Søk etter «${esc(S.w)}» i butikkene</h3><p class="why">${T.length?'Vi fant idéer med ordet under. Butikkene kan ha mer:':'Vi har ingen idéer med dette ordet ennå. Butikkene kan ha det:'}</p><div class="wl">${WSHOPS.map(([n,u])=>`<a class="go" href="${esc(u+encodeURIComponent(S.w))}" rel="nofollow noopener" target="_blank">${esc(n)}</a>`).join('')}</div></div></article>`:'';
  $('grid').innerHTML=wt+(T.length?(RES=='3'?rows3(T.slice(0,S.n)):T.slice(0,S.n).map(x=>x.h).join('')):(S.w?'':'<div class="empty">Ingen idéer her. Prøv et annet budsjett, interesse eller kategori.</div>'));
  $('more').hidden=T.length<=S.n;
}
// The shop's own age label wins: under 3 nothing marked 3+ (small parts), otherwise at most one year above the child
const minAge=s=>{const m=/(\d+)\s*(år|mnd|måned)/i.exec(s||'');return m?(/mnd|måned/i.test(m[2])?+m[1]/12:+m[1]):null};
const TODDLER=/\b(bluey|frozen|paw patrol|peppa|gurli gris|disney cars|lynet mcqueen|gabby|spidey|cocomelon|babblarna|bing|pippi|thomas|duplo|minnie|mickey|my little pony|barbapapa|fireman sam|brannmann sam)\b/i;
const prodAgeOK=(p,a)=>{if(a>=10&&TODDLER.test(p.name))return false;if(p.amax!=null&&a>p.amax)return false;const m=minAge(p.age);return m==null||(m<=a+1&&(a>=3||m<3))};
// wish word ("Liverpool"): matched in idea texts and product names, accents and case ignored
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
const wIdeaOf=i=>{const w=norm(S.w);return !w||norm([i.title,i.summary,i.why,...i.ints.map(t=>(D.ints||{})[t]||t),...(i.subs||[]).map(x=>x.t)].join(' ')).includes(w)};
const WSHOPS=[['Jollyroom','https://www.jollyroom.no/search?text='],['Lekekassen','https://lekekassen.no/catalogsearch/result/?q='],['Sprell','https://www.sprell.no/search?q='],['Elkjøp','https://www.elkjop.no/search?q='],['XXL','https://www.xxl.no/search?query=']];
// Categories that only make sense for some ages (years, inclusive)
const CAT_AGE={baby:[0,2]};
// The whole result for the current choices S, without touching the page (also used by tools/picker_guard.js)
function compute(){
  let lo=0,hi=S.max>=2100?1e9:S.max;if(S.r=='venn'&&hi>=1e9)hi=400;
  // 13+: no shop bestseller lists cover teens yet, so trend research carries the shop-popularity weight too
  const maxPop=Math.max(...D.ideas.map(i=>i.pop))||1;
  const L=D.ideas.map(i=>({i,f:fitOf(i,S.g,S.a)})).filter(x=>x.f>0);
  // interests that matter for this age and gender, most common first
  const FR=['fortnite','minecraft','pokemon','roblox','kpop','fotball','lego','squishmallows','stitch','hest','mario','harry-potter','bluey','paw-patrol','gabby','gaming','slim-fidget','dino','superhelter','sminke-hud','mote-stil','trening','foto','musikk','padel','smykker'];
  const cnt={};L.filter(x=>x.f==1).forEach(x=>x.i.ints.forEach(t=>cnt[t]=(cnt[t]||0)+tr(x.i)*(FR.includes(t)?3:1)));
  const ints=Object.keys(cnt).filter(t=>D.ints[t]).sort((x,y)=>cnt[y]-cnt[x]).slice(0,16);
  S.t=S.t.filter(t=>ints.includes(t));
  const catOK=c=>!CAT_AGE[c]||(S.a>=CAT_AGE[c][0]&&S.a<=CAT_AGE[c][1]);
  if(S.c&&!catOK(S.c))S.c='';
  const w=norm(S.w),wIdea=i=>!w||norm([i.title,i.summary,i.why,...i.ints.map(t=>D.ints[t]||t),...(i.subs||[]).map(x=>x.t)].join(' ')).includes(w);
  const all=L.filter(x=>(!S.t.length||S.t.some(t=>x.i.ints.includes(t)))&&(!w||wIdea(x.i)||x.i.products.some(p=>norm(p.name).includes(w)))).map(({i,f})=>{
    const hit=S.t.filter(t=>i.ints.includes(t));
    const prods=i.products.filter(p=>prodAgeOK(p,S.a)&&p.offers.some(o=>o.price>=lo&&o.price<=hi));
    if(hi<1e9&&!prods.length&&i.products.length)return null;
    const nsrc=i.src.filter(s=>s.k!='bestseller').length;
    return {i,prods,f,hit,score:relW(i,i.products)*(1+0.6*Math.max(0,hit.length-1))*f*ageW(i,S.g,S.a)*((S.a>=13?0.65:0.45)*tr(i)/5+0.2*Math.min(1,nsrc/3)+0.15*Math.min(1,(ytOf(i).n+3*ytOf(i).c.length)/10)+(S.a>=13?0:0.2)*Math.sqrt(i.pop/maxPop))};
  }).filter(Boolean).sort((x,y)=>y.score-x.score);
  // a category button only shows when choosing it gives tiles (and the category fits the age)
  const Tall=tiles(all,lo,hi),present=new Set(Tall.flatMap(x=>x.i.cats));
  const cats=D.cats.filter(c=>present.has(c.slug)&&catOK(c.slug));
  const rows=S.c?all.filter(r=>r.i.cats.includes(S.c)):all;
  const T=S.c?tiles(rows,lo,hi):Tall;
  return {lo,hi,ints,rows,cats,T};
}
function ytl(i){const y=ytOf(i);if(!y.n&&!y.c.length)return'';const p=[];
  if(y.n)p.push(`nevnt i <a href="${esc(y.v[3])}" rel="noopener" target="_blank" title="${esc(y.v[4])}">${y.n} gavevideo${y.n>1?'er':''}</a>`);
  if(y.c.length)p.push(`snakket om hos ${y.c.slice(0,3).map(x=>`<a href="${esc(x[5])}" rel="noopener" target="_blank">${esc(x[3].replace(/^The Official (.+?) YouTube channel$/,'$1').split(' - ')[0])}</a>`).join(', ')}`);
  return `<p class="yt">▶ YouTube: ${p.join(' · ')}</p>`}
// PEGI: one step above the child's age is fine (many 9-year-olds play PEGI 12), ranked a little lower; 18 only from 16
const pegiMax=a=>[3,7,12,16,18].find(t=>t>a)??18;
function subsFor(i){
  const g=S.g,a=S.a,core=x=>{const rs=g=='any'?[x.fit.jente,x.fit.gutt].filter(Boolean):[x.fit[g]].filter(Boolean);return rs.some(r=>a>=r[0]&&a<=r[1])?1:rs.some(r=>a>=r[0]-1&&a<=r[1]+1)?.5:0};
  const st=x=>g=='any'?Math.max(x.trend.jente,x.trend.gutt):x.trend[g];
  return i.subs.filter(x=>x.pegi<=pegiMax(a)).map(x=>({x,f:core(x)*(x.pegi>Math.max(a,3)?0.8:1)})).filter(y=>y.f>0).sort((p,q)=>q.f*st(q.x)-p.f*st(p.x)).map(y=>y.x)}
// One hit, one tile: each product (or sub-idea) of an idea gets its own tile, max 8 per idea.
// Tiles from the same idea lose a little score each, so the top of the list stays varied.
// "Traff / bommet": counted as GoatCounter events once the counter script is on the page; remembered locally so each idea is voted once
function fbk(i){return '';const v=(()=>{try{return localStorage.getItem('fb:'+i.slug)}catch(e){return null}})();
  return `<div class="fb" data-s="${esc(i.slug)}">${v?'<small>Takk for svaret!</small>':'<small>Treffer idéen?</small><button type="button" data-f="traff" aria-label="Traff" title="Traff">👍</button><button type="button" data-f="bom" aria-label="Bommet" title="Bommet">👎</button>'}</div>`}
// variant 3: one row per idea (title, why, vote) with that idea's products side by side
function rows3(T){const by=new Map();T.forEach(x=>{if(!by.has(x.i.slug))by.set(x.i.slug,[]);by.get(x.i.slug).push(x)});
  return [...by.values()].map(g=>{const i=g[0].i;return `<section class="irow"><div class="ihead"><h3>${esc(i.title)}</h3><p>${esc(i.why)}</p>${fbk(i)}</div><div class="istrip">${g.sort((a,b)=>a.k-b.k).map(x=>x.h).join('')}</div></section>`}).join('')}
function tiles(rows,lo,hi){const out=[];
  const seenP=new Set();
  rows.forEach(r=>{const i=r.i,hot=tr(i)>=5?'Stor trend':tr(i)>=4?'Populært nå':'';
    const lab=`<p class="lab">${esc(i.title)}${S.t.length>1&&r.hit.length?' · '+r.hit.map(t=>esc(D.ints[t])).join(' + '):''}</p>`;
    const edge=r.f<1?' edge':'',yt=ytOf(i),ytn=yt.n+yt.c.length;
    const push=(k,h,p,o)=>out.push({s:r.score*Math.pow(0.82,k)*(S.w&&p&&norm(p.name).includes(norm(S.w))?100:1),h,i,k,f:r.f,p,o});
    if(i.subs&&i.subs.length){
      const sb=subsFor(i).filter(x=>(!x.o||x.o.price>=lo&&x.o.price<=hi)&&!seenP.has(x.t)).slice(0,8);sb.forEach(x=>seenP.add(x.t));sb.forEach((x,k)=>{const o=x.o;push(k,`<article class="card tile${edge}"><div class="img">${o&&o.img?`<img src="${esc(o.img)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<span class="ph game">${esc(x.t)}</span>`}${k==0&&hot?`<span class="badge">${hot}</span>`:''}</div>
      <div class="body">${lab}<h3>${esc(x.t)}</h3><div class="tags">${x.pegi?chip('PEGI '+x.pegi,'Aldersgrense fra PEGI, den europeiske aldersmerkingen for spill: passer fra '+x.pegi+' år.','pegi'):''}</div><p class="why">${esc(x.why)}</p>
      <div class="buy">${o?`<span><b>${kr(o.price)}</b><small>${esc(o.shop)}${o.ad?'<i class=\"adl\"> · Annonselenke</i>':''}<i class=\"dt\"> · sjekket ${esc(o.date.split('-').reverse().slice(0,2).join('.'))}</i></small></span><a class="go" href="${esc(o.url)}" rel="nofollow sponsored noopener" target="_blank">Til butikk</a>`:`<span></span><a class="go" href="${esc(x.q)}" rel="nofollow noopener" target="_blank">Finn pris</a>`}</div></div></article>`,{name:x.t,sub:x},o)});
      if(i.slug=='switch-spill')push(8,`<article class="card tile tipt"><div class="body"><p class="lab">Switch-spill</p><h3>Usikker på spillet?</h3><p class="why" style="-webkit-line-clamp:8">Switch 2-spill virker ikke på den gamle Switch. Vet du ikke hva de har, eller om de har spillet fra før, er et gavekort til Nintendo eShop et trygt valg.</p></div></article>`);
      return}
    const wOnlyP=!!norm(S.w)&&(!wIdeaOf(i)||i.products.some(p=>norm(p.name).includes(norm(S.w))));const ps0=i.products.filter(p=>(!wOnlyP||norm(p.name).includes(norm(S.w)))&&prodAgeOK(p,S.a)&&p.offers.some(o=>o.price>=lo&&o.price<=hi)),ps=ps0.filter(p=>!seenP.has(p.name)).slice(0,8);ps.forEach(p=>seenP.add(p.name));if(ps0.length&&!ps.length)return;if(wOnlyP&&!ps.length)return;
    if(!ps.length){push(0,`<article class="card tile${edge}"><div class="img"><span class="ph">${esc(i.title[0])}</span>${hot?`<span class="badge">${hot}</span>`:''}</div>
      <div class="body"><p class="lab">Idé</p><h3>${esc(i.title)}</h3><div class="meta"></div><p class="why">${esc(i.why)}</p><div class="nopr">Ingen pris hos oss ennå.${i.search.length>1?' Også: '+i.search.slice(1,3).map(([n,u])=>`<a href="${esc(u)}" rel="nofollow noopener" target="_blank">${esc(n)}</a>`).join(', '):''}</div><div class="buy"><span></span><a class="go" href="${esc(i.search[0][1])}" rel="nofollow noopener" target="_blank">Søk hos ${esc(i.search[0][0])}</a></div>${fbk(i)}</div></article>`);return}
    ps.forEach((p,k)=>{const o=p.offers.filter(o=>o.price>=lo&&o.price<=hi).sort((x,y)=>x.price-y.price)[0]||p.offers[0];const im=p.offers.find(x=>x.img)?.img;
      push(k,`<article class="card tile${edge}"><div class="img">${im?`<img src="${esc(im)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<span class="ph">${esc(i.title[0])}</span>`}${k==0&&hot?`<span class="badge">${hot}</span>`:''}</div>
      <div class="body">${lab}<h3>${esc(p.name)}</h3><div class="meta">${k==0&&hot?chip(hot,WHY[hot],'hotc'+(hot=='Stor trend'?' big':'')):''}${p.age?chip(shortAge(p.age),'Produsentens anbefalte alder: '+p.age.replace(/^Anbefalt alder:\s*/i,'')+'.'):''}${p.rank&&ROLE[p.role]&&p.role!='alternativ'?chip(ROLE[p.role],WHY[ROLE[p.role]]):''}${k==0&&ytn?chip('▶ '+ytn+' på YouTube','Nevnt i '+ytn+' gavevideoer og barne- og ungdomskanaler på YouTube det siste året.'):''}</div>
      ${k==0?`<p class="why">${esc(i.why)}</p>`:''}
      <div class="buy"><span><b>${kr(o.price)}</b><small>${esc(o.shop)}${o.ad?'<i class=\"adl\"> · Annonselenke</i>':''}<i class=\"dt\"> · sjekket ${esc(o.date.split('-').reverse().slice(0,2).join('.'))}</i></small></span><a class="go" href="${esc(o.url)}" rel="nofollow sponsored noopener" target="_blank">Til butikk</a></div>${k==0?fbk(i):''}</div></article>`,p,o)})});
  return out.sort((x,y)=>y.s-x.s)}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-v]');if(b){const k=b.parentElement.id=='cats'?'c':b.parentElement.id;if(k=='t'){const v=b.dataset.v;S.t=!v?[]:S.t.includes(v)?S.t.filter(x=>x!=v):[...S.t,v]}else if(k=='o'||k=='r')S[k]=S[k]==b.dataset.v?'':b.dataset.v;else S[k]=k=='a'?+b.dataset.v:b.dataset.v;if(k=='g'||k=='a')S.c='';S.n=36;
    if(k=='g'||k=='a'){try{history.replaceState(null,'','#'+(S.g=='any'?'barn':S.g)+'-'+S.a)}catch(_){}}
    render();return}
  const ci=e.target.closest&&e.target.closest('.ci');const pop=document.getElementById('pop');
  if(ci&&ci.dataset.w){pop.textContent=ci.dataset.w;pop.hidden=false;const r=ci.getBoundingClientRect();pop.style.top=(scrollY+r.bottom+6)+'px';pop.style.left=Math.max(8,Math.min(scrollX+r.left,scrollX+innerWidth-pop.offsetWidth-8))+'px';e.preventDefault();return}else if(pop)pop.hidden=true;
  if(e.target.id=='more'){S.n+=36;render()}
  if(e.target.id=='seego'){document.getElementById('rtitle').scrollIntoView({behavior:'smooth'})}
  const f=e.target.closest('.fb button[data-f]');if(f){const box=f.parentElement,sl=box.dataset.s;
    try{localStorage.setItem('fb:'+sl,f.dataset.f)}catch(_){}
    try{window.goatcounter&&window.goatcounter.count({path:'ev:'+location.host+'/fb/'+f.dataset.f+'/'+sl+'/'+(S.g=='any'?'barn':S.g)+'-'+S.a,title:f.dataset.f,event:true})}catch(_){}
    box.innerHTML='<small>Takk for svaret!</small>'}
});
let wT=0;document.addEventListener('input',e=>{if(e.target.id=='bud'){S.max=+e.target.value;S.n=36;render()}
  if(e.target.id=='w'){clearTimeout(wT);wT=setTimeout(()=>{S.w=e.target.value.trim();S.n=36;render()},250)}});
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.k;if(!k)return;S[k]=k=='a'?+e.target.value:e.target.value;S.c='';S.n=36;render()});
addEventListener('hashchange',()=>{load();render()});
load();render();
globalThis.__GUARD__?.register('gave',{S,setD:d=>{D=d},compute,fitOf,CAT_AGE,pegiMax,prodAgeOK,norm});
fetch('data.json').then(r=>r.json()).then(d=>{D=d;
  $('foot').innerHTML=`Data oppdatert ${esc(d.generated.split('-').reverse().join('.'))}. Priser og bestselgerlister fra ${esc(d.shops.join(', '))}. Lenker til butikker kan gi oss provisjon; det påvirker aldri rekkefølgen. Pris og lager kan ha endret seg siden vi sjekket, og varer kan være utgått: sjekk hos butikken. Idéer og tekster er skrevet med hjelp av KI, med kilder på hver idé. Vi viser også idéer vi ikke tjener noe på.`;
  render()}).catch(()=>{$('count').textContent='Kunne ikke laste idéene.'});
}
