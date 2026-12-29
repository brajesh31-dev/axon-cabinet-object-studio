export const DEFAULT=Object.freeze({
  width:100,depth:70,height:65,turn:0,lift:0
});
const clamp=(v,a,b,d)=>{
  const n=Number(v);
  return Number.isFinite(n)?Math.max(a,Math.min(b,Math.round(n))):d;
};
export function normalize(s={
}){
  return {
    width:clamp(s.width,20,120,100),depth:clamp(s.depth,20,120,70),height:clamp(s.height,
    20,100,65),turn:clamp(s.turn,0,3,0),lift:clamp(s.lift,0,40,0)
  };
}
export function rotate(x,y,q){
  return [[x,y],[-y,x],[-x,-y],[y,-x]][q];
}
export function project(x,y,z,q){
  const [a,b]=rotate(x,y,q);
  return {
    x:200+.8*(a-b),y:220+.45*(a+b)-z
  };
}
export function geometry(raw){
  const s=normalize(raw),w=s.width/2,d=s.depth/2,corners=[[-w,-d],[w,
  -d],[w,d],[-w,d]];
  const bottom=corners.map(([x,y])=>project(x,y,0,s.turn)),top=corners.map(([x,
  y])=>project(x,y,s.height,s.turn)),cap=corners.map(([x,y])=>project(x,
  y,s.height+s.lift,s.turn));
  const labels=["Depth −","Width +","Depth +","Width −"],faces=[(5-s.turn)%4,
  (6-s.turn)%4].map(i=>{
    const j=(i+1)%4;
    return {
      edge:i,label:labels[i],points:[bottom[i],bottom[j],top[j],top[i]]
    };
  });
  return {
    ...s,bottom,top,cap,faces,volume:s.width*s.depth*s.height,displayWidth:s.turn%2?s.depth:s.width,
    displayDepth:s.turn%2?s.width:s.depth,screenBounds:{
      width:Math.max(...bottom.map(v=>v.x))-Math.min(...bottom.map(v=>v.x)),
      height:Math.max(...bottom.map(v=>v.y))-Math.min(...cap.map(v=>v.y))
    }
  };
}
export function createBench(input=DEFAULT){
  let current=normalize(input),history=[];
  return Object.freeze({
    get state(){
      return {
        ...current
      };
    },get depth(){
      return history.length;
    },apply(draft){
      const next=normalize(draft);
      if(JSON.stringify(current)===JSON.stringify(next))return false;
      history.push(current);
      if(history.length>32)history.shift();
      current=next;
      return true;
    },undo(){
      if(!history.length)return false;
      current=history.pop();
      return true;
    },reset(){
      current=normalize(input);
      history=[];
    }
  });
}
