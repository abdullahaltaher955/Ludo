// Vs computer: you are Red, the other colours play themselves. Load after the game script.
(()=>{
let vs=false,wait=null;
const isBot=()=>vs&&!room&&turn!=0;

// is an opponent 1 to 6 squares behind this square?
const danger=(g,k)=>!SAFE.includes(g)&&players.some(o=>o!=k&&tok[o].some(q=>{
  const d=(g-(o*13+q)%52+52)%52;
  return q>=0&&q<51&&d>=1&&d<=6&&q+d<=50;
}));
function score(i){
  const k=players[turn],p=tok[k][i],n=p<0?0:p+die,g=(k*13+n)%52;
  let s=n;
  if(n==56)s+=100;
  if(p<0)s+=50;
  if(p<=50&&n>50)s+=40;
  if(n<51){
    if(SAFE.includes(g))s+=30;
    else if(players.some(o=>o!=k&&tok[o].some(q=>q>=0&&q<51&&(o*13+q)%52==g)))s+=80;
    if(danger(g,k))s-=35;
  }
  if(p>=0&&p<51&&danger((k*13+p)%52,k))s+=30;
  return s;
}
const baseSay=say;
say=(t,remote)=>{
  baseSay(t,remote);
  clearTimeout(wait);
  if(!isBot()||over)return;
  dice.disabled=true;
  if(!busy)wait=setTimeout(roll,900);
  else if(canMove.length)wait=setTimeout(()=>move([...canMove].sort((a,b)=>score(b)-score(a))[0]),1000);
};
const tap=c.onclick;
c.onclick=e=>{if(!isBot())tap(e)};

const b=document.createElement("button");
b.textContent="Vs computer: off";
b.onclick=()=>{vs=!vs;b.textContent="Vs computer: "+(vs?"on":"off");start(players.length)};
bar.append(b);
})();
