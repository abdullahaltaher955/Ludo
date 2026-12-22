// Menus, settings, pause and winner screen. Load last.
(()=>{
const DEF=["Red","Green","Yellow","Blue"];
let cfg={sound:true,buzz:true,theme:"#141b2b",names:[...DEF]};
try{Object.assign(cfg,JSON.parse(localStorage.ludoCfg||"{}"))}catch(e){}
const save=()=>{try{localStorage.ludoCfg=JSON.stringify(cfg)}catch(e){}};

const css=document.createElement("style");
css.textContent=`
#bar,#online,#bar+div{display:none!important}
#ui{position:fixed;inset:0;z-index:20;overflow:auto;display:flex;background:var(--bg);color:#fff}
#ui[hidden]{display:none}
#ui section{margin:auto;width:min(340px,90%);display:flex;flex-direction:column;gap:12px;padding:20px 0}
#ui h1{font-size:64px;margin:0;line-height:1;text-shadow:4px 4px 0 #d93a3a,8px 8px 0 #2768d8}
#ui h2{margin:0}
#ui button{margin:0;padding:14px;border:0;border-radius:14px;color:#fff;background:#2768d8;box-shadow:0 5px 0 #0007}
#ui button:active{transform:translateY(4px);box-shadow:none}
#ui .r{background:#d93a3a}#ui .g{background:#1f9d57}#ui .y{background:#e8a90c}#ui .q{background:#4a5472}
#ui label{display:flex;justify-content:space-between;align-items:center;gap:10px;text-align:left}
#ui input,#ui select{font:inherit;padding:8px;border-radius:8px;border:0;min-width:0}
#menu{display:block;margin:0 auto}`;
document.head.append(css);

const ui=document.createElement("div");ui.id="ui";document.body.append(ui);
const menu=document.createElement("button");menu.id="menu";menu.textContent="☰ Menu";
document.querySelector("main").prepend(menu);

const botBtn=[...bar.children].find(b=>b.textContent.startsWith("Vs computer"));
const soundBtn=[...document.body.children].find(b=>b.textContent=="🔊");
if(soundBtn)soundBtn.hidden=true;
function apply(){
  cfg.names.forEach((n,i)=>NAMES[i]=n.replace(/[<>&]/g,"")||DEF[i]);
  document.documentElement.style.setProperty("--bg",cfg.theme);
  document.documentElement.style.setProperty("--ink","#eef1f7");
  if(soundBtn&&(soundBtn.textContent=="🔊")!=cfg.sound)soundBtn.click();
}

// rankings: play on until only one colour is left
let places=[];
const finished=k=>tok[k].every(q=>q==56);
const ORD=["1st","2nd","3rd","4th"];
function ranking(){
  places=places.filter(finished);
  players.forEach(k=>{if(finished(k)&&!places.includes(k))places.push(k)});
  const left=players.filter(k=>!places.includes(k));
  return left.length==1?[...places,left[0]]:places;
}
move=i=>{
  if(!canMove.includes(i))return;
  clearTimeout(timer);canMove=[];
  const k=players[turn];
  const p=tok[k][i]=tok[k][i]<0?0:tok[k][i]+die;
  let hit=false;
  const g=(k*13+p)%52;
  if(p<51&&!SAFE.includes(g))players.forEach(o=>{
    if(o!=k)tok[o].forEach((q,j)=>{
      if(q>=0&&q<51&&(o*13+q)%52==g){tok[o][j]=-1;hit=true}
    });
  });
  ranking();
  if(finished(k)){
    if(players.filter(o=>!finished(o)).length<2){over=true;say("Game over. "+NAMES[places[0]]+" wins!");return draw()}
    draw();return pass(NAMES[k]+" finished "+ORD[places.indexOf(k)]+"!");
  }
  if(die==6||hit){
    busy=false;die=0;
    say((hit?"Captured! ":"")+NAMES[k]+" rolls again.");draw();
  }else{draw();pass(NAMES[k]+" moved "+die+".")}
};
const plainNext=next;
next=()=>{
  while(finished(players[(turn+1)%players.length]))turn=(turn+1)%players.length;
  plainNext();
};
const trackSay=say;
say=(t,remote)=>{trackSay(t,remote);ranking()};

// pause: hold the game's actions while a menu is open
let paused=false,gen=0,winShown=false;
const hold=f=>function run(...a){
  const g=gen;
  if(paused&&!room)return setTimeout(()=>{if(g==gen)run(...a)},300);
  return f(...a);
};
roll=hold(roll);move=hold(move);next=hold(next);

function show(title,items){
  paused=true;ui.hidden=false;ui.textContent="";
  const s=document.createElement("section");ui.append(s);
  s.innerHTML=title;
  items.forEach(([text,fn,cls])=>{
    const b=document.createElement("button");b.textContent=text;b.className=cls||"";b.onclick=fn;s.append(b);
  });
  return s;
}
const play=()=>{paused=false;ui.hidden=true};

let vs=false,count=2;
function begin(){
  gen++;winShown=false;
  const on=botBtn&&botBtn.textContent.endsWith("on");
  play();
  if(botBtn&&on!=vs)botBtn.onclick();
  start(count);
}
const home=()=>show("<h1>LUDO</h1><p>Roll, race and capture.</p>",[
  ["Play vs computer",()=>setup("vs"),"r"],
  ["Pass and play",()=>setup("local"),"g"],
  ["Play online",()=>setup("online"),"y"],
  ["Settings",()=>settings(home),"q"],
  ["How to play",rules,"q"]]);
function setup(mode){
  const pick=n=>()=>{
    count=n;vs=mode=="vs";
    if(mode!="online")return begin();
    start(n);play();online.click();
  };
  show("<h2>How many players?</h2>",[["2 players",pick(2)],["3 players",pick(3)],["4 players",pick(4)],["Back",home,"q"]]);
}
function settings(back){
  const s=show("<h2>Settings</h2>",[["Done",()=>{save();apply();back()},"g"]]);
  const box=(text,el)=>{const l=document.createElement("label");l.append(text,el);s.insertBefore(l,s.lastChild)};
  const check=(text,key)=>{const i=document.createElement("input");i.type="checkbox";i.checked=cfg[key];i.onchange=()=>cfg[key]=i.checked;box(text,i)};
  check("Sound","sound");check("Vibrate on roll","buzz");
  const t=document.createElement("select");
  [["Navy","#141b2b"],["Green felt","#0f3d2e"],["Wine","#3b1426"]].forEach(([n,v])=>t.add(new Option(n,v)));
  t.value=cfg.theme;t.onchange=()=>cfg.theme=t.value;box("Table colour",t);
  DEF.forEach((d,k)=>{const i=document.createElement("input");i.value=cfg.names[k];i.maxLength=12;i.oninput=()=>cfg.names[k]=i.value;box(d+" name",i)});
}
const rules=()=>show("<h2>How to play</h2><p>Roll a 6 to bring a token out. A 6 or a capture gives another turn. Three 6s in a row loses the turn. Tokens on stars are safe. You need the exact number to reach home. Get all four home to win.</p>",[["Back",home,"q"]]);
const pause=()=>show("<h2>"+(room?"Menu":"Paused")+"</h2>",[
  ["Resume",play,"g"],
  ...(room?[["Leave room",()=>location.search="","r"]]:[["Restart",begin,"y"],["Settings",()=>settings(pause),"q"],["Home",home,"r"]])]);
menu.onclick=pause;

new MutationObserver(()=>{
  if(cfg.buzz&&dice.classList.contains("spin")&&navigator.vibrate)navigator.vibrate(40);
}).observe(dice,{attributes:true,attributeFilter:["class"]});
const baseSay=say;
say=(t,remote)=>{
  baseSay(t,remote);
  if(!over){winShown=false;return}
  if(winShown)return;
  winShown=true;
  const g=gen;
  setTimeout(()=>{if(g!=gen)return;
    const list=ranking().map((k,i)=>"<p>"+["🥇","🥈","🥉","4️⃣"][i]+" "+NAMES[k]+"</p>").join("");
    show("<h2>🏆 Results</h2>"+list,room?[["Back to home",()=>location.search="","g"]]:[["Play again",begin,"g"],["Home",home,"q"]]);
  },1200);
};

apply();
if(room)play();else home();
})();
