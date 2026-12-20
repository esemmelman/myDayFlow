const {chromium,devices}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({...devices['Pixel 5'],viewport:{width:360,height:710}});
  p.setDefaultTimeout(6000);
  if(!process.argv[2])await p.route('https://**',r=>r.abort());
  await p.goto(process.argv[2]||require('url').pathToFileURL(require('path').resolve('index.html')).href);
  const c=await p.context().newCDPSession(p);
  const touch=(type,y)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:y?[{x:150,y}]:[]});
  const drag=async distance=>{
   await touch('touchStart',160);
   for(let i=10;i<=distance;i+=10)await touch('touchMove',160+i);
   await touch('touchEnd');
  };
  const url=p.url();
  await drag(40);
  assert.equal(p.url(),url);
  await Promise.all([p.waitForURL(u=>u.href!==url),drag(120)]);
  const pulled=p.url();
  await Promise.all([p.waitForURL(u=>u.href!==pulled),p.tap('#refreshAgenda')]);
  assert.ok(await p.evaluate(()=>document.querySelector('.flow-bar').scrollWidth<=innerWidth));
  console.log('Short drag, pull to refresh, button and toolbar width passed');
 }finally{await b.close()}
})();
