(() => {
 const box = document.getElementById('voiceBox');
 const notice = document.getElementById('voiceNotice');
 let session, hideNotice, lastTap = -Infinity;

 function report(message, duration = 0) {
  clearTimeout(hideNotice);
  notice.textContent = message;
  notice.hidden = !message;
  if (duration) hideNotice = setTimeout(() => notice.hidden = true, duration);
 }

 function display(active) {
  box.setAttribute('aria-pressed', String(active));
  box.textContent = active ? 'Listening...' : '';
  box.title = active ? 'Double-tap to cancel' : 'Tap to add an event by voice';
  box.setAttribute('aria-label', box.title);
 }
 display(false);

 function finish(message) {
  const old = session;
  session = null;
  lastTap = -Infinity;
  clearTimeout(old?.timer);
  old?.mic.abort();
  display(false);
  report(message, 5000);
 }

 function commit(s) {
  if (session !== s) return;
  if (!s.text) return finish('No speech detected. Tap to try again.');
  if (s.user !== currentUser?.id) return finish('Account changed. Please try again.');
  let task;
  try {
   task = parseNaturalTask(s.text);
  } catch (error) {
   return finish(error.message);
  }
  finish('');
  tasks.push({id:crypto.randomUUID(), ...task});
  try {
   save();
  } catch (error) {
   tasks.pop();
   return report('Could not save the event. Check browser storage.', 6000);
  }
  renderEverything();
  report('Added ' + task.title + ' - ' + toDateInput(task.date) +
   (task.time ? ' at ' + formatTime(task.time) : ' (all day)'), 5000);
 }

 function start() {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) return report('Voice input is unavailable. Try Chrome or tap a date to add manually.', 6000);
  try {
   const mic = new Recognition();
   const s = session = {mic, text:'', user:currentUser?.id};
   display(true);
   report('Speak an event. Double-tap the box to cancel.');
   mic.lang = 'en-US';
   mic.continuous = true;
   mic.interimResults = true;
   // Android can end recognition early or supply results without speechend.
   function quiet() {
    clearTimeout(s.timer);
    s.timer = setTimeout(() => commit(s), 3000);
   }
   mic.onaudiostart = () => { if (session === s) quiet(); };
   mic.onspeechstart = () => {
    if (session === s) { clearTimeout(s.timer); s.timer = null; }
   };
   mic.onspeechend = () => { if (session === s) quiet(); };
   mic.onresult = event => {
    if (session !== s) return;
    const text = Array.from(event.results, result => result[0].transcript.trim()).join(' ').trim();
    if (!text) return;
    if (text !== s.text || !s.timer) quiet();
    s.text = text;
    report(text + ' - Double-tap the box to cancel.');
   };
   mic.onend = () => {
    if (session !== s) return;
    if (!s.text) finish('No speech detected. Tap to try again.');
    else if (!s.timer) quiet();
   };
   mic.onerror = event => {
    if (session !== s) return;
    const messages = {
     'not-allowed':'Allow microphone access in Chrome to add events by voice.',
     'service-not-allowed':'Voice recognition is disabled in this browser.',
     'audio-capture':'Microphone unavailable.',
     'no-speech':'No speech detected. Tap to try again.',
     network:'Voice recognition could not connect. Try again.'
    };
    finish(messages[event.error] || 'Voice input stopped. Tap to try again.');
   };
   mic.start();
  } catch {
   finish('Could not start voice input. Check microphone access.');
  }
 }

 box.onclick = () => {
  const now = performance.now();
  if (session && now - lastTap < 450) return finish('Cancelled');
  lastTap = now;
  if (!session) start();
 };
 box.ondblclick = event => {
  event.preventDefault();
  if (session) finish('Cancelled');
 };
 document.addEventListener('keydown', event => {
  if (session && event.key === 'Escape') finish('Cancelled');
 });
 window.addEventListener('pagehide', () => { if (session) finish(''); });
})();
