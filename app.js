{
  const $ = id => document.getElementById(id);
  let reduce = false;
  try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  const mobile = () => innerWidth <= 760;
  const root = document.documentElement;

  /* datos */
  /* las herramientas se escriben una sola vez, en la vista rápida (#plain) */
  const tools = [...document.querySelectorAll('.pt')].map(a => [a.querySelector('h3').textContent, a.querySelector('.k').textContent, a.querySelector('.d').textContent, a.dataset.repo, a.dataset.lang]);
  /* write-ups y reportes: mientras estén vacíos, su icono, ventana y comando no aparecen.
     wus:  ['Máquina', 'Linux · fácil', ['paso 1', 'paso 2']]
     reps: ['REP-01', 'objetivo', 'hallazgo', 'c|h|m|l', 'estado'] */
  const wus = [];
  const SEV = { c: 'crítica', h: 'alta', m: 'media', l: 'baja' };
  const reps = [];
  const certs = [
    ['Pro Lab Mythical', 'Hack The Box · Pro Lab · verificado en noviembre de 2026', 'completado', 0, 'https://profile.hackthebox.com/profile/01a166a1-2c68-7107-854b-708c5a07840f'],
    ['Pro Lab Puppet', 'Hack The Box · Pro Lab · verificado en noviembre de 2026', 'completado', 0, 'https://profile.hackthebox.com/profile/01a166a1-2c68-7107-854b-708c5a07840f']
  ];
  const G = {
    sobre: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    leeme: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>',
    term: '<rect x="3" y="4" width="18" height="16"/><path d="M7 9l3 3-3 3M12 15h5"/>',
    tools: '<path d="M3 7h7l2 2h9v10H3z"/>',
    htb: '<path d="M6 21V4M6 4h12l-3 4 3 4H6"/>',
    reps: '<path d="M5 3h14v18H5z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    certs: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 21l5-3 5 3-1.500-7"/>',
    metodo: '<path d="M4 18h5v-5h5V8h6"/><path d="M4 6h2M4 10h2"/>',
    contacto: '<rect x="3" y="5" width="18" height="14"/><path d="M3 7l9 7 9-7"/>'
  };
  const APPS = [['leeme', 'leeme.txt'], ['sobre', 'sobre mí'], ['term', 'terminal'], ['tools', 'herramientas'], ['htb', 'write-ups'], ['reps', 'reportes'], ['certs', 'certificaciones'], ['metodo', 'método'], ['contacto', 'contacto']]
    .filter(a => (a[0] !== 'htb' || wus.length) && (a[0] !== 'reps' || reps.length));
  const isApp = k => APPS.some(a => a[0] === k);
  const SLUG = { leeme: 'leeme', sobre: 'sobre-mi', term: 'terminal', tools: 'herramientas', htb: 'write-ups', reps: 'reportes', certs: 'certificaciones', metodo: 'metodo', contacto: 'contacto' };
  let ready = false;
  const setHash = s => { if (ready && !root.classList.contains('simple')) try { history.replaceState(null, '', s ? '#' + s : location.pathname + location.search); } catch (e) {} };
  const wid = k => 'w-' + k;

  /* gestor de ventanas */
  const desk = $('desk'), task = $('task');
  const wins = {};
  let z = 10, activeK = null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const taskBtn = {};

  const focusWin = k => {
    activeK = k;
    Object.keys(wins).forEach(j => { wins[j].classList.toggle('on', j === k); if (taskBtn[j]) taskBtn[j].setAttribute('aria-pressed', String(j === k && !wins[j].hidden)); });
    if (wins[k]) wins[k].style.zIndex = ++z;
    setHash(SLUG[k]);
  };
  const openWin = k => {
    const w = wins[k]; if (!w || !isApp(k)) return;
    if (w.hidden) {
      const dw = desk.clientWidth, dh = desk.clientHeight;
      const ww = Math.min(+w.dataset.w, dw - 16), hh = Math.min(+w.dataset.h, dh - 16);
      w.style.width = ww + 'px'; w.style.height = hh + 'px';
      w.style.left = clamp(+w.dataset.x, 0, dw - ww) + 'px';
      w.style.top = clamp(+w.dataset.y, 0, dh - hh) + 'px';
      w.hidden = false;
      if (!taskBtn[k]) {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'tb'; b.textContent = w.dataset.title;
        b.addEventListener('click', () => { if (activeK === k && !w.hidden) minimize(k); else { w.hidden = false; focusWin(k); } });
        task.insertBefore(b, task.querySelector('.ph')); taskBtn[k] = b;
      }
    }
    focusWin(k);
    if (k === 'term' && ready && !mobile()) setTimeout(() => $('tcmd').focus({ preventScroll: true }), 30);
  };
  const minimize = k => { wins[k].hidden = true; if (taskBtn[k]) taskBtn[k].setAttribute('aria-pressed', 'false'); };
  const closeWin = k => { wins[k].hidden = true; if (taskBtn[k]) { taskBtn[k].remove(); delete taskBtn[k]; } const left = Object.keys(wins).filter(j => !wins[j].hidden).sort((a, b) => wins[b].style.zIndex - wins[a].style.zIndex)[0]; if (left) focusWin(left); else setHash(''); };

  document.querySelectorAll('.win').forEach(w => {
    const k = w.id.slice(2); wins[k] = w;
    w.setAttribute('role', 'region'); w.setAttribute('aria-label', w.dataset.title);
    const h = document.createElement('div'); h.className = 'wh'; h.tabIndex = 0; h.title = 'Arrastra o usa las flechas para mover';
    h.innerHTML = `<span>${w.dataset.title}</span><button type="button" aria-label="Minimizar">▁</button><button type="button" aria-label="Cerrar">✕</button>`;
    w.prepend(h);
    const [bm, bc] = h.querySelectorAll('button');
    bm.addEventListener('click', () => minimize(k));
    bc.addEventListener('click', () => closeWin(k));
    w.addEventListener('pointerdown', () => focusWin(k));
    h.addEventListener('pointerdown', e => {
      if (e.target.closest('button') || mobile()) return;
      const r = w.getBoundingClientRect(), d = desk.getBoundingClientRect();
      const ox = e.clientX - r.left, oy = e.clientY - r.top;
      h.setPointerCapture(e.pointerId);
      const mv = ev => { w.style.left = clamp(ev.clientX - d.left - ox, -r.width + 90, d.width - 90) + 'px'; w.style.top = clamp(ev.clientY - d.top - oy, 0, d.height - 36) + 'px'; };
      const up = () => { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); };
      h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up);
    });
    h.addEventListener('keydown', e => {
      const s = 24, m = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key];
      if (m && !mobile()) { e.preventDefault(); w.style.left = (parseFloat(w.style.left) + m[0]) + 'px'; w.style.top = Math.max(0, parseFloat(w.style.top) + m[1]) + 'px'; }
    });
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !root.classList.contains('simple') && activeK && !wins[activeK].hidden && $('boot').hidden && e.target.tagName !== 'INPUT') closeWin(activeK); });

  /* iconos y lanzador */
  const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${G[k]}</svg>`;
  $('icons').innerHTML = APPS.map(a => `<button class="ic" type="button" data-open="${a[0]}">${ico(a[0])}<span>${a[1]}</span></button>`).join('');
  $('launch').innerHTML = APPS.filter(a => a[0] !== 'leeme').map(a => `<button class="btn" type="button" data-open="${a[0]}">${a[1]}</button>`).join('');
  document.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openWin(b.dataset.open); });

  /* herramientas */
  const tl = $('tl'), tdv = $('td');
  const showTool = i => {
    const t = tools[i];
    [...tl.children].forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    tdv.innerHTML = `<h2>${t[0]}</h2><p class="dim">${t[1]}</p><p>${t[2]}</p><dl><dt>lenguaje</dt><dd>${t[4] || 'Python'}</dd><dt>código</dt><dd>${t[3] ? `<a href="https://github.com/0xKroveth/${t[3]}" target="_blank" rel="noopener">github.com/0xKroveth/${t[3]} ↗</a>` : 'sin publicar'}</dd></dl>`;
  };
  tl.innerHTML = tools.map((t, i) => `<button class="fi" type="button" data-t="${i}"><span aria-hidden="true">▸</span>${t[0]}</button>`).join('');
  tl.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) showTool(+b.dataset.t); });
  showTool(0);

  /* write-ups, certificaciones, reportes */
  $('htbl').innerHTML = wus.map(w => `<div class="item"><h3>${w[0]} <span class="dim" style="font:13px var(--mono)">${w[1]}</span></h3><div class="chain">${w[2].map(s => `<span>${s}</span>`).join('<b aria-hidden="true">→</b>')}</div></div>`).join('');
  $('cl').innerHTML = certs.map(c => `<div class="item"><h3>${c[0]} <span class="tag ${c[3] ? 'hot' : ''}">${c[2]}</span></h3><p class="dim" style="margin:6px 0 0">${c[1]}${c[4] ? ` · <a href="${c[4]}" target="_blank" rel="noopener">ver perfil ↗</a>` : ''}</p></div>`).join('');
  const chips = [...document.querySelectorAll('.chip[data-f]')];
  const draw = f => {
    const l = reps.filter(r => f === 'all' || r[3] === f);
    $('rb').innerHTML = l.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td><span class="tag ${r[3] === 'c' || r[3] === 'h' ? 'hot' : ''}">${SEV[r[3]]}</span></td><td>${r[4]}</td></tr>`).join('');
    $('rc').textContent = l.length + ' de ' + reps.length;
    chips.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === f)));
  };
  chips.forEach(b => b.addEventListener('click', () => draw(b.dataset.f)));
  draw('all');

  /* fósforo */
  const setPh = p => {
    if (!['sangre', 'rubi', 'ceniza'].includes(p)) p = 'sangre';
    root.dataset.ph = p;
    document.querySelectorAll('.ph button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ph === p)));
    try { localStorage.setItem('kv-os-ph', p); } catch (e) {}
  };
  document.querySelectorAll('.ph button').forEach(b => b.addEventListener('click', () => setPh(b.dataset.ph)));
  let sv = 'sangre'; try { sv = localStorage.getItem('kv-os-ph') || sv; } catch (e) {}
  setPh(sv);

  /* terminal */
  const tout = $('tout'), tcmd = $('tcmd');
  const line = (t, c) => { const d = document.createElement('div'); if (c) d.className = c; d.textContent = t; tout.appendChild(d); tout.scrollTop = tout.scrollHeight; };
  const echo = c => { const d = document.createElement('div'); const p = document.createElement('span'); p.className = 'ps'; p.textContent = '0xk@os:~$ '; d.append(p, document.createTextNode(c)); tout.appendChild(d); };
  const FILES = { 'leeme.txt': 'Pentester e investigador de seguridad. Encuentro, explico y ayudo a cerrar vulnerabilidades.', 'aviso.txt': 'Solo trabajo con autorización por escrito. Rompo cosas, éticamente.' };
  const hist = []; let hi = 0;
  const OUT = {
    help: () => ['whoami  neofetch  ls  cat <archivo>  tools  certs  open <app>  vista  fosforo <sangre|rubi|ceniza>  date  clear', 'apps: ' + APPS.map(a => a[0]).join(', ')],
    whoami: () => ['0xKroveth · pentester e investigador de seguridad', 'especialidad: explotación web, Active Directory, recon'],
    ls: () => [Object.keys(FILES).join('   ') + '   herramientas/' + (wus.length ? '   writeups/' : '') + (reps.length ? '   reportes/' : '')],
    tools: () => tools.map(t => t[0].padEnd(11) + t[1]),
    ...(wus.length ? { htb: () => wus.map(w => w[0].padEnd(12) + w[2].join(' → ')) } : {}),
    certs: () => certs.map(c => c[0].padEnd(18) + c[2]),
    date: () => [new Date().toLocaleString('es')],
    sudo: () => ['0xk no figura en el archivo sudoers.', 'este incidente será reportado.'],
    neofetch: () => ['  0xKROVETH-OS', '  ───────────────', '  usuario   invitado', '  núcleo    hacker 26.12', '  shell     kvsh 1.0', '  arsenal   8 herramientas (Python, Rust)', '  repos     8 públicos', '  htb       Top 3 Chile · 2 Pro Labs', '  entorno   Arch Linux', '  estado    activo · proyectos autorizados']
  };
  const run = raw => {
    const c = raw.trim(); echo(c); if (!c) return;
    hist.push(c); hi = hist.length;
    const [cmd, ...a] = c.split(/\s+/); const k = cmd.toLowerCase(), a0 = (a[0] || '').toLowerCase();
    if (k === 'clear') { tout.textContent = ''; return; }
    if (k === 'cat') { const f = Object.hasOwn(FILES, a0) && FILES[a0]; line(f || 'cat: archivo no encontrado', f ? '' : 'dim'); return; }
    if (k === 'open') { if (isApp(a0)) { openWin(a0); line('abriendo ' + a0 + '…', 'dim'); } else line('uso: open <' + APPS.map(x => x[0]).join('|') + '>', 'dim'); return; }
    if (k === 'vista') { location.hash = 'vista-rapida'; return; }
    if (k === 'fosforo') { if (['sangre', 'rubi', 'ceniza'].includes(a0)) { setPh(a0); line('fósforo: ' + a0); } else line('uso: fosforo <sangre|rubi|ceniza>', 'dim'); return; }
    if (Object.hasOwn(OUT, k)) OUT[k]().forEach(s => line(s)); else line(k + ': comando no encontrado. Escribe help.', 'dim');
  };
  line('0xKROVETH-OS v26.12 · terminal de consulta', 'dim');
  line('escribe help para ver los comandos.', 'dim');
  run('neofetch');
  $('tform').addEventListener('submit', e => { e.preventDefault(); run(tcmd.value); tcmd.value = ''; });
  tcmd.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && hist.length) { e.preventDefault(); hi = Math.max(0, hi - 1); tcmd.value = hist[hi]; }
    else if (e.key === 'ArrowDown' && hist.length) { e.preventDefault(); hi = Math.min(hist.length, hi + 1); tcmd.value = hist[hi] || ''; }
    else if (e.key === 'Tab') { const v = tcmd.value.toLowerCase(), all = Object.keys(OUT).concat(['clear', 'cat', 'open', 'fosforo', 'vista']); if (v && !v.includes(' ')) { const m = all.filter(x => x.startsWith(v)); if (m.length === 1) { e.preventDefault(); tcmd.value = m[0] + ' '; } } }
  });
  $('w-term').addEventListener('click', e => { if (!getSelection().toString() && !e.target.closest('.wh')) tcmd.focus({ preventScroll: true }); });

  /* copiar */
  $('cp').addEventListener('click', () => {
    const b = $('cp'), u = 'https://github.com/0xKroveth';
    const done = t => { b.textContent = t; setTimeout(() => { b.textContent = 'copiar enlace'; }, 2000); };
    try { navigator.clipboard.writeText(u).then(() => done('copiado'), () => done('copia: ' + u)); } catch (e) { done('copia: ' + u); }
  });

  /* reloj */
  const tick = () => { $('clock').textContent = new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }); };
  tick(); setInterval(tick, 20000);

  /* arranque opcional */
  const boot = $('boot');
  const LOG = ['0xKROVETH-OS v26.12', 'comprobando memoria ............ ok', 'montando /herramientas ......... ok (' + tools.length + ')', 'montando /certificaciones ...... ok (' + certs.length + ')', 'iniciando red .................. aislada', 'verificando autorización ....... requerida', 'sesión: invitado', '', 'listo.'];
  const doBoot = () => {
    if (reduce) return;
    boot.hidden = false; boot.textContent = '';
    let i = 0;
    const end = () => { clearTimeout(bt); boot.hidden = true; };
    let bt;
    const step = () => { if (i < LOG.length) { boot.textContent += LOG[i++] + '\n'; bt = setTimeout(step, 170); } else bt = setTimeout(end, 450); };
    boot.onclick = end; step();
  };
  $('reboot').addEventListener('click', doBoot);

  /* estado inicial: ventanas abiertas y completas */
  const start = k => {
    openWin('leeme');
    if (k && k !== 'leeme') openWin(k);
    else { if (!mobile()) openWin('term'); focusWin('leeme'); }
  };
  const route = () => {
    const s = location.hash.slice(1), simple = s === 'vista-rapida', was = root.classList.contains('simple');
    root.classList.toggle('simple', simple);
    if (simple) { if (!was) { scrollTo(0, 0); $('plain-h').focus({ preventScroll: true }); } return; }
    const k = Object.keys(SLUG).find(j => SLUG[j] === s && isApp(j));
    if (Object.values(wins).every(w => w.hidden)) start(k); else if (k) openWin(k);
  };
  $('quick').addEventListener('click', () => { location.hash = 'vista-rapida'; });
  addEventListener('hashchange', route);
  route();
  ready = true;
}
