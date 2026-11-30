const cover = document.querySelector('#cover');
const inside = document.querySelector('#inside');
const mast = document.querySelector('.mast');
const paper = document.querySelector('#paper');
const sound = document.querySelector('#sound');
const bridge = document.querySelector('#bridge');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const chapters = ['greeting','order','venue','gallery','rsvp'];
const lines = {order:'First, our vows.', venue:'Meet us at Misty Rivers.', gallery:'A few moments to keep.', rsvp:'Will you join us?', greeting:'Together with our families.'};
let current = '';
let opened = false;
let opening = false;
let openingTimer;
let revision = 0;
let motion;
let destination = '';
try { opened = sessionStorage.getItem('bd-opened') === 'yes'; paper.muted = localStorage.getItem('bd-quiet') === 'yes'; } catch {}
function updateSound() {
  sound.textContent = paper.muted ? 'Sound off' : 'Sound on';
  sound.setAttribute('aria-pressed',String(!paper.muted));
}
sound.onclick = () => {
  paper.muted = !paper.muted;
  try { localStorage.setItem('bd-quiet',paper.muted?'yes':'no'); } catch {}
  updateSound();
};
function animate(node,frames,duration) {
  if(reduced.matches || !node.animate) return Promise.resolve();
  motion = node.animate(frames,{duration,easing:'cubic-bezier(.25,.65,.28,1)',fill:'both'});
  return motion.finished.catch(()=>{});
}
function stopMotion(){ if(motion){motion.cancel();motion=null;} }
function show(key) {
  current = key;
  inside.hidden = mast.hidden = !key;
  cover.hidden = !!key;
  document.title = key ? 'Beaucanon & Danieel · Our wedding' : 'For you';
  for(const chapter of chapters) document.getElementById(chapter).hidden = chapter !== key;
  window.scrollTo({top:0,behavior:'instant'});
}
async function route(initial=false) {
  const version = ++revision;
  stopMotion(); bridge.hidden=true;
  clearTimeout(openingTimer); opening=false; cover.classList.remove('opening-now');
  let key=location.hash.slice(1);
  if(!chapters.includes(key)) key='';
  if(!opened && key){destination=key;key='';}
  const from=current;
  if(key && from && from!==key && !initial && !reduced.matches) {
    bridge.textContent=lines[key]; bridge.hidden=false;
    await animate(bridge,[{opacity:0},{opacity:1}],850);
    if(version!==revision)return;
    stopMotion();show(key);
    await animate(bridge,[{opacity:1,offset:0},{opacity:1,offset:.64},{opacity:0,offset:1}],3150);
    if(version!==revision)return;
    stopMotion();bridge.hidden=true;
  } else {
    show(key);
    if(key && !initial && !from) {
      await animate(inside,[{opacity:0},{opacity:1}],2200);
      if(version!==revision)return;
      stopMotion();
    }
  }
  if(key) document.querySelector('#'+key+' h1, #'+key+' h2')?.focus({preventScroll:true});
}
function recordOpening() {
  opened=true;
  try { sessionStorage.setItem('bd-opened','yes'); } catch {}
  const key=destination||'greeting';
  destination='';
  if(location.hash!=='#'+key)history.pushState(null,'','#'+key);
  return key;
}
function skipOpening() {
  recordOpening();
  paper.pause(); paper.currentTime=0;
  route(true);
}
async function fadeToInvitation() {
  const version = ++revision;
  await animate(cover,[{opacity:1},{opacity:0}],900);
  if(version!==revision)return;
  recordOpening();
  route();
}
function openEnvelope(){
  if(opening)return;
  if(reduced.matches){skipOpening();return;}
  opening=true;cover.classList.add('opening-now');
  if(!paper.muted)paper.play().catch(()=>{});
  openingTimer=setTimeout(fadeToInvitation,4900);
}
document.querySelector('#open').onclick=openEnvelope;
document.querySelector('#seal-button').onclick=openEnvelope;
document.querySelector('#skip').onclick=skipOpening;
document.querySelector('#replay').onclick=()=>{
  history.replaceState(null,'',location.pathname);
  destination='';route();document.querySelector('#seal-button').focus({preventScroll:true});
};
window.addEventListener('hashchange',()=>route());
updateSound();route(true);
