// Hopping tokens and sounds. Load after the game script.
(()=>{
let audio,muted=false,timer=null;
addEventListener("pointerdown",()=>{
  audio=audio||new (window.AudioContext||window.webkitAudioContext)();
  audio.resume();
});
function beep(freq,dur=.07,delay=0){
  if(muted||!audio)return;
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;
  o.type="triangle";o.frequency.value=freq;
  g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+dur);
}

// dice rattle, for your own rolls and online players' rolls
new MutationObserver(()=>{
  if(dice.classList.contains("spin"))[0,.07,.14,.22].forEach(d=>beep(180+Math.random()*300,.04,d));
}).observe(dice,{attributes:true,attributeFilter:["class"]});

// "shown" is where each token is drawn; it walks towards its real place
const shown=tok.map(a=>[...a]);
const realPos=pos,realDraw=draw;
pos=(k,p,i)=>realPos(k,shown[k][i],i);
const walking=()=>tok.some((a,k)=>a.some((p,i)=>shown[k][i]>=0&&p>shown[k][i]));
function sync(){
  tok.forEach((a,k)=>a.forEach((p,i)=>{
    const s=shown[k][i];
    if(s<0&&p>=0){shown[k][i]=p;beep(520,.12)}
    else if(p<s&&!walking()){shown[k][i]=p;if(p<0&&tok.flat().some(q=>q>=0))beep(110,.3)}
  }));
}
function step(){
  timer=null;
  tok.forEach((a,k)=>a.forEach((p,i)=>{
    if(shown[k][i]>=0&&p>shown[k][i]){shown[k][i]++;beep(shown[k][i]==56?880:420)}
  }));
  draw();
}
draw=()=>{
  sync();realDraw();
  if(!timer&&walking())timer=setTimeout(step,130);
};

const b=document.createElement("button");
b.textContent="🔊";b.setAttribute("aria-label","Sound on or off");
b.style.cssText="position:fixed;right:8px;bottom:8px;margin:0";
b.onclick=()=>{muted=!muted;b.textContent=muted?"🔇":"🔊"};
document.body.append(b);
draw();
})();
