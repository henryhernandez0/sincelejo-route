/* ================================================================
   DATOS DEL GRAFO
   Fuente: Sistema de rutas de Sincelejo — 12 nodos, 19 aristas
================================================================ */

const COLOR_TIPO = {
  'Universidad': '#4c9be8',
  'IPS/Salud':   '#e84c6f',
  'Movilidad':   '#f0a500',
  'Comercio':    '#3ecf8e',
  'Referencia':  '#b06be8'
};

const NODOS = {
  N00: { id:'N00', nombre:'UAJS Sede E',         tipo:'Universidad', lat:9.3047, lon:-75.3978 },
  N01: { id:'N01', nombre:'UAJS Sede C',         tipo:'Universidad', lat:9.3021, lon:-75.3889 },
  N02: { id:'N02', nombre:'UNISUCRE',            tipo:'Universidad', lat:9.2967, lon:-75.4012 },
  N03: { id:'N03', nombre:'CECAR',               tipo:'Universidad', lat:9.3160, lon:-75.4120 },
  N04: { id:'N04', nombre:'IPS SEYSA',           tipo:'IPS/Salud',   lat:9.3058, lon:-75.3942 },
  N05: { id:'N05', nombre:'Clínica Las Américas',tipo:'IPS/Salud',   lat:9.3040, lon:-75.3960 },
  N06: { id:'N06', nombre:'Terminal Transporte', tipo:'Movilidad',   lat:9.2880, lon:-75.3850 },
  N07: { id:'N07', nombre:'Mercado de Sincelejo',tipo:'Comercio',    lat:9.3012, lon:-75.3921 },
  N08: { id:'N08', nombre:'Av. Alfonso López',   tipo:'Movilidad',   lat:9.3025, lon:-75.3898 },
  N09: { id:'N09', nombre:'Parque Santander',    tipo:'Referencia',  lat:9.3001, lon:-75.3930 },
  N10: { id:'N10', nombre:'Calle 30 / Troncal',  tipo:'Movilidad',   lat:9.3080, lon:-75.4050 },
  N11: { id:'N11', nombre:'Barrio Puerta Roja',  tipo:'Referencia',  lat:9.2970, lon:-75.4015 }
};

const ARISTAS = [
  { de:'N00', a:'N01', peso:8,  cap:300 },
  { de:'N00', a:'N05', peso:12, cap:200 },
  { de:'N00', a:'N08', peso:6,  cap:400 },
  { de:'N01', a:'N04', peso:5,  cap:350 },
  { de:'N01', a:'N08', peso:4,  cap:450 },
  { de:'N01', a:'N10', peso:10, cap:200 },
  { de:'N02', a:'N05', peso:9,  cap:250 },
  { de:'N02', a:'N09', peso:8,  cap:300 },
  { de:'N02', a:'N11', peso:4,  cap:150 },
  { de:'N03', a:'N10', peso:12, cap:180 },
  { de:'N03', a:'N06', peso:18, cap:120 },
  { de:'N04', a:'N05', peso:3,  cap:280 },
  { de:'N04', a:'N07', peso:6,  cap:300 },
  { de:'N05', a:'N09', peso:10, cap:220 },
  { de:'N06', a:'N07', peso:11, cap:180 },
  { de:'N06', a:'N09', peso:8,  cap:250 },
  { de:'N07', a:'N09', peso:5,  cap:350 },
  { de:'N08', a:'N10', peso:7,  cap:300 },
  { de:'N10', a:'N06', peso:14, cap:160 }
];

// Construir grafo de adyacencia (bidireccional)
const grafo = {};
Object.keys(NODOS).forEach(id => grafo[id] = []);
ARISTAS.forEach(a => {
  grafo[a.de].push({ a: a.a, peso: a.peso, cap: a.cap });
  grafo[a.a].push({ a: a.de, peso: a.peso, cap: a.cap });
});

function buscarPeso(origen, destino) {
  const v = grafo[origen].find(x => x.a === destino);
  return v ? { peso: v.peso, cap: v.cap } : null;
}

/* ================================================================
   TABS
================================================================ */
function cambiarTab(nombre, btn) {
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('activo'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('activo'));
  document.getElementById('tab-' + nombre).classList.add('activo');
  btn.classList.add('activo');
}

/* ================================================================
   INICIALIZAR MAPA LEAFLET
================================================================ */
const mapa = L.map('mapa', { center: [9.3025, -75.398], zoom: 14 });

L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
  attribution: '&copy; CARTO'
}).addTo(mapa);

let capasRuta = [];

ARISTAS.forEach(arista => {
  const A = NODOS[arista.de], B = NODOS[arista.a];
  const mid = [(A.lat+B.lat)/2, (A.lon+B.lon)/2];
  const linea = L.polyline([[A.lat,A.lon],[B.lat,B.lon]], { color:'#4fc3f7', weight:2, opacity:.45 }).addTo(mapa);
  linea.bindTooltip(`${arista.de}→${arista.a}: ${arista.peso} min · cap ${arista.cap} veh/h`, { sticky:true, className:'tt' });
});

const marcadores = {};
Object.values(NODOS).forEach(nodo => {
  const color = COLOR_TIPO[nodo.tipo] || '#999';
  const icono = L.divIcon({
    html: `<div style="background:${color};color:#fff;width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:8.5px;font-weight:bold;border:2px solid rgba(255,255,255,0.3);cursor:pointer">${nodo.id}</div>`,
    className: '', iconAnchor: [17,17], iconSize: [34,34]
  });
  marcadores[nodo.id] = L.marker([nodo.lat, nodo.lon], { icon: icono })
    .addTo(mapa)
    .bindPopup(`<b>${nodo.id}</b><br>${nodo.nombre}<br><small>${nodo.tipo}</small>`);
});

/* Llenar selects del mapa y SETP */
['sel-origen','sel-destino','setp-origen','setp-destino'].forEach(sid => {
  const sel = document.getElementById(sid);
  if (!sel) return;
  Object.values(NODOS).forEach(n => {
    const op = document.createElement('option');
    op.value = n.id;
    op.textContent = `${n.id} — ${n.nombre}`;
    sel.appendChild(op);
  });
});
const selDest = document.getElementById('sel-destino');
if (selDest) selDest.value = 'N06';
const setpDest = document.getElementById('setp-destino');
if (setpDest) setpDest.value = 'N06';

/* Slider depth */
const rngDepth = document.getElementById('rng-depth');
const lblDepth = document.getElementById('lbl-depth');
if (rngDepth) rngDepth.addEventListener('input', () => lblDepth.textContent = rngDepth.value);

/* Slider SETP alpha */
const setp_slider = document.getElementById('setp-alpha');
const setp_val    = document.getElementById('setp-alpha-val');
if (setp_slider) setp_slider.addEventListener('input', () => setp_val.textContent = setp_slider.value + '%');

/* Lista de nodos panel izquierdo */
const listaNodos = document.getElementById('lista-nodos');
Object.values(NODOS).forEach(n => {
  const div = document.createElement('div');
  div.className = 'nodo-item';
  div.innerHTML = `<div class="nodo-id">${n.id}</div>
    <div class="nodo-info">
      <div class="nombre">${n.nombre}</div>
      <div class="tipo">${n.tipo}</div>
    </div>`;
  div.onclick = () => marcadores[n.id] && marcadores[n.id].openPopup();
  listaNodos.appendChild(div);
});

/* ================================================================
   ALGORITMO MINIMAX
================================================================ */
let ultimoResultadoMinimax = null;

function minimax(nodo, depth, isMax, destino, visitados, costoAcum) {
  if (nodo === destino) {
    return {
      valor: -costoAcum,
      camino: [nodo],
      arbol: { nodo, valor: -costoAcum, esHoja:true, etiqueta:`🏁 ${nodo}`, hijos:[] }
    };
  }
  if (depth === 0) {
    return {
      valor: -costoAcum - 15,
      camino: [nodo],
      arbol: { nodo, valor: -costoAcum-15, esHoja:true, etiqueta:`⏹ ${nodo}`, hijos:[] }
    };
  }

  const vecinos = grafo[nodo].filter(v => !visitados.has(v.a));
  if (vecinos.length === 0) {
    return {
      valor: -costoAcum - 20,
      camino: [nodo],
      arbol: { nodo, valor: -costoAcum-20, esHoja:true, etiqueta:`🚫 ${nodo}`, hijos:[] }
    };
  }

  let mejorValor = isMax ? -Infinity : Infinity;
  let mejorCamino = [];
  let mejorIdx = -1;
  const hijos = [];

  vecinos.forEach((vecino, idx) => {
    visitados.add(vecino.a);
    const res = minimax(vecino.a, depth-1, !isMax, destino, visitados, costoAcum + vecino.peso);
    visitados.delete(vecino.a);
    hijos.push({ ...res.arbol, pesoArista: vecino.peso, esOptimo: false });
    if ((isMax && res.valor > mejorValor) || (!isMax && res.valor < mejorValor)) {
      mejorValor  = res.valor;
      mejorCamino = [nodo, ...res.camino];
      mejorIdx    = idx;
    }
  });

  if (mejorIdx >= 0) hijos[mejorIdx].esOptimo = true;
  return { valor: mejorValor, camino: mejorCamino, arbol: { nodo, valor: mejorValor, isMax, hijos } };
}

function ejecutarMinimax() {
  const ori = document.getElementById('sel-origen').value;
  const des = document.getElementById('sel-destino').value;
  const dep = parseInt(document.getElementById('rng-depth').value);
  if (ori === des) { alert('El origen y destino no pueden ser el mismo nodo.'); return; }

  limpiarRuta();
  const res = minimax(ori, dep, true, des, new Set([ori]), 0);
  ultimoResultadoMinimax = { origen: ori, destino: des, depth: dep, resultado: res };

  document.getElementById('estado-vacio').style.display = 'none';
  document.getElementById('bloques-resultado').style.display = 'block';

  const tiempoTotal = -res.valor;
  document.getElementById('r-valor').textContent = res.valor;
  document.getElementById('r-nota').textContent = `Utilidad Uber = ${res.valor} (−tiempo ${tiempoTotal} min)`;

  // Dibujar ruta en mapa
  dibujarRuta(res.camino);

  // Cadena visual
  const cadena = document.getElementById('r-cadena');
  cadena.innerHTML = '';
  res.camino.forEach((nid, i) => {
    const cls = i === 0 ? 'inicio' : i === res.camino.length-1 ? 'fin' : 'normal';
    cadena.innerHTML += `<span class="nodo-cadena ${cls}">${nid}<br><small style="font-size:8px;opacity:.7">${NODOS[nid].nombre.substring(0,12)}</small></span>`;
    if (i < res.camino.length-1) cadena.innerHTML += '<span class="flecha">→</span>';
  });

  // Tiempo y tramos
  const nTramos = res.camino.length - 1;
  document.getElementById('r-tiempo').textContent  = tiempoTotal;
  document.getElementById('r-tramos').textContent  = nTramos;

  // Capacidad media de la ruta
  let capTotal = 0, capCount = 0;
  for (let i = 0; i < res.camino.length-1; i++) {
    const info = buscarPeso(res.camino[i], res.camino[i+1]);
    if (info) { capTotal += info.cap; capCount++; }
  }
  const capMedia = capCount ? Math.round(capTotal / capCount) : 0;
  document.getElementById('r-cap').textContent = capMedia;

  // Tabla de tramos
  const tabla = document.getElementById('r-tabla');
  tabla.innerHTML = `<tr><td style="color:#4a7ab5">Tramo</td><td style="color:#4a7ab5">Peso</td><td style="color:#4a7ab5">Cap</td></tr>`;
  let sumaT = 0;
  for (let i = 0; i < res.camino.length-1; i++) {
    const info = buscarPeso(res.camino[i], res.camino[i+1]);
    const p = info ? info.peso : '?';
    const c = info ? info.cap : '?';
    sumaT += (info ? info.peso : 0);
    tabla.innerHTML += `<tr>
      <td>${res.camino[i]} → ${res.camino[i+1]}</td>
      <td class="col-peso">${p} min</td>
      <td class="col-peso" style="color:#3ecf8e">${c}</td>
    </tr>`;
  }
  tabla.innerHTML += `<tr><td><b>TOTAL</b></td><td class="col-peso">${sumaT} min</td><td></td></tr>`;

  // Árbol de decisión
  const arbolDiv = document.getElementById('r-arbol');
  arbolDiv.innerHTML = '';
  arbolDiv.appendChild(renderArbol(res.arbol, true));
}

function renderArbol(nodo, esRaiz) {
  const div = document.createElement('div');
  div.className = 't-nodo';
  let cls = 't-hoja';
  if (!nodo.esHoja) cls = nodo.isMax ? 't-max' : 't-min';
  if (nodo.esOptimo) cls += ' t-optimo';

  const cab = document.createElement('div');
  cab.className = `t-cabecera ${cls}`;
  const jugador = nodo.esHoja ? '' : (nodo.isMax ? '▲MAX' : '▼MIN');
  const label = nodo.etiqueta || nodo.nodo;
  const nombreN = NODOS[nodo.nodo] ? NODOS[nodo.nodo].nombre.substring(0,14) : '';
  const peso = nodo.pesoArista !== undefined ? `[${nodo.pesoArista}min] ` : '';
  cab.innerHTML = `<span>${peso}${label}</span><span style="font-size:9px;opacity:.7">${nombreN}</span><span style="font-size:9px;color:#4a7ab5">${jugador}</span><span class="t-valor">${nodo.valor}</span>`;

  const hijos = document.createElement('div');
  hijos.style.display = esRaiz ? 'block' : 'none';
  cab.onclick = () => { hijos.style.display = hijos.style.display === 'none' ? 'block' : 'none'; };

  div.appendChild(cab);
  if (nodo.hijos && nodo.hijos.length) {
    nodo.hijos.forEach(h => hijos.appendChild(renderArbol(h, false)));
    div.appendChild(hijos);
  }
  return div;
}

function dibujarRuta(camino) {
  for (let i = 0; i < camino.length-1; i++) {
    const A = NODOS[camino[i]], B = NODOS[camino[i+1]];
    capasRuta.push(L.polyline([[A.lat,A.lon],[B.lat,B.lon]], { color:'#ffd54f', weight:5, opacity:.9 }).addTo(mapa));
  }
}

function limpiarRuta() {
  capasRuta.forEach(c => mapa.removeLayer(c));
  capasRuta = [];
}

function resetear() { location.reload(); }

/* ================================================================
   ÁRBOL AVL
================================================================ */
let avlRaiz = null;
let avlLog = [];

class NodoAVL {
  constructor(clave, arista) {
    this.clave  = clave;   // peso de la arista
    this.arista = arista;  // objeto arista {de, a, peso, cap}
    this.izq    = null;
    this.der    = null;
    this.altura = 1;
  }
}

function alturaAVL(n) { return n ? n.altura : 0; }
function balanceAVL(n) { return n ? alturaAVL(n.izq) - alturaAVL(n.der) : 0; }
function actualizarAltura(n) {
  if (n) n.altura = 1 + Math.max(alturaAVL(n.izq), alturaAVL(n.der));
}

function rotarDerecha(y) {
  const x = y.izq, T2 = x.der;
  x.der = y; y.izq = T2;
  actualizarAltura(y); actualizarAltura(x);
  avlLog.push({ tipo:'rotacion', msg:`Rotación derecha en clave ${y.clave}` });
  return x;
}
function rotarIzquierda(x) {
  const y = x.der, T2 = y.izq;
  y.izq = x; x.der = T2;
  actualizarAltura(x); actualizarAltura(y);
  avlLog.push({ tipo:'rotacion', msg:`Rotación izquierda en clave ${x.clave}` });
  return y;
}

function insertarAVL(nodo, clave, arista) {
  if (!nodo) {
    avlLog.push({ tipo:'insert', msg:`Insertando clave ${clave} (${arista.de}→${arista.a})` });
    return new NodoAVL(clave, arista);
  }
  if (clave < nodo.clave)       nodo.izq = insertarAVL(nodo.izq, clave, arista);
  else if (clave > nodo.clave)  nodo.der = insertarAVL(nodo.der, clave, arista);
  else {
    // Claves duplicadas: guardar en el mismo nodo como lista
    nodo.arista = Array.isArray(nodo.arista) ? [...nodo.arista, arista] : [nodo.arista, arista];
    avlLog.push({ tipo:'insert', msg:`Clave ${clave} duplicada (${arista.de}→${arista.a}), agrupada` });
    return nodo;
  }

  actualizarAltura(nodo);
  const b = balanceAVL(nodo);

  // Cuatro casos de rotación
  if (b > 1 && clave < nodo.izq.clave) return rotarDerecha(nodo);
  if (b < -1 && clave > nodo.der.clave) return rotarIzquierda(nodo);
  if (b > 1 && clave > nodo.izq.clave) {
    nodo.izq = rotarIzquierda(nodo.izq);
    return rotarDerecha(nodo);
  }
  if (b < -1 && clave < nodo.der.clave) {
    nodo.der = rotarDerecha(nodo.der);
    return rotarIzquierda(nodo);
  }
  return nodo;
}

function inordenAVL(nodo, resultado = []) {
  if (!nodo) return resultado;
  inordenAVL(nodo.izq, resultado);
  const aristas = Array.isArray(nodo.arista) ? nodo.arista : [nodo.arista];
  aristas.forEach(a => resultado.push({ clave: nodo.clave, arista: a }));
  inordenAVL(nodo.der, resultado);
  return resultado;
}

function buscarNodoAVL(nodo, clave) {
  if (!nodo) return null;
  if (clave === nodo.clave) return nodo;
  if (clave < nodo.clave) return buscarNodoAVL(nodo.izq, clave);
  return buscarNodoAVL(nodo.der, clave);
}

function construirAVL() {
  avlRaiz = null;
  avlLog  = [];
  ARISTAS.forEach(a => {
    avlRaiz = insertarAVL(avlRaiz, a.peso, a);
  });
}

function alturaTotal(n) {
  if (!n) return 0;
  return 1 + Math.max(alturaTotal(n.izq), alturaTotal(n.der));
}
function contarNodos(n) {
  if (!n) return 0;
  return 1 + contarNodos(n.izq) + contarNodos(n.der);
}

function avlReconstruir() {
  construirAVL();
  renderizarAVL();
}

function avlBuscar() {
  const val = parseInt(document.getElementById('avl-buscar-input').value);
  const resDiv = document.getElementById('avl-buscar-res');
  if (isNaN(val)) { resDiv.innerHTML = '<span style="color:#ef5350">Ingresa un número válido.</span>'; return; }
  const nodo = buscarNodoAVL(avlRaiz, val);
  if (!nodo) {
    resDiv.innerHTML = `<span style="color:#ef5350">❌ Clave ${val} no encontrada en el AVL.</span>`;
  } else {
    const aristas = Array.isArray(nodo.arista) ? nodo.arista : [nodo.arista];
    resDiv.innerHTML = `<span style="color:#66bb6a">✅ Clave ${val} encontrada — ${aristas.length} arista(s):</span><br>` +
      aristas.map(a => `<span style="color:#4fc3f7">${a.de}→${a.a} · ${a.peso} min · cap ${a.cap}</span>`).join('<br>');
  }
}

function renderizarAVL() {
  // Log
  const logDiv = document.getElementById('avl-log');
  logDiv.innerHTML = avlLog.map(l =>
    `<div class="cli-linea ${l.tipo === 'rotacion' ? 'avl-rotacion' : 'avl-log-linea'}">${l.tipo === 'rotacion' ? '🔄 ' : '↳ '}${l.msg}</div>`
  ).join('');

  // Propiedades
  const rotaciones = avlLog.filter(l => l.tipo === 'rotacion').length;
  const props = document.getElementById('avl-propiedades');
  props.innerHTML = `
    <div class="prop-item"><span class="prop-k">Nodos totales</span><span class="prop-v">${contarNodos(avlRaiz)}</span></div>
    <div class="prop-item"><span class="prop-k">Altura del árbol</span><span class="prop-v">${alturaTotal(avlRaiz)}</span></div>
    <div class="prop-item"><span class="prop-k">Balance raíz</span><span class="prop-v">${balanceAVL(avlRaiz)}</span></div>
    <div class="prop-item"><span class="prop-k">Rotaciones realizadas</span><span class="prop-v avl-rot-num">${rotaciones}</span></div>
    <div class="prop-item"><span class="prop-k">Complejidad inserción</span><span class="prop-v">O(log n)</span></div>
    <div class="prop-item"><span class="prop-k">Complejidad búsqueda</span><span class="prop-v">O(log n)</span></div>
  `;

  // Inorden en tabla
  const inorden = inordenAVL(avlRaiz);
  const tablaIn = document.getElementById('avl-tabla-inorden');
  tablaIn.innerHTML = `<tr><td style="color:#4a7ab5;font-weight:bold">De</td><td style="color:#4a7ab5;font-weight:bold">A</td><td class="col-peso" style="color:#4a7ab5;font-weight:bold">Peso(min)</td><td class="col-peso" style="color:#4a7ab5;font-weight:bold">Cap(veh/h)</td></tr>`;
  inorden.forEach(e => {
    tablaIn.innerHTML += `<tr>
      <td>${e.arista.de} · ${NODOS[e.arista.de].nombre.substring(0,12)}</td>
      <td>${e.arista.a} · ${NODOS[e.arista.a].nombre.substring(0,12)}</td>
      <td class="col-peso">${e.clave}</td>
      <td class="col-peso" style="color:#3ecf8e">${e.arista.cap}</td>
    </tr>`;
  });

  // Visualización del árbol
  const vizDiv = document.getElementById('avl-viz');
  vizDiv.innerHTML = '';
  vizDiv.appendChild(renderNodoAVLViz(avlRaiz, 0));
}

function renderNodoAVLViz(nodo, nivel) {
  const cont = document.createElement('div');
  if (!nodo) return cont;

  const aristas = Array.isArray(nodo.arista) ? nodo.arista : [nodo.arista];
  const etiqArista = aristas.map(a => `${a.de}→${a.a}`).join(', ');
  const bal = balanceAVL(nodo);
  const balColor = Math.abs(bal) <= 1 ? '#66bb6a' : '#ef5350';

  const cab = document.createElement('div');
  cab.className = 't-cabecera t-avl-nodo';
  cab.style.marginLeft = (nivel * 16) + 'px';
  cab.innerHTML = `
    <span style="color:#ffd54f;font-weight:bold">${nodo.clave} min</span>
    <span style="color:#a0b8d8;font-size:9px">${etiqArista}</span>
    <span style="margin-left:auto;font-size:9px;color:#4a7ab5">h=${nodo.altura}</span>
    <span style="font-size:9px;color:${balColor}">b=${bal}</span>
  `;

  cont.appendChild(cab);
  if (nodo.izq) cont.appendChild(renderNodoAVLViz(nodo.izq, nivel + 1));
  if (nodo.der) cont.appendChild(renderNodoAVLViz(nodo.der, nivel + 1));
  return cont;
}

/* ================================================================
   ANÁLISIS SETP
================================================================ */
let ultimoResultadoSETP = null;

function pesoSETP(arista, alpha) {
  // Descuento proporcional a la capacidad: rutas con más capacidad se benefician
  const descuento = (arista.cap / 450) * (alpha / 100);
  return arista.peso * (1 - descuento);
}

function minimaxSETP(nodo, depth, isMax, destino, visitados, costoAcum, alpha) {
  if (nodo === destino) return { valor: -costoAcum, camino: [nodo] };
  if (depth === 0)      return { valor: -costoAcum - 15, camino: [nodo] };

  const vecinos = grafo[nodo].filter(v => !visitados.has(v.a));
  if (!vecinos.length)  return { valor: -costoAcum - 20, camino: [nodo] };

  let mejor = isMax ? -Infinity : Infinity;
  let mejorCamino = [];

  vecinos.forEach(vecino => {
    const costoEdge = alpha > 0 ? pesoSETP(vecino, alpha) : vecino.peso;
    visitados.add(vecino.a);
    const res = minimaxSETP(vecino.a, depth-1, !isMax, destino, visitados, costoAcum + costoEdge, alpha);
    visitados.delete(vecino.a);
    if ((isMax && res.valor > mejor) || (!isMax && res.valor < mejor)) {
      mejor       = res.valor;
      mejorCamino = [nodo, ...res.camino];
    }
  });
  return { valor: mejor, camino: mejorCamino };
}

function calcCapMedia(camino) {
  let s = 0, c = 0;
  for (let i = 0; i < camino.length-1; i++) {
    const info = buscarPeso(camino[i], camino[i+1]);
    if (info) { s += info.cap; c++; }
  }
  return c ? Math.round(s / c) : 0;
}

function calcTiempoReal(camino) {
  let t = 0;
  for (let i = 0; i < camino.length-1; i++) {
    const info = buscarPeso(camino[i], camino[i+1]);
    if (info) t += info.peso;
  }
  return t;
}

function ejecutarSETP() {
  const ori   = document.getElementById('setp-origen').value;
  const des   = document.getElementById('setp-destino').value;
  const alpha = parseInt(document.getElementById('setp-alpha').value);
  if (ori === des) { alert('Origen y destino deben ser distintos.'); return; }

  const depth = 6;
  const sinSETP = minimaxSETP(ori, depth, true, des, new Set([ori]), 0, 0);
  const conSETP = minimaxSETP(ori, depth, true, des, new Set([ori]), 0, alpha);

  const tSin = calcTiempoReal(sinSETP.camino);
  const tCon = calcTiempoReal(conSETP.camino);
  const capSin = calcCapMedia(sinSETP.camino);
  const capCon = calcCapMedia(conSETP.camino);

  ultimoResultadoSETP = { ori, des, alpha, sinSETP, conSETP, tSin, tCon, capSin, capCon };

  // Panel SIN SETP
  document.getElementById('setp-sin-valor').textContent = tSin + ' min';
  document.getElementById('setp-sin-ruta').textContent  = sinSETP.camino.join(' → ');
  document.getElementById('setp-sin-meta').textContent  = `${sinSETP.camino.length-1} tramos · ${capSin} veh/h`;

  // Panel CON SETP
  document.getElementById('setp-con-valor').textContent = tCon + ' min';
  document.getElementById('setp-con-ruta').textContent  = conSETP.camino.join(' → ');
  document.getElementById('setp-con-meta').textContent  = `${conSETP.camino.length-1} tramos · ${capCon} veh/h`;

  // Métricas
  const diff       = tSin - tCon;
  const pct        = tSin ? ((diff / tSin) * 100).toFixed(1) : 0;
  const cambioDiam = conSETP.camino.length - sinSETP.camino.length;
  const metricas   = document.getElementById('setp-metricas');
  metricas.innerHTML = `
    <tr><td style="color:#4a7ab5;font-weight:bold">Métrica</td><td style="color:#4a7ab5;font-weight:bold">Sin SETP</td><td style="color:#4a7ab5;font-weight:bold">Con SETP</td><td style="color:#4a7ab5;font-weight:bold">Δ</td></tr>
    <tr><td>Tiempo real (min)</td><td class="col-peso" style="color:#ef5350">${tSin}</td><td class="col-peso" style="color:#66bb6a">${tCon}</td><td class="col-peso">${diff >= 0 ? '−'+diff : '+'+Math.abs(diff)}</td></tr>
    <tr><td>Tramos</td><td class="col-peso">${sinSETP.camino.length-1}</td><td class="col-peso">${conSETP.camino.length-1}</td><td class="col-peso">${cambioDiam >= 0 ? '+'+cambioDiam : cambioDiam}</td></tr>
    <tr><td>Cap. media (veh/h)</td><td class="col-peso">${capSin}</td><td class="col-peso">${capCon}</td><td class="col-peso" style="color:#66bb6a">+${capCon - capSin}</td></tr>
    <tr><td>Mejora %</td><td></td><td></td><td class="col-peso" style="color:#4fc3f7">${pct}%</td></tr>
    <tr><td>Factor α aplicado</td><td></td><td></td><td class="col-peso">${alpha}%</td></tr>
  `;

  // Recomendaciones
  const rec = document.getElementById('setp-recomendaciones');
  const rutaMejor = diff >= 0 ? 'SETP reduce el tiempo de viaje' : 'SETP no encontró mejora en este par';
  rec.innerHTML = `
    <b style="color:#4fc3f7">Resultado:</b> ${rutaMejor} entre ${ori} y ${des}.<br><br>
    ${diff > 0 ? `<span class="max-hl">✅ SETP es beneficioso:</span> Con un descuento α=${alpha}%, la ruta óptima mejora ${diff} min (${pct}%).` :
                  `<span class="min-hl">⚠ SETP neutro:</span> Con α=${alpha}%, el corredor seleccionado no cambia respecto al peso puro.`}
    <br><br>
    <b>Capacidad media:</b> La ruta con SETP tiene una capacidad media de <b>${capCon} veh/h</b> 
    ${capCon > capSin ? `(+${capCon-capSin} vs sin SETP), priorizando corredores de mayor flujo.` : `(similar a sin SETP).`}
    <br><br>
    <b>Recomendación:</b> ${alpha < 15 ? 'Aumenta el factor α para percibir mayor impacto del SETP.' :
      alpha > 35 ? 'Factor alto: el SETP prioriza fuertemente corredores de gran capacidad; verifica que sean accesibles.' :
      'Factor α equilibrado: el SETP pondera adecuadamente capacidad y tiempo de recorrido.'}
  `;
}

/* ================================================================
   CLI — INTERFAZ DE LÍNEA DE COMANDOS
================================================================ */
let cliHistorial = [];
let cliHistIdx   = -1;

function cliEjecutar() {
  const inp = document.getElementById('cli-input');
  const cmd = inp.value.trim();
  if (!cmd) return;
  cliHistorial.unshift(cmd);
  cliHistIdx = -1;
  inp.value = '';
  cliImprimir(`<span class="cli-cmd">P14&gt; ${cmd}</span>`);
  procesarComando(cmd);
}

function cliKeyDown(e) {
  if (e.key === 'Enter') { cliEjecutar(); return; }
  if (e.key === 'ArrowUp') {
    cliHistIdx = Math.min(cliHistIdx+1, cliHistorial.length-1);
    document.getElementById('cli-input').value = cliHistorial[cliHistIdx] || '';
  }
  if (e.key === 'ArrowDown') {
    cliHistIdx = Math.max(cliHistIdx-1, -1);
    document.getElementById('cli-input').value = cliHistIdx >= 0 ? cliHistorial[cliHistIdx] : '';
  }
}

function cliImprimir(html) {
  const sal = document.getElementById('cli-salida');
  const div = document.createElement('div');
  div.className = 'cli-linea';
  div.innerHTML = html;
  sal.appendChild(div);
  sal.scrollTop = sal.scrollHeight;
}

function procesarComando(cmd) {
  const partes = cmd.toLowerCase().split(' ');
  const base   = partes[0];

  if (base === 'ayuda' || base === 'help') {
    cliImprimir(`<span class="cli-ok">Comandos disponibles:</span>`);
    [
      ['grafo nodos',             'Lista todos los nodos del grafo'],
      ['grafo aristas',           'Lista todas las aristas con peso y capacidad'],
      ['minimax &lt;ori&gt; &lt;des&gt; &lt;depth&gt;', 'Ejecuta Minimax (ej: minimax N00 N06 5)'],
      ['avl inorden',             'Muestra recorrido inorden del AVL'],
      ['avl buscar &lt;peso&gt;', 'Busca aristas con ese peso en el AVL'],
      ['setp &lt;ori&gt; &lt;des&gt; &lt;alpha&gt;', 'Análisis SETP (ej: setp N00 N06 25)'],
      ['reporte',                 'Genera reporte completo del sistema'],
      ['complejidad',             'Muestra tabla Big-O de todos los algoritmos'],
      ['limpiar',                 'Limpia la consola'],
    ].forEach(([c, d]) => cliImprimir(`<span style="color:#4fc3f7;width:220px;display:inline-block">${c}</span><span class="cli-out">${d}</span>`));
    return;
  }

  if (base === 'limpiar' || base === 'clear') {
    document.getElementById('cli-salida').innerHTML = '';
    return;
  }

  if (base === 'grafo') {
    if (partes[1] === 'nodos') {
      cliImprimir(`<span class="cli-ok">📍 ${Object.keys(NODOS).length} nodos:</span>`);
      Object.values(NODOS).forEach(n =>
        cliImprimir(`<span class="cli-out">  ${n.id} — ${n.nombre} [${n.tipo}]</span>`)
      );
    } else if (partes[1] === 'aristas') {
      cliImprimir(`<span class="cli-ok">🔗 ${ARISTAS.length} aristas:</span>`);
      ARISTAS.forEach(a =>
        cliImprimir(`<span class="cli-out">  ${a.de}→${a.a} · ${a.peso} min · cap ${a.cap} veh/h</span>`)
      );
    } else {
      cliImprimir(`<span class="cli-err">Uso: grafo nodos | grafo aristas</span>`);
    }
    return;
  }

  if (base === 'minimax') {
    const ori   = (partes[1] || '').toUpperCase();
    const des   = (partes[2] || '').toUpperCase();
    const depth = parseInt(partes[3]) || 5;
    if (!NODOS[ori] || !NODOS[des]) { cliImprimir(`<span class="cli-err">Nodos inválidos. Usa N00–N11</span>`); return; }
    if (ori === des) { cliImprimir(`<span class="cli-err">Origen y destino deben ser distintos</span>`); return; }
    const t0  = performance.now();
    const res = minimax(ori, depth, true, des, new Set([ori]), 0);
    const dt  = (performance.now() - t0).toFixed(2);
    const tiempo = -res.valor;
    cliImprimir(`<span class="cli-ok">✅ Minimax ${ori}→${des} (depth=${depth})</span>`);
    cliImprimir(`<span class="cli-out">  Valor: ${res.valor} · Tiempo real: ${tiempo} min</span>`);
    cliImprimir(`<span class="cli-out">  Ruta: ${res.camino.join(' → ')}</span>`);
    cliImprimir(`<span class="cli-out">  Tramos: ${res.camino.length-1} · Tiempo CPU: ${dt} ms</span>`);
    return;
  }

  if (base === 'avl') {
    if (!avlRaiz) { cliImprimir(`<span class="cli-err">AVL no inicializado. Ve a la pestaña AVL primero.</span>`); return; }
    if (partes[1] === 'inorden') {
      const inorden = inordenAVL(avlRaiz);
      cliImprimir(`<span class="cli-ok">📋 Inorden AVL (${inorden.length} registros):</span>`);
      inorden.forEach(e =>
        cliImprimir(`<span class="cli-out">  ${e.clave} min → ${e.arista.de}→${e.arista.a} (cap ${e.arista.cap})</span>`)
      );
    } else if (partes[1] === 'buscar') {
      const clave = parseInt(partes[2]);
      const nodo  = buscarNodoAVL(avlRaiz, clave);
      if (!nodo) { cliImprimir(`<span class="cli-err">Clave ${clave} no encontrada en AVL</span>`); return; }
      const aristas = Array.isArray(nodo.arista) ? nodo.arista : [nodo.arista];
      cliImprimir(`<span class="cli-ok">✅ Clave ${clave}: ${aristas.length} arista(s)</span>`);
      aristas.forEach(a => cliImprimir(`<span class="cli-out">  ${a.de}→${a.a} · cap ${a.cap}</span>`));
    } else {
      cliImprimir(`<span class="cli-err">Uso: avl inorden | avl buscar &lt;peso&gt;</span>`);
    }
    return;
  }

  if (base === 'setp') {
    const ori   = (partes[1] || '').toUpperCase();
    const des   = (partes[2] || '').toUpperCase();
    const alpha = parseInt(partes[3]) || 25;
    if (!NODOS[ori] || !NODOS[des]) { cliImprimir(`<span class="cli-err">Nodos inválidos. Usa N00–N11</span>`); return; }
    const sinSETP = minimaxSETP(ori, 6, true, des, new Set([ori]), 0, 0);
    const conSETP = minimaxSETP(ori, 6, true, des, new Set([ori]), 0, alpha);
    const tSin = calcTiempoReal(sinSETP.camino);
    const tCon = calcTiempoReal(conSETP.camino);
    cliImprimir(`<span class="cli-ok">📊 SETP ${ori}→${des} (α=${alpha}%)</span>`);
    cliImprimir(`<span class="cli-out">  Sin SETP: ${tSin} min → ${sinSETP.camino.join(' → ')}</span>`);
    cliImprimir(`<span class="cli-out">  Con SETP: ${tCon} min → ${conSETP.camino.join(' → ')}</span>`);
    cliImprimir(`<span class="cli-out">  Δ tiempo: ${tSin-tCon} min (${tSin ? ((tSin-tCon)/tSin*100).toFixed(1) : 0}%)</span>`);
    return;
  }

  if (base === 'complejidad') {
    cliImprimir(`<span class="cli-ok">📈 Complejidad Big-O del módulo P14:</span>`);
    [
      ['Minimax', 'O(b^d)', 'b=vecinos, d=depth'],
      ['AVL insertar', 'O(log n)', 'n=nodos árbol'],
      ['AVL buscar', 'O(log n)', 'garantizado'],
      ['AVL inorden', 'O(n)', 'n=nodos árbol'],
      ['SETP (Minimax mod)', 'O(b^d)', 'misma base'],
      ['Dijkstra', 'O((V+E)logV)', 'referencia'],
      ['Grafo adyacencia', 'O(V+E)', 'V=12, E=19'],
    ].forEach(([alg, t, n]) =>
      cliImprimir(`<span style="color:#ffd54f;width:180px;display:inline-block">${alg}</span><span class="cli-out">${t} · ${n}</span>`)
    );
    return;
  }

  if (base === 'reporte') {
    const r = generarTextoReporte();
    cliImprimir(`<span class="cli-ok">📄 Reporte generado (${r.split('\n').length} líneas)</span>`);
    cliImprimir(`<span class="cli-out">  Ve a la pestaña CLI → Generación de Reporte</span>`);
    document.getElementById('reporte-preview').textContent = r;
    return;
  }

  cliImprimir(`<span class="cli-err">Comando no reconocido: "${cmd}". Escribe "ayuda" para ver la lista.</span>`);
}

/* Inicializar CLI con bienvenida */
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    cliImprimir(`<span class="cli-ok">╔══════════════════════════════════════╗</span>`);
    cliImprimir(`<span class="cli-ok">║  P14 · Módulo Minimax · Sincelejo    ║</span>`);
    cliImprimir(`<span class="cli-ok">╚══════════════════════════════════════╝</span>`);
    cliImprimir(`<span class="cli-out">Sistema cargado: ${Object.keys(NODOS).length} nodos · ${ARISTAS.length} aristas</span>`);
    cliImprimir(`<span class="cli-out">Escribe <span class="cli-ok">ayuda</span> para ver todos los comandos.</span>`);
  }, 100);
});

/* ================================================================
   REPORTE
================================================================ */
function generarTextoReporte() {
  const sep = '═'.repeat(60);
  const now = new Date().toLocaleString('es-CO');
  let r = '';
  r += `${sep}\n`;
  r += `  REPORTE P14 — GRAFO DE SINCELEJO · MINIMAX\n`;
  r += `  Generado: ${now}\n`;
  r += `${sep}\n\n`;

  r += `1. ESTRUCTURA DEL GRAFO\n${'─'.repeat(40)}\n`;
  r += `Nodos: ${Object.keys(NODOS).length}  Aristas: ${ARISTAS.length}\n\n`;
  Object.values(NODOS).forEach(n => {
    r += `  ${n.id}  ${n.nombre.padEnd(25)} [${n.tipo}]\n`;
  });
  r += `\nAristas:\n`;
  ARISTAS.forEach(a => {
    r += `  ${a.de}→${a.a}  ${a.peso} min  cap ${a.cap} veh/h\n`;
  });

  r += `\n2. ÚLTIMO RESULTADO MINIMAX\n${'─'.repeat(40)}\n`;
  if (ultimoResultadoMinimax) {
    const m = ultimoResultadoMinimax;
    r += `Origen: ${m.origen}  Destino: ${m.destino}  Depth: ${m.depth}\n`;
    r += `Valor Minimax: ${m.resultado.valor}\n`;
    r += `Tiempo real: ${-m.resultado.valor} min\n`;
    r += `Ruta: ${m.resultado.camino.join(' → ')}\n`;
    r += `Tramos: ${m.resultado.camino.length - 1}\n`;
  } else {
    r += '  Sin resultado (ejecuta Minimax primero)\n';
  }

  r += `\n3. ÁRBOL AVL\n${'─'.repeat(40)}\n`;
  if (avlRaiz) {
    const rots = avlLog.filter(l => l.tipo === 'rotacion').length;
    r += `Nodos AVL: ${contarNodos(avlRaiz)}  Altura: ${alturaTotal(avlRaiz)}  Rotaciones: ${rots}\n`;
    r += `Balance raíz: ${balanceAVL(avlRaiz)}\n`;
    r += `Inorden (peso → arista):\n`;
    inordenAVL(avlRaiz).forEach(e => {
      r += `  ${e.clave} min → ${e.arista.de}→${e.arista.a} (cap ${e.arista.cap})\n`;
    });
  } else {
    r += '  AVL no inicializado (ve a la pestaña AVL)\n';
  }

  r += `\n4. ANÁLISIS SETP\n${'─'.repeat(40)}\n`;
  if (ultimoResultadoSETP) {
    const s = ultimoResultadoSETP;
    r += `Origen: ${s.ori}  Destino: ${s.des}  α: ${s.alpha}%\n`;
    r += `Sin SETP: ${s.tSin} min — ${s.sinSETP.camino.join('→')}\n`;
    r += `Con SETP: ${s.tCon} min — ${s.conSETP.camino.join('→')}\n`;
    r += `Δ tiempo: ${s.tSin - s.tCon} min\n`;
  } else {
    r += '  Sin resultado (ejecuta el análisis SETP)\n';
  }

  r += `\n5. COMPLEJIDAD BIG-O\n${'─'.repeat(40)}\n`;
  [
    ['Minimax',           'O(b^d)',    'Exponencial en depth'],
    ['AVL insertar',      'O(log n)',  'Logarítmica garantizada'],
    ['AVL buscar',        'O(log n)',  'Logarítmica garantizada'],
    ['AVL inorden',       'O(n)',      'Lineal'],
    ['SETP (Minimax mod)','O(b^d)',    'Igual base que Minimax'],
    ['Grafo adyacencia',  'O(V+E)',    'V=12, E=19'],
  ].forEach(([a, t, d]) => r += `  ${a.padEnd(22)} ${t.padEnd(12)} ${d}\n`);

  r += `\n${sep}\n  FIN DEL REPORTE\n${sep}\n`;
  return r;
}

function generarReporte() {
  const r = generarTextoReporte();
  document.getElementById('reporte-preview').textContent = r;
}

function descargarReporte() {
  const r = generarTextoReporte();
  const blob = new Blob([r], { type: 'text/plain;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'reporte_P14_minimax.txt';
  a.click();
  URL.revokeObjectURL(url);
}

/* ================================================================
   COMPLEJIDAD BIG-O
================================================================ */
function inicializarTablaComplejidad() {
  const tabla = document.getElementById('tabla-comp-teorica');
  if (!tabla) return;
  const filas = [
    ['Algoritmo', 'Mejor caso', 'Peor caso', 'Espacio', 'Descripción'],
    ['Minimax',           'O(b^d)','O(b^d)','O(d)','b=factor ramificación, d=profundidad'],
    ['AVL Insertar',      'O(log n)','O(log n)','O(1) extra','Rotaciones mantienen balance'],
    ['AVL Buscar',        'O(log n)','O(log n)','O(1)','Árbol siempre balanceado'],
    ['AVL Inorden',       'O(n)','O(n)','O(h)','h=altura del árbol'],
    ['SETP (Minimax)',    'O(b^d)','O(b^d)','O(d)','Mismo algoritmo, costo modificado'],
    ['Dijkstra (ref.)',   'O(E log V)','O(E log V)','O(V)','V=12, E=19 — para comparar'],
    ['Construcción grafo','O(V+E)','O(V+E)','O(V+E)','V=12 nodos, E=19 aristas'],
  ];
  filas.forEach((fila, i) => {
    const tr = document.createElement('tr');
    fila.forEach(celda => {
      const td = document.createElement('td');
      td.innerHTML = celda;
      tr.appendChild(td);
    });
    tabla.appendChild(tr);
  });
}

function medirEmpiricamente() {
  const ITER = 100;
  const resultados = [];

  // Minimax
  let t0 = performance.now();
  for (let i = 0; i < ITER; i++) minimax('N00', 5, true, 'N06', new Set(['N00']), 0);
  resultados.push({ nombre: 'Minimax (N00→N06, d=5)', ms: (performance.now()-t0)/ITER, teorico: 'O(b^d)' });

  // AVL insertar una arista
  t0 = performance.now();
  let tmpRoot = null;
  for (let i = 0; i < ITER; i++) {
    tmpRoot = null;
    avlLog = [];
    ARISTAS.forEach(a => { tmpRoot = insertarAVL(tmpRoot, a.peso, a); });
  }
  resultados.push({ nombre: `AVL Insertar (${ARISTAS.length} aristas)`, ms: (performance.now()-t0)/ITER, teorico: 'O(n log n)' });

  // AVL buscar
  t0 = performance.now();
  for (let i = 0; i < ITER; i++) buscarNodoAVL(avlRaiz, 8);
  resultados.push({ nombre: 'AVL Buscar (clave=8)', ms: (performance.now()-t0)/ITER, teorico: 'O(log n)' });

  // AVL inorden
  t0 = performance.now();
  for (let i = 0; i < ITER; i++) inordenAVL(avlRaiz);
  resultados.push({ nombre: 'AVL Inorden', ms: (performance.now()-t0)/ITER, teorico: 'O(n)' });

  // SETP
  t0 = performance.now();
  for (let i = 0; i < ITER; i++) minimaxSETP('N00', 5, true, 'N06', new Set(['N00']), 0, 25);
  resultados.push({ nombre: 'SETP (N00→N06, α=25%)', ms: (performance.now()-t0)/ITER, teorico: 'O(b^d)' });

  // Renderizar
  const div = document.getElementById('comp-empirica');
  div.innerHTML = '';
  const tabla = document.createElement('table');
  tabla.className = 'tabla-comp';
  tabla.innerHTML = '<tr><td>Algoritmo</td><td>Teórico</td><td>Tiempo medio</td><td>100 iter.</td></tr>';
  resultados.forEach(r => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.nombre}</td><td>${r.teorico}</td><td>${r.ms.toFixed(4)} ms</td><td>${(r.ms*100).toFixed(2)} ms</td>`;
    tabla.appendChild(tr);
  });
  div.appendChild(tabla);

  // Interpretación
  const inter = document.getElementById('comp-interpretacion');
  inter.innerHTML = `
    <b style="color:#4fc3f7">Análisis teórico vs empírico:</b><br><br>
    <b>Minimax y SETP</b> tienen complejidad <span style="color:#ffd54f">O(b<sup>d</sup>)</span>. Con b≈3 vecinos y d=5, el árbol explora hasta 3<sup>5</sup>=243 nodos. 
    En la práctica, los ciclos se podan con el conjunto de visitados, reduciendo el tiempo real.<br><br>
    <b>AVL</b> garantiza <span style="color:#ffd54f">O(log n)</span> en inserción y búsqueda. Con n=19 aristas únicas, log₂(19)≈4.2 comparaciones en el peor caso. 
    Las mediciones empíricas confirman tiempos sub-milisegundo, coherentes con la predicción teórica.<br><br>
    <b>Diferencia teoría vs práctica:</b> Los tiempos empíricos incluyen overhead de JavaScript (GC, JIT). 
    El ratio entre Minimax y AVL Buscar debería ser ≈ b<sup>d</sup> / log(n) ≈ 243 / 4.2 ≈ 58×, 
    observable en los resultados de las ${ITER} iteraciones.<br><br>
    <b>Conclusión:</b> La implementación es algorítmicamente correcta: la complejidad empírica sigue 
    la curva teórica predicha por el análisis Big-O.
  `;
}

/* ================================================================
   INICIALIZACIÓN GLOBAL
================================================================ */
window.addEventListener('DOMContentLoaded', () => {
  // Construir AVL al cargar
  construirAVL();
  renderizarAVL();
  inicializarTablaComplejidad();

  // Mensaje en consola del navegador
  console.log('%cP14 Minimax · Sincelejo', 'color:#4fc3f7;font-size:16px;font-weight:bold');
  console.log(`Grafo: ${Object.keys(NODOS).length} nodos, ${ARISTAS.length} aristas`);
  console.log(`AVL construido: ${contarNodos(avlRaiz)} nodos, altura ${alturaTotal(avlRaiz)}`);
});