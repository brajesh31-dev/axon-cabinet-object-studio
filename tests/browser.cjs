const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),
http=require("node:http"),{
  chromium
}
=require("playwright");
const root=path.resolve(__dirname,"../site"),prefix="/axon-cabinet-object-studio/",
known=new Set(fs.readdirSync(root,{
  recursive:true
}).filter(f=>fs.statSync(path.join(root,f)).isFile())),mime={
  ".html":"text/html",".mjs":"text/javascript",".css":"text/css",".svg":"image/svg+xml",
  ".xml":"application/xml",".txt":"text/plain"
};
const server=http.createServer((req,res)=>{
  let u=new URL(req.url,"http://localhost"),file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  let ok=known.has(file);
  if(!ok)file="404.html";
  res.writeHead(ok?200:404,{
    "Content-Type":mime[path.extname(file)]||"text/plain"
  });
  res.end(fs.readFileSync(path.join(root,file)));
});
async function journey(browser,url,width,motion){
  const ctx=await browser.newContext({
    viewport:{
      width,height:850
    },hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  assert.equal((await page.goto(url)).status(),200);
  const l=id=>page.locator("#"+id),read=id=>l(id).textContent(),value=id=>l(id).inputValue();
  await page.locator("#faces polygon").first().waitFor();
  assert.equal(await read("dimensions"),"100 × 70 × 65");
  assert.equal(await read("volume"),"455000");
  assert.equal(await read("bounds"),"136.0 × 141.5");
  assert.equal(await l("marker").getAttribute("cx"),"188");
  assert.equal(await l("cap").getAttribute("visibility"),"hidden");
  const before=await l("top").getAttribute("points");
  for(const [id,key] of [["width","End"],["depth","Home"],["height",
  "End"],["lift","End"]]){
    await l(id).focus();
    await page.keyboard.press(key);
  }
  await l("turn").selectOption({
    value:"1"
  });
  assert.equal(await l("top").getAttribute("points"),before);
  assert.equal(await read("volume"),"455000");
  const apply=page.getByRole("button",{
    name:"Apply form"
  });
  if(width<=390)await apply.tap();
  else await apply.click();
  assert.equal(await read("dimensions"),"120 × 20 × 100");
  assert.equal(await read("volume"),"240000");
  assert.equal(await read("orientation"),"90°");
  assert.equal(await read("bounds"),"112.0 × 203.0");
  assert.equal(await l("marker").getAttribute("cx"),"256");
  assert.equal(await l("cap").getAttribute("visibility"),"visible");
  assert.equal(await page.locator("#guides line").count(),4);
  assert.deepEqual(await page.locator("#faces polygon").evaluateAll(p=>p.map(x=>x.dataset.edge)),
  ["0","1"]);
  await l("inspect").selectOption({
    value:"8"
  });
  assert.ok((await read("receipt")).includes("256.00, 57.50"));
  assert.equal(await l("marker").getAttribute("cy"),"57.5");
  await l("undo").click();
  assert.equal(await value("width"),"100");
  assert.equal(await value("depth"),"70");
  assert.equal(await value("turn"),"0");
  assert.equal(await l("cap").getAttribute("visibility"),"hidden");
  await page.locator('[data-preset="folio"]').click();
  assert.equal(await value("lift"),"24");
  assert.equal(await read("orientation"),"270°");
  assert.equal(await read("volume"),"418000");
  await l("reset").click();
  assert.equal(await read("history"),"0");
  assert.equal(await read("dimensions"),"100 × 70 × 65");
  const fit=await page.evaluate(()=>({
    ok:document.documentElement.scrollWidth<=innerWidth,viewport:innerWidth,
    scroll:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+0.5&&getComputedStyle(e).visibility!=="hidden";
    }).slice(0,12).map(e=>({
      tag:e.tagName,id:e.id,cls:String(e.getAttribute("class")||""),right:Math.round(e.getBoundingClientRect().right)
    }))
  }));
  assert.equal(fit.ok,true,"Viewport "+width+" ("+motion+"): "+JSON.stringify(fit));
  assert.equal((await page.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  let browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]
  });
  try{
    for(let width of [1280,768,390,320])for(let motion of ["reduce","no-preference"])await journey(browser,
    "http://127.0.0.1:"+server.address().port+prefix,width,motion);
  }
  finally{
    await browser.close();
    server.close();
  }
})().catch(e=>{
  console.error(e);
  server.close();
  process.exitCode=1;
});
