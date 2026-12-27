// Fill these in. Empty values are simply hidden.
const CONFIG = { web3formsKey: '', instagram: '', email: '' };
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

let lang = 'en';
const texts = $$('[data-id]').map(el => [el, el.textContent]);
function setLang(l) {
  lang = l;
  texts.forEach(([el, en]) => el.textContent = l === 'id' ? el.dataset.id : en);
  $('#lang').textContent = l === 'id' ? 'EN' : 'ID';
  document.documentElement.lang = l;
  $('#status').textContent = '';
  try { localStorage.setItem('lang', l); } catch {}
}
$('#lang').onclick = () => setLang(lang === 'en' ? 'id' : 'en');
try { if (localStorage.getItem('lang') === 'id') setLang('id'); } catch {}

$('#menu').onclick = () => $('nav').classList.toggle('open');
$$('nav a').forEach(a => a.onclick = () => $('nav').classList.remove('open'));

$('#find').onclick = () => { const f = $('#search'); f.hidden = !f.hidden; if (!f.hidden) f.querySelector('input').focus(); };
$('#search').onsubmit = e => {
  e.preventDefault();
  const q = e.target.querySelector('input').value.trim().toLowerCase();
  $$('.hit').forEach(el => el.classList.remove('hit'));
  if (!q) return;
  const hits = $$('section :is(h1,h2,h3,p,blockquote)').filter(el => el.textContent.toLowerCase().includes(q));
  hits.forEach(el => el.classList.add('hit'));
  if (hits[0]) hits[0].scrollIntoView({ block: 'center' });
  else { const i = e.target.querySelector('input'); i.value = ''; i.placeholder = lang === 'id' ? 'Tidak ditemukan.' : 'No matches found.'; }
};

const pics = $$('.pic img'), box = $('#box'), big = box.querySelector('img');
let now = 0;
const show = i => { now = (i + pics.length) % pics.length; big.src = pics[now].src; big.alt = pics[now].alt; };
pics.forEach((img, i) => img.parentElement.onclick = () => { show(i); box.showModal(); });
box.onclick = e => { const s = e.target.dataset.s; if (s === '0' || e.target === box) box.close(); else if (s) show(now + +s); };
box.onkeydown = e => { if (e.key === 'ArrowLeft') show(now - 1); if (e.key === 'ArrowRight') show(now + 1); };

$('#form').onsubmit = async e => {
  e.preventDefault();
  const form = e.target, say = (en, id) => $('#status').textContent = lang === 'id' ? id : en;
  if (!CONFIG.web3formsKey) return say('The form is not connected yet.', 'Formulir belum terhubung.');
  say('Sending…', 'Mengirim…');
  try {
    const data = new FormData(form);
    data.append('access_key', CONFIG.web3formsKey);
    const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data });
    if (!(await res.json()).success) throw 0;
    form.reset(); say('Message sent. Thank you!', 'Pesan terkirim. Terima kasih!');
  } catch { say('Could not send. Please try again.', 'Gagal mengirim. Silakan coba lagi.'); }
};

for (const [name, url] of [['Instagram', CONFIG.instagram], ['Email', CONFIG.email && 'mailto:' + CONFIG.email]]) {
  if (url) $('#socials').append(Object.assign(document.createElement('a'), { href: url, textContent: name }));
}
