import {
  geometry,createBench
}
from "./model.mjs";
const $=id=>document.getElementById(id),ids=["width","depth","height",
"turn","lift"],bench=createBench(),svgNS="http://www.w3.org/2000/svg";
let selected=0;
const presets={
  pedestal:{
    width:45,depth:55,height:100,turn:1,lift:0
  },plinth:{
    width:120,depth:90,height:30,turn:0,lift:0
  },folio:{
    width:95,depth:80,height:55,turn:3,lift:24
  }
};
function sync(){
  for(const id of ids)$(id).value=String(bench.state[id]);
  draftRead();
}
function draftRead(){
  for(const id of ["width","depth","height","lift"])$(id+"-out").textContent=$(id).value;
}
function points(arr){
  return arr.map(v=>v.x+","+v.y).join(" ");
}
function render(message){
  const m=geometry(bench.state),faces=$("faces"),guides=$("guides"),
  inspect=$("inspect"),all=[...m.bottom,...m.top,...(m.lift?[...m.cap]:[])];
  selected=Math.min(selected,all.length-1);
  faces.replaceChildren();
  guides.replaceChildren();
  inspect.replaceChildren();
  for(const [i,f] of m.faces.entries()){
    const el=document.createElementNS(svgNS,"polygon");
    el.setAttribute("points",points(f.points));
    el.setAttribute("class","side side-"+i);
    el.setAttribute("data-edge",f.edge);
    faces.append(el);
  }
  $("top").setAttribute("points",points(m.top));
  $("cap").setAttribute("points",points(m.cap));
  $("cap").setAttribute("visibility",m.lift?"visible":"hidden");
  if(m.lift)m.top.forEach((p,i)=>{
    const l=document.createElementNS(svgNS,"line");
    l.setAttribute("x1",p.x);
    l.setAttribute("y1",p.y);
    l.setAttribute("x2",m.cap[i].x);
    l.setAttribute("y2",m.cap[i].y);
    l.setAttribute("class","guide");
    guides.append(l);
  });
  all.forEach((v,i)=>{
    const o=document.createElement("option");
    o.value=String(i);
    o.textContent=["Base","Top","Separated top"][Math.floor(i/4)]+" corner "+(i%4+1);
    inspect.append(o);
  });
  inspect.value=String(selected);
  const p=all[selected];
  $("marker").setAttribute("cx",p.x);
  $("marker").setAttribute("cy",p.y);
  $("receipt").textContent=inspect.selectedOptions[0].textContent+" · ("+p.x.toFixed(2)+", "+p.y.toFixed(2)+")";
  $("diagram-title").textContent="Projected "+m.width+" by "+m.depth+" by "+m.height+" cuboid, "+m.turn*90+" degrees";
  $("dimensions").textContent=[m.width,m.depth,m.height].join(" × ");
  $("volume").textContent=m.volume;
  $("orientation").textContent=m.turn*90+"°";
  $("bounds").textContent=m.screenBounds.width.toFixed(1)+" × "+m.screenBounds.height.toFixed(1);
  $("sides").textContent="Visible local faces: "+m.faces.map(f=>f.label).join(" / ")+" · Separation "+m.lift;
  $("history").textContent=bench.depth;
  $("undo").disabled=!bench.depth;
  $("status").textContent=message;
}
$("form").addEventListener("input",()=>{
  draftRead();
  $("status").textContent="Draft changed. Apply to update.";
});
$("form").addEventListener("submit",e=>{
  e.preventDefault();
  const changed=bench.apply(Object.fromEntries(ids.map(k=>[k,$(k).value])));
  sync();
  render(changed?"Form applied.":"No change.");
});
$("undo").addEventListener("click",()=>{
  bench.undo();
  sync();
  render("Previous form restored.");
});
$("reset").addEventListener("click",()=>{
  bench.reset();
  selected=0;
  sync();
  render("Opening form restored.");
});
$("inspect").addEventListener("change",()=>{
  selected=Number($("inspect").value);
  render("Projected corner selected.");
});
for(const b of document.querySelectorAll("[data-preset]"))b.addEventListener("click",
()=>{
  bench.apply(presets[b.dataset.preset]);
  selected=0;
  sync();
  render("Specimen applied.");
  $("bench").scrollIntoView({
    block:"start"
  });
});
sync();
render("Opening form.");
