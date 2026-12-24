// =========================================================================================
// menu-dia.js — pestaña "2.2. Menú": menú ES + EN sin precios (entrantes, segundo, postre…) para imprimir en A4.
// Distinto del Menú Especial (menu-especial.js). Común a todos los editores.
//   - Se guarda en <web>/menus.json (GitHub): { formato: 1, logos: [{id, nombre, datos}], menus: [ … ] }, uno por línea,
//     por fecha de creación. Los logos cargados del PC van dentro como imagen webp pequeña (data URL).
//     Al guardar se relee el archivo y se toca SOLO ese menú (otro dispositivo puede haber guardado otro).
//     publicar.ps1 / Publicar.cs protegen menus.json (no se borra al publicar).
//   - ◀ ▶ (y teclas ← → Inicio Fin) entre los menús guardados.
//   - 🌐 Corregir y traducir: UNA llamada a Gemini (PROMPTS.menuDia) solo con lo que falta (sin inglés, o con el español
//     cambiado: «trad» = español al que corresponde el inglés). ↻ Traducir todo otra vez = todos los platos.
//   - Un plato que ya salió en otro menú guardado se rellena solo (español, inglés y, si no tiene, alérgenos).
//   - Con los alérgenos a la vista, un aviso pide que estén confirmados por cocina (al marcar la casilla y al imprimir;
//     no se repite si no cambian los platos ni sus alérgenos: «alergenosOk»).
//   - Hoja: marco con una forma inclinada detrás, centrado y SIEMPRE de 180 x 278 mm: con pocos platos se reparte el
//     espacio; si no cabe, baja la letra (hasta el 60 %).
//     El aviso de alérgenos del pie sale siempre y nunca se reduce.
// =========================================================================================
(function () {
    'use strict';
    window.APP_VERSIONS = window.APP_VERSIONS || {};
    window.APP_VERSIONS.menuDia = '1.7.1'; // 24 dic: los menús nuevos salen con «Segundos» y «Postres» en plural. 1.7.0: lo que va entre paréntesis en los platos sale más pequeño (75 %, ajustable), recuadro más grande (180 x 278 mm) y animación al traducir. 1.6.0: al pulsar un color sale una ventanita con los ya usados en el menú (y dónde), para repetirlo con un clic. 1.5.0: adornos a los lados de los títulos de sección (8 a elegir o ninguno, con su color). 1.4.0: logos cargados del PC (se guardan para otros menús), con tamaño y posición; las bebidas incluidas dicen que es una. 1.3.0: logo arriba, el del Menú Especial, con casilla para quitarlo. 1.2.0: precio (casilla, sin él de serie) y línea de bebida («Bebida no incluida» de serie, editable). 1.1.0: solo se traduce lo que falta, colores a elegir (marrón de serie), subrayar secciones, recuadro de tamaño fijo, platos repetidos se rellenan solos y confirmación de alérgenos por cocina. 1.0.0: nuevo: menú ES/EN sin precios, guardado por día y hora, con alérgenos, traducción de golpe y hoja A4

    const S = window.EDITOR_SITIO || null;
    const $ = (id) => document.getElementById(id);
    const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const copia = (o) => JSON.parse(JSON.stringify(o));
    const FUENTES = ['Montserrat', 'Georgia', 'Playfair Display', 'Lora', 'Arial'];
    const FUENTES_GOOGLE = ['Montserrat', 'Playfair Display', 'Lora'];
    const LIMITES = { tamTitulo: [20, 60, 34], tamSeccion: [12, 32, 18], tamPlato: [10, 26, 15], tamPar: [50, 100, 75] };   // mínimo, máximo, de serie (pt)
    const MARRON = '#7b3f12', VERDE = '#2e7d4f';
    const COLORES = {   // campo: [de serie, etiqueta]
        colorTituloEs: [MARRON, 'Título ES'], colorTituloEn: [VERDE, 'Título EN'], colorSeccionEs: [MARRON, 'Secciones ES'],
        colorSeccionEn: [VERDE, 'Secciones EN'], colorBorde: [VERDE, 'Borde'], colorDeco: [MARRON, 'Adornos'], colorForma: [MARRON, 'Fondo inclinado']
    };
    const color = (campo, v) => /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : COLORES[campo][0];
    const BEBIDAS = [   // la primera, de serie
        ['Bebida no incluida', 'Drinks not included'],
        ['1 agua incluida (con o sin gas)', '1 water included (still or sparkling)'],
        ['1 agua y 1 copa de vino incluidas', '1 water and 1 glass of wine included'],
        ['1 bebida incluida', '1 drink included']
    ];
    // Las frases de la 1.2.0 no decían cuántas: los menús guardados con ellas pasan a la nueva.
    const BEBIDAS_ANTES = { 'Agua incluida (con o sin gas)': 1, 'Agua y copa de vino incluidas': 2, 'Bebida incluida': 3 };
    const bebidaDe = (b) => { const f = BEBIDAS[b ? BEBIDAS_ANTES[txt(b.es).trim()] : 0]; return f ? { es: f[0], en: f[1], trad: f[0] } : null; };
    // Adornos de los títulos de sección: dibujos propios, el de la DERECHA (viewBox 0 0 120 24, x=0 junto al texto); el
    // izquierdo es su espejo. Trazo del color elegido; class="r" = relleno. El primero, de serie.
    const DECOS = {
        rama: ['Rama', '<path stroke-width="1.3" d="M3 13C18 5 32 6 46 12S76 20 92 13C99 10 105 6 111 8C116 10 114 16 110 15C107 14.3 108 11.5 110 11.7"/><path class="r" transform="translate(17 7.8) rotate(-48)" d="M0 0C2.7 -3.2 6.8 -2.7 9 0C6.8 2.7 2.7 3.2 0 0Z"/><path class="r" transform="translate(25 7.3) rotate(42)" d="M0 0C2.7 -3.2 6.8 -2.7 9 0C6.8 2.7 2.7 3.2 0 0Z"/><path class="r" transform="translate(40 9.7) rotate(-38)" d="M0 0C2.7 -3.2 6.8 -2.7 9 0C6.8 2.7 2.7 3.2 0 0Z"/><path class="r" transform="translate(50 13.6) rotate(58)" d="M0 0C2.7 -3.2 6.8 -2.7 9 0C6.8 2.7 2.7 3.2 0 0Z"/><path class="r" transform="translate(63 16.7) rotate(-42)" d="M0 0C2.7 -3.2 6.8 -2.7 9 0C6.8 2.7 2.7 3.2 0 0Z"/><path class="r" transform="translate(74 17) rotate(38)" d="M0 0C2.4 -2.9 6 -2.4 8 0C6 2.4 2.4 2.9 0 0Z"/><path class="r" transform="translate(85 15.6) rotate(-52)" d="M0 0C2.4 -2.9 6 -2.4 8 0C6 2.4 2.4 2.9 0 0Z"/><circle class="r" cx="33" cy="2.5" r="1.2"/><circle class="r" cx="58" cy="22" r="1.2"/><circle class="r" cx="80" cy="7.5" r="1.2"/>'],
        voluta: ['Voluta', '<path stroke-width="1.5" d="M12 11.5C12.5 9 8.5 8.6 8 11.7C7.5 16 14.5 17 17 11.5C20 4.5 32 3.5 42 9C56 17 74 18 88 12"/><path class="r" d="M42 8.3C57 16 74 17 88 11.5C97 8 106 7.5 117 9.5C106 9 98 10 89 13C74 18.5 56 18 42 9.7Z"/><path stroke-width="1.2" d="M50 12C56 5 66 4 70 8C72 11 67 13 66 9.8"/>'],
        trenza: ['Trenza', '<path stroke-width="1.5" d="M4 12C14 1 26 1 36 12S58 23 68 12S86 4 94 12"/><path stroke-width="1.5" d="M4 12C14 23 26 23 36 12S58 1 68 12S86 20 94 12"/><circle class="r" cx="100" cy="12" r="1.6"/><circle class="r" cx="106.5" cy="12" r="1.2"/><circle class="r" cx="112" cy="12" r="0.8"/>'],
        rombo: ['Rombo', '<path class="r" d="M4 12L10 6.5L16 12L10 17.5Z"/><circle class="r" cx="21.5" cy="12" r="1.5"/><path class="r" d="M27 11.1L117 11.8V12.2L27 12.9Z"/><path class="r" d="M66 12L71 8.8L76 12L71 15.2Z"/>'],
        lazo: ['Lazo', '<path stroke-width="1.5" d="M4 12C24 12 40 12 62 12C82 12 98 2 108 5C117 8 113 17 104 17C94 17 88 6 74 6C64 6 62 12 62 12"/><circle class="r" cx="4" cy="12" r="2"/>'],
        corazon: ['Corazón', '<path stroke-width="1.3" d="M4 12H52"/><path stroke-width="1.4" d="M64 12C64 6 55 4 54 9C53 14 60 17 64 20C68 17 75 14 74 9C73 4 64 6 64 12"/><path stroke-width="1.3" d="M76 12H104"/><circle class="r" cx="109" cy="12" r="1.7"/><circle class="r" cx="114.5" cy="12" r="1"/>'],
        olas: ['Olas', '<path stroke-width="1.4" d="M4 14C10 4 20 4 22 11C23 15 17 16 17 12M22 14C28 4 38 4 40 11C41 15 35 16 35 12M40 14C46 4 56 4 58 11C59 15 53 16 53 12M58 14C64 4 74 4 76 11C77 15 71 16 71 12"/><path class="r" d="M76 11C88 17 102 14 117 11C102 16 86 19 75.5 12.5Z"/>'],
        espiga: ['Espiga', '<path stroke-width="1.2" d="M4 12H100"/><path class="r" transform="translate(14 12) rotate(-35)" d="M0 0C3 -3.6 7.5 -3 10 0C7.5 3 3 3.6 0 0Z"/><path class="r" transform="translate(14 12) rotate(35)" d="M0 0C3 -3.6 7.5 -3 10 0C7.5 3 3 3.6 0 0Z"/><path class="r" transform="translate(26 12) rotate(-35)" d="M0 0C2.8 -3.4 7.1 -2.8 9.4 0C7.1 2.8 2.8 3.4 0 0Z"/><path class="r" transform="translate(26 12) rotate(35)" d="M0 0C2.8 -3.4 7.1 -2.8 9.4 0C7.1 2.8 2.8 3.4 0 0Z"/><path class="r" transform="translate(38 12) rotate(-35)" d="M0 0C2.6 -3.2 6.6 -2.6 8.8 0C6.6 2.6 2.6 3.2 0 0Z"/><path class="r" transform="translate(38 12) rotate(35)" d="M0 0C2.6 -3.2 6.6 -2.6 8.8 0C6.6 2.6 2.6 3.2 0 0Z"/><path class="r" transform="translate(50 12) rotate(-35)" d="M0 0C2.5 -3 6.1 -2.5 8.2 0C6.1 2.5 2.5 3 0 0Z"/><path class="r" transform="translate(50 12) rotate(35)" d="M0 0C2.5 -3 6.1 -2.5 8.2 0C6.1 2.5 2.5 3 0 0Z"/><path class="r" transform="translate(62 12) rotate(-35)" d="M0 0C2.3 -2.7 5.7 -2.3 7.6 0C5.7 2.3 2.3 2.7 0 0Z"/><path class="r" transform="translate(62 12) rotate(35)" d="M0 0C2.3 -2.7 5.7 -2.3 7.6 0C5.7 2.3 2.3 2.7 0 0Z"/><path class="r" transform="translate(74 12) rotate(-35)" d="M0 0C2.1 -2.5 5.3 -2.1 7 0C5.3 2.1 2.1 2.5 0 0Z"/><path class="r" transform="translate(74 12) rotate(35)" d="M0 0C2.1 -2.5 5.3 -2.1 7 0C5.3 2.1 2.1 2.5 0 0Z"/><path class="r" transform="translate(86 12) rotate(-35)" d="M0 0C1.9 -2.3 4.8 -1.9 6.4 0C4.8 1.9 1.9 2.3 0 0Z"/><path class="r" transform="translate(86 12) rotate(35)" d="M0 0C1.9 -2.3 4.8 -1.9 6.4 0C4.8 1.9 1.9 2.3 0 0Z"/><path class="r" transform="translate(99 12) rotate(0)" d="M0 0C4.2 -5 10.5 -4.2 14 0C10.5 4.2 4.2 5 0 0Z"/>']
    };
    const svgDeco = (d, cl) => '<svg class="mdh-deco ' + (cl || '') + '" viewBox="0 0 120 24" aria-hidden="true">' + DECOS[d][1] + '</svg>';
    const TAM_LOGO = [40, 250, 100], POS_LOGO = { izq: 'Izquierda', centro: 'Centro', der: 'Derecha' };
    const CAMPOS_ESTILO = ['verLogo', 'logo', 'logoTam', 'logoPos', 'deco', 'verPrecio', 'precio', 'verBebida', 'bebida', 'verAlergenos', 'subrayarSecciones', 'fuente', 'tamTitulo', 'tamSeccion', 'tamPlato', 'tamPar'].concat(Object.keys(COLORES));
    const RUTA_ICONOS = () => (typeof PATH_ALERGENOS !== 'undefined' ? PATH_ALERGENOS : 'imagenes/alergenos/');

    const estado = { lista: [], logos: [], pos: -1, menu: null, sucio: false, leido: 0, ocupado: '', error: '', k: 1, cabe: true };
    const abiertos = new Set();    // platos con la rejilla de alérgenos desplegada

    // ---------- datos ----------
    let cuenta = 0;
    const nuevoId = (pref) => pref + Date.now().toString(36) + (cuenta++).toString(36) + Math.random().toString(36).slice(2, 5);
    const txt = (v, def) => typeof v === 'string' ? v : (def || '');
    function tam(campo, v) { const l = LIMITES[campo], n = Number(v); return n >= l[0] && n <= l[1] ? n : l[2]; }
    function normalizar(m) {
        m = m || {};
        const t = m.titulo || {};
        const colores = {};
        Object.keys(COLORES).forEach(c => { colores[c] = color(c, m[c]); });
        // Sin «trad» (menús de la 1.0.0 y los títulos de serie): el inglés que haya se da por bueno.
        const trad = (x) => typeof x.trad === 'string' ? x.trad : txt(x.en).trim() ? txt(x.es).trim() : '';
        return Object.assign({
            id: txt(m.id) || nuevoId('m'),
            creado: txt(m.creado) || new Date().toISOString(),
            cambiado: txt(m.cambiado) || txt(m.creado) || new Date().toISOString(),
            titulo: { es: txt(t.es, 'Menú'), en: txt(t.en, 'Menu') },
            verAlergenos: m.verAlergenos !== false, subrayarSecciones: m.subrayarSecciones === true,
            fuente: FUENTES.includes(m.fuente) ? m.fuente : FUENTES[0],
            tamTitulo: tam('tamTitulo', m.tamTitulo), tamSeccion: tam('tamSeccion', m.tamSeccion), tamPlato: tam('tamPlato', m.tamPlato), tamPar: tam('tamPar', m.tamPar),
            deco: m.deco === 'no' || Object.keys(DECOS).includes(m.deco) ? m.deco : Object.keys(DECOS)[0],
            verLogo: m.verLogo !== false, logo: txt(m.logo), logoPos: POS_LOGO[m.logoPos] ? m.logoPos : 'centro',
            logoTam: m.logoTam >= TAM_LOGO[0] && m.logoTam <= TAM_LOGO[1] ? Number(m.logoTam) : TAM_LOGO[2],
            verPrecio: m.verPrecio === true, precio: txt(m.precio), verBebida: m.verBebida !== false,
            bebida: bebidaDe(m.bebida) || { es: txt(m.bebida.es), en: txt(m.bebida.en), trad: trad(m.bebida) },
            alergenosOk: { firma: txt((m.alergenosOk || {}).firma), fecha: txt((m.alergenosOk || {}).fecha) },
            secciones: (Array.isArray(m.secciones) ? m.secciones : []).map(s => ({
                id: txt(s.id) || nuevoId('s'), es: txt(s.es), en: txt(s.en), trad: trad(s),
                platos: (Array.isArray(s.platos) ? s.platos : []).map(p => ({
                    id: txt(p.id) || nuevoId('p'), es: txt(p.es), en: txt(p.en), trad: trad(p),
                    alergenos: (Array.isArray(p.alergenos) ? p.alergenos : []).filter(a => typeof a === 'string')
                }))
            }))
        }, colores);
    }
    // «25», «25,5», «25.50 €» -> «25 €», «25,50 €»; '' si no es un precio.
    function precioTxt(v) {
        let t = String(v).replace(/[€\s]/g, '');
        if (/^\d{1,3}(\.\d{3})+,\d{1,2}$/.test(t)) t = t.replace(/\./g, '');
        t = t.replace(',', '.');
        if (!/^\d+(\.\d{1,2})?$/.test(t) || !(Number(t) > 0)) return '';
        return Number(t).toFixed(2).replace(/\.00$/, '').replace('.', ',') + ' €';
    }
    // ¿Falta traducir? Sin inglés, o el español ya no es el que se tradujo.
    const cambiado = (x) => !!(x.es.trim() && x.en.trim() && x.es.trim() !== x.trad.trim());
    const pendiente = (x) => !!x.es.trim() && (!x.en.trim() || cambiado(x));
    // ---------- platos de otros menús (rellenar solo) ----------
    const clave = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
    function conocidos() {   // de más viejo a más nuevo: gana el último
        const mapa = new Map();
        estado.lista.forEach(m => m.secciones.forEach(s => s.platos.forEach(p => { if (p.es.trim() && p.en.trim() && !cambiado(p)) mapa.set(clave(p.es), p); })));
        return mapa;
    }
    function rellenar(p, ep) {   // solo si le falta el inglés (o ya no corresponde): nunca pisa lo que está bien
        const c = p.es.trim() && pendiente(p) && conocidos().get(clave(p.es));
        if (!c) return false;
        p.es = c.es; p.en = c.en; p.trad = c.es.trim();
        if (!p.alergenos.length) p.alergenos = c.alergenos.slice();
        // Sin repintar el formulario (se perdería el foco o el clic que se está haciendo)
        ep.querySelector('[data-campo="es"]').value = p.es;
        ep.querySelector('[data-campo="en"]').value = p.en;
        ep.classList.remove('md-revisar');
        ep.querySelector('[data-ac="alergenos"]').textContent = '⚠ Alérgenos (' + p.alergenos.length + ')';
        ep.querySelectorAll('[data-cod]').forEach(x => x.classList.toggle('selected', p.alergenos.includes(x.dataset.cod)));
        return true;
    }

    // ---------- alérgenos confirmados por cocina ----------
    const platosDe = (m) => [].concat(...m.secciones.map(s => s.platos.filter(conTexto)));
    const firma = (m) => platosDe(m).map(p => clave(p.es || p.en) + ':' + p.alergenos.slice().sort().join(',')).sort().join('|');
    const confirmado = (m) => m.alergenosOk.firma === firma(m);
    async function confirmarCocina(m) {
        if (!hayPlatos(m) || confirmado(m)) return true;
        const f = firma(m), lista = platosDe(m).map(p => '· ' + (p.es || p.en).trim() + ': ' + (p.alergenos.join(', ') || 'NINGUNO marcado'));
        const si = await preguntar('⚠ ALÉRGENOS\n\n¿Ha confirmado COCINA expresamente los alérgenos de todos los platos de este menú?' +
            '\n\n' + lista.join('\n'), 'Sí, confirmados por cocina', 'Todavía no');
        if (!si || firma(m) !== f) return false;
        m.alergenosOk = { firma: f, fecha: new Date().toISOString() };
        return true;
    }
    function listaTraducir(m, todo) {
        const lista = [];
        m.secciones.forEach(s => {
            const platos = s.platos.filter(p => p.es.trim());
            if (platos.length && s.es.trim() && (todo || pendiente(s))) lista.push({ id: s.id, es: s.es.trim(), seccion: true });
            platos.forEach(p => { if (todo || pendiente(p)) lista.push({ id: p.id, es: p.es.trim() }); });
        });
        if (m.verBebida && pendiente(m.bebida)) lista.push({ id: 'bebida', es: m.bebida.es.trim() });   // solo si se ha escrito otra frase
        return lista;
    }
    const platoVacio = () => ({ id: nuevoId('p'), es: '', en: '', trad: '', alergenos: [] });
    function menuNuevo() {   // con la letra y los colores del menú que se estaba viendo
        const estilo = {};
        if (estado.menu) CAMPOS_ESTILO.forEach(c => { estilo[c] = estado.menu[c]; });
        const sec = (es, en) => ({ es, en, platos: [platoVacio(), platoVacio(), platoVacio()] });
        return normalizar(Object.assign(estilo, { secciones: [sec('Entrantes', 'Starters'), sec('Segundos', 'Main courses'), sec('Postres', 'Desserts')] }));
    }
    const conTexto = (p) => !!(p.es.trim() || p.en.trim());
    const hayPlatos = (m) => m.secciones.some(s => s.platos.some(conTexto));

    // ---------- GitHub ----------
    const ARCHIVO = S ? S.ruta.slice(0, S.ruta.lastIndexOf('/') + 1) + 'menus.json' : '';
    const RUTA = '/contents/' + ARCHIVO.split('/').map(encodeURIComponent).join('/');
    async function api(ruta, op) {
        op = op || {};
        let token = '';
        try { token = sessionStorage.getItem(S.claveToken) || localStorage.getItem(S.claveToken) || ''; } catch (e) { }
        const r = await fetch('https://api.github.com/repos/' + S.repo + ruta, Object.assign({ cache: 'no-store' }, op, {
            headers: Object.assign({ Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' }, op.headers || {})
        }));
        if (r.status === 401 && window.AccesoEditor) window.AccesoEditor.caducado();
        return r;
    }
    function b64a(t) { const b = new TextEncoder().encode(t); let s = ''; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s); }
    function deB64(t) { return new TextDecoder().decode(Uint8Array.from(atob(String(t).replace(/\s/g, '')), c => c.charCodeAt(0))); }
    async function leer() {
        let r = await api(RUTA);
        if (r.status === 404) return { datos: { formato: 1, logos: [], menus: [] }, sha: null };
        if (!r.ok) throw new Error('GitHub HTTP ' + r.status);
        const j = await r.json();
        let t = j.content ? deB64(j.content) : '';
        if (!t) {   // archivos de más de 1 MB: GitHub no manda "content"
            r = await api(RUTA, { headers: { Accept: 'application/vnd.github.raw' } });
            if (!r.ok) throw new Error('GitHub HTTP ' + r.status);
            t = await r.text();
        }
        // Si no se entiende, error: nunca se trata como vacío (al guardar se perderían los menús).
        let d; try { d = JSON.parse(t); } catch (e) { throw new Error('menus.json no se puede leer'); }
        if (!d || !Array.isArray(d.menus)) throw new Error('menus.json no se puede leer');
        d.logos = (Array.isArray(d.logos) ? d.logos : []).filter(l => l && txt(l.id) && /^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(l.datos))
            .map(l => ({ id: l.id, nombre: txt(l.nombre, 'Logo'), datos: l.datos }));
        d.menus = d.menus.map(normalizar).sort((a, b) => a.creado < b.creado ? -1 : a.creado > b.creado ? 1 : 0);
        return { datos: d, sha: j.sha };
    }
    async function escribir(mensaje, cambiar) {
        for (let intento = 0; intento < 3; intento++) {
            const { datos, sha } = await leer();
            if (cambiar(datos) !== false) {
                const filas = (l) => '[' + (l.length ? '\n' + l.map(m => '    ' + JSON.stringify(m)).join(',\n') + '\n  ' : '') + ']';
                const texto = '{\n  "formato": 1,\n  "logos": ' + filas(datos.logos) + ',\n  "menus": ' + filas(datos.menus) + '\n}\n';
                const cuerpo = { message: mensaje, content: b64a(texto) };
                if (sha) cuerpo.sha = sha;
                const r = await api(RUTA, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) });
                if (r.status === 409 || r.status === 422) continue;   // alguien guardó a la vez: releer y repetir
                if (!r.ok) throw new Error('GitHub HTTP ' + r.status);
            }
            estado.lista = datos.menus; estado.logos = datos.logos; estado.leido = Date.now(); estado.error = '';
            return;
        }
        throw new Error('GitHub está ocupado: vuelve a probar');
    }
    function guardarMenu(menu) {
        return escribir('Editor: menú del ' + fechaTxt(menu.creado), d => {
            const i = d.menus.findIndex(x => x.id === menu.id);
            if (i >= 0) d.menus[i] = menu; else d.menus.push(menu);
        });
    }
    function eliminarMenu(menu) {
        return escribir('Editor: eliminar menú del ' + fechaTxt(menu.creado), d => {
            const i = d.menus.findIndex(x => x.id === menu.id);
            if (i < 0) return false;
            d.menus.splice(i, 1);
        });
    }
    function fechaTxt(iso) {
        const d = new Date(iso);
        return d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) + ' · ' +
            d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    }

    // ---------- hoja A4 (la misma para la vista previa y para imprimir) ----------
    const CSS_HOJA = `
.mdh-hoja, .mdh-hoja * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.mdh-hoja { width: 210mm; height: 296.5mm; background: #fff; overflow: hidden; display: flex; align-items: center; justify-content: center; color: #222; }
.mdh-marco { width: 180mm; height: 278mm; position: relative; flex: none; }
.mdh-naranja { position: absolute; inset: 0; background: var(--c-forma); border-radius: 6mm; transform: rotate(-2.5deg); }
.mdh-caja { position: relative; height: 100%; display: flex; flex-direction: column; background: #fff; border: 0.8mm solid var(--c-borde); border-radius: 6mm; text-align: center; padding: calc(9mm * var(--k)) 10mm calc(6mm * var(--k)); }
.mdh-cuerpo { flex: 1 0 auto; display: flex; flex-direction: column; justify-content: space-evenly; }
.mdh-medir .mdh-marco, .mdh-medir .mdh-caja { height: auto; }
.mdh-titulo .mdh-es { color: var(--c-tit-es); } .mdh-titulo .mdh-en { color: var(--c-tit-en); }
.mdh-seccion-titulo .mdh-es { color: var(--c-sec-es); } .mdh-seccion-titulo .mdh-en { color: var(--c-sec-en); }
.mdh-subrayar .mdh-seccion-titulo .mdh-es, .mdh-subrayar .mdh-seccion-titulo .mdh-en { text-decoration: underline; text-decoration-thickness: 0.06em; text-underline-offset: 0.18em; }
.mdh-barra { color: #999; font-weight: 400; }
.mdh-logo { display: flex; flex-direction: column; align-items: center; margin-bottom: calc(4mm * var(--k)); line-height: 1.1; font-family: Georgia, 'Times New Roman', serif; }
.mdh-logo.mdh-izq { align-self: flex-start; } .mdh-logo.mdh-der { align-self: flex-end; } .mdh-logo.mdh-centro { align-self: center; }
.mdh-logo img { height: calc(var(--k) * var(--lz) * 12mm); max-width: 136mm; object-fit: contain; } .mdh-logo.mdh-marca img { height: calc(var(--k) * var(--lz) * 20mm); }
.mdh-rn { font-size: calc(var(--k) * var(--lz) * 13pt); font-weight: 700; letter-spacing: 0.03em; margin-top: calc(0.8mm * var(--k)); color: #222; }
.mdh-rn2 { font-size: calc(var(--k) * var(--lz) * 9pt); letter-spacing: 0.1em; color: #555; }
.mdh-titulo { font-size: calc(var(--k) * var(--titulo) * 1pt); font-weight: 700; line-height: 1.15; margin-bottom: calc(6mm * var(--k)); }
.mdh-seccion { margin-top: calc(7mm * var(--k)); }
.mdh-deco { flex: 0 1 calc(var(--k) * 32mm); min-width: 0; height: calc(var(--k) * 6.4mm); overflow: visible; color: var(--c-deco); fill: none; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; }
.mdh-deco .r { fill: currentColor; stroke: none; } .mdh-deco.mdh-esp { transform: scaleX(-1); }
.mdh-seccion-titulo.mdh-condeco { display: flex; align-items: center; justify-content: center; gap: calc(var(--k) * 4mm); }
.mdh-seccion-titulo { font-size: calc(var(--k) * var(--seccion) * 1pt); font-weight: 700; line-height: 1.2; margin-bottom: calc(3mm * var(--k)); }
.mdh-plato { margin: calc(3mm * var(--k)) 0; line-height: 1.25; overflow-wrap: anywhere; }
.mdh-par { font-size: calc(var(--par) * 1%); }
.mdh-plato-es { font-size: calc(var(--k) * var(--plato) * 1pt); font-weight: 700; }
.mdh-plato-en { font-size: calc(var(--k) * var(--plato) * 0.88pt); font-weight: 400; color: #444; }
.mdh-alergenos { display: flex; justify-content: center; flex-wrap: wrap; gap: 1mm; margin-top: 0.8mm; }
.mdh-alergenos img { width: 5.5mm; height: 5.5mm; object-fit: contain; }
.mdh-cod { font-size: 7pt; line-height: 1.2; border: 1px solid #999; border-radius: 1mm; padding: 0.4mm 1mm; color: #444; }
.mdh-precio { font-size: calc(var(--k) * var(--titulo) * 0.75pt); font-weight: 700; line-height: 1.2; margin-top: calc(5mm * var(--k)); color: var(--c-tit-es); }
.mdh-bebida { font-size: calc(var(--k) * 11pt); line-height: 1.3; margin-top: calc(2mm * var(--k)); color: #444; }
.mdh-beb-es { font-weight: 700; color: #222; }
.mdh-pie { margin: calc(5mm * var(--k)) -7mm 0; font-size: 9pt; line-height: 1.35; color: #555; }
`;
    function bilingue(es, en) {
        es = es.trim(); en = en.trim();
        if (!es) return en ? '<span class="mdh-en">' + esc(en) + '</span>' : '';
        return '<span class="mdh-es">' + esc(es) + '</span>' +
            (en && en.toLowerCase() !== es.toLowerCase() ? '<span class="mdh-barra"> / </span><span class="mdh-en">' + esc(en) + '</span>' : '');
    }
    // El logo del Menú Especial: toro + RAFA NADAL ACADEMY; en las webs con plantilla neutra, el suyo (🏷️ Logos y QR).
    const logoMarca = () => window.MARCA ? window.MARCA.src('logoMenu') : '';
    const logoPropio = (m) => estado.logos.find(l => l.id === m.logo);   // cargado del PC (si se borró: el de siempre)
    function htmlLogo(m) {
        if (!m.verLogo) return '';
        const propio = logoPropio(m), src = propio ? propio.datos : logoMarca();
        const abre = (cl) => '<div class="mdh-logo mdh-' + m.logoPos + cl + '" style="--lz:' + m.logoTam / 100 + '">';
        if (propio || window.MARCA) return src ? abre(' mdh-marca') + '<img src="' + esc(src) + '" alt=""></div>' : '';
        return abre('') + '<img src="logo_bull_RN.png" alt=""><div class="mdh-rn">RAFA NADAL</div><div class="mdh-rn2">ACADEMY</div></div>';
    }
    function htmlPrecioBebida(m) {
        const precio = m.verPrecio ? precioTxt(m.precio) : '', es = m.bebida.es.trim(), en = m.bebida.en.trim();
        return (precio ? '<div class="mdh-precio">' + esc(precio) + '</div>' : '') +
            (m.verBebida && (es || en) ? '<div class="mdh-bebida">' + [es && '<span class="mdh-beb-es">' + esc(es) + '</span>', esc(en)].filter(Boolean).join(' / ') + '</div>' : '');
    }
    // escapa el texto y envuelve cada tramo (entre paréntesis) para ponerlo más pequeño
    function parentesis(texto) {
        let out = '', i = 0;
        while (i < texto.length) {
            let j = i + 1;
            if (texto[i] === '(') {
                for (let n = 1; j < texto.length && n > 0; j++) n += texto[j] === '(' ? 1 : texto[j] === ')' ? -1 : 0;
                out += '<span class="mdh-par">' + esc(texto.slice(i, j)) + '</span>';
            } else {
                while (j < texto.length && texto[j] !== '(') j++;
                out += esc(texto.slice(i, j));
            }
            i = j;
        }
        return out;
    }
    function htmlHoja(m, k) {
        const secciones = m.secciones.map(s => {
            const platos = s.platos.filter(conTexto).map(p => {
                const es = p.es.trim(), en = p.en.trim();
                const iconos = m.verAlergenos && p.alergenos.length
                    ? '<div class="mdh-alergenos">' + p.alergenos.map(a => '<img src="' + esc(RUTA_ICONOS() + a) + '.webp" alt="' + esc(a) + '" title="' + esc(a) + '">').join('') + '</div>' : '';
                return '<div class="mdh-plato">' + (es ? '<div class="mdh-plato-es">' + parentesis(es) + '</div>' : '') +
                    (en && en.toLowerCase() !== es.toLowerCase() ? '<div class="mdh-plato-en">' + parentesis(en) + '</div>' : '') + iconos + '</div>';
            }).join('');
            if (!platos) return '';
            const t = bilingue(s.es, s.en);
            return '<div class="mdh-seccion">' + (!t ? '' : m.deco === 'no' ? '<div class="mdh-seccion-titulo">' + t + '</div>'
                : '<div class="mdh-seccion-titulo mdh-condeco">' + svgDeco(m.deco, 'mdh-esp') + '<span>' + t + '</span>' + svgDeco(m.deco) + '</div>') + platos + '</div>';
        }).join('');
        const titulo = bilingue(m.titulo.es, m.titulo.en);
        const familia = "'" + m.fuente + "', " + (/Montserrat|Arial/.test(m.fuente) ? 'Arial, sans-serif' : 'Georgia, serif');
        return '<div class="mdh-hoja' + (m.subrayarSecciones ? ' mdh-subrayar' : '') + '" style="--k:' + k + ';--titulo:' + m.tamTitulo + ';--seccion:' + m.tamSeccion + ';--plato:' + m.tamPlato + ';--par:' + m.tamPar + ';--c-tit-es:' + m.colorTituloEs + ';--c-tit-en:' + m.colorTituloEn +
            ';--c-sec-es:' + m.colorSeccionEs + ';--c-sec-en:' + m.colorSeccionEn + ';--c-borde:' + m.colorBorde + ';--c-deco:' + m.colorDeco + ';--c-forma:' + m.colorForma + ';font-family:' + esc(familia) + '">' +
            '<div class="mdh-marco"><div class="mdh-naranja"></div><div class="mdh-caja">' + htmlLogo(m) +
            (titulo ? '<div class="mdh-titulo">' + titulo + '</div>' : '') + '<div class="mdh-cuerpo">' + secciones + '</div>' +
            htmlPrecioBebida(m) + '<div class="mdh-pie">Si usted tiene algún tipo de alergia alimentaria, por favor comuníquelo a nuestro personal.<br>If you have any food allergies, please inform our staff.</div>' +
            '</div></div></div>';
    }
    // El marco mide siempre 278 mm: se mide lo que ocuparía el contenido (.mdh-medir = alto libre) y se baja --k hasta que quepa. Sin nada de fuera: también se copia tal cual a la ventana de imprimir.
    function ajustar(hoja) {
        var marco = hoja.querySelector('.mdh-marco'), max = 278 * hoja.offsetWidth / 210, k = 1;
        hoja.classList.add('mdh-medir');
        hoja.style.setProperty('--k', k);
        while (marco.offsetHeight > max && k > 0.6) {
            k = Math.max(0.6, Math.round((k - 0.03) * 100) / 100);
            hoja.style.setProperty('--k', k);
        }
        var cabe = marco.offsetHeight <= max;
        hoja.classList.remove('mdh-medir');
        return { k: k, cabe: cabe };
    }
    // Icono de alérgeno que no carga: su nombre en texto (la hoja nunca se calla un alérgeno). También va a la ventana de imprimir.
    function enTexto(img) {
        if (!img.alt) { img.style.display = 'none'; return; }   // el logo
        var t = document.createElement('span');
        t.className = 'mdh-cod'; t.textContent = img.alt;
        if (img.parentNode) img.parentNode.replaceChild(t, img);
    }
    const urlFuentes = (lista) => 'https://fonts.googleapis.com/css2?' + lista.map(f => 'family=' + f.replace(/ /g, '+') + ':wght@400;700').join('&') + '&display=swap';
    function htmlImpresion(m) {
        const base = location.href.split('#')[0].split('?')[0].replace(/[^/]*$/, '');
        const fuente = FUENTES_GOOGLE.includes(m.fuente) ? urlFuentes([m.fuente]) : '';
        // La fuente se pide desde el script (no con <link> en <head>): si Google no contesta, a los 4 s se imprime igual.
        return '<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><base href="' + esc(base) + '"><title>Menú ' + esc(fechaTxt(m.creado)) + '</title>' +
            '<style>@page { size: A4 portrait; margin: 0; } html, body { margin: 0; padding: 0; }' + CSS_HOJA + '</style></head><body>' + htmlHoja(m, 1) +
            '<script>(function () {' + ajustar.toString() + enTexto.toString() + `
                var url = ${JSON.stringify(fuente)}, nombre = ${JSON.stringify(m.fuente)};
                function espera(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
                function img(i) { return new Promise(function (ok) {
                    function mal() { enTexto(i); ok(); }
                    if (i.complete) return i.naturalWidth ? ok() : mal();
                    i.onload = ok; i.onerror = mal;
                }); }
                var letra = !url ? Promise.resolve() : new Promise(function (ok) {
                    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = url; l.onload = ok; l.onerror = ok; document.head.appendChild(l);
                }).then(function () { return Promise.all(['400', '700'].map(function (p) { return document.fonts.load(p + ' 15pt "' + nombre + '"'); })); }).catch(function () { });
                Promise.race([Promise.all([letra].concat([].slice.call(document.images).map(img))), espera(4000)]).then(function () {
                    [].slice.call(document.images).forEach(function (i) { if (!i.naturalWidth) enTexto(i); });   // las que no llegaron a tiempo
                    ajustar(document.querySelector('.mdh-hoja'));
                    return espera(60);
                }).then(function () { window.focus(); window.print(); });
            })();<\/script></body></html>`;
    }
    async function imprimir() {
        const m = estado.menu;
        if (!hayPlatos(m)) { alert('El menú no tiene ningún plato escrito.'); return; }
        if (m.verPrecio && !precioTxt(m.precio)) { alert('El precio está activado pero ' + (m.precio.trim() ? 'no se entiende: «' + m.precio + '».' : 'está vacío.') + '\n\nEscríbelo (por ejemplo 25 o 25,50) o quita la casilla.'); return; }
        if (m.verAlergenos) {
            if (!(await confirmarCocina(m)) || estado.menu !== m) return;
            pintarTraducir();
        }
        if (!estado.cabe && !(await preguntar('El menú no cabe en una hoja: se cortará. ¿Imprimir igualmente?', 'Imprimir', 'Volver'))) return;
        const w = window.open('', '_blank');
        if (!w) { alert('El navegador ha bloqueado la ventana de impresión. Permite las ventanas emergentes de esta página.'); return; }
        w.document.open(); w.document.write(htmlImpresion(m)); w.document.close();
    }

    // ---------- interfaz ----------
    const CSS_UI = `
.md-barra { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 8px; padding: 8px 12px; margin-bottom: 14px; font-size: 14px; color: #334155; }
.md-barra b { min-width: 215px; text-align: center; color: #0f172a; }
.md-hueco { flex: 1; } .md-sucio { color: #c2410c; font-weight: 700; } .md-error { color: #b91c1c; font-weight: 600; }
.md-b { cursor: pointer; padding: 6px 11px; border: 1px solid #cbd5e1; background: #fff; border-radius: 7px; font: inherit; font-size: 13px; color: #0f172a; }
.md-b:hover:not(:disabled) { background: #e2e8f0; } .md-b:disabled { opacity: .45; cursor: default; }
.md-b.md-si { background: #0d5c63; border-color: #0d5c63; color: #fff; font-weight: 700; } .md-b.md-no { color: #b91c1c; border-color: #fecaca; }
.md-b.md-cargando:disabled { opacity: 1; cursor: progress; display: inline-flex; align-items: center; gap: 8px; background-image: repeating-linear-gradient(45deg, rgba(255, 255, 255, .18) 0 8px, transparent 8px 16px); background-size: 22.6px 22.6px; animation: md-rayas 1s linear infinite; }
.md-cargando::before { content: ""; width: 13px; height: 13px; border: 2px solid rgba(255, 255, 255, .35); border-top-color: #fff; border-radius: 50%; animation: md-giro .8s linear infinite; }
@keyframes md-giro { to { transform: rotate(360deg); } }
@keyframes md-rayas { to { background-position: 22.6px 0; } }
.md-cols { display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr); gap: 18px; align-items: start; text-align: left; }
.md-dcha { position: sticky; top: 8px; }
@media (max-width: 1100px) { .md-cols { grid-template-columns: minmax(0, 1fr); } .md-dcha { position: static; } }
.md-caja { border: 1px solid #cbd5e1; border-radius: 10px; background: #fff; padding: 12px; margin-bottom: 12px; }
.md-sec > .md-fila:first-child { background: #fff7ed; margin: -12px -12px 8px; padding: 10px 12px; border-radius: 10px 10px 0 0; }
.md-fila { display: flex; gap: 8px; align-items: flex-end; flex-wrap: wrap; }
.md-fila label { flex: 1 1 150px; font-size: 12px; color: #64748b; display: block; }
.md-fila label.md-num { flex: 0 0 84px; }
.md-fila input, .md-fila select { display: block; width: 100%; box-sizing: border-box; margin: 2px 0 0; padding: 7px 9px; border: 1px solid #cbd5e1; border-radius: 6px; font: inherit; font-size: 14px; color: #0f172a; background: #fff; }
.md-sec > .md-fila:first-child input { font-weight: 700; }
.md-check { display: flex; align-items: center; gap: 7px; margin-top: 10px; font-size: 14px; cursor: pointer; } .md-check input { width: auto; margin: 0; }
.md-plato { border-top: 1px solid #e2e8f0; padding: 8px 0; }
.md-aviso { display: none; font-size: 12px; color: #c2410c; margin-top: 4px; } .md-plato.md-revisar .md-aviso { display: block; }
.md-plato.md-revisar input[data-campo="en"] { border-color: #f59e0b; background: #fffbeb; }
.md-rejilla { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.md-rejilla .alergeno-btn { flex: 1 1 auto; padding: 8px 9px; white-space: nowrap; }   /* cada casilla, a la medida de su nombre */
.md-rejilla::after { content: ''; flex: 999 1 0; }
.md-extra { margin-top: 10px; } .md-extra .md-fila { margin: 4px 0 0 24px; } .md-extra .md-check { margin-top: 0; }
.md-extra.md-revisar .md-aviso { display: block; margin-left: 24px; } .md-mal input { border-color: #dc2626 !important; background: #fef2f2 !important; }
.md-cocina { font-size: 12px; font-weight: 700; color: #15803d; } .md-cocina.md-falta { color: #c2410c; }
.md-decos { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-top: 10px; font-size: 13px; color: #334155; }
.md-decos .md-b { padding: 4px 9px; min-height: 32px; display: flex; align-items: center; } .md-decos .md-b.md-act { border-color: #0d5c63; box-shadow: 0 0 0 2px #0d5c63; }
.md-decos .mdh-deco { width: 82px; height: 18px; flex: none; }
.md-colores { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; margin-top: 10px; font-size: 13px; color: #334155; }
.md-colores label { display: flex; align-items: center; gap: 6px; cursor: pointer; }
.md-popcolor { position: absolute; z-index: 99999; background: #fff; border: 1px solid #cbd5e1; border-radius: 9px; box-shadow: 0 8px 24px rgba(15, 23, 42, .22); padding: 10px; display: flex; flex-direction: column; gap: 6px; width: 290px; box-sizing: border-box; font-size: 13px; color: #0f172a; text-align: left; }
.md-popcolor .md-b { display: flex; align-items: center; gap: 8px; text-align: left; }
.md-popcolor .md-b.md-act { border-color: #0d5c63; box-shadow: 0 0 0 2px #0d5c63; }
.md-popcolor i { flex: 0 0 22px; height: 22px; border-radius: 5px; border: 1px solid rgba(0, 0, 0, .25); }
.md-popcolor .md-otro { justify-content: center; }
.md-colores input { width: 34px; height: 26px; padding: 1px; margin: 0; border: 1px solid #cbd5e1; border-radius: 5px; background: #fff; cursor: pointer; }
.md-hojacaja { border: 1px solid #cbd5e1; overflow: hidden; background: #fff; box-shadow: 0 4px 14px rgba(15, 23, 42, .12); }
.md-hojacaja .mdh-hoja { transform-origin: 0 0; }
.md-nota { font-size: 13px; color: #64748b; margin-top: 8px; } .md-nota.md-mal { color: #b91c1c; font-weight: 700; }
.md-modal { position: fixed; inset: 0; z-index: 100000; background: rgba(15, 23, 42, .6); display: flex; align-items: center; justify-content: center; }
.md-ventana { background: #fff; color: #0f172a; border-radius: 14px; width: min(1000px, 94vw); max-height: 92vh; display: flex; flex-direction: column; text-align: left; }
.md-ventana h3 { margin: 0; padding: 16px 20px 10px; font-size: 19px; }
.md-lista { overflow: auto; padding: 0 20px; } .md-pie { padding: 12px 20px; display: flex; gap: 10px; justify-content: flex-end; border-top: 1px solid #e2e8f0; }
.md-item { border: 1px solid #e2e8f0; border-radius: 9px; padding: 10px 12px; margin-bottom: 10px; font-size: 14px; } .md-item.md-itemsec { background: #fff7ed; }
.md-item label { display: flex; gap: 7px; align-items: baseline; margin-top: 5px; cursor: pointer; } .md-item input { width: auto; margin: 0; flex: none; }
.md-item .md-corr { background: #fef9c3; border-radius: 6px; padding: 5px 8px; }
.md-item textarea { width: 100%; box-sizing: border-box; margin-top: 7px; padding: 7px 9px; border: 1px solid #cbd5e1; border-radius: 6px; font: inherit; }
`;
    let montado = false;
    function montar() {
        if (montado) return;
        const st = document.createElement('style'); st.id = 'md-estilos'; st.textContent = CSS_HOJA + CSS_UI; document.head.appendChild(st);
        const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = urlFuentes(FUENTES_GOOGLE); document.head.appendChild(l);
        l.onload = () => pintarPrevia();
        const c = $('menu-dia-contenido');
        c.innerHTML = '<div class="md-barra" id="md-barra"></div><div class="md-cols"><div id="md-form"></div>' +
            '<div class="md-dcha"><div class="md-hojacaja" id="md-previa"></div><div class="md-nota" id="md-nota"></div></div></div>';
        c.addEventListener('click', alPulsar);
        c.addEventListener('input', alEscribir);
        c.addEventListener('change', e => {   // al salir del campo (o Intro)
            if (e.target.dataset.campo !== 'es') return;
            const d = donde(e.target);
            if (d.p && rellenar(d.p, d.ep)) cambio(false);
        });
        c.addEventListener('error', e => { if (e.target.tagName !== 'IMG') return; if (e.target.closest('.mdh-hoja')) { enTexto(e.target); escalar(); } else e.target.style.display = 'none'; }, true);
        window.addEventListener('resize', () => { if (c.offsetParent) escalar(); });
        montado = true;
    }
    function preguntar(texto, si, no) {
        return window.confirmarEditor ? window.confirmarEditor(texto, { si: si, no: no }) : Promise.resolve(confirm(texto));
    }
    function pintarTodo() { pintarBarra(); pintarForm(); pintarPrevia(); }

    function pintarBarra() {
        const n = estado.lista.length, p = estado.pos, oc = !!estado.ocupado;
        const b = (ac, t, no, cl) => '<button type="button" class="md-b ' + (cl || '') + '" data-ac="' + ac + '"' + (no || oc ? ' disabled' : '') + '>' + t + '</button>';
        $('md-barra').innerHTML = b('ant', '◀', !n || p === 0) + '<b>' + (p < 0 ? 'Menú nuevo (sin guardar)' : esc(fechaTxt(estado.menu.creado))) + '</b>' + b('sig', '▶', p < 0 || p >= n - 1) +
            '<span id="md-cuenta">' + (p < 0 ? n + ' guardado' + (n === 1 ? '' : 's') : (p + 1) + ' de ' + n) + '</span>' +
            (estado.sucio ? '<span class="md-sucio">● Cambios sin guardar</span>' : '') +
            (estado.error ? '<span class="md-error">⚠ ' + esc(estado.error) + '</span>' : '') + '<span class="md-hueco"></span>' +
            b('nuevo', '➕ Menú nuevo') + b('duplicar', '📄 Duplicar') +
            b('guardar', estado.ocupado === 'guardar' ? '⏳ Guardando…' : '💾 Guardar en la web', false, 'md-si') +
            (p >= 0 ? b('eliminar', '🗑 Eliminar', false, 'md-no') : '') + b('imprimir', '🖨 Imprimir');
    }

    const campo = (et, c, v, cl, extra) => '<label class="' + (cl || '') + '">' + et + '<input data-campo="' + c + '" value="' + esc(v) + '" ' + (extra || 'type="text"') + '></label>';
    const boton = (ac, t, tit, cl) => '<button type="button" class="md-b ' + (cl || '') + '" data-ac="' + ac + '" title="' + (tit || '') + '">' + t + '</button>';
    function htmlPlato(p) {
        const lista = typeof ALERGENOS_LISTA !== 'undefined' ? ALERGENOS_LISTA : [];
        return '<div class="md-plato' + (cambiado(p) ? ' md-revisar' : '') + '" data-p="' + esc(p.id) + '"><div class="md-fila">' +
            campo('Plato (ES)', 'es', p.es, '', 'type="text" list="md-conocidos" autocomplete="off"') + campo('Inglés (EN)', 'en', p.en) +
            boton('alergenos', '⚠ Alérgenos (' + p.alergenos.length + ')') + boton('subir', '↑', 'Subir') + boton('bajar', '↓', 'Bajar') + boton('quitar', '✕', 'Quitar plato', 'md-no') + '</div>' +
            '<div class="md-aviso">✏️ Has cambiado el español: el inglés puede no corresponder.</div>' +
            (abiertos.has(p.id) ? '<div class="md-rejilla">' + lista.map(a => '<div class="alergeno-btn' + (p.alergenos.includes(a) ? ' selected' : '') + '" data-ac="alergeno" data-cod="' + esc(a) + '"><img src="' + esc(RUTA_ICONOS() + a) + '.webp" alt=""><span>' + esc(a) + '</span></div>').join('') + '</div>' : '') +
            '</div>';
    }
    const tipoBebida = (m) => { const i = BEBIDAS.findIndex(b => b[0] === m.bebida.es.trim() && b[1] === m.bebida.en.trim()); return i < 0 ? 'otra' : String(i); };
    const precioMal = (m) => m.verPrecio && !precioTxt(m.precio);
    function htmlExtras(m) {   // precio y bebida, al pie del menú
        return '<div><label class="md-check" style="margin-top:0"><input type="checkbox" data-campo="verPrecio"' + (m.verPrecio ? ' checked' : '') + '> Mostrar el precio</label>' +
            (m.verPrecio ? '<div class="md-extra"><div class="md-fila">' + campo('Precio (€)', 'precio', m.precio, 'md-precio' + (precioMal(m) ? ' md-mal' : ''), 'type="text" inputmode="decimal" placeholder="25,50" style="max-width:120px"') + '</div></div>' : '') + '</div>' +
            '<div class="md-extra' + (cambiado(m.bebida) ? ' md-revisar' : '') + '" id="md-bebida"><label class="md-check"><input type="checkbox" data-campo="verBebida"' + (m.verBebida ? ' checked' : '') + '> Mostrar la línea de la bebida</label>' +
            (m.verBebida ? '<div class="md-fila"><label>Elegir<select data-campo="bebidaTipo">' + BEBIDAS.map((b, i) => '<option value="' + i + '"' + (tipoBebida(m) === String(i) ? ' selected' : '') + '>' + b[0] + '</option>').join('') +
                '<option value="otra"' + (tipoBebida(m) === 'otra' ? ' selected' : '') + '>✏️ Otro texto</option></select></label>' + campo('Bebida (ES)', 'bebida.es', m.bebida.es) + campo('Bebida (EN)', 'bebida.en', m.bebida.en) + '</div>' : '') +
            '<div class="md-aviso">✏️ Has cambiado el español: el inglés puede no corresponder.</div></div>';
    }
    function htmlOpLogo(m) {
        if (!m.verLogo) return '';
        const propio = logoPropio(m), oc = estado.ocupado === 'logo';
        return '<div class="md-extra" style="margin-top:0"><div class="md-fila"><label>Logo<select data-campo="logo"><option value="">' + (window.MARCA ? 'El de esta web' : 'Rafa Nadal Academy') + '</option>' +
            estado.logos.map(l => '<option value="' + esc(l.id) + '"' + (l === propio ? ' selected' : '') + '>' + esc(l.nombre) + '</option>').join('') + '</select></label>' +
            '<label>Tamaño: <span id="md-logotam">' + m.logoTam + ' %</span><input type="range" data-campo="logoTam" min="' + TAM_LOGO[0] + '" max="' + TAM_LOGO[1] + '" step="5" value="' + m.logoTam + '" style="padding:0;height:34px"></label>' +
            '<label style="flex:0 0 110px">Posición<select data-campo="logoPos">' + Object.keys(POS_LOGO).map(p => '<option value="' + p + '"' + (p === m.logoPos ? ' selected' : '') + '>' + POS_LOGO[p] + '</option>').join('') + '</select></label>' +
            '<button type="button" class="md-b" data-ac="logoCargar"' + (oc ? ' disabled>⏳ Guardando…' : '>📁 Cargar del PC') + '</button>' +
            (propio ? boton('logoQuitar', '🗑', 'Quitar este logo de la lista', 'md-no') : '') + '</div></div>';
    }
    // Del archivo a un webp pequeño: recorta los márgenes vacíos y lo deja en 700 px (450 si pesa mucho).
    async function prepararLogo(archivo) {
        const url = URL.createObjectURL(archivo);
        try {
            const img = await new Promise((ok, mal) => {
                const i = new Image();
                i.onload = () => ok(i); i.onerror = () => mal(new Error('No se puede leer esa imagen. Usa PNG, JPG, WEBP o SVG.'));
                i.src = url;
            });
            const W = img.naturalWidth || 800, H = img.naturalHeight || 800, e = Math.min(1, 1200 / Math.max(W, H));
            const w = Math.max(1, Math.round(W * e)), h = Math.max(1, Math.round(H * e));
            const lienzo = document.createElement('canvas'); lienzo.width = w; lienzo.height = h;
            const cx = lienzo.getContext('2d'); cx.drawImage(img, 0, 0, w, h);
            const px = cx.getImageData(0, 0, w, h).data;
            // Con fondo transparente solo cuenta la transparencia (un logo blanco no es «vacío»); si no, el blanco es margen.
            let transp = false;
            for (let i = 3; i < px.length; i += 4) if (px[i] < 16) { transp = true; break; }
            let x0 = w, y0 = h, x1 = -1, y1 = -1;
            for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
                const i = (y * w + x) * 4;
                if (transp ? px[i + 3] < 16 : px[i] > 245 && px[i + 1] > 245 && px[i + 2] > 245) continue;
                if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
            }
            if (x1 < 0) throw new Error('La imagen está vacía.');
            const aw = x1 - x0 + 1, ah = y1 - y0 + 1;
            const sacar = (lado) => {
                const f = Math.min(1, lado / Math.max(aw, ah)), c = document.createElement('canvas');
                c.width = Math.max(1, Math.round(aw * f)); c.height = Math.max(1, Math.round(ah * f));
                const c2 = c.getContext('2d'); c2.imageSmoothingQuality = 'high';
                c2.drawImage(lienzo, x0, y0, aw, ah, 0, 0, c.width, c.height);
                return c.toDataURL('image/webp', 0.9);
            };
            const datos = sacar(700);
            return datos.length > 300000 ? sacar(450) : datos;
        } finally { URL.revokeObjectURL(url); }
    }
    function cargarLogo() {
        if (estado.ocupado) return;
        const inp = document.createElement('input');
        inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/webp,image/svg+xml';
        inp.onchange = async () => {
            const archivo = inp.files[0];
            if (!archivo || estado.ocupado) return;
            const m = estado.menu;
            estado.ocupado = 'logo'; pintarBarra(); pintarForm();
            let logo = null;
            try {
                const datos = await prepararLogo(archivo);
                const l = { id: nuevoId('l'), nombre: archivo.name.replace(/\.[^.]+$/, '') || 'Logo', datos: datos };
                await escribir('Editor: logo para los menús (' + l.nombre + ')', d => {
                    const ya = d.logos.find(x => x.datos === datos);   // el mismo otra vez: no se repite
                    if (ya) { l.id = ya.id; return false; }
                    d.logos.push(l);
                });
                logo = l.id;
            } catch (e) { alert('❌ No se pudo cargar el logo: ' + e.message); }
            estado.ocupado = '';
            if (estado.pos >= 0) estado.pos = estado.lista.findIndex(x => x.id === estado.menu.id);
            if (logo && estado.menu === m) { m.logo = logo; m.verLogo = true; m.logoTam = TAM_LOGO[2]; cambio(true); } else pintarTodo();
        };
        inp.click();
    }
    async function quitarLogo() {
        const l = logoPropio(estado.menu);
        if (!l || estado.ocupado) return;
        const n = estado.lista.filter(x => x.logo === l.id).length;
        if (!(await preguntar('¿Quitar el logo «' + l.nombre + '» de la lista?' + (n ? '\n\nLo usan ' + n + ' menú(s) guardado(s): saldrán con el logo de siempre.' : ''), 'Quitar', 'Cancelar'))) return;
        estado.ocupado = 'logo'; pintarBarra(); pintarForm();
        let hecho = false;
        try { await escribir('Editor: quitar logo de los menús (' + l.nombre + ')', d => { d.logos = d.logos.filter(x => x.id !== l.id); }); hecho = true; }
        catch (e) { alert('❌ No se pudo quitar: ' + e.message); }
        estado.ocupado = '';
        if (estado.pos >= 0) estado.pos = estado.lista.findIndex(x => x.id === estado.menu.id);
        if (hecho && estado.menu.logo === l.id) { estado.menu.logo = ''; cambio(true); } else pintarTodo();
    }
    // ventanita de colores: los ya usados en el menú (con dónde están) u «Otro color…» (selector del navegador)
    let popColor = null;
    function cerrarColores() { if (popColor) { popColor.remove(); popColor = null; } }
    function abrirColores(input) {
        cerrarColores();
        const usados = new Map();
        Object.keys(COLORES).forEach(c => { const v = estado.menu[c]; if (!usados.has(v)) usados.set(v, []); usados.get(v).push(COLORES[c][1]); });
        const p = popColor = document.createElement('div');
        p.className = 'md-popcolor';
        p.innerHTML = '<b>' + esc(COLORES[input.dataset.campo][1]) + ' · ya usados en este menú</b>' +
            [...usados].map(([v, donde]) => '<button type="button" class="md-b' + (v === input.value ? ' md-act' : '') + '" data-v="' + v + '"><i style="background:' + v + '"></i>' + esc(donde.join(', ')) + '</button>').join('') +
            '<button type="button" class="md-b md-otro">🎨 Otro color…</button>';
        document.body.appendChild(p);
        const r = input.getBoundingClientRect();
        p.style.left = window.scrollX + Math.max(8, Math.min(r.left, document.documentElement.clientWidth - p.offsetWidth - 8)) + 'px';
        p.style.top = window.scrollY + (r.bottom + p.offsetHeight + 6 > window.innerHeight && r.top > p.offsetHeight + 6 ? r.top - p.offsetHeight - 6 : r.bottom + 6) + 'px';
        p.addEventListener('click', e => {
            const b = e.target.closest('button');
            if (!b) return;
            cerrarColores();
            if (b.dataset.v) { input.value = b.dataset.v; input.dispatchEvent(new Event('input', { bubbles: true })); return; }
            input.dataset.nativo = '1';
            try { input.showPicker(); } catch (x) { input.click(); }
            delete input.dataset.nativo;
        });
    }
    function pintarForm() {
        cerrarColores();
        const m = estado.menu, num = (c, t) => campo(t, c, m[c], 'md-num', 'type="number" min="' + LIMITES[c][0] + '" max="' + LIMITES[c][1] + '"');
        $('md-form').innerHTML = '<datalist id="md-conocidos">' + [...conocidos().values()].map(p => '<option value="' + esc(p.es.trim()) + '">').join('') + '</datalist><div class="md-caja"><div class="md-fila">' + campo('Título (ES)', 'titulo.es', m.titulo.es) + campo('Título (EN)', 'titulo.en', m.titulo.en) + '</div>' +
            '<div class="md-fila" style="margin-top:8px"><label>Fuente<select data-campo="fuente">' + FUENTES.map(f => '<option' + (f === m.fuente ? ' selected' : '') + '>' + f + '</option>').join('') + '</select></label>' +
            num('tamTitulo', 'Letra título') + num('tamSeccion', 'Secciones') + num('tamPlato', 'Platos') + num('tamPar', '(Paréntesis) %') + '</div>' +
            '<label class="md-check"><input type="checkbox" data-campo="verLogo"' + (m.verLogo ? ' checked' : '') + '> Mostrar el logo arriba' + (window.MARCA && !logoMarca() ? ' (esta web aún no tiene: cárgalo del PC o súbelo en 🏷️ Logos y QR)' : '') + '</label>' + htmlOpLogo(m) +
            '<label class="md-check"><input type="checkbox" data-campo="verAlergenos"' + (m.verAlergenos ? ' checked' : '') + '> Mostrar los alérgenos de cada plato en la hoja<span class="md-cocina" id="md-cocina"></span></label>' +
            '<label class="md-check"><input type="checkbox" data-campo="subrayarSecciones"' + (m.subrayarSecciones ? ' checked' : '') + '> Subrayar los títulos de las secciones</label>' +
            '<div class="md-decos" style="--c-deco:' + m.colorDeco + '"><b>Adornos</b><button type="button" class="md-b' + (m.deco === 'no' ? ' md-act' : '') + '" data-ac="deco" data-d="no">Sin adornos</button>' +
            Object.keys(DECOS).map(d => '<button type="button" class="md-b' + (m.deco === d ? ' md-act' : '') + '" data-ac="deco" data-d="' + d + '" title="' + DECOS[d][0] + '">' + svgDeco(d) + '</button>').join('') + '</div>' +
            '<div class="md-colores"><b>Colores</b>' + Object.keys(COLORES).map(c => '<label><input type="color" data-campo="' + c + '" value="' + m[c] + '">' + COLORES[c][1] + '</label>').join('') +
            boton('colores', '↺ De serie', 'Volver a los colores de serie') + '</div></div>' +
            m.secciones.map(s => '<div class="md-caja md-sec" data-s="' + esc(s.id) + '"><div class="md-fila">' + campo('Sección (ES)', 'es', s.es) + campo('Sección (EN)', 'en', s.en) +
                boton('subir', '↑', 'Subir sección') + boton('bajar', '↓', 'Bajar sección') + boton('quitar', '🗑', 'Quitar sección', 'md-no') + '</div>' +
                s.platos.map(htmlPlato).join('') + boton('plato', '➕ Plato') + '</div>').join('') +
            '<div class="md-caja">' + htmlExtras(m) + '</div>' +
            '<div class="md-fila">' + boton('seccion', '➕ Sección') + '<span class="md-hueco"></span><span class="md-fila" id="md-tradcaja"></span></div>';
        pintarTraducir();
    }
    function pintarTraducir() {   // lo que cambia al escribir: botones de traducir y estado de los alérgenos
        const c = $('md-tradcaja'), co = $('md-cocina');
        if (!c) return;
        const mm = estado.menu, ok = confirmado(mm);
        co.textContent = !mm.verAlergenos || !hayPlatos(mm) ? '' : ok ? '✔ Confirmados por cocina · ' + fechaTxt(mm.alergenosOk.fecha) : 'Sin confirmar por cocina';
        co.classList.toggle('md-falta', !ok);
        const n = listaTraducir(estado.menu, false).length, total = listaTraducir(estado.menu, true).length, oc = estado.ocupado === 'traducir';
        c.innerHTML = (total > n && !oc ? boton('retraducir', '↻ Traducir todo otra vez', 'Vuelve a pedir también lo que ya está traducido') : '') +
            '<button type="button" class="md-b md-si' + (oc ? ' md-cargando' : '') + '" id="md-traducir" data-ac="traducir"' + (oc || (total && !n) ? ' disabled' : '') + '>' +
            (oc ? 'Traduciendo…' : total && !n ? '✔ Todo traducido' : '🌐 Corregir y traducir' + (n ? ' (' + n + ')' : '')) + '</button>';
    }

    const fuentesListas = new Set();
    function pintarPrevia() {
        if (!montado || !estado.menu) return;
        const m = estado.menu;
        $('md-previa').innerHTML = htmlHoja(m, 1);
        escalar();
        // Al llegar la fuente cambian las medidas: se repite una vez por fuente.
        if (document.fonts && document.fonts.load && !fuentesListas.has(m.fuente)) {
            Promise.all([400, 700].map(p => document.fonts.load(p + ' 15pt "' + m.fuente + '"'))).then(r => {
                if (r.some(x => x.length)) { fuentesListas.add(m.fuente); pintarPrevia(); }
            }).catch(() => { });
        }
    }
    function escalar() {
        const caja = $('md-previa'), hoja = caja && caja.querySelector('.mdh-hoja');
        if (!hoja || !hoja.offsetWidth) return;
        const r = ajustar(hoja);   // offsetHeight no se entera de transform: mide igual aunque esté escalada
        estado.k = r.k; estado.cabe = r.cabe;
        const e = caja.clientWidth / hoja.offsetWidth;
        hoja.style.transform = 'scale(' + e + ')';
        caja.style.height = Math.round(hoja.offsetHeight * e) + 'px';
        const nota = $('md-nota');
        nota.className = 'md-nota' + (r.cabe ? '' : ' md-mal');
        nota.textContent = !r.cabe ? '⚠ No cabe en una hoja: quita platos o baja los tamaños.' : r.k < 1 ? 'Letra reducida al ' + Math.round(r.k * 100) + ' % para que quepa en una hoja.' : 'Vista previa de la hoja A4.';
    }

    // ---------- escribir y pulsar ----------
    function donde(el) {
        const es = el.closest('[data-s]'), ep = el.closest('[data-p]'), m = estado.menu;
        const s = es && m.secciones.find(x => x.id === es.dataset.s);
        return { s: s, p: ep && s && s.platos.find(x => x.id === ep.dataset.p), ep: ep };
    }
    function alEscribir(e) {
        const c = e.target.dataset && e.target.dataset.campo, m = estado.menu;
        if (!c) return;
        const v = e.target.value, d = donde(e.target);
        if (d.p) {
            d.p[c] = v;
            if (c === 'en') d.p.trad = d.p.es.trim();   // escrito a mano: se da por bueno
            // Elegido de la lista de sugerencias: Chrome no manda tecla (inputType vacío o insertReplacementText)
            if (c === 'es' && (!e.inputType || e.inputType === 'insertReplacementText')) rellenar(d.p, d.ep);
            d.ep.classList.toggle('md-revisar', cambiado(d.p));
        } else if (d.s) { d.s[c] = v; if (c === 'en') d.s.trad = d.s.es.trim(); }
        else if (c === 'verAlergenos') {
            if (e.target.checked && !confirmado(m) && hayPlatos(m)) {   // no se marca hasta que lo confirme cocina
                e.target.checked = false;
                confirmarCocina(m).then(si => { if (si && estado.menu === m) { m.verAlergenos = true; cambio(true); } });
                return;
            }
            m.verAlergenos = e.target.checked;
        }
        else if (c === 'verPrecio' || c === 'verBebida') { m[c] = e.target.checked; return cambio(true); }
        else if (c === 'precio') { m.precio = v; e.target.closest('label').classList.toggle('md-mal', precioMal(m)); }
        else if (c === 'bebidaTipo') {
            if (v === 'otra') { const i = $('md-bebida').querySelector('[data-campo="bebida.es"]'); i.focus(); i.select(); return; }
            m.bebida = { es: BEBIDAS[v][0], en: BEBIDAS[v][1], trad: BEBIDAS[v][0] };
            return cambio(true);
        } else if (c === 'bebida.es' || c === 'bebida.en') {
            m.bebida[c.slice(7)] = v;
            if (c === 'bebida.en') m.bebida.trad = m.bebida.es.trim();
            $('md-bebida').querySelector('select').value = tipoBebida(m);
            $('md-bebida').classList.toggle('md-revisar', cambiado(m.bebida));
        }
        else if (c === 'verLogo') { m.verLogo = e.target.checked; return cambio(true); }
        else if (c === 'logo') { m.logo = v; return cambio(true); }
        else if (c === 'logoTam') { m.logoTam = Number(v); $('md-logotam').textContent = v + ' %'; }
        else if (c === 'logoPos') m.logoPos = POS_LOGO[v] ? v : 'centro';
        else if (c === 'subrayarSecciones') m.subrayarSecciones = e.target.checked;
        else if (COLORES[c]) { m[c] = color(c, v); if (c === 'colorDeco') $('md-form').querySelector('.md-decos').style.setProperty('--c-deco', m[c]); }
        else if (LIMITES[c]) { const n = Number(v); if (!(n >= LIMITES[c][0] && n <= LIMITES[c][1])) return; m[c] = n; }
        else if (c === 'fuente') m.fuente = v;
        else m.titulo[c.split('.')[1]] = v;
        cambio(false);
    }
    function cambio(form) { estado.sucio = true; pintarBarra(); if (form) pintarForm(); else pintarTraducir(); pintarPrevia(); }
    function desplazar(lista, x, d) { const i = lista.indexOf(x), j = i + d; if (j < 0 || j >= lista.length) return false; lista.splice(i, 1); lista.splice(j, 0, x); return true; }
    async function alPulsar(e) {
        const et = e.target.closest('.md-colores label'), col = et && et.querySelector('input[type="color"]');
        if (col && !col.dataset.nativo) { e.preventDefault(); return abrirColores(col); }
        const b = e.target.closest('[data-ac]');
        if (!b || b.disabled) return;
        const ac = b.dataset.ac, m = estado.menu, d = donde(b), lista = d.p ? d.s.platos : m.secciones, x = d.p || d.s;
        if (ac === 'ant') return mover(estado.pos < 0 ? estado.lista.length - 1 : estado.pos - 1);
        if (ac === 'sig') return mover(estado.pos + 1);
        if (ac === 'nuevo') return poner(menuNuevo(), -1, false);
        if (ac === 'duplicar') return duplicar();
        if (ac === 'guardar') return guardar();
        if (ac === 'eliminar') return eliminar();
        if (ac === 'imprimir') return imprimir();
        if (ac === 'traducir') return traducir(false);
        if (ac === 'retraducir') return traducir(true);
        if (ac === 'deco') { m.deco = b.dataset.d; return cambio(true); }
        if (ac === 'logoCargar') return cargarLogo();
        if (ac === 'logoQuitar') return quitarLogo();
        if (ac === 'colores') { Object.keys(COLORES).forEach(c => { m[c] = COLORES[c][0]; }); return cambio(true); }
        if (ac === 'seccion') { m.secciones.push({ id: nuevoId('s'), es: '', en: '', trad: '', platos: [platoVacio()] }); return cambio(true); }
        if (ac === 'plato') { d.s.platos.push(platoVacio()); return cambio(true); }
        if (ac === 'subir' || ac === 'bajar') { if (desplazar(lista, x, ac === 'subir' ? -1 : 1)) cambio(true); return; }
        if (ac === 'quitar') {
            if ((d.p ? conTexto(d.p) : d.s.platos.some(conTexto)) &&
                !(await preguntar(d.p ? '¿Quitar «' + (d.p.es || d.p.en) + '» del menú?' : '¿Quitar la sección «' + (d.s.es || d.s.en) + '» con sus platos?', 'Quitar', 'Cancelar'))) return;
            const i = lista.indexOf(x);
            if (i >= 0) { lista.splice(i, 1); cambio(true); }
            return;
        }
        if (ac === 'alergenos') { if (!abiertos.delete(d.p.id)) abiertos.add(d.p.id); return pintarForm(); }
        if (ac === 'alergeno') {
            const cod = b.dataset.cod, i = d.p.alergenos.indexOf(cod);
            if (i >= 0) d.p.alergenos.splice(i, 1); else d.p.alergenos.push(cod);
            if (typeof ALERGENOS_LISTA !== 'undefined') d.p.alergenos.sort((a, c) => ALERGENOS_LISTA.indexOf(a) - ALERGENOS_LISTA.indexOf(c));
            b.classList.toggle('selected', i < 0);
            d.ep.querySelector('[data-ac="alergenos"]').textContent = '⚠ Alérgenos (' + d.p.alergenos.length + ')';
            cambio(false);
        }
    }

    // ---------- moverse, guardar, eliminar ----------
    async function poner(menu, pos, sucio) {
        if (estado.ocupado) return false;
        if (estado.sucio && !(await preguntar('Hay cambios sin guardar en este menú. ¿Descartarlos?', 'Descartar', 'Seguir aquí'))) return false;
        ensenar(menu, pos, sucio);
        return true;
    }
    function ensenar(menu, pos, sucio) {
        estado.menu = copia(menu); estado.pos = pos; estado.sucio = !!sucio;
        abiertos.clear();
        pintarTodo();
    }
    function mover(pos) {
        if (pos < 0 || pos >= estado.lista.length || pos === estado.pos) return;
        return poner(estado.lista[pos], pos, false);
    }
    function duplicar() {
        const m = copia(estado.menu);
        m.id = nuevoId('m'); m.alergenosOk = { firma: '', fecha: '' };   // otro día: cocina confirma otra vez
        m.secciones.forEach(s => { s.id = nuevoId('s'); s.platos.forEach(p => { p.id = nuevoId('p'); }); });
        return poner(m, -1, true);
    }
    async function guardar() {
        if (estado.ocupado) return;
        const m = copia(estado.menu), ahora = new Date().toISOString();
        if (estado.pos < 0) m.creado = ahora;   // el día y la hora del menú son los del primer guardado
        m.cambiado = ahora;
        const antes = JSON.stringify(estado.menu);
        estado.ocupado = 'guardar'; pintarBarra();
        try {
            await guardarMenu(m);
            estado.sucio = JSON.stringify(estado.menu) !== antes;   // lo escrito mientras se guardaba sigue pendiente
            estado.menu.creado = m.creado; estado.menu.cambiado = m.cambiado;
            estado.pos = estado.lista.findIndex(x => x.id === m.id);
            // guardarMenu añade al final; por si el reloj de otro equipo va adelantado, el orden bueno se ve al releer
        } catch (e) {
            alert('❌ No se pudo guardar el menú: ' + e.message + '\n\nSigue aquí, sin guardar. Vuelve a probar.');
        } finally { estado.ocupado = ''; pintarBarra(); }
    }
    async function eliminar() {
        if (estado.ocupado || estado.pos < 0) return;
        const m = estado.menu;
        if (!(await preguntar('¿Eliminar el menú del ' + fechaTxt(m.creado) + '?\n\nNo se puede deshacer.', 'Sí, eliminar', 'Cancelar'))) return;
        estado.ocupado = 'eliminar'; pintarBarra();
        let hecho = false;
        try { await eliminarMenu(m); hecho = true; }
        catch (e) { alert('❌ No se pudo eliminar: ' + e.message); }
        estado.ocupado = '';
        if (!hecho) return pintarBarra();
        const pos = Math.min(estado.pos, estado.lista.length - 1);
        ensenar(pos >= 0 ? estado.lista[pos] : menuNuevo(), pos, false);
    }

    // ---------- traducción de golpe ----------
    async function pedirTraduccion(lista) {
        const claves = typeof getKeys === 'function' ? getKeys() : [];
        if (!claves.length) throw new Error('No hay API Keys de Gemini configuradas (pestaña 0).');
        const url = window.GEMINI_ENDPOINT_URL || 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent';
        const cuerpo = JSON.stringify({
            contents: [{ parts: [{ text: window.PROMPTS.menuDia(lista) }] }],
            generationConfig: { maxOutputTokens: window.GEMINI_MAX_OUTPUT_TOKENS || 65536, thinkingConfig: { thinkingLevel: window.GEMINI_THINKING_LEVEL || 'medium' } }
        });
        let error = null;
        for (const clave of claves) {
            try {
                const r = await fetch(url + '?key=' + encodeURIComponent(clave), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: cuerpo });
                const data = await r.json();
                if (!r.ok || data.error) throw new Error((data.error && data.error.message) || 'Gemini HTTP ' + r.status);
                const t = extraerTextoCompletoRespuesta(data.candidates && data.candidates[0]);
                if (!t) throw new Error('Gemini no devolvió texto');
                const items = extraerJSON(t).items;
                if (!Array.isArray(items) || !items.length) throw new Error('respuesta de Gemini sin platos');
                const mapa = {};
                items.forEach(i => { if (i && i.id) mapa[i.id] = i; });
                return mapa;
            } catch (e) { error = e; }
        }
        throw error;
    }
    async function traducir(todo) {
        if (estado.ocupado) return;
        const m = estado.menu, lista = listaTraducir(m, todo);
        if (!lista.length) { alert('Escribe primero los platos en español.'); return; }
        estado.ocupado = 'traducir'; pintarBarra(); pintarForm();
        let mapa = null, error = null;
        try { mapa = await pedirTraduccion(lista); } catch (e) { error = e; }
        estado.ocupado = ''; pintarBarra(); pintarForm();
        if (error) { alert('❌ No se pudo traducir: ' + error.message); return; }
        // Lo que ya había, como una opción más (solo al traducir todo otra vez).
        m.secciones.forEach(x => [x].concat(x.platos).forEach(y => { if (mapa[y.id] && y.en.trim() && !cambiado(y)) mapa[y.id].actual = y.en.trim(); }));
        modalTraduccion(lista, mapa);
    }
    function modalTraduccion(lista, mapa) {
        const capa = document.createElement('div');
        capa.id = 'md-modal'; capa.className = 'md-modal';
        capa.setAttribute('role', 'dialog'); capa.setAttribute('aria-modal', 'true');
        const OPC = [['directa', 'Directa'], ['gastronomica', 'Gastronómica'], ['corta', 'Corta'], ['actual', 'La que ya tiene']];
        capa.innerHTML = '<div class="md-ventana"><h3>🌐 Revisa las traducciones</h3><div class="md-lista">' + lista.map(it => {
            const d = mapa[it.id];
            let h = '<div class="md-item' + (it.seccion ? ' md-itemsec' : '') + '" data-id="' + esc(it.id) + '"><b>' + (it.seccion ? 'Sección: ' : '') + esc(it.es) + '</b>';
            if (!d) return h + '<div class="md-error">sin respuesta: se queda como estaba</div></div>';
            const c = d.correccion;
            if (c && c.hayError === true && txt(c.texto).trim() && c.texto.trim() !== it.es)
                h += '<label class="md-corr"><input type="checkbox" class="md-cor" checked data-texto="' + esc(c.texto.trim()) + '"><span>Corregir: «' + esc(it.es) + '» → «<b>' + esc(c.texto.trim()) + '</b>»</span></label>';
            const ops = OPC.filter(o => txt(d[o[0]]).trim());
            if (!it.seccion) h += ops.map((o, i) => '<label><input type="radio" name="md-' + esc(it.id) + '" value="' + o[0] + '"' + (i ? '' : ' checked') + '><span><b>' + o[1] + ':</b> ' + esc(d[o[0]]) + '</span></label>').join('');
            const ini = it.seccion ? txt(d.actual) || txt(d.corta) || txt(d.directa) : ops.length ? d[ops[0][0]] : '';
            return h + '<textarea rows="' + (it.seccion ? 1 : 2) + '">' + esc(ini) + '</textarea></div>';
        }).join('') + '</div><div class="md-pie"><button type="button" class="md-b" data-m="no">Cancelar</button><button type="button" class="md-b md-si" data-m="si">✔ Aplicar todo</button></div></div>';
        document.body.appendChild(capa);
        const cerrar = () => { capa.remove(); document.removeEventListener('keydown', tecla, true); };
        const tecla = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cerrar(); } };
        document.addEventListener('keydown', tecla, true);
        capa.addEventListener('change', e => {
            if (e.target.type !== 'radio') return;
            const it = e.target.closest('.md-item');
            it.querySelector('textarea').value = mapa[it.dataset.id][e.target.value];
        });
        capa.addEventListener('click', e => {
            const b = e.target.closest('[data-m]');
            if (!b) return;
            if (b.dataset.m === 'si') {
                const porId = { bebida: estado.menu.bebida };
                estado.menu.secciones.forEach(s => { porId[s.id] = s; s.platos.forEach(p => { porId[p.id] = p; }); });
                const original = {}; lista.forEach(it => { original[it.id] = it.es; });
                capa.querySelectorAll('.md-item').forEach(el => {
                    const x = porId[el.dataset.id], ta = el.querySelector('textarea'), cor = el.querySelector('.md-cor');
                    // Si el español cambió mientras Gemini contestaba, esa traducción ya no vale.
                    if (!x || !ta || x.es.trim() !== original[el.dataset.id]) return;
                    if (cor && cor.checked) x.es = cor.dataset.texto;
                    if (ta.value.trim()) { x.en = ta.value.trim(); x.trad = x.es.trim(); }
                });
                cambio(true);
            }
            cerrar();
        });
        capa.querySelector('[data-m="si"]').focus();
    }

    // ---------- entrada en la pestaña ----------
    let cargando = null;
    async function recargar() {
        try {
            const { datos } = await leer();
            estado.lista = datos.menus; estado.logos = datos.logos; estado.leido = Date.now(); estado.error = '';
        } catch (e) { estado.error = 'No se pudieron leer los menús guardados (' + e.message + ')'; return pintarBarra(); }
        const id = estado.menu.id, i = estado.lista.findIndex(x => x.id === id);
        if (estado.sucio) { estado.pos = i; return pintarBarra(); }
        const pos = i >= 0 ? i : estado.lista.length - 1;
        if (pos >= 0) ensenar(estado.lista[pos], pos, false); else ensenar(estado.menu, -1, false);
    }
    async function init() {
        const c = $('menu-dia-contenido');
        if (!c) return;
        if (!S) { c.textContent = 'Solo disponible en el editor de la web.'; return; }
        montar();
        if (!estado.menu) estado.menu = menuNuevo();
        pintarTodo();
        if (estado.sucio || estado.ocupado || Date.now() - estado.leido < 30000) return;
        if (!cargando) cargando = recargar().finally(() => { cargando = null; });
        return cargando;
    }
    document.addEventListener('mousedown', e => { if (popColor && !popColor.contains(e.target)) cerrarColores(); }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarColores(); }, true);
    document.addEventListener('keydown', e => {
        const c = $('menu-dia-contenido');
        if (!montado || !c || !c.offsetParent || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || !estado.lista.length) return;
        const t = e.target;
        if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
        if (document.querySelector('#aviso-ed, [aria-modal="true"]')) return;
        const n = estado.lista.length, p = estado.pos;
        const a = { ArrowLeft: p < 0 ? n - 1 : p - 1, ArrowRight: p < 0 ? n : p + 1, Home: 0, End: n - 1 }[e.key];
        if (a === undefined) return;
        e.preventDefault();
        mover(a);
    });
    window.addEventListener('beforeunload', e => { if (estado.sucio) { e.preventDefault(); e.returnValue = ''; } });

    window.MenuDia = { init: init, hayCambios: () => estado.sucio || estado.ocupado === 'guardar', _estado: () => estado, _html: () => htmlImpresion(estado.menu) };
})();
