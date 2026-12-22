// Teste do relay com DOIS clientes: sala, xadrez, damas, Extreme, reconexão.
const { spawn } = require('child_process');
const PORT = 18765;
const srv = spawn('node', ['server.js'], { cwd: __dirname + '/..', env: { ...process.env, PORT }, stdio: 'pipe' });
const espera = ms => new Promise(r => setTimeout(r, ms));
function cliente(nome) {
  const ws = new WebSocket(`ws://127.0.0.1:${PORT}/coop`);
  const fila = []; const ouvintes = [];
  ws.onmessage = e => { const m = JSON.parse(e.data); const i = ouvintes.findIndex(o => o.pred(m)); if (i >= 0) ouvintes.splice(i,1)[0].res(m); else fila.push(m); };
  return {
    nome, ws,
    pronto: new Promise(r => ws.onopen = r),
    enviar: o => ws.send(JSON.stringify(o)),
    esperar: (pred, ms=4000) => new Promise((res, rej) => {
      const i = fila.findIndex(pred); if (i >= 0) return res(fila.splice(i,1)[0]);
      const t = setTimeout(() => rej(new Error(nome + ': tempo esgotado esperando mensagem')), ms);
      ouvintes.push({ pred, res: m => { clearTimeout(t); res(m); } });
    }),
    fechar: () => ws.close(),
  };
}
(async () => {
  await espera(400);
  const saude = await (await fetch(`http://127.0.0.1:${PORT}/saude`)).json();
  console.log('saúde:', JSON.stringify(saude));
  const A = cliente('A(host)'), B = cliente('B(guest)');
  await Promise.all([A.pronto, B.pronto]);
  A.enviar({ t: 'criar' });
  const sala = await A.esperar(m => m.t === 'sala-criada');
  console.log('sala criada:', sala.codigo, 'papel', sala.papel);
  B.enviar({ t: 'entrar', codigo: sala.codigo });
  const entrou = await B.esperar(m => m.t === 'entrou');
  await A.esperar(m => m.t === 'parceiro-entrou');
  console.log('guest entrou:', entrou.codigo, entrou.papel);
  // configuração da partida (host manda): xadrez Extreme com times/skins
  A.enviar({ t: 'config', jogo: 'xadrez', modo: 'extreme', times: { baixo: ['ciclope-97','wolverine'], cima: ['ryu','ken-alpha'] } });
  const cfg = await B.esperar(m => m.t === 'config');
  console.log('config recebida no guest:', cfg.jogo, cfg.modo, 'de', cfg.de, JSON.stringify(cfg.times));
  // lance de xadrez + captura + especial
  A.enviar({ t: 'lance', jogo: 'xadrez', deCasa: 'e2', paraCasa: 'e4' });
  console.log('lance xadrez no guest:', JSON.stringify(await B.esperar(m => m.t === 'lance')));
  B.enviar({ t: 'lance', jogo: 'xadrez', deCasa: 'd7', paraCasa: 'd5', captura: true });
  console.log('captura xadrez no host:', JSON.stringify(await A.esperar(m => m.t === 'lance')));
  A.enviar({ t: 'especial', personagem: 'ciclope', alvo: 'd5', barra: 50 });
  console.log('especial Extreme no guest:', JSON.stringify(await B.esperar(m => m.t === 'especial')));
  // revanche -> damas com combo
  B.enviar({ t: 'revanche', jogo: 'damas' });
  console.log('revanche damas no host:', JSON.stringify(await A.esperar(m => m.t === 'revanche')));
  A.enviar({ t: 'lance', jogo: 'damas', caminho: ['c3','e5','g7'], capturas: 2 });
  console.log('combo damas no guest:', JSON.stringify(await B.esperar(m => m.t === 'lance')));
  // queda e reconexão do guest com token
  B.fechar();
  console.log('host viu queda:', JSON.stringify(await A.esperar(m => m.t === 'parceiro-desconectou')));
  const B2 = cliente('B2(reconecta)');
  await B2.pronto;
  B2.enviar({ t: 'reconectar', codigo: sala.codigo, papel: 'guest', token: entrou.token });
  console.log('guest reconectou:', (await B2.esperar(m => m.t === 'reconectou')).codigo);
  await A.esperar(m => m.t === 'parceiro-reconectou');
  A.enviar({ t: 'lance', jogo: 'damas', caminho: ['b6','d4'], capturas: 1 });
  console.log('lance pós-reconexão no guest:', JSON.stringify(await B2.esperar(m => m.t === 'lance')));
  // sala cheia / código errado
  const C = cliente('C'); await C.pronto;
  C.enviar({ t: 'entrar', codigo: sala.codigo });
  console.log('terceiro barrado:', JSON.stringify(await C.esperar(m => m.t === 'erro')));
  C.enviar({ t: 'entrar', codigo: 'ZZZZZ' });
  console.log('código errado:', JSON.stringify(await C.esperar(m => m.t === 'erro')));
  console.log('TODOS OS TESTES DO RELAY PASSARAM');
  srv.kill(); process.exit(0);
})().catch(e => { console.error('FALHOU:', e.message); srv.kill(); process.exit(1); });
