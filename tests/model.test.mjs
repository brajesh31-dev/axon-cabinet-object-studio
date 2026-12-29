import {
  test
}
from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT,normalize,geometry,createBench
}
from "../site/model.mjs";
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+" != "+b);
test("independent rotation and projection oracle",()=>{
  let cases=0;
  for(const width of [20,37,73,100,120])for(const depth of [20,39,70,
  90,120])for(const height of [20,38,55,65,100])for(let turn=0;
  turn<4;
  turn++)for(const lift of [0,3,12,24,40]){
    const m=geometry({
      width,depth,height,turn,lift
    });
    const a=turn*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
    let local=[[-width/2,-depth/2],[width/2,-depth/2],[width/2,depth/2],
    [-width/2,depth/2]];
    for(let i=0;
    i<4;
    i++){
      const [x,y]=local[i],A=x*c-y*s,B=x*s+y*c;
      for(const [points,z] of [[m.bottom,0],[m.top,height],[m.cap,height+lift]]){
        near(points[i].x,200+.8*A-.8*B);
        near(points[i].y,220+.45*A+.45*B-z);
      }
      near(m.top[i].y-m.cap[i].y,lift);
    }
    const normals=[[0,-1],[1,0],[0,1],[-1,0]],visible=normals.map(([x,
    y],i)=>({
      i,a:x*c-y*s,b:x*s+y*c
    })).filter(n=>n.a>.5||n.b>.5).map(n=>n.i).sort();
    assert.deepEqual(m.faces.map(f=>f.edge).sort(),visible);
    for(const f of m.faces){
      const i=f.edge,j=(i+1)%4;
      assert.deepEqual(f.points,[m.bottom[i],m.bottom[j],m.top[j],m.top[i]]);
    }
    near(m.screenBounds.width,.8*(width+depth));
    near(m.screenBounds.height,.45*(width+depth)+height+lift);
    assert.equal(m.volume,width*depth*height);
    assert.equal(m.displayWidth,turn%2?depth:width);
    cases++;
  }
  assert.equal(cases,2500);
});
test("normalization and transactional state",()=>{
  assert.deepEqual(normalize({
    width:999,depth:-10,height:0,turn:9,lift:99
  }),{
    width:120,depth:20,height:20,turn:3,lift:40
  });
  const b=createBench();
  assert.equal(b.apply(DEFAULT),false);
  for(let i=0;
  i<40;
  i++)b.apply({
    ...DEFAULT,width:20+i
  });
  assert.equal(b.depth,32);
  assert.equal(b.state.width,59);
  assert.equal(b.undo(),true);
  assert.equal(b.state.width,58);
  b.reset();
  assert.deepEqual(b.state,DEFAULT);
  assert.equal(b.depth,0);
  assert.equal(b.undo(),false);
});
