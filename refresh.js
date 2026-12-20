(() => {
 const agenda = document.getElementById('flow');
 const hint = document.getElementById('pullHint');
 const button = document.getElementById('refreshAgenda');
 let start, ready = false;

 function reset() {
  start = null;
  ready = false;
  hint.hidden = true;
 }
 function refresh() {
  reset();
  if (document.getElementById('voiceBox').getAttribute('aria-pressed') === 'true') {
   hint.textContent = 'Finish or cancel voice input before refreshing.';
   hint.hidden = false;
   setTimeout(reset, 3000);
   return;
  }
  hint.textContent = 'Refreshing...';
  hint.hidden = false;
  const url = new URL(location.href);
  url.searchParams.set('v', Date.now());
  location.replace(url);
 }
 button.onclick = refresh;

 // Only intercept a downward drag that begins at the top of the list.
 agenda.addEventListener('touchstart', event => {
  reset();
  if (agenda.scrollTop <= 0 && event.touches.length === 1) start = event.touches[0];
 }, {passive:true});
 agenda.addEventListener('touchmove', event => {
  if (!start) return;
  if (event.touches.length !== 1 || agenda.scrollTop > 0) return reset();
  const dy = event.touches[0].clientY - start.clientY;
  const dx = event.touches[0].clientX - start.clientX;
  if (dy <= 0 || Math.abs(dx) > dy) return reset();
  if (event.cancelable) event.preventDefault();
  ready = dy >= 80;
  hint.hidden = dy < 12;
  hint.textContent = ready ? 'Release to refresh' : 'Pull down to refresh';
 }, {passive:false});
 agenda.addEventListener('touchcancel', reset);
 agenda.addEventListener('touchend', () => ready ? refresh() : reset());
})();
