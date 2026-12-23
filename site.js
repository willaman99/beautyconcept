// capa: a 1a foto abre logo; as outras chegam uma de cada vez, antes da sua vez
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const heroi = document.querySelector('.hero'), largo = matchMedia('(min-width:801px)');
// tempo de cada foto na tela (ordem dele, 22/12/2026: 2 s; ja foi 4,5 e 2,5). Com o dedo segurando a foto, a sequencia para
const PASSO = 2000, passoCapa = () => largo.matches ? PASSO : 1700;  // capa do celular: 1,7 s (ordem dele, 22/12/2026)
const segura = el => { const s = { on: false }; let t0 = 0, longo = false, fim = 0, mv = false;
  el.addEventListener('touchstart', () => { s.on = true; longo = mv = false; t0 = Date.now(); }, { passive: true });
  ['touchend', 'touchcancel'].forEach(n => el.addEventListener(n, () => { s.on = false; fim = Date.now(); longo = mv || fim - t0 > 450; }, { passive: true }));
  el.addEventListener('mousedown', e => { if (e.button === 0 && Date.now() - fim > 900) {  /* o toque tambem gera mousedown: nao vale como clique novo */ s.on = true; longo = mv = false; t0 = Date.now(); } });  // no computador: clique segurado
  addEventListener('mouseup', () => { if (s.on) { s.on = false; longo = mv || Date.now() - t0 > 450; } }); el.addEventListener('dragstart', e => e.preventDefault());
  el.addEventListener('contextmenu', e => { if (s.on) e.preventDefault(); });
  el.addEventListener('click', e => { if (longo) { e.preventDefault(); longo = false; } });  // soltar depois de segurar nao abre a pagina
  s.moveu = () => { longo = mv = true; }; return s; };
if (heroi) { // computador: 4 fotos lado a lado, trocadas de 4 em 4; celular: 1 por vez (4 e 2 ele viu e nao gostou, 22/12/2026)
  const im = [...heroi.querySelectorAll('img')]; let i = 0, n = 0, quer = 0;
  const pronta = x => x.src && x.complete && x.naturalWidth;
  const traz = x => { if (!x || x.src) return; x.onerror = () => { im.splice(im.indexOf(x), 1); x.remove(); i %= im.length; prox().forEach(traz); if (!n) poe(); }; x.onload = () => { if (n < q()) poe(); if (quer && !mao) passo(quer); }; x.srcset = x.dataset.srcset; x.src = x.dataset.src; };
  const q = () => Math.min(largo.matches ? 4 : 1, im.length), grupo = a => Array.from({ length: q() }, (_, k) => im[(a + k) % im.length]).sort((x, y) => (y.dataset.z || 0) - (x.dataset.z || 0));
  const prox = () => grupo((i + q()) % im.length);
  const poe = () => { const g = grupo(i); im.forEach(x => { const k = g.indexOf(x); if (k >= 0) x.style.cssText += `;--s:${k};--c:${k % 2};--l:${k >> 1}`; x.classList.toggle('on', k >= 0 && !!pronta(x)); }); n = g.filter(pronta).length; };
  const abre = () => { grupo(i).forEach(traz); poe(); }; abre(); largo.addEventListener('change', abre);
  // d = 1 avanca, -1 volta. Se a foto ainda nao chegou, busca e mostra assim que chegar
  const passo = d => { const a = (i + d * q() + im.length) % im.length, g = grupo(a); if (!g.every(pronta)) { quer = d; g.forEach(traz); return false; } quer = 0; i = a; poe(); g.forEach(x => BC.viu(x.dataset.k)); prox().forEach(traz); return true; };
  const dedo = segura(heroi); let t = 0;
  const gira = ms => { clearTimeout(t); if (!calmo) t = setTimeout(() => { if (!document.hidden && !dedo.on && !mao) passo(1); gira(passoCapa()); }, ms); };
  addEventListener('load', () => prox().forEach(traz)); gira(passoCapa());
  // arrastar: para a direita volta, para a esquerda avanca. A foto acompanha o dedo (celular); no computador, clicar e puxar troca o grupo de 4
  let mao = null;
  const viz = d => { const x = im[(i + d + im.length) % im.length]; if (!pronta(x)) { traz(x); return null; } return x; };
  const poeX = (x, v, ms) => { x.style.transition = ms ? `transform ${ms}ms cubic-bezier(.2,.7,.3,1)` : 'none'; x.style.transform = `translate3d(${v}px,0,0) scale(1.03)`; };
  const limpa = x => { if (!x) return; x.style.transition = 'none'; x.style.transform = x.style.opacity = ''; x.offsetWidth; x.style.transition = ''; };
  const fimMao = () => { if (!mao) return; const m = mao; mao = null; clearTimeout(m.t); if (m.d) { i = (i + m.d + im.length) % im.length; [m.a, m.b].forEach(x => { x.style.transition = 'none'; }); poe(); BC.viu(im[i].dataset.k); prox().forEach(traz); viz(-1); } [m.a, m.b, m.c].forEach(limpa); };
  heroi.addEventListener('touchstart', e => { fimMao(); if (largo.matches || e.touches.length !== 1 || im.length < 2) return; mao = { x: e.touches[0].clientX, y: e.touches[0].clientY, h: Date.now(), a: im[i], b: null, c: null, dx: 0, eixo: 0, d: 0 }; viz(1); viz(-1); }, { passive: true });
  heroi.addEventListener('touchmove', e => { const m = mao; if (!m) return; const p = e.touches[0], dx = p.clientX - m.x, dy = p.clientY - m.y;
    if (!m.eixo) { if (Math.hypot(dx, dy) < 8) return; if (Math.abs(dy) > Math.abs(dx)) { mao = null; return; } m.eixo = 1; m.x = p.clientX; m.h = Date.now(); return; }
    m.dx = dx; const W = heroi.clientWidth * 1.03, d = dx < 0 ? 1 : -1, v = viz(d); if (m.b && m.b !== v) { m.c = m.b; limpa(m.b); }
    m.b = v; poeX(m.a, v ? dx : dx * .3); if (v) { v.style.opacity = 1; poeX(v, dx + d * W); } }, { passive: true });
  const solta = e => { const m = mao; if (!m) return; if (!m.eixo) { mao = null; return; } gira(Math.max(2600, passoCapa()));  // a foto escolhida fica um pouco mais
    const W = heroi.clientWidth * 1.03, d = m.dx < 0 ? 1 : -1, vai = e.type === 'touchend' && (Math.abs(m.dx) > 60 || (Math.abs(m.dx) > 22 && Date.now() - m.h < 260));
    if (!m.b) { fimMao(); if (vai) passo(d); return; }
    m.d = vai ? d : 0; poeX(m.a, vai ? -d * W : 0, 240); poeX(m.b, vai ? 0 : d * W, 240); m.t = setTimeout(fimMao, 250); };
  heroi.addEventListener('touchend', solta, { passive: true }); heroi.addEventListener('touchcancel', solta, { passive: true });
  let mx = null; heroi.addEventListener('mousedown', e => { if (largo.matches && e.button === 0) mx = e.clientX; }); addEventListener('mouseup', e => { if (mx === null) return; const d = e.clientX - mx; mx = null; if (Math.abs(d) > 50) { dedo.moveu(); passo(d < 0 ? 1 : -1); gira(2600); } });
}
if (!calmo) document.querySelectorAll('.fade:not(.hero)').forEach((f, j) => {
  const im = [...f.querySelectorAll('img')]; if (im.length < 2) return; let i = 0;
  const traz = x => { if (x && x.dataset.src && !x.src) { x.onerror = () => { im.splice(im.indexOf(x), 1); x.remove(); i %= im.length; traz(im[(i + 1) % im.length]); }; x.srcset = x.dataset.srcset; x.src = x.dataset.src; } };
  addEventListener('load', () => traz(im[1]));
  const cartao = f.closest('a') || f, dedo = segura(cartao); let vendo = false, t = 0;
  // segurar e arrastar passa as fotos deste servico, uma a cada 60 px, sem soltar o dedo; arrastar rapido continua passando os servicos
  const passo = d => { const a = (i + d + im.length) % im.length, x = im[a]; if (x.dataset.src && !(x.complete && x.naturalWidth)) { traz(x); return false; } im[i].classList.remove('on'); i = a; x.classList.add('on'); BC.viu(x.dataset.k); traz(im[(a + d + im.length) % im.length]); return true; };
  let m = null; const ini = (x, y) => { m = { x, y, h: Date.now(), v: 0 }; };
  const puxa = x => { while (Math.abs(x - m.x) > 60) { const d = x < m.x ? 1 : -1; if (!passo(d)) break; m.x -= d * 60; dedo.moveu(); } };
  const larga = () => { if (m && m.v) { f.classList.remove('mao'); gira(2600); } m = null; };
  cartao.addEventListener('touchstart', e => { if (e.touches.length === 1) ini(e.touches[0].clientX, e.touches[0].clientY); else larga(); }, { passive: true });
  cartao.addEventListener('touchmove', e => { if (!m) return; const p = e.touches[0]; if (!m.v) { if (Date.now() - m.h < 300) { if (Math.hypot(p.clientX - m.x, p.clientY - m.y) > 8) m = null; return; } m.v = 1; m.x = p.clientX; f.classList.add('mao'); traz(im[(i + 1) % im.length]); traz(im[(i - 1 + im.length) % im.length]); } if (e.cancelable) e.preventDefault(); puxa(p.clientX); }, { passive: false });
  cartao.addEventListener('touchend', larga, { passive: true }); cartao.addEventListener('touchcancel', larga, { passive: true });
  cartao.addEventListener('mousedown', e => { if (e.button === 0 && largo.matches) { ini(e.clientX, 0); m.v = 1; m.r = 1; } }); addEventListener('mousemove', e => { if (m && m.r) { if (Math.abs(e.clientX - m.x) > 60) f.classList.add('mao'); puxa(e.clientX); } }); addEventListener('mouseup', () => { if (m && m.r) larga(); });
  const anda = () => { if (document.hidden || dedo.on || (!largo.matches && !vendo)) return; const q = im[(i + 1) % im.length]; if (q.dataset.src && !(q.complete && q.naturalWidth)) return; im[i].classList.remove('on'); i = (i + 1) % im.length; im[i].classList.add('on'); BC.viu(im[i].dataset.k); traz(im[(i + 1) % im.length]); };
  const gira = ms => { clearTimeout(t); t = setTimeout(() => { anda(); gira(PASSO); }, ms); }; gira(PASSO + j * 300);
  new IntersectionObserver(L => { const v = L.at(-1).isIntersecting; if (v && !vendo && !largo.matches) { traz(im[(i + 1) % im.length]); gira(1500); } vendo = v; }, { threshold: .6 }).observe(f);  // no celular so troca o cartao que esta na tela
});
const hd = document.getElementById('hd');
if (!document.body.classList.contains('interna')) {
  const f = () => hd.classList.toggle('sol', scrollY > heroi.offsetHeight - hd.offsetHeight);
  addEventListener('scroll', f, { passive: true }); f();
}
const mais = document.getElementById('mais');
if (mais) mais.onclick = () => {
  const o = [...document.querySelectorAll('#gal [hidden]')]; o.slice(0, 24).forEach(x => x.hidden = false);
  if (o[0]) o[0].focus(); if (o.length <= 24) mais.remove();
};
// galeria: cada cartao e UM trabalho. A capa e o resultado; o carrossel mostra as outras fotos e o "antes" por ultimo
const G = [...document.querySelectorAll('#gal a')], n3 = i => String(i).padStart(3, '0');
const mini = ([t, i]) => `../f/${t === 'V' ? 'v' : ''}${n3(i)}-640.webp`;
if (G.length && !calmo && !(navigator.connection || {}).saveData) {   // amostra muda do resultado, so quando aparece na tela
  const ob = new IntersectionObserver(L => L.forEach(({ target: g, isIntersecting: v }) => {
    let m = g.querySelector('video');
    if (v && !m) { m = document.createElement('video'); m.muted = m.loop = m.playsInline = true; m.setAttribute('aria-hidden', 'true'); m.onplaying = () => g.classList.add('toca'); m.src = `../a/${g.dataset.a}.mp4`; g.append(m); }
    if (m) v ? m.play().catch(() => {}) : m.pause();
  }), { threshold: .35 });
  G.forEach(g => g.dataset.a && ob.observe(g));
}
if (G.length && 'IntersectionObserver' in window) { const o = new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) { o.unobserve(x.target); BC.viu(x.target.dataset.k); } }), { threshold: .6 }); G.forEach(g => o.observe(g)); }
const lb = document.getElementById('lb');
// musica dos videos: as 3 livres, sorteadas, nunca a mesma duas vezes seguidas; video novo ou musica no fim = proxima. Fica fora do video, que toca sempre mudo
const mus = (() => { const N = 3; let a = null, u = -1; try { u = +(localStorage.bcm ?? -1); } catch (e) {}
  const toca = () => { a.play().catch(() => {}); };
  const nova = () => { if (!a) { a = new Audio(); a.onended = nova; } let k = Math.floor(Math.random() * N); if (k === u) k = (k + 1 + Math.floor(Math.random() * (N - 1))) % N; u = k; try { localStorage.bcm = k; } catch (e) {} a.src = `../m/${k + 1}.mp4`; toca(); };
  return { nova, para: () => a && a.pause(), segue: () => a && a.src ? toca() : nova() }; })();
if (lb) {
  const box = document.getElementById('lbc'), tira = document.getElementById('lbt'), D = G.map(g => JSON.parse(g.dataset.g)); let P = 0, K = 0, som = false;
  // video pronto antes do toque: o que esta parado na tela (e o proximo, dentro da galeria) ja vai baixando; o mesmo elemento e usado ao abrir
  const pool = new Map(), rede = navigator.connection || {}, folga = !rede.saveData && !/2g|3g/.test(rede.effectiveType || '');
  const aquece = k => { if (pool.has(k)) return pool.get(k); const m = document.createElement('video'); m.muted = m.playsInline = m.loop = true; m.preload = 'auto'; m.src = `../v/${k}.mp4`; m.load(); pool.set(k, m);
    for (const [o, x] of pool) { if (pool.size <= 4) break; if (x.isConnected || o === k) continue; pool.delete(o); x.removeAttribute('src'); x.load(); } return m; };
  if (folga) { const T = new Map(), o = new IntersectionObserver(L => L.forEach(x => { const g = x.target; clearTimeout(T.get(g)); if (x.isIntersecting && !lb.open) T.set(g, setTimeout(() => aquece(g.dataset.a), 900)); }), { threshold: .75 }); G.forEach(g => g.dataset.a && o.observe(g)); }
  G.forEach(g => g.dataset.a && g.addEventListener('pointerdown', () => aquece(g.dataset.a), { passive: true }));
  const mostra = () => {
    const it = D[P], [t, i, antes] = it[K], temA = it.some(x => x[2]), q = document.createElement('div'); q.className = 'qd';
    const m = t === 'V' ? aquece(n3(i)) : document.createElement('img');
    if (t === 'V') { m.autoplay = m.playsInline = m.loop = true; m.muted = true; m.poster = mini(it[K]); if (m.readyState) m.currentTime = 0; m.play().catch(() => {}); if (folga) m.onplaying = () => { m.onplaying = null; const y = it[K + 1] || D[(P + 1) % G.length][0]; if (y[0] === 'V') aquece(n3(y[1])); }; m.onclick = () => { if (m.paused) { m.play(); som && mus.segue(); } else { m.pause(); mus.para(); } }; som && mus.nova(); }
    else { mus.para(); m.alt = G[P].querySelector('img').alt + (antes ? ', antes' : ''); const g = `../f/${n3(i)}.jpg`; // abre na hora com a miniatura (ja baixada) e troca pela original quando ela chega
      m.onload = () => { m.onload = null; m.style.width = `min(92vw, calc(var(--lh) * ${m.naturalWidth / m.naturalHeight}))`; const x = new Image(); x.src = g; x.decode().then(() => { m.src = g; }, () => { m.src = g; }); }; m.src = mini(it[K]); }
    q.append(m);
    if (temA) { const r = document.createElement('span'); r.className = 'et' + (antes ? ' a' : ''); r.textContent = antes ? 'Antes' : 'Resultado'; q.append(r); }
    if (t === 'V') { const b = document.createElement('button'); b.type = 'button'; b.className = 'som'; const w = () => b.textContent = som ? 'Desligar a música' : 'Ligar a música'; w(); b.onclick = () => { som = !som; som ? mus.nova() : mus.para(); m.play(); w(); }; q.append(b); }
    box.replaceChildren(q);
    tira.replaceChildren(...(it.length < 2 ? [] : it.map((x, k) => { const b = document.createElement('button'); b.type = 'button'; b.className = (k === K ? 'on' : '') + (x[0] === 'V' ? ' v' : ''); b.setAttribute('aria-label', `${x[2] ? 'Antes' : x[0] === 'V' ? 'Vídeo' : 'Foto'} ${k + 1} de ${it.length}`); const im = document.createElement('img'); im.src = mini(x); im.alt = ''; b.append(im); if (x[2]) { const s = document.createElement('span'); s.textContent = 'Antes'; b.append(s); } b.onclick = () => { K = k; mostra(); }; return b; })));
    const on = tira.querySelector('.on'); if (on) tira.scrollLeft = on.offsetLeft - tira.clientWidth / 2 + 30;
  };
  const nav = d => { K += d; if (K < 0) { P = (P - 1 + G.length) % G.length; K = D[P].length - 1; } else if (K >= D[P].length) { P = (P + 1) % G.length; K = 0; } mostra(); };
  G.forEach((g, i) => g.onclick = e => { if (e.ctrlKey || e.metaKey) return; e.preventDefault(); P = i; K = Math.max(0, D[i].findIndex(x => x[0] === 'V' && n3(x[1]) === g.dataset.a)); mostra(); lb.showModal(); });
  lb.querySelector('.f').onclick = () => lb.close(); lb.querySelector('.p').onclick = () => nav(-1); lb.querySelector('.n').onclick = () => nav(1);
  lb.onclick = e => { if (e.target === lb || e.target === box) lb.close(); }; lb.onclose = () => { if (!lb.open) { mus.para(); box.replaceChildren(); } };
  document.addEventListener('visibilitychange', () => { const m = box.querySelector('video'); if (document.hidden) mus.para(); else if (som && lb.open && m && !m.paused) mus.segue(); });
  lb.onkeydown = e => { if (e.key === 'ArrowRight') nav(1); if (e.key === 'ArrowLeft') nav(-1); };
  let x0 = null; box.addEventListener('touchstart', e => x0 = e.touches.length === 1 ? e.touches[0].clientX : null, { passive: true });
  box.addEventListener('touchend', e => { if (x0 === null) return; const d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) > 45) nav(d < 0 ? 1 : -1); }, { passive: true });
}
// frente do salao (computador): primeiro quadro do filme -> filme -> volta suave ao comeco (a foto da Luanna fica so em Quem somos, logo acima). Baixa so quando a pessoa chega perto, toca sem som enquanto esta na tela
const fv = document.querySelector('.fach video');
if (fv && largo.matches && !calmo && !(navigator.connection && navigator.connection.saveData)) {
  let naTela = false, foto = true, t = 0; fv.muted = true;
  const toca = () => {
    if (!naTela || document.hidden) { clearTimeout(t); t = 0; fv.pause(); return; }
    if (!fv.src || fv.readyState < 3) return;
    if (!foto) { fv.play().catch(() => {}); return; }
    if (!t) t = setTimeout(() => { t = 0; foto = false; fv.play().catch(() => { foto = true; }); }, 300);
  };
  fv.addEventListener('playing', () => fv.classList.add('on'));
  fv.addEventListener('ended', () => { fv.classList.remove('on'); foto = true; setTimeout(() => { fv.currentTime = 0; toca(); }, 1700); });  // so volta ao comeco depois de sumir
  fv.addEventListener('canplay', toca); document.addEventListener('visibilitychange', toca);
  new IntersectionObserver((L, o) => { if (!L.some(x => x.isIntersecting)) return; o.disconnect(); fv.preload = 'auto'; fv.src = fv.dataset.src; }, { rootMargin: '900px' }).observe(fv);
  new IntersectionObserver(L => { naTela = L.at(-1).isIntersecting; toca(); }, { threshold: .25 }).observe(fv);  // o ultimo aviso e o que vale: rolagem rapida entrega varios juntos
}

// celular: filme da porta em pe, em laco, sem botao (ordem dele, 22/12/2026). Baixa em segundo plano logo depois das primeiras fotos e ja esta passando quando a pessoa chega.
// Se o aparelho recusar o video automatico (iPhone em economia de bateria), o MESMO arquivo e desenhado quadro a quadro na tela, que nao depende dessa permissao. Botao so em aparelho antigo que nao faz nem uma coisa nem outra
const fc = document.querySelector('.fc video');
if (fc && !largo.matches) {
  const b = fc.nextElementSibling; let na = false, des = null; fc.muted = true; fc.setAttribute('muted', '');
  const carrega = () => { if (!fc.src) { fc.preload = 'auto'; fc.src = fc.dataset.src; } };
  const desenha = async () => {
    if (!('VideoDecoder' in window)) throw 0;
    const base = fc.dataset.src.replace('.mp4', ''), J = await (await fetch(base + '.json')).json(), cfg = { codec: J.c, codedWidth: J.w, codedHeight: J.h, description: Uint8Array.from(atob(J.d), x => x.charCodeAt(0)) };
    if (!(await VideoDecoder.isConfigSupported(cfg)).supported) throw 0;
    const r = await fetch(fc.dataset.src); if (!r.ok) throw 0; const B = new Uint8Array(await r.arrayBuffer()), N = J.s.length, U = 1e6 / J.q;
    const cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = J.w; cv.height = J.h; let F = [], dec, k = 0, rel = 0, ult = 0, id = 0, falhas = 0;
    const abre = () => { F.forEach(f => f.close()); F = []; k = 0; rel = U / 2; dec = new VideoDecoder({ output: f => F.push(f), error: () => { falhas++; } }); dec.configure(cfg); };
    const poe = () => { while (dec.state === 'configured' && dec.decodeQueueSize < 6 && F.length < 8) { const [o, t, q, c] = J.s[k % N]; dec.decode(new EncodedVideoChunk({ type: c ? 'key' : 'delta', timestamp: Math.round((Math.floor(k / N) * N + q) * U), data: B.subarray(o, o + t) })); k++; } };
    const roda = h => { id = 0; if (!na || document.hidden) return; if (dec.state === 'closed') { if (falhas > 4) { cv.remove(); b.hidden = false; return; } abre(); ult = 0; }
      poe(); if (F.length) { rel += ult ? Math.min(100, h - ult) * 1000 : 0; let f = null; while (F.length && F[0].timestamp <= rel) { f && f.close(); f = F.shift(); } if (f) { x.drawImage(f, 0, 0, J.w, J.h); f.close(); if (!cv.isConnected) fc.after(cv); } } ult = h; id = requestAnimationFrame(roda); };
    abre(); poe(); return () => { if (!id) { ult = 0; id = requestAnimationFrame(roda); } };
  };
  const outro = () => { des = des || desenha(); des.then(f => f(), () => { if (na && fc.paused) b.hidden = false; }); };
  const vai = () => { if (document.hidden) return; if (des) { if (na) outro(); return; } carrega(); const p = fc.play(); if (p) p.then(() => { b.hidden = true; if (!na) fc.pause(); }).catch(e => { if (e.name === 'NotAllowedError') outro(); }); };
  b.onclick = () => { na = true; des = null; vai(); }; fc.addEventListener('playing', () => { b.hidden = true; });
  if (calmo) { b.hidden = false; } else {
    document.addEventListener('visibilitychange', () => { if (na) vai(); });
    if (!(navigator.connection && navigator.connection.saveData)) { const cedo = () => setTimeout(() => { if (!na) vai(); }, 1200); document.readyState === 'complete' ? cedo() : addEventListener('load', cedo); }
    new IntersectionObserver(L => { na = L.at(-1).isIntersecting; na ? vai() : fc.pause(); }, { rootMargin: '350px 0px' }).observe(fc);  // comeca um pouco antes de aparecer
  }
}

// celular: album troca sozinho. Cada foto fica entre 2,5 e 4 s (sorteado a cada troca, ordem dele, 22/12/2026) e nunca duas trocam no mesmo instante. So os quadros que estao na tela; com o dedo em cima, para
const al = document.querySelector('.alb');
if (al && !largo.matches && !calmo && BC.album) {
  const dedo = segura(al), V = new Map(), P = new Map(), vez = () => 2500 + Math.random() * 1350; let ult = 0;   // V: quadro na tela -> hora da proxima troca; P: proxima foto, ja baixando
  const busca = a => { if (P.has(a)) return; const k = BC.album(a.dataset.c), n = new Image(); n.alt = a.querySelector('img').alt; n.onerror = () => { P.delete(a); }; P.set(a, [k, n]); n.src = BC.fa(k); };
  const o = new IntersectionObserver(L => L.forEach(x => { const a = x.target; if (!x.isIntersecting) V.delete(a); else if (!V.has(a)) { V.set(a, performance.now() + 600 + Math.random() * 3000); busca(a); } }), { threshold: .4 }); [...al.children].forEach(a => o.observe(a));
  setInterval(() => {
    const h = performance.now(); if (document.hidden || dedo.on || h - ult < 150) return;
    for (const [a, t] of [...V].sort((p, q) => p[1] - q[1])) {
      if (t > h) return; busca(a); const [k, n] = P.get(a); if (!n.complete || !n.naturalWidth) continue;   // ainda baixando: passa a vez, sem piscar
      const velha = a.querySelector('img:last-of-type'); n.className = 'nova'; velha.after(n); a.dataset.k = k; BC.viu(k); setTimeout(() => velha.remove(), 950); P.delete(a); V.set(a, h + vez()); ult = h; busca(a); return;
    }
  }, 40);
}

// celular: menu de tela cheia, marcador dos servicos e entrada suave das partes
const menu = document.getElementById('menu'), abreM = document.querySelector('.mb');
if (menu && abreM) {
  const fecha = f => { menu.hidden = true; document.documentElement.style.overflow = ''; abreM.setAttribute('aria-expanded', 'false'); if (f) abreM.focus(); };
  abreM.onclick = () => { menu.hidden = false; document.documentElement.style.overflow = 'hidden'; abreM.setAttribute('aria-expanded', 'true'); menu.querySelector('.mf').focus(); };
  menu.querySelector('.mf').onclick = () => fecha(true);
  menu.querySelectorAll('nav a').forEach(a => a.addEventListener('click', () => fecha()));
  menu.addEventListener('keydown', ev => { if (ev.key === 'Escape') return fecha(true); if (ev.key !== 'Tab') return; const f = [...menu.querySelectorAll('button,a')], a = f[0], z = f[f.length - 1]; if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); } });
  largo.addEventListener('change', () => { if (!menu.hidden) fecha(); });
}
const passa = document.getElementById('passa'), pas = document.querySelector('.pas');
if (passa && pas) {
  const n = passa.children.length, conta = () => { const m = passa.scrollWidth - passa.clientWidth, p = m > 0 ? Math.min(1, Math.max(0, passa.scrollLeft / m)) : 0; pas.style.setProperty('--p', p * 100 + '%'); pas.lastChild.textContent = Math.round(p * (n - 1)) + 1 + ' / ' + n; };
  passa.addEventListener('scroll', conta, { passive: true }); conta();
}
if (!calmo && !largo.matches && 'IntersectionObserver' in window) {
  const o = new IntersectionObserver(v => v.forEach(x => { if (x.isIntersecting) { x.target.classList.add('ja'); o.unobserve(x.target); } }), { rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.tit,.intro>p,.casa .txt>*,.cont>div').forEach(x => { x.classList.add('sobe'); o.observe(x); });
}
// WhatsApp: abre direto; a saudacao segue a hora do aparelho e ja fica pronta no link (no iPhone o aplicativo le o link antes do clique)
{
  const oi = () => { const h = new Date().getHours(); return h >= 5 && h < 12 ? 'bom dia' : h >= 12 && h < 18 ? 'boa tarde' : 'boa noite'; };
  const sauda = () => document.querySelectorAll('a[href*="wa.me/"]').forEach(a => { const u = new URL(a.href); u.search = '?text=' + encodeURIComponent((u.searchParams.get('text') || '').replace(/^Olá[^\n]*/, `Olá, ${oi()}! Tudo bem?`)); a.href = u.href; });
  sauda(); setInterval(sauda, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) sauda(); });
}
// metricas (pedido dele, 22/12/2026): o que a pessoa toca, quanto tempo olha cada parte e cada foto, quanto ve de cada video. Sem nome, telefone nem nada que identifique.
// Sem window.MED (codigo do Google Analytics) nada sai do aparelho: fica so em window.BCMED, para teste. Um erro aqui nunca derruba o site.
try { (() => {
  const L = window.BCMED = [], id = (window.MED || {}).ga, px = (window.MED || {}).px, pag = (location.pathname.replace(/\/(index\.html)?$/, '').split('/').pop() || '').replace('.html', ''), serv = document.getElementById('gal') ? pag : 'inicio', agora = () => performance.now(), seg = ms => Math.round(ms / 100) / 10;
  if (id) { window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments); }; gtag('js', new Date()); gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const poe = () => { const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id; document.head.append(s); }, vai = () => setTimeout(poe, 1500); document.readyState === 'complete' ? vai() : addEventListener('load', vai); }
  // Pixel da Meta (anuncios do Facebook e Instagram): so com o numero em window.MED.px. Conta a visita, o servico aberto e a conversa pelo WhatsApp
  if (px) { const f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); }; window._fbq = f; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = []; fbq('set', 'autoConfig', false, px); fbq('init', px); fbq('track', 'PageView');
    const poe = () => { const s = document.createElement('script'); s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js'; document.head.append(s); }, vai = () => setTimeout(poe, 1500); document.readyState === 'complete' ? vai() : addEventListener('load', vai); }
  const META = { clique_whatsapp: 'Contact', abriu_servico: 'ViewContent' };
  const m = (nome, d) => { d = { pagina: serv, ...d }; if (L.length < 2000) L.push([nome, d]); if (id) gtag('event', nome, { ...d, transport_type: 'beacon' }); if (px && META[nome]) fbq('track', META[nome], { content_name: d.servico || '' }); };
  const num = u => { const x = (u || '').match(/(\d{3})(?:-\d+)?\.(?:jpg|webp|mp4)/); return x ? String(+x[1]) : undefined; };
  // cronometro que so anda com a tela aberta
  const R = new Set(), rel = () => { const r = { t: 0, i: 0, on: false, liga() { if (!r.on) { r.on = true; if (!document.hidden) r.i = agora(); } }, para() { if (r.on && r.i) r.t += agora() - r.i; r.on = false; r.i = 0; }, tira() { const on = r.on; r.para(); const t = r.t; r.t = 0; if (on) r.liga(); return t; } }; R.add(r); return r; };
  const visita = rel(); visita.liga();
  // cliques
  document.addEventListener('click', e => { const a = e.target.closest('a,button'); if (!a || (e.defaultPrevented && !a.closest('#gal'))) return; const h = a.getAttribute('href') || '', onde = (a.closest('section,header,footer,#menu,dialog') || {}), lugar = onde.id || onde.className || onde.tagName || 'flutuante';
    if (/wa\.me|whatsapp/.test(h)) m('clique_whatsapp', { lugar, servico: serv }); else if (/instagram\.com/.test(h)) m('clique_instagram', { lugar, conta: h.split('/')[3] }); else if (/waze|google\.[^/]+\/maps/.test(h)) m('clique_como_chegar', { lugar, app: /waze/.test(h) ? 'waze' : 'maps' });
    else if (a.matches('.card')) m('abriu_servico', { servico: h.replace(/\.html$|\/$/g, ''), posicao: [...a.parentNode.children].indexOf(a) + 1, foto: (a.querySelector('img.on') || { dataset: {} }).dataset.k }); else if (a.closest('.alb')) m('abriu_album', { servico: h.replace(/\.html$|\/$/g, ''), foto: a.dataset.k });
    else if (a.closest('#gal')) m('abriu_trabalho', { foto: a.dataset.k }); else if (a.matches('.som')) m('musica', { ligou: a.textContent.startsWith('Desligar') ? 1 : 0 }); else if (!a.closest('dialog')) m('clique_outro', { lugar, texto: (a.getAttribute('aria-label') || a.textContent).trim().slice(0, 60) }); });
  // segurar e arrastar as fotos da capa e dos servicos = foto que chamou atencao
  document.querySelectorAll('.hero,.card').forEach(el => { let p = null; const s = el.matches('.card') ? el.getAttribute('href').replace(/\.html$|\/$/g, '') : 'capa', ini = (x, y) => { p = [x, y, Date.now()]; }, fim = (x, y) => { if (!p) return; const dx = x - p[0], dy = y - p[1], t = Date.now() - p[2]; p = null; const mexeu = Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy); if (mexeu || (t > 450 && Math.hypot(dx, dy) < 40)) setTimeout(() => { m(mexeu ? 'arrastou_foto' : 'segurou_foto', { servico: s, foto: (el.querySelector('img.on') || { dataset: {} }).dataset.k, ...(mexeu ? { sentido: dx > 0 ? 'voltou' : 'avancou' } : { segundos: seg(t) }) }); }, 350); };
    let toque = 0; el.addEventListener('touchstart', e => { toque = Date.now(); ini(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true }); el.addEventListener('touchend', e => { toque = Date.now(); fim(e.changedTouches[0].clientX, e.changedTouches[0].clientY); }, { passive: true }); el.addEventListener('touchcancel', () => { p = null; }, { passive: true });
    el.addEventListener('mousedown', e => { if (Date.now() - toque > 900) ini(e.clientX, e.clientY); }); addEventListener('mouseup', e => { if (Date.now() - toque > 900) fim(e.clientX, e.clientY); }); });
  // tempo olhando cada parte da pagina e cada foto da galeria
  const partes = new Map(), fotos = new Map(); let maxR = 0;
  if ('IntersectionObserver' in window) {
    const o = new IntersectionObserver(v => v.forEach(x => { const r = partes.get(x.target); x.intersectionRect.height > innerHeight * .4 || x.intersectionRatio > .6 ? r.liga() : r.para(); }), { threshold: [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1] });
    document.querySelectorAll('.hero,main section').forEach(s => { partes.set(s, rel()); o.observe(s); });
    const manda = (k, r) => { const t = r.tira(); if (t >= 2000) m('viu_foto', { foto: k, segundos: seg(t), tipo: r.v ? 'video' : 'foto' }); };
    const f = new IntersectionObserver(v => v.forEach(x => { const r = fotos.get(x.target); if (x.isIntersecting) r.liga(); else { r.para(); manda(x.target.dataset.k, r); } }), { threshold: .6 });
    document.querySelectorAll('#gal a').forEach(g => { const r = rel(); r.v = !!g.dataset.a; fotos.set(g, r); f.observe(g); });
    fotos.manda = () => fotos.forEach((r, g) => manda(g.dataset.k, r));
  }
  addEventListener('scroll', () => { maxR = Math.max(maxR, (scrollY + innerHeight) / document.documentElement.scrollHeight); }, { passive: true });
  // aberto em tela cheia: quanto tempo em cada foto; de cada video, segundos vistos e ate onde foi
  const cx = document.getElementById('lbc'); let at = null; const larga = () => { if (!at) return; const a = at; at = null; a.r.para(); R.delete(a.r); if (a.r.t < 500) return; if (a.v) { a.fim(); m('viu_video', { video: a.k, segundos: seg(a.visto * 1000), duracao: Math.round(a.dur), porcento: a.dur ? Math.min(100, Math.round(a.max / a.dur * 100)) : 0, repetiu: a.voltas }); } else m('viu_foto_grande', { foto: a.k, segundos: seg(a.r.t) }); };
  if (cx) new MutationObserver(() => { larga(); const v = cx.querySelector('video'), i = v || cx.querySelector('img'); if (!i) return; const a = at = { r: rel(), v, k: num(i.src) || num(i.currentSrc), visto: 0, max: 0, voltas: 0, dur: 0 }; a.r.liga(); [...fotos.values()].forEach(r => r.para());
    if (v) { let u = v.currentTime; const tk = () => { if (at !== a) return; const c = v.currentTime, d = c - u; if (d > 0 && d < 1.5) a.visto += d; if (d < -.5) { a.voltas++; a.max = v.duration || a.max; } a.max = Math.max(a.max, c); a.dur = v.duration || a.dur; u = c; }; v.addEventListener('timeupdate', tk); a.fim = () => v.removeEventListener('timeupdate', tk); } }).observe(cx, { childList: true });
  // saiu da tela (fechou, trocou de aplicativo ou de pagina): fecha a conta
  const fecha = () => { R.forEach(r => { if (r.on && r.i) { r.t += agora() - r.i; r.i = 0; } }); const t = visita.t; visita.t = 0; if (t < 300) return; if (fotos.manda) fotos.manda(); partes.forEach((r, s) => { const x = r.tira(); if (x >= 1000) m('viu_parte', { parte: s.id || s.className.split(' ')[0], segundos: seg(x) }); });
    if (at) { const k = at.k; m(at.v ? 'saiu_no_video' : 'saiu_na_foto', at.v ? { video: k, segundos: seg(at.visto * 1000) } : { foto: k, segundos: seg(at.r.t) }); }
    m('tempo_na_pagina', { segundos: seg(t), rolou: Math.round(Math.min(1, maxR || innerHeight / document.documentElement.scrollHeight) * 100) }); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) fecha(); else R.forEach(r => { if (r.on) r.i = agora(); }); }); addEventListener('pagehide', fecha);
})(); } catch (e) {}
