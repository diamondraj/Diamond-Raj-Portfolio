(() => {
  const nav = document.querySelector('.site-nav');
  const toggle = nav.querySelector('.toggle');
  const items = Array.from(nav.querySelectorAll('.nav-links a[href^="#"]'));
  function displayMenu(show) {
    toggle.setAttribute('aria-expanded', String(show));
    toggle.querySelector('span').textContent = show ? 'Close' : 'Menu';
  }
  toggle.addEventListener('click',()=> displayMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', e=> { if (e.target.closest('a')) displayMenu(false) });
  document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target)) displayMenu(false)});
  document.addEventListener('focusin',e=>{if(!nav.contains(e.target)) displayMenu(false)});
  document.addEventListener('keydown',e=>{
    if(e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true'){
      displayMenu(false);
      toggle.focus();
    }
  });
  matchMedia('(max-width:570px)').addEventListener('change',()=>displayMenu(false));
  const sections = items.map(item=>document.querySelector(item.hash));
  let pending = false, current = -2;
  function markActive(){
    pending = false;
    nav.parentElement.classList.toggle('scrolled',window.scrollY > 60);
    let next = -1;
    sections.forEach((section,i)=>{
      if(section && section.getBoundingClientRect().top <= window.innerHeight*.35) next=i;
    });
    if (window.scrollY>0 && window.scrollY+window.innerHeight >= document.documentElement.scrollHeight-6) next = items.length - 1;
    if (next === current) return;
    current = next;
    items.forEach((item,i)=>{
      if(i===current) item.setAttribute('aria-current','location');
      else item.removeAttribute('aria-current');
    });
  }
  function onScroll(){
    if(!pending){requestAnimationFrame(markActive);pending = true}
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll);
  window.addEventListener('pageshow',onScroll);
  markActive();
})();

// The skill ribbon mirrors the static list. Only the latter is read aloud.
const ribbon = document.querySelector('.ribbon');
if (ribbon) {
  const source = document.querySelectorAll('.skill-row li');
  const strip = document.createElement('ul');
  Array.from(source).slice(0,14).forEach(item => strip.append(item.cloneNode(true)));
  ribbon.setAttribute('aria-hidden','true');
  ribbon.append(strip,strip.cloneNode(true));
}

document.querySelectorAll('[data-project]').forEach(control => {
  const detail = document.getElementById(control.dataset.project);
  if (detail) control.addEventListener('click',()=>{
    detail.showModal();
    detail.querySelector('.detail-body').scrollTop = 0;
  });
});
document.querySelectorAll('dialog').forEach(panel=>{
  panel.querySelector('.close-btn')?.addEventListener('click',()=>panel.close());
  panel.addEventListener('click',event=>{
    if (event.target !== panel) return;
    const rect=panel.getBoundingClientRect();
    if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) panel.close();
  });
});

// Each card links directly to its image when a dialog is unavailable.
(() => {
  const group = document.getElementById('certifications');
  const viewer = document.getElementById('cert-viewer');
  if (!group || !viewer) return;
  const showLinkedSection = () => {
    if (location.hash === '#certifications') group.open = true;
  };
  showLinkedSection();
  window.addEventListener('hashchange', showLinkedSection);

  const cards = Array.from(group.querySelectorAll('.cert-card'));
  if (!viewer.showModal || !cards.length) return;
  const image = viewer.querySelector('.cert-stage img');
  const title = viewer.querySelector('#cert-title');
  const byline = viewer.querySelector('.cert-byline');
  const full = viewer.querySelector('a');
  const count = viewer.querySelector('.cert-count');
  let active = 0;
  function display(index) {
    active = (index + cards.length) % cards.length;
    const card = cards[active];
    title.textContent = card.querySelector('strong').textContent;
    byline.textContent = Array.from(card.querySelectorAll('.cert-info span'), el => el.textContent).join(' · ');
    count.textContent = (active + 1) + ' / ' + cards.length;
    image.alt = card.querySelector('img').alt;
    image.src = card.href;
    full.href = card.href;
  }
  cards.forEach((card, index) => {
    card.setAttribute('aria-haspopup', 'dialog');
    card.setAttribute('aria-controls', viewer.id);
    card.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      display(index);
      viewer.showModal();
    });
  });
  viewer.querySelectorAll('[data-step]').forEach(button => {
    button.addEventListener('click', () => display(active + Number(button.dataset.step)));
  });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      display(active + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
})();

// Keep the mail link usable without JavaScript.
for (const anchor of document.querySelectorAll('[data-panel]')) {
  const panel = document.getElementById(anchor.dataset.panel);
  anchor.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !panel?.showModal) return;
    event.preventDefault();
    panel.showModal();
    panel.querySelector('.detail-body').scrollTo(0,0);
  });
}
function copyControl(button, source, result) {
  let clearMessage;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(source.textContent.trim());
      result.textContent = 'Email copied';
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(source);
      selection.removeAllRanges();
      selection.addRange(range);
      result.textContent = 'Select Copy to save the address';
    }
    clearTimeout(clearMessage);
    clearMessage = setTimeout(() => result.textContent = '',3200);
  });
}
copyControl(document.querySelector('.copy-btn'),document.querySelector('.email-link'),document.querySelector('.copy-feedback'));
copyControl(document.querySelector('.copy-address'),document.querySelector('.address'),document.querySelector('.copy-result'));

for (const example of document.querySelectorAll('.example-tabs')) {
  const choices = Array.from(example.querySelectorAll('button[aria-controls]'));
  choices.forEach(button => button.addEventListener('click',()=>{
    for (const choice of choices) {
      const selected = choice === button;
      choice.setAttribute('aria-pressed', String(selected));
      document.getElementById(choice.getAttribute('aria-controls')).hidden = !selected;
    }
  }));
}

const clock = document.getElementById('india-time');
const localTime = new Intl.DateTimeFormat('en-IN',{
  hour:'numeric', minute:'2-digit', hour12:true, timeZone:'Asia/Kolkata'
});
function showTime(){
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = localTime.format(now) + ' IST';
}
showTime();
setInterval(showTime, 15000);

// Motion is optional. The text and interactive examples also work without it.
const motion = matchMedia('(prefers-reduced-motion: reduce)');
if(!motion.matches && 'IntersectionObserver' in window) {
  const reveal = new IntersectionObserver((entries,observer)=>{
    for(const entry of entries){
      if(!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if(motion.matches || !entry.target.animate) continue;
      entry.target.animate([
        {transform:'translateY(12px)',opacity:.76},
        {transform:'translateY(0)',opacity:1}
      ],{duration:420, easing:'cubic-bezier(.22,.66,.28,1)'});
    }
  }, {rootMargin:'0px 0px -4% 0px',threshold:.04});
  document.querySelectorAll('.about-layout,.experience,.section-head,.project,.methods').forEach(el=>reveal.observe(el));
  document.querySelectorAll('.method,.art').forEach(el=>{
    el.addEventListener('pointermove',e=>{
      if(e.pointerType!=='mouse' || motion.matches) return;
      const rect=el.getBoundingClientRect();
      el.style.setProperty('--mx',(e.clientX-rect.left)+'px');
      el.style.setProperty('--my',(e.clientY-rect.top)+'px');
    },{passive:true});
  });
}
