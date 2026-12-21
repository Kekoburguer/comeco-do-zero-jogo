// Conexão das salas online (troca a conexão do claude.ai).
// Imita as mesmas funções que o jogo já usava (emit, on, presence, onPeers...), então a lógica do jogo não mudou.
//
// Dois jeitos de ligar:
//  1) Servidor próprio (pasta servidor/, ex.: Render): quando config.js tem "servidor", ou no teste do PC (localhost).
//  2) Sem servidor nenhum (GitHub Pages): as mensagens passam por "correios" MQTT públicos e gratuitos, que não pedem conta.
//     O jogo liga em dois correios ao mesmo tempo (se um cair, o outro segura) e ignora a mensagem repetida.
//     Quem cria a sala (o PC) continua sendo o dono do jogo; o correio só repassa.
(function () {
  const CFG = window.CDZ_CONFIG || {};
  const local = /^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname);
  const forcaMqtt = /[?&]rede=mqtt/.test(location.search);
  const USA_SERVIDOR = !forcaMqtt && (!!CFG.servidor || local);
  const ME = Math.random().toString(36).slice(2, 12);

  const ouvPeers = [], ouvTopico = {}, ouvConexao = [];
  let pres = {}, outros = [], cheia = false;
  const congela = (peer, p) => Object.freeze({ peer, sameTab: peer === ME, isMe: peer === ME, kind: 'viewer', guest: false, presence: Object.freeze({ ...p }), updatedAt: Date.now() });
  const lista = () => Object.freeze([congela(ME, pres), ...outros.filter(o => o.peer !== ME).map(o => congela(o.peer, o.p || {}))]);
  const avisa = () => { const ps = lista(); ouvPeers.slice().forEach(f => { try { f({ peers: ps, joined: [], left: [], updated: [] }); } catch (e) { console.error(e); } }); };
  const conexao = v => ouvConexao.slice().forEach(f => { try { f(v); } catch (e) {} });
  const entrega = (topic, data, peer) => (ouvTopico[topic] || []).slice().forEach(f => { try { f({ topic, data, peer, sameTab: false, isMe: false, kind: 'viewer', guest: false }); } catch (x) { console.error(x); } });

  let T; // transporte escolhido: {liga, emit, pres, aberto}
  if (USA_SERVIDOR) T = servidorProprio(); else T = correioMqtt();

  const ROOM = {
    emit: async (topic, data) => { T.emit(topic, data); },
    on: (topic, f) => { (ouvTopico[topic] = ouvTopico[topic] || []).push(f); return () => { ouvTopico[topic] = (ouvTopico[topic] || []).filter(x => x !== f); }; },
    presence: async patch => {
      const np = { ...pres }; for (const k in patch) { if (patch[k] === null) delete np[k]; else np[k] = patch[k]; }
      pres = np; cheia = false; T.pres(pres); avisa();
    },
    peers: () => lista(),
    onPeers: f => { ouvPeers.push(f); setTimeout(() => f({ peers: lista(), joined: [], left: [], updated: [] }), 0); return () => { const i = ouvPeers.indexOf(f); if (i >= 0) ouvPeers.splice(i, 1); }; },
    connected: () => T.aberto(),
    onConnection: f => { ouvConexao.push(f); setTimeout(() => f(T.aberto())); return () => { const i = ouvConexao.indexOf(f); if (i >= 0) ouvConexao.splice(i, 1); }; },
    leave: async () => { pres = {}; T.pres({}); },
    get cheia() { return cheia; }
  };
  // o jogo pede claude.use('room'); aqui ele recebe a sala. Conta e nuvem não existem no site.
  window.claude = { use: async nome => { if (nome === 'room') { T.liga(); return ROOM; } return null; } };

  /* ---------------- 1) servidor próprio (WebSocket) ---------------- */
  function servidorProprio() {
    const base = (CFG.servidor || location.origin).replace(/\/+$/, '');
    const WS_URL = base.replace(/^http/, 'ws') + '/sala', HTTP_URL = base.replace(/^ws/, 'http');
    // acorda o servidor assim que a página abre (no plano grátis do Render ele dorme e leva ~1 min pra acordar)
    try { fetch(HTTP_URL + '/saude', { cache: 'no-store' }).catch(() => {}); } catch (e) {}
    const json = r => { if (!r.ok) throw new Error('ranking ' + r.status); return r.json(); };
    window.CDZ_RANK = {
      lista: () => fetch(HTTP_URL + '/ranking', { cache: 'no-store' }).then(json),
      envia: e => fetch(HTTP_URL + '/ranking', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(e) }).then(json)
    };
    let ws = null, aberto = false, tentativas = 0, ultimoOuvido = 0, limpaT = null;
    const manda = o => { if (aberto && ws.readyState === 1) { ws.send(JSON.stringify(o)); return true; } return false; };
    function liga() {
      if (ws && (ws.readyState === 0 || ws.readyState === 1)) return;
      try { ws = new WebSocket(WS_URL); } catch (e) { setTimeout(liga, 2000); return; }
      ws.onopen = () => {
        aberto = true; tentativas = 0; ultimoOuvido = Date.now();
        ws.send(JSON.stringify({ t: 'ola', id: ME })); ws.send(JSON.stringify({ t: 'pres', p: pres }));
        clearTimeout(limpaT); limpaT = null; conexao(true);
      };
      ws.onmessage = e => {
        ultimoOuvido = Date.now();
        let m; try { m = JSON.parse(e.data); } catch (x) { return; }
        if (m.t === 'peers') { outros = Array.isArray(m.lista) ? m.lista : []; avisa(); }
        else if (m.t === 'ev') entrega(m.topic, m.data, m.peer);
        else if (m.t === 'cheia') { cheia = true; outros = []; avisa(); }
      };
      ws.onclose = () => {
        const era = aberto; aberto = false; if (era) conexao(false);
        // uma piscada rápida não derruba ninguém: só esvazia a lista se não voltar em 8 s
        if (!limpaT) limpaT = setTimeout(() => { limpaT = null; if (!aberto) { outros = []; avisa(); } }, 8000);
        setTimeout(liga, Math.min(5000, 500 * Math.pow(2, tentativas++)));
      };
      ws.onerror = () => {};
    }
    setInterval(() => { if (ws && aberto) { manda({ t: 'ping' }); if (Date.now() - ultimoOuvido > 25000) { try { ws.close(); } catch (e) {} } } }, 10000);
    addEventListener('pagehide', e => { if (!e.persisted && ws && aberto) { try { ws.close(4000, 'tchau'); } catch (x) {} } });
    addEventListener('online', () => { if (ws && !aberto) liga(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && ws && !aberto) liga(); });
    return { liga, emit: (topic, data) => manda({ t: 'ev', topic, data }), pres: p => manda({ t: 'pres', p }), aberto: () => aberto };
  }

  /* ---------------- 2) sem servidor: correios MQTT públicos ---------------- */
  function correioMqtt() {
    const CORREIOS = CFG.correios || ['wss://broker.hivemq.com:8884/mqtt', 'wss://broker.emqx.io:8084/mqtt'];
    const PRE = 'cdz3d-jogo-7q2k/';                 // "endereço" do jogo nos correios (outros apps não usam)
    const salaTopico = c => PRE + 's/' + c;
    const VIVO_MS = 9000, BATIDA_MS = 2000;
    const vistos = new Map();                         // ids de mensagens já recebidas (vem repetida pelos dois correios)
    const conhecidos = new Map();                     // peer -> {p, visto, js}
    let seq = 0, sala = null, quer = false, ultimoAberto = false;
    const enc = new TextEncoder(), dec = new TextDecoder();

    // MQTT 3.1.1 mínimo sobre WebSocket: conectar, publicar (QoS 0), assinar, cancelar, ping
    const str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
    const tam = n => { const o = []; do { let d = n % 128; n = Math.floor(n / 128); if (n > 0) d |= 128; o.push(d); } while (n > 0); return o; };
    const pacote = (tipo, corpo) => { const c = corpo instanceof Uint8Array ? corpo : Uint8Array.from(corpo), h = [tipo, ...tam(c.length)], o = new Uint8Array(h.length + c.length); o.set(h); o.set(c, h.length); return o; };
    function correio(url) {
      const K = { url, ws: null, ok: false, buf: new Uint8Array(0), pid: 1, tent: 0, subs: new Set(), ouvido: 0 };
      K.envia = b => { if (K.ok && K.ws.readyState === 1) { K.ws.send(b); return true; } return false; };
      K.publica = (topico, texto, reter) => { const t = str(topico), p = enc.encode(texto), c = new Uint8Array(t.length + p.length); c.set(t); c.set(p, t.length); return K.envia(pacote(0x30 | (reter ? 1 : 0), c)); };
      K.assina = f => { K.subs.add(f); const id = K.pid = (K.pid % 65000) + 1; K.envia(pacote(0x82, [id >> 8, id & 255, ...str(f), 0])); };
      K.cancela = f => { K.subs.delete(f); const id = K.pid = (K.pid % 65000) + 1; K.envia(pacote(0xA2, [id >> 8, id & 255, ...str(f)])); };
      K.liga = () => {
        if (K.ws && K.ws.readyState <= 1) return;
        let ws; try { ws = new WebSocket(url, 'mqtt'); } catch (e) { setTimeout(K.liga, 3000); return; }
        K.ws = ws; ws.binaryType = 'arraybuffer'; K.buf = new Uint8Array(0);
        ws.onopen = () => {
          const cid = 'cdz' + ME + Math.random().toString(36).slice(2, 6);
          ws.send(pacote(0x10, [...str('MQTT'), 4, 2, 0, 30, ...str(cid)]));
        };
        ws.onmessage = e => {
          K.ouvido = Date.now();
          const n = new Uint8Array(e.data), b = new Uint8Array(K.buf.length + n.length); b.set(K.buf); b.set(n, K.buf.length); K.buf = b;
          for (;;) {
            if (K.buf.length < 2) break;
            let mult = 1, len = 0, i = 1, d;
            do { if (i >= K.buf.length) return; d = K.buf[i++]; len += (d & 127) * mult; mult *= 128; } while (d & 128);
            if (K.buf.length < i + len) break;
            const tipo = K.buf[0], corpo = K.buf.subarray(i, i + len); K.buf = K.buf.slice(i + len);
            if ((tipo >> 4) === 2) {                              // CONNACK
              if (corpo[1] === 0) { K.ok = true; K.tent = 0; K.subs.forEach(f => { const id = K.pid = (K.pid % 65000) + 1; K.envia(pacote(0x82, [id >> 8, id & 255, ...str(f), 0])); }); estado(); aoAbrir(K); }
              else ws.close();
            } else if ((tipo >> 4) === 3) {                       // PUBLISH
              const tl = (corpo[0] << 8) | corpo[1], topico = dec.decode(corpo.subarray(2, 2 + tl)), q = (tipo >> 1) & 3;
              const ini = 2 + tl + (q ? 2 : 0); recebe(topico, dec.decode(corpo.subarray(ini)));
            }
          }
        };
        ws.onclose = () => { const era = K.ok; K.ok = false; if (era) estado(); setTimeout(K.liga, Math.min(8000, 700 * Math.pow(2, K.tent++))); };
        ws.onerror = () => {};
      };
      return K;
    }
    const Ks = CORREIOS.map(correio);
    const algum = () => Ks.some(k => k.ok);
    function estado() {
      const ab = algum(); if (ab === ultimoAberto) return; ultimoAberto = ab; conexao(ab);
      if (!ab) setTimeout(() => { if (!algum()) { conhecidos.clear(); refaz(); } }, 8000);   // caiu de vez: esvazia a lista
    }
    function aoAbrir(K) { if (sala) K.publica(salaTopico(sala), JSON.stringify({ i: ME, n: ++seq, k: 'p', p: pres })); }
    const manda = (k, extra) => { if (!sala) return; const m = JSON.stringify({ i: ME, n: ++seq, k, ...extra }); Ks.forEach(K => K.publica(salaTopico(sala), m)); };
    function refaz() { outros = [...conhecidos].map(([peer, o]) => ({ peer, p: o.p })); avisa(); }
    function recebe(topico, texto) {
      if (topico.startsWith(PRE + 'rank/')) { rankRecebe(topico, texto); return; }
      if (!sala || topico !== salaTopico(sala)) return;
      let m; try { m = JSON.parse(texto); } catch (e) { return; }
      if (!m || typeof m.i !== 'string' || m.i === ME) return;
      const chave = m.i + ':' + m.n; if (vistos.has(chave)) return; vistos.set(chave, 1); if (vistos.size > 3000) vistos.delete(vistos.keys().next().value);
      if (m.k === 'e') { const o = conhecidos.get(m.i); if (o) o.visto = Date.now(); entrega(m.t, m.d, m.i); return; }
      if (m.k === 'x') { if (conhecidos.delete(m.i)) refaz(); return; }
      if (m.k === 'p') {
        const p = m.p && typeof m.p === 'object' ? m.p : {}, js = JSON.stringify(p), o = conhecidos.get(m.i);
        if (p.c !== sala) { if (conhecidos.delete(m.i)) refaz(); return; }
        if (!o) { conhecidos.set(m.i, { p, visto: Date.now(), js }); refaz(); manda('p', { p: pres }); return; }   // chegou alguém novo: responde na hora
        o.visto = Date.now(); if (o.js !== js) { o.p = p; o.js = js; refaz(); }
      }
    }
    function trocaSala(nova) {
      if (nova === sala) return;
      if (sala) { manda('x', {}); Ks.forEach(K => K.cancela(salaTopico(sala))); }
      sala = nova; conhecidos.clear(); refaz();
      if (sala) Ks.forEach(K => K.assina(salaTopico(sala)));
    }
    // batida do coração: avisa que está vivo e tira da lista quem sumiu
    setInterval(() => {
      if (sala) manda('p', { p: pres });
      const agora = Date.now(); let mudou = false;
      conhecidos.forEach((o, k) => { if (agora - o.visto > VIVO_MS) { conhecidos.delete(k); mudou = true; } });
      if (mudou) refaz();
      Ks.forEach(K => { if (K.ok) { K.envia(new Uint8Array([0xC0, 0])); if (agora - K.ouvido > 40000) { try { K.ws.close(); } catch (e) {} } } });
    }, BATIDA_MS);
    addEventListener('pagehide', e => { if (!e.persisted) manda('x', {}); });
    const religa = () => Ks.forEach(K => { if (!K.ok) K.liga(); });
    addEventListener('online', religa);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && quer) { religa(); if (sala) manda('p', { p: pres }); } });

    // ranking online (quem chegou mais rápido ao Luxo): cada dupla deixa a sua marca guardada no correio
    const rank = new Map(); let rankOuvindo = null;
    const limpa = s => String(s || '').replace(/[<>&"'`]/g, '').trim().slice(0, 40);
    function rankRecebe(topico, texto) {
      const id = topico.slice((PRE + 'rank/').length); if (!/^[a-z0-9]{6,20}$/.test(id)) return;
      let m; try { m = JSON.parse(texto); } catch (e) { return; }
      const dias = Math.round(Number(m && m.dias)); if (!(dias >= 1 && dias <= 99999) || !limpa(m.nomes)) return;
      rank.set(id, { nomes: limpa(m.nomes), dias, modo: m.modo === 'amigos' ? 'amigos' : 'casal', at: Number(m.at) || 0 });
    }
    const topo = () => [...rank.values()].sort((a, b) => a.dias - b.dias || a.at - b.at).slice(0, 10).map(({ nomes, dias, modo }) => ({ nomes, dias, modo }));
    const espera = ms => new Promise(r => setTimeout(r, ms));
    async function prontoRank() {
      quer = true; religa();
      for (let k = 0; k < 40 && !algum(); k++) await espera(250);
      if (!algum()) throw new Error('sem conexão');
      if (!rankOuvindo) { rankOuvindo = PRE + 'rank/+'; Ks.forEach(K => K.assina(rankOuvindo)); }
      await espera(1800);
    }
    window.CDZ_RANK = {
      lista: async () => { await prontoRank(); return topo(); },
      envia: async e => {
        await prontoRank();
        const id = typeof e.id === 'string' && /^[a-z0-9]{6,20}$/.test(e.id) ? e.id : null, dias = Math.round(Number(e.dias));
        if (!id || !(dias >= 1)) return topo();
        const velho = rank.get(id); if (velho && velho.dias <= dias) return topo();
        const m = { nomes: limpa(e.nomes), dias, modo: e.modo === 'amigos' ? 'amigos' : 'casal', at: Date.now() };
        Ks.forEach(K => K.publica(PRE + 'rank/' + id, JSON.stringify(m), true)); rank.set(id, m);
        return topo();
      }
    };

    return {
      liga: () => { quer = true; religa(); },
      emit: (topic, data) => manda('e', { t: String(topic).slice(0, 20), d: data }),
      pres: p => { const c = p && typeof p.c === 'string' && /^[0-9A-Za-z]{1,12}$/.test(p.c) ? p.c : null; trocaSala(c); manda('p', { p }); },
      aberto: algum
    };
  }
})();
