const {chromium, devices} = require('playwright-core');
const assert = require('node:assert/strict');
(async () => {
 const browser = await chromium.launch({channel:'chrome'});
 try {
  const p = await browser.newPage(devices['Pixel 5']);
  p.setDefaultTimeout(5000);
  await p.addInitScript(() => {
   window.SpeechRecognition = class {
    start() { window.mic = this; this.onaudiostart(); }
    abort() { this.onend(); }
    speak(transcript) { this.onresult({results:[[{transcript}]]}); }
   };
  });
  if (!process.argv[2]) await p.route('https://**', r => r.abort());
  await p.goto(process.argv[2] || require('url').pathToFileURL(require('path').resolve('index.html')).href);
  const box = p.locator('#voiceBox');
  assert.equal(await box.innerText(), '');
  await box.tap();
  await p.evaluate(() => mic.speak('Dentist'));
  await p.waitForTimeout(1400);
  await p.evaluate(() => {mic.speak('Dentist tomorrow at 2 pm'); mic.onspeechend(); mic.onend();});
  await p.waitForTimeout(2600);
  assert.equal(await p.locator('.flow-item').count(),0);
  await p.locator('.flow-item').waitFor({timeout:1400});
  assert.match(await p.locator('.flow-item').innerText(),/2:00 PM\s*Dentist/);
  await box.tap();
  await p.evaluate(() => mic.speak('Cancel this'));
  await p.waitForTimeout(550);
  await box.tap();
  await box.tap();
  assert.equal(await box.innerText(),'');
  await p.evaluate(() => mic.speak('Late result'));
  await p.waitForTimeout(3200);
  assert.equal(await p.locator('.flow-item').count(),1);
  console.log('Voice timing, parsing, early end and double-tap cancellation passed');
 } finally { await browser.close(); }
})();
