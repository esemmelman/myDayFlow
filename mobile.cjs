const {chromium,devices}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome'});
try{
const p=await browser.newPage(devices['Pixel 5']);
p.setDefaultTimeout(2500);
p.on('pageerror',e=>console.log(e.stack));
await p.route('https://**',r=>r.abort());
await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href);
console.log(await p.locator('body').innerText().then(x=>x.slice(0,180)));
for(const [name,time] of [['Dinner','19:00'],['Coffee','05:15'],['Holiday',null]]){
 await p.locator('.flow-date').first().tap();
 await p.fill('#editorTaskTitle',name);
 if(time)await p.fill('#editorStartTime',time);
 else await p.check('#editorAllDay');
 await p.tap('#appointmentForm button[type=submit]');
 console.log(await p.textContent('#editorError'));
}
await p.reload();
assert.deepEqual(await p.locator('.current .flow-title').allTextContents(),['Holiday','Coffee','Dinner']);
await p.locator('.flow-item').nth(1).tap();
assert.equal(await p.inputValue('#editorTaskTitle'),'Coffee');
await p.fill('#editorTaskTitle','Breakfast');
await p.tap('#appointmentForm button[type=submit]');
await p.reload();
await p.getByText('Breakfast',{exact:true}).first().waitFor({state:'attached'});
console.log(await p.locator('.current').innerText());
}finally{await browser.close()}
})();
