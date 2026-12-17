// Examen de màrqueting: motor. El progreso se guarda solo en este navegador.
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const K = 'marqueting_1712';
let S = { test: {}, hecho: {}, txt: {}, marca: {} };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(K) || '{}')); } catch (e) { /* sin guardado */ }
const guarda = () => { try { localStorage.setItem(K, JSON.stringify(S)); } catch (e) { /* modo privado */ } };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const azar = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plano = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const B = (id) => BLOCS.find((b) => b.id === id);
const main = $('main');
const FLECHA = '<svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>', ATRAS = '<svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>';
const COMA = (n) => String(Math.round(n * 10) / 10).replace('.', ',');

function pinta(html, tab, color = '#67519c') {
  document.documentElement.style.setProperty('--c', color);
  main.innerHTML = html; scrollTo(0, 0);
  if (tab) $$('nav button').forEach((b) => { const on = b.dataset.ir === tab; b.classList.toggle('on', on); on ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); });
}
const clic = (sel, f) => $$(sel, main).forEach((e) => e.addEventListener('click', () => f(e)));
const atras = (t, f) => { const b = $('.atras', main); if (b) b.addEventListener('click', f); };
const bAtras = (t) => `<button class="atras">${ATRAS}${t}</button>`;

// ---------- inicio ----------
const aciertos = (id) => TEST.filter((t, i) => t[0] === id && S.test[i] === 1).length, total = (id) => TEST.filter((t) => t[0] === id).length;
function inicio() {
  const fallos = TEST.filter((t, i) => S.test[i] === 0).length;
  pinta(`<h1>Màrqueting: el examen de hoy</h1>
  <p class="hueco-s">A las 17:30. Solo está lo que entra según la guía de la profesora. El tema B2B (5.2) no te entra porque entregaste la actividad.</p>
  <div class="hueco-m">${BLOCS.map((b) => `<button class="bloque" style="--c:${b.c}" data-b="${b.id}"><span class="n">${b.id}</span><span class="tx"><b>${b.t}</b><small>${aciertos(b.id)} de ${total(b.id)} preguntas acertadas</small></span>${FLECHA}</button>`).join('')}</div>
  ${fallos ? `<button class="btn pri ancho" data-f>Repasar mis ${fallos} fallos</button>` : ''}
  <div class="hoja hueco-m"><h2>Cómo dicen que será</h2><p class="hueco-s">Según compañeros de clase, cinco preguntas de test y cinco de escribir, y en las de test hay que justificar la respuesta. No lo he visto publicado por la profesora.</p><button class="btn pri ancho" data-x>Hacer el simulacro 5 + 5</button></div>
  <div class="hoja hueco-m"><h2>Si tienes dos horas</h2><ol class="plan"><li><b>30 min</b><span>Lee el resumen entero, sin memorizar.</span></li><li><b>25 min</b><span>Haz todas las preguntas tipo test y repite los fallos.</span></li><li><b>15 min</b><span>Cinco de test escribiendo por qué.</span></li><li><b>50 min</b><span>El simulacro 5 + 5, como si fuera el examen.</span></li></ol></div>
  <p class="suave peq hueco-s">Las preguntas están en catalán, como los apuntes; las explicaciones, en castellano. Son ejercicios de práctica, no preguntas del examen.</p>`, 'inicio');
  clic('[data-b]', (e) => resumen(+e.dataset.b));
  clic('[data-f]', () => test(TEST.map((t, i) => i).filter((i) => S.test[i] === 0), 'Mis fallos', practica));
  clic('[data-x]', () => mixto(true));
}

// ---------- resumen ----------
function resumen(id) {
  const ver = id ? [B(id)] : BLOCS;
  pinta(`<h1>Resumen</h1><div class="chips" role="group" aria-label="Bloque"><button class="chip${id ? '' : ' on'}" data-v="0">Todo</button>${BLOCS.map((b) => `<button class="chip${id === b.id ? ' on' : ''}" data-v="${b.id}">Bloc ${b.id}</button>`).join('')}</div>
  ${ver.map((b) => `<section style="--c:${b.c}" class="hueco-m"><div class="cab"><h2>Bloc ${b.id}. ${b.t}</h2></div>${b.s.map((s) => `<article class="hoja teo"><h2>${s.t}</h2><div class="texto">${s.h}</div></article>`).join('')}<button class="btn pri ancho" data-t="${b.id}">Test del bloc ${b.id}</button></section>`).join('')}`, 'resumen', id ? B(id).c : undefined);
  clic('[data-v]', (e) => resumen(+e.dataset.v));
  clic('[data-t]', (e) => testBloc(+e.dataset.t));
}

// ---------- práctica ----------
const item = (k, i, b, t, der) => `<button class="item" style="--c:${B(b).c}" data-${k}="${i}"><span class="pt"></span><span class="tx">${t}</span>${der}</button>`;
const listo = (k) => (S.hecho[k] != null ? `<small class="ok">${S.hecho[k]}</small>` : FLECHA);
function practica() {
  const fallos = TEST.map((t, i) => i).filter((i) => S.test[i] === 0);
  pinta(`<h1>Practica</h1>
  <h2 class="hueco-m">Test</h2><div class="lista">${BLOCS.map((b) => item('t', b.id, b.id, `Bloc ${b.id}. ${b.t}`, `<small>${aciertos(b.id)} de ${total(b.id)}</small>`)).join('')}</div>
  <div class="fila"><button class="btn pri" data-todo>Las ${TEST.length} mezcladas</button>${fallos.length ? `<button class="btn" data-f>Mis ${fallos.length} fallos</button>` : ''}</div>
  <h2 class="hueco-g">Test con justificación</h2><div class="lista"><button class="item" style="--c:${B(1).c}" data-j><span class="pt"></span><span class="tx">Cinco preguntas al azar, una por bloque</span>${listo('j')}</button></div>
  <h2 class="hueco-g">Ordena</h2><div class="lista">${ORDENA.map((o, i) => item('o', i, o[0], o[1], listo('o' + i))).join('')}</div>
  <h2 class="hueco-g">Relaciona</h2><div class="lista">${RELACIONA.map((o, i) => item('r', i, o[0], o[1], listo('r' + i))).join('')}</div>
  <h2 class="hueco-g">Escribe la respuesta</h2><div class="lista">${ESCRIBE.map((o, i) => item('e', i, o[0], o[1], listo('e' + i))).join('')}</div>
  <h2 class="hueco-g">Casos prácticos</h2><div class="lista">${CASOS.map((o, i) => item('c', i, o[0], o[1], listo('c' + i))).join('')}</div>`, 'practica');
  clic('[data-t]', (e) => testBloc(+e.dataset.t));
  clic('[data-j]', () => mixto(false));
  clic('[data-todo]', () => test(azar(TEST.map((t, i) => i)), 'Todo mezclado', practica));
  clic('[data-f]', () => test(azar(fallos), 'Mis fallos', practica));
  clic('[data-o]', (e) => ordena(+e.dataset.o)); clic('[data-r]', (e) => relaciona(+e.dataset.r));
  clic('[data-e]', (e) => escribe(+e.dataset.e)); clic('[data-c]', (e) => caso(+e.dataset.c));
}
const testBloc = (id) => test(azar(TEST.map((t, i) => i).filter((i) => TEST[i][0] === id)), `Bloc ${id}`, practica);

function test(cola, titulo, volver) {
  let n = 0, bien = 0; const mal = [];
  const paso = () => {
    if (n >= cola.length) return fin();
    const i = cola[n], [b, q, ops, ex] = TEST[i], orden = azar([0, 1, 2, 3]);
    pinta(`${bAtras('Salir')}<p class="suave peq">${titulo} · ${n + 1} de ${cola.length}</p><div class="prog"><i style="width:${(n / cola.length) * 100}%"></i></div><h2>${esc(q)}</h2><div class="ops">${orden.map((o) => `<button class="op" data-o="${o}">${esc(ops[o])}</button>`).join('')}</div><div id="fb" aria-live="polite"></div>`, 'practica', B(b).c);
    atras(0, volver);
    clic('[data-o]', (e) => {
      const si = e.dataset.o === '0'; S.test[i] = si ? 1 : 0; guarda(); si ? bien++ : mal.push(i);
      $$('.op', main).forEach((x) => { x.disabled = true; if (x.dataset.o === '0') x.classList.add('bien'); }); if (!si) e.classList.add('mal');
      $('#fb').innerHTML = `<div class="fb ${si ? 'si' : 'no'}"><b>${si ? 'Correcto' : 'No era esa'}</b><p>${esc(ex)}</p></div><button class="btn pri ancho">${n + 1 < cola.length ? 'Siguiente' : 'Ver resultado'}</button>`;
      const s = $('#fb .btn'); s.addEventListener('click', () => { n++; paso(); }); s.focus({ preventScroll: true }); s.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  };
  const fin = () => {
    pinta(`${bAtras('Volver')}<p class="nota">${COMA(bien / cola.length * 10)}</p><h2 class="hueco-s">${bien} de ${cola.length} bien</h2>
    ${mal.length ? `<div class="hoja"><h3>Para repasar</h3>${mal.map((i) => `<div class="rel"><p>${esc(TEST[i][1])}</p><span>${esc(TEST[i][2][0])}</span></div>`).join('')}</div>` : '<p class="hueco-s">Sin fallos.</p>'}
    <div class="fila">${mal.length ? '<button class="btn pri" data-r>Repetir los fallos</button>' : ''}<button class="btn" data-v>Más ejercicios</button></div>`, 'practica');
    atras(0, volver); clic('[data-v]', practica); clic('[data-r]', () => test(azar(mal), 'Mis fallos', volver));
  };
  paso();
}

function ordena(i) {
  const [b, q, sol, tr] = ORDENA[i]; let mezcla; do { mezcla = azar(sol); } while (mezcla.join() === sol.join());
  let puesto = [], visto = false;
  const ver = () => {
    pinta(`${bAtras('Practica')}<h2>${q}</h2><p class="suave hueco-s">Toca en orden. Para quitar uno, tócalo arriba.</p>
    <div class="ranuras">${sol.map((s, k) => { const p = puesto[k]; return `<button class="ranura${p ? ' llena' : ''}${visto ? (p === s ? ' bien' : ' mal') : ''}" data-q="${k}" ${!p || visto ? 'disabled' : ''}><i>${k + 1}</i><span>${p || ''}${visto && p !== s ? ` <b>→ ${s}</b>` : ''}</span></button>`; }).join('')}</div>
    ${visto ? '' : `<div class="ops">${mezcla.filter((m) => !puesto.includes(m)).map((m) => `<button class="op" data-p="${esc(m)}">${m}</button>`).join('')}</div>`}
    ${visto ? `<div class="fb ${puesto.join() === sol.join() ? 'si' : 'no'}"><b>${puesto.join() === sol.join() ? 'Orden correcto' : 'Fíjate en el orden'}</b><p>${tr}</p></div><div class="fila"><button class="btn pri" data-v>Más ejercicios</button><button class="btn" data-x>Repetir</button></div>` : puesto.length === sol.length ? '<button class="btn pri ancho" data-c>Comprobar</button>' : ''}`, 'practica', B(b).c);
    atras(0, practica); clic('[data-p]', (e) => { puesto.push(e.dataset.p); ver(); }); clic('[data-q]', (e) => { puesto.splice(+e.dataset.q, 1); ver(); });
    clic('[data-c]', () => { visto = true; if (puesto.join() === sol.join()) { S.hecho['o' + i] = 'Hecho'; guarda(); } ver(); }); clic('[data-x]', () => ordena(i)); clic('[data-v]', practica);
  };
  ver();
}

function relaciona(i) {
  const [b, q, cats, els0] = RELACIONA[i], els = azar(els0), r = els.map(() => -1);
  pinta(`${bAtras('Practica')}<h2>${q}</h2><div class="hoja">${els.map((e, k) => `<div class="rel" data-k="${k}"><p>${esc(e[0])}</p><div class="chips">${cats.map((c, j) => `<button class="chip" data-j="${j}" aria-pressed="false">${c}</button>`).join('')}</div></div>`).join('')}</div><div id="fin" aria-live="polite"><button class="btn pri ancho" disabled style="opacity:.5">Comprobar</button></div>`, 'practica', B(b).c);
  atras(0, practica); const bt = $('#fin .btn');
  clic('.rel .chip', (c) => { const f = c.closest('.rel'); $$('.chip', f).forEach((x) => { x.classList.toggle('on', x === c); x.setAttribute('aria-pressed', x === c); }); r[+f.dataset.k] = +c.dataset.j; if (!r.includes(-1)) { bt.disabled = false; bt.style.opacity = 1; } });
  bt.addEventListener('click', () => {
    const ok = r.filter((x, k) => x === els[k][1]).length;
    $$('.rel', main).forEach((f, k) => $$('.chip', f).forEach((x, j) => { x.disabled = true; x.classList.remove('on'); if (j === els[k][1]) x.classList.add('bien'); else if (j === r[k]) x.classList.add('mal'); }));
    S.hecho['r' + i] = `${ok} de ${els.length}`; guarda();
    $('#fin').innerHTML = `<div class="fb ${ok === els.length ? 'si' : 'no'}"><b>${ok} de ${els.length} bien</b></div><div class="fila"><button class="btn pri" data-v>Más ejercicios</button><button class="btn" data-x>Repetir</button></div>`;
    clic('[data-v]', practica); clic('[data-x]', () => relaciona(i));
  });
}

// ---------- respuestas escritas ----------
// bloque con cuadro de texto, ideas que hay que nombrar (se marcan solas, se pueden corregir) y respuesta modelo
function cuadro(id, q, ideas, mod, n) {
  return `<div class="hoja pregunta" data-id="${id}"><h3>${n ? n + '. ' : ''}${esc(q)}</h3><label><span class="suave peq">Tu respuesta</span><textarea placeholder="Escribe como en el examen">${esc(S.txt[id] || '')}</textarea></label><div class="corr"><button class="btn ancho" data-corr>Corregir</button></div></div>`;
}
function activaCuadro(div, ideas, mod, alCorregir) {
  const id = div.dataset.id, ta = $('textarea', div), corr = $('.corr', div);
  ta.addEventListener('input', () => { S.txt[id] = ta.value; guarda(); });
  $('[data-corr]', div).addEventListener('click', () => {
    const t = plano(ta.value), on = ideas.map(([, p]) => t.trim().length > 0 && new RegExp(p, 's').test(t));
    const cuenta = () => { const v = on.filter(Boolean).length; $('.cta', corr).textContent = `${v} de ${ideas.length} ideas`; S.marca[id] = v / ideas.length; guarda(); alCorregir && alCorregir(v, ideas.length); };
    corr.innerHTML = `<h3 class="hueco-m">Ideas clave: <span class="cta"></span></h3><p class="suave peq">Se marcan buscando palabras en tu texto. Léelo y corrige la marca si hace falta.</p><ul class="ideas">${ideas.map(([x], k) => `<li><button class="idea${on[k] ? ' on' : ''}" data-k="${k}" aria-pressed="${on[k]}"><i>✓</i><span>${esc(x)}</span></button></li>`).join('')}</ul><div class="modelo"><b>Respuesta modelo</b><p>${esc(mod)}</p></div>`;
    $$('.idea', corr).forEach((e) => e.addEventListener('click', () => { const k = +e.dataset.k; on[k] = !on[k]; e.classList.toggle('on', on[k]); e.setAttribute('aria-pressed', on[k]); cuenta(); }));
    cuenta();
  });
}
function escribe(i) {
  const [b, q, ideas, mod] = ESCRIBE[i];
  pinta(`${bAtras('Practica')}${cuadro('e' + i, q, ideas, mod)}<div class="fila"><button class="btn" data-v>Todos los ejercicios</button><button class="btn pri" data-s>Siguiente pregunta</button></div>`, 'practica', B(b).c);
  atras(0, practica); clic('[data-v]', practica); clic('[data-s]', () => escribe((i + 1) % ESCRIBE.length));
  activaCuadro($('.pregunta'), ideas, mod, (v, n) => { S.hecho['e' + i] = `${v} de ${n}`; guarda(); });
}
function caso(i) {
  const [b, t, en, ps] = CASOS[i], marca = {};
  pinta(`${bAtras('Practica')}<div class="cab"><h2>${t}</h2><p>${esc(en)}</p></div>${ps.map((p, k) => cuadro(`c${i}_${k}`, p[0], p[1], p[2], k + 1)).join('')}<div class="fila"><button class="btn" data-v>Todos los ejercicios</button><button class="btn pri" data-s>Siguiente caso</button></div>`, 'practica', B(b).c);
  atras(0, practica); clic('[data-v]', practica); clic('[data-s]', () => caso((i + 1) % CASOS.length));
  $$('.pregunta').forEach((d, k) => activaCuadro(d, ps[k][1], ps[k][2], (v, n) => { marca[k] = [v, n]; const x = Object.values(marca); S.hecho['c' + i] = `${x.reduce((a, y) => a + y[0], 0)} de ${ps.reduce((a, p) => a + p[1].length, 0)}`; guarda(); }));
}

// ---------- simulacro ----------
// Test con justificación: se elige la opción y se escribe por qué. Con «todo», además tres preguntas escritas y un caso (5 + 5, contando la actividad B2B).
function mixto(todo) {
  const js = BLOCS.map((b) => azar(JUST.filter((j) => TEST[j.i][0] === b.id))[0]), volver = todo ? examen : practica;
  const esc3 = todo ? azar(BLOCS.map((b) => azar(ESCRIBE.map((e, i) => i).filter((i) => ESCRIBE[i][0] === b.id))[0])).slice(0, 3).sort((x, y) => x - y) : [];
  const ci = todo ? azar(CASOS.map((c, i) => i))[0] : -1, c = CASOS[ci];
  const ps = js.map((j) => ({ id: 'j_' + j.i, j, q: TEST[j.i][1], ideas: j.ideas, mod: j.mod, v: 1 }))
    .concat(esc3.map((i) => ({ id: 'm_e' + i, q: ESCRIBE[i][1], ideas: ESCRIBE[i][2], mod: ESCRIBE[i][3], v: 1 })))
    .concat(todo ? c[3].map((p, k) => ({ id: `m_c${ci}_${k}`, q: p[0], ideas: p[1], mod: p[2], v: 1 / c[3].length })) : []);
  ps.forEach((p) => { S.txt[p.id] = ''; }); guarda();
  const caja = (p, k) => cuadro(p.id, p.q, p.ideas, p.mod, k + 1);
  pinta(`${bAtras('Salir')}<h1>${todo ? 'Simulacro 5 + 5' : 'Test con justificación'}</h1><p class="suave hueco-s">Elige la respuesta y escribe por qué, en catalán. Se corrige todo al final.</p>
  ${ps.slice(0, 5).map(caja).join('')}${todo ? `<h2 class="hueco-g">Preguntas para escribir</h2>${ps.slice(5, 8).map((p, k) => caja(p, k + 5)).join('')}<div class="cab hueco-m"><h2>9. Caso: ${c[1]}</h2><p>${esc(c[2])}</p></div>${ps.slice(8).map((p) => cuadro(p.id, p.q, p.ideas, p.mod)).join('')}<p class="suave hueco-s">La décima es la actividad B2B, que ya entregaste.</p>` : ''}
  <div class="hoja" id="res" aria-live="polite"><button class="btn pri ancho" style="margin-top:0" data-fin>Corregir</button></div>`, todo ? 'examen' : 'practica');
  const op = {}, val = {}; let hecho = false;
  const nota = () => {
    if (!hecho) return;
    const t = ps.reduce((x, p, k) => x + p.v * (p.j ? (op[k] === 0 ? 0.5 + 0.5 * (val[k] || 0) : 0) : val[k] || 0), 0), buenas = js.filter((j, k) => op[k] === 0).length;
    if (!todo) { S.hecho.j = `${COMA(t)} de 5`; guarda(); }
    $('#res').innerHTML = `<p class="nota">${COMA(t)}</p><p class="hueco-s">sobre ${todo ? '9, sin contar el punto de la actividad B2B' : '5'}. Has acertado ${buenas} de 5 en el test. Cuento medio punto por la opción y medio por la justificación; no sé cómo puntúa la profesora.</p><div class="fila"><button class="btn pri" data-o>${todo ? 'Otro simulacro' : 'Otras cinco'}</button><button class="btn" data-v>${todo ? 'Volver' : 'Más ejercicios'}</button></div>`;
    $('#res [data-o]').addEventListener('click', () => mixto(todo)); $('#res [data-v]').addEventListener('click', volver);
  };
  $$('.pregunta').forEach((d, k) => {
    const p = ps[k]; activaCuadro(d, p.ideas, p.mod, (v, n) => { val[k] = v / n; nota(); }); $('.corr', d).hidden = true;
    if (!p.j) return;
    $('label', d).insertAdjacentHTML('beforebegin', `<div class="ops">${azar([0, 1, 2, 3]).map((o) => `<button class="op" data-o="${o}" aria-pressed="false">${esc(TEST[p.j.i][2][o])}</button>`).join('')}</div>`);
    $('label span', d).textContent = 'Per què?'; $('textarea', d).placeholder = 'La correcta és… perquè…';
    $$('.op', d).forEach((x) => x.addEventListener('click', () => { op[k] = +x.dataset.o; $$('.op', d).forEach((y) => { y.classList.toggle('sel', x === y); y.setAttribute('aria-pressed', x === y); }); }));
  });
  atras(0, volver);
  clic('[data-fin]', () => {
    $$('.pregunta').forEach((d, k) => {
      if (ps[k].j) {
        if (op[k] != null) S.test[ps[k].j.i] = op[k] === 0 ? 1 : 0;
        $$('.op', d).forEach((x) => { const o = +x.dataset.o; x.disabled = true; x.classList.remove('sel'); if (o === 0) x.classList.add('bien'); else if (o === op[k]) x.classList.add('mal'); });
      }
      $('.corr', d).hidden = false; $('[data-corr]', d).click();
    });
    hecho = true; nota(); $('#res').scrollIntoView({ block: 'center' });
  });
}
function examen() {
  pinta(`<h1>Simulacro</h1><p class="hueco-s">Según compañeros de clase, son cinco de test, justificando la respuesta, y cinco de escribir. La profesora dice que la actividad B2B vale por una pregunta de 1 punto, así que aquí salen nueve.</p>
  <div class="hoja"><h2>5 + 5: como dicen que será</h2><p class="hueco-s">Cinco de test con justificación, una por bloque, tres de teoría y un caso. Calcula 45 minutos.</p><button class="btn pri ancho" data-m>Empezar el 5 + 5</button></div>
  <div class="hoja"><h2>Cómo justificar una de test</h2>${COMO_JUST}</div>
  <div class="hoja"><h2>Largo: 9 preguntas escritas</h2><p class="hueco-s">Seis de teoría, al menos una por bloque, y un caso de tres apartados. Calcula una hora.</p><button class="btn ancho" data-l>Empezar el largo</button></div>
  <div class="hoja"><h2>Corto: 20 preguntas de test</h2><p class="hueco-s">Cuatro de cada bloque. Unos 8 minutos.</p><button class="btn ancho" data-c>Empezar el corto</button></div>`, 'examen');
  clic('[data-c]', () => test(azar(BLOCS.flatMap((b) => azar(TEST.map((t, i) => i).filter((i) => TEST[i][0] === b.id)).slice(0, 4))), 'Simulacro corto', examen));
  clic('[data-l]', largo); clic('[data-m]', () => mixto(true));
}
function largo() {
  const idx = ESCRIBE.map((e, i) => i), una = BLOCS.map((b) => azar(idx.filter((i) => ESCRIBE[i][0] === b.id))[0]);
  const teo = una.concat(azar(idx.filter((i) => !una.includes(i)))[0]).sort((a, b) => a - b);
  const c3 = azar(CASOS.map((c, i) => i).filter((i) => CASOS[i][3].length === 3))[0], c = CASOS[c3];
  const ps = teo.map((i) => ['s_e' + i, ESCRIBE[i][1], ESCRIBE[i][2], ESCRIBE[i][3]]).concat(c[3].map((p, k) => [`s_c${c3}_${k}`, p[0], p[1], p[2]]));
  ps.forEach((p) => { delete S.txt[p[0]]; }); guarda();
  pinta(`${bAtras('Salir')}<h1>Simulacro largo</h1><p class="suave hueco-s">Escribe las 9 y corrige al final. Cada una vale 1 punto, según las ideas que nombres.</p>${ps.slice(0, 6).map((p, k) => cuadro(p[0], p[1], p[2], p[3], k + 1)).join('')}<div class="cab hueco-m"><h2>Caso: ${c[1]}</h2><p>${esc(c[2])}</p></div>${ps.slice(6).map((p, k) => cuadro(p[0], p[1], p[2], p[3], k + 7)).join('')}<div class="hoja" id="res" aria-live="polite"><button class="btn pri ancho" style="margin-top:0" data-fin>Corregir todo</button></div>`, 'examen');
  const val = {}; let hecho = false;
  const nota = () => { if (!hecho) return; const s = Object.values(val).reduce((a, b) => a + b, 0); $('#res').innerHTML = `<p class="nota">${COMA(s)}</p><p class="hueco-s">sobre 9, sin contar el punto de la actividad B2B. Cambia si corriges alguna marca.</p><button class="btn ancho" data-o>Otro simulacro</button>`; $('#res [data-o]').addEventListener('click', largo); };
  $$('.pregunta').forEach((d, k) => { activaCuadro(d, ps[k][2], ps[k][3], (v, n) => { val[k] = v / n; nota(); }); $('.corr', d).hidden = true; });
  atras(0, examen);
  clic('[data-fin]', () => { $$('.pregunta').forEach((d) => { $('.corr', d).hidden = false; $('[data-corr]', d).click(); }); hecho = true; nota(); $('#res').scrollIntoView({ block: 'center' }); });
}

const IR = { inicio, resumen: () => resumen(0), practica, examen };
$$('nav button').forEach((b) => b.addEventListener('click', () => IR[b.dataset.ir]()));
inicio();
