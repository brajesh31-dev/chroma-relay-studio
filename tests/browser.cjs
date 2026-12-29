const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/chroma-relay-studio/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id),read=id=>l(id).textContent();
  await l("encoded-both").waitFor({state:"visible"});
  async function receipt(encoded,linear) {
    for(const [mode,hex] of [["encoded",encoded],["linear",linear]]) {
      assert.equal(await read(mode+"-both-hex"),hex);
      assert.equal(await l(mode+"-both").getAttribute("fill"),hex);
      assert.equal(await l(mode+"-both").getAttribute("x"),"92");
      assert.equal(await l(mode+"-both").getAttribute("width"),"136");
      const data=await l(mode+"-both").evaluate(e=>{
        const box=e.getBoundingClientRect();
        return {width:box.width,height:box.height,fill:getComputedStyle(e).fill};
      });
      const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
      assert.ok(data.width>0&&data.height>0);
      assert.equal(data.fill,"rgb("+rgb.join(", ")+")");
      assert.equal(await read(mode+"-rgb"),rgb.join(" / "));
    }
  }
  await receipt("#8040BF","#BC89E1");
  assert.equal(await l("encoded-a").getAttribute("fill"),"#FF8080");
  assert.equal(await l("encoded-b").getAttribute("fill"),"#8080FF");
  assert.equal(await l("linear-a").getAttribute("fill"),"#FFBCBC");
  assert.equal(await l("linear-b").getAttribute("fill"),"#BCBCFF");
  assert.equal(await read("coverage"),"75%");
  assert.equal(await read("weights"),"25% / 50% / 25%");
  const click=async id=>{
    if(width<=390) await l(id).tap();
    else await l(id).click();
  };
  const apply=page.getByRole("button",{name:"Apply relay"});
  await click("swap");
  assert.equal(await l("order").inputValue(),"a");
  await receipt("#8040BF","#BC89E1");
  if(width<=390) await apply.tap(); else await apply.click();
  await receipt("#BF4080","#E189BC");
  assert.equal(await read("applied-order"),"A over B");
  assert.equal(await read("history"),"1");
  await l("alphaA").focus();
  await page.keyboard.press("Home");
  await l("alphaB").focus();
  await page.keyboard.press("End");
  await l("a").selectOption("teal");
  await l("b").selectOption("citron");
  await l("bg").selectOption("ink");
  await receipt("#BF4080","#E189BC");
  await apply.click();
  await receipt("#FFE44B","#FFE44B");
  assert.equal(await l("encoded-a").getAttribute("fill"),"#171620");
  assert.equal(await read("coverage"),"100%");
  assert.equal(await read("weights"),"0% / 100% / 0%");
  await click("undo");
  await receipt("#BF4080","#E189BC");
  assert.equal(await l("bg").inputValue(),"chalk");
  await click("reset");
  await receipt("#8040BF","#BC89E1");
  assert.equal(await read("history"),"0");
  assert.ok(await l("undo").isDisabled());
  await fit(page,width,motion);
  await page.goto(url+"work.html");
  await page.getByRole("link",{name:"Load Citron orbit ↗"}).click();
  await page.waitForURL("**/bench.html#orbit");
  await l("encoded-both").waitFor({state:"visible"});
  await receipt("#6F648B","#AE9BB0");
  assert.equal(await l("alphaA").inputValue(),"70");
  assert.equal(await read("coverage"),"82%");
  assert.equal(await read("weights"),"42% / 40% / 18%");
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]
  });
  try {
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [1280,768,390,320]) {
      for(const motion of ["reduce","no-preference"]) await journey(browser,url,width,motion);
    }
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
