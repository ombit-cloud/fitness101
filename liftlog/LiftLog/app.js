{
/* =================== Exercise database =================== */
const codes=x=>x.split(" ").filter(Boolean).map(k=>MUSCLE_CODE[k]);
const EX={};
for(const r of EXL){const [n,g,p,s,pat,c,eq,set,how,err,cue]=r;EX[n]={n,g,p:codes(p),s:codes(s),pat,c:!!c,eq,set,how,err,cue,ang:/Incline|Low-to-High/.test(n)?"inc":/Decline/.test(n)?"dec":""}}
const TORD={S:0,A:1,B:2,C:3,D:4},TB={S:2.5,A:1.5,B:.5,C:-.5,D:-1.5};
const tierOf=n=>TIERS[n]?TIERS[n][0]:null;
const tierRank=n=>{const t=tierOf(n);return t?TORD[t]:2.5};
const tb=n=>{const t=tierOf(n);return t?`<span class="tier t-${t}" title="${t} tier for muscle growth (${esc(TIERS[n][1])})">${t}</span>`:""};
const LIB={};for(const g of GROUP_ORDER)LIB[g]=[];for(const n in EX)LIB[EX[n].g].push(n);
for(const g in LIB){const o=LIB[g].slice();LIB[g].sort((a,b)=>tierRank(a)-tierRank(b)||o.indexOf(a)-o.indexOf(b))}
const LIB_COUNT=Object.keys(EX).length;
const MORDER=["chest","frontDelt","sideDelt","rearDelt","lats","upperBack","traps","lowerBack","biceps","triceps","forearms","quads","hamstrings","glutes","adductors","calves","abs","obliques"];
const GUESS=[[/calf/i,"ca","","is"],[/leg curl|hamstring|nordic/i,"hm","","is"],[/leg ext/i,"qd","","is"],[/squat|lunge|leg press|split/i,"qd gl","ad","sq",1],[/deadlift|rdl|hinge|good morning/i,"hm gl","lb","hi",1],[/thrust|bridge|glute|kickback|abduct/i,"gl","hm","hi"],[/pushdown|tricep|skull|extension|dip/i,"tc","","is"],[/curl|bicep/i,"bi","fa","is"],[/lateral|side raise/i,"sd","","is"],[/rear delt|face pull|reverse fly/i,"rd","ub","is"],[/shrug/i,"tr","","is"],[/overhead|shoulder press|military/i,"fd","sd tc","vp",1],[/pulldown|pull-?up|chin/i,"la","bi","vl",1],[/row/i,"ub la","bi rd","hl",1],[/fly|flye|crossover|pec/i,"ch","fd","is"],[/bench|chest|push-?up|press/i,"ch","fd tc","hp",1],[/crunch|plank|\babs?\b|core|sit-?up|leg raise/i,"ab","ob","co"],[/wrist|grip|forearm/i,"fa","","is"]];
const gcache={};
function info(n){
  if(EX[n])return EX[n];if(n in gcache)return gcache[n];let r=null;
  for(const [re,p,s,pat,c] of GUESS)if(re.test(n)){r={n,g:"Custom",p:codes(p),s:codes(s),pat,c:!!c,eq:"ot",ang:"",guess:true};break}
  return gcache[n]=r;
}
const POP=["Barbell Bench Press","Incline Dumbbell Press","Dumbbell Bench Press","Cable Fly","Pec Deck","Overhead Press","Seated Dumbbell Press","Lateral Raise","Cable Lateral Raise","Face Pull","Rear Delt Fly","Reverse Pec Deck","Lat Pulldown","Pull-up","Barbell Row","Seated Cable Row","Dumbbell Row","Chest-Supported Row","Triceps Pushdown","Rope Pushdown","Overhead Cable Extension","Dumbbell Curl","Barbell Curl","Hammer Curl","Cable Curl","Back Squat","Leg Press","Hack Squat","Leg Extension","Romanian Deadlift","Seated Leg Curl","Lying Leg Curl","Hip Thrust","Bulgarian Split Squat","Standing Calf Raise","Seated Calf Raise","Cable Crunch","Hanging Leg Raise","Plank","Deadlift"];
const ODD=new Set(["Pistol Squat","Nordic Curl","Sissy Squat","JM Press","Svend Press","Plate Pinch","Dead Hang","Sled Push","Floor Press","Seal Row","Meadows Row","Decline Barbell Bench Press","Spider Curl","Turkish Get-up","Bench Dip","Upright Row"]);
const RPE=["",6,6.5,7,7.5,8,8.5,9,9.5,10];
const LP="liftlog:";

/* =================== Helpers =================== */
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=v=>{if(v===""||v==null)return null;const n=parseFloat(String(v).replace(",","."));return isFinite(n)?n:null};
const fmt=n=>n==null?"":String(+(+n).toFixed(2));
const f1=n=>String(+(+n).toFixed(1));
const big=n=>Math.round(n).toLocaleString("en-IN");
const pad=n=>String(n).padStart(2,"0");
const ymd=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const today=()=>ymd(new Date());
const pdate=s=>{const [y,m,d]=String(s).split("-").map(Number);return new Date(y,(m||1)-1,d||1)};
const fdate=(s,o)=>pdate(s).toLocaleDateString("en-IN",o||{day:"numeric",month:"short"});
const daysBetween=(a,b)=>Math.round((pdate(b)-pdate(a))/864e5);
const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const clone=o=>JSON.parse(JSON.stringify(o));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const byDate=(a,b)=>a.date.localeCompare(b.date)||(a.at||0)-(b.at||0);
const blank=()=>({id:null,date:today(),name:"",ex:[],wu:{done:{},skip:{},off:false},dis:[],rix:0});
const newSet=()=>({kg:"",reps:"",rpe:""});
const e1rm=(kg,r)=>kg>0&&r>0?(r===1?kg:kg*(1+r/30)):0;
const half=n=>Math.round(n*2)/2;
const setTxt=s=>{const k=num(s.kg),r=num(s.reps),p=num(s.rpe);return (k?fmt(k)+"×"+(r!=null?fmt(r):"–"):(r!=null?fmt(r)+" reps":"–"))+(p?" @"+fmt(p):"")};
const list=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" and "+a[a.length-1];
const mlist=ms=>list(ms.map(m=>ML[m].toLowerCase()));
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);

let S={workouts:[],routines:[],custom:[],draft:blank(),tab:"log",prog:null,rdraft:null,blocked:false,wk:0,formOpen:new Set(),wuOpen:null,libG:"All"};

/* =================== Storage (unchanged format: draft, meta, w-*) =================== */
const B={mode:"local",col:null,
  async init(){try{const C=window.claude;if(C&&C.use){const [db,user]=await Promise.all([C.use("db"),C.use("user")]);const id=user?await user.id():null;let cw=null;try{cw=user&&user.can?await user.can("data.write"):null}catch(e){}if(db&&id&&cw===false)this.viewOnly=true;if(db&&id&&cw!==false){this.col=db.collection("data/users/"+id);this.mode="db"}}}catch(e){}},
  async load(){
    if(this.mode==="db"){const snap=await Promise.race([this.col.get(),sleep(10000).then(()=>{throw {code:"timeout"}})]);return snap.docs.filter(d=>d.exists).map(d=>({id:d.id,data:clone(d.data())}))}
    const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(LP))out.push({id:k.slice(LP.length),data:JSON.parse(localStorage.getItem(k))})}}catch(e){}
    return out;
  },
  set(id,data){if(this.mode==="db")return this.col.doc(id).set(data);try{localStorage.setItem(LP+id,JSON.stringify(data))}catch(e){}return Promise.resolve()},
  del(id){if(this.mode==="db")return this.col.doc(id).delete();try{localStorage.removeItem(LP+id)}catch(e){}return Promise.resolve()}
};
function saveAllLocal(){for(const w of S.workouts){const b={...w};delete b.id;B.set(w.id,b)}B.set("meta",{routines:S.routines,custom:S.custom});B.set("draft",S.draft);for(const p of (S.photos||[]))PH.set(p.id,p).catch(()=>{})}
function modeText(){return B.mode==="db"?"Saved to your account automatically, so it's there on any device.":B.viewOnly?"Saved on this phone only (this link gives you view access, so your data stays in this browser).":"Saved in this browser only."}
const Q={};
function queue(id,fn){
  if(S.blocked)return;
  Q[id]=(Q[id]||Promise.resolve()).then(fn).catch(async e=>{if(e&&e.code==="unavailable"){await sleep(400+Math.random()*900);return fn()}throw e})
    .catch(e=>{if(e&&e.code==="invalid_argument"&&B.mode==="db"){B.mode="local";B.viewOnly=true;saveAllLocal();const m=document.querySelector("#mode");if(m)m.textContent=modeText();toast("Saving on this phone instead");return}throw e}).catch(e=>toast(e&&e.code==="quota_exceeded"?"Storage is full. Delete some old workouts.":"Couldn't save. Check your connection."));
}
const write=(id,data)=>{const body=clone(data);queue(id,()=>B.set(id,body))};
const remove=id=>queue(id,()=>B.del(id));
let dT;function saveDraft(){clearTimeout(dT);dT=setTimeout(()=>write("draft",S.draft),700)}
const saveMeta=()=>write("meta",{routines:S.routines,custom:S.custom});

let tT;function toast(msg,gold){const t=$("#toast");t.textContent=msg;t.className="toast on"+(gold?" gold":"");clearTimeout(tT);tT=setTimeout(()=>t.className="toast",gold?4200:2600)}
function arm(btn,label,fn){
  if(btn.dataset.armed){fn();return}
  const old=btn.textContent;btn.dataset.armed="1";btn.textContent=label;btn.classList.add("armed");
  setTimeout(()=>{if(btn.isConnected&&btn.dataset.armed){delete btn.dataset.armed;btn.textContent=old;btn.classList.remove("armed")}},3200);
}
let openSheets=0,lockY=0;
function lock(){lockY=window.scrollY;const b=document.body.style;b.position="fixed";b.top=-lockY+"px";b.left="0";b.right="0";b.overflow="hidden"}
function unlock(){const b=document.body.style;b.position=b.top=b.left=b.right=b.overflow="";window.scrollTo(0,lockY)}
function openSheet(id){const el=$("#"+id);if(el.hidden){el.hidden=false;if(!openSheets++)lock()}}
function closeSheet(id){const el=$("#"+id);if(!el.hidden){el.hidden=true;openSheets=Math.max(0,openSheets-1);if(!openSheets)unlock()}}

/* =================== Records and history =================== */
function records(exclude){
  const R={};
  for(const w of [...S.workouts].sort(byDate)){
    if(w.id===exclude)continue;
    for(const e of w.ex)for(const s of e.sets){
      const kg=s.kg||0,r=s.reps||0;if(!kg&&!r)continue;
      const o=R[e.n]||(R[e.n]={kg:-1,kgReps:0,kgW:null,kgDate:"",e1:0,e1W:null});
      if(kg>o.kg||(kg===o.kg&&r>o.kgReps)){o.kg=kg;o.kgReps=r;o.kgW=w.id;o.kgDate=w.date}
      const x=e1rm(kg,r);if(x>o.e1){o.e1=x;o.e1W=w.id}
    }
  }
  return R;
}
function lastFor(n,exclude){
  let best=null;
  for(const w of S.workouts){if(w.id===exclude)continue;const e=w.ex.find(x=>x.n===n);if(e&&e.sets.length&&(!best||byDate(w,best.w)>0))best={w,e}}
  return best;
}
function prevSession(n,w){
  let best=null;
  for(const x of S.workouts){if(x.id===w.id||byDate(x,w)>=0)continue;const e=x.ex.find(y=>y.n===n);if(e&&e.sets.length&&(!best||byDate(x,best.w)>0))best={w:x,e}}
  return best;
}
const isPR=(s,r)=>!!r&&r.kg>0&&num(s.kg)>r.kg&&num(s.reps)>0;
function prRef(e,j,R){const r=R[e.n];if(!r)return null;let kg=r.kg,e1=r.e1;for(let i=0;i<j;i++){const s=e.sets[i],k=num(s.kg)||0,rp=num(s.reps)||0;if(rp>0){kg=Math.max(kg,k);e1=Math.max(e1,e1rm(k,rp))}}return {kg,e1,kgReps:r.kgReps}}
const SING=new Set(["chest","upperBack","lowerBack"]),isPl=m=>!SING.has(m);
const allNames=()=>[...Object.keys(EX),...S.custom];
function usage(){const u={};for(const w of S.workouts)for(const e of w.ex)u[e.n]=(u[e.n]||0)+1;return u}
function bestOf(sets){let top=null,e1=0,reps=0;for(const s of sets){const k=num(s.kg)||0,r=num(s.reps)||0;if(!top||k>top.kg||(k===top.kg&&r>top.reps))top={kg:k,reps:r,rpe:num(s.rpe)};e1=Math.max(e1,e1rm(k,r));reps=Math.max(reps,r)}return {kg:top?top.kg:0,reps:top?top.reps:0,top,e1,maxReps:reps}}

/* =================== Coaching engine =================== */
const BIG=new Set(["chest","lats","upperBack","quads","hamstrings","glutes"]);
const TH=m=>BIG.has(m)?{en:6,hi:10}:m==="frontDelt"?{en:2,hi:8}:{en:4,hi:8};
const SEC=.4;
const status=(m,ms)=>{const v=ms[m]||0,t=TH(m);return v>=t.hi?3:v>=t.en?2:v>0?1:0};
const STL=["not trained","some work","enough","high volume"];
function setWeight(s,planned){const r=num(s.reps),k=num(s.kg),p=num(s.rpe);if(r==null&&k==null)return planned?1:0;return p!=null&&p<=6?.5:1}
function analyse(ex,planned){
  const ms={},pri={},pats={},lst=[],unknown=[];let logged=0,hard=0,rpeN=0,rpeSum=0;
  for(const e of ex){
    const I=info(e.n);let n=0;
    for(const s of e.sets){n+=setWeight(s,planned);const r=num(s.reps),k=num(s.kg);if(r!=null||k!=null){logged++;const p=num(s.rpe);if(p!=null){rpeN++;rpeSum+=p;if(p>=9.5)hard++}}}
    if(!I){unknown.push(e.n);continue}
    if(!n)continue;
    for(const m of I.p){ms[m]=(ms[m]||0)+n;pri[m]=(pri[m]||0)+n}
    for(const m of I.s)ms[m]=(ms[m]||0)+n*SEC;
    (pats[I.pat]=pats[I.pat]||[]).push(e.n);lst.push({n:e.n,I,sets:n});
  }
  return {ms,pri,pats,list:lst,logged,hard,rpeN,rpeAvg:rpeN?rpeSum/rpeN:null,unknown,total:lst.reduce((a,x)=>a+x.sets,0)};
}
const DAY={
  push:{l:"Push day",m:["chest","sideDelt","triceps","frontDelt"],pat:["hp"]},
  pull:{l:"Pull day",m:["lats","upperBack","rearDelt","biceps"],pat:["vl","hl"]},
  legs:{l:"Leg day",m:["quads","hamstrings","glutes","calves"],pat:["sq","hi"]},
  shoulders:{l:"Shoulder day",m:["sideDelt","frontDelt","rearDelt","traps"],pat:["vp"]},
  arms:{l:"Arm day",m:["biceps","triceps","forearms"],pat:[]},
  glutes:{l:"Glute and hamstring day",m:["glutes","hamstrings","adductors"],pat:["hi"]},
  upper:{l:"Upper body day",m:["chest","lats","upperBack","sideDelt","biceps","triceps"],pat:["hp","hl","vl"]},
  full:{l:"Full body day",m:["quads","hamstrings","chest","upperBack","lats","sideDelt"],pat:["sq","hi","hp","hl"]}
};
const PAT_MUSCLE={hp:"chest",vp:"frontDelt",hl:"upperBack",vl:"lats",sq:"quads",hi:"hamstrings"};
const KW=[[/push|chest/i,"push"],[/pull|back/i,"pull"],[/glute|ham/i,"glutes"],[/leg|lower|squat/i,"legs"],[/shoulder|delt/i,"shoulders"],[/\barms?\b|bicep|tricep/i,"arms"],[/upper/i,"upper"],[/full/i,"full"]];
const FAM={push:["chest","frontDelt","triceps"],pull:["lats","upperBack","rearDelt","biceps","traps"],legs:["quads","hamstrings","glutes","calves","adductors"],delts:["frontDelt","sideDelt","rearDelt"],arms:["biceps","triceps","forearms"]};
function classify(A,name){
  for(const [re,d] of KW)if(re.test(name||""))return d;
  const p=A.pri,tot=Object.keys(p).filter(m=>!["abs","obliques"].includes(m)).reduce((a,m)=>a+p[m],0);
  if(!tot)return null;
  const sh=k=>FAM[k].reduce((a,m)=>a+(p[m]||0),0)/tot;
  const legs=sh("legs"),push=sh("push"),pull=sh("pull"),delts=sh("delts"),arms=sh("arms");
  if(legs>=.6)return (p.quads||0)<legs*tot*.15?"glutes":"legs";
  if(delts>=.5)return "shoulders";
  if(arms>=.6)return "arms";
  if(legs>=.25&&push+pull>=.25)return "full";
  if(push>=.6)return "push";
  if(pull>=.6)return "pull";
  if(push+pull>=.6)return "upper";
  return legs>=push&&legs>=pull?"legs":push>=pull?"push":"pull";
}
function recovering(exclude,ref){
  const out={};
  for(const w of S.workouts){
    if(w.id===exclude)continue;const d=daysBetween(w.date,ref);if(d<1||d>2)continue;
    const A=analyse(w.ex,false);
    for(const m in A.pri)if(A.ms[m]>=TH(m).en&&(!out[m]||d<out[m].days))out[m]={days:d,sets:A.ms[m]};
  }
  return out;
}
function candidates(m,A,o){
  const u=o.usage,ex=o.exclude,out=[];
  for(const n in EX){
    const I=EX[n];if(!I.p.includes(m)||ex.has(n))continue;if(o.pat&&I.pat!==o.pat)continue;
    let sc=0;const k=u[n]||0;if(k)sc+=2+Math.min(k,6)*.3;
    const pi=POP.indexOf(n);if(pi>=0)sc+=.5+(POP.length-pi)*.005;const tt=tierOf(n);if(tt)sc+=TB[tt];
    if(ODD.has(n))sc-=1;if(I.g==="Full body")sc-=3;
    for(const q of I.p)if(q!==m&&status(q,A.ms)>=2)sc-=2.5;
    for(const q of I.s)if(status(q,A.ms)>=3)sc-=1;
    const hasComp=A.list.some(x=>x.I.c&&x.I.p.includes(m));if(I.c&&!hasComp)sc+=1.5;if(!I.c&&hasComp)sc+=1.5;if(I.c)for(const q of I.s)if(status(q,A.ms)===2)sc-=1;
    if(I.pat!=="is"&&I.pat!=="co"&&A.list.some(x=>x.I.pat===I.pat&&x.I.p.some(q=>I.p.includes(q))))sc-=3;
    out.push({n,sc});
  }
  return out.sort((a,b)=>b.sc-a.sc||a.n.localeCompare(b.n));
}
function redundancy(A){
  const out=[];
  for(let i=1;i<A.list.length;i++){
    const x=A.list[i];if(x.I.pat==="co")continue;
    for(let j=0;j<i;j++){
      const y=A.list[j],sh=x.I.p.filter(m=>y.I.p.includes(m));
      if(sh.length&&x.I.pat===y.I.pat&&x.I.ang===y.I.ang&&sh.some(m=>status(m,A.ms)>=2)){out.push({n:x.n,with:y.n,m:sh[0],pat:x.I.pat});break}
    }
  }
  return out;
}
const OPENER={push:"Barbell Bench Press",pull:"Lat Pulldown",legs:"Back Squat"};
function startPlan(){
  const d=S.draft,fam={push:null,pull:null,legs:null},first={push:{},pull:{},legs:{}};
  const map={push:["push"],pull:["pull"],legs:["legs"],glutes:["legs"],upper:["push","pull"],full:["push","pull","legs"],shoulders:["push"],arms:[]};
  for(const w of S.workouts){
    if(w.id===d.id)continue;const day=classify(analyse(w.ex,false),w.name);if(!day)continue;
    const ago=daysBetween(w.date,d.date);if(ago<0)continue;
    for(const f of map[day]){if(fam[f]==null||ago<fam[f])fam[f]=ago;const n=w.ex[0]&&w.ex[0].n;if(n&&info(n)&&info(n).c)first[f][n]=(first[f][n]||0)+1}
  }
  const known=Object.keys(fam).filter(f=>fam[f]!=null);
  if(!known.length)return {start:true,fresh:true};
  const order=Object.keys(fam).sort((a,b)=>(fam[b]==null?1e9:fam[b])-(fam[a]==null?1e9:fam[a]));
  const pick=f=>Object.keys(first[f]).sort((a,b)=>first[f][b]-first[f][a])[0]||OPENER[f];
  const nm={push:"Push",pull:"Pull",legs:"Legs"};
  const ago=f=>fam[f]==null?"not logged yet":fam[f]===0?"trained today":fam[f]===1?"1 day ago":fam[f]+" days ago";
  const top=order[0];
  return {start:true,fam,order,rec:{n:pick(top),f:top},alt:{n:pick(order[1]),f:order[1]},
    why:`${nm[top]} ${fam[top]==null?"hasn't been logged yet":"was last trained "+ago(top)}, the longest rest of your main areas, so it's the most recovered. Open with your main compound lift while you're fresh.`,
    chips:order.map(f=>`${nm[f]}: ${ago(f)}`)};
}
function coachPlan(){
  const d=S.draft,A=analyse(d.ex,true);
  if(!A.list.length)return {...startPlan(),A,unknown:A.unknown};
  const day=classify(A,d.name)||"full",T=DAY[day],u=usage();
  const rec=recovering(d.id,d.date),dis=new Set(d.dis||[]);
  const done=Object.keys(A.ms).filter(m=>status(m,A.ms)>=2).sort((a,b)=>A.ms[b]-A.ms[a]);
  const needsAll=T.m.filter(m=>status(m,A.ms)<2);
  const recov=needsAll.filter(m=>rec[m]&&!A.pri[m]);
  const needs=needsAll.filter(m=>!dis.has(m)&&!recov.includes(m)).sort((a,b)=>status(a,A.ms)-status(b,A.ms)||T.m.indexOf(a)-T.m.indexOf(b));
  const missPat=T.pat.filter(p=>!A.pats[p]&&!dis.has("pat:"+p)&&!recov.includes(PAT_MUSCLE[p]));
  const sessionSets=A.total,fatigue=sessionSets>=26||A.hard>=6;
  const notes=redundancy(A).map(r=>`${r.n} repeats the ${PATL[r.pat].toLowerCase()} you already did with ${r.with}, and ${ML[r.m].toLowerCase()} already has ${f1(A.ms[r.m])} sets. Fine as extra volume, but a third would add fatigue more than growth.`);
  for(const m in A.pri)if(rec[m])notes.push(`${ML[m]} ${isPl(m)?"were":"was"} trained hard ${rec[m].days===1?"yesterday":"2 days ago"} (${f1(rec[m].sets)} sets). Keep today's ${ML[m].toLowerCase()} work light.`);
  let focus=null,pat=null,kind="";
  if(!fatigue){
    if(missPat.length){pat=missPat[0];focus=PAT_MUSCLE[pat];kind="pattern"}
    else if(needs.length){focus=needs[0];kind="muscle"}
    else if(!A.ms.abs&&!dis.has("abs")){focus="abs";kind="finisher"}
  }
  const plan={A,day,T,done,needs:needsAll,recov,rec,notes,fatigue,sessionSets,unknown:A.unknown};
  const doneT=T.m.filter(m=>status(m,A.ms)>=2);
  const coveredPats=Object.keys(A.pats).filter(p=>!["is","co"].includes(p)).map(p=>PATL[p].toLowerCase());
  if(!focus){
    plan.headline=fatigue
      ?`You've logged ${sessionSets} sets${A.hard?`, ${A.hard} of them near failure`:""}. That's a full session; more volume now is unlikely to add results and will slow recovery. Wrap up or finish with light core work.`
      :`Everything a ${T.l.toLowerCase()} needs is covered: ${mlist(doneT)}. Extra sets now would mostly add fatigue. You can finish here.`;
    return plan;
  }
  const exclude=new Set(d.ex.map(e=>e.n));
  const c=candidates(focus,A,{usage:u,exclude,pat:kind==="pattern"?pat:null});
  if(!c.length){plan.headline=`Nice work. Nothing obvious left to add for ${ML[focus].toLowerCase()}.`;return plan}
  const pick=c[(d.rix||0)%c.length];
  const I=EX[pick.n],have=A.ms[focus]||0,st=status(focus,A.ms);
  const sat=done.filter(m=>!I.p.includes(m)&&!I.s.includes(m)).slice(0,2);
  let why="";
  if(kind==="pattern")why=`A ${T.l.toLowerCase()} works best with a ${PATL[pat].toLowerCase()}, and you haven't done one yet${coveredPats.length?` (so far: ${list(coveredPats)})`:""}. ${pick.n} fills that gap.`;
  else if(kind==="finisher")why=`Your main areas are covered. If you have energy left, ${pick.n} is a short core finisher that won't eat into your recovery. Skip it if you're done.`;
  else{const pl=isPl(focus),them=pl?"them":"it";why=`${ML[focus]} ${st===0?`${pl?"haven't":"hasn't"} been trained yet today`:`${pl?"have":"has"} ${f1(have)} sets so far, below the ${TH(focus).en} that usually make a productive session`}. ${I.c?`${pick.n} is a compound move that hits ${them} directly.`:`${pick.n} isolates ${them}${sat.length?`, adding work without more ${mlist(sat)} fatigue`:""}.`}`}
  if(TIERS[pick.n]&&"SA".includes(TIERS[pick.n][0]))why+=` It's rated ${TIERS[pick.n][0]} tier for muscle growth (${TIERS[pick.n][1]}).`;
  if(u[pick.n])why+=` You've done it ${u[pick.n]} time${u[pick.n]>1?"s":""} before.`;
  const top=doneT.length?doneT:done.slice(0,1);
  const nextM=kind==="muscle"?needs.find(m=>m!==focus):null;
  const patDone=Object.keys(A.pats).map(p=>`${PATL[p].toLowerCase()} (${A.pats[p].join(", ")})`);
  const t3=top.slice(0,3);
  plan.headline=(patDone.length?`You've done ${list(patDone)}. `:"")+(top.length
    ?`${cap(mlist(t3))} ${t3.length>1||isPl(t3[0])?"have":"has"} had enough work${top.some(m=>status(m,A.ms)>=3)?" and volume is already high":""}. Instead of more ${ML[top[0]].toLowerCase()} work, move on to ${ML[focus].toLowerCase()}${nextM?` or ${ML[nextM].toLowerCase()}`:""}.`
    :`Next, bring in ${ML[focus].toLowerCase()}${nextM?` and ${ML[nextM].toLowerCase()}`:""}.`);
  let alt=null;
  if(nextM){const c2=candidates(nextM,A,{usage:u,exclude:new Set([...exclude,pick.n])});if(c2.length)alt={n:c2[0].n,m:nextM}}
  if(!alt&&c.length>1){const a=c.find(x=>x.n!==pick.n&&EX[x.n].eq!==I.eq)||c.find(x=>x.n!==pick.n);if(a)alt={n:a.n,m:focus}}
  Object.assign(plan,{focus,kind,pat,pick:pick.n,why,alt,ncands:c.length,dismissKey:kind==="pattern"?"pat:"+pat:focus});
  return plan;
}

/* =================== Set feedback and targets =================== */
/* Recommended sets x reps for muscle and strength gain, by exercise type */
const EQL={bb:"Barbell",db:"Dumbbell",cb:"Cable",mc:"Machine",sm:"Smith machine",bw:"Bodyweight",kb:"Kettlebell",ot:"Other"};
const TIMED=/Plank|Dead Hang|Plate Pinch|Farmer's Carry|Sled Push/;
function repRange(n){
  const I=info(n);if(!I)return null;
  if(TIMED.test(n))return {lo:20,hi:60,sets:"3",unit:"sec",rest:"60–90 s",why:"Timed exercise: enter the seconds in the reps box. Add time or load once 60 s feels easy."};
  if(I.pat==="fb"&&I.c)return {lo:2,hi:5,sets:"3–5",rest:"2–3 min",why:"Explosive lifts stay low-rep so speed and technique stay sharp."};
  if(I.g==="Calves")return {lo:10,hi:20,sets:"3–4",rest:"60–90 s",why:"Calves respond well to higher reps with a full stretch and a pause."};
  if(I.pat==="co")return {lo:10,hi:20,sets:"3",rest:"60 s",why:"Slow, controlled higher reps train the core best."};
  if(I.c&&I.eq==="bw")return /Push-up/.test(n)?{lo:10,hi:20,sets:"3",rest:"90 s",why:"Push-ups need higher reps to be hard enough; add weight once 20 is easy."}:{lo:6,hi:12,sets:"3",rest:"2 min",why:"Bodyweight pulls and dips build muscle in this range; add weight once 12 is easy."};
  if(I.c&&(I.eq==="bb"||I.eq==="sm")&&["sq","hi","hp","vp"].includes(I.pat))return {lo:5,hi:8,sets:"3–4",rest:"2–3 min",why:"Heavy barbell lifts build strength and size best with lower reps and longer rest."};
  if(I.c&&(I.eq==="bb"||I.eq==="sm"))return {lo:6,hi:10,sets:"3–4",rest:"2 min",why:"Heavy rows and pulls work well with moderate reps and strict form."};
  if(I.c)return {lo:8,hi:12,sets:"3",rest:"90 s–2 min",why:"The classic muscle-building range for dumbbell, cable and machine compounds."};
  if(I.p.some(m=>["sideDelt","rearDelt","forearms"].includes(m)))return {lo:12,hi:20,sets:"3–4",rest:"60 s",why:"Small muscles like side and rear delts grow best with lighter weight and higher reps."};
  return {lo:10,hi:15,sets:"3",rest:"60–90 s",why:"Isolation moves work best with moderate weight, full range and a squeeze."};
}
const rangeTxt=R=>`${R.lo}–${R.hi}${R.unit?" s":""}`;
const aimTxt=R=>`${R.sets} sets × ${R.lo}–${R.hi} ${R.unit?"seconds":"reps"}`;
function target(n,L){
  if(!L)return null;const I=info(n);const sets=L.e.sets.filter(s=>(s.reps||0)>0);if(!sets.length)return null;
  const top=Math.max(...sets.map(s=>s.kg||0)),ts=sets.filter(s=>(s.kg||0)===top),lo=Math.min(...ts.map(s=>s.reps)),hi=Math.max(...ts.map(s=>s.reps));
  const rp=ts.map(s=>s.rpe).filter(v=>v!=null),hard=rp.length?Math.max(...rp):null;
  const RR=repRange(n);
  if(top<=0){if(RR&&RR.unit)return {t:`${fmt(hi+5)} seconds`,why:"5 seconds more than last time"};return {t:`${fmt(hi+1)} reps`,why:"one more rep than last time"}}
  const inc=I&&(I.eq==="bb"||I.eq==="sm")&&(I.pat==="sq"||I.pat==="hi")?5:I&&I.eq==="db"?2:2.5;
  if(RR&&!RR.unit){
    if(lo>=RR.hi&&(hard==null||hard<=9))return {t:`${fmt(top+inc)} kg × ${RR.lo}–${RR.lo+2}`,why:`you reached the top of the ${rangeTxt(RR)} range last time, so add weight and build back up`};
    if(hi<RR.lo)return {t:`${fmt(Math.max(0,top-inc))} kg × ${RR.lo}+`,why:`last time was below the ${rangeTxt(RR)} range, so go a little lighter`};
    return {t:`${fmt(top)} kg × ${fmt(Math.min(lo+1,RR.hi))}`,why:`add a rep (range ${rangeTxt(RR)}) before you add weight`};
  }
  if(ts.length>=2&&lo===hi&&(hard==null||hard<=8))return {t:`${fmt(top+inc)} kg × ${fmt(lo)}`,why:`you hit ${fmt(lo)} reps on every top set last time, so add weight`};
  return {t:`${fmt(top)} kg × ${fmt(lo+1)}`,why:"add a rep before you add weight"};
}
function setFeedback(e,j,R,L){
  const s=e.sets[j],k=num(s.kg)||0,r=num(s.reps),p=num(s.rpe);if(r==null)return {t:"",c:""};
  const out=[];let c="";const rec=prRef(e,j,R);
  if(isPR(s,rec)){out.push("New heaviest set");c="gold"}
  else if(rec&&rec.e1>0&&k>0&&e1rm(k,r)>rec.e1+.01){out.push(`New best est. 1RM: ${fmt(half(e1rm(k,r)))} kg`);c="gold"}
  const ls=L&&(L.e.sets[j]||L.e.sets[L.e.sets.length-1]);
  if(ls&&!c){
    const lk=ls.kg||0,lr=ls.reps||0;
    if(k>lk){out.push(`+${fmt(k-lk)} kg vs last time`);c="up"}
    else if(k===lk){if(r>lr){out.push(`+${fmt(r-lr)} rep${r-lr>1?"s":""} vs last time`);c="up"}else if(r===lr)out.push("Matched last time");else{out.push(`${fmt(lr-r)} rep${lr-r>1?"s":""} short of last time`);c="down"}}
    else out.push(`${fmt(lk-k)} kg lighter than last time`);
  }
  const RR=repRange(e.n);let rangeMsg=false;
  if(RR&&!RR.unit&&k>0){
    if(r>RR.hi&&(p==null||p<=8)){out.push(`Above the ${rangeTxt(RR)} range: add 2.5–5 kg next set`);rangeMsg=true}
    else if(r<RR.lo){out.push(`Below the ${rangeTxt(RR)} range: go 5–10% lighter next set`);rangeMsg=true;if(!c)c="down"}
  }
  if(rangeMsg){}
  else if(p!=null){
    if(p<=6)out.push("Felt easy: add 2.5–5 kg next set");
    else if(p<=8)out.push("Good working effort: keep this weight");
    else if(p<=9)out.push("Hard: keep the weight, expect a rep or two fewer");
    else{out.push("All-out: drop 5–10% or end this exercise");if(c!=="gold")c="down"}
  }else{
    const pv=j>0?e.sets[j-1]:null,pr=pv?num(pv.reps):null;
    if(pv&&num(pv.kg)===num(s.kg)&&pr&&r<=pr*.7){out.push(`Reps fell from ${fmt(pr)} to ${fmt(r)}: fatigue is building, one more set at most`);c="down"}
    else if(!out.length)out.push("Add RPE to get advice for your next set");
  }
  return {t:out.join(" · "),c};
}
function ramp(W,I){
  if(!W||W<=0||!I)return [];const step=I.eq==="db"?2:2.5,rd=v=>Math.round(v/step)*step,out=[];
  if(I.eq==="bb"||I.eq==="sm"){if(W>=40)out.push({kg:20,reps:10,l:"Empty bar"});for(const [p,rp] of [[.4,5],[.6,3],[.8,2]]){const k=rd(W*p);if(k>20&&k<W&&!out.some(o=>o.kg===k))out.push({kg:k,reps:rp})}}
  else for(const [p,rp] of [[.5,8],[.75,3]]){const k=rd(W*p);if(k>0&&k<W&&!out.some(o=>o.kg===k))out.push({kg:k,reps:rp})}
  return out;
}
const HEAVY=I=>I&&I.c&&["sq","hi","hp","vp","hl","vl"].includes(I.pat)&&["bb","sm","db","mc"].includes(I.eq);
function workingWeight(e){const f=e.sets.map(s=>num(s.kg)).find(v=>v>0);if(f)return f;const L=lastFor(e.n,S.draft.id);return L?Math.max(...L.e.sets.map(s=>s.kg||0)):0}

/* =================== Muscle map =================== */
const SIL="M80,8 C70,8 64,16 64,27 C64,36 68,42 72,44 L72,52 C64,55 52,56 44,62 C38,66 36,74 36,84 L34,120 C32,134 30,150 28,170 L26,186 C25,192 30,194 32,188 L38,168 C42,150 44,136 46,122 L50,100 L54,130 C55,150 56,165 58,176 C56,210 56,240 60,266 C60,280 58,300 60,330 C61,350 62,366 62,378 L56,388 C54,392 58,394 64,394 L72,392 C72,380 70,364 72,346 C74,320 76,296 76,270 C77,240 78,210 80,186 Z";
const DELT_SIDE="M52,59 C42,60 36,68 36,84 C38,86 40,86 42,84 C44,74 48,66 56,62 Z",DELT_IN="M56,62 C48,66 44,74 42,84 C47,84 54,78 58,70 Z",ARM="M43,87 C39,99 38,111 40,122 C44,122 48,115 49,104 C49,96 47,90 43,87 Z",FORE="M39,126 C35,140 31,156 30,172 C33,174 35,174 37,170 C41,156 45,142 47,126 Z";
const SH={
  front:[["traps","M73,47 C68,53 60,56 52,59 L64,61 L74,55 Z"],["sideDelt",DELT_SIDE],["frontDelt",DELT_IN],["chest","M79,62 L61,63 C57,70 55,82 57,94 C64,100 72,100 79,97 Z"],["biceps",ARM],["forearms",FORE],["obliques","M68,101 C62,111 58,128 60,150 L64,162 L71,158 C69,140 69,120 70,101 Z"],["abs","M71,100 L79,100 L79,160 L72,158 C70,140 70,120 71,100 Z"],[null,"M71,116 L79,116 M71,131 L79,131 M71,145 L79,145"],["quads","M60,180 C56,200 56,230 60,258 C64,264 72,264 75,256 C77,230 76,205 74,184 Z"],["adductors","M78,188 L75,190 C75,205 75,222 77,236 C79,220 80,200 78,188 Z"],["calves","M60,282 C57,296 58,316 61,330 L65,330 C64,312 64,296 64,282 Z"]],
  back:[["traps","M80,40 L73,46 C67,52 59,56 52,60 L64,64 L72,77 L80,106 Z"],["sideDelt",DELT_SIDE],["rearDelt",DELT_IN],["upperBack","M63,65 L57,64 C53,72 54,84 58,92 L70,95 L72,79 Z"],["lats","M58,94 C54,106 56,124 62,140 L74,150 L75,126 L71,96 Z"],["lowerBack","M73,128 L79,128 L79,166 L70,164 C70,152 72,140 73,128 Z"],["triceps",ARM],["forearms",FORE],["glutes","M80,166 L64,168 C58,176 57,190 62,202 C70,208 76,206 80,200 Z"],["hamstrings","M62,206 C58,224 58,244 62,262 L74,262 C77,244 77,224 76,208 Z"],["adductors","M79,206 L77,208 C78,222 78,236 77,246 C79,236 80,220 79,206 Z"],["calves","M60,276 C55,290 56,310 61,326 L70,326 C73,308 73,290 70,276 Z"]]
};
let mapN=0;const CAPS={};
function bodyMap(lv,key,caps,defCap){
  const id="ht"+(++mapN);CAPS[key]={caps,def:defCap||"Tap a muscle to see its sets"};
  const fill=m=>{const L=lv[m];if(!L)return "var(--musc)";if(L.k==="p")return "var(--acc)";if(L.k==="s")return `url(#${id})`;if(L.k==="g")return "var(--gold)";return `color-mix(in srgb,var(--acc) ${Math.round(22+L.v*78)}%,var(--musc))`};
  const fig=(view,x)=>{const h=SH[view].map(([m,d])=>m?`<path d="${d}" data-m="${m}" style="fill:${fill(m)}"><title>${esc(ML[m])}</title></path>`:`<path d="${d}" class="ln"/>`).join("");
    return `<g transform="translate(${x} 0)"><path d="${SIL}" class="sil"/><path d="${SIL}" class="sil" transform="matrix(-1 0 0 1 160 0)"/>${h}<g transform="matrix(-1 0 0 1 160 0)">${h}</g></g>`};
  return `<div class="mapwrap" data-k="${esc(key)}"><svg class="map" viewBox="0 0 340 398" role="img" aria-label="Muscle map, front and back"><defs><pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" style="fill:var(--musc)"/><rect width="2.4" height="5" style="fill:var(--acc)"/></pattern></defs>${fig("front",0)}${fig("back",180)}</svg><div class="mapfoot"><span>Front</span><span>Back</span></div><p class="mapcap">${esc(CAPS[key].def)}</p></div>`;
}
document.addEventListener("click",e=>{
  const p=e.target.closest(".mapwrap [data-m]");if(!p)return;
  const w=p.closest(".mapwrap"),m=p.dataset.m,c=CAPS[w.dataset.k];
  w.querySelectorAll("[data-m].sel").forEach(x=>x.classList.remove("sel"));w.querySelectorAll(`[data-m="${m}"]`).forEach(x=>x.classList.add("sel"));
  w.querySelector(".mapcap").textContent=(c&&c.caps[m])||`${ML[m]}: no work yet`;
});

/* =================== Log tab =================== */
function exCard(e,i,R,count,red){
  const L=lastFor(e.n,S.draft.id),r=R[e.n],I=info(e.n),T=target(e.n,L);
  const meta=L?`<span>Last, ${esc(fdate(L.w.date))}: ${esc(L.e.sets.map(setTxt).join(" · "))}</span>`:`<span>First time logging this</span>`;
  const best=r&&r.kg>0?`<span class="best">Best ${esc(fmt(r.kg))} kg × ${esc(fmt(r.kgReps))}</span>`:"";
  const RR=repRange(e.n);
  const aim=RR?`<p class="aim"><b>Aim: ${esc(aimTxt(RR))}</b> <span>· RPE 7–9 · rest ${esc(RR.rest)}</span><small>${esc(RR.why)}</small></p>`:"";
  const tg=aim+(T?`<p class="tgt"><b>Target today: ${esc(T.t)}</b> <span>${esc(T.why)}</span></p>`:"");
  const tags=I?`<span class="mtag">${esc(I.p.map(m=>ML[m]).join(", "))}${I.guess?" (guessed)":""}</span>`:`<span class="mtag">Custom, not analysed</span>`;
  const rd=red.find(x=>x.n===e.n);
  const rows=e.sets.map((s,j)=>{const ls=L&&L.e.sets[j],fb=setFeedback(e,j,R,L);return `<div class="setw" data-si="${j}"><div class="set${isPR(s,prRef(e,j,R))?" pr":""}">
    <span class="sn">${j+1}</span>
    <input class="num" id="kg-${i}-${j}" data-f="kg" inputmode="decimal" enterkeyhint="next" value="${esc(s.kg)}" placeholder="${ls&&ls.kg!=null?esc(fmt(ls.kg)):"kg"}" aria-label="Set ${j+1} weight in kg">
    <input class="num" id="rp-${i}-${j}" data-f="reps" inputmode="numeric" enterkeyhint="next" value="${esc(s.reps)}" placeholder="${ls&&ls.reps!=null?esc(fmt(ls.reps)):RR?esc(RR.lo+"–"+RR.hi):"reps"}" aria-label="Set ${j+1} reps">
    <select id="rpe-${i}-${j}" data-f="rpe" aria-label="Set ${j+1} RPE">${RPE.map(v=>`<option value="${v}"${String(v)===String(s.rpe)?" selected":""}>${v===""?"–":v}</option>`).join("")}</select>
    <button class="x" type="button" data-act="delset" aria-label="Delete set ${j+1}">×</button></div><p class="fb ${fb.c}">${esc(fb.t)}</p></div>`}).join("");
  const form=EX[e.n]?`<details class="form" data-n="${esc(e.n)}"${S.formOpen.has(e.n)?" open":""}><summary>Form check <span>${esc(EX[e.n].cue.slice(0,2).join(" · "))}</span></summary>
      <div class="cues">${EX[e.n].cue.map(c=>`<span>${esc(c)}</span>`).join("")}</div>
      <p class="watch"><b>Watch out for:</b> ${esc(EX[e.n].err.slice(0,2).join("; ").toLowerCase())}.</p>
      <button class="btn small" type="button" data-act="guide">Full technique guide</button></details>`:"";
  return `<article class="ex" data-ei="${i}">
    <div class="ex-h"><div><h3>${esc(e.n)} ${tb(e.n)}</h3>${tags}</div><div class="ex-hr"><button class="btn small swapb" type="button" data-act="swap" aria-label="Swap ${esc(e.n)} for another exercise">⇄ Swap</button>${rd?`<span class="warnchip" title="Overlaps with ${esc(rd.with)}">Overlaps ${esc(rd.with)}</span>`:""}</div></div>
    <p class="meta">${meta}${best}</p>${tg}
    <div class="wuwrap">${wuInner(e,i)}</div>
    <div class="sets"><div class="sh"><span>Set</span><span>kg</span><span>Reps</span><span>RPE</span><span></span></div>${rows}</div>
    <div class="ex-b"><button class="btn small" type="button" data-act="addset">+ Add set</button><button class="btn small ghost" type="button" data-act="addwu">+ Warm-up set</button>${L?`<button class="btn small" type="button" data-act="copy">Copy last time</button>`:""}<span class="sp"></span>
    <button class="btn small ghost" type="button" data-act="up" aria-label="Move up"${i===0?" disabled":""}>↑</button><button class="btn small ghost" type="button" data-act="down" aria-label="Move down"${i===count-1?" disabled":""}>↓</button><button class="btn small ghost" type="button" data-act="rm">Remove</button></div>
    ${form}
    <textarea id="nt-${i}" data-f="notes" rows="1" placeholder="Notes, e.g. shoulder felt tight" aria-label="Notes for ${esc(e.n)}">${esc(e.notes)}</textarea>
  </article>`;
}
function firstHeavyIndex(){return S.draft.ex.findIndex(x=>HEAVY(info(x.n)))}
/* Warm-up sets: required for a heavy compound lift when no earlier compound in the session already trained its main muscles */
function needsRamp(i){const e=S.draft.ex[i],I=info(e.n);if(!HEAVY(I))return false;return !S.draft.ex.slice(0,i).some(x=>{const J=info(x.n);return J&&J.c&&J.p.some(m=>I.p.includes(m))})}
function syncRamp(e,i){
  if(e.wuAuto===false)return false;
  const rs=needsRamp(i)?ramp(workingWeight(e),info(e.n)):[];
  const next=rs.map(x=>({kg:fmt(x.kg),reps:String(x.reps),done:false}));
  if(JSON.stringify(e.wu||[])===JSON.stringify(next))return false;
  if((e.wu||[]).some(w=>w.done))return false;
  e.wu=next;e.wuAuto=true;return true;
}
function wuInner(e,i){
  const w=e.wu||[];
  if(!w.length)return needsRamp(i)&&e.wuAuto!==false?`<p class="wuhint">Enter your set 1 weight and warm-up sets will appear here.</p>`:"";
  const doneN=w.filter(x=>x.done).length;
  return `<div class="wub"><p class="wul"><b>Warm-up sets</b> <span>${doneN}/${w.length} done · not counted in volume or records</span></p>${w.map((x,k)=>`<div class="set wset${x.done?" wdone":""}" data-wi="${k}"><span class="sn w">W</span><input class="num" id="wkg-${i}-${k}" data-wf="kg" inputmode="decimal" enterkeyhint="next" value="${esc(x.kg)}" placeholder="kg" aria-label="Warm-up set ${k+1} weight in kg"><input class="num" id="wrp-${i}-${k}" data-wf="reps" inputmode="numeric" enterkeyhint="next" value="${esc(x.reps)}" placeholder="reps" aria-label="Warm-up set ${k+1} reps"><button class="wck" type="button" data-act="wdone" aria-pressed="${x.done?"true":"false"}" aria-label="Warm-up set ${k+1} done">✓</button><button class="x" type="button" data-act="wdel" aria-label="Delete warm-up set ${k+1}">×</button></div>`).join("")}${e.wuAuto?`<p class="wuhint">Rest about a minute between these, then 2 minutes before your first working set.</p>`:""}</div>`;
}
function renderLog(){
  if(S.draft.ex.map((e,i)=>syncRamp(e,i)).some(Boolean))saveDraft();
  const d=S.draft,R=records(d.id),red=redundancy(analyse(d.ex,true));
  $("#d-date").value=d.date;$("#d-name").value=d.name;
  $("#editing").hidden=!d.id;if(d.id)$("#ed-date").textContent=fdate(d.date,{weekday:"short",day:"numeric",month:"short"});
  $("#save").textContent=d.id?"Save changes":"Finish workout";
  $("#exlist").innerHTML=d.ex.length?d.ex.map((e,i)=>exCard(e,i,R,d.ex.length,red)).join(""):`<div class="empty"><b>Blank workout</b>Tap “Add exercise” to pick from the list, start a routine, or use the coach's suggestion below.</div>`;
  totals();renderWarmup();renderCoach();
}
function totals(){
  let sets=0,vol=0;for(const e of S.draft.ex)for(const s of e.sets){const k=num(s.kg),r=num(s.reps);if(k!=null||r!=null)sets++;if(k&&r)vol+=k*r}
  $("#tot-sets").textContent=sets;$("#tot-vol").textContent=big(vol)+" kg";$("#save").disabled=!sets||S.blocked;
}
let cT;function soon(){clearTimeout(cT);cT=setTimeout(()=>{renderCoach();renderWarmup()},450)}
function addExercises(names){
  for(const n of names){const L=lastFor(n,S.draft.id);S.draft.ex.push({n,notes:"",sets:Array.from({length:L?Math.max(1,L.e.sets.length):3},newSet)})}
  S.draft.rix=0;renderLog();saveDraft();
}
function onLogInput(ev){
  const t=ev.target;
  if(t.dataset.wf){const card=t.closest(".ex"),e=S.draft.ex[+card.dataset.ei],k=+t.closest("[data-wi]").dataset.wi;e.wu[k][t.dataset.wf]=t.value;e.wuAuto=false;saveDraft();return}
  const f=t.dataset.f;if(!f)return;
  const card=t.closest(".ex"),i=+card.dataset.ei,e=S.draft.ex[i];
  if(f==="notes")e.notes=t.value;
  else{
    const w=t.closest(".setw"),j=+w.dataset.si;e.sets[j][f]=t.value;
    const R=records(S.draft.id),L=lastFor(e.n,S.draft.id);
    card.querySelectorAll(".setw").forEach(x=>{const k=+x.dataset.si,s=e.sets[k];if(!s)return;x.querySelector(".set").classList.toggle("pr",isPR(s,prRef(e,k,R)));const fb=setFeedback(e,k,R,L),p=x.querySelector(".fb");p.textContent=fb.t;p.className="fb "+fb.c});
    totals();soon();
    if(f==="kg"&&syncRamp(e,i))card.querySelector(".wuwrap").innerHTML=wuInner(e,i);
  }
  saveDraft();
}
$("#exlist").addEventListener("input",onLogInput);
$("#exlist").addEventListener("keydown",e=>{if(e.key!=="Enter"||!e.target.classList.contains("num"))return;e.preventDefault();const all=[...document.querySelectorAll("#exlist .num")],i=all.indexOf(e.target);if(all[i+1])all[i+1].focus();else e.target.blur()});
$("#exlist").addEventListener("change",onLogInput);
$("#exlist").addEventListener("toggle",e=>{const d=e.target;if(!d.matches||!d.matches("details.form"))return;if(d.open)S.formOpen.add(d.dataset.n);else S.formOpen.delete(d.dataset.n)},true);
$("#exlist").addEventListener("click",ev=>{
  const b=ev.target.closest("[data-act]");if(!b)return;
  const i=+b.closest(".ex").dataset.ei,ex=S.draft.ex,e=ex[i],act=b.dataset.act;
  if(act==="guide"){openGuide(e.n,false);return}
  if(act==="swap"){openPicker(ex.map(x=>x.n),ns=>swapExercise(i,ns[0]),{swap:e.n});return}
  if(act==="wdone"){const k=+b.closest("[data-wi]").dataset.wi;e.wu[k].done=!e.wu[k].done;b.closest(".wuwrap").innerHTML=wuInner(e,i);saveDraft();return}
  if(act==="wdel"){e.wu.splice(+b.closest("[data-wi]").dataset.wi,1);e.wuAuto=false;b.closest(".wuwrap").innerHTML=wuInner(e,i);saveDraft();return}
  if(act==="addwu"){const w=e.wu||(e.wu=[]),p=w[w.length-1];w.push({kg:p?p.kg:"",reps:p?p.reps:"",done:false});e.wuAuto=false;const el=b.closest(".ex").querySelector(".wuwrap");el.innerHTML=wuInner(e,i);saveDraft();const inp=el.querySelector(`#wkg-${i}-${w.length-1}`);if(inp)inp.focus();return}
  if(act==="addset"){const p=e.sets[e.sets.length-1];e.sets.push(p?{kg:p.kg,reps:p.reps,rpe:""}:newSet())}
  else if(act==="delset"){e.sets.splice(+b.closest(".setw").dataset.si,1);if(!e.sets.length)e.sets.push(newSet())}
  else if(act==="copy"){const L=lastFor(e.n,S.draft.id);if(L)e.sets=L.e.sets.map(s=>({kg:fmt(s.kg),reps:fmt(s.reps),rpe:s.rpe!=null?String(s.rpe):""}))}
  else if(act==="up"&&i>0)[ex[i-1],ex[i]]=[ex[i],ex[i-1]];
  else if(act==="down"&&i<ex.length-1)[ex[i+1],ex[i]]=[ex[i],ex[i+1]];
  else if(act==="rm"){arm(b,"Tap to remove",()=>{ex.splice(i,1);renderLog();saveDraft()});return}
  renderLog();saveDraft();
  if(act==="addset"){const el=$(`#kg-${i}-${S.draft.ex[i].sets.length-1}`);if(el)el.focus()}
});
$("#d-date").addEventListener("change",e=>{S.draft.date=e.target.value||today();saveDraft();soon()});
$("#d-name").addEventListener("input",e=>{S.draft.name=e.target.value;saveDraft();soon()});
$("#addex").addEventListener("click",()=>openPicker(S.draft.ex.map(e=>e.n),addExercises));
$("#ed-cancel").addEventListener("click",()=>{S.draft=blank();renderLog();saveDraft()});
$("#clear").addEventListener("click",e=>arm(e.currentTarget,"Tap again to clear",()=>{S.draft=blank();S.wuOpen=null;renderLog();saveDraft()}));
$("#asroutine").addEventListener("click",()=>{if(!S.draft.ex.length){toast("Add some exercises first");return}S.rdraft={id:null,name:S.draft.name,ex:S.draft.ex.map(e=>e.n)};show("rout")});
$("#save").addEventListener("click",()=>{
  const d=S.draft;
  const ex=d.ex.map(e=>{const o={n:e.n,notes:(e.notes||"").trim(),sets:e.sets.map(s=>({kg:num(s.kg),reps:num(s.reps),rpe:num(s.rpe)})).filter(s=>s.kg!=null||s.reps!=null)};const wu=(e.wu||[]).filter(w=>w.done).map(w=>({kg:num(w.kg),reps:num(w.reps)})).filter(w=>w.kg!=null||w.reps!=null);if(wu.length)o.wu=wu;return o}).filter(e=>e.sets.length);
  if(!ex.length){toast("Fill in at least one set first");return}
  const id=d.id||"w-"+rid(),prev=S.workouts.find(w=>w.id===id);
  const w={date:d.date||today(),name:d.name.trim(),ex,at:prev?prev.at:Date.now()};
  S.workouts=S.workouts.filter(x=>x.id!==id).concat({...w,id});
  write(id,w);
  S.draft=blank();S.wuOpen=null;S.formOpen.clear();clearTimeout(dT);write("draft",S.draft);
  renderAll();openReport(id);
});

/* ---------- Coach panel ---------- */
function renderCoach(){
  const P=coachPlan(),el=$("#coach");
  if(P.start){
    el.innerHTML=`<div class="coach-h"><h2>Coach's next move</h2><span class="day">Before you start</span></div>
      ${P.fresh?`<p class="headline">Start with your biggest compound lift while you're fresh. Which day are you training?</p>
        <div class="quick">${Object.keys(OPENER).map(f=>`<button class="btn" type="button" data-add="${esc(OPENER[f])}"><b>${cap(f)}</b><small>${esc(OPENER[f])}</small></button>`).join("")}</div>`
      :`<div class="chips2">${P.chips.map(c=>`<span>${esc(c)}</span>`).join("")}</div>
        <div class="rec"><p class="lbl">Recommended first lift</p><h3>${esc(P.rec.n)}</h3><p class="why"><b>Why:</b> ${esc(P.why)}</p>
        <div class="row"><button class="btn primary" type="button" data-add="${esc(P.rec.n)}">Add to workout</button><button class="btn" type="button" data-guide="${esc(P.rec.n)}">Form guide</button></div>
        ${P.alt&&P.alt.n?`<div class="alt"><div><p class="lbl">Alternative</p><b>${esc(P.alt.n)}</b> <small>for a ${esc(P.alt.f)} day</small></div><button class="btn small" type="button" data-add="${esc(P.alt.n)}">Add</button></div>`:""}</div>`}`;
    return;
  }
  const A=P.A,trained=Object.keys(A.ms).sort((a,b)=>A.ms[b]-A.ms[a]);
  const lv={},caps={};
  for(const m of trained){lv[m]={k:A.pri[m]?"p":"s"};caps[m]=`${ML[m]}: ${f1(A.ms[m])} sets ${A.pri[m]?"as a main muscle":"as a helper muscle"} · ${STL[status(m,A.ms)]}`}
  const chip=(m,cls)=>`<span class="${cls||""}"><i class="${A.pri[m]?"p":"s"}"></i>${esc(ML[m])} <b>${esc(f1(A.ms[m]||0))}</b></span>`;
  const enough=trained.filter(m=>status(m,A.ms)>=2);
  const need=P.needs.map(m=>P.recov.includes(m)?`<span class="rc">${esc(ML[m])} <small>recovering</small></span>`:`<span class="nd">${esc(ML[m])} <b>${esc(f1(A.ms[m]||0))}/${TH(m).en}</b></span>`);
  el.innerHTML=`<div class="coach-h"><h2>Coach's next move</h2><span class="day">${esc(P.T.l)}</span></div>
    <p class="headline">${esc(P.headline)}</p>
    <div class="coach-grid">
      ${bodyMap(lv,"session",caps,"Solid = main muscle, striped = helper. Tap a muscle.")}
      <div class="lists">
        <p class="lbl">Trained so far</p><div class="chips2">${trained.map(m=>chip(m)).join("")||"<span>Nothing yet</span>"}</div>
        <p class="lbl">Movement patterns</p><div class="chips2">${Object.keys(A.pats).map(p=>`<span title="${esc(A.pats[p].join(", "))}">${esc(PATL[p])} <b>${A.pats[p].length}</b></span>`).join("")}</div>
        <p class="lbl">Enough work</p><div class="chips2">${enough.map(m=>chip(m,"ok")).join("")||`<span class="muted">Nothing at a full dose yet</span>`}</div>
        <p class="lbl">Still needs attention</p><div class="chips2">${need.join("")||`<span class="muted">All key areas covered</span>`}</div>
      </div>
    </div>
    ${P.pick?`<div class="rec"><p class="lbl">Recommended next</p><h3>${esc(P.pick)} ${tb(P.pick)}</h3><p class="mtag">${esc(EX[P.pick].p.map(m=>ML[m]).join(", "))} · ${esc(PATL[EX[P.pick].pat])} · aim ${esc(aimTxt(repRange(P.pick)))}</p>
      <p class="why"><b>Why:</b> ${esc(P.why)}</p>
      <div class="row"><button class="btn primary" type="button" data-add="${esc(P.pick)}">Add to workout</button>${P.ncands>1?`<button class="btn" type="button" data-coach="swap">Swap exercise</button>`:""}<button class="btn ghost" type="button" data-coach="dismiss">Not now</button><button class="btn ghost" type="button" data-guide="${esc(P.pick)}">Form</button></div>
      ${P.alt?`<div class="alt"><div><p class="lbl">Alternative</p><b>${esc(P.alt.n)}</b> <small>for ${esc(ML[P.alt.m].toLowerCase())}</small></div><button class="btn small" type="button" data-add="${esc(P.alt.n)}">Add</button></div>`:""}</div>`
    :`<div class="rec done"><p class="lbl">Recommended next</p><h3>${P.fatigue?"Call it a day":"You're done"}</h3><p class="why">No more exercises needed. Tap “Finish workout” to save and see your report.</p>${(S.draft.dis||[]).length?`<button class="btn small ghost" type="button" data-coach="reset">Show dismissed suggestions</button>`:""}</div>`}
    ${P.notes.length?`<div class="heads"><p class="lbl">Heads-up</p>${P.notes.map(n=>`<p>${esc(n)}</p>`).join("")}</div>`:""}
    ${P.unknown.length?`<p class="muted small">Not analysed: ${esc(P.unknown.join(", "))} (custom exercises I can't map to muscles).</p>`:""}`;
  el._plan=P;
}
$("#coach").addEventListener("click",ev=>{
  const b=ev.target.closest("button");if(!b)return;const P=$("#coach")._plan,d=S.draft;
  if(b.dataset.add){addExercises([b.dataset.add]);toast(`Added ${b.dataset.add}`);return}
  if(b.dataset.guide){openGuide(b.dataset.guide,true);return}
  if(b.dataset.coach==="swap")d.rix=(d.rix||0)+1;
  else if(b.dataset.coach==="dismiss"&&P){d.dis=[...(d.dis||[]),P.dismissKey];d.rix=0}
  else if(b.dataset.coach==="reset"){d.dis=[];d.rix=0}
  saveDraft();renderCoach();
});

/* ---------- Warm-up panel ---------- */
function renderWarmup(){
  const el=$("#warmup"),d=S.draft;
  if(!d.wu)d.wu={done:{},skip:{},off:false};
  const A=analyse(d.ex,true),day=d.ex.length?classify(A,d.name):null;
  if(!day){el.hidden=true;el.innerHTML="";return}
  el.hidden=false;
  if(d.wu.off){el.innerHTML=`<div class="wu-off"><span>Warm-up skipped</span><button class="btn small ghost" type="button" data-wu-act="on">Show warm-up</button></div>`;return}
  const items=(WARMUPS[day]||WARMUPS.full).map(([id,n,t,w])=>({id,n,t,w}));
  const heavy=d.ex.filter((e,i)=>needsRamp(i)).map(e=>e.n);
  const rampNote=heavy.length?`Then do the warm-up sets shown on ${list(heavy)} before your working sets.`:"";
  const ok=x=>d.wu.done[x.id]||d.wu.skip[x.id],nDone=items.filter(ok).length,pct=Math.round(nDone/items.length*100),complete=nDone===items.length;
  const open=S.wuOpen==null?!complete&&!A.logged:S.wuOpen;
  el.innerHTML=`<details class="wu"${open?" open":""}><summary><div><h2>${esc(DAY[day].l)} warm-up</h2><small>${complete?"Warm-up complete":`${nDone} of ${items.length} done · dynamic moves, no long static stretches`}</small></div><div class="bar" aria-hidden="true"><i style="width:${pct}%"></i></div></summary>
    <ul>${items.map(x=>{const h="";
      const dn=d.wu.done[x.id],sk=d.wu.skip[x.id];
      return h+`<li class="wi${dn?" done":""}${sk?" skipped":""}"><button class="ck" type="button" role="checkbox" aria-checked="${dn?"true":"false"}" data-wu="${esc(x.id)}" aria-label="${esc(x.n)} done">✓</button><div><b>${esc(x.n)}</b>${x.t?` <span class="tg">${esc(x.t)}</span>`:""}<small>${esc(x.w)}</small></div><button class="btn small ghost" type="button" data-wu-skip="${esc(x.id)}">${sk?"Undo":"Skip"}</button></li>`}).join("")}</ul>
    ${rampNote?`<p class="muted small">${esc(rampNote)}</p>`:""}
    <div class="row"><button class="btn small ghost" type="button" data-wu-act="off">Skip warm-up</button></div></details>`;
}
$("#warmup").addEventListener("click",ev=>{
  const b=ev.target.closest("button");if(!b)return;const w=S.draft.wu;
  if(b.dataset.wu){const id=b.dataset.wu;if(w.done[id])delete w.done[id];else{w.done[id]=1;delete w.skip[id]}}
  else if(b.dataset.wuSkip){const id=b.dataset.wuSkip;if(w.skip[id])delete w.skip[id];else{w.skip[id]=1;delete w.done[id]}}
  else if(b.dataset.wuAct==="off")w.off=true;
  else if(b.dataset.wuAct==="on")w.off=false;
  else return;
  saveDraft();renderWarmup();
});
$("#warmup").addEventListener("toggle",e=>{if(e.target.matches&&e.target.matches("details.wu"))S.wuOpen=e.target.open},true);

/* =================== Coach report =================== */
function weekRange(off,ref){const d=ref?pdate(ref):new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7)+off*7);const a=ymd(d);d.setDate(d.getDate()+6);return [a,ymd(d)]}
function weekVol(a,b){const dir={},ind={};let n=0,sets=0;for(const w of S.workouts){if(w.date<a||w.date>b)continue;n++;for(const e of w.ex){const I=info(e.n);let c=0;for(const s of e.sets)c+=setWeight(s,false);sets+=e.sets.length;if(!I)continue;for(const m of I.p)dir[m]=(dir[m]||0)+c;for(const m of I.s)ind[m]=(ind[m]||0)+c}}return {dir,ind,n,sets}}
const MINOR=new Set(["traps","forearms","obliques","adductors","lowerBack"]);
const WT=m=>MINOR.has(m)?[4,12]:m==="frontDelt"?[6,16]:[10,20];
function report(w){
  const A=analyse(w.ex,false),day=classify(A,w.name),T=day?DAY[day]:null,R0=records(w.id),went=[],miss=[],focus=[],prog=[];
  const prs=[];
  for(const e of w.ex){
    const b=bestOf(e.sets),r=R0[e.n],pv=prevSession(e.n,w);
    if(r&&b.kg>0&&b.kg>r.kg)prs.push(`${e.n} ${fmt(b.kg)} kg (was ${fmt(r.kg)})`);
    else if(r&&b.kg>0&&b.e1>r.e1+.01)prs.push(`${e.n} est. 1RM ${fmt(half(b.e1))} kg`);
    if(pv){const p=bestOf(pv.e.sets);let dir=0,ch;
      if(b.kg>0&&p.kg>0){const x=(b.e1-p.e1)/p.e1;dir=x>.005?1:x<-.02?-1:0;ch=dir?`${x>0?"+":""}${f1(x*100)}% est. 1RM`:"Held steady"}
      else{const x=b.maxReps-p.maxReps;dir=Math.sign(x);ch=x?`${x>0?"+":""}${fmt(x)} reps`:"Held steady"}
      prog.push({n:e.n,today:setTxt(b.top),prev:setTxt(p.top),dir,ch})}
    else prog.push({n:e.n,today:setTxt(b.top),prev:"First time",dir:0,ch:"Baseline set"});
  }
  const up=prog.filter(p=>p.dir>0),down=prog.filter(p=>p.dir<0);
  if(prs.length)went.push(`New personal record${prs.length>1?"s":""}: ${list(prs)}.`);
  if(up.length)went.push(`You beat last time on ${list(up.map(p=>p.n))}.`);
  const missM=T?T.m.filter(m=>status(m,A.ms)<2):[],missP=T?T.pat.filter(p=>!A.pats[p]):[];
  if(T&&!missM.length&&!missP.length)went.push(`Every key area of a ${T.l.toLowerCase()} got enough work.`);
  const ramped=w.ex.filter(e=>e.wu&&e.wu.length).map(e=>e.n);
  if(ramped.length)went.push(`You did warm-up sets before ${list(ramped)}.`);
  if(A.rpeN>=A.logged/2&&A.rpeAvg>=7&&A.rpeAvg<=9)went.push(`Effort sat in the productive zone (average RPE ${f1(A.rpeAvg)}).`);
  const same=S.workouts.filter(x=>x.id!==w.id&&byDate(x,w)<0&&classify(analyse(x.ex,false),x.name)===day).sort(byDate).pop();
  const vol=x=>x.ex.reduce((a,e)=>a+e.sets.reduce((b,s)=>b+(s.kg||0)*(s.reps||0),0),0),v=vol(w);
  if(same&&vol(same)>0){const x=(v-vol(same))/vol(same);if(x>.03)went.push(`Total volume up ${Math.round(x*100)}% on your last ${T?T.l.toLowerCase():"similar session"}.`)}
  if(!went.length)went.push(`You showed up and logged ${A.logged} sets. Consistency is what drives progress.`);
  for(const m of missM)miss.push(`${ML[m]}: ${f1(A.ms[m]||0)} sets today, ${TH(m).en}+ is a solid dose.`);
  for(const p of missP)miss.push(`No ${PATL[p].toLowerCase()} exercise.`);
  if(T){const [a,b]=weekRange(0,w.date),W=weekVol(a,b);for(const m of T.m){const eff=(W.dir[m]||0)+.5*(W.ind[m]||0);if(eff<WT(m)[0]&&!missM.includes(m))miss.push(`${ML[m]} ${isPl(m)?"are":"is"} at ${f1(eff)} sets this week (target ${WT(m)[0]}–${WT(m)[1]}).`)}}
  if(!miss.length)miss.push("Nothing important was missing.");
  const u=usage(),ex=new Set(w.ex.map(e=>e.n));
  for(const m of missM.slice(0,2)){const c=candidates(m,A,{usage:u,exclude:ex});if(c[0])focus.push(`Add ${c[0].n} for ${ML[m].toLowerCase()}.`)}
  for(const e of w.ex.slice(0,4)){const t=target(e.n,{w,e});if(t)focus.push(`${e.n}: aim for ${t.t}.`)}
  if(down.length)focus.push(`${list(down.map(p=>p.n))} dropped vs last time. Repeat that weight next session before adding more, and check sleep and food.`);
  if(A.hard>=4)focus.push(`${A.hard} sets were all-out (RPE 9.5–10). Keep most sets at RPE 7–9 and save all-out efforts for the last set of an exercise.`);
  if(!A.rpeN)focus.push("Log RPE on your sets so I can judge effort and suggest weights.");
  return {day,T,A,went,miss,focus,prog,vol:v,prs};
}
function openReport(id){
  const w=S.workouts.find(x=>x.id===id);if(!w)return;const r=report(w);
  const sets=w.ex.reduce((a,e)=>a+e.sets.length,0);
  $("#rp-body").innerHTML=`<p class="muted">${esc(fdate(w.date,{weekday:"long",day:"numeric",month:"long"}))}</p>
    <h2 class="rp-t">${esc(w.name||(r.T?r.T.l:"Workout"))} report</h2>
    <div class="tiles"><div class="tile"><b>${sets}</b><small>Sets</small></div><div class="tile"><b>${big(r.vol)} kg</b><small>Volume</small></div><div class="tile g"><b>${r.prs.length}</b><small>New records</small></div></div>
    <h3 class="rh">What went well</h3><ul class="rl good">${r.went.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
    <h3 class="rh">What was missing</h3><ul class="rl">${r.miss.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
    <h3 class="rh">Did you progress?</h3>
    <div class="scroll"><table><thead><tr><th>Exercise</th><th class="r">Today</th><th class="r">Last time</th><th class="r">Change</th></tr></thead><tbody>${r.prog.map(p=>`<tr><td>${esc(p.n)}</td><td class="r">${esc(p.today)}</td><td class="r">${esc(p.prev)}</td><td class="r ${p.dir>0?"upc":p.dir<0?"dnc":""}">${p.dir>0?"↑ ":p.dir<0?"↓ ":""}${esc(p.ch)}</td></tr>`).join("")}</tbody></table></div>
    <h3 class="rh">Focus next time</h3><ul class="rl">${r.focus.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>
    <div class="pumpcta"><div><b>Got a pump?</b><small>Take this week's photo now, while the muscles are full.</small></div><button class="btn primary" type="button" id="rp-pump">Add pump photo</button></div>`;
  $("#rp-pump").onclick=()=>{closeSheet("report");show("pump");$("#ph-file").click()};
  openSheet("report");$("#rp-body").scrollTop=0;
  if(r.prs.length)toast("New PR! "+r.prs[0],true);
}
$("#rp-close").addEventListener("click",()=>closeSheet("report"));

/* =================== History =================== */
function renderHist(){
  const ws=[...S.workouts].sort(byDate).reverse(),R=records();
  const vol=w=>w.ex.reduce((a,e)=>a+e.sets.reduce((b,s)=>b+(s.kg||0)*(s.reps||0),0),0);
  $("#h-sub").textContent=ws.length?`${ws.length} workout${ws.length>1?"s":""} logged`:"";
  if(!ws.length){$("#hlist").innerHTML=`<div class="empty"><b>Nothing here yet</b>Saved workouts appear here, newest first.</div>`;return}
  let m="",h="";
  for(const w of ws){
    const mo=fdate(w.date,{month:"long",year:"numeric"});if(mo!==m){m=mo;h+=`<p class="month">${esc(mo)}</p>`}
    const day=classify(analyse(w.ex,false),w.name);
    h+=`<article class="hw"><div class="hw-h"><div><h3>${esc(fdate(w.date,{weekday:"short",day:"numeric",month:"short"}))}</h3><small>${esc(w.name||(day?DAY[day].l:"Workout"))} · ${w.ex.reduce((a,e)=>a+e.sets.length,0)} sets</small></div><div class="vol">${big(vol(w))} kg<small><br>volume</small></div></div>
    <ul>${w.ex.map(e=>`<li><span class="n">${esc(e.n)}${R[e.n]&&R[e.n].kgW===w.id&&R[e.n].kg>0?`<span class="badge">PR</span>`:""}</span><span class="s">${esc(e.sets.map(setTxt).join(" · "))}</span>${e.wu&&e.wu.length?`<span class="wline">Warm-up: ${esc(e.wu.map(setTxt).join(" · "))}</span>`:""}${e.notes?`<span class="note">${esc(e.notes)}</span>`:""}</li>`).join("")}</ul>
    <div class="row"><button class="btn small" type="button" data-act="report" data-id="${esc(w.id)}">Coach report</button><button class="btn small" type="button" data-act="edit" data-id="${esc(w.id)}">Edit</button><button class="btn small" type="button" data-act="again" data-id="${esc(w.id)}">Repeat</button><span style="flex:1"></span><button class="btn small ghost" type="button" data-act="del" data-id="${esc(w.id)}">Delete</button></div></article>`;
  }
  $("#hlist").innerHTML=h;
}
const draftBusy=()=>S.draft.ex.some(e=>e.sets.some(s=>s.kg!==""||s.reps!==""));
$("#hlist").addEventListener("click",ev=>{
  const b=ev.target.closest("[data-act]");if(!b)return;
  const w=S.workouts.find(x=>x.id===b.dataset.id);if(!w)return;
  if(b.dataset.act==="report"){openReport(w.id);return}
  const toDraft=keep=>{S.draft={...blank(),id:keep?w.id:null,date:keep?w.date:today(),name:w.name||"",ex:w.ex.map(e=>({n:e.n,notes:keep?e.notes||"":"",...(keep&&e.wu?{wu:e.wu.map(x=>({kg:fmt(x.kg),reps:fmt(x.reps),done:true})),wuAuto:false}:{}),sets:keep?e.sets.map(s=>({kg:fmt(s.kg),reps:fmt(s.reps),rpe:s.rpe!=null?String(s.rpe):""})):e.sets.map(newSet)}))};if(keep)S.draft.wu.off=true;saveDraft();show("log")};
  if(b.dataset.act==="del")arm(b,"Tap to delete",()=>{S.workouts=S.workouts.filter(x=>x.id!==w.id);remove(w.id);if(S.draft.id===w.id)S.draft.id=null;renderAll();toast("Workout deleted")});
  else if(draftBusy()&&S.draft.id!==w.id)arm(b,"Replace current log?",()=>toDraft(b.dataset.act==="edit"));
  else toDraft(b.dataset.act==="edit");
});

/* =================== Progress: weekly muscle volume + exercise charts =================== */
let series=[];
function renderWeekly(){
  const [a,b]=weekRange(S.wk),W=weekVol(a,b);
  $("#wk-label").textContent=S.wk===0?"This week":S.wk===-1?"Last week":`${fdate(a)} – ${fdate(b)}`;
  $("#wk-range").textContent=`${fdate(a)} – ${fdate(b)} · ${W.n} workout${W.n===1?"":"s"}`;
  $("#wk-next").disabled=S.wk>=0;
  const lv={},caps={};let max=25;
  const rows=MORDER.map(m=>{const d=W.dir[m]||0,i=W.ind[m]||0,eff=d+.5*i,[lo,hi]=WT(m);max=Math.max(max,eff+2);return {m,d,i,eff,lo,hi}});
  for(const r of rows){const st=r.eff===0?"None":r.eff<r.lo?"Low":r.eff>r.hi?"High":"On target";r.st=st;
    if(r.eff>0)lv[r.m]=r.eff>r.hi?{k:"g"}:{k:"h",v:Math.min(1,r.eff/r.lo)};
    caps[r.m]=`${ML[r.m]}: ${f1(r.d)} direct + ${f1(r.i)} indirect sets · ${st} (target ${r.lo}–${r.hi})`}
  $("#wk-map").innerHTML=bodyMap(lv,"week",caps,"Brighter = more sets. Gold = above the target range.");
  $("#wk-rows").innerHTML=rows.map(r=>`<div class="vr"><span class="vn">${esc(ML[r.m])}</span><div class="vt" aria-hidden="true"><span class="band" style="left:${r.lo/max*100}%;width:${(r.hi-r.lo)/max*100}%"></span><i class="${r.st==="High"?"hi":r.st==="On target"?"ok":""}" style="width:${Math.min(100,r.eff/max*100)}%"></i></div><span class="vv"><b>${esc(fmt(r.d))}</b>${r.i?` <small>+${esc(f1(r.i))}</small>`:""}</span><span class="vs ${r.st.replace(" ","").toLowerCase()}">${r.st}</span></div>`).join("");
  const hist=[];for(let o=-7;o<=0;o++){const [x,y]=weekRange(S.wk+o);hist.push({o,lab:fdate(x),n:weekVol(x,y).sets})}
  const hm=Math.max(1,...hist.map(h=>h.n));
  $("#wk-hist").innerHTML=hist.map(h=>`<div class="hb${h.o===0?" cur":""}"><span class="hv">${h.n||""}</span><i style="height:${h.n/hm*100}%"></i><span class="hl">${esc(h.lab)}</span></div>`).join("");
}
$("#wk-prev").addEventListener("click",()=>{S.wk--;renderWeekly()});
$("#wk-next").addEventListener("click",()=>{if(S.wk<0){S.wk++;renderWeekly()}});
function renderProg(){
  renderWeekly();
  const lastDate={};for(const w of S.workouts)for(const e of w.ex)if(!lastDate[e.n]||w.date>lastDate[e.n])lastDate[e.n]=w.date;
  const names=Object.keys(lastDate).sort((a,b)=>lastDate[b].localeCompare(lastDate[a])||a.localeCompare(b));
  $("#p-body").hidden=!names.length;$("#p-empty").hidden=!!names.length;if(!names.length)return;
  if(!names.includes(S.prog))S.prog=names[0];
  $("#p-ex").innerHTML=names.map(n=>`<option${n===S.prog?" selected":""}>${esc(n)}</option>`).join("");
  const R=records(),r=R[S.prog]||{kg:0,kgReps:0,e1:0};
  series=[];
  for(const w of [...S.workouts].sort(byDate)){const e=w.ex.find(x=>x.n===S.prog);if(!e)continue;
    let top=null,e1=0,v=0;for(const s of e.sets){const k=s.kg||0,rp=s.reps||0;if(!top||k>top.kg||(k===top.kg&&rp>top.reps))top={kg:k,reps:rp};e1=Math.max(e1,e1rm(k,rp));v+=k*rp}
    series.push({t:pdate(w.date).getTime(),date:w.date,kg:top?top.kg:0,reps:top?top.reps:0,e1,v,sets:e.sets})}
  const bestV=Math.max(...series.map(p=>p.v));
  $("#p-tiles").innerHTML=[
    ["g",r.kg>0?`${fmt(r.kg)} kg`:"Bodyweight",r.kg>0?`Heaviest set, ${fmt(r.kgReps)} reps · ${fdate(r.kgDate)}`:"Heaviest set"],
    ["",r.e1>0?`${fmt(half(r.e1))} kg`:"–","Best estimated 1RM"],
    ["",String(series.length),series.length===1?"Session":"Sessions"],
    ["",bestV>0?`${big(bestV)} kg`:"–","Best session volume"]
  ].map(([c,b,s])=>`<div class="tile ${c}"><b>${esc(b)}</b><small>${esc(s)}</small></div>`).join("");
  $("#p-sess").innerHTML=[...series].reverse().map(p=>`<tr><td style="white-space:nowrap">${esc(fdate(p.date))}</td><td>${esc(p.sets.map(setTxt).join(" · "))}</td><td class="r">${p.kg>0?esc(fmt(p.kg)+"×"+fmt(p.reps)):esc(fmt(p.reps)+" reps")}</td><td class="r">${big(p.v)}</td></tr>`).join("");
  $("#p-rec").innerHTML=Object.keys(R).sort().map(n=>`<tr class="click" data-n="${esc(n)}"><td>${esc(n)}</td><td class="r">${R[n].kg>0?esc(fmt(R[n].kg)+" kg × "+fmt(R[n].kgReps)):esc(fmt(R[n].kgReps)+" reps")}</td><td class="r">${R[n].e1>0?esc(fmt(half(R[n].e1))+" kg"):"–"}</td></tr>`).join("");
  draw();
}
const chart=$("#chart");
function niceStep(raw){const p=10**Math.floor(Math.log10(raw)),f=raw/p;return (f<1.5?1:f<3?2:f<7?5:10)*p}
function draw(){
  const W=chart.clientWidth,H=chart.clientHeight;if(!W||!H)return;
  const pts=series.filter(p=>p.kg>0);
  if(pts.length<2){chart.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle">${pts.length?"Log this exercise once more to see a trend":"No weighted sets to chart"}</text>`;return}
  const m={l:44,r:20,t:22,b:30};
  const ys=pts.flatMap(p=>[p.kg,p.e1]);let y0=Math.min(...ys),y1=Math.max(...ys);const pd=(y1-y0)*.15||5;y0=Math.max(0,y0-pd);y1+=pd;
  const x0=pts[0].t,x1=pts[pts.length-1].t;
  const X=t=>m.l+(x1===x0?.5:(t-x0)/(x1-x0))*(W-m.l-m.r),Y=v=>m.t+(1-(v-y0)/(y1-y0))*(H-m.t-m.b);
  const st=niceStep((y1-y0)/4);let g="";
  for(let v=Math.ceil(y0/st)*st;v<=y1;v+=st)g+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" style="stroke:var(--line)"/><text x="${m.l-8}" y="${Y(v)+4}" text-anchor="end">${fmt(v)}</text>`;
  const line=k=>pts.map((p,i)=>(i?"L":"M")+X(p.t).toFixed(1)+","+Y(p[k]).toFixed(1)).join("");
  const L=pts[pts.length-1];
  chart.innerHTML=g+`<path d="${line("e1")}" fill="none" style="stroke:var(--mute)" stroke-width="2" stroke-dasharray="4 3"/>
    <path d="${line("kg")}" fill="none" style="stroke:var(--acc)" stroke-width="3" stroke-linejoin="round"/>
    ${pts.map(p=>`<circle cx="${X(p.t)}" cy="${Y(p.kg)}" r="${W<520?3.5:4.5}" style="fill:var(--acc)"/>`).join("")}
    <text x="${X(L.t)}" y="${Y(L.kg)-12}" text-anchor="end" style="fill:var(--ink);font-weight:600">${fmt(L.kg)} kg</text>
    <text x="${m.l}" y="${H-8}">${esc(fdate(pts[0].date))}</text><text x="${W-m.r}" y="${H-8}" text-anchor="end">${esc(fdate(L.date))}</text>`;
}
const ro=new ResizeObserver(draw);ro.observe(chart);
$("#p-ex").addEventListener("change",e=>{S.prog=e.target.value;renderProg()});
$("#p-rec").addEventListener("click",e=>{const tr=e.target.closest("tr[data-n]");if(!tr)return;S.prog=tr.dataset.n;renderProg();$("#p-ex").scrollIntoView({behavior:"smooth",block:"center"})});

/* =================== Form library and technique guide =================== */
function renderLib(){
  const q=$("#lib-q").value.trim().toLowerCase(),words=q.split(/\s+/).filter(Boolean);
  $("#lib-g").innerHTML=["All",...GROUP_ORDER].map(g=>`<button class="chip${g===S.libG&&!q?" on":""}" type="button" data-g="${esc(g)}">${esc(g)}</button>`).join("");
  const names=Object.keys(EX).filter(n=>q?words.every(w=>(n+" "+EX[n].p.map(m=>ML[m]).join(" ")).toLowerCase().includes(w)):S.libG==="All"||EX[n].g===S.libG);
  $("#lib-list").innerHTML=names.length?names.sort((a,b)=>(!q&&S.libG==="All"?GROUP_ORDER.indexOf(EX[a].g)-GROUP_ORDER.indexOf(EX[b].g):0)||tierRank(a)-tierRank(b)).map(n=>`<button class="lib-i" type="button" data-n="${esc(n)}"><span><b>${tb(n)}${esc(n)}</b><small>${esc(EX[n].p.map(m=>ML[m]).join(", "))} · ${esc(PATL[EX[n].pat])}</small>${TIERS[n]?`<small class="tnote">${esc(TIERS[n][2])}</small>`:""}</span><span class="cue1">${esc(EX[n].cue[0])}</span></button>`).join(""):`<p class="muted">No exercise matches “${esc(q)}”.</p>`;
}
$("#lib-q").addEventListener("input",renderLib);
$("#lib-g").addEventListener("click",e=>{const b=e.target.closest("[data-g]");if(!b)return;S.libG=b.dataset.g;$("#lib-q").value="";renderLib()});
$("#lib-list").addEventListener("click",e=>{const b=e.target.closest("[data-n]");if(b)openGuide(b.dataset.n,true)});
function openGuide(n,canAdd){
  const I=EX[n];if(!I)return;const lv={},caps={};
  for(const m of I.p){lv[m]={k:"p"};caps[m]=`${ML[m]}: main muscle`}
  for(const m of I.s){lv[m]={k:"s"};caps[m]=`${ML[m]}: helper muscle`}
  const inLog=S.draft.ex.some(e=>e.n===n);
  $("#gd-title").textContent=n;
  const T=TIERS[n];
  $("#gd-body").innerHTML=`<p class="mtag">${esc(I.g)} · ${esc(PATL[I.pat])}${I.c?" · Compound":""}</p>
    ${T?`<div class="rating"><span class="tier big t-${T[0]}">${T[0]}</span><div><b>${T[0]} tier for muscle growth</b><small>${esc(T[2])} Source: ${esc(T[1])}.</small></div></div>`:""}
    <div class="gd-top">${bodyMap(lv,"guide",caps,"Solid = main muscle, striped = helper.")}
      <div><p class="lbl">Quick cues for the set</p><div class="cues big">${I.cue.map(c=>`<span>${esc(c)}</span>`).join("")}</div>
      <p class="lbl">Feel it in</p><p>Mainly ${esc(mlist(I.p))}.${I.s.length?` ${esc(cap(mlist(I.s)))} help.`:""}</p></div></div>
    ${(()=>{const RR=repRange(n);return RR?`<details open><summary>Sets and reps</summary><p><b>${esc(aimTxt(RR))}</b> at RPE 7–9, resting ${esc(RR.rest)}. ${esc(RR.why)}</p></details>`:""})()}
    <details open><summary>Starting position</summary><p>${esc(I.set)}</p></details>
    <details open><summary>How to do it</summary><ol>${I.how.map(x=>`<li>${esc(x)}</li>`).join("")}</ol></details>
    <details><summary>Breathing</summary><p>${esc(BREATH[I.pat])}</p></details>
    <details><summary>Core bracing</summary><p>${esc(BRACE[I.pat])}</p></details>
    <details><summary>Common mistakes</summary><ul>${I.err.map(x=>`<li>${esc(x)}</li>`).join("")}</ul></details>
    <details><summary>Safety</summary><p>${esc(SAFETY[I.pat])}</p></details>`;
  const add=$("#gd-add");add.hidden=!canAdd||inLog;add.dataset.n=n;
  openSheet("guide");$("#gd-body").scrollTop=0;
}
$("#gd-close").addEventListener("click",()=>closeSheet("guide"));
$("#gd-add").addEventListener("click",e=>{const n=e.currentTarget.dataset.n;closeSheet("guide");addExercises([n]);if(S.tab!=="log")show("log");toast(`Added ${n}`)});

/* =================== Routines =================== */
function renderRout(){
  const r=S.rdraft;$("#r-edit").hidden=!r;$("#r-new").hidden=!!r;
  if(r){$("#r-name").value=r.name;$("#r-exs").innerHTML=r.ex.length?r.ex.map((n,i)=>`<span>${esc(n)}<button class="x" type="button" data-i="${i}" aria-label="Remove ${esc(n)}">×</button></span>`).join(""):`<p class="sub">No exercises yet.</p>`}
  $("#rlist").innerHTML=S.routines.length?S.routines.map(x=>{const day=classify(analyse(x.ex.map(n=>({n,sets:[newSet(),newSet(),newSet()]})),true),x.name);return `<article class="rt"><h3>${esc(x.name)}</h3><p>${day?`<span class="day">${esc(DAY[day].l)}</span> `:""}${esc(x.ex.join(" · "))}</p>
    <div class="row"><button class="btn small primary" type="button" data-act="start" data-id="${esc(x.id)}">Start workout</button><button class="btn small" type="button" data-act="edit" data-id="${esc(x.id)}">Edit</button><span style="flex:1"></span><button class="btn small ghost" type="button" data-act="del" data-id="${esc(x.id)}">Delete</button></div></article>`}).join("")
    :(r?"":`<div class="empty"><b>No routines yet</b>Make one here, add a research-based program below, or build a workout in Log and tap “Save as routine”.</div>`);
  $("#plist").innerHTML=PROGRAMS.map((p,i)=>{const have=S.routines.some(x=>x.name===p.name);return `<article class="rt prog"><h3>${esc(p.name)}</h3><p>${p.ex.map(n=>`${tb(n)}${esc(n)}`).join(" · ")}</p><div class="row"><button class="btn small primary" type="button" data-pstart="${i}">Start now</button><button class="btn small" type="button" data-padd="${i}"${have?" disabled":""}>${have?"In your routines":"Add to my routines"}</button></div></article>`}).join("");
}
$("#r-new").addEventListener("click",()=>{S.rdraft={id:null,name:"",ex:[]};renderRout();$("#r-name").focus()});
$("#r-cancel").addEventListener("click",()=>{S.rdraft=null;renderRout()});
$("#r-name").addEventListener("input",e=>{S.rdraft.name=e.target.value});
$("#r-exs").addEventListener("click",e=>{const b=e.target.closest("[data-i]");if(!b)return;S.rdraft.ex.splice(+b.dataset.i,1);renderRout()});
$("#r-add").addEventListener("click",()=>openPicker(S.rdraft.ex,ns=>{S.rdraft.ex.push(...ns);renderRout()}));
$("#r-save").addEventListener("click",()=>{
  const r=S.rdraft,name=r.name.trim();
  if(!name){toast("Give the routine a name");$("#r-name").focus();return}
  if(!r.ex.length){toast("Add at least one exercise");return}
  const x={id:r.id||"r"+rid(),name,ex:[...r.ex]};
  const i=S.routines.findIndex(y=>y.id===x.id);if(i>=0)S.routines[i]=x;else S.routines.push(x);
  S.rdraft=null;saveMeta();renderRout();toast("Routine saved");
});
$("#plist").addEventListener("click",ev=>{
  const b=ev.target.closest("button");if(!b)return;
  if(b.dataset.padd!=null){const p=PROGRAMS[+b.dataset.padd];if(S.routines.some(x=>x.name===p.name))return;S.routines.push({id:"r"+rid(),name:p.name,ex:[...p.ex]});saveMeta();renderRout();toast(`Added ${p.name}`)}
  else if(b.dataset.pstart!=null){const p=PROGRAMS[+b.dataset.pstart];const go=()=>{S.draft={...blank(),name:p.name,ex:p.ex.map(n=>{const L=lastFor(n,null);return {n,notes:"",sets:Array.from({length:L?Math.max(1,L.e.sets.length):3},newSet)}})};S.wuOpen=null;saveDraft();show("log")};if(draftBusy())arm(b,"Replace current log?",go);else go()}
});
$("#rlist").addEventListener("click",ev=>{
  const b=ev.target.closest("[data-act]");if(!b)return;const x=S.routines.find(y=>y.id===b.dataset.id);if(!x)return;
  if(b.dataset.act==="edit"){S.rdraft=clone(x);renderRout();window.scrollTo({top:0,behavior:"smooth"})}
  else if(b.dataset.act==="del")arm(b,"Tap to delete",()=>{S.routines=S.routines.filter(y=>y.id!==x.id);saveMeta();renderRout()});
  else{
    const go=()=>{S.draft={...blank(),name:x.name,ex:x.ex.map(n=>{const L=lastFor(n,null);return {n,notes:"",sets:Array.from({length:L?Math.max(1,L.e.sets.length):3},newSet)}})};S.wuOpen=null;saveDraft();show("log")};
    if(draftBusy())arm(b,"Replace current log?",go);else go();
  }
});

/* =================== Swapping =================== */
function similar(n){
  const I=info(n);if(!I)return [];const out=[],inLog=new Set(S.draft.ex.map(e=>e.n)),u=usage();
  for(const m in EX){
    if(m===n||inLog.has(m))continue;const J=EX[m],shp=J.p.filter(x=>I.p.includes(x)).length;if(!shp)continue;
    let sc=shp*2+(J.pat===I.pat?3:0)+(J.c===I.c?1:0)+J.s.filter(x=>I.s.includes(x)).length*.5+(u[m]?1:0)-(ODD.has(m)?1.5:0)-(J.g==="Full body"?3:0);
    if(POP.includes(m))sc+=.3;const tt=tierOf(m);if(tt)sc+=TB[tt]*1.2;
    out.push({n:m,sc});
  }
  return out.sort((a,b)=>b.sc-a.sc||a.n.localeCompare(b.n)).slice(0,14).map(x=>x.n);
}
function swapExercise(i,n){
  const e=S.draft.ex[i];if(!e||!n||n===e.n)return;const old=e.n;
  const L=lastFor(n,S.draft.id);
  S.formOpen.delete(old);
  S.draft.ex[i]={n,notes:e.notes||"",sets:Array.from({length:Math.max(e.sets.length,L?L.e.sets.length:0,1)},newSet)};
  S.draft.rix=0;renderLog();saveDraft();toast(`Swapped ${old} for ${n}`);
}

/* =================== Exercise picker =================== */
const P={sel:[],group:"All",cb:null,have:[],swap:null};
function openPicker(have,cb,o){
  P.sel=[];P.cb=cb;P.have=have;P.swap=o&&o.swap||null;
  P.group=P.swap?"Similar":recentNames().length?"Recent":"All";$("#pk-q").value="";
  $("#pk-title").textContent=P.swap?`Swap ${P.swap}`:"Choose exercises";
  $("#pk-add").parentElement.hidden=!!P.swap;
  openSheet("picker");renderPicker();$("#pk-list").scrollTop=0;
}
function recentNames(){const out=[];for(const w of [...S.workouts].sort(byDate).reverse())for(const e of w.ex)if(!out.includes(e.n))out.push(e.n);return out.slice(0,20)}
function renderPicker(){
  const q=$("#pk-q").value.trim().toLowerCase(),rec=recentNames();
  const groups=[...(P.swap?["Similar"]:[]),...(rec.length?["Recent"]:[]),"All",...GROUP_ORDER,...(S.custom.length?["Custom"]:[])];
  $("#pk-groups").innerHTML=groups.map(g=>`<button class="chip${g===P.group&&!q?" on":""}" type="button" data-g="${esc(g)}">${esc(g)}</button>`).join("");
  const item=(n,tag)=>{const RR=repRange(n);return `<button class="pk-i${P.sel.includes(n)?" on":""}" type="button" data-n="${esc(n)}"><span><span class="pk-n">${tb(n)}${esc(n)}${tag?`<small>${esc(tag)}</small>`:""}${P.have.includes(n)?`<small>in workout</small>`:""}</span>${RR?`<span class="pk-r">${esc(aimTxt(RR))}</span>`:""}</span><span class="ck${P.swap?" sw":""}" aria-hidden="true">${P.swap?"⇄":"✓"}</span></button>`};
  const grp=n=>EX[n]?EX[n].g:"Custom";
  let h="";
  if(q){
    const words=q.split(/\s+/),hit=n=>words.every(w=>n.toLowerCase().includes(w));
    const found=allNames().filter(hit);
    h=found.map(n=>item(n,grp(n))).join("");
    if(!allNames().some(n=>n.toLowerCase()===q))h+=`<button class="pk-i add" type="button" data-custom="1"><span>+ Add “${esc($("#pk-q").value.trim())}” as a new exercise</span></button>`;
    if(!found.length)h=`<p class="sub" style="margin:14px 0 4px">No match in the list.</p>`+h;
  }else if(P.group==="Similar"){const sim=similar(P.swap),I=info(P.swap);h=`<p class="pk-g">Works the same main muscles${I?` (${esc(I.p.map(m=>ML[m].toLowerCase()).join(", "))})`:""}</p>`+(sim.length?sim.map(n=>item(n,EQL[EX[n].eq]+(EX[n].pat===(I&&I.pat)?" · same movement":""))).join(""):`<p class="sub">No close matches. Browse All or search.</p>`)}
  else if(P.group==="Recent")h=rec.map(n=>item(n,grp(n))).join("");
  else if(P.group==="Custom")h=S.custom.map(n=>item(n)).join("");
  else if(P.group==="All")h=[...GROUP_ORDER,...(S.custom.length?["Custom"]:[])].map(g=>`<p class="pk-g">${esc(g)}</p>`+(g==="Custom"?S.custom:LIB[g]).map(n=>item(n)).join("")).join("");
  else h=LIB[P.group].map(n=>item(n)).join("");
  $("#pk-list").innerHTML=h;
  const c=P.sel.length;$("#pk-add").disabled=!c;$("#pk-add").textContent=c?`Add ${c} exercise${c>1?"s":""}`:"Select exercises";
}
$("#pk-q").placeholder=`Search ${LIB_COUNT} exercises`;
$("#pk-q").addEventListener("input",renderPicker);
$("#pk-groups").addEventListener("click",e=>{const b=e.target.closest("[data-g]");if(!b)return;P.group=b.dataset.g;$("#pk-q").value="";renderPicker();$("#pk-list").scrollTop=0});
$("#pk-list").addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.custom){const raw=$("#pk-q").value.trim().replace(/\s+/g," ");if(!raw)return;const n=raw.charAt(0).toUpperCase()+raw.slice(1);if(!S.custom.includes(n)){S.custom.push(n);saveMeta()}if(P.swap){const cb=P.cb;closeSheet("picker");if(cb)cb([n]);return}P.sel.push(n);$("#pk-q").value="";P.group="Custom";renderPicker();return}
  if(P.swap&&b.dataset.n){const cb=P.cb;closeSheet("picker");if(cb)cb([b.dataset.n]);return}
  const n=b.dataset.n,i=P.sel.indexOf(n);if(i>=0)P.sel.splice(i,1);else P.sel.push(n);
  b.classList.toggle("on",i<0);const c=P.sel.length;$("#pk-add").disabled=!c;$("#pk-add").textContent=c?`Add ${c} exercise${c>1?"s":""}`:"Select exercises";
});
$("#pk-add").addEventListener("click",()=>{const s=[...P.sel],cb=P.cb;closeSheet("picker");if(cb&&s.length)cb(s)});
$("#pk-close").addEventListener("click",()=>closeSheet("picker"));
for(const id of ["picker","guide","report","phadd","phview"])$("#"+id).addEventListener("click",e=>{if(e.target.id===id)closeSheet(id)});
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;for(const id of ["phview","phadd","guide","report","picker"])if(!$("#"+id).hidden){closeSheet(id);break}});

/* =================== Keep screen on =================== */
let wl=null,wantWake=false;
async function getWake(){try{wl=await navigator.wakeLock.request("screen");wl.addEventListener("release",()=>{wl=null})}catch(e){wantWake=false;$("#wake").setAttribute("aria-pressed","false");toast("Your browser didn't allow keeping the screen on here.")}}
if("wakeLock" in navigator){$("#wake").hidden=false;
  $("#wake").addEventListener("click",async()=>{wantWake=!wantWake;$("#wake").setAttribute("aria-pressed",String(wantWake));if(wantWake)await getWake();else if(wl){wl.release();wl=null}});
  document.addEventListener("visibilitychange",()=>{if(wantWake&&document.visibilityState==="visible"&&!wl)getWake()});}


/* =================== Pump photos (stored privately per person) =================== */
const POSES=["Front","Back","Side","Arms","Legs","Other"];
const PH={col:null,
  ref(){if(!this.col&&B.mode==="db")this.col=B.col.doc("photos").collection("items");return this.col},
  async list(){
    if(B.mode==="db"){const snap=await Promise.race([this.ref().get(),sleep(15000).then(()=>{throw {code:"timeout"}})]);return snap.docs.filter(d=>d.exists).map(d=>({...clone(d.data()),id:d.id}))}
    const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith("liftlog-photo:"))out.push({...JSON.parse(localStorage.getItem(k)),id:k.slice(14)})}}catch(e){}return out;
  },
  set(id,data){const body={...data};delete body.id;
    if(B.mode==="db")return this.ref().doc(id).set(body);
    try{localStorage.setItem("liftlog-photo:"+id,JSON.stringify(body));return Promise.resolve()}catch(e){return Promise.reject({code:"quota_exceeded"})}},
  del(id){if(B.mode==="db")return this.ref().doc(id).delete();try{localStorage.removeItem("liftlog-photo:"+id)}catch(e){}return Promise.resolve()}
};
let phLoading=false;
const phSort=a=>a.sort((x,y)=>x.date.localeCompare(y.date)||(x.at||0)-(y.at||0));
async function loadPhotos(){
  if(S.photos||phLoading)return;phLoading=true;renderPump();
  try{S.photos=phSort(await PH.list())}catch(e){S.photos=null;S.phErr=true}
  phLoading=false;renderPump();
}
function loadImg(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),i=new Image();i.onload=()=>{res(i);setTimeout(()=>URL.revokeObjectURL(u),1000)};i.onerror=()=>{URL.revokeObjectURL(u);rej(new Error("bad image"))};i.src=u})}
async function compress(file){
  const img=await loadImg(file);let max=1000,q=.8,out="";
  for(let k=0;k<7;k++){
    const sc=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),w=Math.round(img.naturalWidth*sc),h=Math.round(img.naturalHeight*sc);
    const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(img,0,0,w,h);
    out=c.toDataURL("image/jpeg",q);if(out.length<180000)return out;max=Math.round(max*.85);q=Math.max(.5,q-.06);
  }
  return out;
}
function dataBlob(u){const [h,b]=u.split(","),m=(h.match(/data:([^;]+)/)||[])[1]||"image/jpeg",bin=atob(b),a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return new Blob([a],{type:m})}
const weekNo=p=>{const f=S.photos&&S.photos[0];return f?Math.floor(daysBetween(f.date,p.date)/7)+1:1};
const phLabel=p=>`${fdate(p.date)} · ${p.pose}`;
let phNew=null;
$("#ph-file").addEventListener("change",async e=>{
  const f=e.target.files&&e.target.files[0];e.target.value="";if(!f)return;
  try{toast("Preparing photo…");const img=await compress(f);
    const tw=S.workouts.find(w=>w.date===today());
    phNew={img,date:today(),pose:"Front",note:"",w:tw?(tw.name||(classify(analyse(tw.ex,false),tw.name)?DAY[classify(analyse(tw.ex,false),tw.name)].l:"Workout")):""};
    $("#pa-img").src=img;$("#pa-date").value=phNew.date;$("#pa-note").value="";
    $("#pa-pose").innerHTML=POSES.map(x=>`<option${x===phNew.pose?" selected":""}>${x}</option>`).join("");
    $("#pa-w").textContent=phNew.w?`Linked to today's workout: ${phNew.w}`:"No workout saved today; the photo will still be saved.";
    openSheet("phadd");
  }catch(err){toast("Couldn't read that image. Try a JPEG or PNG.")}
});
$("#pa-close").addEventListener("click",()=>{phNew=null;closeSheet("phadd")});
$("#pa-save").addEventListener("click",async()=>{
  if(!phNew)return;const b=$("#pa-save");b.disabled=true;
  const p={...phNew,date:$("#pa-date").value||today(),pose:$("#pa-pose").value,note:$("#pa-note").value.trim(),at:Date.now()},id="p-"+rid();
  try{await PH.set(id,p);S.photos=phSort([...(S.photos||[]),{...p,id}]);phNew=null;closeSheet("phadd");renderPump();toast("Pump photo saved")}
  catch(e){toast(e&&e.code==="quota_exceeded"?"Storage is full. Delete some older photos first.":"Couldn't save the photo. Check your connection.")}
  b.disabled=false;
});
function phContext(){
  const [a,b]=weekRange(0),W=weekVol(a,b);
  const low=MORDER.filter(m=>!MINOR.has(m)&&m!=="frontDelt"&&(W.dir[m]||0)+.5*(W.ind[m]||0)<WT(m)[0]).map(m=>ML[m].toLowerCase());
  return `This week they logged ${W.n} workouts and ${W.sets} sets.${low.length?` Muscles below their weekly set target: ${low.join(", ")}.`:""}`;
}
async function askClaude(photos,btn,out,save){
  const C=window.claude,sample=C&&C.use?await C.use("sample"):null;
  if(!sample){out.textContent="Claude feedback isn't available in this view. Open Lift Log on claude.ai while signed in.";return}
  let lim=null;try{lim=await sample.limits()}catch(e){}
  if(!lim||!lim.images){out.textContent="Photo feedback isn't available for your account here.";return}
  btn.disabled=true;out.textContent="Looking at your photos…";
  const desc=photos.map((p,i)=>`Photo ${i+1}: ${fdate(p.date,{day:"numeric",month:"long",year:"numeric"})}, ${p.pose.toLowerCase()} view${p.note?`, their note: "${p.note.slice(0,120)}"`:""}`).join("; ");
  const gap=photos.length>1?` The photos are ${Math.max(0,daysBetween(photos[0].date,photos[1].date))} days apart.`:"";
  const prompt=`You are an encouraging, honest strength coach reviewing post-workout "pump" progress photo${photos.length>1?"s":""} that a lifter uploaded of themselves. ${desc}.${gap} ${phContext()}
${photos.length>1?"Compare the two photos.":"Give feedback on this photo."} In under 150 words, using short bullet points that start with "- ":
- what you can reasonably see (${photos.length>1?"changes in ":""}muscle size, shape and definition), by muscle group
- what might just be lighting, pump, angle or pose${photos.length>1?" differences":""}
- one or two muscle groups that could use more attention, linked to their training if it fits
- one tip to make the next photo easier to compare
Be specific and kind. Do not estimate body-fat percentage or body weight, do not comment on attractiveness, and make no medical claims. If an image doesn't show a body clearly, say so in one line.`;
  try{
    const r=await sample(prompt,{images:photos.map(p=>dataBlob(p.img)),onText:({text})=>{out.textContent=text}});
    out.textContent=r.text;if(save)await save(r.text);
  }catch(e){out.textContent=e&&e.code==="rate_limited"?"Too many requests just now. Try again in a minute.":e&&e.code==="not_granted"?"Claude feedback isn't enabled for this page.":"Couldn't get feedback right now. Try again later."}
  btn.disabled=false;
}
function renderPump(){
  const due=$("#ph-due"),cmp=$("#ph-compare"),lst=$("#ph-list");
  if(!S.photos){
    if(!phLoading&&!S.phErr){loadPhotos();return}
    due.innerHTML="";cmp.innerHTML="";lst.innerHTML=S.phErr?`<div class="empty"><b>Couldn't load your photos</b>Check your connection and open this tab again.</div>`:`<p class="muted">Loading your photos…</p>`;
    if(S.phErr)S.phErr=false;return;
  }
  const P=S.photos,last=P[P.length-1];
  const ago=last?daysBetween(last.date,today()):null;
  due.innerHTML=!last?`<div class="due"><b>Start your photo log</b><span>Take your first pump photo right after your next workout. Same spot, same light, same pose each week.</span></div>`
    :ago>=7?`<div class="due on"><b>Photo due</b><span>It's been ${ago} days since your last one. Take this week's right after your workout.</span></div>`
    :`<div class="due"><b>Week ${weekNo(last)} done</b><span>Next photo due in ${7-ago} day${7-ago===1?"":"s"}.</span></div>`;
  if(P.length>=2){
    if(!S.phA||!P.some(p=>p.id===S.phA)){const ln=P.filter(p=>p.pose===last.pose);S.phA=(ln.length>1?ln[0]:P[0]).id}
    if(!S.phB||!P.some(p=>p.id===S.phB))S.phB=last.id;
    const A=P.find(p=>p.id===S.phA),Bp=P.find(p=>p.id===S.phB),d=Math.abs(daysBetween(A.date,Bp.date));
    const opt=sel=>P.map(p=>`<option value="${esc(p.id)}"${p.id===sel?" selected":""}>${esc(phLabel(p))}</option>`).join("");
    const saved=Bp.cmp&&Bp.cmp.vs===A.id?Bp.cmp.text:"";
    cmp.innerHTML=`<div class="panel"><div class="head" style="margin:0 0 10px"><div><h2>Then vs now</h2><p class="sub">${d<7?`${d} day${d===1?"":"s"}`:`${Math.round(d/7)} week${Math.round(d/7)===1?"":"s"}`} apart</p></div></div>
      <div class="cmpgrid"><figure><img src="${esc(A.img)}" alt="Pump photo from ${esc(fdate(A.date))}"><figcaption><select id="ph-a" aria-label="First photo">${opt(A.id)}</select></figcaption></figure>
      <figure><img src="${esc(Bp.img)}" alt="Pump photo from ${esc(fdate(Bp.date))}"><figcaption><select id="ph-b" aria-label="Second photo">${opt(Bp.id)}</select></figcaption></figure></div>
      <button class="btn primary wide" type="button" id="ph-ask" style="margin-top:12px">Ask Claude what changed</button>
      <p class="aiout" id="ph-ai">${esc(saved)}</p></div>`;
    $("#ph-a").onchange=e=>{S.phA=e.target.value;renderPump()};$("#ph-b").onchange=e=>{S.phB=e.target.value;renderPump()};
    $("#ph-ask").onclick=e=>{const pair=phSort([A,Bp].slice());askClaude(pair,e.currentTarget,$("#ph-ai"),async t=>{const newer=pair[1],older=pair[0];newer.cmp={vs:older.id,text:t,at:Date.now()};try{await PH.set(newer.id,newer)}catch(err){}})};
  }else cmp.innerHTML=P.length?`<div class="panel"><h2>Then vs now</h2><p class="sub">Add another photo next week and you'll see them side by side here, with Claude's take on what changed.</p></div>`:"";
  if(!P.length){lst.innerHTML="";return}
  const groups={};for(const p of P){const k=weekRange(0,p.date)[0];(groups[k]=groups[k]||[]).push(p)}
  lst.innerHTML=Object.keys(groups).sort().reverse().map(k=>`<h3 class="wkh">Week ${weekNo(groups[k][0])} <small>· week of ${esc(fdate(k))}</small></h3><div class="phgrid">${groups[k].slice().reverse().map(p=>`<button class="phcard" type="button" data-id="${esc(p.id)}"><img src="${esc(p.img)}" alt="${esc(phLabel(p))}" loading="lazy"><span>${esc(phLabel(p))}${p.w?`<small>${esc(p.w)}</small>`:""}</span></button>`).join("")}</div>`).join("");
}
$("#ph-list").addEventListener("click",e=>{const b=e.target.closest(".phcard");if(b)openPhoto(b.dataset.id)});
function openPhoto(id){
  const p=(S.photos||[]).find(x=>x.id===id);if(!p)return;
  $("#pv-title").textContent=`Week ${weekNo(p)} · ${p.pose}`;
  $("#pv-body").innerHTML=`<img class="pvimg" src="${esc(p.img)}" alt="${esc(phLabel(p))}">
    <p class="muted">${esc(fdate(p.date,{weekday:"long",day:"numeric",month:"long",year:"numeric"}))}${p.w?` · ${esc(p.w)}`:""}</p>
    ${p.note?`<p>${esc(p.note)}</p>`:""}
    <div class="row" style="margin:10px 0"><button class="btn primary" type="button" id="pv-ai">Get Claude's feedback</button>${S.photos.length>1&&S.photos[0].id!==p.id?`<button class="btn" type="button" id="pv-cmp">Compare with week 1</button>`:""}<span style="flex:1"></span><button class="btn ghost" type="button" id="pv-del">Delete</button></div>
    <p class="aiout" id="pv-out">${esc(p.ai||"")}</p>`;
  $("#pv-ai").onclick=e=>askClaude([p],e.currentTarget,$("#pv-out"),async t=>{p.ai=t;try{await PH.set(p.id,p)}catch(err){}});
  const c=$("#pv-cmp");if(c)c.onclick=()=>{S.phA=S.photos[0].id;S.phB=p.id;closeSheet("phview");renderPump();window.scrollTo({top:0,behavior:"smooth"})};
  $("#pv-del").onclick=e=>arm(e.currentTarget,"Tap to delete for good",async()=>{try{await PH.del(p.id)}catch(err){}S.photos=S.photos.filter(x=>x.id!==p.id);closeSheet("phview");renderPump();toast("Photo deleted")});
  openSheet("phview");$("#pv-body").scrollTop=0;
}
$("#pv-close").addEventListener("click",()=>closeSheet("phview"));

/* =================== Shell =================== */
function show(tab){
  S.tab=tab;for(const t of ["log","hist","prog","lib","rout","pump"])$("#t-"+t).hidden=t!==tab;
  document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("on",b.dataset.tab===tab));
  ({log:renderLog,hist:renderHist,prog:renderProg,lib:renderLib,rout:renderRout,pump:renderPump})[tab]();window.scrollTo(0,0);
}
document.querySelectorAll(".tab").forEach(b=>b.addEventListener("click",()=>show(b.dataset.tab)));
function renderAll(){
  const [a,b]=weekRange(0),W=weekVol(a,b);
  $("#wk-n").textContent=W.n;$("#wk-s").textContent=W.sets;
  show(S.tab);
}
async function start(){
  await B.init();
  let docs=null;
  for(let i=0;i<2&&!docs;i++){try{docs=await B.load()}catch(e){if(i===0)await sleep(2500)}}
  if(!docs){S.blocked=true;docs=[];$("#mode").textContent="Can't reach your saved workouts right now, so nothing will be saved. Reopen this page when you're online."}
  for(const d of docs){
    if(d.id.startsWith("w-")&&d.data&&Array.isArray(d.data.ex))S.workouts.push({...d.data,id:d.id});
    else if(d.id==="meta"){S.routines=Array.isArray(d.data.routines)?d.data.routines:[];S.custom=Array.isArray(d.data.custom)?d.data.custom:[]}
    else if(d.id==="draft"&&d.data&&Array.isArray(d.data.ex))S.draft={...blank(),...d.data,id:d.data.id||null,date:d.data.date||today(),name:d.data.name||""};
  }
  if(!S.draft.wu||typeof S.draft.wu!=="object")S.draft.wu={done:{},skip:{},off:false};
  S.draft.wu.done=S.draft.wu.done||{};S.draft.wu.skip=S.draft.wu.skip||{};
  if(!Array.isArray(S.draft.dis))S.draft.dis=[];
  if(S.draft.id&&!S.workouts.some(w=>w.id===S.draft.id))S.draft.id=null;
  if(!S.blocked)$("#mode").textContent=modeText();
  renderAll();
}
start();
}
