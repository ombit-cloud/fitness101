{
/* =================== Data and helpers =================== */
const F={};FOODS.forEach((r,i)=>{F[r[0]]={n:r[0],cat:r[1],u:r[2],b:[r[3],r[4],r[5],r[6],r[7]],t:r[8],al:r[9],i}});
const CATS=[...new Set(FOODS.map(r=>r[1]))];
const MEALS=["Breakfast","Lunch","Snacks","Dinner"];
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad=n=>String(n).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const today=()=>ymd(new Date());
const pdate=s=>{const [y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const addDays=(s,n)=>{const d=pdate(s);d.setDate(d.getDate()+n);return ymd(d)};
const fdate=(s,o)=>pdate(s).toLocaleDateString("en-IN",o||{day:"numeric",month:"short"});
const r1=n=>Math.round(n*10)/10;
const r0=n=>Math.round(n);
const fq=q=>String(+(+q).toFixed(2));
const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const clone=o=>JSON.parse(JSON.stringify(o));
const LP="thali:";
let S={set:null,days:{},date:today(),tab:"day",basket:[],mode:"search",cat:"Recent",blocked:false};

/* =================== Storage: private to each person =================== */
const B={mode:"local",col:null,
  async init(){try{const C=window.claude;if(C&&C.use){const [db,user]=await Promise.all([C.use("db"),C.use("user")]);const id=user?await user.id():null;let cw=null;try{cw=user&&user.can?await user.can("data.write"):null}catch(e){}if(db&&id&&cw===false)this.viewOnly=true;if(db&&id&&cw!==false){this.col=db.collection("data/users/"+id);this.mode="db"}}}catch(e){}},
  async load(from){
    if(this.mode==="db"){
      const t=sleep(12000).then(()=>{throw {code:"timeout"}});
      const [st,ds]=await Promise.race([Promise.all([this.col.doc("settings").get(),this.col.where("date",">=",from).get()]),t]);
      return {set:st.exists?clone(st.data()):null,days:ds.docs.filter(d=>d.exists).map(d=>clone(d.data()))};
    }
    let set=null;const days=[];
    try{set=JSON.parse(localStorage.getItem(LP+"settings")||"null");for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(LP+"d-"))days.push(JSON.parse(localStorage.getItem(k)))}}catch(e){}
    return {set,days:days.filter(d=>d&&d.date>=from)};
  },
  async getDay(date){if(this.mode==="db"){const s=await this.col.doc("d-"+date).get();return s.exists?clone(s.data()):null}try{return JSON.parse(localStorage.getItem(LP+"d-"+date)||"null")}catch(e){return null}},
  set(id,data){if(this.mode==="db")return this.col.doc(id).set(data);try{localStorage.setItem(LP+id,JSON.stringify(data));return Promise.resolve()}catch(e){return Promise.reject({code:"quota_exceeded"})}}
};
function saveAllLocal(){if(S.set)B.set("settings",S.set);for(const k in S.days)B.set("d-"+k,S.days[k])}
function modeText(){return (B.mode==="db"?"Saved privately to your account.":B.viewOnly?"Saved on this phone only (this link gives you view access, so your data stays in this browser).":"Saved in this browser only.")+" Values are estimates for typical home portions."}
const Q={};
function write(id,data){
  if(S.blocked)return;const body=clone(data);
  Q[id]=(Q[id]||Promise.resolve()).then(()=>B.set(id,body)).catch(async e=>{if(e&&e.code==="unavailable"){await sleep(500+Math.random()*900);return B.set(id,body)}throw e})
    .catch(e=>{if(e&&e.code==="invalid_argument"&&B.mode==="db"){B.mode="local";B.viewOnly=true;saveAllLocal();const m=document.querySelector("#mode");if(m)m.textContent=modeText();toast("Saving on this phone instead");return}throw e}).catch(e=>toast(e&&e.code==="quota_exceeded"?"Storage is full.":"Couldn't save. Check your connection."));
}
const saveDay=date=>write("d-"+date,S.days[date]);
const day=date=>S.days[date]||(S.days[date]={date,items:[],photos:[]});

let tT;function toast(m,ok){const t=$("#toast");t.textContent=m;t.className="toast on"+(ok?" ok":"");clearTimeout(tT);tT=setTimeout(()=>t.className="toast",ok?3600:2400)}
function arm(btn,label,fn){if(btn.dataset.armed){fn();return}const old=btn.textContent;btn.dataset.armed="1";btn.textContent=label;btn.classList.add("armed");setTimeout(()=>{if(btn.isConnected&&btn.dataset.armed){delete btn.dataset.armed;btn.textContent=old;btn.classList.remove("armed")}},3000)}
let sheets=0,lockY=0;
function openSheet(id){const el=$("#"+id);if(!el.hidden)return;el.hidden=false;if(!sheets++){lockY=scrollY;Object.assign(document.body.style,{position:"fixed",top:-lockY+"px",left:"0",right:"0"})}}
function closeSheet(id){const el=$("#"+id);if(el.hidden)return;el.hidden=true;if(!--sheets){Object.assign(document.body.style,{position:"",top:"",left:"",right:""});scrollTo(0,lockY)}}
for(const id of ["add","edit","pic"])$("#"+id).addEventListener("click",e=>{if(e.target.id===id)closeSheet(id)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){for(const id of ["pic","edit","add"])if(!$("#"+id).hidden){closeSheet(id);break}}});

/* =================== Targets =================== */
const DEF={w:70,h:170,age:25,sex:"m",goal:"gain",act:"light",pk:"",home:"v",out:"ven",whey:false};
const PK={gain:1.6,keep:1.6,lose:1.8};
function targets(st){
  const s={...DEF,...(st||{})},w=+s.w||70,h=+s.h||170,a=+s.age||25;
  const bmr=10*w+6.25*h-5*a+(s.sex==="f"?-161:5);
  const tdee=bmr*({sed:1.2,light:1.375,mod:1.55,high:1.725}[s.act]||1.375);
  const kcal=Math.round((tdee+({gain:300,keep:0,lose:-450}[s.goal]||0))/50)*50;
  const pk=+s.pk||PK[s.goal]||1.6,protein=Math.round(w*pk);
  const fat=Math.round(kcal*.25/9),fibre=Math.max(25,Math.round(kcal/1000*14)),carbs=Math.max(0,Math.round((kcal-protein*4-fat*9)/4));
  return {kcal,protein,carbs,fat,fibre,pk,tdee:Math.round(tdee)};
}
const T=()=>targets(S.set);

/* =================== Totals =================== */
const itemNut=it=>it.b.map(v=>v*it.q);
function unitGrams(u){const m=String(u).match(/\((\d+)\s*(?:g|ml)\b|^(\d+)\s*(?:g|ml)\b|(\d+)\s*(?:g|ml)\b/);return m?+(m[1]||m[2]||m[3]):null}
const wt=it=>{const w=it.w!=null?it.w:unitGrams(it.u);return w?w*it.q:null};
const CONF={high:"Claude is confident",medium:"Claude's best estimate",low:"Low confidence, check the amount"};
function totals(items){const t=[0,0,0,0,0];for(const it of items){const n=itemNut(it);for(let i=0;i<5;i++)t[i]+=n[i]}return {k:t[0],p:t[1],c:t[2],f:t[3],fi:t[4]}}

/* =================== Day view =================== */
const mealNow=()=>{const h=new Date().getHours();return h<11?"Breakfast":h<16?"Lunch":h<19?"Snacks":"Dinner"};
function renderDay(){
  const d=day(S.date),tg=T(),tt=totals(d.items),isToday=S.date===today();
  $("#d-label").textContent=isToday?"Today":S.date===addDays(today(),-1)?"Yesterday":fdate(S.date,{weekday:"short",day:"numeric",month:"short"});
  $("#d-next").disabled=S.date>=today();
  const pct=Math.min(1,tt.p/tg.protein),done=tt.p>=tg.protein-1;
  $("#ring-arc").setAttribute("stroke-dasharray",`${(pct*2*Math.PI*52).toFixed(1)} 999`);
  $("#ring-arc").style.stroke=done?"var(--ok)":"var(--pro)";$("#ring-arc").style.opacity=tt.p>0?1:0;
  $("#ring").classList.toggle("done",done);
  $("#r-val").textContent=r0(tt.p)+" g";$("#r-of").textContent=`of ${tg.protein} g`;
  const left=tg.protein-tt.p;
  $("#p-stat").textContent=done?"Protein goal reached":`${r0(left)} g protein to go`;
  $("#p-stat").className="pstat"+(done?" ok":"");
  $("#p-sub").textContent=done?`${r0(tt.p-tg.protein)>0?`${r0(tt.p-tg.protein)} g over. `:""}Nice work${isToday?" today":""}.`:`${Math.round(pct*100)}% of your ${tg.protein} g goal${d.items.length?"":". Nothing logged yet"}.`;
  const bar=(lbl,v,t,col,unit)=>{const over=v>t*1.1&&lbl!=="Fibre";return `<div class="bar${over?" over":""}"><span>${lbl}</span><div class="t"><i style="width:${Math.min(100,v/t*100)}%;background:${col}"></i></div><span class="v"><b>${r0(v)}</b> / ${t}${unit}</span></div>`};
  $("#bars").innerHTML=bar("Calories",tt.k,tg.kcal,"var(--kcal)","")+bar("Carbs",tt.c,tg.carbs,"var(--carb)"," g")+bar("Fat",tt.f,tg.fat,"var(--fat)"," g")+bar("Fibre",tt.fi,tg.fibre,"var(--fib)"," g");
  renderNext(tt,tg,isToday);
  renderMeals(d);
}
function allowed(kind){const s={...DEF,...S.set};return kind==="home"?s.home:s.out}
function sugList(key,gap,where){
  const al=allowed(where),idx=key==="protein"?1:4,list=SUGGEST[key][where]||[];
  return list.map(n=>F[n]).filter(f=>f&&al.includes(f.t)&&(f.n!=="Whey protein"||S.set&&S.set.whey)).slice(0,where==="home"?4:2).map(f=>{
    const per=f.b[idx],need=Math.min(3,Math.max(1,Math.ceil(gap/per*2)/2));
    return {f,per,need};
  });
}
function renderNext(tt,tg,isToday){
  const el=$("#next"),parts=[];
  if(!day(S.date).items.length){el.innerHTML=`<h2>What to eat next</h2><p class="muted" style="margin:6px 0 0">Log your first meal, or tap “Snap plate”, and I'll tell you what's missing. Your goal today: ${tg.protein} g protein and ${tg.fibre} g fibre.</p>`;return}
  const pg=tg.protein-tt.p,fg=tg.fibre-tt.fi;
  const row=(x,cls)=>`<div class="si"><div><b>${esc(x.f.n)}</b>${x.f.t==="e"?`<span class="tag e">egg</span>`:x.f.t==="n"?`<span class="tag">non-veg</span>`:""}<small>${esc(x.f.u)}${x.need>1&&x.need<=2?` · ${fq(x.need)} servings would cover it`:""}</small></div><div class="add"><span class="amt ${cls}">+${r1(x.per)} g</span><button class="plus" type="button" data-add="${esc(x.f.n)}" aria-label="Add ${esc(x.f.n)}">+</button></div></div>`;
  if(pg>tg.protein*.06){
    const h=sugList("protein",pg,"home"),o=allowed("out")!==allowed("home")?sugList("protein",pg,"out").filter(x=>!h.some(y=>y.f===x.f)):[];
    const two=h.length>1&&h[0].per<pg?`<p class="tip" style="margin:0 0 8px">Idea: ${esc(h[0].f.n.toLowerCase())} plus ${esc(h[1].f.n.toLowerCase())} adds ${r0(h[0].per+h[1].per)} g${h[0].per+h[1].per<pg?`, then ${r0(pg-h[0].per-h[1].per)} g more from your next meal`:", enough to reach your goal"}.</p>`:"";
    parts.push(`<div class="gap"><p><b style="color:var(--pro)">Protein is ${r0(pg)} g short.</b> Good ways to close it:</p>${two}
      ${o.length?`<p class="lbl2">At home</p>`:""}<div class="sug">${h.map(x=>row(x,"p")).join("")}</div>
      ${o.length?`<p class="lbl2">When you're eating out</p><div class="sug">${o.map(x=>row(x,"p")).join("")}</div>`:""}</div>`);
  }
  if(fg>tg.fibre*.15){
    const h=sugList("fibre",fg,"home");
    parts.push(`<div class="gap"><p><b style="color:var(--fib)">Fibre is ${r0(fg)} g short</b> of ${tg.fibre} g. Easy fixes:</p><div class="sug">${h.map(x=>row(x,"f")).join("")}</div></div>`);
  }
  const tips=[];
  if(tt.k>tg.kcal+150)tips.push(`Calories are ${r0(tt.k-tg.kcal)} over your target. Keep the next meal light: dal, sabzi and salad, and skip fried snacks.`);
  if(tt.f>tg.fat*1.2&&tt.k>400)tips.push(`Fat is high at ${r0(tt.f)} g. Go easy on ghee, oil and fried food for the rest of the day.`);
  if(isToday&&new Date().getHours()>=20&&tt.k<tg.kcal*.7&&tt.k>0)tips.push(`You're ${r0(tg.kcal-tt.k)} calories under target. If you're training for muscle, a glass of milk with a banana or some peanuts helps.`);
  const has=totals(day(S.date).items).k>0;
  el.innerHTML=`<h2>What to eat next</h2>`+(parts.length||tips.length?parts.join("")+tips.map(t=>`<p class="tip">${esc(t)}</p>`).join("")
    :has?`<p class="good" style="margin:8px 0 0">✓ Protein and fibre are on track. Nothing missing.</p>`:`<p class="muted" style="margin:6px 0 0">Log your first meal and I'll tell you what's missing.</p>`);
}
$("#next").addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(!b)return;const f=F[b.dataset.add];addItems([{n:f.n,u:f.u,b:f.b.slice(),q:1,t:f.t}],S.date===today()?mealNow():"Snacks");toast(`Added ${f.n}`)});
function renderMeals(d){
  const y=S.days[addDays(S.date,-1)];
  $("#meals").innerHTML=MEALS.map(m=>{
    const its=d.items.filter(x=>x.meal===m),t=totals(its),ph=(d.photos||[]).filter(p=>p.meal===m);
    const yit=y?y.items.filter(x=>x.meal===m):[];
    return `<div class="card meal"><div class="mh"><h3>${m}</h3><small>${its.length?`<b>${r0(t.p)} g protein</b> · ${r0(t.k)} kcal`:""}</small></div>
      ${ph.length?`<div class="mph">${ph.map(p=>`<button class="phb" type="button" data-pic="${esc(p.id)}" aria-label="Open photo of your ${m.toLowerCase()}"><img src="${esc(p.img)}" alt=""></button>`).join("")}</div>`:""}
      ${its.length?its.map(it=>{const n=itemNut(it);return `<button class="it" type="button" data-id="${esc(it.id)}"><span><b>${esc(it.n)}</b><small>${fq(it.q)} × ${esc(it.u)}${wt(it)?` · ≈ ${r0(wt(it))} g`:""}${it.src==="ai"?" · Claude's estimate":""}</small></span><span class="n"><b>${r1(n[1])} g</b><small>${r0(n[0])} kcal</small></span></button>`}).join("")
      :`<div class="emptym"><span>Nothing yet</span>${yit.length?`<button class="btn small" type="button" data-copy="${m}">Repeat yesterday's (${r0(totals(yit).p)} g protein)</button>`:`<button class="btn small ghost" type="button" data-addm="${m}">+ Add</button>`}</div>`}
    </div>`}).join("");
}
$("#meals").addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.pic)openPic(S.date,b.dataset.pic);
  else if(b.dataset.id)openEdit(b.dataset.id);
  else if(b.dataset.addm)openAdd(b.dataset.addm);
  else if(b.dataset.copy){const y=S.days[addDays(S.date,-1)];addItems(y.items.filter(x=>x.meal===b.dataset.copy).map(x=>({n:x.n,u:x.u,b:x.b.slice(),q:x.q,t:x.t,src:x.src})),b.dataset.copy);toast(`Copied yesterday's ${b.dataset.copy.toLowerCase()}`)}
});
function addItems(list,meal,photo){
  const d=day(S.date);
  for(const x of list){const it={id:rid(),meal,n:x.n,u:x.u,b:x.b.map(v=>Math.round(v*10)/10),q:x.q,t:x.t||"v",src:x.src||"db",at:Date.now()};if(x.w)it.w=Math.round(x.w);if(x.conf)it.conf=x.conf;d.items.push(it)}
  if(photo)(d.photos=d.photos||[]).push({id:rid(),meal,img:photo,at:Date.now(),note:S.pnote||"",items:list.map(x=>({n:x.n,g:wt(x)?Math.round(wt(x)):null,p:r1(x.b[1]*x.q),k:r0(x.b[0]*x.q),conf:x.conf||""}))});
  const before=totals(d.items.slice(0,d.items.length-list.length)).p,after=totals(d.items).p,g=T().protein;
  saveDay(S.date);renderDay();
  if(before<g-1&&after>=g-1)setTimeout(()=>toast("Protein goal reached for the day!",true),300);
}
$("#d-prev").addEventListener("click",()=>goDate(addDays(S.date,-1)));
$("#d-next").addEventListener("click",()=>{if(S.date<today())goDate(addDays(S.date,1))});
async function goDate(d){S.date=d;if(!S.days[d]&&!S.blocked){try{const x=await B.getDay(d);if(x)S.days[d]=x}catch(e){}}if(S.tab!=="day")show("day");else renderDay()}

/* =================== Edit an item =================== */
let ED=null;
function openEdit(id){
  const it=day(S.date).items.find(x=>x.id===id);if(!it)return;ED={id,q:it.q,meal:it.meal};
  $("#e-title").textContent=it.n;$("#e-unit").textContent=`1 serving = ${it.u}`;
  $("#e-meal").innerHTML=MEALS.map(m=>`<option${m===it.meal?" selected":""}>${m}</option>`).join("");
  edUpd();openSheet("edit");
}
function edUpd(){const it=day(S.date).items.find(x=>x.id===ED.id),n=it.b.map(v=>v*ED.q);$("#e-q").textContent=fq(ED.q);$("#e-nut").textContent=`${r1(n[1])} g protein · ${r0(n[0])} kcal · ${r1(n[2])} g carbs · ${r1(n[3])} g fat · ${r1(n[4])} g fibre`}
$("#e-minus").addEventListener("click",()=>{ED.q=Math.max(.25,ED.q-(ED.q>1?.5:.25));edUpd()});
$("#e-plus").addEventListener("click",()=>{ED.q=ED.q+(ED.q>=1?.5:.25);edUpd()});
$("#e-close").addEventListener("click",()=>closeSheet("edit"));
$("#e-save").addEventListener("click",()=>{const it=day(S.date).items.find(x=>x.id===ED.id);it.q=ED.q;it.meal=$("#e-meal").value;saveDay(S.date);closeSheet("edit");renderDay()});
$("#e-del").addEventListener("click",e=>arm(e.currentTarget,"Tap to delete",()=>{const d=day(S.date);d.items=d.items.filter(x=>x.id!==ED.id);saveDay(S.date);closeSheet("edit");renderDay()}));

/* =================== Add food sheet =================== */
function openAdd(meal){
  S.basket=[];S.photo=null;S.thumb=null;S.pnote="";
  $("#a-meal").innerHTML=MEALS.map(m=>`<option${m===(meal||(S.date===today()?mealNow():"Lunch"))?" selected":""}>${m}</option>`).join("");
  $("#a-q").value="";$("#a-text").value="";$("#a-tstat").textContent="";$("#a-pstat").textContent="";$("#a-hint").value="";
  $("#a-drop").innerHTML="<span>Take or choose a photo of your plate</span>";$("#a-scan").disabled=true;
  S.cat=recent().length?"Recent":"All";setMode(S.mode);renderBasket();openSheet("add");
}
$("#fab").addEventListener("click",()=>openAdd());
$("#a-close").addEventListener("click",()=>closeSheet("add"));
function setMode(m){S.mode=m;document.querySelectorAll(".seg button").forEach(b=>b.classList.toggle("on",b.dataset.mode===m));$("#m-search").hidden=m!=="search";$("#m-text").hidden=m!=="text";$("#m-photo").hidden=m!=="photo";if(m==="search")renderSearch()}
document.querySelectorAll(".seg button").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.mode)));
function recent(){const seen=[];const ds=Object.keys(S.days).sort().reverse();for(const k of ds)for(const it of S.days[k].items.slice().reverse())if(F[it.n]&&!seen.includes(it.n))seen.push(it.n);return seen.slice(0,15)}
const tokens=s=>s.toLowerCase().replace(/[^a-zऀ-ॿ]+/g," ").trim().split(" ").filter(Boolean);
function renderSearch(){
  const q=$("#a-q").value.trim().toLowerCase(),rc=recent(),al=allowed("out")+allowed("home");
  $("#a-cats").innerHTML=[...(rc.length?["Recent"]:[]),"All",...CATS].map(c=>`<button class="chip${c===S.cat&&!q?" on":""}" type="button" data-c="${esc(c)}">${esc(c)}</button>`).join("");
  let list;
  if(q){const qt=tokens(q);list=Object.values(F).map(f=>{const hay=(f.n+" "+f.al).toLowerCase();let sc=0;for(const w of qt){if(f.n.toLowerCase().startsWith(w))sc+=3;else if(hay.includes(w))sc+=2;else return null}const core=f.n.toLowerCase().split(/[(\/]/)[0].trim();if(core===q)sc+=6;return {f,sc}}).filter(Boolean).sort((a,b)=>b.sc-a.sc||a.f.n.length-b.f.n.length||a.f.i-b.f.i).map(x=>x.f)}
  else list=S.cat==="Recent"?rc.map(n=>F[n]):S.cat==="All"?Object.values(F):Object.values(F).filter(f=>f.cat===S.cat);
  $("#a-list").innerHTML=list.length?list.map(f=>{const inB=S.basket.find(x=>x.n===f.n);return `<button class="fi${inB?" in":""}" type="button" data-n="${esc(f.n)}"><span><b>${esc(f.n)}</b>${f.t==="e"?`<span class="tag e">egg</span>`:f.t==="n"?`<span class="tag">non-veg</span>`:""}<small>${esc(f.u)} · ${f.b[0]} kcal · ${f.b[4]} g fibre</small></span><span class="pp">${inB?`✓ ${fq(inB.q)}`:`${r1(f.b[1])} g P`}</span></button>`}).join("")
    :`<p class="muted">No match for “${esc(q)}”. Try the Describe tab and Claude will estimate it.</p>`;
}
$("#a-q").addEventListener("input",renderSearch);
$("#a-cats").addEventListener("click",e=>{const b=e.target.closest("[data-c]");if(!b)return;S.cat=b.dataset.c;$("#a-q").value="";renderSearch()});
$("#a-list").addEventListener("click",e=>{const b=e.target.closest("[data-n]");if(!b)return;const f=F[b.dataset.n],ex=S.basket.find(x=>x.n===f.n);if(ex)ex.q+=1;else S.basket.push({n:f.n,u:f.u,b:f.b.slice(),q:1,t:f.t,src:"db"});renderBasket();renderSearch()});
function renderBasket(){
  const el=$("#basket"),bk=S.basket;el.hidden=!bk.length;
  const t=totals(bk);
  el.innerHTML=`<p class="lbl" style="margin:0 0 4px">To add</p>`+bk.map((x,i)=>{const n=itemNut(x);return `<div class="bi"><div><b>${esc(x.n)}</b><small>${wt(x)?`≈ ${r0(wt(x))} g · `:""}${r1(n[1])} g protein · ${r0(n[0])} kcal${x.conf==="low"?` · <span class="lowc">check amount</span>`:""}</small></div><div class="step"><button type="button" data-i="${i}" data-d="-1" aria-label="Less ${esc(x.n)}">−</button><span>${fq(x.q)}</span><button type="button" data-i="${i}" data-d="1" aria-label="More ${esc(x.n)}">+</button></div></div>`}).join("")+
    `<div class="btot">${bk.some(x=>wt(x))?`<span><b>≈ ${r0(bk.reduce((a,x)=>a+(wt(x)||0),0))} g</b> food</span>`:""}<span><b class="p">${r1(t.p)} g</b> protein</span><span><b>${r0(t.k)}</b> kcal</span><span><b>${r1(t.fi)} g</b> fibre</span></div>`;
  $("#a-save").disabled=!bk.length;$("#a-save").textContent=bk.length?`Add ${bk.length} item${bk.length>1?"s":""} to ${$("#a-meal").value}`:"Add to log";
}
$("#a-meal").addEventListener("change",renderBasket);
$("#basket").addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(!b)return;const x=S.basket[+b.dataset.i],d=+b.dataset.d;x.q=x.q+d*(x.q>1||(x.q===1&&d>0)?.5:.25);if(x.q<=0)S.basket.splice(+b.dataset.i,1);renderBasket();if(S.mode==="search")renderSearch()});
$("#a-save").addEventListener("click",()=>{if(!S.basket.length)return;const m=$("#a-meal").value,n=S.basket.length;addItems(S.basket,m,S.thumb);S.basket=[];closeSheet("add");toast(`Added ${n} item${n>1?"s":""} to ${m.toLowerCase()}`)});

/* ---------- Describe: local matching, Claude when available ---------- */
const NUMW={half:.5,"½":.5,quarter:.25,one:1,a:1,an:1,ek:1,two:2,do:2,three:3,teen:3,four:4,char:4,five:5,paanch:5,six:6};
const UNITS=new Set("katori katoris bowl bowls plate plates glass glasses cup cups piece pieces pcs pc slice slices tbsp tsp spoon spoons small medium large big of serving servings bhar".split(" "));
const norm=w=>w.length>3&&w.endsWith("s")&&!w.endsWith("ss")?w.slice(0,-1):w;
const GENERIC={egg:"Boiled egg",anda:"Boiled egg",sabzi:"Mixed veg sabzi",sabji:"Mixed veg sabzi",chicken:"Chicken curry",fish:"Fish curry",dosa:"Plain dosa",curd:"Curd (dahi)",dahi:"Curd (dahi)",tea:"Chai (milk + sugar)",chai:"Chai (milk + sugar)",dal:"Dal (toor / moong / masoor)",daal:"Dal (toor / moong / masoor)",paratha:"Paratha (plain)",rice:"Rice (cooked)",chawal:"Rice (cooked)",milk:"Milk (toned)",paneer:"Paneer",salad:"Green salad",sprout:"Moong sprouts",chole:"Chole / chana masala",chana:"Chole / chana masala",biryani:"Veg biryani",coffee:"Coffee (milk + sugar)",juice:"Fruit juice",lassi:"Lassi (sweet)"};
function bestFood(chunk){
  const ws=tokens(chunk).map(norm).filter(w=>!UNITS.has(w)),key=ws.join(" ");
  if(GENERIC[key]&&F[GENERIC[key]])return F[GENERIC[key]];
  const ct=new Set(ws);let best=null;
  for(const f of Object.values(F)){
    const at=new Set(tokens(f.n+" "+f.al).map(norm));let m=0;for(const w of ct)if(at.has(w)&&w.length>1)m++;
    if(!m)continue;const core=tokens(f.n.split(/[(\/]/)[0]).map(norm);
    const sc=m*10+(ct.has(core[0])?5:0)-core.filter(w=>!ct.has(w)).length;
    if(!best||sc>best.sc)best={f,sc};
  }
  return best&&best.sc>=8?best.f:null;
}
function localParse(text){
  const out=[],miss=[];
  for(let part of text.split(/,|\n|;|\+|&|\band\b|\baur\b|\bwith\b/i).map(s=>s.trim()).filter(Boolean)){
    let q=1;const m=part.toLowerCase().match(/^(\d+(?:\.\d+)?|\d+\/\d+|½|[a-z]+)\s+/);
    if(m){const w=m[1];if(/^\d+\/\d+$/.test(w)){const [a,b]=w.split("/").map(Number);q=a/b}else if(!isNaN(+w))q=+w;else if(w in NUMW)q=NUMW[w];if(q!==1||w in NUMW||!isNaN(+w))part=part.slice(m[0].length)}
    const f=bestFood(part);if(f){const cm=m&&f.u.match(/^(\d+)\s*(\(|pieces?|whole|whites|$)/),per=cm?+cm[1]:1;if(per>1)q=q/per;out.push({n:f.n,u:f.u,b:f.b.slice(),q:Math.max(.25,Math.min(10,Math.round(q*4)/4)),t:f.t,src:"db"})}else miss.push(part);
  }
  return {items:out,miss};
}
const REF=FOODS.map(r=>`${r[0]} | ${r[2]} | ${r[3]}, ${r[4]}, ${r[5]}, ${r[6]}, ${r[7]}`).join("\n");
function aiPrompt(what){return `You estimate nutrition for Indian food from a person's meal ${what}.
Return ONLY a JSON object, no other text: {"items":[{"match":"exact name from the reference list or empty","name":"food name","qty":number,"unit":"serving description","grams":number,"confidence":"high|medium|low","kcal":number,"protein":number,"carbs":number,"fat":number,"fibre":number}],"note":"one short sentence on what was uncertain"}
Rules:
- When a food matches a reference item, set "match" to that exact name and "qty" to how many reference servings were eaten (0.5 steps are fine). Nutrient numbers can then be left as 0.
- Otherwise leave "match" empty, set qty to 1, describe the portion in "unit", and give totals for that portion.
- Assume typical Indian home portions unless told otherwise: 1 katori ≈ 150 g, 1 roti ≈ 40 g, 1 glass ≈ 250 ml. Count visible oil, ghee and sides.
- "grams" is your estimate of the total weight of that item as eaten (cooked weight; ml for drinks). Estimate it from size references: a steel thali plate is about 28 cm across, a katori holds about 150 ml, a steel glass about 250 ml, a roti is 15–18 cm across and about 35–40 g, an idli about 40 g, a teaspoon 5 ml. Judge the depth of food in bowls, not just the visible top.
- "confidence" is high when the food and portion are clear, medium when one is unclear, low when the food is hidden, mixed or hard to identify.
- If nothing edible is described or visible, return {"items":[],"note":"..."}.
Reference list (name | serving | kcal, protein g, carbs g, fat g, fibre g per serving):
${REF}`}
function readAI(text){
  const a=text.indexOf("{"),b=text.lastIndexOf("}");if(a<0||b<a)throw new Error("no json");
  const j=JSON.parse(text.slice(a,b+1)),out=[];
  for(const x of (j.items||[])){
    const q=Math.max(.25,Math.min(10,+x.qty||1)),f=x.match&&F[x.match]?F[x.match]:null;
    const g=Math.max(0,Math.min(3000,+x.grams||0)),conf=["high","medium","low"].includes(x.confidence)?x.confidence:"medium";
    if(f){const o={n:f.n,u:f.u,b:f.b.slice(),q,t:f.t,src:"ai",conf};if(g)o.w=g/q;out.push(o);continue}
    const nm=String(x.name||"").slice(0,60).trim();if(!nm)continue;
    const v=[x.kcal,x.protein,x.carbs,x.fat,x.fibre].map(v=>Math.max(0,+v||0)/q);
    const o={n:nm,u:String(x.unit||"1 serving").slice(0,50),b:v,q,t:"v",src:"ai",conf};if(g)o.w=g/q;out.push(o);
  }
  return {items:out,note:String(j.note||"").slice(0,200)};
}
async function getSample(){const C=window.claude;if(!C||!C.use)return null;try{return await C.use("sample")}catch(e){return null}}
$("#a-est").addEventListener("click",async e=>{
  const text=$("#a-text").value.trim(),st=$("#a-tstat");if(!text){st.textContent="Type what you ate first.";return}
  const sample=await getSample(),btn=e.currentTarget;
  if(sample){
    btn.disabled=true;st.textContent="Claude is working it out…";
    try{const r=await sample(aiPrompt(`description: "${text.slice(0,600)}"`),{modelTier:"quick"});const res=readAI(r.text);
      if(res.items.length){S.basket.push(...res.items);renderBasket();st.textContent=`Added ${res.items.length} item${res.items.length>1?"s":""} below. Adjust the amounts if needed.${res.note?"\n"+res.note:""}`;btn.disabled=false;return}
      st.textContent=res.note||"Claude couldn't find food in that.";}
    catch(err){if(err&&err.code==="rate_limited")st.textContent="Too many requests just now; matched what I could locally.";}
    btn.disabled=false;
  }
  const lp=localParse(text);
  if(lp.items.length){S.basket.push(...lp.items);renderBasket()}
  st.textContent=(lp.items.length?`Matched ${lp.items.length} item${lp.items.length>1?"s":""} from the food list below.`:"I couldn't match that.")+(lp.miss.length?` Not recognised: ${lp.miss.join(", ")}. Search for it instead.`:"");
});

/* ---------- Photo ---------- */
function loadImg(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>{res(i);setTimeout(()=>URL.revokeObjectURL(u),1000)};i.onerror=()=>{URL.revokeObjectURL(u);rej()};i.src=u})}
function shrink(img,max,q){const sc=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(img.naturalWidth*sc);c.height=Math.round(img.naturalHeight*sc);c.getContext("2d").drawImage(img,0,0,c.width,c.height);return c.toDataURL("image/jpeg",q)}
function blob(u){const [h,b]=u.split(","),bin=atob(b),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:"image/jpeg"})}
$("#a-file").addEventListener("change",async e=>{
  const f=e.target.files&&e.target.files[0];e.target.value="";if(!f)return;
  try{const img=await loadImg(f);S.photo=shrink(img,900,.75);S.thumb=shrink(img,360,.62);
    $("#a-drop").innerHTML=`<img src="${S.photo}" alt="Your plate"><span>Tap to change photo</span>`;$("#a-scan").disabled=false;$("#a-pstat").textContent="";}
  catch(err){$("#a-pstat").textContent="Couldn't read that image. Try a JPEG or PNG."}
});
$("#a-scan").addEventListener("click",async e=>{
  const st=$("#a-pstat"),btn=e.currentTarget,sample=await getSample();
  if(!sample){st.textContent="Reading photos needs Claude, which isn't available in this view. Open Thali Log on claude.ai while signed in, or use Describe.";return}
  let lim=null;try{lim=await sample.limits()}catch(err){}
  if(!lim||!lim.images){st.textContent="Photo reading isn't available for your account here. Use Describe instead.";return}
  btn.disabled=true;st.textContent="Claude is looking at your plate…";
  try{const hint=$("#a-hint").value.trim();
    const r=await sample(aiPrompt(`photo. Identify each food on the plate and estimate portion sizes from the plate and bowl sizes.${hint?` The person adds: "${hint.slice(0,200)}"`:""}`),{images:[blob(S.photo)]});
    const res=readAI(r.text);
    if(res.items.length){S.basket.push(...res.items);S.pnote=res.note;renderBasket();const tw=res.items.reduce((a,x)=>a+(wt(x)||0),0),lows=res.items.filter(x=>x.conf==="low").length;
      st.textContent=`Found ${res.items.length} item${res.items.length>1?"s":""}${tw?`, about ${r0(tw)} g of food in total`:""}. ${lows?`${lows} item${lows>1?"s are":" is"} a rough guess, so check the amount.`:"Check the amounts below, then add."}${res.note?"\n"+res.note:""}`}
    else st.textContent=res.note||"Claude couldn't spot food in this photo.";
  }catch(err){st.textContent=err&&err.code==="rate_limited"?"Too many requests just now. Try again in a minute.":err&&err.code==="not_granted"?"Photo reading isn't enabled for this page.":"Couldn't read the photo. Try again or use Describe."}
  btn.disabled=false;
});

/* =================== Plate photos =================== */
function renderPics(){
  const days=Object.keys(S.days).filter(k=>(S.days[k].photos||[]).length).sort().reverse();
  $("#pics").innerHTML=days.length?days.map(k=>`<h3 class="pdh">${esc(k===today()?"Today":k===addDays(today(),-1)?"Yesterday":fdate(k,{weekday:"long",day:"numeric",month:"short"}))}</h3><div class="pgrid">${S.days[k].photos.slice().reverse().map(p=>{const g=(p.items||[]).reduce((a,x)=>a+(x.g||0),0),pr=(p.items||[]).reduce((a,x)=>a+(x.p||0),0);return `<button class="pcard" type="button" data-d="${k}" data-pic="${esc(p.id)}"><img src="${esc(p.img)}" alt="${esc(p.meal)} photo" loading="lazy"><span><b>${esc(p.meal)}</b><small>${g?`≈ ${r0(g)} g · `:""}${r0(pr)} g protein</small></span></button>`}).join("")}</div>`).join("")
    :`<div class="empty"><b>No plate photos yet</b>Tap “Snap your plate” before you eat. Claude will name each food and estimate its weight and protein.</div>`;
}
$("#pics").addEventListener("click",e=>{const b=e.target.closest("[data-pic]");if(b)openPic(b.dataset.d,b.dataset.pic)});
let PIC=null;
function openPic(date,id){
  const d=S.days[date],p=d&&(d.photos||[]).find(x=>x.id===id);if(!p)return;PIC={date,id};
  const its=p.items||[],g=its.reduce((a,x)=>a+(x.g||0),0),pr=its.reduce((a,x)=>a+(x.p||0),0),k=its.reduce((a,x)=>a+(x.k||0),0);
  $("#pc-title").textContent=`${p.meal} · ${date===today()?"today":fdate(date)}`;
  $("#pc-body").innerHTML=`<img class="pcimg" src="${esc(p.img)}" alt="Your ${esc(p.meal.toLowerCase())}">
    <div class="ptot"><div><b>${g?`≈ ${r0(g)} g`:"–"}</b><small>food weight</small></div><div><b class="p">${r0(pr)} g</b><small>protein</small></div><div><b>${r0(k)}</b><small>kcal</small></div></div>
    ${its.length?`<p class="lbl" style="margin:12px 0 4px">What Claude saw</p>${its.map(x=>`<div class="pit"><span><b>${esc(x.n)}</b>${x.conf?`<small>${esc(CONF[x.conf]||"")}</small>`:""}</span><span class="n">${x.g?`≈ ${r0(x.g)} g`:""}<small>${r1(x.p)} g protein · ${r0(x.k)} kcal</small></span></div>`).join("")}`:`<p class="muted">No food details saved with this photo.</p>`}
    ${p.note?`<p class="status">${esc(p.note)}</p>`:""}
    <p class="note">Weights are Claude's estimates from the photo. To change an amount, tap the food in your ${esc(p.meal.toLowerCase())} on the Today screen.</p>`;
  openSheet("pic");
}
$("#pc-close").addEventListener("click",()=>closeSheet("pic"));
$("#pc-del").addEventListener("click",e=>arm(e.currentTarget,"Tap to delete photo",()=>{const d=S.days[PIC.date];d.photos=d.photos.filter(x=>x.id!==PIC.id);saveDay(PIC.date);closeSheet("pic");if(S.tab==="pics")renderPics();else renderDay();toast("Photo deleted (food log kept)")}));
function snap(){openAdd();setMode("photo");$("#a-file").click()}
$("#cam").addEventListener("click",snap);
$("#pics-snap").addEventListener("click",snap);

/* =================== History =================== */
function renderHist(){
  const tg=T(),rows=[];let hit7=0,n7=0,p7=0,k7=0,fi7=0,streak=0,counting=true;
  for(let i=0;i<14;i++){
    const d=addDays(today(),-i),x=S.days[d],t=x&&x.items.length?totals(x.items):null,ok=t&&t.p>=tg.protein-1;
    if(i<7&&t){n7++;p7+=t.p;k7+=t.k;fi7+=t.fi;if(ok)hit7++}
    if(counting){if(ok)streak++;else if(i>0||t)counting=false}
    rows.push({d,t,ok});
  }
  $("#h-tiles").innerHTML=[["p",`${hit7}/7`,"days protein goal hit"],["",String(streak),streak===1?"day streak":"day streak"],["p",n7?`${r0(p7/n7)} g`:"–",`avg protein (goal ${tg.protein} g)`],["",n7?`${r0(fi7/n7)} g`:"–",`avg fibre (goal ${tg.fibre} g)`]].map(([c,b,s])=>`<div class="tile ${c}"><b>${esc(b)}</b><small>${esc(s)}</small></div>`).join("");
  const mx=Math.max(tg.protein*1.3,...rows.map(r=>r.t?r.t.p:0));
  $("#h-rows").innerHTML=rows.map(r=>`<button class="hrow" type="button" data-d="${r.d}"><span>${esc(r.d===today()?"Today":fdate(r.d,{weekday:"short",day:"numeric"}))}</span><span class="t"><i class="${r.ok?"ok":""}" style="width:${r.t?Math.min(100,r.t.p/mx*100):0}%"></i><em style="left:${tg.protein/mx*100}%"></em></span><span class="v${r.ok?" ok":""}">${r.t?`<b>${r0(r.t.p)} g</b>${r.ok?" ✓":""}`:`<span class="muted">–</span>`}</span></button>`).join("");
}
$("#h-rows").addEventListener("click",e=>{const b=e.target.closest("[data-d]");if(b)goDate(b.dataset.d)});

/* =================== Targets =================== */
function renderSet(){
  const s={...DEF,...(S.set||{})},tg=targets(s);
  $("#intro").hidden=!!S.set;
  for(const k of ["w","h","age","sex","goal","act","pk","home","out"])$("#s-"+k).value=s[k];
  $("#s-whey").checked=!!s.whey;
  $("#tg-out").innerHTML=[["Protein",tg.protein+" g","var(--pro)"],["Calories",tg.kcal,"var(--kcal)"],["Fibre",tg.fibre+" g","var(--fib)"],["Carbs",tg.carbs+" g","var(--carb)"],["Fat",tg.fat+" g","var(--fat)"]].map(([l,v,c])=>`<div><b style="color:${c}">${v}</b><small>${l} a day</small></div>`).join("");
  $("#tg-why").textContent=`Protein: ${tg.pk} g per kg of body weight. Gains from extra protein level off around 1.6 g/kg for most lifters; a little more helps hold muscle while losing fat. Calories: estimated daily burn ${tg.tdee} kcal${s.goal==="gain"?" + 300 for slow muscle gain":s.goal==="lose"?" − 450 for steady fat loss":""}. Fibre: 14 g per 1,000 kcal. Fat: about 25% of calories.`;
}
$("#setform").addEventListener("input",()=>{const tmp={...DEF,...(S.set||{})};for(const k of ["w","h","age","sex","goal","act","pk","home","out"])tmp[k]=$("#s-"+k).value;const keep=S.set;S.set=tmp;renderSetPreview();S.set=keep});
function renderSetPreview(){const tg=targets(S.set);$("#tg-out").innerHTML=[["Protein",tg.protein+" g","var(--pro)"],["Calories",tg.kcal,"var(--kcal)"],["Fibre",tg.fibre+" g","var(--fib)"],["Carbs",tg.carbs+" g","var(--carb)"],["Fat",tg.fat+" g","var(--fat)"]].map(([l,v,c])=>`<div><b style="color:${c}">${v}</b><small>${l} a day</small></div>`).join("")}
$("#setform").addEventListener("submit",e=>{
  e.preventDefault();const s={...DEF};
  for(const k of ["w","h","age","sex","goal","act","pk","home","out"])s[k]=$("#s-"+k).value;
  s.w=Math.min(250,Math.max(30,+s.w||70));s.h=Math.min(230,Math.max(120,+s.h||170));s.age=Math.min(90,Math.max(13,+s.age||25));s.whey=$("#s-whey").checked;
  const first=!S.set;S.set=s;write("settings",s);toast("Targets saved",true);renderSet();if(first)show("day");
});

/* =================== Shell =================== */
function show(tab){
  S.tab=tab;for(const t of ["day","pics","hist","set"])$("#t-"+t).hidden=t!==tab;
  document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("on",b.dataset.tab===tab));
  $("#fabs").hidden=tab!=="day";
  ({day:renderDay,pics:renderPics,hist:renderHist,set:renderSet})[tab]();scrollTo(0,0);
}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>show(b.dataset.tab)));
async function start(){
  await B.init();
  let res=null;
  for(let i=0;i<2&&!res;i++){try{res=await B.load(addDays(today(),-60))}catch(e){if(!i)await sleep(2000)}}
  if(!res){S.blocked=true;res={set:null,days:[]};$("#mode").textContent="Can't reach your saved data right now, so nothing will be saved. Reopen when you're online."}
  S.set=res.set;for(const d of res.days)if(d&&d.date&&Array.isArray(d.items))S.days[d.date]={photos:[],...d};
  if(!S.blocked)$("#mode").textContent=modeText();
  show(S.set?"day":"set");
}
start();
}
